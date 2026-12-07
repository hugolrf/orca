import type {
  AzureTaskConnection,
  AzureTaskList,
  AzureTaskRow
} from '../../shared/work-items/azure-task-contract'

const FIELDS = ['System.Title', 'System.WorkItemType', 'System.State'] as const
type WorkItemRead = { query: string } | { ids: number[]; fields: typeof FIELDS }

const LIMIT = 50
const QUERY =
  'SELECT [System.Id] FROM WorkItems WHERE [System.TeamProject] = @project ORDER BY [System.ChangedDate] DESC'
const ID = /^[A-Za-z][A-Za-z0-9_]{0,31}$/
const ORGANIZATION = /^[A-Za-z0-9][A-Za-z0-9-]{0,49}$/

export function parseAzureTaskConnections(value: string | undefined): AzureTaskConnection[] {
  let input: unknown
  try {
    input = JSON.parse(value ?? '[]')
  } catch {
    return []
  }
  if (!Array.isArray(input)) {
    return []
  }
  const connections: AzureTaskConnection[] = []
  const seen = new Set<string>()
  for (const connection of input.slice(0, 30)) {
    if (!connection || typeof connection !== 'object') {
      continue
    }
    const { id, organization, project } = connection
    if (
      typeof id !== 'string' ||
      !ID.test(id) ||
      seen.has(id.toUpperCase()) ||
      typeof organization !== 'string' ||
      !ORGANIZATION.test(organization) ||
      typeof project !== 'string' ||
      !project.trim() ||
      project.length > 128 ||
      /[\\/?#%]/u.test(project) ||
      project === '.' ||
      project === '..'
    ) {
      continue
    }
    seen.add(id.toUpperCase())
    connections.push({ id, organization, project })
  }
  return connections
}

export async function listAzureTasks(
  id: unknown,
  environment: NodeJS.ProcessEnv = process.env,
  request: typeof fetch = fetch
): Promise<AzureTaskList> {
  const connection = parseAzureTaskConnections(environment.ORCA_AZURE_TASK_CONNECTIONS).find(
    (candidate) => candidate.id === id
  )
  const token =
    connection && environment[`ORCA_AZURE_TASK_TOKEN_${connection.id.toUpperCase()}`]?.trim()
  if (!connection || !token) {
    return { ok: false, reason: 'unconfigured' }
  }

  const projectUrl = `https://dev.azure.com/${connection.organization}/${encodeURIComponent(connection.project)}`
  const getJson = async (path: string, body: WorkItemRead): Promise<unknown> => {
    const response = await request(`${projectUrl}/_apis/wit/${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`:${token}`).toString('base64')}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(10_000)
    })
    if (!response.ok) {
      await response.body?.cancel().catch(() => {})
      throw new Error(response.status === 401 || response.status === 403 ? 'access' : 'unavailable')
    }
    return response.json()
  }

  try {
    const result = await getJson(`wiql?api-version=7.1&$top=${LIMIT}`, { query: QUERY })
    if (!isRecord(result) || !Array.isArray(result.workItems)) {
      return { ok: false, reason: 'unavailable' }
    }
    const ids = [
      ...new Set(
        result.workItems
          .map((item: unknown) => (isRecord(item) ? item.id : null))
          .filter(isAzureTaskId)
      )
    ].slice(0, LIMIT)
    if (ids.length === 0) {
      return { ok: true, items: [] }
    }
    const batch = await getJson('workitemsbatch?api-version=7.1', { ids, fields: FIELDS })
    if (!isRecord(batch) || !Array.isArray(batch.value)) {
      return { ok: false, reason: 'unavailable' }
    }
    const byId = new Map<number, Record<string, unknown>>()
    for (const item of batch.value) {
      if (isRecord(item) && isAzureTaskId(item.id) && isRecord(item.fields)) {
        byId.set(item.id, item.fields)
      }
    }
    const items: AzureTaskRow[] = ids.flatMap((itemId) => {
      const fields = byId.get(itemId)
      const title = fields?.['System.Title']
      if (!fields || typeof title !== 'string') {
        return []
      }
      return [
        {
          id: itemId,
          title,
          type:
            typeof fields['System.WorkItemType'] === 'string' ? fields['System.WorkItemType'] : '',
          state: typeof fields['System.State'] === 'string' ? fields['System.State'] : '',
          url: `${projectUrl}/_workitems/edit/${itemId}`
        }
      ]
    })
    return { ok: true, items }
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error && error.message === 'access' ? 'access' : 'unavailable'
    }
  }
}

function isAzureTaskId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
