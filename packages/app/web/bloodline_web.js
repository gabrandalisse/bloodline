// Bloodline Web (WebAssembly) browser host bridge.
// Supplies fetch() with CORS detection, localStorage persistence, UTC clock, and JSON import/export.

const BLOODLINE_STORAGE_PREFIX = "bloodline:";

export function createBrowserStorageBridge(storage = window.localStorage) {
  return {
    get_item(key) {
      return storage.getItem(key);
    },
    set_item(key, value) {
      try {
        storage.setItem(key, value);
        return true;
      } catch (_err) {
        return false;
      }
    },
    remove_item(key) {
      storage.removeItem(key);
    },
    list_keys(prefix) {
      const out = [];
      for (let i = 0; i < storage.length; i += 1) {
        const k = storage.key(i);
        if (k && k.startsWith(prefix)) out.push(k);
      }
      out.sort();
      return out;
    },
  };
}

export function createBrowserClockBridge() {
  return {
    now_iso_utc() {
      return new Date().toISOString();
    },
  };
}

function isLikelyCorsError(err, url) {
  if (!(err instanceof TypeError)) return false;
  try {
    const target = new URL(url, window.location.href);
    return target.origin !== window.location.origin;
  } catch (_parseErr) {
    return false;
  }
}

export async function browserFetchBridge(reqJson) {
  const req = typeof reqJson === "string" ? JSON.parse(reqJson) : reqJson;
  const headers = new Headers();
  for (const h of req.headers || []) {
    if (h.name) headers.append(h.name, h.value ?? "");
  }

  const startMs = performance.now();
  try {
    const res = await fetch(req.url, {
      method: req.method,
      headers,
      body: req.hasBody ? req.body : undefined,
      mode: "cors",
    });
    const durationMs = Math.max(0, Math.round(performance.now() - startMs));
    if (res.type === "opaque") {
      return JSON.stringify({
        ok: false,
        corsBlocked: true,
        timedOut: false,
        durationMs,
        errorMessage: `CORS blocked response from ${req.url}.`,
      });
    }
    const respHeaders = [];
    res.headers.forEach((value, name) => respHeaders.push({ name, value }));
    const body = await res.text();
    return JSON.stringify({
      ok: true,
      corsBlocked: false,
      timedOut: false,
      statusCode: res.status,
      statusText: res.statusText || "",
      durationMs,
      headers: respHeaders,
      body,
      errorMessage: "",
    });
  } catch (err) {
    const durationMs = Math.max(0, Math.round(performance.now() - startMs));
    const corsBlocked = isLikelyCorsError(err, req.url);
    return JSON.stringify({
      ok: false,
      corsBlocked,
      timedOut: err?.name === "AbortError",
      durationMs,
      errorMessage: corsBlocked
        ? `CORS blocked browser fetch to ${req.url}. Use the native desktop app for unrestricted requests.`
        : String(err?.message || err),
    });
  }
}

export function exportJsonFile(filename, jsonText) {
  const blob = new Blob([jsonText], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function importJsonFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Failed reading JSON file."));
    reader.readAsText(file);
  });
}

export async function bootBloodlineWasm(wasmUrl = "./bloodline.wasm") {
  const statusEl = document.getElementById("status");
  const response = await fetch(wasmUrl);
  const bytes = await response.arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const exports = instance.exports;
  if (typeof exports.bloodline_web_init === "function") {
    const handle = exports.bloodline_web_init(window.innerWidth, window.innerHeight, 0);
    if (statusEl) statusEl.textContent = handle ? "Bloodline Wasm ready" : "Wasm init failed";
  } else if (statusEl) {
    statusEl.textContent = "Bloodline Wasm loaded";
  }
  return {
    exports,
    storage: createBrowserStorageBridge(),
    clock: createBrowserClockBridge(),
    fetch: browserFetchBridge,
    exportJsonFile,
    importJsonFile,
    prefix: BLOODLINE_STORAGE_PREFIX,
  };
}
