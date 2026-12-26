# Welcome to The Setup

A minimal, modern starter for WebComponents-based single page applications using Vite, Tailwind, an event bus, and a local SQLite-powered data layer.

This repository demonstrates how to build a real browser-first app with:
- standard HTML custom elements in `.sfc.html` single file components
- shadow DOM-based component isolation with `shadowRoot`
- `@vanillaspa/event-bus` for app-wide messaging
- `@vanillaspa/sqlite-database` backed by OPFS and web workers
- fast Vite development and HTTPS support

---

## Why this setup?

Vanilla SPA is designed for developers who want more control than a framework offers, without losing modern app capabilities.

```js
  console.log("shadowRoot === this.shadowRoot ?", shadowRoot === this.shadowRoot); // true
  console.log("this.shadowRoot.host === this ?", this.shadowRoot.host === this); // true
```

It is:
- small and dependency-light
- standards-based and framework-agnostic
- AI-ready for prompt-driven component creation
- built for offline-friendly local-first data access
- compatible with Tailwind, global CSS, and modern browser runtime modules
- A11y friendly

---

## Quick Start

Prerequisite: [Install git](https://git-scm.com/install/windows), start git bash inside your project folder and...

```bash
git clone https://github.com/vanillaspa/setup.git
cd setup
touch .env && echo VITE_USE_SSL=true > .env
npm install
npm run dev
```

Then open:

`https://localhost:5173`

HTTPS will not be available if you don't provide for the `VITE_USE_SSL` flag in an .env file.

### Production build

```bash
npm run build
npm run preview
```

---

## What’s included

- `scripts/setup.js` – app entry point
- `components/` – collection of `.sfc.html` web component files
- `stylesheets/` – global CSS, Fontawesome and Tailwind styles
- `@vanillaspa/web-components` – mastering customElements and shadowRoot
- `@vanillaspa/event-bus` – app-wide event messaging
- `@vanillaspa/sqlite-database` – SQLite OPFS persistence with worker support
- `pdfjs-dist` – local text extraction for PDF bank statements
- HTTPS support via `@vitejs/plugin-basic-ssl`

---

## How it works

`scripts/setup.js` bootstraps the app by:
1. importing the shared web-components runtime
2. converting Tailwind CSS into a shadow-safe stylesheet
3. auto-registering every `components/**/*.sfc.html` file
4. rendering the root component `router-app`
5. loading runtime modules and exposing them on `window`

<p align="center">
  <img src="https://raw.githubusercontent.com/vanillaspa/setup/refs/heads/main/assets/demo.gif" alt="app-counter.sfc.html Live-Demo" width="720" />
</p>

This project uses `import.meta.glob('/components/**/*.sfc.html', { eager: true, query: '?raw' })` to register file-based components automatically.

---

## Component authoring

Each `.sfc.html` file contains a top-level `<template>`, `<script>`, and `<style>` block.

See the [router-app](https://raw.githubusercontent.com/vanillaspa/setup/refs/heads/main/components/router/router-app.sfc.html).
### Component location

Place components under `components/`.
A custom element named `<router-app>` can live at `components/router/router-app.sfc.html`, but the folder structure is flexible as long as the file name follows custom element conventions.

---

## Runtime APIs

- `shadowRoot` – the private shadow DOM scope for each component
- `eventbus` – implements `EventTarget` with `addEventListener`, `removeEventListener`, and `dispatchEvent`
- `sqlite` – includes `getWorkers`, `createDB`, `closeDB`, `deleteDB`, `executeQuery`, `executeStatement`, `uploadDB`, and `downloadDB`

These APIs are exposed globally from the modules imported in `scripts/setup.js`.

```mermaid
flowchart TB
    subgraph aussen["Outer world: host / this"]
        H(["Host-Element"])
        H1["data-state und host.state"]
        H2["host.render = ..."]
        H3["Events, z. B. component:disconnected"]
        H --- H1
        H --- H2
        H --- H3
    end
    subgraph innen["Inner world: shadowRoot"]
        S(["ShadowRoot"])
        S1["Template-Markup"]
        S2["Scoped Styles"]
        S3["getElementById, querySelector"]
        S --- S1
        S --- S2
        S --- S3
    end
    H <-->|"host.shadowRoot / shadowRoot.host"| S

    classDef host fill:#fde68a,stroke:#b45309,color:#1f2937
    classDef root fill:#99f6e4,stroke:#0f766e,color:#1f2937
    class H,H1,H2,H3 host
    class S,S1,S2,S3 root
```

---

## Key features

- vanilla JavaScript WebComponents
- single-file component authoring with `.sfc.html`
- automatic component registration
- Tailwind CSS + global stylesheet support
- event bus for message-driven architecture
- local-first SQLite persistence in OPFS
- worker-based database pooling
- built-in router example with `router-app`
- HTTPS dev server support

## Finance app

The root route opens the finance dashboard. Accounts, categories, transactions, and monthly/yearly recurring expenses are stored in the browser's local SQLite database. Sparkasse and ING CSV exports can be imported with a reviewable preview; text-based PDFs are parsed locally with PDF.js. Imported transactions are categorized automatically where possible, and categories can be corrected before saving.

PDF import requires selectable text and an explicit signed amount. Scanned/image-only PDFs and ambiguous unsigned amounts are rejected rather than guessed. Bank export columns can vary by account and export version, so review the preview before confirming. No statement file is uploaded to a server.
- low complexity, high clarity

---

## Recommended workflow

- Use VS Code for editing and live reload
- Add components under `components/`
- Keep styles inside each `.sfc.html` for scoped behavior
- Use `eventbus` for cross-component communication
- Use `sqlite` for persistent local data

---

## License

This project is released under the public domain via [The Unlicense](https://choosealicense.com/licenses/unlicense/).
