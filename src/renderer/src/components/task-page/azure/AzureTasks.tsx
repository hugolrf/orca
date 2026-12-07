import { useEffect, useState } from 'react'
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
  AzureTaskList
} from '../../../../../shared/work-items/azure-task-contract'
import { getAzureTasksApi } from './azure-task-client'
import type { RuntimeClientTarget } from '../../../../../shared/remote-runtime/host-catalog/runtime-client-target'

export function AzureTasks({ target }: { target: RuntimeClientTarget }): React.JSX.Element {
  const t = useTranslate()
  const [connections, setConnections] = useState<AzureTaskConnection[] | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let current = true
    getAzureTasksApi(target)
      .connections()
      .then(
        (rows) => {
          if (current) {
            setConnections(rows)
            setSelectedId(rows[0]?.id ?? '')
          }
        },
        () => {
          if (current) {
            setFailed(true)
          }
        }
      )
    return () => {
      current = false
    }
  }, [target])

  return (
    <section
      aria-label={t('tasks.azure.name', 'Azure DevOps')}
      className={cn('flex min-h-0 min-w-0 flex-col gap-3 py-3', RAIL_PAGE_GUTTER_X)}
    >
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          {t('tasks.azure.connectionsError', 'Could not load Azure connections.')}
        </p>
      ) : connections === null ? (
        <p role="status" className="text-sm text-muted-foreground">
          {t('tasks.azure.loading', 'Loading Azure work items…')}
        </p>
      ) : connections.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {t('tasks.azure.noConnections', 'No Azure connections are configured on this host.')}
        </p>
      ) : (
        <>
          <Select value={selectedId} onValueChange={setSelectedId}>
            <SelectTrigger
              className="w-fit max-w-full"
              aria-label={t('tasks.azure.connection', 'Azure connection')}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {connections.map((connection) => (
                <SelectItem key={connection.id} value={connection.id}>
                  {connection.organization} / {connection.project} ({connection.id})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <AzureWorkItems
            key={`${target.kind === 'environment' ? target.environmentId : 'local'}:${selectedId}`}
            connectionId={selectedId}
            target={target}
          />
        </>
      )}
    </section>
  )
}

function AzureWorkItems({
  connectionId,
  target
}: {
  connectionId: string
  target: RuntimeClientTarget
}): React.JSX.Element {
  const t = useTranslate()
  const [result, setResult] = useState<AzureTaskList | null>(null)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let current = true
    getAzureTasksApi(target)
      .list(connectionId)
      .then(
        (value) => {
          if (current) {
            setResult(value)
          }
        },
        () => {
          if (current) {
            setResult({ ok: false, reason: 'unavailable' })
          }
        }
      )
    return () => {
      current = false
    }
  }, [connectionId, revision, target])

  if (!result) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {t('tasks.azure.loading', 'Loading Azure work items…')}
      </p>
    )
  }
  if (!result.ok) {
    const message =
      result.reason === 'access'
        ? t('tasks.azure.access', 'This Azure connection does not have access to the project.')
        : result.reason === 'unconfigured'
          ? t(
              'tasks.azure.unconfigured',
              'This Azure connection does not have a credential configured.'
            )
          : t('tasks.azure.unavailable', 'Could not load work items for this Azure connection.')
    return (
      <div className="flex items-center gap-2">
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setResult(null)
            setRevision(revision + 1)
          }}
        >
          {t('tasks.azure.retry', 'Retry')}
        </Button>
      </div>
    )
  }
  if (result.items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t('tasks.azure.empty', 'No Azure work items found.')}
      </p>
    )
  }
  return (
    <ul className="scrollbar-sleek divide-y divide-border overflow-auto rounded-md border border-border">
      {result.items.map((item) => (
        <li key={item.id}>
          <a
            href={item.url}
            onClick={(event) => {
              event.preventDefault()
              openAppHttpLink(item.url, { event })
            }}
            className="flex min-w-0 items-center gap-3 px-3 py-2 text-sm hover:bg-accent focus-visible:outline focus-visible:outline-ring"
          >
            <span className="shrink-0 font-mono text-xs text-muted-foreground">#{item.id}</span>
            <span className="min-w-0 flex-1 truncate" title={item.title}>
              {item.title}
            </span>
            <span className="text-xs text-muted-foreground">{item.type}</span>
            <span className="text-xs text-muted-foreground">{item.state}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
