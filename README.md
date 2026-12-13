<div align="center">

# ReadCLI

**By LegendKaymak**

[Download ZIP](https://github.com/LegendKaymak/ReadCLI/archive/refs/heads/main.zip) · [Türkçe kılavuz](README.tr.md) · [Keyboard shortcuts](#keyboard)

</div>

```text
      ▀▀██▄▄                           ReadCLI                 By LegendKaymak
          ▀███▄▄
   ▀▀██▄▄   ▀████▄                     KİTAPLIK                         1 eser
      ▀███▄▄  ▀████▄                   ───────────────────────────────────────
  ▀▀▄▄▄  ▀███▄ ▐██▓██▄                     Son Sefer • Kısa öykü          0%
     ▀███▄▄████████████▄▄
        ▀█▓████████████████▄
        ▄█▓██████████▀▀▀▀████▄
       ▐█▓██████████  ▀█  ████▌
       █▓█████▓▓▓▓██▄    ▄██▀▀▀▄▄
       █▓██▀░▒▒▒▒░▀████████ ▄▀▀▓██▄
      ▐█▓█▌░▒▓▓▓▒░▐███████▌ ▓▄▄░░▓█▌
      ██▒▓█▄░▒▒▒░▄█████████ ▀▀▀▀▄░██
      █▓░▒▓████████████████ ▐▓▀  ▐█▀
     ▄█▒░░▒▓▓████████████▀   ▀   ▀
    ▄█▓▒▒░░▀▓▓▀▀██████▓▀
   ▄█▓▀▀▓▓▒░░▀▀▓▄▄▄▓▓▀                 ───────────────────────────────────────
  ▐█▀▄▓▄ ▀▀▓▒░░░░▒▒▀                   270 kelime   ·   0 ayraç          1 / 1
   █▓▀ ▀▓▓▄▄▀▀▓▒▒▀
    ▀     ▀▀▀▀▀▀                       ↑↓ Seç   Enter Oku   A Aktar   / Ara
                                       S Filtre  P Portre  ? Yardım  Q Çık
```

Read books in your terminal on Windows or Linux. ReadCLI opens to your library with your most recent book selected. Press **Enter** to pick up where you left off.

The interface is in Turkish. The first launch includes *Son Sefer*, a short story you can open before importing your own books.

## Run locally

Extract the ZIP and open a terminal inside the extracted folder. ReadCLI uses [Node.js](https://nodejs.org/) 18 or newer and has no npm dependencies.

**Windows CMD** · Double-click `ReadCLI.cmd` or run it with a book path.

```bat
ReadCLI.cmd "C:\Books\The Secret Garden.epub"
```

**Debian** · Skip the first two commands if Node.js is already installed.

```sh
sudo apt update
sudo apt install nodejs
node readcli.js
```

On other Linux distributions, run the same `node readcli.js` command. Use a UTF-8 terminal at least 76 columns wide and 23 rows tall for the full layout.

The cockatiel appears beside your library in three sizes. At 101 × 36 or larger you get the original portrait. Press **P** to view it on its own, where 65 × 36 is enough for the original. Press **P** again to return to your books.

## Bring your books

Press **A** in the library and paste a file path. To import several books and print the library without entering the reader, run

```sh
node readcli.js "novel.epub" "notes.md" "essay.docx" --list
```

| Files | What you see |
| --- | --- |
| TXT, MD | Plain text, including Markdown punctuation |
| EPUB | Text in spine order from DRM-free books |
| DOCX, HTML, HTM, FB2 | Extracted text with basic paragraph breaks |

Images and complex layouts are omitted. PDF is unsupported. The file limit is 32 MiB, including a separate 32 MiB limit on extracted archive content. Only import files you trust.

## Keyboard

| Key | Library | Reader |
| --- | --- | --- |
| ↑ ↓ | Select a book | Turn pages |
| Enter | Open selection | Next page |
| / | Filter titles | Find text |
| P | Show or close the cockatiel portrait | |
| F · S | Star a book · Show starred books | |
| N · G | | Next match · Go to page |
| B · M | | Add a bookmark with a note · Browse bookmarks |
| Esc | Clear title filter | Return to library |

The reader uses white text on black. Press **+** or **−** to adjust line width, **?** for help and **Q** to quit. Reading time is estimated at 220 words per minute.

## Your library

ReadCLI stores text copies, bookmarks and reading positions in `~/.readcli` on Linux or `%USERPROFILE%\.readcli` on Windows. Back up that folder to move your library. Keep the original books for their formatting. Open only one session per library at a time.

<details>
<summary>Running the tests</summary>

Run `node test.js` from the project directory. The tests use a temporary library and cover document parsing, the startup screen, favorites, page navigation and resume.

</details>

Press **Z** while reading to toggle focus mode. Save up to six lines of ASCII art as `logo.txt` in your library folder to customize the header.
