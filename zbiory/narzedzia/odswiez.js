'use strict';

// Odswiezanie danych strony "SlayerLab: statystyki zbiorow treningowych".
// Czyta wylacznie publiczne API Hugging Face (bez klucza, bez pobierania
// samych zbiorow), trzyma odstep co najmniej 3 s miedzy zapytaniami i
// zatrzymuje sie po odpowiedzi 403/429. Tworzy jeden plik JSON; przy bledzie
// zostaje poprzednia wersja pliku.
//
// Uruchomienie: node narzedzia/odswiez.js [--plik <sciezka>] [--odstep <ms>] [--cicho]

const fs = require('fs');
const path = require('path');

const LISTA_URL = 'https://huggingface.co/api/datasets?author=SlayerLab&full=true';
const USLUGA = 'https://datasets-server.huggingface.co';
const ODSTEP_MS = 3000;
const LIMIT_CZASU_MS = 90000;
const PLIK_DOMYSLNY = path.join(__dirname, '..', 'public', 'dane', 'zbiory.json');
const OPISY_NAZWA = 'opisy.json';
const LOG_OPISOW = path.join(__dirname, '..', 'logi', 'brakujace_opisy.log');

const KODY_STOP = [403, 429];

function spac(ms) {
  return new Promise(function (gotowe) { setTimeout(gotowe, ms); });
}

function komunikat(opcje, tekst) {
  if (!opcje || !opcje.cicho) console.log(tekst);
}

// Kolejka zapytan: kazde nastepne zapytanie czeka co najmniej "odstep"
// od poprzedniego, niezaleznie od tego, ile trwalo poprzednie.
function zrobKolejke(odstepMs) {
  let ostatnie = 0;
  return async function czekaj() {
    const teraz = Date.now();
    const doOdczekania = ostatnie + odstepMs - teraz;
    if (doOdczekania > 0) await spac(doOdczekania);
    ostatnie = Date.now();
  };
}

async function zapytaj(url, oczekuj, opcje, ponowiono) {
  const f = (opcje && opcje.fetchImpl) || (typeof fetch === 'function' ? fetch : null);
  if (!f) throw new Error('brak fetch w tej wersji Node');
  if (oczekuj) await oczekuj();
  komunikat(opcje, 'GET ' + url);
  const ustawienia = {
    headers: { Accept: 'application/json', 'User-Agent': 'slayerlab-zbiory-odswiezanie/1' }
  };
  if (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) {
    ustawienia.signal = AbortSignal.timeout(LIMIT_CZASU_MS);
  }
  const odp = await f(url, ustawienia);
  const status = odp ? odp.status : 0;
  if (KODY_STOP.indexOf(status) !== -1) {
    const e = new Error('STOP: serwer odpowiedzial ' + status + ' - koncze bez zapisu (' + url + ')');
    e.status = status;
    e.stop = true;
    throw e;
  }
  if (status >= 500 && !ponowiono) {
    return zapytaj(url, oczekuj, opcje, true);
  }
  if (!odp || !odp.ok) {
    const e = new Error('HTTP ' + status + ': ' + url);
    e.status = status;
    throw e;
  }
  const tresc = await odp.text();
  if (!tresc || !tresc.trim()) {
    const e = new Error('pusta odpowiedz: ' + url);
    e.pusta = true;
    throw e;
  }
  try {
    return JSON.parse(tresc);
  } catch (e) {
    const blad = new Error('odpowiedz to nie JSON: ' + url);
    blad.format = true;
    throw blad;
  }
}

function czystyTekst(tekst) {
  return String(tekst || '').replace(/\s+/g, ' ').trim();
}

// Sprawdza format listy zbiorow; zwraca tylko pola, ktorych uzywamy.
function normalizujListe(surowa) {
  if (!Array.isArray(surowa)) {
    throw new Error('lista zbiorow: odpowiedz to nie lista (jest ' + typeof surowa + ')');
  }
  if (!surowa.length) throw new Error('lista zbiorow: pusta odpowiedz');
  const zle = [];
  const dobre = [];
  surowa.forEach(function (x, i) {
    if (!x || typeof x !== 'object' || typeof x.id !== 'string' || !x.id) {
      zle.push(i);
      return;
    }
    dobre.push(x);
  });
  if (zle.length) {
    throw new Error('lista zbiorow: ' + zle.length + ' pozycji bez id (np. ' + zle.slice(0, 5).join(', ') + ')');
  }
  return dobre;
}

// Jedno zdanie z karty: pierwsze zdanie opisu, dluzsze niz 300 znakow
// ucinamy na granicy slowa.
function opisJednymZdaniem(opis) {
  const tekst = czystyTekst(opis);
  if (!tekst) return null;
  const zdania = tekst.split(/(?<=[.!?])\s+/);
  let wynik = zdania[0] || tekst;
  if (wynik.length > 300) {
    wynik = wynik.slice(0, 297);
    const ostatniaSpacja = wynik.lastIndexOf(' ');
    if (ostatniaSpacja > 200) wynik = wynik.slice(0, ostatniaSpacja);
    wynik = wynik.replace(/[,;:\s]+$/, '') + '…';
  }
  return wynik;
}

const WZORY_TOKENOW = [
  /(\d[\d\s.,]*)\s*(?:B|M|bn|mld|mln|billion|million)\s*(?:[\w-]+\s+)?tokens?/i,
  /tokens?:\s*(\d[\d\s.,]*)/i,
  /(\d[\d\s.,]*)\s*(?:mld|mln)\s+token(?:ow|ów)/i,
  /token(?:ow|ów):\s*(\d[\d\s.,]*)/i
];

// Liczba tokenow wylacznie wtedy, gdy podaje ja karta - z cytatem.
// Cytat jest przycięty na granicach słów, zeby nie kończył się uciętym słowem.
function wyciagnijTokeny(opis) {
  const tekst = czystyTekst(opis);
  if (!tekst) return null;
  for (const wzor of WZORY_TOKENOW) {
    const m = tekst.match(wzor);
    if (!m) continue;
    const koniecTrafienia = m.index + m[0].length;
    let start = Math.max(0, m.index - 40);
    if (start > 0) {
      const sp = tekst.indexOf(' ', start);
      start = sp !== -1 && sp < m.index ? sp + 1 : m.index;
    }
    let koniec = Math.min(tekst.length, koniecTrafienia + 20);
    if (koniec < tekst.length) {
      const sp = tekst.lastIndexOf(' ', koniec);
      koniec = sp > koniecTrafienia ? sp : koniecTrafienia;
    }
    const cytat = (start > 0 ? '…' : '') + tekst.slice(start, koniec).trim() + (koniec < tekst.length ? '…' : '');
    return { tekst: czystyTekst(m[0]), cytat: cytat };
  }
  return null;
}

function jezykiZ(x) {
  const c = x.cardData || {};
  const lista = Array.isArray(c.language) ? c.language : [];
  return lista.filter(function (j) { return typeof j === 'string'; }).sort();
}

function licencjaZ(x) {
  const c = x.cardData || {};
  if (typeof c.license !== 'string' || !c.license) return null;
  return c.license_name ? c.license + ' (' + c.license_name + ')' : c.license;
}

function zrodlaZ(x) {
  const c = x.cardData || {};
  const lista = Array.isArray(c.source_datasets) ? c.source_datasets : [];
  return lista.filter(function (s) { return typeof s === 'string'; });
}

async function bezpiecznie(fn) {
  try {
    return { dane: await fn(), blad: null };
  } catch (e) {
    if (e && e.stop) throw e;
    return { dane: null, blad: e.message };
  }
}

function pierwszyPodzial(wielkosc, info) {
  const zWielkosci = wielkosc && Array.isArray(wielkosc.splits) ? wielkosc.splits[0] : null;
  if (zWielkosci && zWielkosci.config && zWielkosci.split) {
    return { config: zWielkosci.config, split: zWielkosci.split };
  }
  const mapa = info && info.dataset_info;
  if (mapa && typeof mapa === 'object') {
    for (const klucz of Object.keys(mapa)) {
      const wpis = mapa[klucz];
      const podzialy = wpis && wpis.splits;
      if (podzialy && typeof podzialy === 'object') {
        const split = Object.keys(podzialy)[0];
        if (split) return { config: wpis.config_name || klucz, split: split };
      }
    }
  }
  return null;
}

function zbiorZVielkosci(wielkosc) {
  const d = wielkosc && wielkosc.size && wielkosc.size.dataset;
  if (!d) return { wiersze: null, rozmiar: null };
  const rozmiar = typeof d.num_bytes_parquet_files === 'number'
    ? d.num_bytes_parquet_files
    : (typeof d.num_bytes_original_files === 'number' ? d.num_bytes_original_files : null);
  return {
    wiersze: typeof d.num_rows === 'number' ? d.num_rows : null,
    rozmiar: rozmiar
  };
}

function podsumujStatystyki(stat, podzial) {
  if (!stat || !Array.isArray(stat.statistics) || !stat.statistics.length) return null;
  return {
    config: podzial ? podzial.config : null,
    split: podzial ? podzial.split : null,
    przykladow: typeof stat.num_examples === 'number' ? stat.num_examples : null,
    kolumny: stat.statistics.map(function (s) { return s.column_name; }).filter(Boolean)
  };
}

async function zbierzZbior(x, kolejka, opcje) {
  const id = x.id;
  const adres = USLUGA;
  const uwagi = [];
  const wielkosc = await bezpiecznie(function () {
    return zapytaj(adres + '/size?dataset=' + encodeURIComponent(id), kolejka, opcje);
  });
  if (wielkosc.blad) uwagi.push('size: ' + wielkosc.blad);
  const info = await bezpiecznie(function () {
    return zapytaj(adres + '/info?dataset=' + encodeURIComponent(id), kolejka, opcje);
  });
  if (info.blad) uwagi.push('info: ' + info.blad);
  const podzial = pierwszyPodzial(wielkosc.dane, info.dane);
  let stat = { dane: null, blad: null };
  if (podzial) {
    stat = await bezpiecznie(function () {
      return zapytaj(adres + '/statistics?dataset=' + encodeURIComponent(id) +
        '&config=' + encodeURIComponent(podzial.config) +
        '&split=' + encodeURIComponent(podzial.split), kolejka, opcje);
    });
    if (stat.blad) uwagi.push('statistics: ' + stat.blad);
  } else {
    uwagi.push('statistics: brak konfiguracji/podzialu w size/info');
  }
  const liczby = zbiorZVielkosci(wielkosc.dane);
  const c = x.cardData || {};
  const opis = czystyTekst(x.description);
  return {
    id: id,
    nazwa: typeof c.pretty_name === 'string' && c.pretty_name ? c.pretty_name : id.split('/').pop(),
    opis: opisJednymZdaniem(x.description),
    wiersze: liczby.wiersze,
    rozmiar_bajtow: liczby.rozmiar,
    jezyki: jezykiZ(x),
    licencja: licencjaZ(x),
    zrodla: zrodlaZ(x),
    zmieniono: typeof x.lastModified === 'string' ? x.lastModified : null,
    pobrania30d: typeof x.downloads === 'number' ? x.downloads : null,
    polubienia: typeof x.likes === 'number' ? x.likes : null,
    tokeny: wyciagnijTokeny(opis),
    statystyki: podsumujStatystyki(stat.dane, podzial),
    link: 'https://huggingface.co/datasets/' + id,
    uwagi: uwagi
  };
}

const POLA_LICZONE = ['opis', 'wiersze', 'rozmiar_bajtow', 'jezyki', 'licencja', 'zrodla', 'zmieniono', 'pobrania30d', 'tokeny', 'statystyki'];

function policzBraki(zbiory) {
  const braki = {};
  let razem = 0;
  for (const pole of POLA_LICZONE) {
    let n = 0;
    for (const z of zbiory) {
      const w = z[pole];
      if (w === null || w === undefined || (Array.isArray(w) && !w.length)) n += 1;
    }
    braki[pole] = n;
    razem += n;
  }
  braki.razem = razem;
  return braki;
}

async function zbierzDane(opcje) {
  const ustawienia = opcje || {};
  const kolejka = zrobKolejke(typeof ustawienia.odstepMs === 'number' ? ustawienia.odstepMs : ODSTEP_MS);
  const lista = await zapytaj(LISTA_URL, kolejka, ustawienia);
  const surowe = normalizujListe(lista);
  komunikat(ustawienia, 'zbiorow do opisania: ' + surowe.length);
  const zbiory = [];
  for (const x of surowe) {
    zbiorowDoOpisania(x.id);
    zbiory.push(await zbierzZbior(x, kolejka, ustawienia));
  }
  zbiory.sort(function (a, b) { return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0); });
  return {
    wygenerowano: new Date().toISOString(),
    zrodla: {
      lista: LISTA_URL,
      usluga: USLUGA
    },
    zbiorow: zbiory.length,
    braki: policzBraki(zbiory),
    zbiory: zbiory
  };
}

function zbiorowDoOpisania(id) {
  if (!zbiorowDoOpisania.licznik) zbiorowDoOpisania.licznik = 0;
  zbiorowDoOpisania.licznik += 1;
  console.log('(' + zbiorowDoOpisania.licznik + ') ' + id);
}

function zapiszJson(plik, dane) {
  const katalog = path.dirname(plik);
  fs.mkdirSync(katalog, { recursive: true });
  const tmp = plik + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(dane, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, plik);
}

// Opisy zbiorow (opisy.json) sa utrzymywane recznie i ten skrypt ich NIGDY
// nie zapisuje. Nowe zbiory bez opisu trafiaja tylko do listy w logu.
function sprawdzOpisy(zbiory, opcje) {
  const ustawienia = opcje || {};
  const opisyPlik = ustawienia.opisyPlik ||
    path.join(path.dirname(ustawienia.plik || PLIK_DOMYSLNY), OPISY_NAZWA);
  const logPlik = ustawienia.logOpisow || LOG_OPISOW;
  let opisy = null;
  let blad = null;
  try {
    opisy = JSON.parse(fs.readFileSync(opisyPlik, 'utf8'));
  } catch (e) {
    if (e.code !== 'ENOENT') blad = e.message;
  }
  const brakujace = [];
  for (const z of zbiory) {
    const w = opisy && opisy[z.id];
    if (!w || !w.pl || !w.en) brakujace.push(z.id);
  }
  const linie = ['# ' + new Date().toISOString() + ' - zbiory bez opisu w opisy.json: ' + brakujace.length];
  if (blad) linie.push('# uwaga: nie udalo sie odczytac ' + opisyPlik + ': ' + blad);
  for (const id of brakujace) linie.push(id);
  fs.mkdirSync(path.dirname(logPlik), { recursive: true });
  fs.writeFileSync(logPlik, linie.join('\n') + '\n', 'utf8');
  return brakujace;
}

function czytajArgumenty(lista) {
  const wynik = { plik: PLIK_DOMYSLNY, odstepMs: ODSTEP_MS, cicho: false };
  for (let i = 0; i < lista.length; i += 1) {
    if (lista[i] === '--plik' && lista[i + 1]) { wynik.plik = path.resolve(lista[i + 1]); i += 1; }
    else if (lista[i] === '--odstep' && lista[i + 1]) { wynik.odstepMs = Number(lista[i + 1]) || 0; i += 1; }
    else if (lista[i] === '--cicho') wynik.cicho = true;
  }
  return wynik;
}

async function odswiezPlik(opcje) {
  const dane = await zbierzDane(opcje);
  zapiszJson(opcje.plik, dane);
  const brakujace = sprawdzOpisy(dane.zbiory, opcje);
  if (brakujace.length) komunikat(opcje, 'bez opisu (dopisz do opisy.json): ' + brakujace.join(', '));
  return dane;
}

async function main() {
  const opcje = czytajArgumenty(process.argv.slice(2));
  const dane = await odswiezPlik(opcje);
  komunikat(opcje, 'zapisano ' + opcje.plik + ' (zbiorow: ' + dane.zbiorow + ', pol bez danych: ' + dane.braki.razem + ')');
  return dane;
}

if (require.main === module) {
  main().catch(function (e) {
    console.error('BLAD: ' + e.message);
    console.error('poprzednia wersja pliku zostaje bez zmian');
    process.exit(1);
  });
}

module.exports = {
  LISTA_URL: LISTA_URL,
  USLUGA: USLUGA,
  ODSTEP_MS: ODSTEP_MS,
  PLIK_DOMYSLNY: PLIK_DOMYSLNY,
  normalizujListe: normalizujListe,
  opisJednymZdaniem: opisJednymZdaniem,
  wyciagnijTokeny: wyciagnijTokeny,
  policzBraki: policzBraki,
  zbierzDane: zbierzDane,
  zapiszJson: zapiszJson,
  sprawdzOpisy: sprawdzOpisy,
  czytajArgumenty: czytajArgumenty,
  odswiezPlik: odswiezPlik,
  main: main
};
