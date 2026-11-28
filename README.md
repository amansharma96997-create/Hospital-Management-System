# Hospital Management System

A front-end **Hospital Management System** built with only **HTML, CSS and
JavaScript** (no framework, no server, no database). All data is stored in the
browser using `localStorage`, so the project runs as a plain static website and
can be hosted for free on **GitHub Pages**.

**Live demo:** `https://<your-username>.github.io/<repository-name>/`

## Features
- Admin login / logout (demo credentials: `admin` / `admin123`)
- Dashboard with live statistics and upcoming appointments
- Patients: add, edit, delete and search, with form validation
- Doctors: add and delete, with consultation fee
- Appointments: book, mark completed / cancelled, delete; double-booking of a
  doctor at the same date and time is blocked
- Billing: automatic total calculation, mark as paid, print bill
- Responsive layout for desktop and mobile

## Project structure
```
hospital-management-system/
├── index.html      # page structure
├── style.css       # styling and responsive layout
├── script.js       # all application logic
├── README.md
└── screenshots/
```

## Run locally
Just double-click `index.html`, or serve the folder:
```
python -m http.server 8000
```
then open http://localhost:8000

## Publish on GitHub Pages
1. Create a new public repository on GitHub (for example `hospital-management-system`).
2. Upload all files of this folder (keep `index.html` in the root of the repository).
3. Open **Settings → Pages**.
4. Under **Build and deployment** choose **Deploy from a branch**, select branch
   `main` and folder `/ (root)`, then click **Save**.
5. After a minute the site is live at
   `https://<your-username>.github.io/<repository-name>/`.

## Note
This is a college project. Login is a demo only and data stays in the user's own
browser; it is not suitable for storing real patient information.

## Technologies
HTML5 · CSS3 (Flexbox, Grid, media queries) · JavaScript (ES6, DOM, localStorage)
