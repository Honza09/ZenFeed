# List moderátora (ZF-33): jedno sezení, asi 40 minut

Návrh k odsouhlasení týmem. Plné znění je v [`ulohy.md`](ulohy.md), pravidla v [`README.md`](README.md).

**Zkratky:** **A** = se ZenFeed, **B** = čtení bez nástroje, **C** = shrnutí z ChatGPT. **T1–T3** = testovací stránky. **U01–U05** = kód účastníka.

| Účastník | T1 | T2 | T3 |
|---|---|---|---|
| U01 | A | B | C |
| U02 | B | C | A |
| U03 | C | A | B |
| U04 | A | C | B |
| U05 | C | B | A |

| Stránka | Adresa | Nechtěné téma |
|---|---|---|
| T1 Dobřichovice (cs) | <https://cs.wikipedia.org/w/index.php?oldid=26107018> | katastrofy |
| T2 Slavkov u Brna (cs) | <https://cs.wikipedia.org/w/index.php?oldid=26043322> | válka |
| T3 Ironbridge (en) | <https://en.wikipedia.org/w/index.php?oldid=1375666488> | katastrofy |

## Před příchodem
- [ ] Běží `bash tests/extension/run-demo.sh` a píše, že našel klíč ([`priprava-pocitace.md`](priprava-pocitace.md)).
- [ ] Testovací profil Chrome, ZenFeed připnutý, **všechny přepínače vypnuté**.
- [ ] Žádné otevřené anonymní okno. Oznámení vypnutá, hlasitost nastavená.
- [ ] Kopie obou tabulek záznamu mimo repozitář, stopky, [klíče odpovědí](klice-odpovedi.md).

## Sezení
1. Souhlas (`ulohy.md` část 1). Pokračuj jen po jasném „ano“.
2. Ukázka na `demo.html` před první úlohou A. Potom přepínače vypni.
3. Tři úlohy podle tabulky. Stopky od ukázání stránky po „mám přehled“, limit 10 minut. Pak otázky 1–5.
4. Dabing: na stránce z úlohy A znovu Analyzovat a Shrnout.
5. Tři závěrečné otázky. Poděkuj.

## Zapiš u každé úlohy
`ucastnik, poradi, varianta, stranka, jazyk, cas_s, dokonceno, tema, info1, info2, zaver, nechteny_obsah, poznamka`. Odpovědi 1 nebo 0, `nechteny_obsah` je ne / zminka / cetl. U nedokončené úlohy nech `cas_s` prázdný.

## Když se něco pokazí
| Problém | Co udělat |
|---|---|
| Popup hlásí, že server neběží | Zapiš do poznámky, úloha je **nedokončená**, neopakuje se. Před další úlohou spusť server znovu. |
| Shrnutí hlásí limit nebo výpadek | Účastník může dál číst stránku. Zapiš hlášku do poznámky. Když skončí sám, úloha je dokončená. |
| Popup se zavřel | Neraď. Účastník ho může otevřít znovu; čas běží. |
| Stránka se nenačte nebo se změnila | Úloha je nedokončená, zapiš proč. |
| ChatGPT chce přihlášení nebo odmítne text | Nepřihlašuj se. Zapiš, úloha je nedokončená. |
| Účastník chce skončit | Skonči bez ptaní proč. |

## Po sezení
Zavři anonymní okno, vypni přepínače, zkontroluj, že v záznamu není jméno ani citace ze stránky.
