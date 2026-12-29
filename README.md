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