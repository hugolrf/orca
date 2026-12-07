import { createContext } from 'react'

export const AzureTaskSelection = createContext<{
  selected: boolean
  select(selected: boolean): void
} | null>(null)
