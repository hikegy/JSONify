const input = document.querySelector("#input");
const output = document.querySelector("#output");
const inputStats = document.querySelector("#input-stats");
const outputStats = document.querySelector("#output-stats");
const status = document.querySelector("#status");
const message = document.querySelector("#message");
const copyButton = document.querySelector("#copy");

let currentOutput = "";

const example = {
  project: "hikegy",
  tool: "JSONify",
  version: "1.0.0",
  useful: true,
  features: ["format", "minify", "validate"],
  note: "Small tool. Quiet privacy."
};

function updateInputStats() {
  const length = input.value.length;
  inputStats.textContent = `${length.toLocaleString()} character${length === 1 ? "" : "s"}`;
}

function setStatus(label, isError = false) {
  status.classList.toggle("error", isError);
  status.lastChild.textContent = ` ${label}`;
}

function setMessage(text = "", isSuccess = false) {
  message.textContent = text;
  message.classList.toggle("success", isSuccess);
}

function getParsedInput() {
  const raw = input.value.trim();
  if (!raw) throw new Error("Add some JSON first. The void is not valid JSON.");
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw error;
  }
}

function showResult(value, label) {
  currentOutput = value;
  output.textContent = value;
  outputStats.textContent = `${value.length.toLocaleString()} characters`;
  copyButton.disabled = false;
  setStatus(label);
  setMessage("Looks good. Your JSON has been processed locally.", true);
}

function handleError(error) {
  currentOutput = "";
  output.textContent = "No output — fix the JSON and try again.";
  outputStats.textContent = "No result";
  copyButton.disabled = true;
  setStatus("Invalid JSON", true);

  let detail = error.message;
  const match = detail.match(/position\s+(\d+)/i);
  if (match) {
    const position = Number(match[1]);
    const before = input.value.slice(0, position);
    const line = before.split("\n").length;
    const column = position - before.lastIndexOf("\n");
    detail += ` (line ${line}, column ${column})`;
  }
  setMessage(detail);
}

function run(action) {
  try {
    const parsed = getParsedInput();
    if (action === "format") showResult(JSON.stringify(parsed, null, 2), "Valid JSON");
    if (action === "minify") showResult(JSON.stringify(parsed), "Minified");
    if (action === "validate") {
      currentOutput = JSON.stringify(parsed, null, 2);
      output.textContent = "✓  Valid JSON";
      outputStats.textContent = "Syntax check passed";
      copyButton.disabled = false;
      setStatus("Valid JSON");
      setMessage("Your JSON is valid. Nice and tidy.", true);
    }
  } catch (error) {
    handleError(error);
  }
}

document.querySelector("#format").addEventListener("click", () => run("format"));
document.querySelector("#minify").addEventListener("click", () => run("minify"));
document.querySelector("#validate").addEventListener("click", () => run("validate"));

document.querySelector("#load-example").addEventListener("click", () => {
  input.value = JSON.stringify(example);
  updateInputStats();
  run("format");
});

document.querySelector("#clear").addEventListener("click", () => {
  input.value = "";
  output.innerHTML = '<span class="placeholder">Your result will show up here.</span>';
  currentOutput = "";
  outputStats.textContent = "Waiting for input";
  copyButton.disabled = true;
  setStatus("Ready");
  setMessage("");
  updateInputStats();
  input.focus();
});

input.addEventListener("input", () => {
  updateInputStats();
  setMessage("");
});

copyButton.addEventListener("click", async () => {
  if (!currentOutput) return;
  try {
    await navigator.clipboard.writeText(currentOutput);
    const original = copyButton.innerHTML;
    copyButton.textContent = "✓ Copied";
    setMessage("Copied to clipboard.", true);
    window.setTimeout(() => { copyButton.innerHTML = original; }, 1400);
  } catch {
    setMessage("Clipboard access is unavailable. Select and copy the output manually.");
  }
});

updateInputStats();
