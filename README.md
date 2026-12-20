# Strony SlayerLab

Kod trzech prostych stron o pracy SlayerLab. Każda działa na Hugging Face bez serwera i korzysta tylko z publicznych danych.

| Strona | Co pokazuje | Kod |
|---|---|---|
| [SlayerLab na żywo](https://huggingface.co/spaces/SlayerLab/slayerlab-na-zywo) | ostatnie zmiany, treningi, braki w arenie, pobrania | [`na-zywo`](na-zywo) |
| [Dziennik eksperymentów](https://huggingface.co/spaces/SlayerLab/slayerlab-dziennik) | co sprawdziliśmy i co z tego wyszło, także próby nieudane | [`dziennik`](dziennik) |
| [Z czego uczą się modele](https://huggingface.co/spaces/SlayerLab/slayerlab-zbiory) | publiczne zbiory danych SlayerLab: rozmiar, języki, licencje, pobrania | [`zbiory`](zbiory) |

## Testy

Potrzebny jest tylko Node.js:

```
node na-zywo/tests/test.js
node dziennik/tests/test_odnosniki.js
node zbiory/tests/test_strona.js
```

Zmiana w tym repozytorium nie trafia sama na Hugging Face. Pliki strony trzeba tam wgrać osobno.

## Autor

[adgr3](https://github.com/adgr3) na GitHubie, [adegier](https://huggingface.co/adegier) na Hugging Face.
