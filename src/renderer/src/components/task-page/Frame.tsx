import { useMemo, useState } from 'react'
import { AzureTaskSelection } from './azure/selection'
import { AzureTasks } from './azure/AzureTasks'
import { TaskPageListBands } from './ListBands'
import type { TaskPageComposerActionsModel } from './use-task-page-composer-actions'
import { TaskPageListChrome } from './ListChrome'
import { TaskPageContent } from './Content'
import { RailPage, RailPageBody } from '@/components/rail-page/RailPage'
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
  return (
    <AzureTaskSelection.Provider value={selection}>
      <RailPage>
        {azureSelected ? <TaskPageListBands model={model} /> : <TaskPageListChrome model={model} />}
        <RailPageBody>
          {azureSelected ? <AzureTasks /> : <TaskPageContent model={model} />}
        </RailPageBody>
      </RailPage>
    </AzureTaskSelection.Provider>
  )
}
