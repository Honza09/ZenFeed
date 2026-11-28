# Původ souboru `anotace-A-surova.csv`

**Anotaci vytvořil LLM agent v roli hodnotitele A. Není to anotace člověka.**

- Model: Claude Sonnet 5.5 (`claude-sonnet-5-5`), Anthropic.
- Datum a čas: 28. 11. 2026, přibližně 20:12–20:19 (Europe/Prague).
- Zadání: prompt „LLM annotator in the role of rater A (ZF-19 final test set)“, vložený uživatelem.
- Větev repozitáře: `issue-ZF-19`. Nic nebylo commitnuto ani pushnuto.
- SHA-256 CSV: `0c019103ee1b4abf1225c4fc13e2241d17325f46b62445fe6f7874fd51e9f4c7`

## Odchylka od zmrazeného protokolu

`postup-hodnotitelu.md` uvádí, že podle `docs/testing/metodika-hodnoceni.md` §d (zmrazeno 7. 11. 2026; tento soubor agent neotevřel) jsou hodnotitelé Libuše a Jakub, každý zvlášť naslepo. Zde roli hodnotitele A vyplnil LLM agent. Shoda A × B proto **není shodou dvou lidí**; tuto změnu je potřeba zapsat do metodiky a uvést v diplomové práci. `docs/kategorie-mvp.md` navíc obsahuje starší formulaci o dvojici hodnotitelů (Libuše a Claude).

## Co agent četl

Povolené soubory: `sablona-anotace-A.csv`, `bloky.csv`, `adresy.csv`, `zmeny-seznamu-bloku.csv`, `postup-hodnotitelu.md`, `docs/kategorie-mvp.md`. Dále jen `.git/HEAD` (kontrola větve) a výpisy názvů souborů ve složce anotací a v `.git`.

`docs/kategorie-mvp.md` je anotační příručka, ale obsahuje i příklady a počty štítků z **pilotní** a rozšiřující sady (ne z finální sady).

## Co agent neotevřel

`sablona-anotace-B.csv`, žádné `anotace-B*`, `stranky.csv`, `README.md` složky, `sablona-anotace-A.xlsx`. Neviděl štítky ani poznámky druhého hodnotitele, výstup klasifikátoru nebo lexikonu, kód rozšíření ani backendu, nastavení S1–S4 ani rozdělení ladění/finále. Klasifikátor ani rozšíření ZenFeed nespouštěl. Neotevřel ani dokumenty připojeného projektu na claude.ai a paměťové soubory o projektu; v kontextu měl jen jejich názvy, jednořádkové popisy a stručný profil uživatelky.

## Postup

- Stránky z `adresy.csv` otevřeny ve vestavěném prohlížeči desktopové aplikace Claude, bez přihlášení a bez potvrzování cookie lišt.
- Text bloků se četl z DOM pomocí JavaScriptu (`innerText`), ne vizuálně. Obrázky a videa se neposuzovaly. Delší bloky se četly po částech.
- U karet ve výpisech a na úvodních stránkách (F09–F16) se hodnotil jen text karty; odkazované články se neotvíraly.
- F06 anotováno jako první, F09–F16 v jednom sezení 28. 11. 2026.
- Živé stránky mohly mít jiný obsah než v době snímku uvedeného v `adresy.csv`.
- Štítky jsou jeden průchod jednoho modelu; opakované spuštění nemusí dát stejný výsledek.

## Neanotované bloky a nesrovnalosti

- `F06-B015`: komentář (17:14) už na stránce nebyl.
- `F14-B008`: karta už na úvodní stránce nebyla.
- `F17-B010` / `F17-B011`: šablona A obsahuje B010, `bloky.csv` obsahuje B011. Výstup se řídí šablonou, takže se jedno `block_id` s `bloky.csv` neshoduje (počet řádků 217 se shoduje).
