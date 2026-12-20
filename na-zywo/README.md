---
title: SlayerLab na żywo
sdk: static
app_file: index.html
---

# SlayerLab na żywo

Statyczna strona dla Hugging Face Space: pokazuje, co SlayerLab publikuje na
Hugging Face tu i teraz. Bez bibliotek z zewnątrz, bez budowania, bez danych z
prywatnych repozytoriów.

## Co pokazuje

1. Ostatni ruch w organizacji i ile godzin temu.
2. Oś ostatnich 30 dni - słupek na dzień: nowe lub zmienione modele, zbiory
   danych, strony (Space) i zapisy treningu. Kliknięcie dnia filtruje listę.
3. Ostatnie zmiany zwykłym językiem (nazwa, autor, kiedy, link), domyślnie 10
   pozycji z przyciskiem „pokaż więcej”; serie podobnych zmian z jednego dnia
   są złączone w jeden wiersz z rozwinięciem.
4. Treningi: te z ruchem w ostatnich 3 dniach, a wcześniejsze zwinięte -
   ostatni zapis treningu, ostatni krok i strata z publicznych logów.
5. Puste pola areny: tabela najczęstszych braków i zwinięta lista modeli;
   wynik obecny w leaderboardzie jest oznaczony „jest w leaderboardzie”.
6. Pobrania z ostatnich 30 dni - 10 najpopularniejszych repozytoriów.

## Skąd dane

Przeglądarka czytelnika pobiera wyłącznie publiczne dane:

- `https://huggingface.co/api/models?author=SlayerLab&limit=500&full=true`
  (tak samo `datasets` i `spaces`),
- `https://huggingface.co/spaces/SlayerLab/post-training-arena/raw/main/data.json`,
- `https://huggingface.co/spaces/SlayerLab/leaderboard-pl/raw/main/results.json`,
- końcówki publicznych logów treningowych repozytoriów z „checkpoints” w nazwie
  (zapytania zakresowe `Range`, bez pobierania wag).

Strona wykonuje najwyżej 12 zapytań do Hugging Face na jedno odświeżenie
(limit API to 500 na 5 minut). Gdy źródło nie odpowie, sekcja pokazuje
„nie udało się pobrać”, a reszta strony działa dalej.

## Codzienne odświeżanie

Nieobowiązkowe: strona i tak pobiera dane przy otwarciu. Przebieg `node narzedzia/odswiez.js`:

1. pobiera te same publiczne dane z API Hugging Face (bez klucza),
2. sprawdza je: odpowiedź niepusta i we właściwym formacie, daty poprawne,
   liczba pozycji nie spadła o ponad 20% wobec poprzedniego udanego przebiegu,
3. buduje katalog `public/` (gotowa zawartość Space: strona oraz
   `dane/stan.json` z datą i `dane/snapshot.json` z danymi),
4. przy błędzie nie rusza `public/` – zostaje poprzednia wersja.

Strona pokazuje datę ostatniej udanej aktualizacji, a po 48 godzinach
ostrzeżenie. Po dwóch kolejnych porażkach powstaje `stan/ALARM.md` i kod
wyjścia 3. Katalogi `public/`, `stan/` i `logi/` są robocze
(poza repozytorium).

## Języki

Domyślnie polski, przełącznik na angielski w nagłówku.

## Testy

Bez sieci, na zapisanych próbkach odpowiedzi:

    node tests/test.js
    node tests/test_odswiez.js

Jedna próba z prawdziwą siecią (opcjonalna):

    node tests/test.js --live
