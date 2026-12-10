# Seznam k dořešení před odevzdáním

Záznam z ručního smoke na `tests/extension/fixtures/hider.html` (Daniel, 30. 11. 2026, větev `issue-ZF-35`).

## Hotovo 30. 11. 2026 (lexicon)

| ID | Problém | Oprava |
|---|---|---|
| EDGE-2 | `war zone` + deaths zůstalo `review` | boost „úmrtí + válka cue → hide válka“ běží *před* early-return jedné zmínky `war` (`classify.py`) |
| EDGE-6 | `flooding` se nechytalo | pattern `\bflood(?:s|ing)?\b` |
| nadpisy EDGE | cue words (`válka`, …) otravovaly klasifikaci | nadpisy v `hider.html` bez category words |

Testy: `backend/tests/test_lexicon2.py` (44 passed po opravě).

## Opakovaný proklik (udělej po reloadu backendu)

Backend má `--reload` — stačí obnovit `hider.html` a **Analyzovat** znovu. Očekávání:

| ID | Očekávání |
|---|---|
| EDGE-1 | vidět |
| EDGE-2 | **skryto válka** |
| EDGE-3 | skryto úmrtí |
| EDGE-4 | skryto politické konflikty |
| EDGE-5 | vidět |
| EDGE-6 | **skryto katastrofické scénáře** |
| EDGE-7 | skryto násilí |
| EDGE-8 | skryto toxický tón |
| EDGE-9 | vidět |
| EDGE-10 | vidět (`review` / zmínka) |

## Co dál neřešit tady

- Znovu neměřit finální sadu ZF-19 kvůli těmto dvěma cue (metodika §f).
- ZF-33 / ZF-34 (uživatelský test, dabing) — uzavřeno se 4 účastníky; viz [`test-uzivatelu/zaverecny-report.md`](test-uzivatelu/zaverecny-report.md) a [`zaverecne-vyhodnoceni.md`](zaverecne-vyhodnoceni.md).
