# Evidence chyb (ZF-13)

> **Stav:** ruční provádění checklistu [`checklist-m2.md`](checklist-m2.md) běží od 13. 11. 2026. Řádky se přidávají jen z reálného testu.

## Pravidla zápisu

1. **Jedna chyba, jeden řádek.** Dvě různé příčiny jsou dva řádky. Stejná chyba nalezená znovu se nezakládá podruhé: dopiš do původního řádku datum a stránku a označ to ve sloupci Skutečný výsledek.
2. **ID chyby** je `B-001`, `B-002`, … podle pořadí zápisu, bez mezer a bez přečíslování. Na ID se odkazuje ve sloupci Bug v `checklist-m2.md` a v issue.
3. **Kroky musí jít zopakovat.** Číslované kroky od otevřené stránky po chybu, včetně nastavení přepínačů, zda běžel backend a jak (skutečný, stub, atrapa), prohlížeče a jeho verze. Bez opakovatelných kroků je řádek jen poznámka a nemá status „potvrzená“.
4. **Očekávaný výsledek** se přebírá z `checklist-m2.md` (nebo z dokumentu, který tam uvádí). Pokud scénář ve sloupci očekávaného výsledku říká UNSPECIFIED, nepiš, co „by mělo“ být; napiš, co jsi viděl, a odkaz na otevřenou otázku v checklistu.
5. **Skutečný výsledek** je to, co se stalo, bez domněnek o příčině. Příčinu, pokud ji znáš, napiš do issue, ne sem.
6. **Chyba klasifikace není chyba UI** (blok skrytý nebo neskrytý jinak, než říká anotace). Zapiš ji jako poznámku do tabulky „Poznámky ke klasifikaci“ níže, ne mezi chyby; ve sloupci Související issue uveď ZF-06 nebo ZF-14. Pravidlo potvrdil tým 13. 11. 2026.
7. **Žádná tajemství a osobní údaje.** Nepiš cookies, tokeny, klíče, hesla, obsah `.env`, přihlašovací údaje, e-maily, telefony ani jiné kontaktní údaje a nepiš jména lidí mimo tým (autoři, komentátoři, uživatelé na testovaných stránkách). Členy týmu uváděj jen křestním jménem, a to jen ve sloupci Tester. Do URL nepiš parametry s osobními údaji, tokeny ani identifikátory relací; ořež je. Nevkládej texty stránek nad nezbytný krátký úryvek (jedna věta) a jen z povolených zdrojů (`docs/testing/pilot/stranky.md`).
8. **Snímky obrazovky:** do repozitáře se obrázky nevkládají. Ulož je mimo repozitář a do sloupce kroků nebo skutečného výsledku napiš jen **název souboru** (např. `B-001-popup.png`). Na snímku nesmí být tajemství ani osobní údaje.
9. **Datum** je `RRRR-MM-DD`, **build/commit** je výstup `git rev-parse --short HEAD` v den testu, **tester** je křestní jméno člena týmu, který chybu našel (jen křestní jméno, žádný e-mail ani jiný kontakt).
10. **Související issue** je ZF-xx, kterého se chyba týká (např. ZF-10 skrývání, ZF-12 chybové stavy). Pokud jde o opravu už zavřeného issue, napiš to do poznámky.
11. **Stav a závažnost mění ten, kdo je opravuje nebo ověřuje**, ostatní sloupce se po zápisu nemění; když je údaj špatně, oprav ho a v poznámce uveď dnešní datum.
12. Chyba, která porušuje pevná pravidla návrhu z `docs/mvp.md` (změna textu stránky, ztráta nebo poškození obsahu, nevratné skrytí, odeslání dat bez akce uživatele), je vždy **blocker** (viz níže).

## Číselníky (potvrzeno týmem 13. 11. 2026)

Dokumentace závažnost ani stavy chyb nedefinuje; níže uvedené číselníky tým potvrdil 13. 11. 2026.

| Závažnost | Význam |
|---|---|
| blocker | Poruší pevné pravidlo návrhu (`docs/mvp.md`): obsah stránky zmizí, změní se nebo se nedá obnovit; data odejdou bez akce uživatele; nebo scénář nejde provést vůbec. |
| major | Scénář nesplní očekávaný výsledek, ale obsah stránky je v pořádku (např. špatná zpráva, nesprávný stav, nefunkční tlačítko). |
| minor | Kosmetika nebo nepřesnost, která nebrání scénáři (např. text, zarovnání). |

| Status | Význam |
|---|---|
| nová | Zapsáno, nepotvrzeno druhým člověkem. |
| potvrzená | Reprodukováno podle kroků. |
| v řešení | Má vlastníka. |
| opravená | Oprava je v kódu, čeká na ověření testerem. |
| ověřená | Tester znovu provedl scénář a prošel. |
| zamítnutá | Není chyba (uveď důvod, např. odkaz na dokument). |

## Tabulka chyb

| Bug ID | Datum | Tester | Build/commit | URL stránky | ID scénáře | Kroky k reprodukci | Očekávaný výsledek | Skutečný výsledek | Závažnost | Status | Související issue |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B-001 | 2026-11-13 | Libuše | (doplnit: výstup `git rev-parse --short HEAD`) | https://cs.wikipedia.org/wiki/Globální_oteplování | UI-11 | 1. Skutečný backend (`uvicorn app.main:app`), Chrome, emulace zařízení vypnutá.<br>2. Otevři stránku a načti ji znovu (Cmd+R).<br>3. Zapni všech pět témat i tón.<br>4. Klikni jednou na Analyzovat.<br>5. V konzoli spusť `document.querySelectorAll('[data-zenfeed-box]').length` a `document.querySelectorAll('[data-zenfeed-hidden]').length`. | Počet boxů = počet prvků s `data-zenfeed-hidden` = N ve stavu (`checklist-m2.md`, UI-11). | Stav „Skryté bloky: 21 z 400“, boxů 21, prvků s `data-zenfeed-hidden` 35 (značky: P, H2, DIV, SECTION, H3, H4, FIGCAPTION, 6× LI). Text bloků zůstal beze změny. Poznámka (13. 11. 2026): rozdíl odpovídá bloku z více prvků (`hider.js`, `hideEntry`); tým rozhoduje o zamítnutí. **Zamítnuto (29. 11. 2026, ZF-21, Claude; tým zamítnutí potvrdil 29. 11. 2026, nikdo nebyl proti):** očekávaný výsledek UI-11 v `checklist-m2.md` je teď „počet boxů = N, prvků s `data-zenfeed-hidden` je alespoň N“ (blok z více prvků má jeden box) a zjištěné hodnoty (21 boxů, N = 21, 35 prvků) mu odpovídají. Issue #79 je zavřené. Regrese 29. 11. 2026 (`regrese-m3.md`) kontroluje „skryté prvky = boxy = stav“ na 18 stránkách a prošla. | major | zamítnutá | ZF-10 |
| B-002 | 2026-11-13 | Libuše | (doplnit: výstup `git rev-parse --short HEAD`) | https://ourworldindata.org/latest?type=data-insight | UI-35 | 1. Skutečný backend (`uvicorn app.main:app`), Chrome, emulace zařízení vypnutá.<br>2. Otevři stránku a načti ji znovu (Cmd+R).<br>3. Zapni jen „Válka“ a klikni na Analyzovat (popup: „Skryté bloky: 1 z 23“).<br>4. Klikni na „Show more“ (popup po otevření hlásí „nové prvky: 20“).<br>5. Klikni znovu na Analyzovat. | Stav „Skryté bloky: N z M“ odpovídá bloku, který je na stránce skrytý (`popup.md`, UI-03). | Popup: „Skryté bloky: 0 z 43. Nic na stránce neodpovídá zvoleným tématům ani tónu.“, ale tabulka v popupu ukazuje „Skryto: 1“ a na stránce zůstal blok z první analýzy skrytý. Rozpor se opakuje při každé opakované analýze téže stránky (také W1: „Skryté bloky: 0 z 13“ a „Skryto: 2“). **Opraveno (13. 11. 2026, PR #83, issue #80 zavřené):** `describeOutcome` v `popup.js` počítá s `hiddenTotal`, test `tests/extension/popup-status.test.mjs` (29. 11. 2026 prošel). Stav doplnil 29. 11. 2026 Claude (ZF-21). **Ověřeno 29. 11. 2026 (Jan, `f131d56`, Google Chrome 158, rozšíření načtené rozbalené, skutečný backend):** OWID „latest“ teď vykresluje jen patičku, proto na `http://127.0.0.1:8765/hider.html` se zapnutou „Válka“: Analyzovat, pak bez obnovení stránky Analyzovat znovu. Popup hlásil v obou bězích stejné N, ne 0. | major | ověřená | ZF-11 |
| B-003 | 2026-11-17 | (doplní člověk) | (doplnit: výstup `git rev-parse --short HEAD`) | http://127.0.0.1:8765/hider.html | M3-63 | 1. Backend s atrapou Gemini (`fake_gemini.py` + `run-e2e.sh` postup, bez klíče), Chrome nebo Brave, emulace zařízení vypnutá.<br>2. Otevři stránku, otevři popup, zapni „Válka“, klikni na Analyzovat.<br>3. Přečti text pod nadpisem „Shrnutí“ a text nad tlačítkem Analyzovat. Zdroj textů: `extension/popup/popup.html` řádky 23 a 48. | Před odesláním se uživatel dozví, že text bloků odejde i do služby Google Gemini (bezplatná úroveň; Google ho smí použít ke zlepšování produktů). Požaduje to `docs/privacy.md` (sekce Re-audit) a `docs/summarize.md` (sekce Privacy). | Text u Shrnout říká jen „Na server ZenFeed se pošle jen text bloků, které na stránce zůstaly viditelné. Skrytý obsah ne.“; o Googlu a Gemini se nikde v popupu nepíše. Zjištěno čtením kódu, ne během v prohlížeči. **Opraveno v ZF-18 (17. 11. 2026):** text v `popup.html` řádek 48 nově jmenuje Google Gemini a použití textu ke zlepšování produktů; aktualizován `docs/privacy.md`. Čeká na ověření v prohlížeči (M3-63). **Ověřeno 29. 11. 2026 (Jan, `f131d56`, Google Chrome 158, `hider.html`):** text u Shrnout jmenuje službu Google Gemini a použití textu ke zlepšování produktů. | major | ověřená | ZF-15, ZF-29, ZF-30 (privacy audit v `audit-soukromi.md`, bod 4) |
| B-004 | 2026-11-17 | (doplní člověk) | (doplnit: výstup `git rev-parse --short HEAD`) | – (backend, bez stránky) | M3-62 | 1. V pythonu s nainstalovanými závislostmi backendu: `from app.services.gemini import GeminiClient`.<br>2. `print(repr(GeminiClient(api_key="TEST-VALUE", model="m", api_base="http://127.0.0.1", timeout_seconds=1)))`. | Klíč se nikdy neobjeví ve výpisu objektu, v logu ani v tracebacku (`backend/app/config.py` modul docstring; `audit-soukromi.md`). | Výpis obsahoval `api_key='TEST-VALUE'` (datová třída s výchozím `repr`). Nikde v kódu se klient nelogoval, riziko bylo latentní. **Opraveno v ZF-18** jednořádkovou změnou (`api_key: str = field(repr=False)` v `backend/app/services/gemini.py`) a testem `test_gemini_client_repr_hides_the_key` v `backend/tests/test_summarize.py`; test před opravou padal, po ní prošel (`pytest backend`: 89 passed). Čeká na ověření testerem. **29. 11. 2026 (ZF-21, Claude):** oprava je v `main` (`gemini.py` řádek 63), test prošel; stav změněn na „opravená“, ověření zůstává na testerovi (kroky výše). **Ověřeno 29. 11. 2026 (Jan, `f131d56`):** výpis podle kroků výše je `GeminiClient(model='m', api_base='http://127.0.0.1', timeout_seconds=1, transport=None)`, testovací hodnota klíče v něm není. | minor | ověřená | ZF-15, ZF-29, ZF-18 |

## Poznámky ke klasifikaci (ne chyby UI)

Sem patří případ, kdy klasifikátor zařadil blok, skryl nebo neskryl jinak, než říká anotace (`docs/testing/pilot/`). Je to poznámka pro ZF-06 nebo ZF-14, ne chyba rozšíření. ID je `N-001`, `N-002`, … podle pořadí zápisu. Do sloupce „Stránka a blok“ napiš URL bez osobních parametrů a ID bloku (např. `zf-12`), ne text bloku. Text z blokových stránek sem nekopíruj.

| ID | Datum | Tester | Build/commit | Stránka a blok | ID scénáře | Co udělal klasifikátor | Co říká anotace | Související issue |
|---|---|---|---|---|---|---|---|---|
| N-001 | 2026-11-13 | Libuše | (doplnit: výstup `git rev-parse --short HEAD`) | https://en.wikipedia.org/wiki/Portal:Current_events/2026_October_24 (R04) a https://en.wikipedia.org/wiki/Portal:Current_events/2026_October_9 (R09); bloky s násilím, ID bloků neuvedena | UI-18 | Při zapnutém jen „Násilí“ neskryl žádný blok (R04: 0 z 26, R09: 0 z 28; „Nic na stránce neodpovídá zvoleným tématům ani tónu.“) | Anotace R04: násilí 7 bloků; R09: násilí 3 bloky. **29. 11. 2026 (ZF-21, Claude):** na identifikačních úryvcích z `anotace-rozsireni.csv` s preferencí jen „Násilí“ skryje `lexicon-1` 0 z 10 bloků, `lexicon-2` 5 z 10 (R04-B004, B011, B012, B017 a R09-B012 zůstanou viditelné). Rozšíření posílá správný klíč `nasili` (`preferences.js`), příčina byla ve slovníku, ne v UI. Zbylé chyby jsou omezení slovníku (ZF-20); podle metodiky se na nich už neladí. | ZF-06 nebo ZF-14 |

## Tvar řádku (ukázka formátu, ne skutečná chyba)

Hranaté závorky jsou místa k vyplnění; nic z toho není zjištěné chování.

| Bug ID | Datum | Tester | Build/commit | URL stránky | ID scénáře | Kroky k reprodukci | Očekávaný výsledek | Skutečný výsledek | Závažnost | Status | Související issue |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B-[číslo] | [RRRR-MM-DD] | [křestní jméno člena týmu] | [hash] | [URL bez osobních parametrů] | UI-[číslo] | 1. [krok]<br>2. [krok]<br>3. [krok] | [z checklistu] | [co se stalo]; snímek: [název-souboru.png] | [blocker / major / minor] | [nová] | ZF-[číslo] |