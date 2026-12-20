'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const o = require('../narzedzia/odswiez.js');

const TERAZ = Date.parse('2026-12-20T08:00:00Z');
const BAZY = [];

let zdane = 0;
let niezdane = 0;

function sprawdz(opis, fn) {
  try {
    fn();
    zdane++;
  } catch (e) {
    niezdane++;
    console.error('NIE ZDALO: ' + opis + ' - ' + e.message);
  }
}

async function sprawdzAsync(opis, fn) {
  try {
    await fn();
    zdane++;
  } catch (e) {
    niezdane++;
    console.error('NIE ZDALO: ' + opis + ' - ' + e.message);
  }
}

function rownosc(jest, maByc, co) {
  const wj = JSON.stringify(jest);
  const wm = JSON.stringify(maByc);
  if (wj !== wm) throw new Error((co || '') + ' oczekiwano ' + wm + ', jest ' + wj);
}

function zawiera(tekst, czesc, co) {
  if (String(tekst).indexOf(czesc) === -1) {
    throw new Error((co || '') + ' brak "' + czesc + '" w "' + String(tekst).slice(0, 300) + '"');
  }
}

function katalogiTestowe() {
  const baza = fs.mkdtempSync(path.join(os.tmpdir(), 'sl-na-zywo-'));
  BAZY.push(baza);
  return {
    zrodlo: path.join(__dirname, '..'),
    publiczny: path.join(baza, 'public'),
    stan: path.join(baza, 'stan'),
    logi: path.join(baza, 'logi')
  };
}

function repo(id, zmiana) {
  return {
    id: 'SlayerLab/' + id,
    author: 'SlayerLab',
    private: false,
    createdAt: '2026-11-01T10:00:00Z',
    lastModified: zmiana || '2026-12-19T10:00:00Z',
    downloads: 3,
    likes: 0,
    siblings: [{ rfilename: 'README.md' }]
  };
}

function modele(n) {
  const wynik = [];
  for (let i = 1; i <= n; i++) wynik.push(repo('model-' + i));
  return wynik;
}

const ARENA = [
  { id: 'm1', name: 'M1', metrics: { ifeval: 1 } },
  { id: 'm2', name: 'M2', metrics: { ifeval: null } }
];
const LEADERBOARD = [{ benchmark: 'IFEval', model: 'M1', date: '2026-12-10' }];

function odpowiedzi(ponad) {
  return Object.assign({
    '/api/models': modele(5),
    '/api/datasets': [repo('zbior-1'), repo('zbior-2')],
    '/api/spaces': [repo('strona-1')],
    '/post-training-arena/raw/main/data.json': ARENA,
    '/leaderboard-pl/raw/main/results.json': LEADERBOARD
  }, ponad || {});
}

function stubFetch(odp) {
  return async function (url) {
    const klucze = Object.keys(odp);
    for (const k of klucze) {
      if (url.indexOf(k) !== -1) {
        const w = odp[k];
        if (w instanceof Error) throw w;
        return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(w)) };
      }
    }
    throw new Error('nieznany adres ' + url);
  };
}

function uruchom(katalogi, odp, teraz, dodatki) {
  return o.odswiezRaz(Object.assign({
    katalogi: katalogi,
    fetchImpl: stubFetch(odp),
    teraz: teraz || TERAZ
  }, dodatki || {}));
}

function drzewo(katalog) {
  const wynik = {};
  if (!fs.existsSync(katalog)) return wynik;
  (function idz(dir) {
    fs.readdirSync(dir).forEach(function (nazwa) {
      const p = path.join(dir, nazwa);
      if (fs.statSync(p).isDirectory()) idz(p);
      else wynik[path.relative(katalog, p)] = fs.readFileSync(p, 'utf8');
    });
  })(katalog);
  return wynik;
}

sprawdz('prog spadku liczby pozycji', () => {
  rownosc(o.sprawdzSpadek({ model: 8 }, { model: 10 }), []);
  rownosc(o.sprawdzSpadek({ model: 7 }, { model: 10 }).length, 1);
  rownosc(o.sprawdzSpadek({ model: 5 }, {}), []);
  rownosc(o.sprawdzSpadek({ model: 0 }, { model: 0 }), []);
});

(async function () {
  await sprawdzAsync('udane odswiezenie buduje public i zapisuje stan', async () => {
    const katalogi = katalogiTestowe();
    const wynik = await uruchom(katalogi, odpowiedzi());
    rownosc(wynik.ok, true);
    rownosc(wynik.stan.porazkiZRzedu, 0);
    rownosc(wynik.liczby, { model: 5, dataset: 2, space: 1, arena: 2, leaderboard: 1 });
    const meta = JSON.parse(fs.readFileSync(path.join(katalogi.publiczny, 'dane', 'stan.json'), 'utf8'));
    rownosc(meta.zaktualizowano, '2026-12-20T08:00:00.000Z');
    rownosc(meta.pozycje.model, 5);
    ['index.html', 'app.js', 'style.css'].forEach(function (n) {
      if (!fs.existsSync(path.join(katalogi.publiczny, n))) throw new Error('brak pliku ' + n);
    });
    const snapshot = JSON.parse(fs.readFileSync(path.join(katalogi.publiczny, 'dane', 'snapshot.json'), 'utf8'));
    rownosc(snapshot.listy.model.length, 5);
    rownosc(snapshot.arena.length, 2);
    if (fs.existsSync(path.join(katalogi.publiczny, 'narzedzia'))) throw new Error('narzedzia trafily do public');
  });

  await sprawdzAsync('brak sieci nie rusza poprzedniej strony', async () => {
    const katalogi = katalogiTestowe();
    await uruchom(katalogi, odpowiedzi());
    const przed = drzewo(katalogi.publiczny);
    const wynik = await uruchom(katalogi, { '/api/models': new Error('brak sieci') }, TERAZ + 3600000);
    rownosc(wynik.ok, false);
    rownosc(wynik.stan.porazkiZRzedu, 1);
    rownosc(wynik.alarm, null);
    rownosc(drzewo(katalogi.publiczny), przed);
    const stan = JSON.parse(fs.readFileSync(path.join(katalogi.stan, 'stan.json'), 'utf8'));
    rownosc(stan.porazkiZRzedu, 1);
    rownosc(stan.sukces, '2026-12-20T08:00:00.000Z');
    zawiera(wynik.blad, 'model');
    zawiera(wynik.blad, 'brak sieci');
  });

  await sprawdzAsync('pusta odpowiedz to blad', async () => {
    const katalogi = katalogiTestowe();
    await uruchom(katalogi, odpowiedzi());
    const przed = drzewo(katalogi.publiczny);
    const w1 = await uruchom(katalogi, odpowiedzi({ '/api/models': [] }));
    rownosc(w1.ok, false);
    zawiera(w1.blad, 'pusta lista');
    rownosc(drzewo(katalogi.publiczny), przed);
    const w2 = await uruchom(katalogi, odpowiedzi({ '/post-training-arena/raw/main/data.json': [] }));
    zawiera(w2.blad, 'arena');
    rownosc(drzewo(katalogi.publiczny), przed);
    const w3 = await uruchom(katalogi, odpowiedzi({ '/leaderboard-pl/raw/main/results.json': [] }));
    zawiera(w3.blad, 'leaderboard');
    rownosc(drzewo(katalogi.publiczny), przed);
  });

  await sprawdzAsync('zmieniony format to blad', async () => {
    const katalogi = katalogiTestowe();
    await uruchom(katalogi, odpowiedzi());
    const przed = drzewo(katalogi.publiczny);
    const w1 = await uruchom(katalogi, odpowiedzi({ '/api/models': { items: [] } }));
    rownosc(w1.ok, false);
    zawiera(w1.blad, 'nie lista');
    rownosc(drzewo(katalogi.publiczny), przed);
    const w2 = await uruchom(katalogi, odpowiedzi({ '/api/models': [{ id: 'SlayerLab/bez-dat' }] }));
    zawiera(w2.blad, 'lastModified');
    rownosc(drzewo(katalogi.publiczny), przed);
    const w3 = await uruchom(katalogi, odpowiedzi({ '/leaderboard-pl/raw/main/results.json': { wyniki: [] } }));
    zawiera(w3.blad, 'leaderboard');
    rownosc(drzewo(katalogi.publiczny), przed);
  });

  await sprawdzAsync('spadek o ponad 20 procent to blad, dokladnie 20 procent przechodzi', async () => {
    const katalogi = katalogiTestowe();
    await uruchom(katalogi, odpowiedzi());
    const przed = drzewo(katalogi.publiczny);
    const w1 = await uruchom(katalogi, odpowiedzi({ '/api/models': modele(3) }), TERAZ + 7200000);
    rownosc(w1.ok, false);
    zawiera(w1.blad, 'spadek');
    zawiera(w1.blad, 'model: bylo 5, jest 3');
    rownosc(drzewo(katalogi.publiczny), przed);
    const w2 = await uruchom(katalogi, odpowiedzi({ '/api/models': modele(4) }), TERAZ + 10800000);
    rownosc(w2.ok, true);
    rownosc(w2.liczby.model, 4);
  });

  await sprawdzAsync('zle daty to blad', async () => {
    const katalogi = katalogiTestowe();
    const w1 = await uruchom(katalogi, odpowiedzi({ '/api/models': [repo('model-zly', 'nie-data')] }));
    rownosc(w1.ok, false);
    zawiera(w1.blad, 'zla data zmiany');
    const w2 = await uruchom(katalogi, odpowiedzi({ '/api/models': [repo('model-przyszlosc', '2027-06-01T00:00:00Z')] }));
    zawiera(w2.blad, 'przyszlosci');
    const w3 = await uruchom(katalogi, odpowiedzi({ '/leaderboard-pl/raw/main/results.json': [{ benchmark: 'IFEval', date: 'nie-data' }] }));
    zawiera(w3.blad, 'leaderboard[0]');
    const importowany = Object.assign(repo('model-import', '2026-11-07T02:47:10Z'), { createdAt: '2026-11-07T10:14:38Z' });
    const w4 = await uruchom(katalogi, odpowiedzi({ '/api/models': [importowany] }));
    rownosc(w4.ok, true, 'data utworzenia po ostatniej zmianie bywa poprawna (import)');
  });

  await sprawdzAsync('alarm po dwoch porazkach i ustapienie po sukcesie', async () => {
    const katalogi = katalogiTestowe();
    const zle = { '/api/models': new Error('brak sieci') };
    const w1 = await uruchom(katalogi, zle);
    rownosc(w1.alarm, null);
    const w2 = await uruchom(katalogi, zle, TERAZ + 3600000);
    if (!w2.alarm) throw new Error('brak alarmu po dwoch porazkach');
    if (!fs.existsSync(w2.alarm.plik)) throw new Error('brak pliku alarmu');
    rownosc(w2.alarm.wyslano, false);
    const tresc = fs.readFileSync(w2.alarm.plik, 'utf8');
    zawiera(tresc, 'kolejne nieudane odświeżenia: 2');
    zawiera(tresc, 'brak sieci');
    const w3 = await uruchom(katalogi, odpowiedzi(), TERAZ + 7200000);
    rownosc(w3.ok, true);
    rownosc(w3.stan.porazkiZRzedu, 0);
    rownosc(fs.existsSync(path.join(katalogi.stan, 'ALARM.md')), false);
    rownosc(fs.readdirSync(path.join(katalogi.stan, 'alarmy')).length, 1);
  });

  BAZY.forEach(function (baza) { fs.rmSync(baza, { recursive: true, force: true }); });
  console.log('testy ' + zdane + ' z ' + (zdane + niezdane) + ' (odswiezanie)');
  if (niezdane > 0) process.exitCode = 1;
})();
