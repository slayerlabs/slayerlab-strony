'use strict';

// Testy strony (punkty 2-5 rundy 2): grupy zbiorow, opisy z opisy.json,
// karty tylko z danymi, braki na dole, cytaty i liczby po polsku.
// Bez sieci, na zapisanych danych i malych przykladach.
// Uruchomienie: node tests/test_strona.js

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
const PLIK_OPISOW = path.join(__dirname, '..', 'public', 'dane', 'opisy.json');
const dane = JSON.parse(fs.readFileSync(PLIK_DANYCH, 'utf8'));
const opisy = JSON.parse(fs.readFileSync(PLIK_OPISOW, 'utf8'));
const zbiory = dane.zbiory;

// --- male zastepcze DOM -------------------------------------------------

function elem(tag) {
  return {
    tag: tag,
    children: [],
    className: '',
    textContent: '',
    attributes: {},
    style: {},
    appendChild: function (c) { this.children.push(c); return c; },
    setAttribute: function (k, v) { this.attributes[k] = String(v); },
    getAttribute: function (k) { return this.attributes[k]; }
  };
}

function falszywyDokument() {
  return { createElement: elem };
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

function renderuj(daneWej, opisyWej) {
  const korzen = elem('div');
  app.rysujTresc(falszywyDokument(), korzen, daneWej || dane, opisyWej || opisy);
  return korzen;
}

function rozmiarKlucz(z) {
  return typeof z.rozmiar_bajtow === 'number' ? z.rozmiar_bajtow : -Infinity;
}

function zbiorWgId(id) {
  return zbiory.filter(function (z) { return z.id === id; })[0];
}

function kartaDla(id, opisyWej) {
  const korzen = renderuj({ zbiorow: 1, zbiory: [zbiorWgId(id)], braki: {} }, opisyWej);
  return znajdz(korzen, function (e) { return e.className === 'karta'; })[0];
}

// --- punkt 2: grupy ------------------------------------------------------

function testyGrup() {
  const grupy = app.grupuj(zbiory);
  const wszystkie = [];
  Object.keys(grupy).forEach(function (g) { grupy[g].forEach(function (z) { wszystkie.push(z.id); }); });
  sprawdz(wszystkie.length === zbiory.length && new Set(wszystkie).size === zbiory.length,
    'grupy: kazdy zbior dokladnie w jednej grupie (' + zbiory.length + ')');

  app.GRUPY.forEach(function (g) {
    const lista = grupy[g];
    let ok = true;
    for (let i = 1; i < lista.length; i += 1) {
      if (rozmiarKlucz(lista[i - 1]) < rozmiarKlucz(lista[i])) ok = false;
    }
    sprawdz(ok, 'grupy: ' + g + ' od najwiekszego (' + lista.length + ' zbiorow)');
  });

  sprawdz(app.grupaZbioru(zbiorWgId('SlayerLab/polish-dynaword')) === 'pl',
    'grupy: Polish DynaWord to teksty polskie');
  sprawdz(app.grupaZbioru(zbiorWgId('SlayerLab/minimal-en-corpus-5b')) === 'mieszane',
    'grupy: Minimal EN Corpus to teksty angielskie');
  sprawdz(app.grupaZbioru(zbiorWgId('SlayerLab/slayer1b-sft-mix-v3')) === 'odpowiedzi',
    'grupy: sft-mix-v3 to dane do uczenia odpowiedzi');
  sprawdz(app.grupaZbioru(zbiorWgId('SlayerLab/tokenizers')) === 'pomocnicze',
    'grupy: tokenizers to dane pomocnicze');
  sprawdz(app.grupaZbioru(zbiorWgId('SlayerLab/sub150run-ivme-20b-v3')) === 'przygotowaniu',
    'grupy: sub150run (PREPARING) to sekcja przygotowanych');

  sprawdz(app.grupaZbioru({ id: 'Nowy/a', jezyki: ['pl'], wiersze: 5 }) === 'pl',
    'grupy: nowy zbior pl bez wpisu -> teksty polskie');
  sprawdz(app.grupaZbioru({ id: 'Nowy/b', jezyki: ['en'], wiersze: 5 }) === 'mieszane',
    'grupy: nowy zbior en bez wpisu -> teksty angielskie');
  sprawdz(app.grupaZbioru({ id: 'Nowy/c', jezyki: ['pl'], wiersze: 0 }) === 'przygotowaniu',
    'grupy: nowy zbior z 0 wierszy -> przygotowaniu');
  sprawdz(app.grupaZbioru({ id: 'Nowy/d', jezyki: [], wiersze: 5 }) === 'pomocnicze',
    'grupy: nowy zbior bez jezykow -> pomocnicze');

  const przyklad = [
    { id: 'X/maly', nazwa: 'Maly', rozmiar_bajtow: 5, wiersze: 1, jezyki: [] },
    { id: 'X/duzy', nazwa: 'Duzy', rozmiar_bajtow: 50, wiersze: 1, jezyki: [] },
    { id: 'X/brak', nazwa: 'Brak', rozmiar_bajtow: null, wiersze: 1, jezyki: [] }
  ];
  const g = app.grupuj(przyklad).pomocnicze.map(function (z) { return z.id; });
  sprawdz(g.join(',') === 'X/duzy,X/maly,X/brak', 'grupy: sortowanie po rozmiarze, bez rozmiaru na koncu');

  const korzen = renderuj();
  const sekcje = korzen.children.filter(function (c) { return /(^| )grupa( |$)/.test(c.className); });
  const klucze = sekcje.map(function (c) {
    const m = c.className.match(/grupa-(\w+)/);
    return m ? m[1] : '?';
  });
  const oczekiwane = app.GRUPY.filter(function (g2) { return grupy[g2].length; }).concat(['przygotowaniu']);
  sprawdz(klucze.join(',') === oczekiwane.join(','),
    'grupy na stronie: kolejnosc ' + oczekiwane.join(', '));
  const przyg = sekcje[sekcje.length - 1];
  sprawdz(przyg.tag === 'details' && przyg.getAttribute('open') === undefined,
    'grupy: sekcja przygotowanych to zwinięte details');
  sprawdz(przyg.children.filter(function (c) { return c.className === 'siatka'; })[0]
    .children.length === grupy.przygotowaniu.length,
    'grupy: w zwiniętej sekcji wszystkie ' + grupy.przygotowaniu.length + ' kart');
}

// --- punkt 3: opisy ------------------------------------------------------

function testyOpisow() {
  const ids = new Set(zbiory.map(function (z) { return z.id; }));
  const zle = Object.keys(opisy).filter(function (id) { return !ids.has(id); });
  sprawdz(zle.length === 0, 'opisy: kazdy wpis dotyczy istniejacego zbioru');

  const bezKarty = zbiory.filter(function (z) { return !z.opis; }).map(function (z) { return z.id; });
  const brakujace = zbiory.filter(function (z) { return z.opis && !opisy[z.id]; }).map(function (z) { return z.id; });
  sprawdz(brakujace.length === 0,
    'opisy: kazdy zbior z opisem w karcie ma wpis (' + zbiory.length + ' zbiorow, bez karty: ' + bezKarty.length + ')');

  let zaDlugie = [];
  let puste = [];
  let zleKlucze = [];
  Object.keys(opisy).forEach(function (id) {
    const w = opisy[id];
    const klucze = Object.keys(w).sort().join(',');
    if (klucze !== 'en,pl') zleKlucze.push(id);
    ['pl', 'en'].forEach(function (j) {
      if (!w[j] || !w[j].trim()) puste.push(id + '/' + j);
      else if (w[j].length > 120) zaDlugie.push(id + '/' + j + ' (' + w[j].length + ')');
    });
  });
  sprawdz(zleKlucze.length === 0, 'opisy: wpis to dokladnie {pl, en}');
  sprawdz(puste.length === 0, 'opisy: kazdy wpis ma pl i en');
  sprawdz(zaDlugie.length === 0, 'opisy: kazdy opis do 120 znakow' + (zaDlugie.length ? ': ' + zaDlugie.join('; ') : ''));

  const nazwiska = ['Słota', 'Wikieł', 'Sieczka', 'Styła', 'Ogrodzki', 'Puzio', 'Kuśmierski'];
  const zNazwiskiem = [];
  Object.keys(opisy).forEach(function (id) {
    nazwiska.forEach(function (n) {
      if (opisy[id].pl.indexOf(n) !== -1 || opisy[id].en.indexOf(n) !== -1) zNazwiskiem.push(id + ': ' + n);
    });
  });
  sprawdz(zNazwiskiem.length === 0, 'opisy: bez nazwisk' + (zNazwiskiem.length ? ': ' + zNazwiskiem.join('; ') : ''));

  const kartaBezOpisu = kartaDla('SlayerLab/gollem-ui-mirror', {});
  sprawdz(znajdz(kartaBezOpisu, function (e) { return e.className === 'opis'; }).length === 0,
    'opisy: zbior bez opisu pokazuje sama nazwe');

  const kartaZOpisem = kartaDla('SlayerLab/polish-dynaword');
  const opisEl = znajdz(kartaZOpisem, function (e) { return e.className === 'opis'; })[0];
  sprawdz(opisEl && tekst(opisEl) === opisy['SlayerLab/polish-dynaword'].pl,
    'opisy: karta pokazuje polski opis z opisy.json');
  app.ustawJezyk('en');
  const kartaEn = kartaDla('SlayerLab/polish-dynaword');
  const opisEn = znajdz(kartaEn, function (e) { return e.className === 'opis'; })[0];
  sprawdz(opisEn && tekst(opisEn) === opisy['SlayerLab/polish-dynaword'].en,
    'opisy: przelacznik EN daje angielski opis');
  app.ustawJezyk('pl');

  const pary = Object.keys(app.TEKSTY.pl).sort().join(',') === Object.keys(app.TEKSTY.en).sort().join(',');
  sprawdz(pary, 'opisy: TEKSTY pl i en maja te same klucze');
}

// --- punkt 4: karta tylko z danymi --------------------------------------

function testyKart() {
  const bezLicencji = kartaDla('SlayerLab/gollem-v5-arcmix-9b');
  const etykiety = znajdz(bezLicencji, function (e) { return e.tag === 'dt'; }).map(tekst);
  sprawdz(etykiety.indexOf('licencja') === -1, 'karty: brak licencji nie jest pokazany (arc-mix)');
  sprawdz(etykiety.indexOf('rozmiar') === -1 && etykiety.indexOf('wiersze') === -1,
    'karty: brak rozmiaru i wierszy nie jest pokazany');

  const pustaKarta = kartaDla('SlayerLab/gollem-ui-mirror');
  const etykietyPuste = znajdz(pustaKarta, function (e) { return e.tag === 'dt'; }).map(tekst);
  sprawdz(etykietyPuste.indexOf('języki') === -1 && etykietyPuste.indexOf('licencja') === -1,
    'karty: karta bez jezykow i licencji pokazuje tylko pola z danymi');

  sprawdz(app.nazwaLicencji('other (per-component)') === 'różne, zależnie od źródła',
    'karty: other (...) jako "różne, zależnie od źródła"');
  sprawdz(app.nazwaLicencji('mit') === 'mit', 'karty: zwykla licencja bez zmian');

  const goLLeM = zbiorWgId('SlayerLab/gollem-corpus-16b-pl');
  const pola = app.polaKarty(goLLeM).map(function (p) { return p.etykieta; });
  sprawdz(pola.indexOf('kolumny') === -1 && pola.indexOf('konfiguracja') === -1,
    'karty: kolumny i konfiguracja nie sa na karcie');
  const linie = app.szczegolyKarty(goLLeM).join(' | ');
  sprawdz(/konfiguracja: default/.test(linie) && /kolumny \(8\)/.test(linie),
    'karty: kolumny i konfiguracja sa w szczegolach');

  const braki = app.brakiLista(dane.braki);
  sprawdz(braki.length > 0 && braki.every(function (b, i) {
    return b.ile > 0 && (i === 0 || braki[i - 1].ile >= b.ile);
  }), 'karty: braki tylko niezerowe, od najwiekszego (' + braki.length + ' pol)');
  const zrodla = braki.filter(function (b) { return b.pole === 'zrodla'; })[0];
  sprawdz(zrodla && zrodla.ile === dane.braki.zrodla, 'karty: liczba brakow zrodel z danych (' + (zrodla ? zrodla.ile : '?') + ')');

  const korzen = renderuj();
  const brakiEl = korzen.children[korzen.children.length - 1];
  sprawdz(/braki/.test(brakiEl.className), 'karty: sekcja brakow jest na dole');
  const brakiTekst = tekst(brakiEl);
  const n = dane.zbiorow;
  sprawdz(brakiTekst.indexOf('źródła: ' + dane.braki.zrodla + ' z ' + n) !== -1,
    'karty: "źródła: N z M" w sekcji brakow');
  const brakiUl = znajdz(brakiEl, function (e) { return e.tag === 'ul'; })[0];
  sprawdz(brakiUl && brakiUl.children.length === braki.length,
    'karty: kazde pole z brakami ma linie na dole');

  const bezOpisu = kartaDla('SlayerLab/gollem-ui-mirror', {});
  sprawdz(tekst(bezOpisu).indexOf('brak danych') === -1,
    'karty: nigdzie nie ma placeholdera "brak danych"');
}

// --- punkt 5: cytaty i liczby -------------------------------------------

function testyCytatow() {
  sprawdz(app.formatujTokeny('16.58B unique tokens') === '16,58 mld tokenów',
    'liczby: 16.58B -> 16,58 mld tokenów');
  sprawdz(app.formatujTokeny('500M tokens') === '500 mln tokenów', 'liczby: 500M -> 500 mln tokenów');
  sprawdz(app.formatujTokeny('7.153B retained tokens') === '7,153 mld tokenów',
    'liczby: 7.153B -> 7,153 mld tokenów');
  sprawdz(app.formatujTokeny('3 mld token') === '3 mld tokenów', 'liczby: polska karta 3 mld tokenów');
  sprawdz(app.formatujTokeny('Tokens: 1 911 918 958').replace(/\u00a0/g, ' ') === '1 911 918 958 tokenów',
    'liczby: duza liczba bez jednostki');
  sprawdz(app.formatujTokeny('tekst bez liczb tokenow') === null, 'liczby: brak liczby -> null');
  sprawdz(app.formatujLiczbe(3108752).replace(/\u00a0/g, ' ') === '3 108 752',
    'liczby: polskie separatory tysiecy');
  sprawdz(app.formatujRozmiar(32639455195) === '32,6 GB', 'liczby: rozmiar z przecinkiem (32,6 GB)');
  app.ustawJezyk('en');
  sprawdz(app.formatujTokeny('16.58B unique tokens') === '16.58B tokens', 'liczby: wersja EN');
  app.ustawJezyk('pl');

  sprawdz(app.czyscCytat('…abc def ghi jk…') === '…def ghi…', 'cytat: obcina uciete brzegi');
  sprawdz(app.czyscCytat('abc def ghi') === 'abc def ghi', 'cytat: bez wielokropka bez zmian');
  sprawdz(app.czyscCytat('…abc def') === '…def', 'cytat: ucięty tylko poczatek');
  sprawdz(app.czyscCytat('abc def…') === 'abc…', 'cytat: ucięty tylko koniec');

  let zle = [];
  zbiory.forEach(function (z) {
    if (!z.tokeny || !z.tokeny.cytat) return;
    const oryginal = z.tokeny.cytat;
    const czysty = app.czyscCytat(oryginal);
    const slowa = czysty.replace(/^…|…$/g, '').trim().split(/\s+/);
    const pierwsze = slowa[0];
    const ostatnie = slowa[slowa.length - 1];
    const startOk = oryginal.indexOf(pierwsze) === 0 || oryginal.indexOf(' ' + pierwsze) !== -1;
    const koniecOk = oryginal.lastIndexOf(ostatnie) === oryginal.length - ostatnie.length ||
      oryginal.indexOf(ostatnie + ' ') !== -1;
    const liczba = (z.tokeny.tekst.match(/\d[\d\s.,]*/) || [''])[0].trim();
    if (!startOk || !koniecOk || (liczba && czysty.indexOf(liczba) === -1)) {
      zle.push(z.id + ' (' + czysty + ')');
    }
  });
  sprawdz(zle.length === 0, 'cytat: kazde slowo na brzegu jest cale i zawiera liczbe' + (zle.length ? ': ' + zle.join('; ') : ''));

  const goLLeM = zbiorWgId('SlayerLab/gollem-corpus-16b-pl');
  const karta = kartaDla('SlayerLab/gollem-corpus-16b-pl');
  const szczegoly = znajdz(karta, function (e) { return e.tag === 'details'; })[0];
  sprawdz(szczegoly && tekst(szczegoly).indexOf('cytat z karty o tokenach') !== -1,
    'cytat: jest w szczegolach');
  const bezSzczegolow = { textContent: '', children: karta.children.filter(function (c) { return c !== szczegoly; }) };
  sprawdz(tekst(bezSzczegolow).indexOf(goLLeM.tokeny.cytat) === -1,
    'cytat: nie ma go poza szczegolami');
}

{
  const czesci = app.polaKarty(zbiorWgId('SlayerLab/slayer-pl-8x3b')).map(function (p) { return p.etykieta; });
  sprawdz(czesci.indexOf('tokeny') === -1, 'tokeny: liczba na kazda czesc nie udaje liczby calego zbioru');
}
testyGrup();
testyOpisow();
testyKart();
testyCytatow();

console.log('');
console.log('testy ' + przeszlo + ' z ' + razem);
if (nieudane.length) {
  console.log('nieudane: ' + nieudane.join('; '));
  process.exitCode = 1;
}
