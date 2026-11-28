# Zámek surových anotací ZF-19

Datum a čas zámku: 28. 11. 2026, večer (Europe/Prague). Seznam bloků: 215 bloků (po vyřazení F06-B015 a F14-B008, viz `README.md` a `zmeny-seznamu-bloku.csv`).

## Hodnotitelé

- **A:** LLM agent (Claude Sonnet 5.5) v roli hodnotitele A, samostatná relace. Popis v `anotace-A-surova.provenance.md`.
- **B:** LLM agent (Claude Sonnet 5.5) v roli hodnotitele B, samostatná relace nezávislá na A. Popis v `anotace-B-surova.provenance.md`.

Obě anotace vznikly 28. 11. 2026 večer, živé výpisy a úvodní strany F09–F16 v jednom sezení téhož dne. Shodu A × B je třeba popisovat jako shodu dvou běhů modelu v rolích hodnotitelů, ne jako shodu dvou lidí.

## Otisky (SHA-256)

```
17d7df1d2212c74e7433648db5a51353dadcacbe1a53c7e052a49513d1289d6e  anotace-A-surova.csv
837e7b805ed6e6575412ff61b864c7618b59c83460f76ba553131da04c4bc293  anotace-B-surova.csv
```

Kontrola: `sha256sum anotace-A-surova.csv anotace-B-surova.csv` ve složce `docs/testing/finalni-sada/`.

Po zámku se surové soubory nepřepisují. Teprve nyní se počítá shoda A × B (krok 4 postupu).
