# Finální testovací sada ZF-19 – fáze 1 (kandidáti, licence, rozdělení)

Stav: **24 z 24 stránek je navrženo a změřeno, 12 cs : 12 en, 6 typů × 4, 8 ladění / 16 finále.** Fáze 1 schválil tým 28. 11. 2026. Fáze 2 (soupis bloků, prázdné šablony A/B, postup hodnotitelů) je hotová jako **návrh**; štítky zatím nevyplnil nikdo.

Měřeno v vestavěném prohlížeči, jen čtení: první část 21. 11. 2026 (F01–F05, F09–F14, F17–F19, F23), doplněná 28. 11. 2026 (F06–F08, F15, F16, F20–F22, F24). Čas každé stránky je v `stranky.csv`. Cookie lišty se nepotvrzovaly, nikdo nebyl přihlášen, nic se nestahovalo hromadně, výzvy Cloudflare nebyly obcházeny.

## Rozhodnutí týmu (21. 11. 2026, zapracováno)

1. Wikipedie (cs i en) je **jeden zdroj** (max. 2 stránky: F01, F17).
2. HlídacíPes.org lze použít.
3. Zdroje s **nejasnými podmínkami lze pro účely ZF-19 použít; tým to schválil.** U každé takové stránky je verdikt „nejasné – schváleno týmem". Výslovný zákaz (viz „Zamítnuto") tím schválen není.
4. The Conversation (CC BY-ND) je přijatelná.
5. Sada musí být různorodá. Výsledek: 17 domén, Wikimedie tvoří 3 z 24 stránek (F01, F03, F17).

Rozhodnutí z 28. 11. 2026: Breitbart nepoužít; F20 nahradit hlubším kandidátem (nově Common Dreams, max. hloubka DOM 29 místo 16).

## Tabulka

| ID | Doména | Jazyk | Typ | Část | Verdikt licence | Datum měření |
|---|---|---|---|---|---|---|
| F01 | cs.wikipedia.org | cs | statický článek | ladění | povoleno | 2026-11-21 |
| F02 | hzscr.gov.cz | cs | statický článek | finální | nejasné – schváleno týmem 21. 11. 2026 | 2026-11-21 |
| F03 | en.wikinews.org | en | statický článek | ladění | povoleno | 2026-11-21 |
| F04 | theconversation.com | en | statický článek | ladění | povoleno s výhradou (ND) – schváleno týmem | 2026-11-21 |
| F05 | hlidacipes.org | cs | komentáře | ladění | nejasné (čtení a analýza nejsou řešeny) – schváleno týmem | 2026-11-21 |
| F06 | blesk.cz | cs | komentáře | finální | nejasné – schváleno týmem | 2026-11-28 |
| F07 | mondoweiss.net | en | komentáře | finální | povoleno s výhradou (čtení/analýza neřešeny) – schváleno týmem | 2026-11-28 |
| F08 | mondoweiss.net | en | komentáře | finální | povoleno s výhradou (čtení/analýza neřešeny) – schváleno týmem | 2026-11-28 |
| F09 | blesk.cz | cs | feed s opakovanými kartami | finální | nejasné – schváleno týmem | 2026-11-21 |
| F10 | hzscr.gov.cz | cs | feed s opakovanými kartami | finální | nejasné – schváleno týmem | 2026-11-21 |
| F11 | globalvoices.org | en | feed s opakovanými kartami | finální | povoleno s výhradou | 2026-11-21 |
| F12 | reliefweb.int | en | feed s opakovanými kartami | ladění | povoleno s výhradou (informační použití; TDM neřešeno) | 2026-11-21 |
| F13 | hlidacipes.org | cs | dynamické načítání | ladění | nejasné – schváleno týmem | 2026-11-21 |
| F14 | aktualne.cz | cs | dynamické načítání | finální | nejasné – schváleno týmem | 2026-11-21 |
| F15 | kyivindependent.com | en | dynamické načítání | finální | nejasné – schváleno týmem | 2026-11-28 |
| F16 | themoscowtimes.com | en | dynamické načítání | finální | nejasné – schváleno týmem | 2026-11-28 |
| F17 | cs.wikipedia.org | cs | hluboké vnoření | ladění | povoleno s výhradou (uživatelská jména do repozitáře nepatří) | 2026-11-21 |
| F18 | aktualne.cz | cs | hluboké vnoření | finální | nejasné – schváleno týmem | 2026-11-21 |
| F19 | news.un.org | en | hluboké vnoření | ladění | povoleno s výhradou (informační použití; TDM neřešeno) | 2026-11-21 |
| F20 | commondreams.org | en | hluboké vnoření | finální | povoleno s výhradou (NC, ND) | 2026-11-28 |
| F21 | forum24.cz | cs | reklamní kontejnery | finální | nejasné – schváleno týmem | 2026-11-28 |
| F22 | tn.nova.cz | cs | reklamní kontejnery | finální | nejasné – schváleno týmem | 2026-11-28 |
| F23 | hongkongfp.com | en | reklamní kontejnery | finální | nejasné – schváleno týmem | 2026-11-21 |
| F24 | hongkongfp.com | en | reklamní kontejnery | finální | nejasné – schváleno týmem | 2026-11-28 |

Úplné údaje (URL, permalink, čas, důkaz rozložení, odkaz na podmínky) jsou v `stranky.csv`. Počty „reklamních" a „komentářových" prvků jsou **heuristika podle názvů tříd a id**, ne ověřený počet; skutečný stav ověří soupis bloků ve fázi 2.

## Co je potřeba si pohlídat při fázi 2

- **F08 (náhrada):** původní F08 (kyivindependent.com) měla 28. 11. 2026 počítadlo komentářů 0. Tým 28. 11. schválil výměnu; novou F08 je další článek Mondoweiss (ICJ a Myanmar, 4 komentáře, doména má tím 2 stránky ve finální části). Kyiv Independent zůstává jednou stránkou (F15).
- **F06 (Blesk):** při soupisu bylo v diskusi vidět jen 5 komentářů (titulek 21. 11. uváděl 52); komentáře nemají stabilní ID, locator je časová značka.
- **F13–F16:** tlačítko „načíst další" jsem našel, ale neklikal; nehodnotitelné při změně.
- **Feedy a úvodní strany** (F09–F11, F12, F13–F16) nemají stabilní verzi → „nehodnotitelná při změně".
- **F21, F22, F16, F15:** podmínky jsem nenašel nebo jsou jen o soukromí; zařazeno jako „nejasné – schváleno týmem".
- **F05, F07, F08, F17:** diskuse; do repozitáře žádná uživatelská jména ani celé texty.

## Zamítnuto (výslovný zákaz v přečtených podmínkách nebo blokace)

| Zdroj | Důvod |
|---|---|
| aljazeera.com, dailymail.com | zakazují scraping, text/data mining, boty |
| theguardian.com, timesofisrael.com, euronews.com | jen osobní nekomerční použití; jiné použití zakázáno |
| fandom.com | zakazuje roboty, scraping, indexaci |
| breitbart.com | rozhodnutí týmu 28. 11. |
| lemmy.world, politics.stackexchange.com | Cloudflare ověření „nejste bot"; neobcházel jsem |
| nypost.com | prohlížeč jej odmítl otevřít |
| iDNES.cz, novinky.cz (články), parlamentnilisty.cz | články za souhlasovou zdí; nepotvrzoval jsem |

## Rezerva (změřeno, nepoužito)

Blesk článek o zatčení drogového bosse (ID 853212, reklamy), Novinky úvodní strana (reklamy), Global Voices článek o ekocidě (hloubka 16), Breitbart a Moscow Times články, VOA (vlastní texty public domain, agenturní ne), Juan Cole Informed Comment (komentáře nenalezeny, © všechna práva vyhrazena).

## Pravidla výběru a rozdělení (stanovena před jakýmikoli výsledky)

1. **Doména** = jméno hostitele; výjimka: Wikipedie (cs i en) je jedna doména.
2. Nejvýše 2 stránky na doménu.
3. **Rozdělení po celých doménách:** všechny stránky jedné domény jsou ve stejné části (ladění nebo finále). Žádná doména není v obou částech.
4. Domény pilotu a R-sady jsou jen do ladění; žádná z nich zde nebyla použita.
5. Cíl 8 ladění / 16 finále; 4 cs + 4 en v ladění, 8 cs + 8 en ve finále. Do ladění šly domény Wikipedie, HlídacíPes, ReliefWeb, UN News, The Conversation a Wikizprávy, protože pokrývají statický článek, komentáře, feed, dynamiku i vnoření (reklamní kontejnery jsou jen ve finále).
6. Finální část se vyhodnotí jednou; ladění se použije pro úpravy lexikonu.

**Proč celé domény:** weby mají vlastní šablonu (jak označují komentáře, jak vypadají reklamy, kolik je vnoření). Kdyby byla jedna stránka webu v ladění a druhá ve finále, ladění by mohlo „naučit" lexikon nebo segmentaci něco o šabloně webu a finální výsledek by byl nadhodnocený. Při rozdělení po doménách je finální část pro lexikon opravdu nová.

**Co to stojí:** ladění nemá typ „reklamní kontejnery" (jen ve finále) a nemá dvě stránky téže domény z různých typů; rozdělení nelze dělat stránku po stránce.

## Výběr podle tématu (omezení)

Výběr záměrně míří na stránky, kde lze čekat válku, úmrtí, katastrofy, násilí, politický konflikt a vyhrocený tón (pole `tema_vyberu` v CSV), a vedle nich neutrální nebo smíšené (klima, diskuse, krátké zprávy). Je to úsudek podle názvu a zaměření stránky před anotací; nikdo nic neanotoval a klasifikátor ani lexikon nebyly spuštěny. Může zvýšit podíl případů „s cílem", ale nepředjímá výsledky. Výběr zdrojů s názorovým obsahem (Mondoweiss, Common Dreams, Forum 24) navíc posouvá sadu k politicky vyhraněným textům.

## Další omezení

- Pilot a R-sada jsou z finále vyloučeny.
- Uživatelská jména komentujících ani celé texty stránek se neukládají.
- Stránky se mění; permalinky (oldid, ID článku) jsou uvedeny, kde existují.

## Soupis bloků (fáze 2, návrh ze 28. 11. 2026)

Soubory: `bloky.csv` (215 bloků po opravě z kroku 0 a vyřazení z 28. 11. 21:05, bez štítků), `sablona-anotace-A.csv` a `sablona-anotace-B.csv` (stejné řádky, prázdné `téma`, `tón_vyhrocený`, `jistota`, `poznámka`, bez sloupců S1–S4), `adresy.csv` (adresa k otevření bez sloupce `tema_vyberu`) a `postup-hodnotitelu.md`.

**Metoda.** Každou z 24 stránek jsem otevřel ve vestavěném prohlížeči (jen čtení) a seznam bloků jsem sestavil z DOM podle definice pilotu (`docs/testing/pilot/README.md`): `section` = tělo článku nebo sekce, `listing article` = karta nebo položka výpisu, `comment` = jeden komentář. Klasifikátor ani lexikon jsem na stránkách nespouštěl a bloky jsem neanotoval. Granularita: článek s nadpisy h2/h3 v těle se dělí po nadpisech (jako P06), článek bez nich je jeden blok; u Wikipedie se bere sekce po h2. Nebloky (navigace, reklamy, formuláře, cookie lišta, související články, autor) jsou vyloučeny.

**Locator** je stabilní selektor nebo ID (číslo článku v URL, `post-ID`, ID komentáře, `data-mw-section-id`, `oldid` v adrese). Tam, kde jde o CSS selektor, jsem počet shod ověřil v otevřené stránce; textové popisy (blok po nadpisu, F20, F06 komentáře) ověří hodnotitelé v kroku 0. **Úryvek** má nejvýše 73 znaků (průměr 47) a slouží jen k nalezení bloku; jména uživatelů z komentářů a jména soukromých osob z titulků jsem z úryvků vynechal.

**Omezení.**
- U výpisů a komentářů beru nejvýše prvních 20 položek stránky (F09, F12, F14, F15 = 20; F13 = 19, F16 = 19, F11 = 17 bez překladových karet jiných jazyků, F10 = 13 všech karet). Důvod: pracnost anotace; je to rozhodnutí k potvrzení.
- Dvojitě se vyskytující karty (F13 jedna, F16 tři) jsem vynechal, protože locator by nenašel právě jeden blok. U F15 je locator vázaný na desktopovou kopii seznamu (třída s hashem, může se změnit).
- Výpisy a úvodní strany (F09–F16) se mění; snímek je z 28. 11. 2026. Bloky, které zmizely, ošetřuje krok 0 v `postup-hodnotitelu.md`.
- Dynamické načítání (F13–F16) jsem neklikal; bloky jsou jen to, co bylo v DOM po načtení.
- Počty: F01 12, F02 1, F03 1, F04 4, F05 24, F06 9, F07 4, F08 9, F09 20, F10 9, F11 15, F12 20, F13 16, F14 14, F15 14, F16 19, F17 13, F18 1, F19 3, F20 1, F21 1, F22 1, F23 1, F24 3; celkem 127 `listing article`, 56 `section`, 32 `comment` (stav po opravě níže).

## Otevřená rozhodnutí

1. Přijímáme „nejasné – schváleno týmem" i tam, kde jsem podmínky vůbec nenašel (F16, F21, F15)?
2. Mondoweiss (F07) povoluje citace do 250 slov pro kritiku a analýzu a republikaci jen po dohodě; stačí to pro krátké úryvky v repozitáři?
3. Common Dreams (F20) je CC BY-NC-ND 3.0 – kolize s ND při ukládání úryvků?
4. Schvalujete pravidlo rozdělení po doménách (viz výše)?

## Rozhodnutí týmu k fázi 2 (28. 11. 2026 večer)

1. Limit 20 položek na stránku u výpisů a komentářů stačí.
2. Původní F08 se nahrazuje (nová F08 viz výše).
3. F06 (komentáře bez stabilního ID, jen 5 viditelných) je použitelná.
4. Výpisy F09–F16 se anotují ve stejný den.
5. Locator F15 vázaný na desktopovou kopii seznamu stačí pro jednorázové měření.


## Oprava seznamu bloků po kontrole (28. 11. 2026, 19:47)

Podkladem byla kontrola všech 24 stránek bez štítků (51 poznámek). Seznam se opravil takto, přesný výčet po blocích je v `zmeny-seznamu-bloku.csv` (63 řádků):

- **Vyřazeno (zmizelo nebo nebyl článek):** F06-B006–B010 (komentáře se obměnily), F12-B018–B020, F13-B017–B019, F14-B005/B007/B013/B014/B015, F15-B009–B014, F10-B010–B013 (odkazy na služby), F11-B004/B014 (propagační karty), F17-B004 a F17-B011 (celá diskusní vlákna, 20–29 tis. znaků; B010 zůstává, dřív byl vyřazen omylem).
- **Přidáno (nová čísla, stará se nepřečíslovávají, ID tedy mají mezery):** F05-B024 (chybějící komentář), F06-B011–B015 (aktuálních 5 komentářů), F12-B021–B023 (náhrada za vypadlé karty).
- **Zpřesněn locator:** F01-B001, F02-B001, F03-B001, F06-B001, F07-B001, F08-B005, F16-B001, F18-B001, F20-B001 (stále textový popis, ne CSS), F21-B001, F22-B001, F23-B001, F24-B003.
- **Opraven úryvek:** F11-B001, F14-B001–B004 a B008–B011 (titulky se změnily).

Neřešeno: F06 zůstává „posledních 5 komentářů“, takže se bude dál obměňovat. F09–F16 se anotují ve stejný den. Staré poznámky ke kroku 0 jsou nahrazeny touto opravou. Další úpravy seznamu už jen společnou dohodou obou hodnotitelů před anotací.

## Vyřazení dvou bloků před zámkem (28. 11. 2026, 21:05)

Po anotaci A i B zůstaly dva bloky bez štítků, protože zmizely z živých stránek: **F06-B015** (komentář z 17:14) a **F14-B008** (karta „Mapa: O migraci…“ na úvodní straně Aktuálně.cz). Tým je vyřadil bez náhrady. Řádky jsou odstraněny z `bloky.csv`, obou šablon a obou surových anotací, které mají nyní stejných **215 řádků** se shodnými `block_id`. Změna je zapsána v `zmeny-seznamu-bloku.csv` (63 řádků). Hodnotitele A a B tvoří LLM agenti; popis je v souborech `anotace-*-surova.provenance.md`.

## Výsledek: anotace, shoda, rozdělení a měření (28. 11. 2026)

- **Hodnotitelé A a B** byli LLM agenti (Claude Sonnet 5.5) v samostatných relacích, každý bez přístupu k anotaci druhého a k výstupu klasifikátoru. Popis a seznam čtených souborů je v `anotace-A-surova.provenance.md` a `anotace-B-surova.provenance.md`. Shoda A × B je tedy shodou dvou běhů modelu, ne dvou lidí.
- **Zámek:** `zamek.md` (otisky SHA-256 obou surových souborů, 215 bloků po vyřazení F06-B015 a F14-B008).
- **Shoda před řešením rozporů** (`shoda.json`): téma 93,0 % (κ 0,91), tón 96,7 % (κ 0,81), skrytí S1–S4 94,9–100 % (κ 0,81–1,00). Rozporů bylo 22 (15 v tématu, 7 v tónu), viz `rozpory-A-B.csv`. Dohodnuté hodnoty schválila Libuše po přečtení plných textů; pravidla z toho jsou v `docs/kategorie-mvp.md` §5a.
- **Rozdělení** (ZF-27, podle `stranky.csv`): `vyresena-ladeni.csv` (8 stránek, 93 bloků) a `vyresena-finalni.csv` (16 stránek, 122 bloků; cs 56, en 66 bloků, podle stránek 12 : 12).
- **Měření finální části, jednou** (`vysledek-finale.json`, lexicon-2): 41 ze 64 případů správně (**64,1 %**, 95 % interval 51,8–74,7 %), cíl 80 % se nesplnil. Případy s cílem 2/24, bez cíle 39/40; úplnost 15,1 %, přesnost 92,9 %, 1 falešné skrytí. Podle jazyka cs 71,9 %, en 56,2 %.
- **Omezení měření:** skript klasifikuje **identifikační úryvek** z CSV (nejvýš 72 znaků), ne celý blok na stránce (viz `backend/scripts/measure_lexicon.py` a `evaluate_metrics.py`). Číslo je proto základní hodnota pro tento vstup, ne výsledek rozšíření na živých stránkách. Úryvek je krátký a často jde o začátek komentáře nebo titulek, takže nízká úplnost je částečně dána vstupem. Měření celých bloků v rozšíření (end-to-end) zůstává otevřené.
- Finální část se po tomto měření neladí (metodika §f). Případné druhé měření musí být výslovně označené jako druhé.
- **Druhé měření, čisté Gemini** (9. 12. 2026): 43 ze 64 (**67,2 %**), cíl 80 % nesplněn.
- **Laděné hybridní měření Gemini+slovník** (9. 12. 2026, `vysledek-gemini.md`, `vysledek-finale-gemini.json`): 52 ze 64 (**81,2 %**), cíl 80 % splněn; přesnost 100 %, 0 falešných skrytí. Pravidla laděná i podle finále — není slepé první měření. První číslo 64,1 % zůstává. Výchozí klasifikátor v aplikaci je pořád slovník.

## Nesrovnalost v dokumentech

`CLAUDE.md` uváděl hodnotitele „Libuše, Claude"; upraveno 28. 11. 2026 podle skutečného průběhu (dva LLM agenti A a B, viz výše).
