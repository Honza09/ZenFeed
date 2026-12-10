# Známá omezení a zbytková rizika (ZF-22)

Souhrn známých omezení a zbytkových rizik na jednom místě. U každého bodu je zdroj, kde je popsaný podrobně, nebo způsob, jak byl ověřen. Stav k 10. 12. 2026. Když se omezení odstraní, smaže se odsud i ze zdroje.

## Klasifikace (co se skryje)

- **Klasifikátor je slovník, ne model** (`lexicon-2`) a **cíl 80 % respektování preferencí splněný není.** Měření finální části sady, provedené jednou (16 stránek, 122 bloků, 64 případů = stránka × nastavení):

  | Ukazatel | Výsledek |
  |---|---|
  | správné případy, všechny | 41 ze 64 (64,1 %, 95% interval 51,8–74,7 %) |
  | případy, kde se mělo něco skrýt | 2 z 24 (8,3 %) |
  | případy, kde se nemělo skrýt nic | 39 ze 40 (97,5 %) |
  | úplnost (kolik bloků ke skrytí skryl) | 15,1 % (13 z 86) |
  | přesnost (kolik skrytí bylo správně) | 92,9 % (13 ze 14), 1 neoprávněné skrytí |
  | čeština / angličtina (správné případy) | 23 z 32 (71,9 %) / 18 z 32 (56,2 %) |

  Čísla čtěte s tím, že štítky vytvořily dvě oddělené relace LLM agentů, ne dva lidé (rozpory pak schválila Libuše), a klasifikátor dostal jen krátký identifikační úryvek bloku, ne celý blok na stránce. Nejde tedy o výsledek rozšíření na živých stránkách. Zdroj: [`testing/finalni-sada/README.md`](testing/finalni-sada/README.md), [`testing/finalni-sada/vysledek-finale.json`](testing/finalni-sada/vysledek-finale.json).
- Některé tvary a slova slovník nezná. Na smyšlených větách se zapnutou válkou a katastrofami zůstaly viditelné věty se slovy „flooded“, „flooding“, „bitva“, „bitvy“ a „battle“; věty s „floods“ a „povodně“ se skryly. Ověřeno 29. 11. 2026 přes `/v1/analyze`. Slovník se podle toho neladil.
- Slovník nepozná zápor („nikdo nezemřel“), ironii ani kontext. Událost popsaná bez klíčového slova se nepozná vůbec. Zdroj: tamtéž.
- Nejistá shoda (slabé vodítko) vede k `review`, tedy blok zůstane viditelný. Neskrytý nežádoucí blok je proto častější než neoprávněné skrytí. Zdroj: [`API.md`](API.md), [`kategorie-mvp.md`](kategorie-mvp.md).
- Klasifikace modelem (hybrid slovník + Gemini) je v kódu připravená, ale **ve výchozím stavu vypnutá**. Zapnutí (`ZENFEED_ANALYZE_PROVIDER=gemini`) je týmové rozhodnutí (kvóta, odesílání textu Googlu i při analýze). Na finálních úryvcích: čisté Gemini 67,2 %, laděný hybrid **81,2 %** — to není slepé první měření (§f); oficiální výsledek slovníku zůstává **64,1 %**. Zdroj: [`testing/finalni-sada/vysledek-gemini.md`](testing/finalni-sada/vysledek-gemini.md), [`klasifikace-modelem.md`](klasifikace-modelem.md).

## Dělení stránky a skrývání

- Analyzuje se jen obsah, který je už načtený. Obsah v iframech, shadow DOM a na canvasu se nerozdělí. Zdroj: [`segmentation.md`](segmentation.md).
- Obalový blok přes celý článek ani buňka tabulky se nikdy neskryjí, i když výsledek zní `hide`. Jejich obsah zůstane viditelný, dokud tým nerozhodne variantu B ze ZF-07. Zdroj: [`hiding.md`](hiding.md).
- Krátké položky pod 25 znaků nejsou bloky, takže je nejde skrýt. Dlouhá stránka se zpracuje jen do 400 bloků. Zdroj: [`segmentation.md`](segmentation.md), [`edge-states.md`](edge-states.md).
- Po obnovení stránky nebo přechodu jinam se skrytí ztratí a stránka ukáže vše. Obsah, který přibude později, se sám neanalyzuje: popup jen oznámí, že přibyl. Zdroj: [`hiding.md`](hiding.md), [`popup.md`](popup.md).
- Stránka může na skrytí reagovat po svém (líné načítání, lepivé prvky). ZenFeed vrací své změny, ne to, co stránka udělá v reakci na ně. Zdroj: [`hiding.md`](hiding.md).
- Obsah za paywallem nebo přihlášením se nepozná jako „nepřístupný“. Uživatel uvidí „žádný čitelný obsah“ nebo běžný výsledek pro viditelnou část. Zdroj: [`edge-states.md`](edge-states.md).

## Shrnutí

- **Viditelný text se posílá do Google Gemini** (bezplatná vrstva) a Google ho může použít ke zlepšování svých produktů. Popup to uvádí před kliknutím. Skrytý obsah se neposílá. Zdroj: [`privacy.md`](privacy.md), [`summarize.md`](summarize.md).
- Shrnutí se kontroluje jen na tvar a délku, ne na obsah. Při ručním průchodu sedělo až na jeden vymyšlený zdroj. Věrnost se dál měří. Zdroj: [`testing/zf-31-vernost.md`](testing/zf-31-vernost.md).
- Zbytkové riziko: prompt žádá model, aby neposlouchal pokyny z textu stránky, a text jde jako data v JSON, ale žádný prompt prompt injection úplně nevyloučí. Zdroj: [`summarize.md`](summarize.md).
- Shrnuje se nejvýš prvních 30 000 znaků viditelného textu. Denní limit bezplatné vrstvy není zaručený, po jeho vyčerpání shrnutí do dalšího dne hlásí chybu. Zdroj: [`summarize.md`](summarize.md).

## Hlas

- Čte se hlasem, který je nainstalovaný v systému. Když chybí hlas pro daný jazyk, přehrávač to oznámí a shrnutí zůstane čitelné. Zdroj: [`voice-player.md`](voice-player.md).
- Čtení skončí, když se popup zavře. Hlas se řídí jazykem shrnutí, a ten jazykem stránky, takže stránka se špatně uvedeným jazykem dostane špatný výchozí hlas. Zdroj: tamtéž.
- Je to obecný syntetický hlas, ne hlas pojmenované historické postavy (čeká na ověření ochranných známek, ZF-26). Zdroj: [`hlas-a-oznaceni.md`](hlas-a-oznaceni.md).

## Provoz

- Backend běží jen lokálně na `http://127.0.0.1:8000`. Jiná adresa nebo hostovaný backend vyžaduje změnu v rozšíření (`analyze-client.js`, `summary-client.js`) a v `host_permissions`. Zdroj: [`popup.md`](popup.md), [`architecture.md`](architecture.md).
- Rozšíření se instaluje jen jako rozbalené (Developer mode), v Chrome Web Store není.
- Automatický end-to-end test používá Brave, protože Chrome 137+ nepovoluje `--load-extension`. Ruční instalace přes „Load unpacked“ v Chrome funguje normálně. Zdroj: `tests/extension/popup-e2e.mjs`.
- Postup instalace pro Windows nikdo neověřil. Zdroj: [`../README.md`](../README.md).
- Automatický popis API na `/docs` neodpovídá skutečným chybám: u 422 ukazuje pole `detail` (server vrací `error` a `details`) a neuvádí 413, 429, 500, 503 a 504. Platí [`API.md`](API.md). Ověřeno 29. 11. 2026 proti běžícímu serveru.

## Měření a hodnocení

- Pilotní anotace navrhl Claude a potvrdila Libuše, takže nejsou nezávislé. Rozšířená sada R01–R12 byla při ladění `lexicon-2` měřena opakovaně, a proto je pro finální hodnocení „viděná“. Zdroj: [`testing/pilot/lexicon-2.md`](testing/pilot/lexicon-2.md), `CLAUDE.md`.
- Finální sadu (24 stránek, 215 bloků) anotovaly dvě relace LLM agentů. Jejich shoda je shoda dvou běhů modelu, ne dvou lidí. Finální část jednou změřena slovníkem: respektování preferencí **64,1 %** (cíl 80 % nesplněn). Doplňkově laděný hybrid **81,2 %** (experiment). Zdroj: [`testing/finalni-sada/README.md`](testing/finalni-sada/README.md), [`testing/finalni-sada/vysledek-gemini.md`](testing/finalni-sada/vysledek-gemini.md), [`testing/zaverecne-vyhodnoceni.md`](testing/zaverecne-vyhodnoceni.md).
- Latence je změřená jen lokálně, s falešným Gemini a v headless prohlížeči. Čas do shrnutí se skutečným modelem, začátek skutečného audia a semantic similarity změřené nejsou. Zdroj: [`testing/mereni-latence.md`](testing/mereni-latence.md).
- Test s uživateli (ZF-33) a evaluace dabingu (ZF-34) proběhly se **4 účastníky**. Pokles mediánu času k přehledu **37,7 %** (práh 20 % splněn), odpovědi A nejsou horší než B; vzorek je malý a pořadí variant nevyvážené. Hlas CS: 4/4 spustili a zastavili, srozumitelnost medián 4,5/5; EN jen 1 účastník. Zdroj: [`testing/test-uzivatelu/zaverecny-report.md`](testing/test-uzivatelu/zaverecny-report.md). Záznam EDGE smoke a lexicon oprav: [`testing/do-opravy-pred-odevzdanim.md`](testing/do-opravy-pred-odevzdanim.md).

## Zbytková rizika

Co se může pokazit i po opatřeních, která už v prototypu jsou.

| Riziko | Dopad na uživatele | Co s tím děláme |
|---|---|---|
| Nežádoucí obsah zůstane viditelný | Přečte to, čemu se chtěl vyhnout | Omezení je přiznané (čísla výše). Hybrid s modelem je připravený a ve výchozím stavu vypnutý; o zapnutí rozhodne tým. |
| Skryje se blok, který se skrýt neměl | Přijde o informaci | U každého skrytí je „Zobrazit“ a důvod, „Zobrazit vše“ vrátí stránku. Nejistá shoda blok neskrývá. |
| Stránka se rozdělí špatně | Skryje se příliš velký kus, nebo nic | Obalové bloky se neskrývají, vše lze vrátit. Obecné řešení pro libovolný web neslibujeme. |
| Shrnutí je nepřesné nebo si něco vymyslí | Získá chybný obraz o stránce | Hlas i panel říkají, že jde o strojové shrnutí, panel odkazuje na původní stránku. Obsah shrnutí se automaticky nekontroluje. |
| Pokyny schované v textu stránky ovlivní shrnutí | Zavádějící shrnutí | Text jde modelu jako data a odpověď se kontroluje na tvar. Úplně to vyloučit nejde. |
| Na stránce jsou osobní údaje v běžném textu | Odejdou na server a po „Shrnout“ i Googlu | Odesílá se až po kliknutí, formuláře a editovatelná pole se vynechávají, popup před použitím na takových stránkách varuje. Osobní údaje v textu ZenFeed nepozná. |
| Podmínky bezplatné vrstvy Gemini | Google může text použít ke zlepšování produktů. Podle podmínek smějí aplikace pro uživatele v EHP používat jen placené služby | Tým zvolil bezplatnou vrstvu ([`rozhodnuti-zf-25.md`](rozhodnuti-zf-25.md)). Popup o použití textu informuje. |
| Vyčerpaný limit nebo výpadek Gemini | Shrnutí není | Skrývání běží dál, popup vypíše chybu; demo má záložní scénář ([`demo/scenar.md`](demo/scenar.md)). |
| V systému chybí hlas | Shrnutí nejde poslechnout | Text shrnutí zůstane čitelný, přehrávač chybějící hlas oznámí. |
| Server neběží nebo je port 8000 obsazený | Nejde analyzovat ani shrnout | Popup to oznámí a nic neskryje; postup je v části „Troubleshooting“ v [`../README.md`](../README.md). |
