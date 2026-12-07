import { useMemo, useState } from 'react'
import { AzureTaskSelection } from './azure/selection'
import { AzureTasks } from './azure/AzureTasks'
import { TaskPageListBands } from './ListBands'
import type { TaskPageComposerActionsModel } from './use-task-page-composer-actions'
import { TaskPageListChrome } from './ListChrome'
import { TaskPageContent } from './Content'
import { RailPage, RailPageBody } from '@/components/rail-page/RailPage'
import { getTaskSourceHostTargets } from './task-source-host-targets'
import { AZURE_TASKS_RUNTIME_CAPABILITY } from '../../../../shared/work-items/task-source-runtime-capabilities'
export function TaskPageFrame({
  model
}: {
  model: TaskPageComposerActionsModel
}): React.JSX.Element | null {
  const [azureSelected, setAzureSelected] = useState(false)
  const selection = useMemo(
    () => ({ selected: azureSelected, select: setAzureSelected }),
    [azureSelected]
  )
  const azureHosts = useMemo(
    () => getTaskSourceHostTargets(model.hostRegistryById, AZURE_TASKS_RUNTIME_CAPABILITY),
    [model.hostRegistryById]
  )
  return (
    <AzureTaskSelection.Provider value={selection}>
      <RailPage>
        {azureSelected ? <TaskPageListBands model={model} /> : <TaskPageListChrome model={model} />}
        <RailPageBody>
          {azureSelected ? <AzureTasks hosts={azureHosts} /> : <TaskPageContent model={model} />}
        </RailPageBody>
      </RailPage>
    </AzureTaskSelection.Provider>
  )
}
