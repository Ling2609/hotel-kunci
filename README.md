# Hotel Kunci: Advanced Database revision

A hotel where each of the 13 rooms is one exam topic: a story, a 口诀, keyword pairs, something to play with, a quick check and essay practice.

## Run it

Download the files and open `index.html` in Chrome or Edge. Keep all the files in the same folder. There is nothing to install.

You need the internet only for the fonts. Without it, the page uses your computer's own fonts.

## Host it on GitHub Pages

1. Push these files to a repository, with `index.html` at the top level.
2. Open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
4. Wait a minute or two. The link appears on the same page.

## Files

| File | What is in it |
|---|---|
| `index.html` | The page and the top menu |
| `style.css` | Colours and layout |
| `rooms.js` | Stories, 口诀 and quick questions |
| `pairs.js` | Keyword pairs |
| `practice.js` | Essay questions, model answers, exam patterns, practice papers and game data |
| `play.js` | The games |
| `art.js` | The room drawings |
| `app.js` | Pages, progress, reading aloud and marking |

To change a question, edit `rooms.js`. In every quick question the **first** option is the right answer. The page shuffles them.

## Good to know

- Reading aloud uses the browser's built-in voice.
- "Ask Claude to mark it" works only in the claude.ai version, so the button is hidden here. "Check key points" and the model answers still work.
- Progress and typed answers are saved only in the browser you use.
- The marks and the practice paper layout are guesses, not official.
