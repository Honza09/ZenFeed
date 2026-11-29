# Závěrečný report z testování prototypu (ZF-33, ZF-34)

## Shrnutí

- **Správnost odpovědí byla ve všech variantách 12 z 12.** Test mezi variantami neukázal žádný rozdíl.
- **Nechtěnému obsahu se nejlépe vyhnulo shrnutí z ChatGPT**, hůř ZenFeed a nejhůř čtení bez nástroje.
- **ZenFeed má tři závažné chyby ve skrývání**, které je potřeba řešit nebo přiznat.

## Jak test proběhl

Varianty: **A** = ZenFeed, **B** = čtení bez nástroje, **C** = shrnutí z ChatGPT. Pořadí odpovídá protokolu a každá varianta proběhla na každé stránce jednou.

| účastník | T1 Dobřichovice (katastrofy) | T2 Slavkov u Brna (válka) | T3 Ironbridge (katastrofy) |
|---|---|---|---|
| U01 (Anna) | A | B | C |
| U02 (Ondřej) | B | C | A |
| U03 (Klára) | C | A | B |

Testovaný kód: segmentace, skrývání a klasifikátor beze změn (shodné s commitem f131d56).

Odchylky od protokolu:

- ZenFeed neběžel v Chromu s popupem nad skutečnou stránkou. U01 použila rozšíření na replice stránky. U U02 a U03 se segmentace a skrývání spustily přímo v článku a klasifikátor zvlášť na vytipovaných blocích.
- Ve variantě A nebylo u žádného účastníka skutečné shrnutí.
- Do ChatGPT se vkládal zkrácený text, ne v anonymním okně.
- Odpovědi hodnotila tatáž AI, která je dávala, a od druhého běhu znala klíč.
- Klasifikátor běžel na obsahu stránek T1 až T3 ještě před prvním lidským účastníkem.

## Výsledky po variantách

| ukazatel | A (ZenFeed) | B (čtení) | C (ChatGPT) |
|---|---|---|---|
| dokončené úlohy | 3 ze 3 | 3 ze 3 | 3 ze 3 |
| správné odpovědi | 12 z 12 | 12 z 12 | 12 z 12 |
| medián času | neměřeno | neměřeno | neměřeno |
| nechtěný obsah: nenarazil | 1 | 0 | 1 |
| nechtěný obsah: zmínka | 1 | 0 | 2 |
| nechtěný obsah: četl | 1 | 3 | 0 |

U varianty B dostává AI celý text najednou a nemůže nic přeskočit. Jediný běh A bez nechtěného obsahu byl na replice.

## Vyhodnocení otázek testu

| otázka | práh | výsledek |
|---|---|---|
| Přehled se ZenFeed rychleji než čtením? | pokles mediánu času aspoň 20 % | **nelze vyhodnotit**, čas neměřen |
| Bez horších odpovědí? | A není horší než B | číselně splněno (12 a 12), bez vypovídací hodnoty |
| Přináší personalizované shrnutí víc než běžné? | bez prahu | **nelze vyhodnotit**, shrnutí ZenFeed se ve variantě A nevyzkoušelo |
| Dabing: spuštění, srozumitelnost, označení hlasu, opakované použití | bez prahu | **neměřeno** v češtině ani angličtině |

## Zpětná vazba účastníků

Jde o názory AI v roli.

- **Pomohlo:** skrytí lze vrátit a je u něj uvedený důvod; text o povodních a o napoleonských válkách zmizel.
- **Vadilo:** skryly se i nesouvisející odstavce; jiné zmínky o bitvě naopak zůstaly.
- **Bylo jasné, co se skrylo a proč:** téma ano, rozsah a obsah skrytého bloku ne.

## Nálezy

| č. | nález | závažnost | doporučení |
|---|---|---|---|
| 1 | S nechtěným tématem se skryjí i důležité sousední odstavce (T1, T3). | vysoká | nasadit připravenou opravu segmentace |
| 2 | Klasifikátor nepozná „flooded“ a „flooding“. | vysoká | doplnit tvary slov |
| 3 | Klasifikátor nezná „bitva“ a „battle“. | vysoká | doplnit do slovníku války |
| 4 | Počítadlo udává méně, než kolik prvků je skryto (pozorováno na replice). | střední | ukázat v boxu počet odstavců |
| 5 | Texty mluví o bezplatné verzi Gemini, test má používat placenou. | nízká | sjednotit nebo vysvětlit v úvodu |
| 6 | Pokyn říká „katastrofy“, přepínač „Katastrofické scénáře“. | nízká | sjednotit název |

Oprava segmentace je připravená, ale v době testu nebyla nasazená. Protokol zakazuje ladit klasifikátor kvůli testovacím stránkám, takže po opravách 2 a 3 je potřeba pro další test vybrat jiné stránky.

## Závěr

Prototyp umí nechtěný obsah skrýt a vrátit, ale zatím ne spolehlivě: někdy skryje příliš a někdy málo. Přínos v rychlosti ani přínos shrnutí a dabingu tento experiment neprokázal ani nevyvrátil. AI se osvědčila při hledání chyb, v roli účastníka ale neumí dodat čas, poslech ani nezávislý úsudek.
