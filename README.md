# LWC study notes

Complete notes for Lightning Web Components, from zero to about 3 years of experience.
Release: **Winter '27, API version 68.0**, the latest generally available release on 29 December 2026.

## Start here

Open `notes/index.html` in a browser. It shows the roadmap with links to all modules. No internet connection is needed.

| Folder | Content |
|---|---|
| `notes` | 15 modules, master cheat sheet, skills checklist and sources, as HTML pages |
| `code` | Salesforce DX project with the code of all examples. Read `code/README.md` first. |
| `_source` | The text of the notes in Markdown, and the small program that builds the pages |

## Print or save as PDF

Open a module, press Ctrl+P and choose "Save as PDF". Each cheat sheet starts on a new page.

## Change the notes

1. Change a `.md` file in `_source`.
2. Run `node _source/build.mjs` in this folder.

The code blocks in the notes are read from the `code` folder. If you change a component and build again, the notes show the new code.
