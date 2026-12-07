import type { JiraIssue } from '../../../../../../shared/jira/jira-types'
import {
  normalizeStoredTaskSourceContext,
  type TaskSourceContext
} from '../../../../../../shared/work-items/task-source-context'

export type TaskPageJiraIssue = JiraIssue & { taskSourceContext?: TaskSourceContext }

export function stampJiraIssues(
  issues: readonly JiraIssue[],
  sourceContext: TaskSourceContext
): TaskPageJiraIssue[] {
  return issues.map((issue) => ({ ...issue, taskSourceContext: sourceContext }))
}

export function getJiraIssueSourceContext(issue: JiraIssue | null): TaskSourceContext | null {
  return issue && 'taskSourceContext' in issue
    ? normalizeStoredTaskSourceContext(issue.taskSourceContext)
    : null
}

export function mergeJiraSourceResults(
  results: readonly PromiseSettledResult<readonly TaskPageJiraIssue[]>[]
): { issues: TaskPageJiraIssue[]; error: unknown } {
  const issues = results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []))
  const failure = results.find(
    (result): result is PromiseRejectedResult => result.status === 'rejected'
  )
  return { issues, error: issues.length === 0 ? (failure?.reason ?? null) : null }
}
