import type { JiraConnectionStatus, JiraSiteSelection } from '../../../../../shared/jira/jira-types'
import type { JiraReadOptions } from './jira-slice-contract'

export function getJiraReadSiteId(
  status: JiraConnectionStatus,
  options?: JiraReadOptions
): JiraSiteSelection | null | undefined {
  if (options && 'siteId' in options) {
    return options.siteId
  }
  if (options?.sourceContext) {
    const identity = options.sourceContext.providerIdentity
    return identity?.provider === 'jira' ? identity.siteId : null
  }
  return status.selectedSiteId ?? status.activeSiteId ?? status.sites?.[0]?.id ?? null
}
