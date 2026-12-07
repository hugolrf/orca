import { ipcRenderer } from 'electron'
import type { AzureTasksApi } from '../../../shared/work-items/azure-task-contract'

export const azureTasksApi: AzureTasksApi = {
  connections: () => ipcRenderer.invoke('azureTasks:connections'),
  list: (connectionId) => ipcRenderer.invoke('azureTasks:list', connectionId)
}
