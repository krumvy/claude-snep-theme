import { expect, test } from 'claude-code/testing'

const BACKDROP = {
  plugin: 'snep-night',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'snep', plugin: 'snep-night', glass: { blur: 14, opacity: 0.68 } },
} as const

test('sets the whole look in one go and draws the snep', async ($, on) => {
  const sets: unknown[] = []
  on('theme.set', (_, e) => {
    sets.push(e)
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('ui.toast', () => {
    throw new Error('the colors would not paint')
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets.length).toBe(1)
  expect(sets[0]).toMatchObject({ overrideColorScheme: 'dark', backdrop: { scene: 'snep' } })

  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BACKDROP, surface })
    expect(await ui.find({ type: 'Svg' })).toBeDefined()
    await ui.unmount()
  }
})
