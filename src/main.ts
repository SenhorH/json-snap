import "./styles.css";
import {
  diffJsonValues,
  formatJsonValue,
  minifyJsonValue,
  parseJson,
  sortJsonKeys,
  summarizeJson,
  type DiffEntry
} from "./jsonTools";

const app = document.querySelector<HTMLDivElement>("#app");
const STORAGE_KEY = "json-snap.state";

interface SavedState {
  input: string;
  compare: string;
  output: string;
}

const sampleJson = JSON.stringify(
  {
    project: "json-snap",
    localOnly: true,
    actions: ["format", "minify", "sort", "diff"],
    updated: "2026-06-03"
  },
  null,
  2
);

const loadState = (): SavedState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return {
        input: sampleJson,
        compare: "",
        output: ""
      };
    }

    const parsed = JSON.parse(raw) as Partial<SavedState>;

    return {
      input: typeof parsed.input === "string" ? parsed.input : sampleJson,
      compare: typeof parsed.compare === "string" ? parsed.compare : "",
      output: typeof parsed.output === "string" ? parsed.output : ""
    };
  } catch {
    return {
      input: sampleJson,
      compare: "",
      output: ""
    };
  }
};

const saveState = (state: SavedState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

const escapeTextareaValue = (value: string): string =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const getElement = <T extends HTMLElement>(selector: string): T => {
  const element = document.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Missing element: ${selector}`);
  }

  return element;
};

const renderDiff = (entries: DiffEntry[]): string => {
  if (entries.length === 0) {
    return "No differences found.";
  }

  return entries
    .slice(0, 80)
    .map((entry) => {
      const left = entry.left === undefined ? "missing" : JSON.stringify(entry.left);
      const right = entry.right === undefined ? "missing" : JSON.stringify(entry.right);
      return `${entry.kind.toUpperCase()} ${entry.path}\n- ${left}\n+ ${right}`;
    })
    .join("\n\n");
};

const setStatus = (message: string, tone: "info" | "error" = "info") => {
  const status = getElement<HTMLParagraphElement>("#status");
  status.textContent = message;
  status.dataset.tone = tone;
};

const downloadText = (filename: string, text: string) => {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
};

if (app) {
  const state = loadState();

  app.innerHTML = `
    <main class="app-shell">
      <section class="intro">
        <div>
          <p class="eyebrow">JSON Snap</p>
          <h1>Format JSON without leaving your browser.</h1>
          <p class="lede">A local-first scratchpad for formatting, minifying, sorting, and comparing JSON payloads.</p>
        </div>
        <div class="privacy-pill" aria-label="Privacy summary">
          <span aria-hidden="true">[]</span>
          <strong>Local only</strong>
        </div>
      </section>

      <section class="toolbar" aria-label="JSON actions">
        <button id="format-button" type="button">Format</button>
        <button id="minify-button" type="button">Minify</button>
        <button id="sort-button" type="button">Sort keys</button>
        <button id="diff-button" type="button">Diff</button>
        <button id="copy-button" class="secondary" type="button">Copy</button>
        <button id="download-button" class="secondary" type="button">Download</button>
        <button id="clear-button" class="ghost" type="button">Clear</button>
      </section>

      <section class="workspace" aria-label="JSON workspace">
        <label class="editor-panel" for="input-json">
          <span>Source JSON</span>
          <textarea id="input-json" spellcheck="false">${escapeTextareaValue(state.input)}</textarea>
        </label>

        <label class="editor-panel compare-panel" for="compare-json">
          <span>Compare JSON</span>
          <textarea id="compare-json" spellcheck="false" placeholder="Paste a second JSON object to compare...">${escapeTextareaValue(state.compare)}</textarea>
        </label>

        <label class="editor-panel result-panel" for="output-json">
          <span>Result</span>
          <textarea id="output-json" spellcheck="false" readonly>${escapeTextareaValue(state.output)}</textarea>
        </label>
      </section>

      <section class="meta-row" aria-label="Document summary">
        <p id="status" class="status" data-tone="info">Ready. Nothing leaves this browser.</p>
        <p id="summary" class="summary">Paste JSON or use the sample payload.</p>
      </section>
    </main>
  `;

  const input = getElement<HTMLTextAreaElement>("#input-json");
  const compare = getElement<HTMLTextAreaElement>("#compare-json");
  const output = getElement<HTMLTextAreaElement>("#output-json");
  const summary = getElement<HTMLParagraphElement>("#summary");

  const persist = () => {
    saveState({
      input: input.value,
      compare: compare.value,
      output: output.value
    });
  };

  const updateSummary = () => {
    const parsed = parseJson(input.value);
    summary.textContent = parsed.ok ? summarizeJson(parsed.value) : "Source JSON is invalid.";
  };

  const writeOutput = (value: string, status: string) => {
    output.value = value;
    setStatus(status);
    persist();
    updateSummary();
  };

  getElement<HTMLButtonElement>("#format-button").addEventListener("click", () => {
    const parsed = parseJson(input.value);

    if (!parsed.ok) {
      setStatus(parsed.message, "error");
      return;
    }

    writeOutput(formatJsonValue(parsed.value), "Formatted JSON.");
  });

  getElement<HTMLButtonElement>("#minify-button").addEventListener("click", () => {
    const parsed = parseJson(input.value);

    if (!parsed.ok) {
      setStatus(parsed.message, "error");
      return;
    }

    writeOutput(minifyJsonValue(parsed.value), "Minified JSON.");
  });

  getElement<HTMLButtonElement>("#sort-button").addEventListener("click", () => {
    const parsed = parseJson(input.value);

    if (!parsed.ok) {
      setStatus(parsed.message, "error");
      return;
    }

    writeOutput(formatJsonValue(sortJsonKeys(parsed.value)), "Sorted keys recursively.");
  });

  getElement<HTMLButtonElement>("#diff-button").addEventListener("click", () => {
    const left = parseJson(input.value);
    const right = parseJson(compare.value);

    if (!left.ok) {
      setStatus(`Source: ${left.message}`, "error");
      return;
    }

    if (!right.ok) {
      setStatus(`Compare: ${right.message}`, "error");
      return;
    }

    const diff = diffJsonValues(left.value, right.value);
    writeOutput(renderDiff(diff), `Found ${diff.length} difference${diff.length === 1 ? "" : "s"}.`);
  });

  getElement<HTMLButtonElement>("#copy-button").addEventListener("click", async () => {
    const text = output.value || input.value;

    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied to clipboard.");
    } catch {
      setStatus("Clipboard permission was denied.", "error");
    }
  });

  getElement<HTMLButtonElement>("#download-button").addEventListener("click", () => {
    downloadText("json-snap-output.json", output.value || input.value);
    setStatus("Downloaded JSON output.");
  });

  getElement<HTMLButtonElement>("#clear-button").addEventListener("click", () => {
    input.value = "";
    compare.value = "";
    output.value = "";
    persist();
    updateSummary();
    setStatus("Cleared workspace.");
    input.focus();
  });

  [input, compare, output].forEach((field) => {
    field.addEventListener("input", () => {
      persist();
      updateSummary();
    });
  });

  updateSummary();
}
