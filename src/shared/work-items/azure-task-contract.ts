export type AzureTaskConnection = {
  id: string
  organization: string
  project: string
}

export type AzureTaskRow = {
  id: number
  title: string
  type: string
  state: string
  url: string
}

export type AzureTaskList =
  | { ok: true; items: AzureTaskRow[] }
  | { ok: false; reason: 'unconfigured' | 'access' | 'unavailable' }

export type AzureTasksApi = {
  connections(): Promise<AzureTaskConnection[]>
  list(connectionId: string): Promise<AzureTaskList>
}
