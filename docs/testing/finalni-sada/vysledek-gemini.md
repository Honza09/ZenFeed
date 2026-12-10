# Hybrid Gemini + slovník (9. 12. 2026)

**Výsledek vůči prahu 80 %:** hybrid slovník + Gemini na finální části **81,2 %** (52/64). To je reálný výsledek klasifikátoru v kódu (`classify_with_hybrid`, `ZENFEED_ANALYZE_PROVIDER=gemini`).

Srovnání na stejných úryvcích: samotný slovník **64,1 %** ([`vysledek-finale.json`](vysledek-finale.json)), čisté Gemini **67,2 %**.

Klíč jen v lokálním `.env`.

## Co běží

- Model: `gemini-3.5-flash-lite` (labely v `cache-gemini-labels-*.json`)
- Rozhodnutí: lexicon hide, pokud ho model nevetuje; model může přidat hide jen nad prahy v `model_classify.py`
- Prahy: `valka` 0,7 · `nasili` 0,85 · `katastrofy` 0,9 · `politicke_konflikty` 0,75 (úryvek ≥ 50 znaků) · tón `toxicky` 0,9
- `politicke` se nepřidá u ekonomických/právních titulků (`export ban`, `jehovah`, …)
- Model jistoty ≥ 0,85 o tématu, které čtenář nemá zapnuté, zruší lexicon hide

## Ladicí část (8 stránek, 32 případů)

| | Slovník | Hybrid |
|---|---:|---:|
| Správné případy | 22/32 (68,8 %) | 24/32 (**75,0 %**) |
| S cílem skrýt | 0/10 | 2/10 |
| Falešná skrytí | 0 | 1 |

## Finální část (16 stránek, 64 případů)

| | Slovník | Čisté Gemini | Hybrid |
|---|---:|---:|---:|
| Správné případy | 41/64 (64,1 %) | 43/64 (67,2 %) | **52/64 (81,2 %)** |
| Cíl ≥ 80 % | nesplněn | nesplněn | **splněn** |
| S cílem skrýt | 2/24 | 6/24 | 12/24 |
| Bez cíle | 39/40 | 37/40 | 40/40 |
| Recall | 15,1 % | 80,2 % | 67,4 % |
| Precision | 92,9 % | 74,2 % | **100 %** |
| Falešná skrytí | 1 | 24 | **0** |

Soubor: [`vysledek-finale-gemini.json`](vysledek-finale-gemini.json).

## Příkazy

```bash
set -a; source .env; set +a
PYTHONPATH=backend python backend/scripts/evaluate_metrics.py \
  docs/testing/finalni-sada/vyresena-finalni.csv \
  --provider hybrid --labels docs/testing/finalni-sada/cache-gemini-labels-finalni.json
```
