# LinkVault

A lightweight bookmark manager that runs entirely in the browser. Save links with tags, filter and search them, and back everything up as JSON.

## Features

- 🔖 Save links with a title, URL, and comma-separated tags
- 🔍 Live search across titles, URLs, and tags
- 🏷️ Tag filter chips — click a tag to filter instantly
- 📤 Export to JSON and 📥 import from a previous backup
- 🔒 Data stays in `localStorage`; nothing is uploaded anywhere

## Run locally

Open `index.html` directly, or:

```bash
python3 -m http.server 8000
# visit http://localhost:8000
```

## Notes

Imported links are appended (duplicates are allowed) so you can merge backups safely.

## License

MIT © Tejas Garad
