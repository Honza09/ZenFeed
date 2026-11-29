# ZenFeed

Chrome extension that hides the parts of a web page you do not want to read
(war, political conflicts, death reports, catastrophic scenarios, violence,
and separately a toxic or heated tone), and writes a short summary of what is
left, which it can read aloud in a synthetic voice. It never changes the page
text: hidden blocks sit behind a box with a "Zobrazit" button, and
"Zobrazit vše" puts the page back as it was. Nothing is read or sent until you
click. Scope: [`docs/mvp.md`](docs/mvp.md).

Student project (MENDELU, team of four). The popup is in Czech.

## How it works

```mermaid
flowchart LR
    U([You click Analyzovat]) --> P[Popup]
    P -- injects on click --> C[Content scripts<br/>segmenter, registry, hider]
    C -- blocks: id, kind, title, text --> P
    P -- POST /v1/analyze --> B[FastAPI backend<br/>127.0.0.1:8000<br/>local lexicon]
    B -- topic, tone, show / hide / review --> P
    P -- hide these IDs --> C
    S([You click Shrnout]) --> P
    P -- visible blocks only --> B
    B -- /v1/summarize --> G[(Google Gemini<br/>free tier)]
    G --> B --> P
    P -- summary text only --> V[Browser voice<br/>speechSynthesis]
```

- **Extension** (`extension/`, Manifest V3, vanilla JS, no build step): permissions `activeTab`, `scripting`, `storage`, and network access only to `http://127.0.0.1:8000`.
- **Backend** (`backend/`, FastAPI + Pydantic): `/v1/analyze` classifies blocks with a local lexicon (`lexicon-2`), no external service. `/v1/summarize` calls Gemini and works only with a key.
- **Categories** are frozen in [`docs/kategorie-mvp.md`](docs/kategorie-mvp.md). A block is hidden only when its topic or tone is switched on and the match is strong. An uncertain match stays visible.

Details: [`docs/architecture.md`](docs/architecture.md), API: [`docs/API.md`](docs/API.md), privacy: [`docs/privacy.md`](docs/privacy.md).

## Install

The commands below were run from a clean clone on Linux (29 Nov 2026). **The macOS-specific and Windows PowerShell notes were not run in that check.** Loading the extension is a manual step.

### Prerequisites

| What | Version | Check it |
|---|---|---|
| Git | any recent | `git --version` |
| Python | 3.11 or newer (tests run with 3.11 and 3.13) | `python3 --version` (Windows: `py --version`) |
| Google Chrome, or another Chromium browser such as Brave or Edge | recent | `chrome://version` |
| Node.js, only for the tests | 22 or newer | `node --version` |

If `python3 --version` shows an older version, install a newer Python and use its command (for example `python3.12`) in step 2.

### 1. Get the code

```bash
git clone https://github.com/Honza09/ZenFeed.git
cd ZenFeed
```

You should now be in a folder that contains `extension/` and `backend/`. Run all later commands from here.

### 2. Start the backend

Create a virtual environment and install the dependencies.

macOS and Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements-dev.txt
```

Windows PowerShell (not verified):

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend/requirements-dev.txt
```

Success: the prompt starts with `(.venv)` and `pip` ends with `Successfully installed …`.

Start the server and leave this window open. The extension calls exactly this address and port:

```bash
uvicorn app.main:app --app-dir backend
```

Success: the window shows `Uvicorn running on http://127.0.0.1:8000`, and <http://127.0.0.1:8000/health> in the browser shows `{"status":"ok","analyze_provider":"lexicon"}`.

Hiding works without any key. **For summaries** you need a Gemini API key from the free tier, without a billing account ([`docs/rozhodnuti-zf-25.md`](docs/rozhodnuti-zf-25.md)). Create it at <https://aistudio.google.com/apikey>, then:

1. Stop the server (Ctrl+C).
2. Copy the example settings: `cp .env.example .env`.
3. Open `.env`, put the key after `ZENFEED_AI_API_KEY=` and save. Never commit `.env`.
4. Start the server with the settings:

   ```bash
   uvicorn app.main:app --app-dir backend --env-file .env
   ```

Success: after **Shrnout viditelný obsah** a summary appears. Without a key the popup says that the summary is not available; everything else works.

### 3. Load the extension

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the `extension/` folder of the repository.
4. Optionally pin ZenFeed to the toolbar (puzzle icon → pin).

Success: a card **ZenFeed 0.1.0** is listed without errors, and clicking the icon opens a popup with the heading **ZenFeed**.

After a code change, click the reload arrow on the ZenFeed card and reload the page.

## Troubleshooting

| What you see | What to do |
|---|---|
| `address already in use`, or `Port 8000 is in use; stop what runs there first.` | Another server is running. Close it with Ctrl+C in its window. If you cannot find it (macOS, Linux): `lsof -nP -iTCP:8000 -sTCP:LISTEN` shows its `PID`; if it is your own old Python server, `kill <PID>`. |
| `command not found: uvicorn`, or `No module named …` | The virtual environment is not active. In this terminal run `source .venv/bin/activate` (Windows: `.venv\Scripts\Activate.ps1`) from the repository folder. |
| Popup: „Server ZenFeed neběží.“ | Start the server (step 2) and keep its window open. Check `/health`. |
| Popup: „Shrnutí teď není k dispozici“ | No key, the server was started without `--env-file .env`, or Gemini did not answer. Hiding keeps working. |
| „V počítači není nainstalovaný český (anglický) hlas“ | Install the voice in the system. On macOS: System Settings → Accessibility → Spoken Content → System Voice → manage voices. Then restart the browser. |
| A change does not show, or the popup behaves oddly after an update | Click the reload arrow on the ZenFeed card in `chrome://extensions`, then reload the page. |

## Use

1. Open an ordinary web page (an article, a news list, a forum, Wikipedia).
2. Click the ZenFeed icon. Nothing has been read from the page yet.
3. Under **Skrýt témata** and **Skrýt tón**, switch on what you do not want to read. The choice is remembered.
4. Click **Analyzovat**. The popup reports how many blocks it found and hid, and each hidden block is replaced by a box "Skryto: …" with the buttons **Zobrazit** and **Proč byl tento obsah skryt?**.
5. **Zobrazit** on a box shows that one block. **Zobrazit vše** shows the whole page as it was. **Znovu skrýt** hides it again.
6. Under **Shrnutí**, choose the language and click **Shrnout viditelný obsah**. Only the blocks that stayed visible are sent. The summary says which settings were used and which topics were left out.
7. **Přehrát** reads the summary (not the page) in a voice of your system, marked as a synthetic voice. **Pauza** and **Ukončit čtení** control it. Reading stops when the popup closes.

Pages that ZenFeed cannot work on (`chrome://`, `about:`, the Chrome Web Store, local `file://` pages) and pages with very little text get a message instead of a result ([`docs/edge-states.md`](docs/edge-states.md)). Do not use ZenFeed on pages with personal data (e-mail, banking), because the text of their blocks would be sent to the backend.

## Checks and tests

Run from the repository root with the virtual environment active.

```bash
ruff check backend
pytest backend
python .github/scripts/check_extension.py extension/manifest.json
node --test tests/extension/*.test.mjs
node tests/extension/hider-browser.mjs
```

CI runs these on every pull request, plus a JavaScript syntax check ([`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md)). The last command needs Google Chrome (set `CHROME_PATH` if it is elsewhere).

## Reproducing the results

| What | Command | Needs | Produces |
|---|---|---|---|
| End-to-end regression of the real extension | `bash tests/extension/run-e2e.sh` | bash, Node 22+, Brave (or `BROWSER_PATH=/path/to/browser`), installed CS and EN voices for playback, internet for the real pages in the default set; ports 8000, 8090, 8765 free | `PASS`/`FAIL` per page. Uses a fake Gemini, so no key is used |
| Latency and summary compression | `MEASURE=3 MEASURE_OUT=latency.json bash tests/extension/run-e2e.sh` | the same | median and 95th percentile on screen, `latency.json`. With the fake Gemini the summary time and compression say nothing about the real model ([`docs/testing/mereni-latence.md`](docs/testing/mereni-latence.md)) |
| Classifier metrics (example on the tuning pilot) | `PYTHONPATH=backend python backend/scripts/evaluate_metrics.py docs/testing/pilot/anotace.csv --lang P01=en --lang P02=en --lang P03=en --lang P04=en --lang P05=en --lang P06=cs` | Python only | a table of cases, precision and recall ([`docs/testing/metriky-zf-20.md`](docs/testing/metriky-zf-20.md)) |
| User test evaluation | `PYTHONPATH=backend python backend/scripts/evaluate_user_test.py <filled-record.csv>` | a record from real participants (none exists yet) | median times and answer correctness |
| Offline demo | `bash tests/extension/run-demo.sh` | `.venv` active; ports 8000, 8765 free | backend and <http://127.0.0.1:8765/demo.html> ([`docs/demo/scenar.md`](docs/demo/scenar.md)) |

The **final part** of the test set was measured once and its stored result is [`vysledek-finale.json`](docs/testing/finalni-sada/vysledek-finale.json). Do not run the metrics on it again and do not tune on it. More in [`docs/TESTING.md`](docs/TESTING.md).

## Known limitations

The full list with remaining risks is in [`docs/zname-omezeni.md`](docs/zname-omezeni.md). The main ones:

- **Classification is a word list, not a model, and the 80 % target is not met.** On the final part of the test set (16 pages, 122 blocks, 64 cases = page × setting) 41 cases were right (64.1 %, 95 % interval 51.8–74.7 %). Where something had to be hidden, only 2 of 24 cases were right. Of the blocks to hide it hid 15.1 % (recall); 92.9 % of its hides were correct (precision). The labels come from two separate LLM agent sessions, not two people, and the classifier saw only a short excerpt of each block, not the whole block on a page ([`docs/testing/finalni-sada/README.md`](docs/testing/finalni-sada/README.md)). It does not understand negation, irony or context. Classification by Gemini is ready but off until the team decides ([`docs/klasifikace-modelem.md`](docs/klasifikace-modelem.md)).
- **The summary goes to Google.** The visible text is sent to the Gemini free tier, which may use it to improve Google's products. The summary can contain mistakes and is not checked for content.
- **The backend runs only locally** on `127.0.0.1:8000`. Another address needs a change in the extension.
- Only content that is already loaded is analyzed, not iframes or shadow DOM. Large wrapper blocks and table cells are never hidden. After a reload the page shows everything again.
- The voice depends on the system's installed voices. It is a generic voice, not a named character.
- No test with real users has been done yet.

## Contributing

Task list: [`docs/backlog/`](docs/backlog/README.md). Workflow, commit conventions and the Definition of Done: [`CONTRIBUTING.md`](CONTRIBUTING.md). Documentation index: [`docs/README.md`](docs/README.md).
