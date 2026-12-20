# SlayerLab: statystyki zbiorów treningowych

Statyczna strona po polsku (przełącznik EN) pokazująca, z czego SlayerLab uczy
modele: publiczne zbiory danych organizacji SlayerLab na Hugging Face z liczbą
wierszy, rozmiarem, językami, licencją, źródłami, datą zmiany i pobraniami
z 30 dni.

Autor: adgr3 (GitHub), adegier (Hugging Face).

## Skąd dane

Wyłącznie publiczne API Hugging Face, bez klucza i bez pobierania samych
zbiorów:

- `https://huggingface.co/api/datasets?author=SlayerLab&full=true` - lista
  zbiorów, opisy i metadane kart (języki, licencja, źródła, polubienia,
  pobrania z 30 dni, data zmiany),
- `https://datasets-server.huggingface.co/size?dataset=...` - liczba wierszy
  i rozmiar,
- `https://datasets-server.huggingface.co/info?dataset=...` - konfiguracje
  i podziały,
- `https://datasets-server.huggingface.co/statistics?dataset=...&config=...&split=...`
  - statystyki kolumn.

Skrypt trzyma odstęp co najmniej 3 s między zapytaniami i zatrzymuje się po
odpowiedzi 403/429. Czego źródło nie podaje, strona oznacza „brak danych" -
nic nie jest szacowane. Liczba tokenów pojawia się tylko wtedy, gdy podaje ją
karta zbioru (z cytatem).

## Odświeżanie

    node narzedzia/odswiez.js

Skrypt tworzy jeden plik `public/dane/zbiory.json`. Przy błędzie (brak sieci,
pusta odpowiedź, zmieniony format) nie rusza poprzedniej wersji pliku i kończy
się kodem wyjścia 1.

Opisy zbiorów (`public/dane/opisy.json`, po polsku i angielsku, do 120 znaków)
są utrzymywane ręcznie - skrypt ich nigdy nie zapisuje. Zbiory bez opisu
pokazują na stronie samą nazwę, a ich lista trafia do
`logi/brakujace_opisy.log`.

## Odświeżanie na żywo na stronie

Po otwarciu strony przeglądarka sama wykonuje **najwyżej jedno zapytanie** do
publicznego API Hugging Face (bez klucza):
`https://huggingface.co/api/datasets?author=SlayerLab`. Stamtąd bierze listę
zbiorów, liczbę pobrań (30 dni) i datę ostatniej zmiany; reszta danych
(wiersze, rozmiar, języki, licencja, statystyki) pochodzi z zapisanego
`public/dane/zbiory.json`.

- Zbiór z API, którego nie ma w zapisanych danych, jest pokazany samą nazwą
  w grupie „Nowe".
- Zbiór, którego API już nie zwraca, zostaje na stronie z oznaczeniem
  „brak w API HF" - nic nie jest usuwane po cichu.
- Gdy API nie odpowiada (np. 429 albo brak sieci), strona pokazuje zapisane
  dane, a podtytuł mówi, że odświeżenie się nie udało, i podaje powód.
- Podtytuł zawsze mówi, które dane są świeże (na żywo), a które zapisane,
  wraz z datą jednych i drugich.

## Testy

Bez sieci, na zapisanych próbkach odpowiedzi:

    node tests/test_odswiez.js
    node tests/test_strona.js
    node tests/test_na_zywo.js

## Podgląd strony

Otwórz `public/index.html` z serwera HTTP (np. `python -m http.server` w
katalogu `public`), bo strona wczytuje `dane/zbiory.json` i `dane/opisy.json`.
Zrzuty ekranu z przeglądu: `podglad/375.png` i `podglad/1280.png`.

## Licencja treści

Dane zbiorów należą do ich autorów; licencje podaje tabela przy każdym zbiorze.
Kod strony i skryptu: MIT.
