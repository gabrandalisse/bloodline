# Bloodline

An open-source, cross-platform HTTP client built with **Blood** (`anomalyco/blood`), targeting **macOS**, **Linux**, and **Web (WebAssembly)**.

Bloodline is a lightweight, Git-friendly Postman alternative designed around a pure, effect-driven core (`needs` / `provide`) and a dark-first, high-contrast interface (`#0A0A0B` & `#E11D48`). There is no CLI—Bloodline is GUI-first.

---

## Features (v0.1 MVP)

- **Collections & Folders:** Organize API requests inside collapsible collections and folders.
- **HTTP Methods:** Supports `GET`, `POST`, `PUT`, `DELETE`, and `PATCH` with key-value headers and JSON / raw bodies.
- **Environments & Interpolation:** Switch between environments (`local`, `dev`, `prod`) and interpolate `{{variable}}` tokens across URLs, headers, and request bodies with explicit errors for missing variables.
- **Response Snapshots:** Inspect status codes, latency (`ms`), headers, and formatted JSON responses. Save snapshots and review past responses directly in the **Saved** tab.
- **Git-Friendly Persistence:** Plain JSON files backed by Draft 2020-12 JSON Schemas—no closed binary databases.
- **Cross-Platform:** Runs natively on macOS and Linux (no CORS restrictions) and in the browser via WebAssembly.

---

## Architecture

Bloodline follows a **strict hexagonal (Ports & Adapters)** architecture where dependencies point inward only:

```text
app (Adapters) ──► ui ──► core/application (Use Cases & Ports) ──► core/domain (Models & Rules)
```

```text
bloodline/
├── packages/
│   ├── core/
│   │   ├── domain/             # Pure entities, value objects, interpolation & validation
│   │   ├── application/        # Use cases & Blood effect ports (needs)
│   │   └── tests/              # Unit tests for domain & use cases
│   ├── ui/                     # 3-pane GUI components & black/crimson theme tokens
│   └── app/
│       ├── adapters/           # Native (macOS/Linux) & Web (Wasm) effect providers
│       └── main                # Composition root
├── schemas/                    # JSON Schemas (Draft 2020-12)
└── examples/
    └── demo-api/               # Sample collection & environments
```

### Data Format

```text
<collection-name>/
├── bloodline.json              # Collection metadata
├── environments/
│   ├── local.json              # Key-value variables
│   └── prod.json
├── requests/
│   └── <folder>/
│       └── <request>.json      # Method, URL, headers, body
└── responses/
    └── <folder>/
        └── <request>_<timestamp>.json  # Saved ResponseSnapshot
```

---

## Getting Started

### Prerequisites

- **Blood** compiler & toolchain (`anomalyco/blood`)
- *(Optional for local Web/Wasm testing)* Python 3 or Node.js to serve static files

### Running on macOS / Linux (Native)

1. Clone the repository:
   ```bash
   git clone [https://github.com/gabrandalisse/bloodline.git](https://github.com/gabrandalisse/bloodline.git)
   cd bloodline
   ```
2. Run core tests:
   ```bash
   # Run using the Blood test command configured in your environment
   blood test packages/core
   ```
3. Build and launch the native app from `packages/app`.

### Running on Web (WebAssembly)

1. Build the WebAssembly bundle using your project's Wasm build script (outputting to `dist/`).
2. Serve the output directory over HTTP (browsers block `.wasm` loading via `file://`):
   ```bash
   # Option A: Python 3
   python3 -m http.server 8080 --directory dist

   # Option B: Node.js
   npx serve dist -l 8080
   ```
3. Open `http://localhost:8080` in your browser.

> **Note on CORS (Web target):** Browser requests use `fetch` and are subject to CORS policies. For testing without CORS restrictions, use the native macOS/Linux build or a CORS-enabled public endpoint such as `https://jsonplaceholder.typicode.com/posts/1`.

---

## Roadmap

- [x] **v0.1 (MVP):** Collections, environments, `{{variable}}` interpolation, response viewer, saved snapshots, native & Wasm adapters.
- [ ] **v0.2:** Response diff viewer, Postman/OpenAPI importers, encrypted secret variables, GraphQL & WebSocket support.

---

## Contributing

Contributions, issues, and feature requests are welcome. Please read `AGENTS.md` for architecture boundaries, code quality rules, and visual design tokens before submitting a pull request.

## License

Licensed under the [MIT License](LICENSE).