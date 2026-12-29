# AGENTS.md — Bloodline

**Bloodline** is an open-source, cross-platform HTTP client (Postman alternative) built with **Blood** (`anomalyco/blood`), targeting **macOS**, **Linux**, and **Web (WebAssembly)**.

There is **no CLI** in this repository. The project is GUI-first, built with Blood's UI library and a pure, effect-driven core.

---

## 1. Language Reference & Source of Truth (READ FIRST)

Because Blood is a new language, **never guess or hallucinate syntax** from Rust, TypeScript, Zig, or other languages.

- **Official Blood Skill:** `https://github.com/anomalyco/blood/tree/267e250617fca579b0df3dc651bc688c721a62e3/skills/blood`
- If copied locally (recommended), read `.ai/skills/blood/SKILL.md` (or `SKILL.md` at the repo root) **before** creating or editing any `.blood` file.
- When the compiler reports an error, fix **only** the reported issue using the skill/docs as reference, then recompile. Keep edits small and verifiable.

---

## 2. Monorepo Structure

    bloodline/
    ├── AGENTS.md                   # This file (architecture, rules, design tokens)
    ├── SKILL.md                    # Local copy of the official Blood skill (optional)
    ├── packages/
    │   ├── core/                   # Pure domain & application logic in Blood (no I/O, no UI)
    │   │   ├── domain/             # Entities, value objects, invariants, pure rules
    │   │   ├── application/        # Use cases & port definitions (effects: needs)
    │   │   └── tests/              # Unit tests for domain & use cases
    │   ├── ui/                     # Shared UI components & theme using Blood's UI library
    │   └── app/                    # Platform entrypoints & adapters (effect providers: provide)
    │       ├── adapters/           # HTTP & storage adapters (native macOS/Linux, Web/Wasm)
    │       └── main                # Composition root wiring adapters to core & UI
    ├── schemas/                    # Shared JSON Schemas (Git-friendly persistence)
    │   ├── collection.schema.json
    │   ├── environment.schema.json
    │   ├── request.schema.json
    │   └── response.schema.json
    ├── examples/
    │   └── demo-api/               # Sample collection & environments for local testing
    └── README.md

---

## 3. Architecture Rules (Strict Hexagonal / Ports & Adapters)

Dependencies must point **inward** only:

    app (Adapters) ──► ui ──► core/application (Use Cases & Ports) ──► core/domain (Models & Rules)

### `packages/core/domain` (Innermost Layer)
- Data models & value objects: `Collection`, `Folder`, `Environment`, `Request`, `ResponseSnapshot`, `HttpMethod`, `Header`.
- Pure business rules: variable interpolation (`{{var_name}}`) across URL, headers, and body, returning explicit, descriptive errors when a variable is missing.
- Serialization/validation matching `schemas/*.schema.json`.
- Zero dependencies on UI, filesystem, network, clocks, or platform-specific APIs.

### `packages/core/application` (Use Cases & Ports)
- Orchestrates user flows (e.g., `send_request`, `save_snapshot`, `load_collection`, `switch_environment`).
- Defines **ports** using Blood effects (`needs`) to abstract HTTP execution, storage persistence, and time/ID generation.
- Never implements platform details; delegates all side effects outward.

### `packages/ui` (Driving Adapter / Presentation)
- Built using Blood's UI library.
- Reusable components for the 3-pane layout:
  1. **Sidebar:** Collapsible collection/request tree and `+ New Collection` / `+ New Request` actions.
  2. **Top Bar:** Active environment selector (`local`, `dev`, `prod`), variable editor modal, and `Save Snapshot` button.
  3. **Main Split View:**
     - **Top:** Request builder (HTTP method selector, URL input with `{{var}}` highlighting, `Headers` / `Body` tabs, primary `Send` button).
     - **Bottom:** Response viewer (single-line status, latency in ms, `Body`, `Headers`, and `Saved` snapshots tabs).
- Pure presentation + state dispatch: **no direct HTTP calls, disk I/O, or business rules inside UI components**.

### `packages/app` (Driven Adapters & Composition Root)
- Implements the `provide` handlers required by `packages/core/application`:
  - **macOS & Linux:** Native HTTP client (no CORS restrictions) and direct local filesystem read/write for Git-friendly JSON files.
  - **Web (WebAssembly):** Browser `fetch` (displaying a clear, non-blocking banner if a request fails due to CORS) and browser storage / JSON import-export.
- Only this layer wires concrete adapters into the core and UI.

---

## 4. Engineering Standards & Code Quality (No Code Smells)

- **Clean Code & SOLID:**
  - Single Responsibility per module/function: keep functions short, cohesive, and focused on one task.
  - Favor explicit data structures and pure functions over hidden mutable state or side effects.
  - Use clear, intention-revealing names matching the HTTP client domain (avoid generic names like `data`, `helper`, `utils`, `manager`).
- **Strictly Avoid Code Smells:**
  - **No god files / god functions:** split logic before files grow overly long or handle multiple responsibilities.
  - **No deep nesting:** use early returns / guard clauses to keep control flow flat and readable.
  - **No duplicated logic (DRY):** centralize shared parsing, validation, and formatting rules in `core`.
  - **No magic strings or numbers:** extract constants/enums for HTTP methods, status categories, schema versions, and UI theme tokens.
  - **No dead code, unused imports, or commented-out blocks.**
  - **No speculative abstractions:** avoid over-engineering for v0.2+ features; keep implementations minimal and clean (YAGNI / KISS).
- **Error Handling & Safety:**
  - Always handle errors explicitly with contextual messages (never swallow errors silently).
  - Never leave placeholders, `TODO` hacks, or stubs pretending to work. If a platform adapter or Blood UI primitive has a limitation, report it clearly before working around it.
- **Testing:**
  - Every new function or rule in `packages/core` must include unit tests covering both happy paths and edge cases (e.g., missing `{{variable}}`, malformed JSON, empty headers).

---

## 5. Data & Persistence Format

All user data must remain **plain, Git-friendly JSON** (no closed binary databases):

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

---

## 6. MVP Scope (v0.1)

Stay focused on the MVP. Do **not** implement out-of-scope features unless explicitly asked.

- **In Scope:**
  - Collections & 1-level (or simple tree) request folders.
  - HTTP methods: `GET`, `POST`, `PUT`, `DELETE`, `PATCH`.
  - Key-value headers and JSON / raw body.
  - Multiple environments with `{{variable}}` interpolation.
  - Response viewer (status, duration in ms, headers, formatted JSON body).
  - Saving response snapshots and viewing previously saved snapshots.
- **Out of Scope (v0.2+):**
  - CLI binary, GraphQL, gRPC, WebSockets, multipart/form-data, cloud sync, encrypted secrets, Postman/OpenAPI importers.

---

## 7. Visual Design System (Dark-First: Black & Crimson)

Follow these tokens strictly. Do **not** introduce generic blue/purple accents, heavy drop shadows, or overly rounded pill shapes.

### Color Palette
- **Primary Canvas (editor/response background):** `#0A0A0B`
- **Secondary Surface (sidebar/top bar):** `#111113`
- **Elevated Surface (inputs/cards/modals):** `#18181B`
- **Structural Borders (`1px` solid):** `#27272A`
- **Focus / Subtle Border:** `#3F3F46`
- **Primary Accent (Blood Crimson — `Send` button, active indicators):** `#E11D48`
- **Accent Hover:** `#BE123C`
- **Active Selection Tint:** `rgba(225, 29, 72, 0.12)`
- **Primary Text:** `#F4F4F5`
- **Muted / Secondary Text:** `#A1A1AA`

### HTTP Method Colors (restrained, monospace bold)
- `GET`: `#4ADE80`
- `POST`: `#E11D48`
- `PUT`: `#FBBF24`
- `PATCH`: `#FB923C`
- `DELETE`: `#F87171`

### Typography & Geometry
- **UI Font:** Clean sans-serif (`Inter`, `Geist`, or system UI).
- **Code / Data Font:** Monospace (`JetBrains Mono`, `Fira Code`, or system mono) for URLs, `{{variables}}`, headers, and JSON bodies.
- **Border Radius:** `4px` to `6px` maximum (sharp, technical look).
- **Elevation:** Flat hierarchy using surface contrast and `1px` borders instead of drop shadows.
- **Active Request Indicator:** `2px` solid `#E11D48` left border with `#E11D48` tint (`rgba(225, 29, 72, 0.12)`).

---

## 8. Agent Workflow & Verification Rules

1. **Plan before coding** when adding new Blood modules, effect signatures, or UI layouts.
2. **Keep changes minimal and modular:** build one small piece at a time (e.g., domain models → interpolation → use cases & ports → tests → UI shell → adapters).
3. **Always compile and run tests** after every change to `packages/core`, `packages/ui`, or `packages/app`.
4. **Respect layer boundaries** on every edit; if a change violates hexagonal architecture, refactor before finishing.