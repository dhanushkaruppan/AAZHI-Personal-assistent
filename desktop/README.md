# Run AAZHI like a desktop app (Windows)

These scripts give AAZHI a real desktop presence: its own icon, its own window,
no browser chrome and no visible terminal.

## One-time setup

Double-click **`AAZHI Install.bat`**. It creates an **AAZHI** shortcut on your
Desktop and in your Start Menu, using the app icon in `frontend/icons/aazhi.ico`.

## Daily use

Double-click the **AAZHI** desktop icon. The launcher will:

1. Check `http://127.0.0.1:3000/api/health`.
2. If the backend is down, start it **silently** (output goes to
   `backend/.data/desktop-launcher.log`).
3. Wait until it is healthy, then open `http://localhost:3000/` in an
   Edge/Chrome **app window** (or the default browser if neither is installed).

## Optional controls (double-click any of them)

| Script | Effect |
| --- | --- |
| `AAZHI Enable Autostart.bat` | Starts AAZHI automatically when you sign into Windows |
| `AAZHI Disable Autostart.bat` | Removes the auto-start entry |
| `AAZHI Stop.bat` | Stops the local backend (frees port 3000) |

Auto-start and the desktop shortcut are independent: disabling auto-start does
not remove the desktop icon, and removing the desktop icon does not disable
auto-start. All entries point at `AAZHI Desktop.vbs`, so moving the whole
project folder means re-running **`AAZHI Install.bat`**.

## Browser install (alternative)

Open <http://localhost:3000/> in Edge or Chrome and use
**… → Apps → Install AAZHI**. The PWA manifest and icons live in
`frontend/` and are served at `/aazhi/`. Use the scripts above if you also want
auto-start.

## Troubleshooting

- App window opens but says the server is unreachable → check
  `backend/.data/desktop-launcher.log`.
- Port 3000 already used by something else → run `AAZHI Stop.bat`, or change
  the port in the backend and update `appUrl` in `AAZHI Desktop.vbs`.
- Shortcut has a generic icon → re-run `AAZHI Install.bat` after moving the
  project (the icon path is absolute in `.lnk` files).
