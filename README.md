# snep-night

A cozy dark theme for Claude Code, in the Code tab of the Claude desktop app and in the terminal. A sleepy pixel-art snep (snow leopard) lies on a branch beside your chat and slowly swings its tail.

![The theme with a demo chat: the Moon at top left, the snow leopard on its branch at right, and rounded cocoa and peach message bubbles in between](docs/preview.png)

*Preview made from the theme's own artwork and colors, with demo messages. The real app looks slightly different.*

<img src="docs/snep.gif" width="352" alt="The pixel snow leopard blinking and swinging its tail">

## What's in it

- **The snep** swings its tail, breathes, blinks and flicks its ear.
- **The Moon** is a 48-pixel full Moon with north up. Its seas and bright craters are placed by approximate lunar coordinates, so you can find Mare Imbrium, Tycho and Copernicus.
- **The sky** has ASCII stars, and there's ASCII grass on the hills.
- **The chat** gets round message bubbles in toasted peach and cocoa, and a monospace font for headings and tool rows.
- **Sounds** are a few soft notes when you send a message, when Claude finishes or asks something, and when there's an error. They stay off until you press the speaker in the title bar.

If your system asks for reduced motion, the scene stays still.

## In the terminal

The terminal can't draw backdrops, so it gets a tiny version of the scene above the prompt: a mini Moon, ASCII stars and a very small snep that blinks and swings its tail.

![The strip above the terminal prompt: a small pixel Moon on the left, ASCII stars, and a tiny snow leopard on a branch on the right](docs/terminal.png)

In a big window, it grows:

![A full-screen terminal filled with dim ASCII stars, with a detailed pixel Moon at top left and a bigger snow leopard with a ringed tail at bottom right](docs/terminal-large.png)

- Dim ASCII stars fill the rest of the window and slowly twinkle. They only show in blank spots, never over text, and can't be selected or copied. This needs Claude Code 2.1.331 or later in [fullscreen rendering](https://code.claude.com/docs/en/fullscreen), which `/tui fullscreen` turns on.
- With the stars on and enough room, the Moon hangs at the top left while the chat is empty. When messages appear it sets, down to the strip, so it never gets in the way of the words. `/clear` brings it back up.
- Type `/snep` to hide the scene and the stars or bring them back. Your choice is remembered.
- Type `/theme` and pick **Snep night** for matching cocoa and peach colors. It builds on the colorblind-friendly dark theme, so removed and added lines are red and blue.
- The strip spans the whole width. It takes seven rows, or sixteen with a bigger, more detailed snep and Moon when the terminal is at least 48 rows tall and about 155 columns wide.
- It hides itself in terminals smaller than 24 rows or 37 columns.
- It holds still if you turned on `prefersReducedMotion` in Claude Code's settings.

## Install

In the Claude desktop app, click **+** next to the prompt box, then **Plugins**. Choose **Add marketplace**, enter `fugaiii/claude-snep-theme`, then choose **Add plugin**.

From a shell:

```bash
claude plugin install snep-night --marketplace fugaiii/claude-snep-theme
```

At the prompt of a Claude Code terminal session:

```
/plugin install snep-night --marketplace fugaiii/claude-snep-theme
```

Answer `y` to add the marketplace, then choose a scope. Pick the user scope to get the theme in every session. Then start a new session.

## Good to know

- The desktop theme is dark only.
- Changing the desktop app's colors needs Claude Code 2.1.324 or later.
- In the app, the snep sits in the space to the right of the chat. In a narrow window, the chat covers part of it.

To turn the theme off:

```bash
claude plugin disable snep-night@claude-snep-theme
```

## License

The theme and its artwork are under the [MIT license](LICENSE). The color helper, `hooks/make-colors.js` and `hooks/make-colors.d.ts`, is copied unchanged from Claude Code's own guide for writing mods and isn't covered by it.

Made by fugaiii with Claude Code.
