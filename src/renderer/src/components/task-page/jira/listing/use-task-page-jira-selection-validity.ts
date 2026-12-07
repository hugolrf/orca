import { useEffect } from 'react'
import type { TaskPageLinearCollectionEffectsModel } from '../../linear/projects/use-task-page-linear-collection-effects'

type JiraSelectionModel = Pick<
  TaskPageLinearCollectionEffectsModel,
  | 'taskResumeApplied'
  | 'taskSource'
  | 'jiraTaskSourceContexts'
  | 'displayedJiraIssues'
  | 'selectedJiraIssueKey'
  | 'setSelectedJiraIssueKey'
  | 'selectedJiraIssueFallback'
  | 'setSelectedJiraIssueFallback'
>

export function useTaskPageJiraSelectionValidity(model: JiraSelectionModel): void {
  const {
    taskResumeApplied,
    taskSource,
    jiraTaskSourceContexts,
    displayedJiraIssues,
    selectedJiraIssueKey,
    setSelectedJiraIssueKey,
    setSelectedJiraIssueFallback
  } = model
  useEffect(() => {
    if (!taskResumeApplied || taskSource !== 'jira') {
      return
    }
    if (jiraTaskSourceContexts.length === 0 || displayedJiraIssues.length === 0) {
      setSelectedJiraIssueKey(null)
      setSelectedJiraIssueFallback(null)
      return
    }
    if (
      selectedJiraIssueKey &&
      !displayedJiraIssues.some((issue) => issue.key === selectedJiraIssueKey)
    ) {
      setSelectedJiraIssueKey(null)
      setSelectedJiraIssueFallback(null)
    }
  }, [
    displayedJiraIssues,
    jiraTaskSourceContexts,
    selectedJiraIssueKey,
    setSelectedJiraIssueFallback,
    setSelectedJiraIssueKey,
    taskResumeApplied,
    taskSource
  ])
}
