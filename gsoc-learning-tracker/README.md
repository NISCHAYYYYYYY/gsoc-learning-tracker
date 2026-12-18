# GSoC Learning Tracker

A responsive personal dashboard for organising GSoC preparation.

## Run locally
Open `index.html` in a modern browser. No build step or server is required.

## Features
- Dashboard with progress, pending tasks, PR totals and upcoming deadlines
- Editable learning-module progress
- Add, edit, complete and delete tasks
- Track GitHub pull requests and their status
- Create, edit and delete study notes
- Curated documentation links
- Dark/light theme toggle
- Browser `localStorage` persistence

## Data and privacy
All tracker data is saved in the browser's localStorage on the device where the site is opened. It is not synced between browsers or devices. Use the browser's developer tools to clear the site's local storage if you want to reset the sample data.

## Deploy
Push this folder to GitHub and import the repository into Vercel. Use the project root as the root directory; no build command or output directory is needed for this static site.
