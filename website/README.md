# AI Registry website

The static React + Vite site that renders the consolidated feed and the `/docs` pages. It reads the JSON that `npm run consolidate` writes, so run it from the repository root with `npm run dev`; see [`DEVELOPMENT.md`](../DEVELOPMENT.md). The rules it follows are in [`AGENTS.md`](../AGENTS.md).

The production build uses the prepared `api/v1/organizations.json` to add a directory for readers without JavaScript and an HTML page at each `/orgs/<id>`. These pages share the Vite entry point, so a link with an artifact query still opens the detail view in the app. To check a profile, build with `npm run website:build` from the repository root after `npm run website:prepare` and inspect `website/dist/orgs/<id>/index.html`.
