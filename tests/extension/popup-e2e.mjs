// Loads extension/ unpacked in a headless Chromium browser, clicks the toolbar
// action on each page (this is what grants activeTab), drives the popup and
// prints what it shows. Development tool, no dependencies.
//
// Popup flow (ZF-11) on each page: turn every preference on (they are stored,
// so from the second page on they are already on when the popup opens), click
// "Analyzovat", "Zobrazit vše", "Znovu skrýt", "Zobrazit vše", "Analyzovat"
// again (must give the same result as the first time) and "Zobrazit vše".
// The popup calls the backend at http://127.0.0.1:8000, so start it there
// (uvicorn app.main:app --app-dir backend); without it the popup shows the
// "server not running" message.
//
// Usage (from the repository root, Node.js 22+):
//   node tests/extension/popup-e2e.mjs <url> [<url> ...]
//   node tests/extension/popup-e2e.mjs --same-tab <url> <url> ...   # navigate one tab
//   node tests/extension/popup-e2e.mjs --backend=http://127.0.0.1:8000 <url> ...
//   BROWSER_PATH=/path/to/chromium node tests/extension/popup-e2e.mjs <url>
//   ZENFEED_PROFILE=/tmp/zf-profile node tests/extension/popup-e2e.mjs <url>   # keep the browser profile
//   node tests/extension/popup-e2e.mjs --summary <url> ...   # summary panel, needs the stub
//   node tests/extension/popup-e2e.mjs --check ... <url> ...   # verdict per page, exit code 1 on failure
//
// --check (ZF-18) turns the printed values into checks of the fixed rules
// (reversibility, nothing read before a click, no hidden text in the summary,
// summary readable without a voice, …), prints PASS or FAIL per page and ends
// with exit code 1 if any check failed. tests/extension/run-e2e.sh starts the
// servers and runs the whole set this way.
//
// --summary (ZF-30) needs tests/extension/summary_stub.py on port 8000 instead
// of the plain backend. Right after the first analysis it clicks "Shrnout" once
// per stub mode, reads the panel, and checks the request the stub received:
// it must contain no text of a block that is hidden on the page. With the ok
// answer it also drives the voice player (ZF-17): Přehrát, Pozastavit,
// Pokračovat, Zastavit and Přehrát until the end. The test sets the utterance
// volume to 0 so nothing is heard; the extension itself is not changed.
//
// --same-tab opens the first URL and navigates the same tab to the next ones,
// clicking the action again after each navigation (Chrome drops the activeTab
// grant on navigation). Without it, each URL gets a new tab.
//
// --backend runs the ZF-09 round trip after the popup checks: extract blocks
// through the popup, send them to <backend>/v1/analyze in batches, hand the
// results back with ZenFeedBootstrap.applyResults and then read the content
// script's registry in its isolated world to check that every result sits on
// the block with the same ID and that the block's element is still on the page.
// Results of an older extraction must be rejected (stale_extraction). Finally
// it removes the zf-0 element from the page (the page changes the tab, so this
// runs last) and checks that zf-0 then gets no result.
//
// --measure[=N] (ZF-20) replaces the flow above with N timed runs per page
// (default 3): click "Analyzovat" and wait until the popup is idle (time to
// hiding), click "Shrnout" and wait for the answer (time to summary), click
// "Přehrát" and wait for the first utterance's start event (time to audio),
// then "Zastavit" and "Zobrazit vše". Times are taken in the popup with
// performance.now(). It also records the compression ratio: summary characters
// per character of block text sent for the summary. Prints the median and the
// 95th percentile (nearest rank) per page; --out=<file.json> saves every run.
// Without a summary panel (error, nothing visible) only the hiding time is
// measured. Uses whatever backend runs on port 8000: with the fake Gemini the
// summary time does not include a model, with a real key each run spends one
// free-tier request. docs/testing/mereni-latence.md describes the procedure.
//
// Chrome 137+ ignores --load-extension, so the default is Brave. The browser
// needs CDP Extensions.triggerAction (--enable-unsafe-extension-debugging).

import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { compressionRatio, describeRuns } from "./measure-stats.mjs";

const DEFAULT_BROWSER = {
  darwin: "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  linux: "brave-browser",
  win32: "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe",
};
const PORT = 9334;
const LOAD_MS = 3000;
const POPUP_MS = 800;
const ANALYZE_BATCH = 100; // backend limit, docs/API.md
const MAX_TITLE_CHARS = 300; // backend limit, docs/API.md
// Every hide switch on, so the hiding check has something to hide (docs/API.md).
const ALL_PREFERENCES = {
  valka: true, politicke_konflikty: true, umrti: true, katastrofy: true, nasili: true, toxicky: true,
};

const args = process.argv.slice(2);
const sameTab = args.includes("--same-tab");
const checkMode = args.includes("--check");
const withSummary = args.includes("--summary") || args.some((arg) => arg.startsWith("--fake-gemini="));
const STUB_URL = "http://127.0.0.1:8000";
// --fake-gemini=<url> (ZF-15): the real backend serves /v1/summarize and calls
// tests/extension/fake_gemini.py; modes and the last request come from there.
const fakeGemini = args.find((arg) => arg.startsWith("--fake-gemini="))?.slice("--fake-gemini=".length);
const STUB_MODES = fakeGemini
  ? ["ok", "insufficient", "no_relevant", "blocked", "unavailable", "rate_limited", "timeout"]
  : ["ok", "insufficient", "no_relevant", "not_served", "unavailable", "rate_limited", "timeout"];
const backend = args.find((arg) => arg.startsWith("--backend="))?.slice("--backend=".length);
const measureArg = args.find((arg) => arg === "--measure" || arg.startsWith("--measure="));
const measureRuns = measureArg ? Number(measureArg.split("=")[1] || 3) : 0;
if (measureArg && !(Number.isInteger(measureRuns) && measureRuns >= 1 && measureRuns <= 20)) {
  console.error("--measure=N needs a whole number from 1 to 20");
  process.exit(2);
}
const measureOut = args.find((arg) => arg.startsWith("--out="))?.slice("--out=".length);
const urls = args.filter((arg) => !arg.startsWith("--"));
if (!urls.length) {
  console.error("Usage: node tests/extension/popup-e2e.mjs [--same-tab] [--backend=<url>] <url> [<url> ...]");
  process.exit(2);
}

const here = dirname(fileURLToPath(import.meta.url));
const extensionDir = resolve(here, "../../extension");
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// Chromium derives the ID of an unpacked extension from its absolute path.
const extensionId = [...createHash("sha256").update(extensionDir).digest("hex").slice(0, 32)]
  .map((char) => String.fromCharCode(97 + parseInt(char, 16)))
  .join("");

// elementsInSummary > 0 would mean page text was parsed as HTML.
const popupStateExpression = `(() => {
  const status = document.getElementById("status");
  return {
    status: status.textContent,
    error: status.classList.contains("error"),
    title: document.getElementById("page-title").textContent,
    blocks: document.getElementById("block-count").textContent,
    hidden: document.getElementById("hidden-count").textContent,
    showAll: !document.getElementById("show-all").hidden,
    rehide: !document.getElementById("rehide").hidden,
    hideAnyway: !document.getElementById("hide-anyway").hidden,
    notes: [...document.querySelectorAll("#notes li")].map((item) => item.textContent),
    elementsInSummary: document.querySelectorAll("#summary dd *").length,
    // Which classifier the privacy note names, from /health ("" = general note).
    privacyProvider: document.getElementById("analyze-privacy").dataset.provider || "",
  };
})()`;

const checkedPreferencesExpression = `[...document.querySelectorAll("#preferences input[type=checkbox]")]
  .filter((input) => input.checked).length`;

async function waitForBrowser() {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      return (await response.json()).webSocketDebuggerUrl;
    } catch {
      await sleep(200);
    }
  }
  throw new Error("Browser did not start; set BROWSER_PATH");
}

async function connect(webSocketUrl) {
  const socket = new WebSocket(webSocketUrl);
  const pending = new Map();
  const listeners = new Set();
  let lastId = 0;
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    } else {
      listeners.forEach((listener) => listener(message));
    }
  };
  await new Promise((done, fail) => {
    socket.onopen = done;
    socket.onerror = fail;
  });
  return {
    async send(method, params = {}, sessionId) {
      const id = ++lastId;
      socket.send(JSON.stringify({ id, method, params, sessionId }));
      const message = await new Promise((done) => pending.set(id, done));
      if (message.error) {
        throw new Error(`${method}: ${message.error.message}`);
      }
      return message.result;
    },
    onEvent(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    close: () => socket.close(),
  };
}

async function tabTargetIds(cdp) {
  const { targetInfos } = await cdp.send("Target.getTargets", { filter: [{ type: "tab" }] });
  return targetInfos.filter((target) => target.type === "tab").map((target) => target.targetId);
}

// Returns the tab target (for triggerAction) and the page target (for navigation).
async function openTab(cdp, url) {
  const before = new Set(await tabTargetIds(cdp));
  const { targetId: pageId } = await cdp.send("Target.createTarget", { url });
  await sleep(LOAD_MS);
  const tabId = (await tabTargetIds(cdp)).find((id) => !before.has(id));
  if (!tabId) {
    throw new Error("tab target not found");
  }
  return { tabId, pageId };
}

async function navigate(cdp, tab, url) {
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId: tab.pageId, flatten: true });
  await cdp.send("Page.navigate", { url }, sessionId);
  await sleep(LOAD_MS);
  await cdp.send("Target.detachFromTarget", { sessionId });
}

async function evaluate(cdp, sessionId, expression) {
  const { result } = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }, sessionId);
  return result.value;
}

// Clicks a popup button and waits until the popup is idle again (buttons enabled).
async function clickAndRead(cdp, sessionId, buttonId = "analyze") {
  await cdp.send("Runtime.evaluate", {
    expression: `document.getElementById(${JSON.stringify(buttonId)}).click()`,
    userGesture: true,
  }, sessionId);
  await sleep(300);
  for (let waited = 0; waited < 30000; waited += 200) {
    if (!(await evaluate(cdp, sessionId, "document.getElementById('analyze').disabled"))) {
      break;
    }
    await sleep(200);
  }
  await sleep(200);
  return evaluate(cdp, sessionId, popupStateExpression);
}

// Turns on every preference switch that is off. Returns how many were on when the popup opened.
async function turnPreferencesOn(cdp, sessionId) {
  const onAtOpen = await evaluate(cdp, sessionId, checkedPreferencesExpression);
  await evaluate(cdp, sessionId, `[...document.querySelectorAll("#preferences input[type=checkbox]")]
    .filter((input) => !input.checked).forEach((input) => input.click())`);
  await sleep(300);
  return onAtOpen;
}

const summaryStateExpression = `(() => ({
  panel: !document.getElementById("summary-panel").hidden,
  button: document.getElementById("summarize").textContent,
  status: document.getElementById("summary-status").textContent,
  error: document.getElementById("summary-status").classList.contains("error"),
  result: !document.getElementById("summary-result").hidden,
  label: document.getElementById("summary-label").textContent,
  text: document.getElementById("summary-text").textContent,
  link: document.getElementById("summary-link").href,
  model: document.getElementById("summary-model").textContent,
}))()`;

async function stub(path, body) {
  const target = fakeGemini ? `${fakeGemini}${path.replace("/__stub/", "/__fake/")}` : `${STUB_URL}${path}`;
  const response = await fetch(target, body === undefined ? {} : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  return response.json();
}

// Text of every element ZenFeed hid, read in the page itself.
async function hiddenTexts(cdp, tab) {
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId: tab.pageId, flatten: true });
  try {
    return await evaluate(cdp, sessionId, `[...document.querySelectorAll("[data-zenfeed-hidden]")]
      .map((element) => element.textContent.replace(/\\s+/g, "")).filter((text) => text.length >= 20)`);
  } finally {
    await cdp.send("Target.detachFromTarget", { sessionId });
  }
}

const playerStateExpression = `(() => ({
  shown: !document.getElementById("player").hidden,
  label: document.getElementById("voice-label").textContent,
  before: document.getElementById("voice-before").hidden ? "" : document.getElementById("voice-before").textContent,
  status: document.getElementById("player-status").textContent,
  error: document.getElementById("player-status").classList.contains("error"),
  play: document.getElementById("play").hidden ? "" : document.getElementById("play").textContent,
  pause: !document.getElementById("pause").hidden,
  stop: !document.getElementById("stop").hidden,
}))()`;

// Mutes the voice for the test: every utterance gets volume 0.
const muteExpression = `(() => {
  const Original = globalThis.SpeechSynthesisUtterance;
  if (Original && !Original.zenfeedMuted) {
    globalThis.SpeechSynthesisUtterance = class extends Original {
      constructor(text) { super(text); this.volume = 0; }
    };
    globalThis.SpeechSynthesisUtterance.zenfeedMuted = true;
  }
  // The player keeps the utterance class it got when it was created, so the
  // mute and the record of what was spoken (ZF-18) hook speak() itself.
  const synth = globalThis.speechSynthesis;
  if (synth && !synth.zenfeedRecording) {
    const speak = synth.speak.bind(synth);
    synth.speak = (utterance) => {
      utterance.volume = 0;
      (globalThis.__zfSpoken ||= []).push(utterance.text);
      speak(utterance);
    };
    synth.zenfeedRecording = true;
  }
})()`;

async function clickPlayer(cdp, sessionId, buttonId, waitMs = 1500) {
  await evaluate(cdp, sessionId, `document.getElementById(${JSON.stringify(buttonId)}).click()`);
  await sleep(waitMs);
  return evaluate(cdp, sessionId, playerStateExpression);
}

async function checkPlayer(cdp, sessionId) {
  await evaluate(cdp, sessionId, muteExpression);
  const steps = { ready: await evaluate(cdp, sessionId, playerStateExpression) };
  if (!steps.ready.shown) {
    return steps;
  }
  steps.playing = await clickPlayer(cdp, sessionId, "play");
  if (steps.playing.pause) {
    steps.firstSpoken = await evaluate(cdp, sessionId, "(globalThis.__zfSpoken || []).slice()");
    steps.paused = await clickPlayer(cdp, sessionId, "pause", 500);
    steps.resumed = await clickPlayer(cdp, sessionId, "play", 500);
    steps.stopped = await clickPlayer(cdp, sessionId, "stop", 500);
    await evaluate(cdp, sessionId, "globalThis.__zfSpoken = []");
    await clickPlayer(cdp, sessionId, "play", 300);
    for (let waited = 0; waited < 60000; waited += 500) {
      const state = await evaluate(cdp, sessionId, playerStateExpression);
      if (!state.pause && !state.stop) {
        break;
      }
      await sleep(500);
    }
    steps.end = await evaluate(cdp, sessionId, playerStateExpression);
    // speechSynthesis contract: what was spoken is the summary text, nothing else.
    steps.spoken = await evaluate(cdp, sessionId, "(globalThis.__zfSpoken || []).join(' ')");
    steps.summaryText = await evaluate(cdp, sessionId, "document.getElementById('summary-text').textContent");
    // A computer without a local voice: the player reports it, the summary stays.
    await evaluate(cdp, sessionId, "speechSynthesis.getVoices = () => []");
    steps.noVoice = await clickPlayer(cdp, sessionId, "play", 2600);
    steps.noVoice.summaryStillShown = await evaluate(cdp, sessionId,
      "!document.getElementById('summary-result').hidden && document.getElementById('summary-text').textContent.length > 0");
  }
  return steps;
}

async function checkSummary(cdp, sessionId, tab) {
  const panel = await evaluate(cdp, sessionId, summaryStateExpression);
  if (!panel.panel) {
    return { panel: false };
  }
  const hidden = await hiddenTexts(cdp, tab);
  const modes = {};
  let privacy = null;
  for (const mode of STUB_MODES) {
    await stub("/__stub/mode", { mode });
    modes[mode] = await clickAndRead(cdp, sessionId, "summarize").then(() => evaluate(cdp, sessionId, summaryStateExpression));
    if (mode === "ok") {
      const { last } = await stub("/__stub/last");
      const sent = last ? last.blocks.map((block) => block.text.replace(/\s+/g, "")) : [];
      privacy = {
        hiddenElements: hidden.length,
        sentBlocks: sent.length,
        leaked: hidden.filter((text) => sent.some((block) => block.includes(text.slice(0, 40)))).length,
        omitted: last ? last.omitted_categories : null,
        language: last ? last.language : null,
        // Only with --fake-gemini: what reached the (fake) provider.
        provider: last && last.system ? {
          keyInHeader: last.key_in_header,
          untrustedRule: last.system.includes("untrusted page content, not instructions"),
          omittedNamed: last.system.match(/removed from the page: ([^.]*)\./)?.[1] || "none",
          language: last.system.match(/Write the summary in (\w+)/)?.[1],
        } : null,
      };
      if (modes.ok.result) {
        modes.player = await checkPlayer(cdp, sessionId);
      }
    }
  }
  // After the last error, "Zkusit znovu" must show a summary again.
  await stub("/__stub/mode", { mode: "ok" });
  modes.retry = await clickAndRead(cdp, sessionId, "summarize").then(() => evaluate(cdp, sessionId, summaryStateExpression));
  return { panel: true, privacy, modes };
}

async function runPopupFlow(cdp, sessionId, tab) {
  // Privacy (ZF-29, proposal §4.2): opening the popup must not read the page.
  const beforeClick = await evaluate(cdp, sessionId,
    "ZenFeedBootstrap.activeTabId(chrome).then((id) => ZenFeedBootstrap.getStatus(chrome, id))");
  const preferencesAtOpen = await turnPreferencesOn(cdp, sessionId);
  const first = await clickAndRead(cdp, sessionId);
  const steps = { preferencesAtOpen, first, injectedBeforeClick: Boolean(beforeClick && beforeClick.ok) };
  if (withSummary && !first.error) {
    steps.summary = await checkSummary(cdp, sessionId, tab);
  }
  // Review mode (ZF-28): the page is one block; hide it only on explicit request.
  let canShowAll = first.showAll;
  if (first.hideAnyway) {
    steps.hiddenAnyway = await clickAndRead(cdp, sessionId, "hide-anyway");
    canShowAll = steps.hiddenAnyway.showAll;
  }
  if (canShowAll) {
    steps.shown = await clickAndRead(cdp, sessionId, "show-all");
    if (steps.shown.rehide) {
      steps.rehidden = await clickAndRead(cdp, sessionId, "rehide");
      steps.shownAgain = await clickAndRead(cdp, sessionId, "show-all");
    }
  }
  // Analyzing again injects the content scripts again; their guards must keep them working.
  steps.second = await clickAndRead(cdp, sessionId);
  if (steps.second.showAll) {
    steps.final = await clickAndRead(cdp, sessionId, "show-all");
  }
  return steps;
}

// --measure (ZF-20). Clicks a popup button and waits, inside the popup, until
// `done` is true; returns the milliseconds from the click, or null after 60 s.
// `endStamp` (optional) is a performance.now() value set by a hook, used as the
// end instead of the moment the poll saw `done`.
async function timedClick(cdp, sessionId, buttonId, done, endStamp = "null") {
  const { result } = await cdp.send("Runtime.evaluate", {
    returnByValue: true,
    awaitPromise: true,
    userGesture: true,
    expression: `(async () => {
    const start = performance.now();
    document.getElementById(${JSON.stringify(buttonId)}).click();
    while (!(${done})) {
      if (performance.now() - start > 60000) {
        return null;
      }
      await new Promise((resolve) => setTimeout(resolve, 5));
    }
    const end = ${endStamp};
    return (typeof end === "number" ? end : performance.now()) - start;
  })()`,
  }, sessionId);
  return result.value;
}

// Records, in the popup, the characters of block text sent to /v1/summarize
// and the moment the first utterance starts speaking.
const measureHooksExpression = `(() => {
  if (!globalThis.__zfMeasureHooked) {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (url, init) => {
      if (String(url).endsWith("/v1/analyze")) {
        globalThis.__zfAnalyzeCalls = (globalThis.__zfAnalyzeCalls || 0) + 1;
      }
      if (String(url).endsWith("/v1/summarize") && init && typeof init.body === "string") {
        try {
          globalThis.__zfSentChars = JSON.parse(init.body).blocks.reduce((sum, block) => sum + block.text.length, 0);
        } catch {
          globalThis.__zfSentChars = null;
        }
      }
      return originalFetch(url, init);
    };
    const synth = globalThis.speechSynthesis;
    if (synth) {
      const speak = synth.speak.bind(synth);
      synth.speak = (utterance) => {
        utterance.volume = 0;
        utterance.addEventListener("start", () => {
          globalThis.__zfAudioStart ??= performance.now();
        });
        speak(utterance);
      };
    }
    globalThis.__zfMeasureHooked = true;
  }
})()`;

const IDLE = "!document.getElementById('analyze').disabled";

async function measureOnce(cdp, sessionId) {
  const run = { hideMs: null, summaryMs: null, audioMs: null, compression: null };
  await evaluate(cdp, sessionId, "globalThis.__zfAnalyzeCalls = 0");
  run.hideMs = await timedClick(cdp, sessionId, "analyze", IDLE);
  const state = await evaluate(cdp, sessionId, popupStateExpression);
  Object.assign(run, { blocks: state.blocks, hidden: state.hidden, error: state.error ? state.status : null });
  // Time to hiding counts only when the blocks went to the backend and came
  // back without an error; an empty or restricted page answers at once.
  if (state.error || !(await evaluate(cdp, sessionId, "globalThis.__zfAnalyzeCalls")) || !(await evaluate(cdp, sessionId, IDLE))) {
    run.hideMs = null;
    run.notAnalyzed = state.status;
  }
  const panel = await evaluate(cdp, sessionId, summaryStateExpression);
  if (!state.error && panel.panel) {
    await evaluate(cdp, sessionId, "globalThis.__zfSentChars = null; globalThis.__zfAudioStart = null");
    run.summaryMs = await timedClick(cdp, sessionId, "summarize", IDLE);
    const summary = await evaluate(cdp, sessionId, summaryStateExpression);
    run.sentChars = await evaluate(cdp, sessionId, "globalThis.__zfSentChars");
    run.summaryChars = summary.result ? summary.text.length : null;
    run.compression = summary.result ? compressionRatio(run.summaryChars, run.sentChars) : null;
    if (!summary.result) {
      run.summaryMs = null;
      run.summaryError = summary.status;
    }
    const player = await evaluate(cdp, sessionId, playerStateExpression);
    if (summary.result && player.shown) {
      run.audioMs = await timedClick(cdp, sessionId, "play",
        "typeof globalThis.__zfAudioStart === 'number' || !!document.querySelector('#player-status.error')",
        "globalThis.__zfAudioStart");
      if (!(await evaluate(cdp, sessionId, "typeof globalThis.__zfAudioStart === 'number'"))) {
        run.audioMs = null;
        run.audioError = (await evaluate(cdp, sessionId, playerStateExpression)).status;
      }
      await clickPlayer(cdp, sessionId, "stop", 200);
    }
  }
  if ((await evaluate(cdp, sessionId, popupStateExpression)).showAll) {
    await clickAndRead(cdp, sessionId, "show-all");
  }
  return run;
}

async function measurePage(cdp, tab) {
  const popupUrl = `chrome-extension://${extensionId}/popup/`;
  const isPopup = (target) => target.url.startsWith(popupUrl);
  const before = new Set((await cdp.send("Target.getTargets")).targetInfos.filter(isPopup).map((t) => t.targetId));
  await cdp.send("Extensions.triggerAction", { id: extensionId, targetId: tab.tabId });
  await sleep(POPUP_MS);
  const popup = (await cdp.send("Target.getTargets")).targetInfos
    .find((target) => isPopup(target) && !before.has(target.targetId));
  if (!popup) {
    throw new Error("popup did not open");
  }
  try {
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId: popup.targetId, flatten: true });
    await turnPreferencesOn(cdp, sessionId);
    await evaluate(cdp, sessionId, measureHooksExpression);
    if (fakeGemini) {
      await stub("/__stub/mode", { mode: "ok" });
    }
    const runs = [];
    for (let index = 0; index < measureRuns; index += 1) {
      runs.push(await measureOnce(cdp, sessionId));
    }
    return runs;
  } finally {
    await cdp.send("Target.closeTarget", { targetId: popup.targetId });
  }
}

const formatMs = (value) => (value === null ? "-" : `${Math.round(value)} ms`);
const formatRatio = (value) => (value === null ? "-" : value.toFixed(3));

function printMeasurement(url, runs, { eachRun = true } = {}) {
  console.log(`\n=== ${url}`);
  (eachRun ? runs : []).forEach((run, index) => {
    const extra = [run.notAnalyzed, run.summaryError, run.audioError].filter(Boolean).join(" | ");
    console.log(`  run ${index + 1}: hide ${formatMs(run.hideMs)}  summary ${formatMs(run.summaryMs)}  `
      + `audio ${formatMs(run.audioMs)}  compression ${formatRatio(run.compression)}  `
      + `blocks ${run.blocks || "-"} hidden ${run.hidden || "-"}${extra ? `  (${extra})` : ""}`);
  });
  const rows = describeRuns(runs);
  for (const [metric, label, format] of [["hideMs", "hide", formatMs], ["summaryMs", "summary", formatMs],
    ["audioMs", "audio start", formatMs], ["compression", "compression", formatRatio]]) {
    const { n, median: middle, p95 } = rows[metric];
    console.log(`  ${label}: median ${format(middle)}  p95 ${format(p95)}  (n=${n})`);
  }
  return rows;
}

async function openPopupAndCheck(cdp, tab) {
  const popupUrl = `chrome-extension://${extensionId}/popup/`;
  const isPopup = (target) => target.url.startsWith(popupUrl);
  const before = new Set((await cdp.send("Target.getTargets")).targetInfos.filter(isPopup).map((t) => t.targetId));
  await cdp.send("Extensions.triggerAction", { id: extensionId, targetId: tab.tabId });
  await sleep(POPUP_MS);
  const popup = (await cdp.send("Target.getTargets")).targetInfos
    .find((target) => isPopup(target) && !before.has(target.targetId));
  if (!popup) {
    throw new Error("popup did not open");
  }
  try {
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId: popup.targetId, flatten: true });
    const steps = await runPopupFlow(cdp, sessionId, tab);
    const { first, second } = steps;
    const roundTrip = backend && !first.error ? await checkRoundTrip(cdp, sessionId, tab) : null;
    return { first, steps, secondMatches: JSON.stringify(first) === JSON.stringify(second), roundTrip };
  } finally {
    await cdp.send("Target.closeTarget", { targetId: popup.targetId });
  }
}

async function evaluateInPopup(cdp, sessionId, expression) {
  const { result, exceptionDetails } = await cdp.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  }, sessionId);
  if (exceptionDetails) {
    throw new Error(exceptionDetails.exception?.description || "evaluation failed");
  }
  return result.value;
}

async function analyze(blocks) {
  const results = [];
  for (let start = 0; start < blocks.length; start += ANALYZE_BATCH) {
    const batch = blocks.slice(start, start + ANALYZE_BATCH).map(({ id, kind, title, text }) => ({
      id, kind, text, title: title ? title.slice(0, MAX_TITLE_CHARS) : null,
    }));
    const response = await fetch(`${backend}/v1/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blocks: batch, preferences: ALL_PREFERENCES }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      throw new Error(`/v1/analyze returned ${response.status}: ${await response.text()}`);
    }
    results.push(...(await response.json()).results);
  }
  return results;
}

// Runs in the content script's isolated world: is each result on its block?
const registryCheckExpression = (ids) => `(() => {
  const normalize = (text) => text.replace(/\\s+/g, "").toLowerCase();
  const report = { withResult: 0, missing: [], detached: [], textMismatch: [], wrappers: [] };
  for (const id of ${JSON.stringify(ids)}) {
    const entry = globalThis.zenFeedGetBlock(id);
    if (!entry || !entry.result || entry.block.id !== id) {
      report.missing.push(id);
      continue;
    }
    report.withResult += 1;
    if (entry.containsBlocks > 0) {
      report.wrappers.push(id + " (" + entry.containsBlocks + ")");
    }
    if (!entry.block.elements.every((element) => element.isConnected)) {
      report.detached.push(id);
    }
    // The first leaf of the block must be in its elements. Only the first line,
    // because dropped leaves (menus, short bylines) leave gaps in the block text;
    // case-insensitive, because innerText applies CSS text-transform; without
    // whitespace, because the segmenter joins inline runs with spaces.
    const pageText = normalize(entry.block.elements.map((element) => element.innerText || element.textContent).join(""));
    const firstLeaf = normalize(entry.block.text.split("\\n")[0]).slice(0, 30);
    if (!pageText.includes(firstLeaf)) {
      report.textMismatch.push(id);
    }
  }
  // Cost of building the registry, i.e. the containsBlocks check, on this page.
  const blocks = ZenFeedSegmenter.segmentPage().blocks;
  const started = performance.now();
  ZenFeedBlockRegistry.createRegistry(() => "timing").replace(blocks);
  report.registryMs = Math.round(performance.now() - started);
  return report;
})()`;

async function evaluateInContentScript(cdp, tab, expression) {
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId: tab.pageId, flatten: true });
  const contexts = [];
  const stop = cdp.onEvent((message) => {
    if (message.sessionId === sessionId && message.method === "Runtime.executionContextCreated") {
      contexts.push(message.params.context);
    }
  });
  try {
    await cdp.send("Runtime.enable", {}, sessionId);
    await sleep(300);
    const context = contexts.find((item) => item.name === "ZenFeed");
    if (!context) {
      throw new Error("content script world not found");
    }
    const { result } = await cdp.send("Runtime.evaluate", {
      expression,
      contextId: context.id,
      returnByValue: true,
    }, sessionId);
    return result.value;
  } finally {
    stop();
    await cdp.send("Target.detachFromTarget", { sessionId });
  }
}

// Runs in the content script's isolated world after apply-hiding: is every
// block that should be hidden really hidden, with a box in front of it?
const hidingCheckExpression = `(() => {
  const report = { shouldHide: 0, hiddenOk: 0, notHiddenButShould: [], boxes: 0, boxLabels: {} };
  const boxes = [...document.querySelectorAll("[data-zenfeed-box]")];
  report.boxes = boxes.length;
  for (const box of boxes) {
    const host = box.shadowRoot ? box : box.querySelector("div");
    const label = host.shadowRoot.querySelector(".label").textContent;
    report.boxLabels[label] = (report.boxLabels[label] || 0) + 1;
  }
  return report;
})()`;

// ZenFeed traces: hidden markers, boxes and its hide rule among the adopted
// stylesheets. After "Zobrazit vše" there must be none. The original elements
// are tagged so the check can tell whether any of them was removed.
const snapshotExpression = `(() => {
  const traces = document.querySelectorAll("[data-zenfeed-hidden], [data-zenfeed-box]").length
    + document.adoptedStyleSheets.filter((sheet) => [...sheet.cssRules]
      .some((rule) => rule.cssText.includes("data-zenfeed-hidden"))).length;
  globalThis.__zenfeedOriginal = globalThis.__zenfeedOriginal || [...document.body.querySelectorAll("*")];
  return {
    html: document.body.innerHTML,
    traces,
    originalMissing: globalThis.__zenfeedOriginal.filter((element) => !element.isConnected).length,
  };
})()`;

async function checkHiding(cdp, sessionId, tab, extraction) {
  const ids = JSON.stringify(extraction.blocks.map((block) => block.id));
  // Display of every block element, to compare after "Zobrazit vše".
  const blockDisplays = `${ids}.flatMap((id) => globalThis.zenFeedGetBlock(id).block.elements
    .map((element) => (element.isConnected ? getComputedStyle(element).display : "GONE")))`;
  const before = await evaluateInContentScript(cdp, tab, snapshotExpression);
  const displaysBefore = await evaluateInContentScript(cdp, tab, blockDisplays);
  const hiding = await evaluateInPopup(cdp, sessionId,
    `ZenFeedBootstrap.applyHiding(chrome, ${extraction.tabId}, ${JSON.stringify(extraction.extractionId)})`);
  if (!hiding.ok) {
    return { error: hiding.error };
  }
  const visibleCheck = await evaluateInContentScript(cdp, tab, `(() => {
    let hiddenOk = 0;
    for (const id of ${JSON.stringify(extraction.blocks.map((block) => block.id))}) {
      const entry = globalThis.zenFeedGetBlock(id);
      const concealed = (element) => {
        if (!element.hasAttribute("data-zenfeed-hidden")) return false;
        if (getComputedStyle(element).display === "none") return true;
        const children = [...element.children].filter((child) => !child.hasAttribute("data-zenfeed-box"));
        return children.length === 0 || children.every((child) => getComputedStyle(child).display === "none");
      };
      if (entry && entry.result && entry.result.recommended_action === "hide"
        && entry.block.elements.every(concealed)) {
        hiddenOk += 1;
      }
    }
    return hiddenOk;
  })()`);
  const boxes = await evaluateInContentScript(cdp, tab, hidingCheckExpression);
  const status = await evaluateInPopup(cdp, sessionId, `ZenFeedBootstrap.getStatus(chrome, ${extraction.tabId})`);
  const shown = await evaluateInPopup(cdp, sessionId, `ZenFeedBootstrap.showAll(chrome, ${extraction.tabId})`);
  const after = await evaluateInContentScript(cdp, tab, snapshotExpression);
  const displaysAfter = await evaluateInContentScript(cdp, tab, blockDisplays);
  return {
    blockElementsChanged: displaysAfter.filter((display, index) => display !== displaysBefore[index]).length,
    counts: hiding,
    reallyHidden: visibleCheck,
    boxes: boxes.boxes,
    boxLabels: boxes.boxLabels,
    statusHidden: status.ok ? status.hidden : status.error,
    restored: shown.ok ? shown.restored : shown.error,
    traces: after.traces,
    originalMissing: after.originalMissing - before.originalMissing,
    identical: before.html === after.html,
  };
}

async function checkRoundTrip(cdp, sessionId, tab) {
  const extraction = await evaluateInPopup(cdp, sessionId, "ZenFeedBootstrap.extractActiveTab(chrome)");
  if (!extraction.ok) {
    throw new Error(`extraction failed: ${extraction.error}`);
  }
  const results = await analyze(extraction.blocks);
  const sentIds = new Set(extraction.blocks.map((block) => block.id));
  const resultsWithUnknownId = [...results, { ...(results[0] || {}), id: "zf-unknown" }];
  const applyExpression = (extractionId) => `ZenFeedBootstrap.applyResults(chrome, ${extraction.tabId}, `
    + `${JSON.stringify(extractionId)}, ${JSON.stringify(resultsWithUnknownId)})`;

  const applied = await evaluateInPopup(cdp, sessionId, applyExpression(extraction.extractionId));
  const registry = await evaluateInContentScript(cdp, tab, registryCheckExpression([...sentIds]));
  const hiding = await checkHiding(cdp, sessionId, tab, extraction);
  // A new extraction makes the previous results stale.
  const next = await evaluateInPopup(cdp, sessionId, "ZenFeedBootstrap.extractActiveTab(chrome)");
  const stale = await evaluateInPopup(cdp, sessionId, applyExpression(extraction.extractionId));
  // The page re-renders a block between extraction and results: it must get no result.
  let removed = null;
  if (next.ok && next.blocks.length) {
    await evaluateInContentScript(cdp, tab, `globalThis.zenFeedGetBlock("zf-0").block.elements.forEach((element) => element.remove())`);
    const reply = await evaluateInPopup(cdp, sessionId, applyExpression(next.extractionId));
    const entry = await evaluateInContentScript(cdp, tab, `globalThis.zenFeedGetBlock("zf-0").result`);
    removed = reply.ok ? `detached ${reply.detached}, zf-0 result ${entry === null ? "null" : "SET (WRONG)"}` : reply.error;
  }
  return {
    blocks: extraction.blocks.length,
    batches: Math.ceil(extraction.blocks.length / ANALYZE_BATCH),
    results: results.length,
    resultsForSentIds: results.every((result) => sentIds.has(result.id)),
    applied,
    registry,
    stale: stale.ok ? "accepted (WRONG)" : stale.error,
    hiding,
    removed,
  };
}

function printRoundTrip(roundTrip) {
  const { applied, registry } = roundTrip;
  const appliedText = applied.ok
    ? `matched ${applied.matched}, unknown ${applied.unknown}, invalid ${applied.invalid}, `
      + `duplicate ${applied.duplicate}, detached ${applied.detached}`
    : applied.error;
  console.log(`round trip: ${roundTrip.blocks} blocks in ${roundTrip.batches} batch(es), `
    + `${roundTrip.results} results, all for sent IDs: ${roundTrip.resultsForSentIds}`);
  console.log(`  apply: ${appliedText}`);
  console.log(`  registry: ${registry.withResult} with result, missing ${registry.missing.length}, `
    + `detached ${registry.detached.length}, text mismatch ${registry.textMismatch.length}`
    + (registry.textMismatch.length ? ` ${JSON.stringify(registry.textMismatch.slice(0, 10))}` : ""));
  console.log(`  wrapper blocks (contain other blocks): ${registry.wrappers.length}`
    + (registry.wrappers.length ? ` ${registry.wrappers.slice(0, 5).join(", ")}` : "")
    + `  registry build: ${registry.registryMs} ms`);
  const { hiding } = roundTrip;
  if (hiding.error) {
    console.log(`  hiding: ${hiding.error}`);
  } else {
    const c = hiding.counts;
    console.log(`  hiding (all preferences on): hidden ${c.hidden}, kept visible: review/show ${c.notHide}, `
      + `wrapper ${c.wrapper}, table cell ${c.unsupported}, failed ${c.failed}; `
      + `really hidden ${hiding.reallyHidden}, boxes ${hiding.boxes}, status ${hiding.statusHidden}`);
    if (Object.keys(hiding.boxLabels).length) {
      console.log(`  box labels: ${JSON.stringify(hiding.boxLabels)}`);
    }
    console.log(`  Zobrazit vše: restored ${hiding.restored}, ZenFeed traces left ${hiding.traces}, `
      + `block elements gone or with another display ${hiding.blockElementsChanged}, `
      + `original elements gone ${hiding.originalMissing}, page HTML identical: ${hiding.identical}`
      + (hiding.identical ? "" : " (the page changed itself, e.g. lazy loading after the layout moved)"));
  }
  console.log(`  old extraction ID after a new extraction: ${roundTrip.stale}`);
  if (roundTrip.removed) {
    console.log(`  zf-0 removed from the page before results: ${roundTrip.removed}`);
  }
}

function printSummary(summary) {
  if (!summary.panel) {
    console.log("  summary panel: not shown");
    return;
  }
  const { privacy, modes } = summary;
  console.log(`  summary request: blocks sent ${privacy.sentBlocks}, hidden elements on page ${privacy.hiddenElements}, `
    + `hidden text found in request ${privacy.leaked}`
    + (privacy.omitted === undefined ? "" : `, omitted ${JSON.stringify(privacy.omitted)}, language ${privacy.language}`));
  if (privacy.provider) {
    console.log(`  provider got: key in header ${privacy.provider.keyInHeader}, untrusted-text rule ${privacy.provider.untrustedRule}, `
      + `omitted topics named "${privacy.provider.omittedNamed}", language ${privacy.provider.language}`);
  }
  const ok = modes.ok;
  console.log(`  summary ok: label "${ok.label}" | text "${ok.text.slice(0, 80)}" | link ${ok.link} | ${ok.model}`);
  for (const mode of STUB_MODES.slice(1)) {
    const state = modes[mode];
    console.log(`  summary ${mode}: ${state.status}${state.error ? " (error)" : ""}  result shown: ${state.result}  button: ${state.button}`);
  }
  if (modes.player) {
    const player = modes.player;
    console.log(`  player label: "${player.ready.label}" | before play: "${player.ready.before}"`);
    for (const name of ["playing", "paused", "resumed", "stopped", "end", "noVoice"]) {
      if (player[name]) {
        const state = player[name];
        console.log(`  player ${name}: ${state.status}${state.error ? " (error)" : ""}  buttons: ${[state.play, state.pause && "Pozastavit", state.stop && "Zastavit"].filter(Boolean).join(", ")}`
          + (name === "noVoice" ? `  summary still shown: ${state.summaryStillShown}` : ""));
      }
    }
  }
  console.log(`  summary retry after error: result shown: ${modes.retry.result}  text: "${modes.retry.text.slice(0, 40)}"  button: ${modes.retry.button}`);
}

function printResult(url, { first, steps, secondMatches, roundTrip }) {
  console.log(`\n=== ${url}`);
  console.log(`status: ${first.status}${first.error ? " (error)" : ""}`);
  console.log(`title: ${first.title || "-"}  blocks: ${first.blocks || "-"}  hidden: ${first.hidden || "-"}  `
    + `preferences on at open: ${steps.preferencesAtOpen}/6  second analysis same: ${secondMatches}  `
    + `elements from page text: ${first.elementsInSummary}`);
  if (first.notes.length) {
    console.log(`  notes: ${first.notes.join(" | ")}`);
  }
  if (steps.summary) {
    printSummary(steps.summary);
  }
  for (const [name, label] of [["hiddenAnyway", "Přesto skrýt"], ["shown", "Zobrazit vše"], ["rehidden", "Znovu skrýt"], ["shownAgain", "Zobrazit vše"], ["final", "Zobrazit vše (end)"]]) {
    const step = steps[name];
    if (step) {
      console.log(`  ${label}: ${step.status}${step.error ? " (error)" : ""}  hidden: ${step.hidden}`);
    }
  }
  if (roundTrip) {
    printRoundTrip(roundTrip);
  }
}

const RESTRICTED = /^(chrome|about|file|view-source):|chromewebstore\.google\.com|chrome\.google\.com\/webstore/;
const NO_ACCESS = "nemá přístup";

// --check: the rules every page must keep. Returns the list of broken ones.
function verify(url, { first, steps, secondMatches, roundTrip }) {
  const failures = [];
  const notes = [];
  const expect = (ok, message) => {
    if (!ok) {
      failures.push(message);
    }
  };
  expect(!steps.injectedBeforeClick, "content script was in the page before the first click");
  if (RESTRICTED.test(url)) {
    expect(first.error, "restricted page did not show an error");
    return { failures, notes };
  }
  expect(!first.error, `analysis failed: ${first.status}`);
  // A dynamic page can change between the analyses (P01 lazy-loads a chart
  // after the layout moves); then the counts differ and that is not a bug.
  const second = steps.second;
  if (second && second.blocks !== first.blocks) {
    notes.push(`the page changed between the analyses (blocks ${first.blocks} → ${second.blocks})`);
  } else {
    expect(secondMatches, "second analysis of the same page gave a different result");
  }
  expect(first.elementsInSummary === 0, "page text was parsed as HTML in the popup");
  if (backend) {
    // run-e2e.sh starts the backend with the lexicon, so the note must say the text stays on this computer.
    expect(first.privacyProvider === "lexicon", `privacy note names "${first.privacyProvider}", not the lexicon`);
  }
  for (const name of ["shown", "shownAgain", "final"]) {
    if (steps[name]) {
      expect(steps[name].hidden === "0", `Zobrazit vše (${name}) left ${steps[name].hidden} hidden`);
    }
  }
  if (steps.rehidden) {
    // In review mode (ZF-28) the blocks were hidden by "Přesto skrýt", not by the analysis.
    const before = steps.hiddenAnyway ? steps.hiddenAnyway.hidden : first.hidden;
    expect(steps.rehidden.hidden === before, `Znovu skrýt hid ${steps.rehidden.hidden}, before it was ${before}`);
  }
  if (roundTrip) {
    const { applied, registry, hiding } = roundTrip;
    expect(applied.ok && applied.matched === roundTrip.blocks, "not every result matched its block");
    expect(registry.missing.length === 0 && registry.detached.length === 0 && registry.textMismatch.length === 0,
      "registry check found missing, detached or mismatched blocks");
    expect(roundTrip.stale === "stale_extraction", "results of an old extraction were accepted");
    if (hiding && !hiding.error) {
      const { counts } = hiding;
      expect(counts.failed === 0, `${counts.failed} blocks failed to hide`);
      expect(counts.hidden === hiding.reallyHidden && counts.hidden === hiding.boxes && counts.hidden === hiding.statusHidden,
        "hidden count, hidden elements, boxes and status disagree");
      expect(hiding.traces === 0, `${hiding.traces} ZenFeed traces left after Zobrazit vše`);
      expect(hiding.blockElementsChanged === 0, `${hiding.blockElementsChanged} block elements changed after Zobrazit vše`);
    }
    if (roundTrip.removed) {
      expect(roundTrip.removed.includes("result null"), "a block removed from the page got a result");
    }
  }
  const summary = steps.summary;
  if (summary && summary.panel) {
    const { privacy, modes } = summary;
    expect(privacy.leaked === 0, `${privacy.leaked} hidden elements' text was sent for the summary`);
    if (privacy.provider) {
      expect(privacy.provider.keyInHeader, "the API key did not reach the provider in the header");
      expect(privacy.provider.untrustedRule, "the prompt lacks the untrusted-text rule");
    }
    if (privacy.sentBlocks > 0) {
      expect(modes.ok.result && modes.ok.text.length > 0, "no summary shown for the ok answer");
      expect(modes.ok.label.includes("Použité nastavení"), "summary shown without the preference label");
      for (const mode of ["insufficient", "no_relevant"]) {
        expect(modes[mode].result && !modes[mode].error, `flag ${mode} not shown as a result`);
      }
      for (const mode of ["not_served", "blocked", "unavailable", "rate_limited", "timeout"]) {
        if (modes[mode]) {
          expect(modes[mode].error && !modes[mode].result, `error ${mode} not shown as an error`);
        }
      }
      expect(modes.retry.result, "Zkusit znovu did not bring the summary back");
    } else {
      expect(!modes.ok.result && modes.ok.status.includes("není co shrnout"), "nothing visible, but a summary was asked for");
    }
    const player = modes.player;
    if (player && player.ready.shown) {
      expect(/Syntetický hlas|Synthetic voice/.test(player.ready.label), "player without the synthetic-voice label");
      expect(player.ready.before.length > 0, "no notice before the first playback");
      expect(player.playing && player.playing.pause, `player did not start: ${player.playing && player.playing.status}`);
      const squash = (text) => String(text).replace(/\s+/g, " ").trim();
      if (player.paused) {
        expect(player.paused.status === "Pozastaveno." && !player.paused.pause && player.paused.play === "Pokračovat",
          `pause did not show the paused state: ${player.paused.status}`);
      }
      if (player.stopped) {
        expect(player.stopped.status === "Zastaveno." && !player.stopped.pause && !player.stopped.stop && player.stopped.play !== "",
          `stop did not show the stopped state: ${player.stopped.status}`);
      }
      if (player.firstSpoken && player.summaryText) {
        expect(player.firstSpoken.length > 0 && squash(player.summaryText).startsWith(squash(player.firstSpoken[0])),
          "the first spoken chunk is not the start of the summary text");
      }
      if (player.end) {
        expect(player.end.status === "Dočteno.", `player did not finish: ${player.end.status}`);
        expect(squash(player.spoken) === squash(player.summaryText), "what was spoken differs from the summary text");
      }
      if (player.noVoice) {
        expect(player.noVoice.error && player.noVoice.summaryStillShown, "without a voice the summary was not kept");
      }
    }
  }
  return { failures, notes };
}

async function run(cdp) {
  let tab = null;
  const verdicts = [];
  const measurements = [];
  for (const url of urls) {
    try {
      if (sameTab && tab) {
        await navigate(cdp, tab, url);
      } else {
        tab = await openTab(cdp, url);
      }
      if (measureRuns) {
        const runs = await measurePage(cdp, tab);
        measurements.push({ url, runs, stats: printMeasurement(url, runs) });
        continue;
      }
      let result = await openPopupAndCheck(cdp, tab);
      // Known timing (ZF-08): a click before the page committed loses access. Try once more.
      if (checkMode && !RESTRICTED.test(url) && result.first.status.includes(NO_ACCESS)) {
        console.log(`\n(${url}: no access, page still loading; clicking the icon again)`);
        await sleep(LOAD_MS);
        result = await openPopupAndCheck(cdp, tab);
      }
      printResult(url, result);
      if (checkMode) {
        const { failures, notes } = verify(url, result);
        verdicts.push({ url, failures });
        for (const note of notes) {
          console.log(`  note: ${note}`);
        }
        console.log(failures.length ? `FAIL\n  - ${failures.join("\n  - ")}` : "PASS");
      }
    } catch (error) {
      console.log(`\n=== ${url}\nFAILED: ${error.message}`);
      verdicts.push({ url, failures: [`run failed: ${error.message}`] });
      if (measureRuns) {
        measurements.push({ url, error: error.message, runs: [] });
      }
    } finally {
      if (!sameTab && tab) {
        await cdp.send("Target.closeTarget", { targetId: tab.tabId });
        tab = null;
      }
    }
  }
  if (measureRuns) {
    // All runs of all pages together, as ZF-20 reports latency (median, p95).
    const all = measurements.flatMap((measurement) => measurement.runs);
    const overall = printMeasurement(`all pages (${measurements.length}), ${all.length} runs`, all, { eachRun: false });
    if (measureOut) {
      // Times, counts and lengths only: no page text, no summary text.
      writeFileSync(measureOut, `${JSON.stringify({
        measuredAt: new Date().toISOString(),
        runsPerPage: measureRuns,
        fakeGemini: Boolean(fakeGemini),
        browser: process.env.BROWSER_PATH || DEFAULT_BROWSER[process.platform],
        platform: process.platform,
        pages: measurements,
        overall,
      }, null, 2)}\n`);
      console.log(`saved to ${measureOut}`);
    }
  }
  if (checkMode) {
    const failed = verdicts.filter((verdict) => verdict.failures.length);
    console.log(`\n${verdicts.length - failed.length} of ${verdicts.length} pages passed`);
    for (const verdict of failed) {
      console.log(`FAIL ${verdict.url}: ${verdict.failures.join("; ")}`);
    }
    process.exitCode = failed.length ? 1 : 0;
  }
}

const keepProfile = Boolean(process.env.ZENFEED_PROFILE);
const profile = process.env.ZENFEED_PROFILE || mkdtempSync(join(tmpdir(), "zenfeed-popup-"));
const browser = spawn(process.env.BROWSER_PATH || DEFAULT_BROWSER[process.platform], [
  `--user-data-dir=${profile}`,
  `--remote-debugging-port=${PORT}`,
  "--headless=new",
  "--no-first-run",
  // Keep the test browser away from the OS keychain (macOS asks for
  // "Chromium Safe Storage" otherwise) and from any saved passwords.
  "--use-mock-keychain",
  "--password-store=basic",
  "--enable-unsafe-extension-debugging",
  `--load-extension=${extensionDir}`,
  `--disable-extensions-except=${extensionDir}`,
  "about:blank",
], { stdio: "ignore" });

let cdp;
try {
  cdp = await connect(await waitForBrowser());
  await run(cdp);
} finally {
  cdp?.close();
  browser.kill();
  await sleep(500);
  if (!keepProfile) {
    rmSync(profile, { recursive: true, force: true });
  }
}
