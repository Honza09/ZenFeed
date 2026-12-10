# Výsledky ZF-20: měření metrik

Souhrn všech metrik ZF-20 s porovnáním s prahy. Co šlo změřit bez klíče ke Gemini, je změřené. U metrik, které klíč nebo novou závislost potřebují, je zdůvodněné „neměřeno“. Projekt se kvůli měření neměnil: použily se existující nástroje (`segment-pages.mjs`, `run-e2e.sh --check`, `run-e2e.sh` s `MEASURE`).

**Podmínky měření (1. 12. 2026):**
- Apple M4 Pro, macOS 27.0.1, Node 23.7.0.
- Google Chrome for Testing 159.0.8154.6 headless, izolovaný dočasný profil, `--use-mock-keychain` a `--password-store=basic`.
- Backend lokálně, commit `38765a8` (`lexicon-2` včetně oprav ze ZF-35), falešné Gemini (`fake_gemini.py`), bez klíče.
- Stránky: všech 24 adres z [`finalni-sada/adresy.csv`](finalni-sada/adresy.csv) (ladicí i finální část). Pořadí F01–F24 odpovídá souboru.

## Přehled

| Metrika | Práh | Výsledek | Verdikt |
|---|---|---|---|
| Respektování preferencí, skrytí (definice B) | ≥ 80 % (závazný) | 64,1 % (41/64, finální část, slovník) | **nesplněno**; doplňkově laděný hybrid 81,2 % — viz [`finalni-sada/vysledek-gemini.md`](finalni-sada/vysledek-gemini.md) |
| Precision / recall / F1, neoprávněná a chybějící skrytí | precision ≥ 90 % (pracovní) | viz [`finalni-sada/README.md`](finalni-sada/README.md) a [`zaverecne-vyhodnoceni.md`](zaverecne-vyhodnoceni.md) | převzato ze ZF-19, znovu neměřeno (§f) |
| Respektování preferencí ve shrnutí | ≥ 80 % | – | **neměřeno** (viz níže) |
| Dělení na bloky napříč doménami | bez číselného prahu | 23 z 24 stránek rozdělených, 1 stránka nedostupná (403) | zjednodušeně splněno |
| Vratnost | 100 % (závazný) | 24 z 24 stránek bez stop rozšíření | **splněno** |
| Compression ratio shrnutí | bez prahu | – | **neměřeno** (chybí klíč) |
| Semantic similarity shrnutí | bez prahu | – | **neměřeno** (nová závislost) |
| Latence skrytí | 3 s první výsledek, 10 s pro 20 bloků (pracovní) | medián 41 ms, p95 98 ms (n = 69) | **splněno** lokálně |
| Latence shrnutí | bez prahu | jen režie bez modelu: medián 12 ms, p95 13 ms | **neměřeno** se skutečným modelem |
| Latence začátku audia | bez prahu | headless: medián 1 ms | **neměřeno** se skutečným zvukem |

Závazné prahy proposalu jsou jen tři (metodika, úvod): respektování preferencí, pokles času k přehledu (ZF-33) a vratnost. Cíle 3 s, 10 s a precision ≥ 90 % jsou pracovní předpoklady plánu, v proposalu nejsou.

## 1. Respektování preferencí a precision / recall

Převzato z finálního měření ZF-19 (`lexicon-2`, 16 stránek, 122 bloků, 64 případů), viz [`finalni-sada/vysledek-finale.json`](finalni-sada/vysledek-finale.json). Finální část se podle metodiky §f měří jednou, proto se znovu neměřila.

- Výsledek 64,1 % platí pro `lexicon-2` **před** opravami ze ZF-35 (PR #101: `flooding`, úmrtí ve válečné zóně). Opravy vycházejí z hraničních případů v `hider.html`, ne z finální sady. Současný kód by mohl dát jiné číslo, ale to by už bylo ladění, ne finální měření.
- Měřilo se na identifikačních úryvcích z CSV, ne na celých blocích na stránce. Párování bloků rozšíření s anotovanými bloky zapojené není (viz [`metriky-zf-20.md`](metriky-zf-20.md), Omezení).

**Respektování preferencí ve shrnutí: neměřeno.** Podle metodiky §b.5 jde o ruční hodnocení skutečných shrnutí. Bez klíče shrnutí nevznikají a falešné Gemini vrací první větu textu. Strojově se aspoň ověřuje, že do požadavku na shrnutí nejde text skrytých bloků (sekce 3).

## 2. Dělení na bloky napříč doménami

Nástroj: `CHROME_PATH=… node tests/extension/segment-pages.mjs <24 adres>`.

Metodika (§c) definuje správně oddělený blok vůči anotovaným blokům. Takové párování by vyžadovalo ruční práci nebo nový nástroj, proto je měření **zjednodušené**: stránka prošla, když segmentace doběhla bez chyby, našla aspoň jeden blok a aspoň tolik bloků, kolik jich je na stránce anotovaných.

| Stránka | Doména | Nalezené bloky | Anotované bloky | Obalové bloky* | Výsledek |
|---|---|---:|---:|---:|---|
| F01 | cs.wikipedia.org | 400 (limit) | 12 | 11 | ano |
| F02 | hzscr.gov.cz | 3 | 1 | 2 | ano |
| F03 | en.wikinews.org | 10 | 1 | 3 | ano |
| F04 | theconversation.com | 11 | 4 | 0 | ano |
| F05 | hlidacipes.org | 24 | 24 | 1 | ano |
| F06 | blesk.cz | 20 | 9 | 4 | ano |
| F07 | mondoweiss.net | 26 | 4 | 2 | ano |
| F08 | mondoweiss.net | 27 | 9 | 2 | ano |
| F09 | blesk.cz | 49 | 20 | 0 | ano |
| F10 | hzscr.gov.cz | 15 | 9 | 2 | ano |
| F11 | globalvoices.org | 37 | 15 | 1 | ano |
| F12 | reliefweb.int | 0 | 20 | 0 | **nedostupná** (403 Forbidden pro headless prohlížeč) |
| F13 | hlidacipes.org | 36 | 16 | 1 | ano |
| F14 | aktualne.cz | 60 | 14 | 1 | ano |
| F15 | kyivindependent.com | 43 | 14 | 1 | ano |
| F16 | themoscowtimes.com | 29 | 19 | 0 | ano |
| F17 | cs.wikipedia.org | 62 | 13 | 14 | ano |
| F18 | zpravy.aktualne.cz | 19 | 1 | 7 | ano |
| F19 | news.un.org | 11 | 3 | 1 | ano |
| F20 | commondreams.org | 37 | 1 | 7 | ano |
| F21 | forum24.cz | 36 | 1 | 0 | ano |
| F22 | tn.nova.cz | 42 | 1 | 3 | ano |
| F23 | hongkongfp.com | 22 | 1 | 3 | ano |
| F24 | hongkongfp.com | 26 | 3 | 3 | ano |

\* Obalový blok obsahuje jiné bloky. Počet je z kontrolního běhu `--check` (stránka se načítá znovu, takže se může mírně lišit). Obalové bloky se při skrývání nechávají viditelné.

**Výsledek:** 23 z 23 dostupných stránek (17 domén, česky i anglicky) je rozdělených. F12 vrací headless prohlížeči `403 Forbidden`, takže ji segmentace neviděla. Nejde o chybu segmentace a F12 patří do ladicí části.

**Co tím ověřené není:** jestli jsou hranice bloků správné (blok bez cizího obsahu a bez rozdělení). Nalezených bloků je skoro všude víc než anotovaných, protože anotace pokrývají jen obsah k hodnocení, ne navigaci, patičky a doporučené články. ZF-07 ukázal, že hlavní riziko jsou obalové prvky a bloky navíc. Tady se to potvrzuje u F01 (Wikipedie dosáhla limitu 400 bloků).

## 3. Vratnost a další kontroly

Nástroj: `BROWSER_PATH=… bash tests/extension/run-e2e.sh <24 adres>` (režim `--check`, všechny preference zapnuté).

**Vratnost: 24 z 24 stránek splněno.** Po „Zobrazit vše“ nezůstala na žádné stránce stopa rozšíření (atribut ani styl), žádný původní prvek nezmizel a žádný blok nezměnil zobrazení. Na 23 stránkách bylo HTML stránky shodné s výchozím. Na F05 (hlidacipes.org) se HTML lišilo, protože stránka sama mezi měřeními donačetla obsah. Stopy rozšíření ani chybějící prvky tam nebyly. Na F02, F10, F11, F12 a F17 se nic neskrylo, vratnost tam tedy prošla triviálně.

Celkově `--check` hlásí 18 PASS a 6 FAIL. Žádné selhání se netýká vratnosti:

| Stránka | Nesplněná kontrola | Vysvětlení |
|---|---|---|
| F05, F07, F08, F13, F20 | registr bloků: `text mismatch` u 1–2 bloků | Text bloku se mezi vyhledáním a výsledkem změnil. Jde o dynamické stránky (počítadla, rotující prvky). Rozšíření takový výsledek správně neaplikuje. |
| F14 (aktualne.cz) | do požadavku na shrnutí šel text 2 skrytých prvků | Příčina neověřená. Možné vysvětlení je, že titulní stránka opakuje stejný titulek ve skrytém i viditelném bloku. **Kandidát do evidence chyb**, je potřeba ověřit ručně. |

Backend log neobsahoval text stránek ani klíč (PASS).

## 4. Latence

Nástroj: `MEASURE=3 BROWSER_PATH=… bash tests/extension/run-e2e.sh <24 adres>`, 3 běhy na stránku, medián a p95 nearest-rank (metodika §g). Surová data bez textů stránek: [`finalni-sada/latence-zf-20.json`](finalni-sada/latence-zf-20.json).

| Stránka | Bloky | Skryto | Skrytí ms (medián / p95) |
|---|---:|---:|---:|
| F01 cs.wikipedia.org | 400 | 28 | 287 / 312 |
| F02 hzscr.gov.cz | 3 | 0 | 17 / 26 |
| F03 en.wikinews.org | 10 | 1 | 23 / 35 |
| F04 theconversation.com | 11 | 2 | 35 / 46 |
| F05 hlidacipes.org | 21 | 10 | 41 / 42 |
| F06 blesk.cz | 20 | 1 | 41 / 46 |
| F07 mondoweiss.net | 26 | 6 | 58 / 63 |
| F08 mondoweiss.net | 27 | 7 | 63 / 64 |
| F09 blesk.cz | 49 | 8 | 47 / 53 |
| F10 hzscr.gov.cz | 15 | 0 | 26 / 36 |
| F11 globalvoices.org | 37 | 0 | 40 / 46 |
| F12 reliefweb.int | 0 | 0 | nedostupná, neanalyzováno |
| F13 hlidacipes.org | 34 | 4 | 41 / 48 |
| F14 aktualne.cz | 55 | 6 | 63 / 68 |
| F15 kyivindependent.com | 43 | 17 | 45 / 53 |
| F16 themoscowtimes.com | 24 | 3 | 30 / 37 |
| F17 cs.wikipedia.org | 62 | 0 | 97 / 98 |
| F18 zpravy.aktualne.cz | 20 | 3 | 40 / 42 |
| F19 news.un.org | 11 | 5 | 37 / 43 |
| F20 commondreams.org | 26 | 4 | 54 / 58 |
| F21 forum24.cz | 5 | 3 | 31 / 37 |
| F22 tn.nova.cz | 42 | 2 | 42 / 47 |
| F23 hongkongfp.com | 22 | 2 | 41 / 41 |
| F24 hongkongfp.com | 26 | 1 | 41 / 41 |

Počty bloků jsou z prvního měřicího běhu. U dynamických stránek se liší od segmentačního běhu (např. F21: 5 bloků oproti 36), protože stránka se načetla jinak.

**Všechny stránky dohromady (23 stránek, 69 běhů):**

| Metrika | Medián | p95 | Co to znamená |
|---|---:|---:|---|
| Čas do skrytí | 41 ms | 98 ms | skutečná hodnota pro lokální backend: segmentace → `/v1/analyze` → skrytí |
| Čas do shrnutí | 12 ms | 13 ms | **jen režie rozšíření a backendu**, falešné Gemini odpovídá hned. Dolní mez, ne latence shrnutí. |
| Čas do začátku audia | 1 ms | 2 ms | headless prohlížeč hlásí `start` hned, o skutečném hlase nic neříká |

**Porovnání s pracovními cíli:** „3 s do prvního výsledku“ a „10 s pro 20 bloků“ jsou lokálně splněné s velkou rezervou. Nejpomalejší stránka (F01, 400 bloků) skryla obsah za 0,3 s a stránky kolem 20 bloků za zhruba 40 ms. Se vzdáleným backendem nebo se zapnutou klasifikací přes Gemini (PR #96, ve výchozím stavu vypnutá) by přibyla síť a model.

## 5. Shrnutí: compression ratio a semantic similarity

- **Compression ratio: neměřeno.** Nástroj ho počítá (medián 0,030 v tomto běhu), ale s falešným Gemini je „shrnutí“ první věta textu, takže číslo popisuje falešný server, ne ZenFeed. Skutečná hodnota vznikne stejným příkazem se skutečným klíčem (postup v [`mereni-latence.md`](mereni-latence.md)).
- **Semantic similarity: neměřeno.** Potřebuje model vět (embeddingy), tedy novou závislost nebo externí službu. To je podle pravidel architektury týmové rozhodnutí a tým se rozhodl projekt už neměnit. Náhradou je ruční hodnocení věrnosti v [`zf-31-vernost.md`](zf-31-vernost.md).

## Omezení

- Měřilo se v headless prohlížeči na vývojovém počítači, bez klíče a s lokálním backendem.
- Dynamické stránky se mezi běhy mění (počty bloků, `text mismatch`). Pro závěr o kvalitě klasifikace slouží jen finální měření ZF-19.
- Dělení na bloky je ověřené jen zjednodušeně (sekce 2), ne podle definice správně odděleného bloku z §c.
- Pokles času k přehledu (závazný práh) je součástí ZF-33, ne ZF-20. Naměřeno později: **37,7 %** na 4 účastnících — viz [`test-uzivatelu/zaverecny-report.md`](test-uzivatelu/zaverecny-report.md).
