# AI Code Review

Angular 19 app with Tailwind CSS, Monaco Editor, and structured AI code review UI.

## Local development

```bash
npm install
npm start
```

Open [http://localhost:4200/](http://localhost:4200/).

## Build

```bash
npm run build
```

Output: `dist/ai-code-review/browser/`

## Deploy to GitHub Pages

This repo includes a GitHub Actions workflow (`.github/workflows/deploy-github-pages.yml`) that builds and publishes the app on every push to `main`.

### One-time setup

1. **Create a GitHub repository** (for example `ai-code-review`).
2. **Push this project** (see commands below).
3. In the repo on GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **GitHub Actions**.
5. Push to `main` (or run the workflow manually under **Actions → Deploy to GitHub Pages → Run workflow**).

Your site will be available at:

`https://<your-github-username>.github.io/<repository-name>/`

The workflow sets `--base-href` to `/<repository-name>/` automatically so assets and Monaco workers load correctly.

### Push to GitHub

Replace `<your-username>` and `<repository-name>` with your values:

```bash
git init
git add .
git commit -m "Initial commit: AI code review app"
git branch -M main
git remote add origin https://github.com/<your-username>/<repository-name>.git
git push -u origin main
```

If the remote already exists, use `git push` after committing.

## Tests

```bash
npm test
```

Karma uses a Monaco stub in tests (see `angular.json` → `test` → `fileReplacements`).
