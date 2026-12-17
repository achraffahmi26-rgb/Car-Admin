# Car Admin — Car Management System

A **front-end-only** admin dashboard for a car rental/management business,
built with HTML, CSS and vanilla JavaScript: vehicles, clients and rental
contracts, with a dashboard overview. Data is persisted in the browser's
`localStorage`.

> Learning/demo project. The login is a local demo check — it is not real
> authentication and must not protect real business data.

<p align="center"><img src="docs/screenshots/02-dashboard.png" alt="Dashboard" width="760"></p>

🎬 [Demo video](docs/demo.mp4) (17 s)

## Features

- **Login** (`index.html`) with a Bootstrap-styled card.
- **Dashboard** (`pages/dashboard.html`): fleet/client/contract overview,
  **active-contract count**, revenue chart and recent contracts.
- **French UI + MAD currency** throughout (dates `fr-FR`, amounts in
  Moroccan dirhams); stored contract status values are unchanged and only
  their displayed labels are translated.
- **Vehicles** (`pages/vehicles.html`): vehicle CRUD and availability.
- **Clients** (`pages/clients.html`): client CRUD.
- **Contracts** (`pages/contracts.html`): rental contracts linking clients and
  vehicles, dates and amounts.
- **Persistence** via `localStorage`; shared helpers in `js/utils.js` and
  session handling in `js/auth.js`.

## Technologies

- HTML5, CSS3 (`css/style.css`), JavaScript vanilla (one script per module)
- Bootstrap 5, Bootstrap Icons and Chart.js **vendored locally**
  (`css/`, `js/vendor/`) — no CDN, works fully offline
- `localStorage` — no backend, no build step

## Structure

The application currently lives in the `javascript Car Admin/` subfolder
(kept as-is so existing relative paths and links keep working):

```text
Car-Admin/
├── README.md
├── .gitignore
├── docs/
│   ├── demo.mp4               # Demo video (17 s)
│   └── screenshots/           # Login, dashboard, vehicles, clients, contracts
└── javascript Car Admin/
    ├── index.html             # Login
    ├── pages/
    │   ├── dashboard.html
    │   ├── vehicles.html
    │   ├── clients.html
    │   └── contracts.html
    ├── css/                   # style.css (crimson/charcoal theme) + Bootstrap local
    ├── js/vendor/             # Bootstrap bundle + Chart.js (local, no CDN)
    └── js/
        ├── auth.js            # Demo session handling
        ├── login.js
        ├── dashboard.js
        ├── vehicles.js
        ├── clients.js
        ├── contracts.js
        └── utils.js           # Shared storage/format helpers
```

## Run it

No installation needed. Serve the app folder with any static server
(quote the path — it contains spaces):

```bash
cd "javascript Car Admin"
python3 -m http.server 8000
# then open http://localhost:8000/
```

The demo credentials are defined in the demo code (`js/auth.js`) and are
intentionally not republished here.

## Screenshots

_Real captures of the app running locally with fictional demo data.
Identity: **crimson + charcoal** automotive theme._

| Login | Dashboard |
| --- | --- |
| <img src="docs/screenshots/01-login.png" alt="Login" width="430"> | <img src="docs/screenshots/02-dashboard.png" alt="Dashboard" width="430"> |
| **Vehicles** | **Clients** |
| <img src="docs/screenshots/03-vehicles.png" alt="Vehicles" width="430"> | <img src="docs/screenshots/04-clients.png" alt="Clients" width="430"> |
| **Contracts** | |
| <img src="docs/screenshots/05-contracts.png" alt="Contracts" width="430"> | |

## Known limitations

- Demo-only login: credentials and the session flag live in the browser.
- Data is stored in one browser only; clearing site data deletes it.
- Folder name contains spaces, which complicates URLs and shell commands —
  renaming it (and updating links) is a possible cleanup, to be done
  deliberately rather than silently.

## Robustness notes

- Stored text is escaped before rendering (`escapeHtml` in `js/utils.js`).
- Corrupted stored JSON is tolerated instead of breaking the pages.
- Reversed contract dates are rejected instead of being masked.
- The login error does not reveal the demo credentials.

## Possible improvements

- Backend + database with real authentication and multi-user access.
- Rename the app folder to a space-free name once links can be updated.

## Author

Achraf Fahmi
