# Původ souboru `anotace-B-surova.csv`

**Tuto anotaci vytvořil LLM agent v roli hodnotitele B. Nejde o anotaci člověka.** Případnou shodu s hodnotitelem A nelze vydávat za shodu dvou lidských hodnotitelů.

## Kdo, kdy, jak

- Model: Claude Sonnet 5.5 (`claude-sonnet-5-5`), Anthropic.
- Datum a čas: 28. 11. 2026, přibližně 20:29 až 20:40 (Europe/Prague). Živé výpisy a úvodní strany F09–F16 byly anotovány v jedné relaci téhož dne.
- Relace: samostatná, spuštěná zadáním pro hodnotitele B. Agent v ní neviděl štítky ani poznámky hodnotitele A a nepokračoval v kontextu relace, která je vytvořila nebo viděla.
- Stránky se otevíraly ve vestavěném prohlížeči aplikace Claude na počítači zadavatele. Texty se četly z DOM skriptem (bez snímků obrazovky, obrázky a videa se neposuzovaly). Cookie lišty se nepotvrzovaly, nikam se nepřihlašovalo.
- Kontext prostředí: relace patří do projektu „ZenFeed“. Systém do ní vložil seznam souborů paměti (jen jednořádkové popisy), krátký profil zadavatele a názvy dvou dokumentů projektu. Obsah paměti projektu, dokumentů ani dřívějších chatů agent neotevřel.

## Co agent četl

- `sablona-anotace-B.csv`, `bloky.csv`, `adresy.csv`, `zmeny-seznamu-bloku.csv`, `postup-hodnotitelu.md`
- `docs/kategorie-mvp.md` (obsahuje i příklady a štítky z pilotu, ne z finální sady)
- `.git/HEAD` (jen kontrola větve: `issue-ZF-19`)
- názvy souborů ve složce `docs/testing/finalni-sada/` (výpis složky, bez otevření dalších souborů)
- obsah stránek z `adresy.csv`; u F06 navíc diskusi `https://www.blesk.cz/diskuse/1381346/1` (dohledání chybějícího komentáře)

## Co agent neotevřel

`sablona-anotace-A.csv`, `sablona-anotace-A.xlsx`, žádný soubor `anotace-A*`, `stranky.csv`, `README.md` složky, výstup klasifikátoru ani lexikonu, rozšíření ZenFeed, kód backendu, nastavení S1–S4 ani rozdělení na ladění a finále. Klasifikátor ani rozšíření se nespouštěly.

## Omezení metody

- **Dlouhé bloky nebyly vždy přečteny celé.** U F01-B002 až F01-B012 četl agent jen začátky odstavců (asi 140 znaků) a nejvýš zhruba 2300 znaků na sekci, takže u delších sekcí neviděl konec. U úvodu F17-B001 a u F17-B015 byla vynechána prostřední část textu.
- U výpisů (F09–F16) se posuzoval jen text karty, články se neotevíraly. Některé karty obsahují jen titulek.
- U F06 se za dobu od snímku objevil v boxu na stránce článku novější komentář (19:54), který v seznamu bloků není. Seznam se neměnil.
- Neposouzené bloky: F06-B015 a F14-B008 (důvod je ve sloupci `poznámka`).
- Velký podíl `H` ukazuje na hraniční rozhodnutí, hlavně mezi `jiné` a `politické konflikty` a u tónu bulvárních titulků.
- `postup-hodnotitelu.md` uvádí jako hodnotitele dvě osoby. Použití LLM jako hodnotitele B je odchylka od tohoto postupu a je potřeba ji uvést v práci.
