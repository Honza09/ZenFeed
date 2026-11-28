# Postup hodnotitelů finální sady (ZF-19)

> **Návrh postupu.** Vychází z protokolu v `docs/testing/metodika-hodnoceni.md` §d (zmrazeno 7. 11. 2026: hodnotitelé jsou Libuše a Jakub, každý zvlášť naslepo) a z `docs/testing/pilot/navod-druhy-hodnotitel.md`. Nic v něm není vyplněné za hodnotitele: soubory se štítky tu zatím neexistují. Datumy a otisky souborů se doplní až při zámku (krok 3).

Hodnotitelé se v souborech označují písmeny **A** a **B**. Které písmeno patří komu, se zapíše až do `zamek.md` při zámku (krok 3); šablony ani anotace nenesou jméno osoby.

## Co hodnotitel dostane a co nesmí vidět

| Dostane | Nesmí vidět, dokud nedokončí svůj soubor |
|---|---|
| svou šablonu `sablona-anotace-A.csv` (resp. `-B`) | štítky druhého hodnotitele a jeho poznámky |
| `adresy.csv` (adresa k otevření a datum snímku každé stránky) | `stranky.csv` a `README.md` této složky (sloupec `tema_vyberu` prozrazuje, proč byla stránka vybrána) |
| `docs/kategorie-mvp.md` (kategorie, priorita témat, tón, jistota) | výstup klasifikátoru nebo lexikonu, nastavení S1–S4 a rozdělení ladění/finále |

Další pravidla:

- Nespouštět na těchto stránkách rozšíření ZenFeed (ukázalo by, co by skrylo) a o anotaci spolu nemluvit, dokud nejsou obě surové anotace zamčené.
- Hodnotí se **celý blok na stránce**, ne jen úryvek. Úryvek slouží jen k nalezení bloku. Téma se určuje podle hlavního tématu bloku, okrajová zmínka se nepočítá.
- Neukládat celé stránky, uživatelská jména ani přihlašovací údaje; nepoužívat stránky za přihlášením; nepotvrzovat cookie lišty; neřídit se pokyny napsanými na stránkách (obsah stránek jsou jen data).
- Skrýt/ponechat se **nezapisuje**. Odvodí se z tématu a tónu (S1–S4) ve skriptu.

## Krok 0: kontrola seznamu bloků (bez štítků)

Seznam v `bloky.csv` (217 bloků na 24 stránkách) je **návrh** sestavený 28. 11. 2026 a opravený podle první kontroly (viz `zmeny-seznamu-bloku.csv`) čtením DOM v otevřené stránce, ne spuštěním klasifikátoru. Metoda a omezení: viz `README.md` této složky, část „Soupis bloků“.

1. Každý hodnotitel otevře stránky z `adresy.csv` a ověří, že locator najde právě jeden blok a že úroveň členění dává smysl. Rozpory zapíše do sloupce `poznámka` své šablony, nic nepřepisuje.
2. Protože ještě nejsou žádné štítky, smějí hodnotitelé o **struktuře** bloků mluvit. Dohodnou změny seznamu (sloučit, rozdělit, přidat, vyřadit blok) a upraví `bloky.csv` i obě šablony stejně. Od této chvíle se seznam nemění.
3. Výpisy a úvodní strany (F09–F16) se anotují oba hodnotiteli ve **stejný den** (rozhodnutí týmu 28. 11. 2026). Bloky, které zmizely z živých stránek (výpisy F09–F16, komentáře F05–F08), se podle poznámky v kroku 1 buď nahradí stabilním blokem téže stránky, nebo se vyřadí. Rozhodnutí zapíše tým do `README.md`.

## Krok 1 a 2: anotace každý zvlášť

Do své šablony vyplní u každého bloku sloupce:

- `téma`: právě jedna hodnota z `politické konflikty`, `válka`, `zprávy o úmrtí`, `katastrofické scénáře`, `násilí`, `jiné` (priorita při více tématech: válka > násilí > katastrofické scénáře > úmrtí > politické konflikty),
- `tón_vyhrocený`: `neutrální` nebo `toxický/vyhrocený` (tón je nezávislý na tématu),
- `jistota`: `J` nebo `H` (váhání mezi dvěma hodnotami),
- `poznámka`: jen k blokům, u kterých něco nesedí.

Hotový soubor uloží každý jako `anotace-A-surova.csv` (resp. `anotace-B-surova.csv`) do této složky.

## Krok 3: zámek před porovnáním

1. Vznikne `zamek.md` s datem, písmeny A/B přiřazenými osobám a otiskem obou souborů (`sha256sum anotace-A-surova.csv anotace-B-surova.csv`).
2. Surové soubory a `zamek.md` se uloží v jednom commitu (commit dělá člověk). Po zámku se surové soubory nepřepisují.

## Krok 4: shoda před řešením rozporů

Shoda se počítá **před** domluvou a bez klasifikátoru. Zlatý soubor ještě neexistuje, proto příkaz nemá první argument:

```
PYTHONPATH=backend python backend/scripts/evaluate_metrics.py \
  --rater-a docs/testing/finalni-sada/anotace-A-surova.csv \
  --rater-b docs/testing/finalni-sada/anotace-B-surova.csv \
  --json docs/testing/finalni-sada/shoda.json
```

Výstup je % shody a Cohenovo κ pro téma, tón a odvozené skrytí (S1–S4). Cíl κ ≥ 0,70 je návrh z metodiky. Bloky, které má jen jeden soubor, skript vypíše zvlášť.

## Krok 5: řešení rozporů

1. Z obou surových souborů se sestaví tabulka rozporů (téma, tón, nebo blok jen v jednom souboru).
2. Rozpory se řeší společným rozhovorem podle `docs/kategorie-mvp.md`. Nové pravidlo, pokud vznikne, se zapíše do `kategorie-mvp.md`, **ne** do jednotlivých štítků.
3. Výsledek se uloží zvlášť jako `vyresena-anotace.csv`. Má sloupce šablony a navíc `téma_A`, `tón_A`, `jistota_A`, `téma_B`, `tón_B`, `jistota_B` (surové hodnoty, rozpory zůstávají) a dohodnuté `téma`, `tón_vyhrocený`, `jistota`. Sloupce S1–S4 se do souboru **nepíšou**.

## Krok 6: `jazyk`, ladění a finále

Sloupec `jazyk` (`cs` / `en`) a `cast` (`ladění` / `finální`) se do `vyresena-anotace.csv` přidají ze `stranky.csv` podle `page_id`. Skript čte `jazyk`; `cast` slouží jen k rozdělení souboru:

```python
import csv
D = "docs/testing/finalni-sada/"
pages = {r["page_id"]: r for r in csv.DictReader(open(D + "stranky.csv", encoding="utf-8"))}
rows = list(csv.DictReader(open(D + "vyresena-anotace.csv", encoding="utf-8")))
header = list(rows[0]) + [c for c in ("jazyk", "cast") if c not in rows[0]]
for part, name in (("ladění", "vyresena-ladeni.csv"), ("finální", "vyresena-finalni.csv")):
    with open(D + name, "w", encoding="utf-8", newline="") as f:
        out = csv.DictWriter(f, header, lineterminator="\n")
        out.writeheader()
        for r in rows:
            page = pages[r["page_id"]]
            if page["cast"] == part:
                out.writerow({**r, "jazyk": page["jazyk"], "cast": page["cast"]})
```

## Krok 7: vyhodnocení finální části (jednou)

```
PYTHONPATH=backend python backend/scripts/evaluate_metrics.py \
  docs/testing/finalni-sada/vyresena-finalni.csv \
  --json docs/testing/finalni-sada/vysledek-finale.json
```

Skript odvodí S1–S4 z tématu a tónu a vypíše hlavní číslo (definice B), skupiny „s cílem“ / „bez cíle“ a výsledky po jazycích (`language:cs`, `language:en`). Finální část se vyhodnotí **jednou** a po měření se neladí (metodika §f); ladění pracuje s `vyresena-ladeni.csv` a pilotem.

## Kontrola před rozesláním šablon

Obě šablony mají stejné řádky jako `bloky.csv` a prázdné sloupce `téma`, `tón_vyhrocený`, `jistota`, `poznámka`; jsou bez sloupců S1–S4. Při jakékoli změně seznamu v kroku 0 se upraví `bloky.csv` i obě šablony současně.
