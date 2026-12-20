'use strict';

// Codzienne odświeżanie strony SlayerLab na żywo.
// Pobiera publiczne dane z API Hugging Face (bez klucza), sprawdza je,
// buduje katalog public/ i przy błędzie zostawia poprzednią wersję.
// Uruchomienie: node narzedzia/odswiez.js [--alarm-wyslij] [--alarm-polecenie "..."] [--cicho]

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const app = require('../app.js');

const PROG_SPADKU = 0.8;
const MS_GODZINA = 3600000;
const MS_DZIEN = 86400000;
const TOLERANCJA_PRZYSZLOSCI = MS_DZIEN;
const LIMIT_CZASU = 60000;
const KATALOG_ZRODLA = path.join(__dirname, '..');
const PLIKI_STRONY = ['index.html', 'app.js', 'style.css'];

function katalogiDomyslne() {
  return {
    zrodlo: KATALOG_ZRODLA,
    publiczny: path.join(KATALOG_ZRODLA, 'public'),
    stan: path.join(KATALOG_ZRODLA, 'stan'),
    logi: path.join(KATALOG_ZRODLA, 'logi')
  };
}

function terazIso(ms) {
  return new Date(ms).toISOString();
}

async function pobierz(url, fetchImpl, limitCzasu) {
  const f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!f) throw new Error('brak fetch w tej wersji Node');
  const opcje = {
    headers: { Accept: 'application/json', 'User-Agent': 'slayerlab-na-zywo-odswiezanie/1' }
  };
  if (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) {
    opcje.signal = AbortSignal.timeout(limitCzasu || LIMIT_CZASU);
  }
  const odp = await f(url, opcje);
  if (!odp || !odp.ok) {
    const e = new Error('HTTP ' + (odp ? odp.status : '?') + ': ' + url);
    e.status = odp ? odp.status : 0;
    throw e;
  }
  return odp.json();
}

async function pobierzWszystko(fetchImpl) {
  const adresy = app.adresyZrodel();
  const dane = { listy: {}, surowe: {}, arena: null, leaderboard: null };
  const bledy = [];
  const zadania = [
    ['model', adresy.listy.model],
    ['dataset', adresy.listy.dataset],
    ['space', adresy.listy.space],
    ['arena', adresy.arena],
    ['leaderboard', adresy.leaderboard]
  ];
  for (const [klucz, url] of zadania) {
    try {
      const wynik = await pobierz(url, fetchImpl);
      if (klucz === 'arena' || klucz === 'leaderboard') {
        dane[klucz] = wynik;
      } else {
        dane.surowe[klucz] = wynik;
        dane.listy[klucz] = app.normalizujRepos(wynik, klucz).map(app.klasyfikuj);
      }
    } catch (e) {
      bledy.push(klucz + ': ' + e.message);
    }
  }
  if (bledy.length) {
    const e = new Error('nie pobrano zrodel: ' + bledy.join('; '));
    e.bledy = bledy;
    throw e;
  }
  return dane;
}

function sprawdzListe(rodzaj, surowa) {
  if (!Array.isArray(surowa)) {
    throw new Error(rodzaj + ': odpowiedz to nie lista (jest ' + typeof surowa + ')');
  }
  if (!surowa.length) throw new Error(rodzaj + ': pusta lista');
  const zle = [];
  surowa.forEach(function (x, i) {
    if (!x || typeof x !== 'object' || typeof x.id !== 'string' || !x.id || typeof x.lastModified !== 'string') {
      zle.push(i);
    }
  });
  if (zle.length) {
    throw new Error(rodzaj + ': ' + zle.length + ' pozycji bez id/lastModified (np. ' + zle.slice(0, 5).join(', ') + ')');
  }
}

function sprawdzArene(dane) {
  if (!dane || typeof dane !== 'object') throw new Error('arena: pusta lub zla odpowiedz');
  const modele = app.modeleAreny(dane);
  if (!Array.isArray(modele) || !modele.length) throw new Error('arena: brak modeli w odpowiedzi');
  modele.forEach(function (x, i) {
    if (!x || typeof x !== 'object') throw new Error('arena: model ' + i + ' to nie obiekt');
    if (x.metrics !== undefined && (x.metrics === null || typeof x.metrics !== 'object')) {
      throw new Error('arena: model ' + i + ' ma zle metrics');
    }
  });
}

function sprawdzLeaderboard(dane) {
  if (!Array.isArray(dane)) throw new Error('leaderboard: odpowiedz to nie lista');
  if (!dane.length) throw new Error('leaderboard: pusta lista');
  const zBenchmarkiem = dane.filter(function (x) {
    return x && typeof x === 'object' && typeof x.benchmark === 'string' && x.benchmark;
  });
  if (!zBenchmarkiem.length) throw new Error('leaderboard: zadne pole benchmark');
}

function sprawdzDaty(dane, teraz) {
  const problemy = [];
  const repos = [];
  ['model', 'dataset', 'space'].forEach(function (r) {
    repos.push.apply(repos, dane.listy[r]);
  });
  repos.forEach(function (r) {
    const zmiana = Date.parse(r.zmiana);
    if (isNaN(zmiana)) {
      problemy.push(r.id + ': zla data zmiany "' + r.zmiana + '"');
    } else if (zmiana > teraz + TOLERANCJA_PRZYSZLOSCI) {
      problemy.push(r.id + ': data zmiany z przyszlosci ' + r.zmiana);
    }
    if (r.utworzono) {
      const utworzono = Date.parse(r.utworzono);
      if (isNaN(utworzono)) {
        problemy.push(r.id + ': zla data utworzenia "' + r.utworzono + '"');
      }
    }
  });
  if (Array.isArray(dane.leaderboard)) {
    dane.leaderboard.forEach(function (x, i) {
      if (x && typeof x.date === 'string' && x.date && isNaN(Date.parse(x.date))) {
        problemy.push('leaderboard[' + i + ']: zla data "' + x.date + '"');
      }
    });
  }
  if (problemy.length) {
    throw new Error('zle daty: ' + problemy.slice(0, 10).join('; ') +
      (problemy.length > 10 ? '; ... (' + problemy.length + ')' : ''));
  }
}

function policz(dane) {
  return {
    model: dane.listy.model.length,
    dataset: dane.listy.dataset.length,
    space: dane.listy.space.length,
    arena: app.modeleAreny(dane.arena).length,
    leaderboard: Array.isArray(dane.leaderboard) ? dane.leaderboard.length : 0
  };
}

function sprawdzSpadek(nowe, poprzednie) {
  const problemy = [];
  if (!poprzednie || typeof poprzednie !== 'object') return problemy;
  Object.keys(nowe).forEach(function (k) {
    const stara = poprzednie[k];
    if (typeof stara !== 'number' || stara <= 0) return;
    if (nowe[k] < stara * PROG_SPADKU) {
      problemy.push(k + ': bylo ' + stara + ', jest ' + nowe[k] +
        ' (spadek ' + Math.round((1 - nowe[k] / stara) * 100) + '%)');
    }
  });
  return problemy;
}

function sprawdzDane(dane, poprzednie, teraz) {
  ['model', 'dataset', 'space'].forEach(function (r) { sprawdzListe(r, dane.surowe[r]); });
  sprawdzArene(dane.arena);
  sprawdzLeaderboard(dane.leaderboard);
  sprawdzDaty(dane, typeof teraz === 'number' ? teraz : Date.now());
  const liczby = policz(dane);
  const spadki = sprawdzSpadek(liczby, poprzednie);
  if (spadki.length) throw new Error('spadek liczby pozycji o ponad 20%: ' + spadki.join('; '));
  return liczby;
}

function wczytajJson(plik, domyslna) {
  try {
    return JSON.parse(fs.readFileSync(plik, 'utf8'));
  } catch (e) {
    return domyslna;
  }
}

function zapiszAtomowo(plik, tresc) {
  fs.mkdirSync(path.dirname(plik), { recursive: true });
  const tymczasowy = plik + '.tmp';
  fs.writeFileSync(tymczasowy, tresc, 'utf8');
  fs.renameSync(tymczasowy, plik);
}

function buduj(dane, stan, katalogi) {
  const nowy = katalogi.publiczny + '.nowy';
  const poprzedni = katalogi.publiczny + '.poprzedni';
  fs.rmSync(nowy, { recursive: true, force: true });
  fs.mkdirSync(path.join(nowy, 'dane'), { recursive: true });
  PLIKI_STRONY.forEach(function (nazwa) {
    fs.copyFileSync(path.join(katalogi.zrodlo, nazwa), path.join(nowy, nazwa));
  });
  const pozycje = policz(dane);
  const meta = { wersja: 1, zaktualizowano: stan.sukces, pozycje: pozycje };
  fs.writeFileSync(path.join(nowy, 'dane', 'stan.json'), JSON.stringify(meta, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(nowy, 'dane', 'snapshot.json'), JSON.stringify({
    pobrano: stan.sukces,
    listy: dane.listy,
    arena: dane.arena,
    leaderboard: dane.leaderboard
  }, null, 2) + '\n', 'utf8');
  fs.rmSync(poprzedni, { recursive: true, force: true });
  if (fs.existsSync(katalogi.publiczny)) fs.renameSync(katalogi.publiczny, poprzedni);
  try {
    fs.renameSync(nowy, katalogi.publiczny);
  } catch (e) {
    if (fs.existsSync(poprzedni) && !fs.existsSync(katalogi.publiczny)) {
      fs.renameSync(poprzedni, katalogi.publiczny);
    }
    throw e;
  }
  fs.rmSync(poprzedni, { recursive: true, force: true });
  return meta;
}

function rozwiazAlarm(katalogi, stan) {
  const plik = path.join(katalogi.stan, 'ALARM.md');
  if (!fs.existsSync(plik)) return;
  const katalog = path.join(katalogi.stan, 'alarmy');
  fs.mkdirSync(katalog, { recursive: true });
  const cel = path.join(katalog, 'ALARM-rozwiazany-' + stan.sukces.replace(/[:.]/g, '-') + '.md');
  fs.appendFileSync(plik, '\nRozwiazany: ' + stan.sukces + ' (udane odswiezenie).\n', 'utf8');
  fs.renameSync(plik, cel);
}

function zapiszAlarm(stan, katalogi, powod) {
  const plik = path.join(katalogi.stan, 'ALARM.md');
  const tresc = [
    '# ALARM: SlayerLab na żywo nie odświeża się',
    '',
    '- kolejne nieudane odświeżenia: ' + stan.porazkiZRzedu,
    '- ostatni udany przebieg: ' + (stan.sukces || 'brak'),
    '- ostatnia próba: ' + stan.ostatniaProba,
    '- błąd: ' + powod,
    '- strona została w poprzedniej wersji (public/ nietknięte).',
    '',
    'Zadanie codzienne próbuje dalej. Gdy sieć wróci, alarm ustąpi sam.'
  ].join('\n') + '\n';
  zapiszAtomowo(plik, tresc);
  fs.mkdirSync(katalogi.logi, { recursive: true });
  fs.appendFileSync(path.join(katalogi.logi, 'alarm.log'),
    terazIso(Date.now()) + ' ' + String(powod).replace(/\s+/g, ' ') + '\n', 'utf8');
  return plik;
}

function wyslijAlarm(plik, opcje) {
  const polecenie = (opcje && opcje.polecenieAlarmu) || process.env.ALARM_POLECENIE || '';
  if (!polecenie) throw new Error('brak polecenia alarmu (ALARM_POLECENIE)');
  execFileSync('powershell', ['-NoProfile', '-Command', polecenie.replace(/\{alarm\}/g, plik)], { stdio: 'inherit' });
}

function alarm(stan, katalogi, powod, opcje) {
  const plik = zapiszAlarm(stan, katalogi, powod);
  const wynik = { plik: plik, wyslano: false, bladWysylki: null };
  if (opcje && opcje.wyslij) {
    try {
      wyslijAlarm(plik, opcje);
      wynik.wyslano = true;
    } catch (e) {
      wynik.bladWysylki = e.message;
    }
  }
  return wynik;
}

async function odswiezRaz(opcje) {
  const o = Object.assign({ teraz: Date.now(), fetchImpl: null, wyslij: false, polecenieAlarmu: null }, opcje || {});
  const katalogi = o.katalogi || katalogiDomyslne();
  fs.mkdirSync(katalogi.stan, { recursive: true });
  fs.mkdirSync(katalogi.logi, { recursive: true });
  const plikStanu = path.join(katalogi.stan, 'stan.json');
  const poprzedniStan = wczytajJson(plikStanu, {});
  const poprzednie = wczytajJson(path.join(katalogi.stan, 'ostatnie_dane.json'), null);
  const porazki = typeof poprzedniStan.porazkiZRzedu === 'number' ? poprzedniStan.porazkiZRzedu : 0;
  const sukces = typeof poprzedniStan.sukces === 'string' ? poprzedniStan.sukces : null;
  const wynik = { ok: false, blad: null, stan: null, liczby: null, alarm: null, meta: null };
  try {
    const dane = await pobierzWszystko(o.fetchImpl);
    const liczby = sprawdzDane(dane, poprzednie, o.teraz);
    const nowyStan = {
      sukces: terazIso(o.teraz),
      porazkiZRzedu: 0,
      ostatniaProba: terazIso(o.teraz),
      ostatniBlad: null
    };
    wynik.meta = buduj(dane, nowyStan, katalogi);
    zapiszAtomowo(path.join(katalogi.stan, 'ostatnie_dane.json'), JSON.stringify(liczby) + '\n');
    zapiszAtomowo(plikStanu, JSON.stringify(nowyStan, null, 2) + '\n');
    rozwiazAlarm(katalogi, nowyStan);
    wynik.ok = true;
    wynik.liczby = liczby;
    wynik.stan = nowyStan;
  } catch (e) {
    const stan = {
      sukces: sukces,
      porazkiZRzedu: porazki + 1,
      ostatniaProba: terazIso(o.teraz),
      ostatniBlad: e && e.message ? e.message : String(e)
    };
    zapiszAtomowo(plikStanu, JSON.stringify(stan, null, 2) + '\n');
    wynik.blad = stan.ostatniBlad;
    wynik.stan = stan;
    if (stan.porazkiZRzedu >= 2) {
      wynik.alarm = alarm(stan, katalogi, stan.ostatniBlad, {
        wyslij: o.wyslij,
        polecenieAlarmu: o.polecenieAlarmu
      });
    }
  }
  return wynik;
}

function argWartosc(args, nazwa) {
  const i = args.indexOf(nazwa);
  return i === -1 ? null : args[i + 1] || null;
}

async function main() {
  const args = process.argv.slice(2);
  const opcje = {
    wyslij: args.includes('--alarm-wyslij'),
    polecenieAlarmu: argWartosc(args, '--alarm-polecenie'),
    cicho: args.includes('--cicho')
  };
  const wynik = await odswiezRaz(opcje);
  if (wynik.ok) {
    if (!opcje.cicho) console.log('OK ' + wynik.stan.sukces + ' pozycje: ' + JSON.stringify(wynik.liczby));
  } else {
    console.error('BLAD (' + wynik.stan.porazkiZRzedu + ' z rzedu): ' + wynik.blad);
    if (wynik.alarm) {
      console.error('ALARM zapisany: ' + wynik.alarm.plik +
        (wynik.alarm.wyslano ? ' (wyslany)' : wynik.alarm.bladWysylki
          ? ' (wysylka nieudana: ' + wynik.alarm.bladWysylki + ')' : ' (bez wysylki)'));
    }
  }
  process.exitCode = wynik.ok ? 0 : (wynik.alarm ? 3 : 1);
}

if (require.main === module) {
  main().catch(function (e) {
    console.error(e && e.stack ? e.stack : String(e));
    process.exitCode = 1;
  });
}

module.exports = {
  PROG_SPADKU: PROG_SPADKU,
  katalogiDomyslne: katalogiDomyslne,
  pobierz: pobierz,
  pobierzWszystko: pobierzWszystko,
  sprawdzListe: sprawdzListe,
  sprawdzArene: sprawdzArene,
  sprawdzLeaderboard: sprawdzLeaderboard,
  sprawdzDaty: sprawdzDaty,
  policz: policz,
  sprawdzSpadek: sprawdzSpadek,
  sprawdzDane: sprawdzDane,
  buduj: buduj,
  odswiezRaz: odswiezRaz
};
