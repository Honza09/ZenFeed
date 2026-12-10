# Záznam testování a závěrečné vyhodnocení (ZF-35)

> **Stav:** aktualizováno 10. 12. 2026 (po ZF-33/34 a hybridním měření). Původní smoke ZF-35: 30. 11. 2026, build `ba26ee1`.  
> Závazné prahy jsou jen tři z proposalu §5 / `docs/mvp.md` §7. Ostatní čísla jsou doplňková.

## 1. Verdikt proti prahům

| Ukazatel | Práh | Naměřeno | Verdikt | Zdroj |
|---|---|---|---|---|
| Respektování preferencí (definice B, případ = stránka × nastavení) | ≥ 80 % | **64,1 %** (41/64; 95% Wilson 51,8–74,7 %) — první oficiální běh, slovník | **nesplněno** | [`finalni-sada/README.md`](finalni-sada/README.md), [`finalni-sada/vysledek-finale.json`](finalni-sada/vysledek-finale.json) |
| Pokles mediánu času k přehledu | ≥ 20 % (bez horších odpovědí) | **37,7 %** (A 284 s, B 456 s; odpovědi A 15/16, B 13/16; 4 účastníci) | **splněno**, malý vzorek | [`test-uzivatelu/zaverecny-report.md`](test-uzivatelu/zaverecny-report.md) |
| Vratnost skrytí | 100 % testovaných případů | e2e regrese ZF-21: vratnost na testovaných stránkách prošla | **splněno** | [`regrese-m3.md`](regrese-m3.md) (29. 11. 2026); poznámka níže |

### Doplňková čísla k prahu 80 % (ne práh proposalu)

Z téhož finálního běhu (`lexicon-2`, 16 stránek, 122 bloků, jednou, bez dalšího ladění):

- případy **s cílem** skrýt: 2/24 správně (**8,3 %**)
- případy **bez cíle**: 39/40 (**97,5 %**)
- precision 92,9 %, recall 15,1 %, 1 neoprávněné skrytí, 73 chybějících skrytí (z toho 6 jako `review`)
- čeština 71,9 %, angličtina 56,2 %
- omezení: skript klasifikuje **úryvek z CSV**, ne celý blok na živé stránce

### Doplňkové měření klasifikace (9. 12. 2026) — není oficiální práh

Na stejných úryvcích: čisté Gemini **67,2 %**; laděný hybrid slovník + Gemini **81,2 %** (52/64, 0 falešných skrytí). Pravidla hybridu se ladila i podle chyb na finální sadě → **není slepé první měření** (§f). Výchozí provider zůstává slovník. Podrobnosti: [`finalni-sada/vysledek-gemini.md`](finalni-sada/vysledek-gemini.md).

### Poznámka k vratnosti

Běh 29. 11. 2026: 18 z 19 stránek PASS; jediný FAIL byl Chrome Web Store v Chrome for Testing (stránka souhlasu Google, ne chyba obnovení DOM). Kontrola vratnosti (žádné stopy ZenFeedu po „Zobrazit vše“) na ostatních stránkách prošla. Ruční smoke 30. 11. 2026 na `hider.html` obnovení boxů / „Zobrazit vše“ používal bez ztráty textu stránky.

---

## 2. Ruční smoke (30. 11. 2026)

| Položka | Hodnota |
|---|---|
| Tester | Daniel |
| Build | `ba26ee1` (+ úpravy `hider.html` / `hider-csp.html` na větvi) |
| Prohlížeč | Google Chrome (desktop), rozšíření Load unpacked |
| Backend | `uvicorn … --reload --env-file .env` (skutečný Gemini klíč) |
| Stránka | `http://127.0.0.1:8765/hider.html` |

### Co prošlo

1. **Analyzovat** se všemi přepínači: skrytí funguje, nejisté bloky zůstávají (`review`), neutrální a recept na palačinky zůstávají.
2. **Shrnout** (čeština): skutečný model `gemini/gemini-3.5-flash-lite`; shrnutí popisovalo viditelný obsah (zahradničení, palačinky), ne skrytou válku; štítky „Použité nastavení“ / „Vynechaná témata“ / privacy text o Google Gemini.
3. **Hlas:** štítek „Syntetický hlas · shrnutí napsal stroj“, přehrávání hlasem Zuzana, Pauza / Ukončit čtení.
4. Bez klíče v procesu (uvicorn bez `--env-file`) správně hlásí `summary_unavailable` — po načtení `.env` shrnutí jede.

### Hraniční EDGE bloky (po opravě nadpisů bez cue words)

Opakovaný běh 30. 11. 2026:

| ID | Výsledek UI | Verdikt vůči `kategorie-mvp.md` |
|---|---|---|
| EDGE-1 price/trade war | vidět | OK (`jiné`) |
| EDGE-2 conflict + war zone | vidět při smoke; **opraveno** v `classify.py` tentýž den → má `hide`/`válka` | OK po opravě (pytest) |
| EDGE-3 nehoda | skryto úmrtí | OK |
| EDGE-4 sankce | skryto politické konflikty | OK |
| EDGE-5 summit | vidět | OK |
| EDGE-6 catastrophic flooding | vidět při smoke; **opraveno** (`flooding`) → má `hide`/`katastrofy` | OK po opravě (pytest) |
| EDGE-7 střelba | skryto násilí | OK |
| EDGE-8 toxic komentář | skryto tón | OK |
| EDGE-9 spor o Krym | vidět | OK |
| EDGE-10 bakery + years of war | vidět | OK (zmínka) |

Opravy slovníku (EDGE-2, EDGE-6) a checklist: [`do-opravy-pred-odevzdanim.md`](do-opravy-pred-odevzdanim.md).  
**Nezapisováno jako UI bug** v `evidence-chyb.md` (pravidlo 6: chyba klasifikace ≠ chyba UI). Finální sadu ZF-19 kvůli tomu znovu neměříme.

---

## 3. Automatické kontroly (stav v repu)

| Kontrola | Stav | Poznámka |
|---|---|---|
| e2e + vratnost | zaznamenáno 29. 11. 2026 | [`regrese-m3.md`](regrese-m3.md), ZF-21 |
| Evidence chyb B-001…B-004 | B-001 zamítnutá; B-002…B-004 ověřené | [`evidence-chyb.md`](evidence-chyb.md) |
| `ruff check backend` | OK (30. 11. 2026) | |
| `pytest backend` | **206 passed** (30. 11. 2026) | 1 deprecation warning starlette/httpx |
| `node --test tests/extension/*.test.mjs` | **107 passed** (30. 11. 2026) | |
| `check_extension.py` (manifest) | OK (30. 11. 2026) | |

---

## 4. Co se potvrdilo

- Pipeline **preference → skrytí → shrnutí → syntetický hlas** funguje end-to-end (automaticky i ručně).
- **Vratnost** skrytí drží pevné pravidlo návrhu (text stránky se nemění, obnovení bez stop ZenFeedu).
- Nic se neposílá bez kliknutí; skrytý text nejde do shrnutí; popup varuje před Google Gemini.
- Slovník na „čistých“ případech bez cíle skoro neškodí (97,5 % případů bez cíle OK); precision skrytí je vysoká.
- Hraniční témata (sankce, nehoda, násilí, toxický tón) na fixture po opravě nadpisů sedí.

## 5. Co se nepotvrdilo / limity

- **Práh 80 %** respektování preferencí na finální sadě **nesplněn** oficiálně (64,1 %; u případů s cílem jen 8,3 %). Hlavní problém je nízký recall slovníku. Laděný hybrid dosáhl 81,2 %, ale to není slepé první měření.
- **Práh 20 %** času k přehledu **splněn** (37,7 %), ale jen na 4 lidech a s nevyváženým pořadím variant ([`test-uzivatelu/zaverecny-report.md`](test-uzivatelu/zaverecny-report.md)).
- Výchozí klasifikátor je **slovník**; hybrid s modelem je volitelný a ve výchozím stavu vypnutý.
- Anotace A×B finální sady = shoda dvou LLM běhů, ne dvou lidí (`finalni-sada/README.md`).
- Evaluace dabingu (ZF-34) proběhla jen s obecným hlasem: čeština 4 lidé, angličtina 1 člověk, srovnání s běžným hlasem neměřeno. Výběr hlasu historické postavy (ZF-26) neproběhl.
- Ruční výběr hlasu (Zuzana / Daniel) v UI není — bere se systémový hlas podle jazyka.

## 6. Doporučení k dabingu

1. **Pro odevzdání MVP:** nechat **obecný systémový hlas** prohlížeče se štítkem „syntetický hlas“. To stačí k demu přehrání shrnutí.
2. **Hlas pojmenované postavy** (Švejk / Sherlock) **nedoporučovat zapínat**, dokud není uzavřené ZF-26 (ochranné známky). Srovnání „běžný vs. postava“ = **neměřeno**.
3. Výsledek ZF-34 (čeština, 4 lidé): všichni hlas sami spustili a zastavili, srozumitelnost medián 4,5 z 5, označení zmínili všichni, znovu by ho použil 1 ze 4. Angličtina jen 1 člověk (s nápovědou, 3 z 5). Viz [`test-uzivatelu/zaverecny-report.md`](test-uzivatelu/zaverecny-report.md).

## 7. Shrnutí pro odevzdání

ZenFeed jako prototyp **funguje** (skrývání, shrnutí, hlas, vratnost). Závazný práh **vratnosti je splněn**. Závazný práh **respektování preferencí není splněn** (oficiálně 64,1 %; experimentální hybrid 81,2 %). Závazný práh **času k přehledu je splněn** (37,7 % na 4 lidech, výsledek je nejistý). Dabing nechat jako obecný systémový hlas; hlas postavy odložit.
