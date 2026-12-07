import { describe, expect, it } from 'vitest'
import { mergeJiraSourceResults, stampJiraIssues } from './task-page-jira-multi-source'
import type { JiraIssue } from '../../../../../../shared/jira/jira-types'
import type { TaskSourceContext } from '../../../../../../shared/work-items/task-source-context'

const issue: JiraIssue = {
  id: '1',
  key: 'TCE-1',
  title: 'One',
  url: 'https://jira.example/browse/TCE-1',
  project: { id: '1', key: 'TCE', name: 'TCE' },
  issueType: { id: '1', name: 'Task' },
  status: { id: '1', name: 'Open', categoryKey: 'new', categoryName: 'New' },
  labels: [],
  updatedAt: '2026-12-07T00:00:00.000Z',
  createdAt: '2026-12-07T00:00:00.000Z'
}
const source = {
  kind: 'task-source',
  provider: 'jira',
  projectId: 'tasks',
  hostId: 'runtime:desktop',
  providerIdentity: { provider: 'jira', siteId: null, siteUrl: null },
  accountLabel: 'Desktop'
} satisfies TaskSourceContext

describe('Jira multi-source results', () => {
  it('keeps the owning host and tolerates another host failing', () => {
    const stamped = stampJiraIssues([issue], source)
    const result = mergeJiraSourceResults([
      { status: 'fulfilled', value: stamped },
      { status: 'rejected', reason: new Error('offline') }
    ])

    expect(result.issues).toEqual([{ ...issue, taskSourceContext: source }])
    expect(result.error).toBeNull()
  })

  it('reports a failure when no host returned rows', () => {
    const failure = new Error('offline')
    expect(mergeJiraSourceResults([{ status: 'rejected', reason: failure }])).toEqual({
      issues: [],
      error: failure
    })
  })
})
