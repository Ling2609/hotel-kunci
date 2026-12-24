# Hotel Kunci: Advanced Database revision

A hotel where each of the 13 rooms is one exam topic: a short animated lesson, a story, memory lines, keyword pairs, something to play with, a quick check and essay practice. There are also flashcards, a mixed drill and three practice papers.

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
| `rooms.js` | Stories, memory lines and quick questions |
| `chinese.js` | The Chinese 口诀 for each English line |
| `scenes.js` | What happens and what is said in the animated lessons |
| `movie.js` | The animation player |
| `pairs.js` | Keyword pairs |
| `practice.js` | Essay questions, model answers, exam patterns, practice papers and game data |
| `play.js` | The games |
| `art.js` | The room drawings |
| `app.js` | Pages, progress, reading aloud and marking |

To change a question, edit `rooms.js`. In every quick question the **first** option is the right answer. The page shuffles them.

## Good to know

- The animated lessons run in the page itself, so there are no video files. All 13 take about 15 minutes. **Watch** in the top menu plays them in a row.
- In a lesson, click the picture first, then use Space to play or pause and the arrow keys to step.
- To change what Mei or Aina says, edit the line in `scenes.js`.
- Reading aloud uses the browser's built-in voice.
- "Ask Claude to mark it" works only in the claude.ai version, so the button is hidden here. "Check key points" and the model answers still work.
- Memory lines are in English. The **中文** button at the top switches them to the Chinese 口诀, and **English** switches back. The browser remembers your choice.
- If you change an English memory line, change its left side in `chinese.js` too.
- The button at the top right switches between light and dark mode. The page starts in light mode.
- Progress and typed answers are saved only in the browser you use. To move them, open the hotel page, copy the progress code at the bottom and load it on the other device.
- The marks and the practice paper layout are guesses, not official.
