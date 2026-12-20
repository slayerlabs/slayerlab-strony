'use strict';

// Testy narzedzia/odswiez.js bez sieci: brak sieci, pusta odpowiedz,
// zmieniony format, STOP po 403/429, odstep miedzy zapytaniami i zapis JSON.
// Uruchomienie: node tests/test_odswiez.js

const fs = require('fs');
const os = require('os');
const path = require('path');
const o = require('../narzedzia/odswiez.js');

let przeszlo = 0;
let razem = 0;
const braki = [];

function sprawdz(warunek, opis) {
  razem += 1;
  if (warunek) {
    przeszlo += 1;
    console.log('OK   ' + opis);
  } else {
    braki.push(opis);
    console.log('BLAD ' + opis);
  }
}

function odpJson(dane, status) {
  const kod = status || 200;
  return { ok: kod === 200, status: kod, text: async function () { return JSON.stringify(dane); } };
}

function odpPusta(status) {
  const kod = status || 200;
  return { ok: kod === 200, status: kod, text: async function () { return ''; } };
}

const LISTA = [{
  id: 'SlayerLab/proba',
  lastModified: '2026-12-01T00:00:00.000Z',
  downloads: 5,
  likes: 1,
  description: 'Proba zbioru treningowego. Drugie zdanie bez liczb.',
  cardData: { pretty_name: 'Proba', language: ['pl'], license: 'mit', source_datasets: ['A/B'] }
}];
const SIZE = { size: { dataset: { num_rows: 120, num_bytes_parquet_files: 2048 } }, splits: [{ config: 'default', split: 'train' }] };
const INFO = { dataset_info: { default: { splits: { train: {} } } } };
const STAT = { num_examples: 120, statistics: [{ column_name: 'text' }] };

function odpowiedzNa(url, nadpisania) {
  const n = nadpisania || {};
  if (url === o.LISTA_URL) return n.lista ? n.lista() : odpJson(LISTA);
  if (url.indexOf('/size?') !== -1) return n.size ? n.size() : odpJson(SIZE);
  if (url.indexOf('/info?') !== -1) return n.info ? n.info() : odpJson(INFO);
  if (url.indexOf('/statistics?') !== -1) return n.statistics ? n.statistics() : odpJson(STAT);
  return odpJson({}, 404);
}

function fetchFalsz(nadpisania, zapis) {
  return function (url) {
    if (zapis) zapis.push({ url: url, czas: Date.now() });
    const odp = odpowiedzNa(url, nadpisania);
    if (odp instanceof Error) return Promise.reject(odp);
    return Promise.resolve(odp);
  };
}

function katalogTymczasowy() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'sl-zbiory-test-'));
}

function plikZPoprzednia(katalog) {
  const plik = path.join(katalog, 'zbiory.json');
  fs.writeFileSync(plik, 'POPRZEDNIA WERSJA', 'utf8');
  return plik;
}

async function oczekujBledu(obietnica) {
  try {
    await obietnica;
    return null;
  } catch (e) {
    return e;
  }
}

async function uruchom() {
  const katalog = katalogTymczasowy();
  const opcje = function (plik, nadpisania, zapis) {
    return {
      plik: plik,
      odstepMs: 0,
      cicho: true,
      opisyPlik: path.join(katalog, 'opisy.json'),
      logOpisow: path.join(katalog, 'brakujace_opisy.log'),
      fetchImpl: fetchFalsz(nadpisania, zapis)
    };
  };

  // 1. Poprawny przebieg: jeden JSON z policzonymi polami.
  const plik1 = path.join(katalog, 'dobry.json');
  const dane = await o.odswiezPlik(opcje(plik1));
  const zapisany = JSON.parse(fs.readFileSync(plik1, 'utf8'));
  sprawdz(dane.zbiorow === 1 && zapisany.zbiorow === 1, 'poprawny przebieg: zapisano 1 zbior');
  sprawdz(zapisany.zbiory[0].wiersze === 120 && zapisany.zbiory[0].rozmiar_bajtow === 2048,
    'poprawny przebieg: wiersze i rozmiar z size');
  sprawdz(JSON.stringify(zapisany.zbiory[0].jezyki) === '["pl"]' && zapisany.zbiory[0].licencja === 'mit',
    'poprawny przebieg: jezyki i licencja z karty');
  sprawdz(JSON.stringify(zapisany.zbiory[0].zrodla) === '["A/B"]', 'poprawny przebieg: zrodla z karty');
  sprawdz(zapisany.zbiory[0].statystyki && zapisany.zbiory[0].statystyki.kolumny[0] === 'text',
    'poprawny przebieg: statystyki z /statistics');
  sprawdz(zapisany.zbiory[0].tokeny === null, 'poprawny przebieg: brak liczby tokenow bez cytatu z karty');

  // 2. Brak sieci: blad, poprzednia wersja pliku zostaje.
  const plik2 = plikZPoprzednia(katalog);
  const bladSieci = await oczekujBledu(o.odswiezPlik(opcje(plik2, {
    lista: function () { return new Error('ENOTFOUND brak sieci'); }
  })));
  sprawdz(bladSieci !== null, 'brak sieci: zglasza blad');
  sprawdz(fs.readFileSync(plik2, 'utf8') === 'POPRZEDNIA WERSJA', 'brak sieci: poprzednia wersja pliku bez zmian');

  // 3. Pusta odpowiedz: blad, poprzednia wersja pliku zostaje.
  const plik3 = plikZPoprzednia(katalog);
  const bladPusty = await oczekujBledu(o.odswiezPlik(opcje(plik3, { lista: function () { return odpPusta(); } })));
  sprawdz(bladPusty !== null && /pusta odpowiedz/.test(bladPusty.message), 'pusta odpowiedz: zglasza blad');
  sprawdz(fs.readFileSync(plik3, 'utf8') === 'POPRZEDNIA WERSJA', 'pusta odpowiedz: poprzednia wersja pliku bez zmian');

  // 4. Zmieniony format: odpowiedz to nie lista.
  const plik4 = plikZPoprzednia(katalog);
  const bladFormat = await oczekujBledu(o.odswiezPlik(opcje(plik4, {
    lista: function () { return odpJson({ zbiory: 'inny format' }); }
  })));
  sprawdz(bladFormat !== null && /nie lista/.test(bladFormat.message), 'zmieniony format: zglasza blad');
  sprawdz(fs.readFileSync(plik4, 'utf8') === 'POPRZEDNIA WERSJA', 'zmieniony format: poprzednia wersja pliku bez zmian');

  // 5. Pozycja bez id i pusta lista.
  const bladBezId = await oczekujBledu(o.odswiezPlik(opcje(path.join(katalog, 'x.json'), {
    lista: function () { return odpJson([{ nazwa: 'bez id' }]); }
  })));
  sprawdz(bladBezId !== null && /bez id/.test(bladBezId.message), 'zmieniony format: pozycja bez id');
  const bladPustaLista = await oczekujBledu(o.odswiezPlik(opcje(path.join(katalog, 'y.json'), {
    lista: function () { return odpJson([]); }
  })));
  sprawdz(bladPustaLista !== null && /pusta odpowiedz/.test(bladPustaLista.message), 'pusta lista zbiorow: zglasza blad');

  // 6. STOP po 403: zadnych dalszych zapytan.
  const zapis403 = [];
  const plik6 = plikZPoprzednia(katalog);
  const bladStop = await oczekujBledu(o.odswiezPlik(opcje(plik6, {
    lista: function () { return odpJson({}, 403); }
  }, zapis403)));
  sprawdz(bladStop !== null && /STOP/.test(bladStop.message), '403: STOP z bledem');
  sprawdz(zapis403.length === 1, '403: tylko jedno zapytanie');
  sprawdz(fs.readFileSync(plik6, 'utf8') === 'POPRZEDNIA WERSJA', '403: poprzednia wersja pliku bez zmian');

  // 7. Odstep miedzy zapytaniami (4 zapytania: lista, size, info, statistics).
  const czasy = [];
  const opcjeOdstep = opcje(path.join(katalog, 'odstep.json'), {}, czasy);
  opcjeOdstep.odstepMs = 30;
  await o.odswiezPlik(opcjeOdstep);
  const odstepy = czasy.slice(1).map(function (z, i) { return z.czas - czasy[i].czas; });
  sprawdz(czasy.length === 4 && odstepy.every(function (d) { return d >= 25; }),
    'odstep: co najmniej 25 ms miedzy 4 zapytaniami (ustawiono 30 ms)');

  // 8. Liczba tokenow tylko z karty, z cytatem.
  const tokeny = o.wyciagnijTokeny('v0.2.6 stable · 3,108,752 documents · 6.65B tokens (tiktoken proxy) · 27 sources');
  sprawdz(tokeny !== null && tokeny.tekst === '6.65B tokens' && /6.65B tokens/.test(tokeny.cytat),
    'tokeny: liczba i cytat z karty');
  sprawdz(o.wyciagnijTokeny('Korpus bez zadnej liczby') === null, 'tokeny: brak w karcie - null');

  // 9. Opis jednym zdaniem i liczenie brakow.
  sprawdz(o.opisJednymZdaniem('  Pierwsze zdanie. Drugie zdanie. ') === 'Pierwsze zdanie.',
    'opis: pierwsze zdanie bez spacji na brzegach');
  sprawdz(o.opisJednymZdaniem('   ') === null, 'opis: pusty tekst - null');
  const brakiPol = o.policzBraki([
    { opis: 'x', wiersze: 1, jezyki: ['pl'], zrodla: [], tokeny: null, statystyki: null },
    { opis: null, wiersze: null, jezyki: [], zrodla: [], tokeny: null, statystyki: null }
  ]);
  sprawdz(brakiPol.opis === 1 && brakiPol.wiersze === 1 && brakiPol.jezyki === 1 && brakiPol.zrodla === 2,
    'braki: liczone pola bez danych');

  // 10. Cytat o tokenach przycięty na granicach słów.
  const dlugi = 'Opis korpusu z roznymi szczegolami, per-record provenance this time. ' +
    '16.58B unique tokens (GoLLeM V32k tokenizer, liczony na probce) oraz reszta zdania.';
  const cytat = o.wyciagnijTokeny(dlugi);
  const slowa = cytat ? cytat.cytat.replace(/^…|…$/g, '').trim().split(/\s+/) : [];
  const pierwsze = slowa[0];
  const ostatnie = slowa[slowa.length - 1];
  sprawdz(cytat !== null && /16\.58B/.test(cytat.tekst), 'cytat: liczba tokenow z karty');
  sprawdz(cytat && (dlugi.indexOf(pierwsze) === 0 || dlugi.indexOf(' ' + pierwsze) !== -1),
    'cytat: pierwsze slowo jest cale');
  sprawdz(cytat && (dlugi.lastIndexOf(ostatnie) === dlugi.length - ostatnie.length ||
    dlugi.indexOf(ostatnie + ' ') !== -1), 'cytat: ostatnie slowo jest cale');

  // 11. Odswiezanie nie kasuje opisow; zbior bez opisu trafia do logu.
  const opisyPlik = path.join(katalog, 'opisy.json');
  const logPlik = path.join(katalog, 'brakujace_opisy.log');
  const opisyTresc = JSON.stringify({ 'SlayerLab/proba': { pl: 'Opis', en: 'Description' } }, null, 2) + '\n';
  fs.writeFileSync(opisyPlik, opisyTresc, 'utf8');

  await o.odswiezPlik(opcje(path.join(katalog, 'z-opisami.json')));
  sprawdz(fs.readFileSync(opisyPlik, 'utf8') === opisyTresc, 'opisy: odswiezanie nie zmienia opisy.json');
  const log1 = fs.readFileSync(logPlik, 'utf8');
  sprawdz(/bez opisu w opisy\.json: 0/.test(log1) && log1.indexOf('SlayerLab/proba') === -1,
    'opisy: komplet - lista w logu pusta');

  const LISTA_NOWY = LISTA.concat([{
    id: 'SlayerLab/nowy',
    lastModified: '2026-12-01T00:00:00.000Z',
    downloads: 0,
    likes: 0,
    description: 'Nowy zbior. Opis.',
    cardData: {}
  }]);
  await o.odswiezPlik(opcje(path.join(katalog, 'z-nowym.json'), {
    lista: function () { return odpJson(LISTA_NOWY); }
  }));
  const log2 = fs.readFileSync(logPlik, 'utf8').split('\n');
  sprawdz(log2.indexOf('SlayerLab/nowy') !== -1 && log2.indexOf('SlayerLab/proba') === -1,
    'opisy: nowy zbior bez opisu trafia do listy w logu');
  sprawdz(fs.readFileSync(opisyPlik, 'utf8') === opisyTresc,
    'opisy: opisy.json nadal bez zmian po nowym zbiorze');

  fs.rmSync(katalog, { recursive: true, force: true });
  console.log('');
  console.log('testy ' + przeszlo + ' z ' + razem);
  if (braki.length) {
    console.log('nieudane: ' + braki.join('; '));
    process.exitCode = 1;
  }
}

uruchom().catch(function (e) {
  console.error('BLAD testow: ' + e.stack);
  process.exitCode = 1;
});
