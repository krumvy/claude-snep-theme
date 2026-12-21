import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

// Warm cocoa by moonlight, with cream words and peach accents.
const { theme, problems } = makeColors({
  label: 'Snep night',
  only: 'dark',
  roles: { accent: '#f0a37a', danger: '#e2685c', success: '#8fb573', warning: '#e0b04f', pro: '#c79bc4' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#211714',
        'surface-1': '#291d19',
        'surface-2': '#31241f',
        'surface-3': '#382a24',
        'text-primary': '#f8ebdc',
        'text-secondary': '#dcc8b5',
        'text-muted': '#bba48f',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'snep', glass: { blur: 0, tint: '#281c18', opacity: 0.5 } },
}

const STYLE: ThemeSetArgs['style'] = {
  // Toasted peach for the person, cocoa for Claude. The small corner is the bubble's tail.
  UserMessage: {
    color: '#fff1e2',
    backgroundColor: '#693e2a',
    borderColor: '#a56a4c',
    borderWidth: 1,
    radius: [22, 22, 6, 22],
    paddingX: 18,
    paddingY: 12,
    shadow: { y: 2, blur: 8, color: '#0000004d' },
  },
  AssistantMessage: {
    color: '#f8ebdc',
    backgroundColor: '#35261f',
    borderColor: '#4d382e',
    borderWidth: 1,
    radius: [22, 22, 22, 6],
    paddingX: 18,
    paddingY: 12,
    shadow: { y: 2, blur: 8, color: '#00000040' },
  },
  Heading: { fontFamily: ['mono'] },
  ToolUse: { fontFamily: ['mono'], color: '#dcc8b5', backgroundColor: '#2a1e1a', radius: 14, paddingX: 10, paddingY: 2 },
}

// Short, quiet and round. No ambience.
const SOUND: ThemeSetArgs['sound'] = {
  cues: {
    send: { layers: [{ wave: 'sine', notes: ['G4', 'C5'], step: 0.07, gain: 0.16, attack: 0.01, release: 0.18 }], reverb: 0.15 },
    done: { layers: [{ wave: 'triangle', notes: ['E4', 'G4', 'C5'], step: 0.12, gain: 0.16, attack: 0.015, release: 0.4 }], reverb: 0.25 },
    ask: { layers: [{ wave: 'sine', notes: ['C5', 'E5'], step: 0.14, gain: 0.16, attack: 0.015, release: 0.3 }], reverb: 0.2 },
    error: { layers: [{ wave: 'sine', notes: ['E4', 'C4'], step: 0.16, gain: 0.16, attack: 0.02, release: 0.35 }], reverb: 0.15 },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    // A build that lacks sound or style refuses the whole set, so step down.
    let set
    try {
      set = await $.theme.set({ ...LOOK, style: STYLE, sound: SOUND })
    } catch (error) {
      $.ui.log(String(error))
      try {
        set = await $.theme.set({ ...LOOK, style: STYLE })
      } catch (styleError) {
        $.ui.log(String(styleError))
        set = await $.theme.set(LOOK)
      }
    }
    if (!set.isDrawn) {
      $.ui.log(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'snep') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return (
      <Svg
        source={SCENE}
        alt="A pixel art snow leopard lying on a branch across from a big peach full Moon, its tail swaying slowly"
        isInteractive
      />
    )
  })
}
