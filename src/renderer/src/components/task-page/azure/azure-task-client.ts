import { callRuntimeRpc } from '@/runtime/rpc/calls/runtime-rpc-call'
import type { AzureTasksApi } from '../../../../../shared/work-items/azure-task-contract'
import type { RuntimeClientTarget } from '../../../../../shared/remote-runtime/host-catalog/runtime-client-target'

export function getAzureTasksApi(target: RuntimeClientTarget): AzureTasksApi {
  if (target.kind !== 'environment') {
    return window.api.azureTasks
  }
  return {
    connections: () => callRuntimeRpc(target, 'azureTasks.connections', {}),
    list: (connectionId) => callRuntimeRpc(target, 'azureTasks.list', { connectionId })
  }
}
