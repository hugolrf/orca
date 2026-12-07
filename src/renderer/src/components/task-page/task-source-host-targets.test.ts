import { describe, expect, it } from 'vitest'
import { getTaskSourceHostTargets } from './task-source-host-targets'
import type { ExecutionHostRegistryEntry } from '../../../../shared/execution-host/execution-host-registry-entry'
import type { ExecutionHostId } from '../../../../shared/execution-host/execution-host'

describe('getTaskSourceHostTargets', () => {
  it('keeps credentials on capable reachable runtime owners', () => {
    const hosts = new Map<ExecutionHostId, ExecutionHostRegistryEntry>([
      ['local', { id: 'local', kind: 'local', label: 'M4', detail: '', health: 'local' }],
      [
        'runtime:desktop',
        {
          id: 'runtime:desktop',
          kind: 'runtime',
          label: 'Desktop',
          detail: '',
          health: 'available',
          capabilities: ['task-source-context.v1']
        }
      ],
      [
        'runtime:m1',
        {
          id: 'runtime:m1',
          kind: 'runtime',
          label: 'M1',
          detail: '',
          health: 'connecting',
          capabilities: ['task-source-context.v1']
        }
      ]
    ])

    expect(getTaskSourceHostTargets(hosts, 'task-source-context.v1')).toEqual([
      { hostId: 'local', label: 'M4', target: { kind: 'local' } },
      {
        hostId: 'runtime:desktop',
        label: 'Desktop',
        target: { kind: 'environment', environmentId: 'desktop' }
      }
    ])
  })
})
