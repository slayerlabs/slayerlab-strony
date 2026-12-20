'use strict';

// Testy odswiezania na zywo w public/app.js na atrapie API Hugging Face:
// dobra odpowiedz, blad 429, brak sieci, nowy zbior, usuniety zbior.
// Kazdy przypadek sprawdza tez, ze idzie najwyzej jedno zapytanie.
// Bez sieci. Uruchomienie: node tests/test_na_zywo.js

const fs = require('fs');
const path = require('path');
const app = require('../public/app.js');

let przeszlo = 0;
let razem = 0;
const nieudane = [];

function sprawdz(warunek, opis) {
  razem += 1;
  if (warunek) {
    przeszlo += 1;
    console.log('OK   ' + opis);
  } else {
    nieudane.push(opis);
    console.log('BLAD ' + opis);
  }
}

const PLIK_DANYCH = path.join(__dirname, '..', 'public', 'dane', 'zbiory.json');
const zapisane = JSON.parse(fs.readFileSync(PLIK_DANYCH, 'utf8'));

function kopia(x) { return JSON.parse(JSON.stringify(x)); }

// --- zastepczy DOM (jak w test_strona.js) i atrapa API -------------------

function elem(tag) {
  const e = {
    tag: tag,
    children: [],
    className: '',
    attributes: {},
    style: {},
    hidden: false,
    appendChild: function (c) { this.children.push(c); return c; },
    setAttribute: function (k, v) { this.attributes[k] = String(v); },
    getAttribute: function (k) { return this.attributes[k]; }
  };
  // Jak w prawdziwym DOM: ustawienie textContent czysci dzieci.
  Object.defineProperty(e, 'textContent', {
    get: function () { return e.__tekst || ''; },
    set: function (v) {
      e.__tekst = String(v);
      if (v === '') e.children = [];
    }
  });
  return e;
}

function falszywyDokument() {
  const elementy = {};
  ['tytul', 'podtytul', 'jezyk-pl', 'jezyk-en', 'stopka-tlumaczenie', 'stopka-dane', 'tresc', 'komunikat']
    .forEach(function (id) { elementy[id] = elem('div'); });
  return {
    title: '',
    documentElement: elem('html'),
    createElement: elem,
    getElementById: function (id) { return elementy[id] || null; },
    elementy: elementy
  };
}

function tekst(e) {
  let s = e.textContent || '';
  for (let i = 0; i < e.children.length; i += 1) s += ' ' + tekst(e.children[i]);
  return s.replace(/\s+/g, ' ').trim();
}

function znajdz(e, warunek, wynik) {
  const lista = wynik || [];
  if (warunek(e)) lista.push(e);
  e.children.forEach(function (c) { znajdz(c, warunek, lista); });
  return lista;
}

function odpJson(dane, status) {
  const kod = status || 200;
  return { ok: kod === 200, status: kod, json: async function () { return dane; } };
}

function atrapaFetch(odpowiedz, zapis) {
  return function (url) {
    if (zapis) zapis.push(url);
    if (odpowiedz instanceof Error) return Promise.reject(odpowiedz);
    return Promise.resolve(odpowiedz);
  };
}

// Kazdy test zaczyna od swiezej kopii zapisanych danych i czystego stanu.
function przygotuj() {
  const doc = falszywyDokument();
  app.ustawDane(kopia(zapisane));
  app.resetujNaZywo();
  app.ustawJezyk('pl');
  return doc;
}

// Lista w formacie API: kazdy zapisany zbior, pola nadpisane przez "popraw".
function listaApi(popraw) {
  const lista = zapisane.zbiory.map(function (z) {
    return {
      id: z.id,
      downloads: typeof z.pobrania30d === 'number' ? z.pobrania30d : 0,
      lastModified: z.zmieniono
    };
  });
  return popraw ? popraw(lista) : lista;
}

function karty(korzen) {
  return znajdz(korzen, function (e) { return e.className === 'karta'; });
}

function znaczniki(korzen) {
  return znajdz(korzen, function (e) { return e.className === 'znacznik'; });
}

function grupyNowe(korzen) {
  return znajdz(korzen, function (e) { return e.className === 'grupa grupa-nowe'; });
}

async function uruchom() {
  // --- scalNaZywo: czysta funkcja ----------------------------------------

  {
    const lista = listaApi(function (l) {
      l[0].downloads = 123456;
      l[0].lastModified = '2026-12-20T11:00:00.000Z';
      return l;
    });
    const scalone = app.scalNaZywo(zapisane, lista);
    sprawdz(scalone.zbiory.length === zapisane.zbiory.length,
      'scal: liczba zbiorow bez zmian (' + zapisane.zbiory.length + ')');
    sprawdz(scalone.zbiory[0].pobrania30d === 123456, 'scal: pobrania z API');
    sprawdz(scalone.zbiory[0].zmieniono === '2026-12-20T11:00:00.000Z', 'scal: data zmiany z API');
    sprawdz(scalone.zbiory[0].wiersze === zapisane.zbiory[0].wiersze, 'scal: reszta pol z zapisanych danych');
    sprawdz(scalone.nowe.length === 0, 'scal: brak nowych przy tej samej liscie');
    sprawdz(zapisane.zbiory[0].pobrania30d !== 123456, 'scal: nie zmienia wejscia');
  }

  // --- dobra odpowiedz API ----------------------------------------------

  {
    const doc = przygotuj();
    const zapis = [];
    const lista = listaApi(function (l) { l[0].downloads = 123456; return l; });
    const wynik = await app.pobierzNaZywo(doc, atrapaFetch(odpJson(lista), zapis));
    sprawdz(wynik.stan === 'ok', 'dobra odpowiedz: stan ok');
    sprawdz(zapis.length === 1, 'dobra odpowiedz: dokladnie jedno zapytanie');
    sprawdz(zapis[0] === app.adresApi(), 'dobra odpowiedz: zapytanie do publicznego API HF');
    sprawdz(/na żywo/.test(doc.elementy.podtytul.textContent),
      'dobra odpowiedz: podtytul mowi o danych na zywo');
    sprawdz(doc.elementy.podtytul.textContent.indexOf('zapisane') !== -1,
      'dobra odpowiedz: podtytul mowi tez o zapisanych danych');
    sprawdz(karty(doc.elementy.tresc).length === zapisane.zbiory.length,
      'dobra odpowiedz: wszystkie karty sa na stronie');
    sprawdz(znaczniki(doc.elementy.tresc).length === 0, 'dobra odpowiedz: brak znacznikow usunietych');
    sprawdz(grupyNowe(doc.elementy.tresc).length === 0, 'dobra odpowiedz: brak grupy Nowe');
  }

  // --- blad 429 ---------------------------------------------------------

  {
    const doc = przygotuj();
    const zapis = [];
    const wynik = await app.pobierzNaZywo(doc, atrapaFetch(odpJson({ error: 'limit' }, 429), zapis));
    sprawdz(wynik.stan === 'blad', '429: stan blad');
    sprawdz(zapis.length === 1, '429: dokladnie jedno zapytanie');
    sprawdz(/HTTP 429/.test(doc.elementy.podtytul.textContent), '429: podtytul podaje powod (HTTP 429)');
    sprawdz(karty(doc.elementy.tresc).length === zapisane.zbiory.length,
      '429: strona nadal pokazuje zapisane dane');
    sprawdz(znaczniki(doc.elementy.tresc).length === 0, '429: nic nie oznaczono jako usuniete');
  }

  // --- brak sieci -------------------------------------------------------

  {
    const doc = przygotuj();
    const zapis = [];
    const wynik = await app.pobierzNaZywo(doc, atrapaFetch(new Error('ENOTFOUND brak sieci'), zapis));
    sprawdz(wynik.stan === 'blad', 'brak sieci: stan blad');
    sprawdz(zapis.length === 1, 'brak sieci: jedna proba zapytania');
    sprawdz(/brak połączenia/.test(doc.elementy.podtytul.textContent),
      'brak sieci: podtytul mowi o braku polaczenia');
    sprawdz(karty(doc.elementy.tresc).length === zapisane.zbiory.length,
      'brak sieci: zapisane dane zostaja na stronie');
  }

  // --- nowy zbior w API, ktorego nie ma w zapisanych danych --------------

  {
    const doc = przygotuj();
    const zapis = [];
    const lista = listaApi(function (l) {
      l.push({ id: 'SlayerLab/nowy-zbior', downloads: 3, lastModified: '2026-12-20T00:00:00.000Z' });
      return l;
    });
    await app.pobierzNaZywo(doc, atrapaFetch(odpJson(lista), zapis));
    const sekcje = grupyNowe(doc.elementy.tresc);
    sprawdz(sekcje.length === 1, 'nowy zbior: jest grupa Nowe');
    const pozycje = sekcje.length ? znajdz(sekcje[0], function (e) { return e.tag === 'li'; }) : [];
    sprawdz(pozycje.length === 1 && tekst(pozycje[0]) === 'SlayerLab/nowy-zbior',
      'nowy zbior: sama nazwa w grupie Nowe');
    sprawdz(karty(doc.elementy.tresc).length === zapisane.zbiory.length,
      'nowy zbior: karty zapisanych bez zmian');
  }

  // --- zbior, ktorego API juz nie zwraca ---------------------------------

  {
    const doc = przygotuj();
    const zapis = [];
    const usuniety = zapisane.zbiory[0].id;
    const lista = listaApi(function (l) {
      return l.filter(function (r) { return r.id !== usuniety; });
    });
    await app.pobierzNaZywo(doc, atrapaFetch(odpJson(lista), zapis));
    const wszystkie = karty(doc.elementy.tresc);
    sprawdz(wszystkie.length === zapisane.zbiory.length,
      'usuniety zbior: nadal na stronie (' + zapisane.zbiory.length + ')');
    const kartaUsunieta = wszystkie.filter(function (k) { return tekst(k).indexOf(usuniety) !== -1; })[0];
    sprawdz(Boolean(kartaUsunieta) &&
      znajdz(kartaUsunieta, function (e) { return e.className === 'znacznik'; }).length === 1,
      'usuniety zbior: oznaczony, nie usuniety po cichu');
    sprawdz(znaczniki(doc.elementy.tresc).length === 1, 'usuniety zbior: tylko jeden znacznik');
  }

  console.log('');
  console.log('testy ' + przeszlo + ' z ' + razem);
  if (nieudane.length) {
    console.log('nieudane: ' + nieudane.join('; '));
    process.exitCode = 1;
  }
}

uruchom().catch(function (e) {
  console.error('BLAD testow: ' + e.stack);
  process.exitCode = 1;
});


