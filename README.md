<div align="center">

<img src="docs/library.png" alt="ReadCLI library: a cockatiel drawn in block characters beside a list of five books with reading progress" width="760">

<h1>ReadCLI</h1>

A quiet book reader for the terminal.<br>
Windows CMD and Linux · Node.js 18+ · no dependencies

<a href="https://github.com/LegendKaymak/ReadCLI/archive/refs/heads/main.zip">Download ZIP</a>
&nbsp;·&nbsp;
<a href="README.tr.md">Türkçe</a>
&nbsp;·&nbsp;
<a href="#keys">Keys</a>

</div>

<br>

ReadCLI opens on your library with the last book you read already selected. Press **Enter** and you are back on the page where you stopped. White text, black background, nothing else on screen.

The interface is in Turkish. On first launch the library holds *Son Sefer*, a short story, so there is something to open before you import your own books.

## Start

Download the ZIP, extract it and open a terminal in that folder.

**Windows** — double-click `ReadCLI.cmd`, or pass it a book:

```bat
ReadCLI.cmd "C:\Books\The Secret Garden.epub"
```

**Debian / Ubuntu** — skip the first two lines if Node.js 18+ is already installed:

```sh
sudo apt update
sudo apt install nodejs
node readcli.js
```

Any other Linux runs the same `node readcli.js`. Use a UTF-8 terminal of at least **76 × 23** for the full layout.

## Reading

<div align="center">
<img src="docs/reader.png" alt="ReadCLI reader showing page 2 of 4 of the short story Son Sefer, with a progress bar and minutes left" width="620">
</div>

<br>

The bottom line shows how far you are and roughly how many minutes are left, counted at 220 words per minute. Your position is saved on every page turn.

Press **Z** for focus mode, which hides the title, progress bar and key hints and leaves only the text. Press **+** or **−** to widen or narrow the column.

## Importing books

Press **A** in the library and paste a file path. To import from the command line and print the library without opening the reader:

```sh
node readcli.js "novel.epub" "notes.md" "essay.docx" --list
```

| Format | What you get |
| --- | --- |
| `.txt` `.md` | The text as written, Markdown symbols included |
| `.epub` | Chapters in reading order (DRM-free books only) |
| `.docx` `.html` `.htm` `.fb2` | The text with paragraph breaks |

Text files can be UTF-8, Windows-1254 or UTF-16 LE with a BOM. Images, footnotes and complex layouts are dropped. PDF is not supported. Each file can be up to 32 MiB, and so can the text unpacked from an EPUB or DOCX. Only import files you trust.

<h2 id="keys">Keys</h2>

| | Library | Reader |
| --- | --- | --- |
| **↑ ↓** | Select a book | Turn the page |
| **← →** | **→** opens the book | Turn the page |
| **Enter** | Open or continue | Next page |
| **Space** | | Next page |
| **Home · End** | | First · last page |
| **G** | | Go to page |
| **/** | Filter titles | Search the text |
| **N** | | Next match |
| **B** | | Bookmark this page, with an optional note |
| **M** | | List bookmarks: type a number to jump, a negative number to delete |
| **F** | Star or unstar | |
| **S** | Starred only / all books | |
| **P** | Cockatiel portrait | |
| **Z** | | Focus mode |
| **Esc** | Clear the title filter | Back to the library |
| **K** | | Back to the library |
| **+ −** | | Wider · narrower column |
| **?** | Help | Help |
| **Q** | Quit | Quit |

## The cockatiel

The library is drawn next to a cockatiel in block characters. It comes in three hand-cut sizes and ReadCLI picks the largest one your window can hold: the full portrait needs about **101 × 36**. Press **P** to see it on its own, where **65 × 36** is enough for the full size, and **P** again to go back.

To replace the header with your own art, save up to six lines of ASCII as `logo.txt` in your library folder. About 60 columns wide works best.

## Where your library lives

| System | Folder |
| --- | --- |
| Linux | `~/.readcli` |
| Windows | `%USERPROFILE%\.readcli` |

The folder holds a plain-text copy of each book, plus your bookmarks, stars and positions. Copy it to move your library to another machine. Set `READCLI_HOME` to keep it somewhere else. Your original files are never changed, so keep them for their formatting. Avoid running two ReadCLI windows on the same library at once.

On first launch, if there is no `.readcli` folder yet but an older `.pagehaven` library exists, ReadCLI copies it over.

## Tests

```sh
node test.js
```

The tests run against a temporary library and cover every import format, the three portrait sizes, stars, page navigation and resuming.

<br>

<div align="center"><sub>ReadCLI · By LegendKaymak</sub></div>
