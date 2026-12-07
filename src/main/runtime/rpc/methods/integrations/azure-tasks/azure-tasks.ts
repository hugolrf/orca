import { defineMethod } from '../../../core'
import { listAzureTasks, parseAzureTaskConnections } from '../../../../../azure-devops/task-source'
import {
  AzureTaskConnectionsParams,
  AzureTaskListParams
} from '../../../../../../shared/work-items/azure-task-contract'

export const AZURE_TASK_METHODS = [
  defineMethod({
    name: 'azureTasks.connections',
    permission: 'workspace',
    share: 'not-shared',
    params: AzureTaskConnectionsParams,
    handler: () => parseAzureTaskConnections(process.env.ORCA_AZURE_TASK_CONNECTIONS)
  }),
  defineMethod({
    name: 'azureTasks.list',
    permission: 'workspace',
    share: 'not-shared',
    params: AzureTaskListParams,
    handler: ({ connectionId }) => listAzureTasks(connectionId)
  })
]
