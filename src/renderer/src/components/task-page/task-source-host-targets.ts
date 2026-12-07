import type { ExecutionHostRegistryEntry } from '../../../../shared/execution-host/execution-host-registry-entry'
import type { RuntimeClientTarget } from '../../../../shared/remote-runtime/host-catalog/runtime-client-target'
import type { TaskSourceContext } from '../../../../shared/work-items/task-source-context'
import { ipcOrRuntimeTargetForHostId } from '../../runtime/rpc/targets/runtime-client-target'

export type TaskSourceHostTarget = {
  hostId: TaskSourceContext['hostId']
  label: string
  target: RuntimeClientTarget
}

export function getTaskSourceHostTargets(
  hosts: ReadonlyMap<TaskSourceContext['hostId'], ExecutionHostRegistryEntry>,
  capability: string
): TaskSourceHostTarget[] {
  return [...hosts.values()].flatMap((host) => {
    if (host.kind === 'ssh' || (host.kind === 'runtime' && host.health !== 'available')) {
      return []
    }
    if (host.kind === 'runtime' && !host.capabilities?.includes(capability)) {
      return []
    }
    const target = ipcOrRuntimeTargetForHostId(host.id)
    return target ? [{ hostId: host.id, label: host.label, target }] : []
  })
}
