import { ipcMain } from 'electron'
import { isTrustedUIRendererMainFrame } from './ui'
import { listAzureTasks, parseAzureTaskConnections } from '../azure-devops/task-source'

export function registerAzureTasksHandlers(): void {
  ipcMain.handle('azureTasks:connections', (event) =>
    isTrustedUIRendererMainFrame(event)
      ? parseAzureTaskConnections(process.env.ORCA_AZURE_TASK_CONNECTIONS)
      : []
  )
  ipcMain.handle('azureTasks:list', (event, id: unknown) =>
    isTrustedUIRendererMainFrame(event) ? listAzureTasks(id) : { ok: false, reason: 'unavailable' }
  )
}
