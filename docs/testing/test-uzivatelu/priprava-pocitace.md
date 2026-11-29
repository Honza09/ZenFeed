# Příprava testovacího počítače (ZF-33)

Postup pro macOS. Dělá se jednou před pilotem; body 2 a 6 se opakují před každým sezením. Heslo, klíč ani jiné tajné údaje nikam do repozitáře nepatří.

## 1. Kód a závislosti
V Terminálu:

```bash
cd /Users/mpmp/ZenFeed
git branch --show-current
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements-dev.txt
```

Druhý příkaz vypíše větev; zapiš ji do poznámek k testu.

## 2. Klíč a server
Jen pokud tým rozhodl, že se shrnutí s účastníky použije.

1. Klíč na <https://aistudio.google.com/apikey> musí patřit projektu **se zapnutou fakturací** (u klíče nesmí stát „Free tier“). Je to výjimka pro tento test; pokyn v `.env.example` fakturaci nepřipojovat platí jinak dál. Klíč patří jen do `.env`.
2. `cp -n .env.example .env`
3. `open -e .env`, za `ZENFEED_AI_API_KEY=` vlož klíč, `ZENFEED_ANALYZE_PROVIDER=lexicon` nech, ulož.
4. Spusť `bash tests/extension/run-demo.sh` (se zapnutým `.venv`). Má vypsat `Summary: key found in .env`. Okno nech otevřené; ukončíš ho Ctrl+C.

## 3. Čistý profil Chrome
1. V Chrome vpravo nahoře ikona profilu → **Přidat** → pokračovat bez účtu, název „ZenFeed test“.
2. V tomto profilu nic nepřihlašuj a neimportuj záložky ani historii.
3. Vypni oznámení počítače (režim Nerušit).

## 4. Rozšíření
1. V testovacím profilu otevři `chrome://extensions`.
2. Zapni **Režim pro vývojáře**.
3. **Načíst rozbalené** → složka `/Users/mpmp/ZenFeed/extension`.
4. Ikona puzzle → připni ZenFeed.

## 5. Hlasy
1. Nastavení systému → Zpřístupnění → Mluvený obsah → Systémový hlas → správa hlasů.
2. Ověř, že je stažený český hlas (například Zuzana) a anglický (například Daniel).
3. Na `http://127.0.0.1:8765/demo.html` analyzuj, shrň česky a přehraj, potom totéž anglicky.

## 6. Před každým sezením
- Server běží a `http://127.0.0.1:8000/health` ukazuje `"analyze_provider":"lexicon"`.
- Přepínače v popupu jsou vypnuté.
- Anonymní okno (Cmd+Shift+N) není otevřené. Pro úlohu C ho otevři, jdi na <https://chatgpt.com> a nepřihlašuj se.

## Spotřeba a limity
Jedno sezení spotřebuje přibližně 3 až 6 požadavků na shrnutí (ukázka, úloha A, dabing, případná druhá řeč a opakování). To je odhad. Požadavky se účtují; útratu a limity zkontroluj v AI Studiu před sezením a po pilotu. Po skončení testu fakturaci vypni, pokud ji nepotřebuješ.
