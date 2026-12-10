# Test prototypu s uživateli (ZF-33) a evaluace dabingu (ZF-34)

> **Stav:** tým protokol schválil 29. 11. 2026 (sdělila Libuše). Téhož dne po schválení se doplnilo použití placeného klíče Gemini a podle toho upravený souhlas. Sezení se čtyřmi účastníky proběhla, výsledky jsou v [`zaverecny-report.md`](zaverecny-report.md).

Podklady:
- [`ulohy.md`](ulohy.md): scénář moderátora, souhlas a otázky.
- [`zaznam-uloh.csv`](zaznam-uloh.csv): šablona záznamu úloh.
- [`zaznam-dabingu.csv`](zaznam-dabingu.csv): šablona záznamu dabingu.
- [`list-moderatora.md`](list-moderatora.md): jednostránkový tahák na sezení.
- [`priprava-pocitace.md`](priprava-pocitace.md): nastavení testovacího počítače krok za krokem.
- [`pilotni-sezeni.md`](pilotni-sezeni.md): zkušební sezení s členem týmu.
- [`nabor.md`](nabor.md): text pozvánky.
- [`stranky-kandidati.md`](stranky-kandidati.md): kandidáti na stránky T1–T3.
- [`klice-odpovedi.md`](klice-odpovedi.md): návrh správných odpovědí. **Účastníkům ani pilotnímu účastníkovi neukazovat.**
- Vyhodnocení: `backend/scripts/evaluate_user_test.py` (viz část 7).

## 1. Co test ověřuje

Proposal §5 a §6 a `docs/mvp.md`:

| Otázka | Měřítko | Práh |
|---|---|---|
| Získá uživatel s ZenFeed přehled rychleji než obvyklým postupem? | pokles mediánu času k přehledu; nedokončená úloha = neúspěch | **≥ 20 %** (závazný) |
| … a bez horších odpovědí o ponechaném obsahu? | podíl správných odpovědí s ZenFeed není nižší než u obvyklého postupu | podmínka prahu výše |
| Přinese personalizované shrnutí víc než běžné shrnutí? | čas a správnost varianty A proti C (níže) | bez prahu, popisně |
| Dabing (ZF-34) | samostatné spuštění a zastavení, srozumitelnost v CS a EN, pochopení označení „syntetický hlas“, srovnání s běžným hlasem, dobrovolné opakované použití | bez prahu, zvlášť CS a EN |

Respektování preferencí (≥ 80 %) a vratnost (100 %) se neměří na lidech, ale na anotované sadě ([`../metriky-zf-20.md`](../metriky-zf-20.md)) a v end-to-end testu.

## 2. Účastníci

- **3–5 lidí** (proposal); pozvat 5, minimum 3. Dospělí uživatelé Chromu, kteří pravidelně čtou web česky i anglicky. Nábor stejnými kanály jako ZF-32 ([`../rozhovory/nabor-a-souhlas.md`](../rozhovory/nabor-a-souhlas.md)), ne členové týmu.
- **Návrh:** aspoň jeden člověk, který dnes používá AI shrnutí, a aspoň jeden, který ho nepoužívá.
- Každý dostane kód `U01`–`U05`. **Do repozitáře se nezapisují jména, kontakty, nahrávky ani snímky obrazovky.** Kdo je kdo, ví jen moderátor mimo repozitář.
- Medián z 3–5 lidí je nejistý (metodika §g), proto se vedle mediánu hlásí i jednotlivé časy.

## 3. Varianty

Každý účastník projde **tři varianty, každou na jiné stránce**:

| Kód | Varianta | Co účastník dělá |
|---|---|---|
| **A** | ZenFeed | Nastaví témata, která nechce číst, klikne na Analyzovat, pak na Shrnout. Může číst stránku i shrnutí. |
| **B** | Obvyklý postup: čtení bez nástroje | Čte stránku, jak je zvyklý. Témata, která nechce, přeskakuje sám. Je to **základ pro práh 20 %**. |
| **C** | Běžné AI shrnutí | Zkopíruje text stránky do AI chatu (ChatGPT na webu bez přihlášení, v anonymním okně, pro všechny stejný; dostupnost ověří pilot), požádá o shrnutí a čte ho. Personalizaci si účastník může dopsat sám do dotazu. |

- Základem pro práh je **B**, protože proposal uvádí čtení bez nástroje jako obvyklý postup na prvním místě.
- **C** je druhý obvyklý postup („ruční AI chat“) a zároveň „běžné shrnutí“ pro srovnání s personalizovaným. Výsledek A proti C se hlásí zvlášť.
- Dělají se **všechny tři varianty**, protože ZF-33 chce i srovnání s běžným shrnutím.
- **Klíč Gemini:** použije se vlastní klíč Libuše; 29. 11. 2026 k jeho projektu zapnula fakturaci (její sdělení). Důvod: [`../../rozhodnuti-zf-25.md`](../../rozhodnuti-zf-25.md) uvádí, že pro uživatele v EHP podmínky dovolují jen placené služby. Je to výjimka z pokynu v `.env.example` fakturaci nepřipojovat, platí pro tento test.
- **Známý nesoulad:** popup rozšíření pořád píše „bezplatná vrstva“ a že Google může text použít ke zlepšování produktů. Moderátor to účastníkovi vysvětlí; rozšíření se kvůli testu nemění.

## 4. Stránky

- **Tři stránky T1, T2, T3:** dvě české a jedna anglická. Libuše je vybrala 29. 11. 2026 (tým ještě nepotvrdil); důvody a zamítnuté stránky jsou v [`stranky-kandidati.md`](stranky-kandidati.md).

| Úloha | Stránka (pevná verze) | Jazyk | Nechtěné téma |
|---|---|---|---|
| T1 | [Dobřichovice](https://cs.wikipedia.org/w/index.php?oldid=26107018) | cs | katastrofy |
| T2 | [Slavkov u Brna](https://cs.wikipedia.org/w/index.php?oldid=26043322) | cs | válka |
| T3 | [Ironbridge](https://en.wikipedia.org/w/index.php?oldid=1375666488) | en | katastrofy |

Cvičná stránka: `demo.html`. Návrh klíčů: [`klice-odpovedi.md`](klice-odpovedi.md).
- Každá stránka musí obsahovat:
  - téma ze seznamu kategorií, které se dá skrýt (válka, politické konflikty, úmrtí, katastrofy, násilí),
  - dost dalšího obsahu, aby měla otázky smysl.
- Jen ze zdrojů, které povolují čtení a analýzu ([`../pilot/stranky.md`](../pilot/stranky.md)). **Ne z finální části sady ZF-19** (metodika §f) a také ne stránky z ladicí části, z pilotu ani z rozšířené sady R01–R12, protože na nich se klasifikátor ladil nebo měřil. BBC ne.
- Stránky se vybírají podle obsahu a licence, **ne podle toho, jak na nich ZenFeed skrývá**. Rozšíření se na nich před prvním účastníkem spustí jen kvůli ověření, že se stránka načte; klasifikátor se kvůli nim neupravuje.
- Stránky se zafixují permalinkem nebo ID verze a datem. Když se mezi účastníky změní, úloha se nevyhodnocuje.
- **Klíč odpovědí** ke každé stránce (hlavní téma, dvě hlavní informace, klíčový závěr): návrh připraví AI, potvrdí Libuše a zkontroluje Jan, ještě před prvním účastníkem. Klíč obsahuje jen informace z obsahu, který při zvolených tématech zůstává viditelný. Pro každou stránku je předem jedno „nechtěné“ téma, které na ní opravdu je, a účastník ho dostane jako zadání, aby byly varianty srovnatelné.

Známá slabina: stránky jdou vždy v pořadí T1, T2, T3 a na variantu připadne jen 3–5 časů. Rozdíl variant se od rozdílu stránek nedá úplně oddělit a při 3 účastnících stačí dvě nedokončené úlohy A, aby byl medián „nedokončeno“.

## 5. Pořadí (vyvážení)

Pořadí stránek je pevné (T1, T2, T3) a pořadí variant se střídá, takže se každá varianta dostane na každou stránku:

| Účastník | T1 | T2 | T3 |
|---|---|---|---|
| U01 | A | B | C |
| U02 | B | C | A |
| U03 | C | A | B |
| U04 | A | C | B |
| U05 | C | B | A |

U01–U03 tvoří latinský čtverec. U04 a U05 jsou z obráceného čtverce a vyrovnávají pořadí, ve kterém varianty jdou po sobě. Při zkrácení na A a B se střídá A–B a B–A.

## 6. Průběh jednoho sezení (návrh, asi 40 minut)

1. Úvod a ústní souhlas ([`ulohy.md`](ulohy.md), část 1). Ukázka ZenFeed na cvičné stránce se smyšlenými zprávami `demo.html` (asi 3 minuty), s větou, že ve skutečnosti ZenFeed nemusí skrýt všechno.
2. Tři úlohy podle tabulky pořadí. Každá úloha:
   - **Start stopek:** účastník dostane pokyn a odkaz na stránku.
   - **Konec stopek:** účastník řekne „mám přehled“ a odpoví ústně na čtyři otázky (hlavní téma, dvě hlavní informace, klíčový závěr).
   - **Časový limit, návrh: 10 minut.** Po limitu se úloha ukončí jako nedokončená, a ta je podle proposalu **neúspěch**.
   - Moderátor zapíše čas, odpovědi hodnotí podle klíče a zapíše, zda účastník narazil na nechtěné téma (viděl ho, nebo ho četl).
3. Dabing (ZF-34) na stránce z varianty A, viz [`ulohy.md`](ulohy.md), část 4.
4. Krátké závěrečné otázky.

**Moderátor** je pro všechna sezení jeden (Libuše) a je členem týmu; zpráva to uvede.

**Před každým účastníkem** moderátor vypne všechny přepínače ZenFeed (rozšíření si je pamatuje) a zavře anonymní okno s AI chatem.

Měří moderátor stejnými stopkami pro všechny varianty (metodika §g). Za časový limit nemůže účastník. Když se úloha zastaví kvůli chybě prototypu (server neběží, stránka se nenačte), zapíše se do poznámky a úloha je **nedokončená**. Opakovat ji nejde, protože by účastník stránku už znal.

## 7. Vyhodnocení

Z vyplněné šablony `zaznam-uloh.csv` (z kořene repozitáře, s aktivní virtuální `.venv`):

```bash
PYTHONPATH=backend python backend/scripts/evaluate_user_test.py zaznam-uloh.csv
```

Záznam může být oddělený čárkami i středníky (český Excel, formát „CSV UTF-8“).

Skript vypíše:
- **Medián času po variantách.** Nedokončená úloha se řadí za všechny dokončené. Když medián padne na nedokončenou úlohu, je medián „nedokončeno“ a práh nesplněný.
- **Pokles mediánu A proti B** a vůči prahu 20 %.
- **Podíl správných odpovědí** po variantách a podmínku „bez horších odpovědí“: A ≥ B.
- Jednotlivé časy každé varianty, kolikrát účastník narazil na nechtěné téma (a kolikrát ho četl), srovnání A proti C a mediány po jazycích stránky.
- Kontrolu záznamu: odmítne neznámou variantu, chybějící čas u dokončené úlohy, jiné hodnocení odpovědi než 0 a 1, a také stejnou stránku dvakrát u jednoho účastníka.

Výsledek se zapíše do závěrečného vyhodnocení (ZF-35) včetně počtu účastníků a všech jednotlivých časů.

**Dabing** se vyhodnocuje zvlášť pro češtinu a angličtinu ze `zaznam-dabingu.csv`. Stačí jednoduché počty, například „spustil a zastavil sám 4 z 5“ nebo „srozumitelnost medián 4 z 5“. Skript na to není potřeba.

## 8. Co zatím brání úplnému testu dabingu

- **Hlas historické postavy zatím není** (ZF-26, ověření ochranných známek). Prototyp čte obecným hlasem systému. „Srovnání s běžným hlasem“ podle proposalu proto dnes znamená srovnání dvou obecných hlasů. **Návrh:** srovnání provést, až tým rozhodne ZF-26. Do té doby ho zapsat jako **neměřeno** a změřit, co jde:
  - samostatné spuštění a zastavení,
  - srozumitelnost v CS a EN,
  - pochopení označení „syntetický hlas“,
  - dobrovolné opakované použití.
- Shrnutí i čtení zmizí, když se popup zavře (stačí kliknout do stránky). Před dabingem moderátor shrnutí vytvoří znovu: Analyzovat a pak Shrnout. Spotřebuje to další požadavek.
- V pilotu se ověří, že český hlas nečte anglický text ([`../zf-31-vernost.md`](../zf-31-vernost.md), bod 9).
- Čtení skončí, když se popup zavře. Moderátor to účastníkovi řekne předem, aby ho to nepřekvapilo ([`../../voice-player.md`](../../voice-player.md)).
- Počítač pro test musí mít český i anglický hlas (macOS je má). Ověří se před sezením.

## 9. Před prvním účastníkem (kontrolní seznam)

- [x] Tým odsouhlasil varianty, časový limit, stránky T1–T3 a nechtěné téma pro každou stránku.
- [x] Shrnutí přes Gemini se s účastníky použije, klíč dodá Libuše a má zapnutou fakturaci (29. 11. 2026).
- [x] Klíč odpovědí ke každé stránce je hotový a potvrdil ho druhý hodnotitel.
- [ ] Na testovacím počítači běží backend s klíčem (shrnutí), rozšíření je načtené a hlasy CS i EN jsou dostupné. Pilotní sezení s členem týmu proběhlo a vyzkoušel se v něm i časový limit.
- [ ] Prohlížeč na testovacím počítači je v čistém profilu, bez osobních účtů a historie moderátora.
- [ ] Šablony záznamu jsou zkopírované mimo repozitář. Do repozitáře jde až anonymní vyplněný záznam.
