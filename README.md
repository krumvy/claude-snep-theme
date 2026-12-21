# snep-night

A cozy dark theme for the Code tab of the Claude desktop app. A sleepy pixel-art snep (snow leopard) lies on a branch beside your chat and slowly swings its tail.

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

Answer `y` to add the marketplace, then choose a scope. Pick the user scope to get the theme in every session. Then start a new session in the desktop app.

## Good to know

- The theme is dark only.
- Changing the app's colors needs Claude Code 2.1.324 or later.
- Claude Code in the terminal doesn't draw backdrops, so the snep only shows up in the app.
- The snep sits in the space to the right of the chat. In a narrow window, the chat covers part of it.

To turn the theme off:

```bash
claude plugin disable snep-night@claude-snep-theme
```

## License

The theme and its artwork are under the [MIT license](LICENSE). The color helper, `hooks/make-colors.js` and `hooks/make-colors.d.ts`, is copied unchanged from Claude Code's own guide for writing mods and isn't covered by it.

Made by fugaiii with Claude Code.
