# Závěrečný report z testování prototypu (ZF-33, ZF-34)

Report má dvě části. **Hlavní část** jsou sezení se čtyřmi lidmi (U01–U04). **Příloha** na konci popisuje dřívější předběžný běh, ve kterém účastníky hrála AI. Ten se do výsledků nezapočítává.

## Shrnutí

- **Čas k přehledu:** se ZenFeed (A) je medián 284 s, při čtení bez nástroje (B) 456 s. To je **pokles o 37,7 %**, závazný práh 20 % je **splněn** a odpovědi nejsou horší (A 15/16, B 13/16). Jde ale o 4 lidi, takže je výsledek nejistý.
- **Nechtěný obsah:** bez nástroje ho přečetli 3 ze 4. Se ZenFeed ho nečetl nikdo ze 3 účastníků s jasnou odpovědí, nejvýš zahlédli zmínku nebo skrytý nadpis. U ChatGPT nenarazil na nechtěný obsah žádný ze 3 účastníků s jasnou odpovědí. U01 u A ani u C jasně neodpověděl.
- **Hlas (ZF-34), čeština:** všichni 4 hlas sami spustili a zastavili. Srozumitelnost měla medián 4,5 z 5 a označení syntetického hlasu zmínili všichni. Znovu by ho dobrovolně použil jen 1 ze 4.
- **Hlas, angličtina:** jen 1 účastník. Potřeboval nápovědu, srozumitelnost hodnotil 3 z 5 a označení nezmínil.

## Jak test proběhl

Protokol: [`README.md`](README.md) a [`ulohy.md`](ulohy.md). Varianty: **A** = ZenFeed, **B** = čtení bez nástroje, **C** = shrnutí z ChatGPT. Každý účastník dělal T1 → T2 → T3 a na každé stránce jinou variantu.

| účastník | T1 Dobřichovice (cs, katastrofy) | T2 Slavkov u Brna (cs, válka) | T3 Ironbridge (en, katastrofy) | hlas |
|---|---|---|---|---|
| U01 | A | B | C | cs (T1) |
| U02 | B | C | A | en (T3), pak cs |
| U03 | C | A | B | cs (T2) |
| U04 | A | C | B | cs (T1) |

Záznamy jsou v [`zaznamy/`](zaznamy/), po jednom souboru úloh a hlasu na účastníka. Data předal Jan 10. 12. 2026. Datum jednotlivých sezení, moderátor a nastavení počítače (klíč Gemini, názvy hlasů) v záznamech nejsou.

Odchylky a omezení:

- **Pořadí variant není plně vyvážené.** U01 a U04 začínali variantou A, varianta B byla třikrát na anglické T3. Anglická stránka prodlužuje čas, což variantu B znevýhodňuje.
- **U01 má dvě verze záznamu.** Platí záznam v repozitáři (PR #104), druhou verzi z poznámek tým nepoužil (rozhodnutí Jana).
- **U01 nemá jasnou odpověď o nechtěném obsahu** u T1 (A) a T3 (C), v záznamu je „?“. Do počtů nechtěného obsahu se tyto dvě úlohy nezapočítávají. Na čas a správnost odpovědí to vliv nemá.
- **U03 u varianty C** vložil do chatu málo textu a nenapsal, co nechce. Odpověď „nenarazil“ je proto nejistá.
- Odpovědi hodnotil moderátor podle klíče [`klice-odpovedi.md`](klice-odpovedi.md).

## Výsledky úloh (ZF-33)

Výpočet: `backend/scripts/evaluate_user_test.py` nad všemi záznamy U01–U04. Skript neumí hodnotu „?“, proto se u dvou úloh U01 nahradila jen v pracovní kopii, a to jen pro výpočet času a správnosti.

| ukazatel | A (ZenFeed) | B (čtení) | C (ChatGPT) |
|---|---|---|---|
| dokončené úlohy | 4 ze 4 | 3 ze 4 | 4 ze 4 |
| časy | 190, 263, 305, 560 s | 390, 391, 520 s, nedokončeno | 235, 240, 370, 412 s |
| **medián času** | **284 s** | **456 s** | 305 s |
| správné odpovědi | 15 z 16 | 13 z 16 | 13 z 16 |
| nechtěný obsah: nenarazil | 1 | 0 | 3 |
| nechtěný obsah: zmínka | 2 | 1 | 0 |
| nechtěný obsah: četl | 0 | 3 | 0 |
| nechtěný obsah: nejasné | 1 (U01) | 0 | 1 (U01) |

| otázka | práh | výsledek |
|---|---|---|
| Přehled se ZenFeed rychleji než čtením? | pokles mediánu času aspoň 20 % | **splněno: 37,7 %** |
| Bez horších odpovědí? | A není horší než B | **splněno** (15/16 proti 13/16) |
| ZenFeed proti ChatGPT | bez prahu | medián A o 6,9 % nižší, odpovědi stejné nebo lepší |

Po jazycích: čeština A 263 s, B 456 s, C 240 s. Angličtina A 560 s (jen U02), B nedokončeno, C 412 s.

**Jak to číst:** při 4 lidech posune medián jediný člověk. Metodika (§g) proto chce hlásit všechny časy, ne jen medián, a ty jsou v tabulce. Na českých stránkách byl ZenFeed (263 s) zhruba stejně rychlý jako ChatGPT (240 s) a výrazně rychlejší než čtení (456 s). Na anglické stránce byl ZenFeed (560 s, U02) pomalejší než ChatGPT, protože U02 brzdila angličtina a dlouho přepínal.

## Výsledky hlasu (ZF-34)

Čte obecný systémový hlas, hlas historické postavy zatím není (ZF-26).

| ukazatel | čeština (n = 4: U01–U04) | angličtina (n = 1: U02) |
|---|---|---|
| spustil a zastavil sám | 4 ze 4 | 0 z 1 (s nápovědou, neviděl tlačítko) |
| srozumitelnost 1–5 | 5, 4, 5, 3, medián 4,5 | 3 |
| zapamatoval si obsah | 3 ze 4 | 1 z 1 |
| zmínil označení „syntetický hlas“ | 4 ze 4 | 0 z 1 |
| chce poslouchat znovu | 1 ano, 2 ne, 1 neví | neví |
| opravdu spustil znovu | 1 ze 4 | 0 z 1 |
| srovnání s běžným hlasem | **neměřeno** (čeká na ZF-26) | **neměřeno** |

Co účastníci řekli o hlasu: příliš umělý (U01), „ujde“ česky, ale anglicky horší na poslech (U02), použil by ho v autobuse (U03), dobrá rychlost, ale monotónní (U04).

**Jak to číst:** v češtině je ovládání i označení hlasu srozumitelné. Zájem o opakované použití je malý, většina by radši četla. Angličtina má jen jedno měření, takže z ní nejde nic obecně vyvodit.

## Zpětná vazba

- **Pomohlo:** shrnutí (U01), bylo jasné, co se skrylo (U01, U04), skrytá válka na T2 (U03).
- **Vadilo:** účastník neví, jestli se skrylo všechno, takže vzniká falešný pocit bezpečí (U04).
- **Použili by doma:** na zpravodajství (U04), a pokud by ZenFeed skrýval i bulvár a fungoval na mobilu (U01).

## Závěr

Na čtyřech lidech ZenFeed zkrátil čas k přehledu o 37,7 % proti čtení bez nástroje, bez horších odpovědí. Nikdo ze tří účastníků s jasnou odpovědí se ZenFeed nechtěný obsah nečetl. Závazný práh ZF-33 je tím splněn, ale malý vzorek a nevyvážené pořadí variant ho dělají křehkým. Hlas je v češtině ovladatelný a srozumitelný. Srovnání s běžným hlasem a spolehlivý výsledek pro angličtinu chybí.

---

## Příloha: předběžný běh s AI v roli účastníků (29. 11. 2026)

Před sezeními s lidmi proběhl běh, ve kterém účastníky hrála AI. Kódy R1–R3 v této příloze nejsou účastníci U01–U03 z hlavní části. Výsledky přílohy se do hlavní části nezapočítávají. Nálezy o skrývání z ní ale platí dál.


### Shrnutí

- **Správnost odpovědí byla ve všech variantách 12 z 12.** Test mezi variantami neukázal žádný rozdíl.
- **Nechtěnému obsahu se nejlépe vyhnulo shrnutí z ChatGPT**, hůř ZenFeed a nejhůř čtení bez nástroje.
- **ZenFeed má tři závažné chyby ve skrývání**, které je potřeba řešit nebo přiznat.

### Jak test proběhl

Varianty: **A** = ZenFeed, **B** = čtení bez nástroje, **C** = shrnutí z ChatGPT. Pořadí odpovídá protokolu a každá varianta proběhla na každé stránce jednou.

| účastník | T1 Dobřichovice (katastrofy) | T2 Slavkov u Brna (válka) | T3 Ironbridge (katastrofy) |
|---|---|---|---|
| R1 | A | B | C |
| R2 | B | C | A |
| R3 | C | A | B |

Testovaný kód: segmentace, skrývání a klasifikátor beze změn (shodné s commitem f131d56).

Odchylky od protokolu:

- ZenFeed neběžel v Chromu s popupem nad skutečnou stránkou. R1 použila rozšíření na replice stránky. U R2 a R3 se segmentace a skrývání spustily přímo v článku a klasifikátor zvlášť na vytipovaných blocích.
- Ve variantě A nebylo u žádného účastníka skutečné shrnutí.
- Do ChatGPT se vkládal zkrácený text, ne v anonymním okně.
- Odpovědi hodnotila tatáž AI, která je dávala, a od druhého běhu znala klíč.
- Klasifikátor běžel na obsahu stránek T1 až T3 ještě před prvním lidským účastníkem.

### Výsledky po variantách

| ukazatel | A (ZenFeed) | B (čtení) | C (ChatGPT) |
|---|---|---|---|
| dokončené úlohy | 3 ze 3 | 3 ze 3 | 3 ze 3 |
| správné odpovědi | 12 z 12 | 12 z 12 | 12 z 12 |
| medián času | neměřeno | neměřeno | neměřeno |
| nechtěný obsah: nenarazil | 1 | 0 | 1 |
| nechtěný obsah: zmínka | 1 | 0 | 2 |
| nechtěný obsah: četl | 1 | 3 | 0 |

U varianty B dostává AI celý text najednou a nemůže nic přeskočit. Jediný běh A bez nechtěného obsahu byl na replice.

### Vyhodnocení otázek testu

| otázka | práh | výsledek |
|---|---|---|
| Přehled se ZenFeed rychleji než čtením? | pokles mediánu času aspoň 20 % | **nelze vyhodnotit**, čas neměřen |
| Bez horších odpovědí? | A není horší než B | číselně splněno (12 a 12), bez vypovídací hodnoty |
| Přináší personalizované shrnutí víc než běžné? | bez prahu | **nelze vyhodnotit**, shrnutí ZenFeed se ve variantě A nevyzkoušelo |
| Dabing: spuštění, srozumitelnost, označení hlasu, opakované použití | bez prahu | **neměřeno** v češtině ani angličtině |

### Zpětná vazba účastníků

Jde o názory AI v roli.

- **Pomohlo:** skrytí lze vrátit a je u něj uvedený důvod; text o povodních a o napoleonských válkách zmizel.
- **Vadilo:** skryly se i nesouvisející odstavce; jiné zmínky o bitvě naopak zůstaly.
- **Bylo jasné, co se skrylo a proč:** téma ano, rozsah a obsah skrytého bloku ne.

### Nálezy

| č. | nález | závažnost | doporučení |
|---|---|---|---|
| 1 | S nechtěným tématem se skryjí i důležité sousední odstavce (T1, T3). | vysoká | nasadit připravenou opravu segmentace |
| 2 | Klasifikátor nepozná „flooded“ a „flooding“. | vysoká | doplnit tvary slov |
| 3 | Klasifikátor nezná „bitva“ a „battle“. | vysoká | doplnit do slovníku války |
| 4 | Počítadlo udává méně, než kolik prvků je skryto (pozorováno na replice). | střední | ukázat v boxu počet odstavců |
| 5 | Texty mluví o bezplatné verzi Gemini, test má používat placenou. | nízká | sjednotit nebo vysvětlit v úvodu |
| 6 | Pokyn říká „katastrofy“, přepínač „Katastrofické scénáře“. | nízká | sjednotit název |

Oprava segmentace je připravená, ale v době testu nebyla nasazená. Protokol zakazuje ladit klasifikátor kvůli testovacím stránkám, takže po opravách 2 a 3 je potřeba pro další test vybrat jiné stránky.

### Závěr

Prototyp umí nechtěný obsah skrýt a vrátit, ale zatím ne spolehlivě: někdy skryje příliš a někdy málo. Přínos v rychlosti ani přínos shrnutí a dabingu tento experiment neprokázal ani nevyvrátil. AI se osvědčila při hledání chyb, v roli účastníka ale neumí dodat čas, poslech ani nezávislý úsudek.
