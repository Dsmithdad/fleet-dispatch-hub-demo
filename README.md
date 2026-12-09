# Fleet Dispatch Hub — Public Demo

This is a public, read-only interface demo for Fleet Dispatch Hub. Every displayed record is synthetic and created for demonstration. The site does not connect to SharePoint, Microsoft 365, or any production system.

The demo preserves the Dispatch Board, Dashboard, Foremen, Vehicles, and Notification Log views. Its data adapter only returns local sample records; it has no create, update, delete, or network data methods.

## Run locally

```bash
npm ci
npm run dev
```

## Build

```bash
npm ci
npm run build
```

The static production site is written to `dist/`. GitHub Pages deployment is handled by the workflow in `.github/workflows/pages.yml`.

## Important limitations

- The site uses synthetic sample data only. It is not connected to production SharePoint.
- This demo does not validate SharePoint authentication, permissions, App Catalog deployment, or live data.
- The site is public and contains no production records, credentials, or SharePoint list configuration.
