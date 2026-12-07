import { describe, expect, it } from 'vitest'
import { getJiraReadSiteId } from './jira-read-site-selection'
import type { JiraConnectionStatus } from '../../../../../shared/jira/jira-types'
import type { TaskSourceContext } from '../../../../../shared/work-items/task-source-context'

const localStatus = {
  connected: true,
  viewer: null,
  selectedSiteId: 'local-site'
} satisfies JiraConnectionStatus

const remoteSource = {
  kind: 'task-source',
  provider: 'jira',
  projectId: 'tasks',
  hostId: 'runtime:desktop',
  providerIdentity: { provider: 'jira', siteId: null, siteUrl: null }
} satisfies TaskSourceContext

describe('getJiraReadSiteId', () => {
  it('lets a remote host use its own selected site instead of the client site', () => {
    expect(getJiraReadSiteId(localStatus, { sourceContext: remoteSource })).toBeNull()
  })

  it('uses the site carried by the owning source', () => {
    expect(
      getJiraReadSiteId(localStatus, {
        sourceContext: {
          ...remoteSource,
          providerIdentity: { provider: 'jira', siteId: 'tcero', siteUrl: null }
        }
      })
    ).toBe('tcero')
  })
})
