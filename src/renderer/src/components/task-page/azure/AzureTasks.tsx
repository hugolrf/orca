import { useEffect, useMemo, useState } from 'react'
import { RAIL_PAGE_GUTTER_X } from '@/components/rail-page/RailPage'
import { cn } from '@/lib/class-names'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { useTranslate } from '@/i18n/use-translate'
import { openAppHttpLink } from '@/lib/browser/navigation/app-http-link-open'
import type {
  AzureTaskConnection,
  AzureTaskRow,
  AzureTaskList
} from '../../../../../shared/work-items/azure-task-contract'
import { getAzureTasksApi } from './azure-task-client'
import type { TaskSourceHostTarget } from '../task-source-host-targets'

type AzureTaskSource = TaskSourceHostTarget & {
  key: string
  connection: AzureTaskConnection
}

export function AzureTasks({ hosts }: { hosts: TaskSourceHostTarget[] }): React.JSX.Element {
  const t = useTranslate()
  const [sources, setSources] = useState<AzureTaskSource[] | null>(null)
  const [selectedKey, setSelectedKey] = useState('all')
  const [failedHosts, setFailedHosts] = useState(0)

  useEffect(() => {
    let current = true
    void Promise.allSettled(hosts.map((host) => getAzureTasksApi(host.target).connections())).then(
      (results) => {
        if (!current) {
          return
        }
        const nextSources = results.flatMap((result, index) =>
          result.status === 'fulfilled'
            ? result.value.map((connection) => ({
                ...hosts[index],
                key: `${hosts[index].hostId}:${connection.id}`,
                connection
              }))
            : []
        )
        setSources(nextSources)
        setFailedHosts(results.filter((result) => result.status === 'rejected').length)
        setSelectedKey((currentKey) =>
          currentKey === 'all' || nextSources.some((source) => source.key === currentKey)
            ? currentKey
            : 'all'
        )
      }
    )
    return () => {
      current = false
    }
  }, [hosts])

  const selectedSources = useMemo(
    () =>
      selectedKey === 'all'
        ? (sources ?? [])
        : (sources ?? []).filter((source) => source.key === selectedKey),
    [selectedKey, sources]
  )

  return (
    <section
      aria-label={t('tasks.azure.name', 'Azure DevOps')}
      className={cn('flex min-h-0 min-w-0 flex-col gap-3 py-3', RAIL_PAGE_GUTTER_X)}
    >
      {sources === null ? (
        <p role="status" className="text-sm text-muted-foreground">
          {t('tasks.azure.loading', 'Loading Azure work items…')}
        </p>
      ) : sources.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {failedHosts > 0
            ? t('tasks.azure.connectionsError', 'Could not load Azure connections.')
            : t(
                'tasks.azure.noConnections',
                'No Azure connections are configured on a connected host.'
              )}
        </p>
      ) : (
        <>
          <Select value={selectedKey} onValueChange={setSelectedKey}>
            <SelectTrigger
              className="w-fit max-w-full"
              aria-label={t('tasks.azure.connection', 'Azure connection')}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('tasks.azure.allConnections', 'All hosts')}</SelectItem>
              {sources.map((source) => (
                <SelectItem key={source.key} value={source.key}>
                  {source.label} · {source.connection.organization} / {source.connection.project}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <AzureWorkItems sources={selectedSources} />
          {failedHosts > 0 ? (
            <p role="status" className="text-xs text-muted-foreground">
              {t('tasks.azure.partialHosts', 'Some connected hosts could not be reached.')}
            </p>
          ) : null}
        </>
      )}
    </section>
  )
}

function AzureWorkItems({ sources }: { sources: AzureTaskSource[] }): React.JSX.Element {
  const t = useTranslate()
  const [results, setResults] = useState<
    { source: AzureTaskSource; result: AzureTaskList }[] | null
  >(null)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let current = true
    setResults(null)
    void Promise.all(
      sources.map(async (source) => ({
        source,
        result: await getAzureTasksApi(source.target)
          .list(source.connection.id)
          .catch(() => ({ ok: false, reason: 'unavailable' }) as const)
      }))
    ).then((value) => {
      if (current) {
        setResults(value)
      }
    })
    return () => {
      current = false
    }
  }, [revision, sources])

  if (!results) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {t('tasks.azure.loading', 'Loading Azure work items…')}
      </p>
    )
  }
  const rows = results.flatMap(({ source, result }) =>
    result.ok ? result.items.map((item) => ({ source, item })) : []
  )
  const failed = results.filter(({ result }) => !result.ok)
  if (rows.length === 0 && failed.length > 0) {
    return (
      <div className="flex items-center gap-2">
        <p role="alert" className="text-sm text-destructive">
          {t(
            'tasks.azure.unavailable',
            'Could not load work items from the connected Azure hosts.'
          )}
        </p>
        <Button variant="outline" size="sm" onClick={() => setRevision((value) => value + 1)}>
          {t('tasks.azure.retry', 'Retry')}
        </Button>
      </div>
    )
  }
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t('tasks.azure.empty', 'No Azure work items found.')}
      </p>
    )
  }
  return (
    <ul className="scrollbar-sleek divide-y divide-border overflow-auto rounded-md border border-border">
      {rows.map(({ source, item }) => (
        <AzureWorkItemRow key={`${source.key}:${item.id}`} source={source} item={item} />
      ))}
    </ul>
  )
}

function AzureWorkItemRow({
  source,
  item
}: {
  source: AzureTaskSource
  item: AzureTaskRow
}): React.JSX.Element {
  return (
    <li>
      <a
        href={item.url}
        onClick={(event) => {
          event.preventDefault()
          openAppHttpLink(item.url, { event })
        }}
        className="flex min-w-0 items-center gap-3 px-3 py-2 text-sm hover:bg-accent focus-visible:outline focus-visible:outline-ring"
      >
        <span className="shrink-0 text-xs text-muted-foreground">{source.label}</span>
        <span className="shrink-0 font-mono text-xs text-muted-foreground">#{item.id}</span>
        <span className="min-w-0 flex-1 truncate" title={item.title}>
          {item.title}
        </span>
        <span className="text-xs text-muted-foreground">{item.type}</span>
        <span className="text-xs text-muted-foreground">{item.state}</span>
      </a>
    </li>
  )
}
