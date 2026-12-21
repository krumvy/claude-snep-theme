import type { On } from 'claude-code'

import type { Art } from './mini'
import { INK, LARGE, SMALL } from './mini'

// The terminal draws no backdrop, so a strip above the prompt holds a tiny
// version of the scene: the Moon, ASCII stars and the snep, two pixels a cell.
// It spans the whole width, and a big window gets the larger drawing.
const KEY = 'scene'
const HIDDEN = 'isTerminalSnepHidden'
const TICK_MS = 380
// The sky under the whole window changes slowly, and stays dimmer than words.
const SKY = 'site:underlay'
const SKY_KEY = 'sky'
const SKY_MS = 2400
// Rows at the foot with no stars, so none looks like something typed.
const PROMPT_ROWS = 4
const MOON_LEFT = 4
// Rows from the top of the window to the Moon, clear of the session's header.
const MOON_ROW = 7
const MOONRISE_MS = 700
const SKY_INKS = [0x5c483c, 0x6b5446, 0x7d6353, 0x94765f]
// The most a Raster takes.
const MAX_COLUMNS = 512
const LARGE_FROM = { columns: 150, rows: 48 }
const CLEAR = 0x01000000
const HALF_TOP = 0x2580
const HALF_BOTTOM = 0x2584
const STARS = '.+.*.:\'.+.'
const GRASS = '.:"^,;'

const noise = (x: number, y: number) => {
  const wave = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return wave - Math.floor(wave)
}

const inkOf = (letter: string | undefined) => (letter === undefined ? undefined : INK[letter])

const pack = (words: Uint32Array) =>
  (new Uint8Array(words.buffer) as Uint8Array & { toBase64: () => string }).toBase64()

/** The cell for two pixels, one above the other, or none where both are clear. */
const cellOf = (top: number | undefined, bottom: number | undefined): [number, number, number] | undefined => {
  if (top !== undefined) {
    return [HALF_TOP, top, bottom ?? CLEAR]
  }
  return bottom === undefined ? undefined : [HALF_BOTTOM, bottom, CLEAR]
}

const rowsOf = (art: Art) => art.height / 2

/** The strip at one moment, packed as a Raster takes it. */
const paint = (art: Art, columns: number, tick: number, hasSky: boolean, isMoonUp: boolean): string => {
  const rows = rowsOf(art)
  const words = new Uint32Array(columns * rows * 3)
  const snepX = columns - art.width
  const hasMoon = !isMoonUp && columns >= art.width + art.moon.length * 2
  const frame = art.frames[tick % art.frames.length] ?? ''
  const isBlinking = tick % 21 >= 19

  const pixel = (x: number, y: number) => {
    if (x >= snepX) {
      const at = x - snepX
      const lid = isBlinking ? art.blink[y - art.blinkRow]?.[at] : undefined
      return inkOf(lid !== undefined && lid !== '.' ? lid : frame[y * art.width + at])
    }
    return hasMoon ? inkOf(art.moon[y]?.[x - 2]) : undefined
  }

  for (let row = 0; row < rows; row++) {
    for (let x = 0; x < columns; x++) {
      const cell = cellOf(pixel(x, row * 2), pixel(x, row * 2 + 1))
      if (cell !== undefined) {
        words.set(cell, (row * columns + x) * 3)
        continue
      }
      let glyph = 0x20
      let front = CLEAR

      if (row === rows - 1 && noise(x, 9) < 0.2) {
        glyph = GRASS.charCodeAt(Math.floor(noise(x, 5) * GRASS.length))
        front = 0x8a6249
      } else if (!hasSky && row < rows - 1 && noise(x, row) < 0.045) {
        glyph = STARS.charCodeAt(Math.floor(noise(x, row + 40) * STARS.length))
        // A few stars dim and brighten, each at its own slow pace.
        const isDim = noise(x, row + 80) < 0.4 && Math.floor(tick / 6 + noise(row, x) * 4) % 4 === 0
        front = isDim ? 0x6b5446 : 0xd9b48f
      }
      words.set([glyph, front, CLEAR], (row * columns + x) * 3)
    }
  }

  return pack(words)
}

type Moon = { art: Art; row: number }

/** Stars, and the Moon when it is up, for the whole window. They show only where the interface left a blank. */
const paintSky = (columns: number, rows: number, tick: number, moon: Moon | undefined): string => {
  const words = new Uint32Array(columns * rows * 3)
  const moonPixel = (x: number, y: number) =>
    moon === undefined ? undefined : inkOf(moon.art.moon[y - moon.row * 2]?.[x - MOON_LEFT])

  for (let row = 0; row < rows; row++) {
    for (let x = 0; x < columns; x++) {
      const cell = cellOf(moonPixel(x, row * 2), moonPixel(x, row * 2 + 1))
      if (cell !== undefined) {
        words.set(cell, (row * columns + x) * 3)
        continue
      }
      let glyph = 0x20
      let front = CLEAR

      if (row < rows - PROMPT_ROWS && noise(x + 0.5, row * 1.7 + 3) < 0.022) {
        glyph = STARS.charCodeAt(Math.floor(noise(x, row + 140) * STARS.length))
        const isTwinkling = noise(x, row + 180) < 0.35 && Math.floor(tick + noise(row, x) * 5) % 5 === 0
        front = isTwinkling ? 0xd9b48f : (SKY_INKS[Math.floor(noise(row + 7, x) * SKY_INKS.length)] ?? 0x6b5446)
      }
      words.set([glyph, front, CLEAR], (row * columns + x) * 3)
    }
  }

  return pack(words)
}

export const registerTerminal = (on: On) => {
  let tick = 0
  let timer: { cancel: () => void } | undefined
  let site: { requestId: string; columns: number; art: Art; isFullscreen: boolean } | undefined
  let skyTick = 0
  let skyTimer: { cancel: () => void } | undefined
  let sky: { columns: number; rows: number } | undefined
  let isHidden = false
  // The Moon sets once there is chat text, which would cut it into stripes.
  let hasText = false
  let isStill = false

  const stop = () => {
    timer?.cancel()
    timer = undefined
  }

  /** Up in the sky where there is room for it above the strip. */
  const moonNow = (): Moon | undefined => {
    if (hasText || site === undefined || !site.isFullscreen || sky === undefined) {
      return undefined
    }
    const { art } = site
    const isRoomy = sky.rows >= MOON_ROW + Math.ceil(art.moon.length / 2) + rowsOf(art) + PROMPT_ROWS + 1
    return isRoomy ? { art, row: MOON_ROW } : undefined
  }
  const isMoonUp = () => moonNow() !== undefined

  const stopSky = () => {
    skyTimer?.cancel()
    skyTimer = undefined
  }

  on('session.start', { surface: 'terminal' }, async ($, e, next) => {
    isHidden = (await $.store.get(HIDDEN)) === true
    isStill = (await $.settings.read({ key: 'prefersReducedMotion' })) === true
    await $.command.register({ name: 'snep', description: 'Show or hide the snep above the prompt' })

    return next(e)
  })

  on('command.run', { command: 'snep' }, async $ => {
    isHidden = !isHidden
    if (isHidden) {
      stop()
      stopSky()
    }
    await $.store.set(HIDDEN, isHidden)
    $.ui.invalidate('ui.render')

    return { text: isHidden ? 'The snep went to nap elsewhere. /snep brings it back.' : 'The snep is back on its branch.' }
  })

  on('ui.render', { component: 'UserMessage' }, ($, e, next) => {
    if (e.surface === 'terminal' && !hasText && e.props.text.trim() !== '/clear') {
      hasText = true
      $.ui.invalidate('ui.render')
    }
    return next(e)
  })

  on('ui.render', { component: 'CommandOutput' }, ($, e, next) => {
    if (e.surface === 'terminal' && !hasText && e.props.command !== 'clear') {
      hasText = true
      $.ui.invalidate('ui.render')
    }
    return next(e)
  })

  on('ui.render', { component: 'AssistantMessage' }, ($, e, next) => {
    if (e.surface === 'terminal' && !hasText) {
      hasText = true
      $.ui.invalidate('ui.render')
    }
    return next(e)
  })

  // A cleared chat is an empty sky again, once its last rows are gone.
  on('session.end', { reason: 'clear' }, ($, e, next) => {
    $.clock.after(MOONRISE_MS, () => {
      hasText = false
      $.ui.invalidate('ui.render')
    })

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, ($, e, next) => {
    const columns = Math.min(e.props.bodyColumns, MAX_COLUMNS)
    const windowRows = e.viewport?.rows ?? 24
    const isBig = columns >= LARGE_FROM.columns && windowRows >= LARGE_FROM.rows && e.props.maxRows >= rowsOf(LARGE)
    const art = isBig ? LARGE : SMALL
    const rows = rowsOf(art)
    const isRoomy = columns >= art.width && e.props.maxRows >= rows && windowRows >= 22

    if (e.surface !== 'terminal' || isHidden || e.props.hasSurvey || e.props.isCollapsed || !isRoomy) {
      if (e.surface === 'terminal') {
        stop()
      }
      return next(e)
    }

    const isFullscreen = e.viewport?.isFullscreen === true
    site = { requestId: e.requestId, columns, art, isFullscreen }
    if (timer === undefined && !isStill) {
      timer = $.clock.every(TICK_MS, () => {
        if (site === undefined) {
          return
        }
        tick += 1
        void $.ui
          .blit({ requestId: site.requestId, key: KEY, cells: paint(site.art, site.columns, tick, site.isFullscreen && sky !== undefined, isMoonUp()), columns: site.columns, rows: rowsOf(site.art) })
          .catch(() => undefined)
      })
    }
    const { Raster } = $.ui.resolve(e)

    return <Raster key={KEY} columns={columns} rows={rows} cells={paint(art, columns, tick, isFullscreen && sky !== undefined, isMoonUp())} />
  })

  on('ui.render', { component: 'Underlay' }, ($, e, next) => {
    if (e.surface !== 'terminal' || isHidden) {
      stopSky()
      return next(e)
    }

    const columns = Math.min(e.props.columns, MAX_COLUMNS)
    const rows = Math.min(e.props.rows, 256)
    sky = { columns, rows }
    if (skyTimer === undefined) {
      skyTimer = $.clock.every(SKY_MS, () => {
        if (sky === undefined) {
          return
        }
        skyTick += 1
        void $.ui
          .blit({ requestId: SKY, key: SKY_KEY, cells: paintSky(sky.columns, sky.rows, skyTick, moonNow()), ...sky })
          .catch(() => undefined)
      })
    }
    const { Raster } = $.ui.resolve(e)

    return <Raster key={SKY_KEY} columns={columns} rows={rows} cells={paintSky(columns, rows, skyTick, moonNow())} />
  })
}
