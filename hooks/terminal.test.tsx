import { expect, test } from 'claude-code/testing'

const band = (bodyColumns: number, maxRows = 30, rows = 34) =>
  ({
    plugin: 'snep-night',
    component: 'AbovePrompt',
    requestId: 'band',
    surface: 'terminal',
    viewport: { columns: bodyColumns + 5, rows },
    props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows, bodyColumns, scroll: { offset: 0, bodyRows: maxRows }, view: {} },
  }) as const

const SNEP_COMMAND = {
  command: 'snep',
  args: '',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 110 },
} as const

test('the strip fits its terminal, and /snep hides it and brings it back', async ($, on) => {
  const stored = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: stored.get(e.key) }))
  on('store.set', (_, e) => {
    stored.set(e.key, e.value)
    return { value: undefined }
  })
  on('clock.every', () => ({ deny: 'no ticks in a test' }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>no strip</Text>
  })

  const drawn = async (columns: number, maxRows?: number, rows?: number) => {
    const ui = await $.ui.mount(band(columns, maxRows, rows))
    const raster = await ui.find({ type: 'Raster' })
    await ui.unmount()
    return raster?.props
  }

  expect(await drawn(105)).toMatchObject({ columns: 105, rows: 7 })
  expect(await drawn(300)).toMatchObject({ columns: 300, rows: 7 })
  expect(await drawn(230, 30, 64)).toMatchObject({ columns: 230, rows: 16 })
  expect(await drawn(230, 12, 64)).toMatchObject({ columns: 230, rows: 7 })
  expect(await drawn(105, 30, 64)).toMatchObject({ columns: 105, rows: 7 })
  expect(await drawn(600)).toMatchObject({ columns: 512 })
  expect(await drawn(32)).toMatchObject({ columns: 32 })
  expect(await drawn(31)).toBeUndefined()
  expect(await drawn(105, 7)).toBeDefined()
  expect(await drawn(105, 6)).toBeUndefined()

  await $.command.run(SNEP_COMMAND)
  expect(await drawn(105)).toBeUndefined()
  await $.command.run(SNEP_COMMAND)
  expect(await drawn(105)).toBeDefined()
})

test('stars fill the window under the interface, and /snep hides them too', async ($, on) => {
  on('store.set', () => ({ value: undefined }))
  on('clock.every', () => ({ deny: 'no ticks in a test' }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>no sky</Text>
  })
  const drawn = async () => {
    const ui = await $.ui.mount({
      plugin: 'snep-night',
      component: 'Underlay',
      requestId: 'site:underlay',
      surface: 'terminal',
      props: { columns: 120, rows: 40, isWorking: false, view: {} },
    })
    const raster = await ui.find({ type: 'Raster' })
    await ui.unmount()
    return raster?.props
  }

  expect(await drawn()).toMatchObject({ columns: 120, rows: 40 })
  await $.command.run(SNEP_COMMAND)
  expect(await drawn()).toBeUndefined()
})

test('a message on screen makes the Moon set, out of the way of the words', async ($, on) => {
  on('clock.every', () => ({ deny: 'no ticks in a test' }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>a row</Text>
  })
  const viewport = { columns: 235, rows: 64, isFullscreen: true }
  const strip = { ...band(230, 30, 64), viewport }
  const window = {
    plugin: 'snep-night',
    component: 'Underlay',
    requestId: 'site:underlay',
    surface: 'terminal',
    viewport,
    props: { columns: 235, rows: 64, isWorking: false, view: {} },
  } as const
  const cellsOf = async (site: typeof strip | typeof window) => {
    const ui = await $.ui.mount(site)
    const raster = await ui.find({ type: 'Raster' })
    await ui.unmount()
    return String(raster?.props['cells'])
  }

  // The strip first, so the sky knows how big a Moon to hang.
  await cellsOf(window)
  await cellsOf(strip)
  const [skyBefore, stripBefore] = [await cellsOf(window), await cellsOf(strip)]

  const row = await $.ui.mount({
    plugin: 'snep-night',
    component: 'AssistantMessage',
    requestId: 'message',
    surface: 'terminal',
    viewport,
    props: { text: 'Hello!', isFirstOfReply: true },
  })
  await row.unmount()

  expect((await cellsOf(window)) === skyBefore).toBe(false)
  expect((await cellsOf(strip)) === stripBefore).toBe(false)
})
