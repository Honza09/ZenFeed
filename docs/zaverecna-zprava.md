# ZenFeed – závěrečná zpráva

Semestrální projekt, Umělá inteligence, MENDELU PEF · Tým: Jan Kostrhun, Daniel Holub, Jakub Procházka (xproch40), Libuše Babičková

## 1. Shrnutí

Vytvořili jsme funkční prototyp rozšíření pro Chrome s lokálním backendem, který pokrývá celý scénář od nastavení preferencí po poslech shrnutí.

ZenFeed na otevřené stránce skryje bloky o tématech, která čtenář nechce číst. Ze zbylého obsahu vytvoří shrnutí a přečte ho syntetickým hlasem. Text stránky nikdy nemění.

| Co prototyp umí | Čím je to doloženo |
| --- | --- |
| Skryje bloky podle zvolených témat a tónu, vše lze vrátit | automatické testy a regrese v prohlížeči včetně kontroly obnovení (24 z 24 stránek testovací sady bez stop rozšíření) |
| Shrne jen viditelný obsah v češtině nebo angličtině | regrese s náhradou služby Gemini: skrytý text se do požadavku nedostal; ruční průchod se skutečným modelem Gemini (30. 11. 2026) prošel |
| Přečte shrnutí syntetickým hlasem a označí ho | přehrávač v rozšíření, lokální hlasy systému |
| Skrývá rychle | medián 41 ms na 23 stránkách (lokální měření) |

## 2. Proč: problém, uživatelé a cíle

Cílíme na dospělé uživatele Chromu, kteří čtou web česky nebo anglicky a chtějí rychlý přehled bez obsahu, který číst nechtějí. Stránky jim takovou kontrolu nedávají a běžné AI shrnutí jejich preference nezohledňuje.

### Co jsme o problému zjistili

- Rešerše osmi veřejných diskuzí na Redditu: lidé hledají shrnutí přímo v prohlížeči a větší kontrolu nad obsahem. Část naopak vnucenou AI odmítá.
- [Reuters Institute, Digital News Report 2026](https://reutersinstitute.politics.ox.ac.uk/digital-news-report/2026/dnr-executive-summary): zprávám se někdy či často vyhýbá 42 % respondentů na 48 trzích.
- Alternativy existují (Sider, Summate, AI Summary Helper, Boring Report), samotné shrnutí tedy není odlišení.

### Vlastní dotazník (13.–15. 11. 2026, 10 odpovědí)

Vzorek je malý a nereprezentativní, zjištění jsou jen hypotézy.

- Přehlcení množstvím informací uvedlo 7 lidí „velmi často“ a 1 „často“.
- Shrnutí si dělá 6 z 10, z toho 5 pomocí AI.
- Nechtěný obsah: bulvár a clickbait 5, dezinformace 3, nenávistné komentáře 2, válka 2, násilí 1, politika 1. Bulvár jsme nechali jako možné pozdější rozšíření.

### Jak se nápad zúžil

Původní zadání počítalo i s přepisováním titulků a změnou tónu. Project Proposal to vyřadil. Zůstalo skrývání, shrnutí a hlas, s pevným pravidlem neměnit text stránky. Důvodem byl čtyřtýdenní rozsah a obava, že úpravy textu změní jeho význam a dojde porušení autorských práv.

### Pracovní prahy úspěchu

| Ukazatel | Práh |
| --- | --- |
| Respektování preferencí (stránka × nastavení) | alespoň 80 % |
| Pokles mediánu času k přehledu bez horších odpovědí | alespoň 20 % |
| Vratnost skrytí | 100 % testovaných případů |

## 3. Jak jsme postupovali

Práci jsme rozdělili do 36 GitHub issues ve čtyřech týdenních milestones a nejrizikovější část, dělení stránky na bloky, jsme ověřovali první. Historie repozitáře běží od 24. 10. do 1. 12. 2026.

| Milník | Obsah |
| --- | --- |
| M1 | rozhodnutí, segmentační prototyp, backend, první klasifikace |
| M2 | rozšíření, skrývání, popup, integrace, dotazník |
| M3 | shrnutí, hlas, okrajové stavy, soukromí, regrese |
| M4 | testovací sada, metriky, opravy, dokumentace, demo |

Změny šly přes větve a pull requesty s automatickými kontrolami (GitHub Actions). Klíčová rozhodnutí a měření jsou zapsaná v adresáři `docs/`.

### Plánované rozdělení odpovědností

| Člen | Oblast podle implementačního plánu |
| --- | --- |
| Jan Kostrhun | architektura, integrace, API, CI |
| Daniel Holub | AI a backend: klasifikace, shrnutí, hlas |
| Jakub Procházka | rozšíření: segmentace, skrývání, popup |
| Libuše Babičková | testování, anotace, měření, UX a dokumentace |

## 4. Co jsme vytvořili a jak to funguje

Řešení tvoří rozšíření (Manifest V3, čistý JavaScript) a lokální backend (Python, FastAPI, Pydantic). Nic se nečte ani neodesílá, dokud uživatel neklikne.

Schéma architektury: rozšíření v Chromu (popup, segmentace stránky, skrytí a obnovení bloků, přehrání hlasem) komunikuje s lokálním backendem na `127.0.0.1`. Při „Analyzovat“ backend přes `/v1/analyze` určí téma a tón bloků slovníkem. Při „Shrnout“ backend přes `/v1/summarize` předá viditelné bloky modelu Google Gemini. (Obrázek je v online verzi zprávy.)

### Funkce

- **Preference:** pět témat (válka, politické konflikty, zprávy o úmrtí, katastrofické scénáře, násilí) a zvlášť vyhrocený tón.
- **Skrývání:** blok nahradí box s tlačítkem „Zobrazit“ a s vysvětlením; „Zobrazit vše“ stránku obnoví.
- **Shrnutí:** česky nebo anglicky, jen z viditelných bloků, s uvedením použitých preferencí.
- **Hlas:** přehrání shrnutí lokálním hlasem systému s označením syntetického hlasu.
- **Okrajové stavy:** málo textu, nepřístupná stránka a chyby služby končí srozumitelnou zprávou.

### Klíčová rozhodnutí

| Oblast | Rozhodnutí | Důvod |
| --- | --- | --- |
| Zásah do stránky | jen skrytí a obnovení | zachovat význam originálu |
| Nejistá klasifikace | blok zůstane viditelný | chybné skrytí je horší než neskrytí |
| Klasifikace | lokální slovník `lexicon-2`; model Gemini volitelný a vypnutý | bez nákladů a bez odesílání textu při analýze |
| Shrnutí | Google Gemini, bezplatná vrstva | strop nákladů 0 USD |
| Hlas | `speechSynthesis` v prohlížeči | text neodchází do cloudu; ochranné známky postav nejsou ověřené |
| Provoz | backend jen lokálně | cloud by vyžadoval fakturační účet |

## 5. Jak jsme testovali a co jsme naměřili

Testovali jsme na třech úrovních: automatické testy, regrese v prohlížeči a měření na uzamčené sadě stránek.

### Automatické testy a regrese

- 206 testů backendu a 107 testů rozšíření prošlo (30. 11. 2026), stejně jako statická kontrola kódu a kontrola manifestu.
- Regrese na Macu: 18 z 19 stránek prošlo. U Chrome Web Store se v testovacím prohlížeči načetla jiná stránka, kontrolu tam proto nešlo použít. Měření ze 1. 12. 2026 na všech 24 stránkách testovací sady: po „Zobrazit vše“ nezůstala žádná stopa rozšíření. Dělení na bloky doběhlo na 23 dostupných stránkách (17 domén, česky i anglicky); jedna stránka vracela headless prohlížeči chybu 403.
- Z ručního testování vzešly čtyři záznamy chyb: tři jsme opravili a ověřili, jeden jsme po prověření zamítli.

### Finální testovací sada

24 stránek (12 českých, 12 anglických, 6 typů po 4) s 215 bloky. 8 stránek sloužilo k ladění, 16 k jedinému finálnímu měření. Shoda relací byla u témat 93,0 % (κ 0,91) a u tónu 96,7 % (κ 0,81); jde o shodu dvou běhů modelu, ne dvou lidí.

| Finální měření (slovník `lexicon-2`, 122 bloků, 64 případů) | Hodnota |
| --- | --- |
| Respektování preferencí (cíl alespoň 80 %) | 64,1 % (41 ze 64; 95% interval 51,8–74,7 %) |
| Případy, kde se nemělo skrýt nic | 39 ze 40 správně |
| Případy, kde se mělo skrývat | 2 z 24 správně |
| Precision skrývání | 92,9 % (13 ze 14) |
| Recall skrývání | 15,1 % (13 z 86) |
| České / anglické případy | 71,9 % / 56,2 % |

Slovník tedy skrývá opatrně: když skryje, většinou správně, ale mnoho nechtěných bloků ponechá. Klasifikátor při tomto měření dostal jen krátké identifikační úryvky bloků (nejvýš 72 znaků). Na ladicím pilotu vyšlo 83,3 % (20 z 24); to není výsledek na nezávislých datech. Po finálním měření jsme podle ručního průchodu opravili dvě hraniční chyby slovníku (tvar „flooding“ a úmrtí ve válečné zóně). Finální sadu jsme kvůli tomu neměřili znovu, aby zůstala nezávislá.

### Latence a shrnutí

- Čas do skrytí: medián 41 ms, 95. percentil 98 ms na 23 stránkách (69 běhů; Apple M4 Pro, headless Chrome for Testing, lokální backend s náhradou služby Gemini, 1. 12. 2026); nejpomalejší stránka se 400 bloky skryla obsah za 0,3 s.
- Věrnost shrnutí jsme větu po větě zkontrolovali na jedné stránce; jeden uvedený zdroj na stránce nebyl.
- Dobu shrnutí a začátku zvuku se skutečným modelem ani sémantickou podobnost jsme neměřili. Ruční průchod 30. 11. 2026 v desktopovém Chrome se skutečným modelem Gemini ale prošel: shrnutí popisovalo viditelný obsah, ne skrytý, zobrazily se štítky použitého nastavení i označení syntetického hlasu a hlas shrnutí přehrál.

### Test s uživateli (ZF-33, ZF-34)

Čtyři lidé dělali stejnou úlohu na třech stránkách: udělat si přehled a vyhnout se nechtěnému tématu. Každý jednou se ZenFeed (A), jednou čtením bez nástroje (B) a jednou se shrnutím z ChatGPT (C).

- Medián času k přehledu: A 284 s, B 456 s, C 305 s. Pokles A proti B je 37,7 %, cíl 20 % je splněn. Odpovědi nebyly horší (A 15 ze 16, B 13 ze 16).
- Bez nástroje přečetli nechtěný obsah 3 ze 4 lidí. Se ZenFeed ho nečetl nikdo ze tří, kdo odpověděl jasně.
- Hlas v češtině: všichni 4 ho sami spustili a zastavili, srozumitelnost měla medián 4,5 z 5 a označení syntetického hlasu zmínili všichni. Znovu by ho použil jen jeden. Angličtinu zkoušel jen jeden člověk.
- Vzorek je malý a pořadí variant není plně vyvážené, výsledek je proto nejistý. Podrobnosti jsou v `docs/testing/test-uzivatelu/zaverecny-report.md`.

## 6. Splnění cílů a výstupů

Funkce z proposalu jsou v prototypu zapracované; cíle přínosu zatím čekají na dosažení nebo ověření.

| Cíl nebo výstup | Stav |
| --- | --- |
| Preference, skrývání s obnovením, shrnutí, okrajové stavy | hotovo |
| Přehrání shrnutí syntetickým hlasem | hotovo s obecným hlasem; ověřeno s lidmi (čeština 4, angličtina 1) |
| Neměnit text stránky, spouštění jen uživatelem | dodrženo |
| Zdrojový kód, rozbalené rozšíření, README, popis architektury a API | hotovo |
| Sada 24 stránek s anotacemi | hotovo (anotace jazykovým modelem) |
| Vratnost skrytí 100 % | automatické kontroly vratnosti prošly na všech 24 stránkách sady |
| Respektování preferencí alespoň 80 % | zatím 64,1 % |
| Pokles mediánu času k přehledu alespoň 20 % | 37,7 % na 4 lidech (splněno, malý vzorek) |
| 5–8 rozhovorů s uživateli | nahrazeno písemným dotazníkem s 10 odpověďmi |

## 7. Hranice prototypu a rizika

Prototyp je určený k ověření konceptu a má známé hranice.

- Klasifikace slovníkem nezachytí všechny tvary a souvislosti.
- Dělení na bloky nemusí fungovat na každém webu; obalové bloky se proto neskrývají.
- Shrnutí může být nepřesné a automaticky se nekontroluje.
- Pokyny ukryté v textu stránky nelze u modelu úplně vyloučit.
- Bezplatná vrstva Gemini může text použít ke zlepšování produktů Google. Podle podmínek smějí aplikace pro uživatele v EHP používat jen placené služby, tým přesto pro prototyp zvolil bezplatnou.

Úplný přehled je v [`docs/zname-omezeni.md`](https://github.com/Honza09/ZenFeed/blob/main/docs/zname-omezeni.md).

## 8. Využití nástrojů AI

AI byla součástí produktu i vývoje a uvádíme ji otevřeně.

| Kde | Jak |
| --- | --- |
| V produktu | Google Gemini pro shrnutí; volitelná klasifikace modelem je ve výchozím stavu vypnutá |
| Při vývoji | AI agenti (Claude, Cursor) pomáhali s kódem, testy, měřením a dokumentací; část prompt souborů je v adresáři `prompts/` |
| Při hodnocení | pilotní anotace navrhl Claude a potvrdila Libuše; finální sadu anotovaly dvě relace jazykového modelu |

## 9. Co jsme se naučili

Technický scénář se ukázal jako proveditelný a hlavní prostor ke zlepšení je v klasifikaci.

- Ověřit dělení stránky na bloky jako první se vyplatilo: ukázalo rizika dřív, než na něm stálo skrývání.
- Slova sama nestačí: slovník potřebuje souvislosti, které nemá.
- Uzamčená finální sada dává poctivější obraz než pilot, na kterém se ladilo.

## 10. Přílohy v repozitáři

| Podklad | Umístění |
| --- | --- |
| Zadání, proposal, pitche, rešerše | `zadani/` |
| Instalace a spuštění | `README.md` |
| Rozsah MVP, architektura, API | `docs/mvp.md`, `docs/architecture.md`, `docs/API.md` |
| Implementační plán a backlog | `zenfeed_implementacni_plan.md`, `docs/backlog/` |
| Dotazník s uživateli | `docs/testing/rozhovory/zprava.md` |
| Test s uživateli a hlas (ZF-33, ZF-34) | `docs/testing/test-uzivatelu/zaverecny-report.md` |
| Metodika, finální sada, výsledek | `docs/testing/metodika-hodnoceni.md`, `docs/testing/finalni-sada/` |
| Regrese, chyby, soukromí, latence, výsledky metrik (vysledky-zf-20.md), závěrečné vyhodnocení (zaverecne-vyhodnoceni.md) | `docs/testing/` |
| Demo scénář | `docs/demo/scenar.md` |
