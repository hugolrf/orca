import { describe, expect, it } from 'vitest'
import { listAzureTasks, parseAzureTaskConnections } from './task-source'

describe('Azure Tasks account isolation', () => {
  it('keeps credentials, errors and equal item IDs scoped to their connection', async () => {
    const environment = {
      ORCA_AZURE_TASK_CONNECTIONS: JSON.stringify([
        { id: 'first', organization: 'west', project: 'Work' },
        { id: 'second', organization: 'east', project: 'Work' },
        { id: 'missing', organization: 'east', project: 'Other' }
      ]),
      ORCA_AZURE_TASK_TOKEN_FIRST: 'fixture-west',
      ORCA_AZURE_TASK_TOKEN_SECOND: 'fixture-east',
      ORCA_AZURE_DEVOPS_TOKEN: 'must-not-be-used'
    }
    let eastDenied = false
    const server: typeof fetch = async (input, options) => {
      const url = new URL(String(input))
      const west = url.pathname.startsWith('/west/')
      const token = west ? 'fixture-west' : 'fixture-east'
      expect(url.origin).toBe('https://dev.azure.com')
      expect(new Headers(options?.headers).get('Authorization')).toBe(
        `Basic ${Buffer.from(`:${token}`).toString('base64')}`
      )
      expect(options?.redirect).toBe('error')
      if (!west && eastDenied) {
        return new Response(null, { status: 403 })
      }
      return Response.json(
        url.pathname.endsWith('/wiql')
          ? { workItems: [{ id: 42 }] }
          : { value: [{ id: 42, fields: { 'System.Title': west ? 'West item' : 'East item' } }] }
      )
    }
    const [west, east] = await Promise.all([
      listAzureTasks('first', environment, server),
      listAzureTasks('second', environment, server)
    ])
    expect(west).toMatchObject({
      ok: true,
      items: [
        { id: 42, title: 'West item', url: 'https://dev.azure.com/west/Work/_workitems/edit/42' }
      ]
    })
    expect(east).toMatchObject({
      ok: true,
      items: [
        { id: 42, title: 'East item', url: 'https://dev.azure.com/east/Work/_workitems/edit/42' }
      ]
    })
    eastDenied = true
    expect(await listAzureTasks('second', environment, server)).toEqual({
      ok: false,
      reason: 'access'
    })
    expect(await listAzureTasks('first', environment, server)).toEqual(west)
    expect(await listAzureTasks('missing', environment, server)).toEqual({
      ok: false,
      reason: 'unconfigured'
    })
  })

  it('rejects profile aliases that share a credential slot and invalid URL segments', () => {
    expect(
      parseAzureTaskConnections(
        JSON.stringify([
          { id: 'first', organization: 'west', project: 'Work', token: 'not-exported' },
          { id: 'FIRST', organization: 'east', project: 'Other' },
          { id: 'second', organization: 'east', project: '..' },
          { id: 'third', organization: 'east', project: '%2f' }
        ])
      )
    ).toEqual([{ id: 'first', organization: 'west', project: 'Work' }])
  })
})
