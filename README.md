# LWC study notes

Complete notes for Lightning Web Components, from zero to about 3 years of experience.
Release: **Winter '27, API version 68.0**, the latest generally available release on 29 December 2026.

## Start here

Open **`LWC-Complete-Notes.pdf`**. It is one book with all modules, code, answers, cheat sheets, a glossary and an index of the components. The contents, the bookmarks and the topic numbers are links.

The same notes are also web pages: open `notes/index.html` in a browser. No internet connection is needed.

| Folder | Content |
|---|---|
| `LWC-Complete-Notes.pdf` | All notes in one PDF book, A4 |
| `notes` | 15 modules, master cheat sheet, skills checklist, sources, glossary and appendix, as HTML pages |
| `code` | Salesforce DX project with the code of all examples. Read `code/README.md` first. |
| `_source` | The text of the notes in Markdown, and the two small programs that build the pages and the PDF |

## Print

The PDF has A4 pages. To print only a cheat sheet, look up its page number in the contents. Each module cheat sheet is exactly one page.

## Change the notes

1. Change a `.md` file in `_source`.
2. Run `node _source/build.mjs` in this folder. It builds the web pages and checks all links.
3. Run `node _source/build-pdf.mjs` to build the web pages and the PDF. It needs Google Chrome or Microsoft Edge, and takes about 30 seconds.

The code blocks in the notes are read from the `code` folder. If you change a component and build again, the notes show the new code.
