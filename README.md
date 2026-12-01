# Mokio

Mokio manages UI prototypes: screens, review comments, spec. This repo is the real app, built in phases from the [Mokio prototype](https://claude.ai/artifact/9UnAfKtWVGTWKK6MKQsMuL).

## Phase 1: clickable app

- Sign in by picking a role (no names; a person is shown by their role) (Owner, Designer, Reviewer, Developer). "View as" in the top bar switches role.
- Two built-in sample prototypes, Nest and Tazko. Creating new ones comes in phase 4.
- Screens, Review (pin comments, shared draft, resolve, orphaned list, approve) and Spec (add, edit, delete).
- Settings: GitHub (phase 2) and Claude (phase 4) are placeholders.
- Everything is saved in the browser (localStorage), per prototype, in the file shape the repo will use in phase 2: `mokio.json`, `screens.json`, `spec.json`, `comments/<screen>/<id>.json`.

## Run

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## Where things are

- `src/store.js` storage and all data changes
- `src/roles.js` who may do what, and the reason shown on locked controls
- `src/data/samples.js` the Nest and Tazko sample data
- `src/pages/` Sign in, Prototypes, Project (Screens), Review, Spec, Settings
- `src/preview/` the screen mocks and theme maths, ported from the prototype bundle
- `src/styles.css` the prototype's stylesheet; `src/app.css` small phase 1 additions
