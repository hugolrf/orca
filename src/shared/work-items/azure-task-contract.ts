import { z } from 'zod'
import { lazyZodSchema } from '../schema/lazy-zod-schema'

export type AzureTaskConnection = {
  id: string
  organization: string
  project: string
  credential?: string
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

export const AzureTaskConnectionsParams = lazyZodSchema(() => z.strictObject({}))
export const AzureTaskListParams = lazyZodSchema(() =>
  z.strictObject({ connectionId: z.string().min(1).max(32) })
)
