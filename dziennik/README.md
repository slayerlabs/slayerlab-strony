# SlayerLab - dziennik eksperymentów

Publiczna lista „co sprawdziliśmy i co z tego wyszło": krótkie wpisy z pytaniem,
metodą, wynikiem z liczbą i niepewnością oraz wnioskiem. Wyniki nieudane są
wpisywane tak samo jak udane - to też wiedza.

## Pliki

- `dziennik.json` - wszystkie wpisy (źródło prawdy),
- `schemat.json` - schemat JSON wpisów,
- `index.html`, `style.css`, `app.js` - prosta strona z wyszukiwaniem i filtrem
  „nieudane",
- `dziennik.js` - kopia danych dla strony
  (dzięki temu strona działa też z pliku, bez serwera).

## Zasady wpisów

Jeden wpis to jeden eksperyment. Pola: `pytanie`, `co_zrobiono`, `wynik`,
`niepewnosc`, `wniosek`, `udalo_sie` (tak / nie / nie wiadomo), `data`,
`publiczny_dowod` (link albo null). Liczby wpisujemy dosłownie ze źródła, bez
zaokrąglania i bez przeliczania. W wpisach nie ma ścieżek dysku, nazw kont,
kosztów ani danych osobowych.

## Strona

Otwórz `index.html` (działa też bez serwera, bo dane są w `dziennik.js`).
Filtry: pole „Szukaj", lista wyniku, lista dziedziny i skrót „tylko nieudane".
