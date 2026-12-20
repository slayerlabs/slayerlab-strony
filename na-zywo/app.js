(function () {
  'use strict';

  var API = 'https://huggingface.co';
  var LIMIT_ZAPYTAN = 12;
  var BAJTY_OGONA = 20000;
  var ILE_ZMIAN = 10;
  var ILE_ZMIAN_WIECEJ = 10;
  var ILE_POBRAN = 10;
  var ILE_TRENINGOW = 8;
  var ILE_LOGOW = 3;
  var DNI_RUCHU = 3;
  var ILE_TESTOW_TABELA = 5;
  var ILE_NAZW_ARENY = 6;
  var DNI_OSI = 30;
  var MS_GODZINA = 3600000;
  var MS_DZIEN = 86400000;

  var jezyk = 'pl';

  var TEKSTY = {
    podtytul: ['Co SlayerLab publikuje na Hugging Face teraz – strona odświeża się sama.', 'What SlayerLab publishes on Hugging Face right now - this page refreshes itself.'],
    hOs: ['Ostatnie 30 dni', 'Last 30 days'],
    hZmiany: ['Ostatnie zmiany', 'Latest changes'],
    hTreningi: ['Treningi', 'Training runs'],
    hTreningiRuch: ['Treningi z ruchem w ostatnich {n} dniach', 'Training runs active in the last {n} days'],
    brakTreningu: ['Teraz nie widać żadnego trwającego treningu', 'No ongoing training right now'],
    wczesniejszeTreningi: ['Wcześniejsze treningi ({n})', 'Earlier training runs ({n})'],
    hArena: ['Puste pola areny', 'Arena gaps'],
    hPobrania: ['Pobrania z ostatnich 30 dni', 'Downloads in the last 30 days'],
    zrodloOs: ['Źródło: API Hugging Face – modele, zbiory danych i strony (Space) organizacji SlayerLab (limit 500 zapytań na 5 minut, ta strona używa najwyżej 12).', 'Source: Hugging Face API - SlayerLab models, datasets and spaces (rate limit 500 requests per 5 minutes, this page uses at most 12).'],
    zrodloZmiany: ['Źródło: jak wyżej – data ostatniej zmiany każdego repozytorium z API Hugging Face.', 'Source: as above - each repository last-modified date from the Hugging Face API.'],
    zrodloTreningi: ['Źródło: API Hugging Face – repozytoria z „checkpoints” lub „ckpts” w nazwie; końcówki publicznych logów treningowych (bez pobierania wag).', 'Source: Hugging Face API - repositories with "checkpoints" or "ckpts" in the name; tails of public training logs (no weights downloaded).'],
    zrodloArena: ['Źródło: post-training-arena/data.json i leaderboard-pl/results.json (strony (Space) SlayerLab na Hugging Face).', 'Source: post-training-arena/data.json and leaderboard-pl/results.json (SlayerLab spaces on Hugging Face).'],
    zrodloPobrania: ['Źródło: API Hugging Face – pole „downloads” (pobrania z ostatnich 30 dni) dla repozytoriów SlayerLab.', 'Source: Hugging Face API - the "downloads" field (last 30 days) for SlayerLab repositories.'],
    niePobrano: ['nie udało się pobrać', 'could not be loaded'],
    czescDanych: ['część źródeł nie odpowiedziała', 'some sources did not respond'],
    brakDanych: ['brak danych', 'no data'],
    brakZmian: ['brak zmian w tym okresie', 'no changes in this period'],
    ostatniRuch: ['Ostatni ruch: {co}, {kiedy}', 'Last activity: {co}, {kiedy}'],
    godzinyTemu: ['{n} godzinę temu|{n} godziny temu|{n} godzin temu', '{n} hour ago|{n} hours ago'],
    dniTemu: ['{n} dzień temu|{n} dni temu|{n} dni temu', '{n} day ago|{n} days ago'],
    mniejNizGodzina: ['mniej niż godzinę temu', 'less than an hour ago'],
    nowyModel: ['nowy model', 'new model'],
    zmienionyModel: ['zmieniony model', 'updated model'],
    nowyZbior: ['nowy zbiór danych', 'new dataset'],
    zmienionyZbior: ['zmieniony zbiór danych', 'updated dataset'],
    nowaPrzestrzen: ['nowa strona (Space)', 'new space'],
    zmienionaPrzestrzen: ['zmieniona strona (Space)', 'updated space'],
    nowePunkty: ['nowe zapisy treningu', 'new checkpoints'],
    zmienionePunkty: ['zmienione zapisy treningu', 'updated checkpoints'],
    znacznikModel: ['model', 'model'],
    znacznikZbior: ['zbiór', 'dataset'],
    znacznikPrzestrzen: ['strona Space', 'space'],
    znacznikPunkty: ['zapisy', 'ckpts'],
    osLegenda: ['modele|zbiory|strony (Space)|zapisy treningu', 'models|datasets|spaces|checkpoints'],
    osDzien: ['{data}: {m}, {d}, {s}, {c}', '{data}: {m}, {d}, {s}, {c}'],
    modeleIle: ['{n} model|{n} modele|{n} modeli', '{n} model|{n} models'],
    zbioryIle: ['{n} zbiór|{n} zbiory|{n} zbiorów', '{n} dataset|{n} datasets'],
    stronyIle: ['{n} strona (Space)|{n} strony (Space)|{n} stron (Space)', '{n} space|{n} spaces'],
    zapisyIle: ['{n} zapis treningu|{n} zapisy treningu|{n} zapisów treningu', '{n} checkpoint|{n} checkpoints'],
    filtrDnia: ['Filtr: {data}', 'Filter: {data}'],
    pokazWszystko: ['pokaż wszystkie', 'show all'],
    pokazWiecej: ['pokaż więcej', 'show more'],
    seriaZmian: ['{n} podobna zmiana|{n} podobne zmiany|{n} podobnych zmian', '{n} similar change|{n} similar changes'],
    punktowKontrolnych: ['{n} zapis treningu|{n} zapisy treningu|{n} zapisów treningu', '{n} checkpoint|{n} checkpoints'],
    ostatniPunkt: ['ostatni: {nazwa}', 'latest: {nazwa}'],
    krok: ['krok {n}', 'step {n}'],
    zmianaRepozytorium: ['ostatnia zmiana repozytorium: {data} ({kiedy})', 'last repository change: {data} ({kiedy})'],
    brakRuchu: ['brak ruchu od {n} dnia|brak ruchu od {n} dni|brak ruchu od {n} dni', 'no activity for {n} day|no activity for {n} days'],
    ruch: ['ruch {kiedy}', 'activity {kiedy}'],
    logOstatni: ['log: krok {k}, strata {l}', 'log: step {k}, loss {l}'],
    brakTestu: ['brakuje: {lista}', 'missing: {lista}'],
    komplet: ['wszystkie testy mają wynik', 'all tests have a result'],
    zacheta: ['Zrób ten pomiar', 'Take this measurement'],
    wLeaderboardzie: ['jest w leaderboardzie', 'is in the leaderboard'],
    arenaTabela: ['Którego testu brakuje najczęściej', 'Which test is missing most often'],
    kolumnaTest: ['Test', 'Test'],
    kolumnaModele: ['Modele bez wyniku', 'Models without a result'],
    arenaModele: ['Modele ({n})', 'Models ({n})'],
    orazInnych: ['oraz {n} inny|oraz {n} inne|oraz {n} innych', 'and {n} more'],
    modeliAreny: ['{n} model|{n} modele|{n} modeli', '{n} model|{n} models'],
    modelOdniesienia: ['model odniesienia', 'reference model'],
    ileBrakuje: ['{n} z {m} modeli bez wyniku', 'no result in {n} of {m} models'],
    pobraniaIle: ['{n} pobranie|{n} pobrania|{n} pobrań', '{n} download|{n} downloads'],
    leaderboardInfo: ['W leaderboardzie: {n} pomiarów, {t} różnych testów, najnowszy pomiar {data}.', 'In the leaderboard: {n} measurements, {t} distinct tests, latest {data}.'],
    bezPobran: ['żadne repozytorium nie ma jeszcze pobrań', 'no repository has downloads yet'],
    odswiezono: ['odświeżono: {kiedy}', 'refreshed: {kiedy}'],
    ostatniaAktualizacja: ['Dane z: {data}', 'Data as of: {data}'],
    brakAktualizacji: ['brak daty ostatniej udanej aktualizacji', 'no last successful update date'],
    daneStare: ['uwaga: dane sprzed ponad 48 godzin – codzienne odświeżanie nie działa', 'warning: data is over 48 hours old - the daily refresh is not working'],
    autorStrony: ['Autor strony: adgr3 (GitHub), adegier (Hugging Face)', 'Page author: adgr3 (GitHub), adegier (Hugging Face)'],
    zapytania: ['zapytania do Hugging Face: {n} z {limit}', 'Hugging Face requests: {n} of {limit}'],
    stopka: ['Dane publiczne z Hugging Face. Prywatne repozytoria nie są pokazywane. Strona odświeża się co 10 minut.', 'Public data from Hugging Face. Private repositories are not shown. The page refreshes every 10 minutes.']
  };

  function forma(n, tekst) {
    var f = String(tekst).split('|');
    if (f.length === 1) return f[0];
    if (f.length === 2) return n === 1 ? f[0] : f[1];
    var r10 = n % 10;
    var r100 = n % 100;
    if (n === 1) return f[0];
    if (r10 >= 2 && r10 <= 4 && !(r100 >= 12 && r100 <= 14)) return f[1];
    return f[2];
  }

  function t(klucz, dane) {
    var wpis = TEKSTY[klucz];
    var tekst = wpis ? (jezyk === 'en' ? wpis[1] : wpis[0]) : klucz;
    if (dane && typeof dane.n === 'number') tekst = forma(dane.n, tekst);
    if (dane) {
      tekst = tekst.replace(/\{(\w+)\}/g, function (c, nazwa) {
        return Object.prototype.hasOwnProperty.call(dane, nazwa) ? String(dane[nazwa]) : c;
      });
    }
    return tekst;
  }

  function parsujCzas(iso) {
    var ms = Date.parse(iso);
    return isNaN(ms) ? NaN : ms;
  }

  function dzien(iso) {
    return typeof iso === 'string' && iso.length >= 10 ? iso.slice(0, 10) : '';
  }

  function dniMiedzy(iso, teraz) {
    var ms = parsujCzas(iso);
    if (isNaN(ms)) return null;
    return Math.max(0, Math.floor((teraz - ms) / MS_DZIEN));
  }

  function wzgledny(iso, teraz) {
    var ms = parsujCzas(iso);
    if (isNaN(ms)) return t('brakDanych');
    var godz = Math.floor((teraz - ms) / MS_GODZINA);
    if (godz < 1) return t('mniejNizGodzina');
    if (godz < 48) return t('godzinyTemu', { n: godz });
    return t('dniTemu', { n: Math.floor(godz / 24) });
  }

  function stanAktualizacji(aktualizacja, teraz) {
    var kiedy = aktualizacja && typeof aktualizacja.kiedy === 'string' ? aktualizacja.kiedy : '';
    var ms = parsujCzas(kiedy);
    if (isNaN(ms)) return { jest: false, stara: false, kiedy: '' };
    return { jest: true, stara: teraz - ms > 48 * MS_GODZINA, kiedy: kiedy };
  }

  function miesiace(jezykKod) {
    return jezykKod === 'en'
      ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      : ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
  }

  function formatujDate(iso, jezykKod) {
    var ms = parsujCzas(iso);
    if (isNaN(ms)) return t('brakDanych');
    var d = new Date(ms);
    var dd = String(d.getUTCDate()).padStart(2, '0');
    var mm = d.getUTCMonth();
    var rrrr = d.getUTCFullYear();
    if (jezykKod === 'en') return dd + ' ' + miesiace('en')[mm] + ' ' + rrrr;
    return dd + '.' + String(mm + 1).padStart(2, '0') + '.' + rrrr;
  }

  function formatujLiczbe(n, jezykKod) {
    var v = Math.round(Number(n) || 0);
    var s = String(Math.abs(v));
    var sep = jezykKod === 'en' ? ',' : ' ';
    s = s.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
    return (v < 0 ? '-' : '') + s;
  }

  function formatujStrata(x) {
    return typeof x === 'number' && isFinite(x) ? x.toFixed(2) : t('brakDanych');
  }

  var RODZAJE = { model: 1, dataset: 1, space: 1 };

  function normalizujRepos(lista, rodzaj) {
    if (!Array.isArray(lista)) return [];
    var wynik = [];
    var widziane = {};
    for (var i = 0; i < lista.length; i++) {
      var x = lista[i];
      if (!x || typeof x.id !== 'string' || !x.id) continue;
      if (x.private === true) continue;
      if (widziane[x.id]) continue;
      widziane[x.id] = true;
      wynik.push({
        id: x.id,
        autor: typeof x.author === 'string' && x.author ? x.author : x.id.split('/')[0],
        rodzaj: RODZAJE[rodzaj] ? rodzaj : 'model',
        utworzono: typeof x.createdAt === 'string' ? x.createdAt : '',
        zmiana: typeof x.lastModified === 'string' ? x.lastModified : '',
        pobrania: typeof x.downloads === 'number' ? x.downloads : 0,
        polubienia: typeof x.likes === 'number' ? x.likes : 0,
        pliki: Array.isArray(x.siblings)
          ? x.siblings.map(function (s) { return s && s.rfilename; }).filter(function (s) { return typeof s === 'string'; })
          : []
      });
    }
    return wynik;
  }

  function mojaNazwa(id) {
    return String(id).split('/').slice(-1)[0];
  }

  function linkRepo(id) {
    return API + '/' + id;
  }

  function czyPunktKontrolny(nazwa) {
    var baza = String(nazwa).split('/').pop();
    return /ckpt|checkpoint/i.test(baza) && /\.(pt|pth|bin|safetensors|h5)$/i.test(baza);
  }

  function krokZPliku(nazwa) {
    var baza = String(nazwa).split('/').pop();
    var m = /step[_-]?(\d+)/i.exec(baza);
    if (m) return parseInt(m[1], 10);
    m = /(?:ckpt|checkpoint)[_-]?(\d+(?:\.\d+)?)(k)?/i.exec(baza);
    if (!m) return null;
    var n = parseFloat(m[1]);
    if (m[2]) n = n * 1000;
    return Math.round(n);
  }

  function krokZKatalogu(nazwa) {
    var czesci = String(nazwa).split('/');
    for (var i = 0; i < czesci.length; i++) {
      var m = /^step[-_](\d+)$/i.exec(czesci[i]);
      if (m) return parseInt(m[1], 10);
    }
    return null;
  }

  function podsumujPunkty(pliki) {
    var widziane = {};
    var liczba = 0;
    var ostatni = '';
    var krok = null;
    function dodaj(k, nazwa) {
      liczba++;
      if (k !== null && (krok === null || k > krok)) {
        krok = k;
        ostatni = nazwa;
      }
    }
    for (var i = 0; i < pliki.length; i++) {
      var p = pliki[i];
      var kk = krokZKatalogu(p);
      if (kk !== null) {
        if (!widziane['k' + kk]) {
          widziane['k' + kk] = true;
          dodaj(kk, 'step-' + kk);
        }
        continue;
      }
      if (czyPunktKontrolny(p)) dodaj(krokZPliku(p), p);
    }
    return { liczba: liczba, ostatni: ostatni, krok: krok };
  }

  function klasyfikuj(repo) {
    var kopia = {};
    for (var k in repo) {
      if (Object.prototype.hasOwnProperty.call(repo, k)) kopia[k] = repo[k];
    }
    if (/(checkpoint|ckpts?)/i.test(repo.id)) kopia.rodzaj = 'checkpoint';
    kopia.punkty = podsumujPunkty(repo.pliki);
    kopia.maLog = repo.pliki.some(function (p) { return /^logs\/events\.jsonl$/i.test(p); });
    return kopia;
  }

  function czyNowy(repo) {
    return Boolean(repo.utworzono && repo.zmiana && dzien(repo.utworzono) === dzien(repo.zmiana));
  }

  function zbudujDni(repos, teraz, ile) {
    var dni = [];
    var mapa = {};
    var start = Date.UTC(new Date(teraz).getUTCFullYear(), new Date(teraz).getUTCMonth(), new Date(teraz).getUTCDate());
    for (var i = ile - 1; i >= 0; i--) {
      var d = new Date(start - i * MS_DZIEN);
      var klucz = d.toISOString().slice(0, 10);
      var wpis = { data: klucz, m: 0, d: 0, s: 0, c: 0, razem: 0 };
      dni.push(wpis);
      mapa[klucz] = wpis;
    }
    for (var j = 0; j < repos.length; j++) {
      var r = repos[j];
      var kl = dzien(r.zmiana);
      var w = mapa[kl];
      if (!w) continue;
      if (r.rodzaj === 'dataset') w.d++;
      else if (r.rodzaj === 'space') w.s++;
      else if (r.rodzaj === 'checkpoint') w.c++;
      else w.m++;
      w.razem++;
    }
    return dni;
  }

  function ostatnieZmiany(repos, ile, filtrDnia) {
    var lista = repos.filter(function (r) { return parsujCzas(r.zmiana) === parsujCzas(r.zmiana); });
    if (filtrDnia) lista = lista.filter(function (r) { return dzien(r.zmiana) === filtrDnia; });
    lista.sort(function (a, b) { return parsujCzas(b.zmiana) - parsujCzas(a.zmiana); });
    return lista.slice(0, ile);
  }

  function rodzinaNazwy(nazwa) {
    var n = String(nazwa);
    var bezWersji = n.replace(/[-_. ]?v?\d[\w.]*$/i, '');
    return bezWersji.length >= 2 ? bezWersji : n;
  }

  function grupujZmiany(lista) {
    var grupy = [];
    var mapa = {};
    (Array.isArray(lista) ? lista : []).forEach(function (r) {
      var rodzina = rodzinaNazwy(mojaNazwa(r.id));
      var klucz = r.rodzaj + '|' + dzien(r.zmiana) + '|' + rodzina;
      if (!mapa[klucz]) {
        mapa[klucz] = { rodzaj: r.rodzaj, dzien: dzien(r.zmiana), prefiks: rodzina, elementy: [] };
        grupy.push(mapa[klucz]);
      }
      mapa[klucz].elementy.push(r);
    });
    return grupy.map(function (g) {
      return g.elementy.length > 1 ? { grupa: g } : { pojedyncza: g.elementy[0] };
    });
  }

  function topPobrania(repos, ile) {
    var lista = repos.filter(function (r) { return r.pobrania > 0; });
    lista.sort(function (a, b) {
      if (b.pobrania !== a.pobrania) return b.pobrania - a.pobrania;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });
    return lista.slice(0, ile);
  }

  var NAZWY_TESTOW = {
    ifeval: 'IFEval',
    automationbench: 'AutomationBench',
    hle: 'HLE',
    terminal_bench_2_1: 'Terminal-Bench 2.1',
    arc_easy: 'ARC-Easy',
    arc_challenge: 'ARC-Challenge',
    hellaswag: 'HellaSwag',
    mmlu: 'MMLU',
    gpqa_diamond: 'GPQA Diamond',
    ruler_128k: 'RULER 128K',
    ruler_64k: 'RULER 64K',
    bfcl_v4: 'BFCL V4',
    bfcl_v3: 'BFCL V3',
    agent_panel: 'Agent Panel',
    multiblimp_pl: 'MultiBLiMP PL'
  };

  var ALIASY_TESTOW = {
    ifeval: ['IFEval'],
    arc_easy: ['ARC-Easy'],
    arc_challenge: ['ARC-Challenge'],
    gpqa_diamond: ['GPQA Diamond'],
    ruler_128k: ['RULER 128K'],
    bfcl_v4: ['BFCL V4'],
    agent_panel: ['Agent Panel'],
    multiblimp_pl: ['MultiBLiMP PL']
  };

  var ALIASY_MODELI = {
    'wrobel-rl-02': ['Wrobel-1.7B-RL-02'],
    'ref-bielik-11b': ['Bielik 11B'],
    'slayer1b-30-11': ['Slayer1B 30.11']
  };

  var SLOWA_TESTU = {
    arc: 'ARC',
    bfcl: 'BFCL',
    ruler: 'RULER',
    gpqa: 'GPQA',
    mmlu: 'MMLU',
    ifeval: 'IFEval',
    multiblimp: 'MultiBLiMP',
    hellaswag: 'HellaSwag',
    winogrande: 'Winogrande',
    truthfulqa: 'TruthfulQA',
    pl: 'PL',
    en: 'EN'
  };

  function czytelnaNazwaTestu(klucz, etykiety) {
    var k = String(klucz);
    if (etykiety && typeof etykiety[k] === 'string' && etykiety[k]) return etykiety[k];
    if (Object.prototype.hasOwnProperty.call(NAZWY_TESTOW, k)) return NAZWY_TESTOW[k];
    var slowa = k.split(/[_\-\s]+/).filter(Boolean).map(function (s) {
      var maly = s.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(SLOWA_TESTU, maly)) return SLOWA_TESTU[maly];
      var m = /^(\d+)(k|m|b)$/.exec(maly);
      if (m) return m[1] + m[2].toUpperCase();
      if (/^v\d+$/.test(maly)) return maly.toUpperCase();
      return maly.charAt(0).toUpperCase() + maly.slice(1);
    });
    return slowa.join(' ') || k;
  }

  function etykietaZeWpisu(w) {
    if (typeof w === 'string') return w;
    if (w && typeof w === 'object') {
      return w.label || w.name || w.title || w.display_name || '';
    }
    return '';
  }

  function etykietyAreny(dane) {
    var wynik = {};
    if (!dane || Array.isArray(dane) || typeof dane !== 'object') return wynik;
    ['test_labels', 'labels', 'tests', 'metrics', 'metrics_meta'].forEach(function (k) {
      var z = dane[k];
      if (!z) return;
      if (Array.isArray(z)) {
        z.forEach(function (w) {
          if (!w || typeof w !== 'object') return;
          var id = w.id || w.key || w.test;
          if (typeof id !== 'string' || !id) return;
          var etykieta = etykietaZeWpisu(w);
          if (etykieta) wynik[id] = etykieta;
        });
      } else if (typeof z === 'object') {
        Object.keys(z).forEach(function (k2) {
          var etykieta = etykietaZeWpisu(z[k2]);
          if (etykieta) wynik[k2] = etykieta;
        });
      }
    });
    return wynik;
  }

  function modeleAreny(dane) {
    if (Array.isArray(dane)) return dane;
    if (dane && typeof dane === 'object') {
      var klucze = ['models', 'modele', 'results', 'arena', 'entries'];
      for (var i = 0; i < klucze.length; i++) {
        if (Array.isArray(dane[klucze[i]])) return dane[klucze[i]];
      }
    }
    return [];
  }

  function kluczNazwy(nazwa) {
    return String(nazwa === null || nazwa === undefined ? '' : nazwa)
      .toLowerCase()
      .replace(/[^0-9a-z\u00c0-\u024f]+/g, '');
  }

  function kluczeTestu(klucz) {
    var zbior = {};
    zbior[kluczNazwy(klucz)] = true;
    zbior[kluczNazwy(czytelnaNazwaTestu(klucz))] = true;
    (ALIASY_TESTOW[klucz] || []).forEach(function (n) { zbior[kluczNazwy(n)] = true; });
    return Object.keys(zbior);
  }

  function kluczeModelu(model) {
    var m = model || {};
    var zbior = {};
    [m.id, m.nazwa].forEach(function (n) {
      if (!n) return;
      zbior[kluczNazwy(n)] = true;
      (ALIASY_MODELI[n] || []).forEach(function (a) { zbior[kluczNazwy(a)] = true; });
    });
    return Object.keys(zbior);
  }

  function indeksLeaderboard(dane) {
    var wpisy = [];
    (Array.isArray(dane) ? dane : []).forEach(function (x) {
      if (!x || typeof x !== 'object' || typeof x.benchmark !== 'string' || !x.benchmark) return;
      var model = x.model || x.model_name || x.model_id || x.id || '';
      wpisy.push({ model: kluczNazwy(model), test: kluczNazwy(x.benchmark) });
    });
    return wpisy;
  }

  function jestWLeaderboardzie(indeks, model, kluczTestu) {
    var testy = kluczeTestu(kluczTestu);
    var modele = kluczeModelu(model);
    return (Array.isArray(indeks) ? indeks : []).some(function (w) {
      return testy.indexOf(w.test) !== -1 && (w.model === '' || modele.indexOf(w.model) !== -1);
    });
  }

  function brakiAreny(lista) {
    var modele = modeleAreny(lista).filter(function (x) {
      return x && typeof x === 'object';
    });
    var etykiety = etykietyAreny(lista);
    var nazwyTestow = [];
    var obecne = {};
    modele.forEach(function (x) {
      var metryki = x.metrics && typeof x.metrics === 'object' ? x.metrics : {};
      Object.keys(metryki).forEach(function (k) {
        var v = metryki[k];
        if (typeof v !== 'number' && v !== null) return;
        if (!(k in obecne)) {
          obecne[k] = 0;
          nazwyTestow.push(k);
        }
      });
    });
    var wynikModeli = modele.map(function (x) {
      var metryki = x.metrics && typeof x.metrics === 'object' ? x.metrics : {};
      Object.keys(metryki).forEach(function (k) {
        if (typeof metryki[k] === 'number' && k in obecne) obecne[k]++;
      });
      return { surowy: x, metryki: metryki };
    });
    var testy = nazwyTestow.map(function (k) {
      return { test: k, nazwa: czytelnaNazwaTestu(k, etykiety), obecne: obecne[k], brakuje: modele.length - obecne[k] };
    });
    testy.sort(function (a, b) { return b.brakuje - a.brakuje || (a.test < b.test ? -1 : 1); });
    var perModel = wynikModeli.map(function (w) {
      var x = w.surowy;
      return {
        id: typeof x.id === 'string' ? x.id : '',
        nazwa: typeof x.name === 'string' && x.name ? x.name : (typeof x.id === 'string' ? x.id : '?'),
        odniesienie: x.is_reference === true,
        brakuje: nazwyTestow.filter(function (k) { return typeof w.metryki[k] !== 'number'; })
      };
    });
    return { modele: perModel, testy: testy, ileModeli: modele.length, etykiety: etykiety };
  }

  function podsumujLeaderboard(dane) {
    var lista = (Array.isArray(dane) ? dane : []).filter(function (x) {
      return x && typeof x === 'object';
    });
    var testy = {};
    var ostatni = '';
    lista.forEach(function (x) {
      if (typeof x.benchmark === 'string' && x.benchmark) testy[x.benchmark] = true;
      if (typeof x.date === 'string' && x.date > ostatni) ostatni = x.date;
    });
    return { pomiarow: lista.length, testow: Object.keys(testy).length, ostatni: ostatni };
  }

  function parsujOgonLogu(tekst) {
    if (typeof tekst !== 'string') return null;
    var linie = tekst.split('\n');
    for (var i = linie.length - 1; i >= 0; i--) {
      var linia = linie[i].trim();
      if (linia.charAt(0) !== '{') continue;
      var x = null;
      try {
        x = JSON.parse(linia);
      } catch (e) {
        continue;
      }
      if (!x || typeof x !== 'object') continue;
      var krok = typeof x.updates === 'number' ? x.updates : typeof x.step === 'number' ? x.step : null;
      var strata = x.metrics && typeof x.metrics.loss === 'number'
        ? x.metrics.loss
        : typeof x.loss === 'number' ? x.loss : null;
      if (krok !== null || strata !== null) return { krok: krok, strata: strata };
    }
    return null;
  }

  function nowyLicznik(limit) {
    var n = 0;
    return {
      wez: function () { if (n >= limit) return false; n++; return true; },
      ile: function () { return n; }
    };
  }

  function wybierzFetch(fetchImpl) {
    if (typeof fetchImpl === 'function') return fetchImpl;
    if (typeof fetch === 'function') return fetch;
    return null;
  }

  function bladHttp(odp) {
    var e = new Error('HTTP ' + (odp ? odp.status : '?'));
    e.status = odp ? odp.status : 0;
    return e;
  }

  async function pobierzJson(url, licznik, fetchImpl) {
    if (licznik && !licznik.wez()) throw new Error('limit zapytan');
    var f = wybierzFetch(fetchImpl);
    if (!f) throw new Error('brak fetch');
    var odp = await f(url, { headers: { Accept: 'application/json' } });
    if (!odp || !odp.ok) throw bladHttp(odp);
    return odp.json();
  }

  async function pobierzOgon(url, licznik, fetchImpl) {
    if (licznik && !licznik.wez()) throw new Error('limit zapytan');
    var f = wybierzFetch(fetchImpl);
    if (!f) throw new Error('brak fetch');
    var odp = await f(url, { headers: { Range: 'bytes=-' + BAJTY_OGONA } });
    if (!odp || !odp.ok) throw bladHttp(odp);
    return odp.text();
  }

  function $(id) {
    return typeof document !== 'undefined' ? document.getElementById(id) : null;
  }

  function dodaj(e, d) {
    if (d === null || d === undefined || d === false) return;
    if (Array.isArray(d)) {
      d.forEach(function (x) { dodaj(e, x); });
      return;
    }
    if (typeof d === 'string' || typeof d === 'number') {
      e.appendChild(document.createTextNode(String(d)));
      return;
    }
    e.appendChild(d);
  }

  function h(tag, props) {
    var e = document.createElement(tag);
    var p = props || {};
    Object.keys(p).forEach(function (k) {
      var v = p[k];
      if (v === null || v === undefined) return;
      if (k === 'text') e.textContent = v;
      else if (k === 'className') e.className = v;
      else if (k === 'href') e.href = v;
      else if (k === 'onclick') e.addEventListener('click', v);
      else if (k === 'hidden') e.hidden = Boolean(v);
      else e.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) dodaj(e, arguments[i]);
    return e;
  }

  function ustaw(id, zawartosc) {
    var e = $(id);
    if (!e) return;
    e.textContent = '';
    dodaj(e, zawartosc);
  }

  var stan = {
    teraz: Date.now(),
    wybranyDzien: null,
    limitZmian: ILE_ZMIAN,
    repos: [],
    braki: {},
    arena: [],
    arenaBlad: false,
    leaderboard: null,
    leaderboardBlad: false,
    logi: {},
    zapytania: 0,
    aktualizacja: null
  };

  function etykietaRodzaju(rodzaj, nowy) {
    if (rodzaj === 'dataset') return t(nowy ? 'nowyZbior' : 'zmienionyZbior');
    if (rodzaj === 'space') return t(nowy ? 'nowaPrzestrzen' : 'zmienionaPrzestrzen');
    if (rodzaj === 'checkpoint') return t(nowy ? 'nowePunkty' : 'zmienionePunkty');
    return t(nowy ? 'nowyModel' : 'zmienionyModel');
  }

  function klasaRodzaju(rodzaj) {
    if (rodzaj === 'dataset') return 'd';
    if (rodzaj === 'space') return 's';
    if (rodzaj === 'checkpoint') return 'c';
    return 'm';
  }

  function krotkiRodzaj(rodzaj) {
    if (rodzaj === 'dataset') return t('znacznikZbior');
    if (rodzaj === 'space') return t('znacznikPrzestrzen');
    if (rodzaj === 'checkpoint') return t('znacznikPunkty');
    return t('znacznikModel');
  }

  function notaCzesciowa() {
    var brak = Object.keys(stan.braki).some(function (k) { return stan.braki[k]; });
    return brak ? h('p', { className: 'puste' }, t('czescDanych')) : null;
  }

  function renderNaglowek() {
    ustaw('podtytul', t('podtytul'));
    ustaw('h-os', t('hOs'));
    ustaw('h-zmiany', t('hZmiany'));
    ustaw('h-treningi', t('hTreningi'));
    ustaw('h-arena', t('hArena'));
    ustaw('h-pobrania', t('hPobrania'));
    ustaw('zrodlo-os', t('zrodloOs'));
    ustaw('zrodlo-zmiany', t('zrodloZmiany'));
    ustaw('zrodlo-treningi', t('zrodloTreningi'));
    ustaw('zrodlo-arena', t('zrodloArena'));
    ustaw('zrodlo-pobrania', t('zrodloPobrania'));
    ustaw('stopka-tekst', t('stopka'));
    var bpl = $('jezyk-pl');
    var ben = $('jezyk-en');
    if (bpl && ben) {
      bpl.className = jezyk === 'pl' ? 'wybrany' : '';
      ben.className = jezyk === 'en' ? 'wybrany' : '';
      bpl.setAttribute('aria-pressed', String(jezyk === 'pl'));
      ben.setAttribute('aria-pressed', String(jezyk === 'en'));
      if (typeof document !== 'undefined') document.documentElement.lang = jezyk;
    }
  }

  function renderOstatni() {
    var el = $('ostatni-ruch');
    if (!el) return;
    el.className = 'ostatni-ruch';
    if (!stan.repos.length) {
      if (Object.keys(stan.braki).some(function (k) { return stan.braki[k]; })) {
        el.className = 'blad-pobrania';
        ustaw('ostatni-ruch', t('niePobrano'));
      } else {
        ustaw('ostatni-ruch', t('brakDanych'));
      }
      return;
    }
    var naj = stan.repos.slice().sort(function (a, b) {
      return parsujCzas(b.zmiana) - parsujCzas(a.zmiana);
    })[0];
    ustaw('ostatni-ruch', [
      t('ostatniRuch', { co: mojaNazwa(naj.id) + ' (' + krotkiRodzaj(naj.rodzaj) + ')', kiedy: '' }).replace(/,\s*$/, ''),
      h('span', { className: 'kiedy' }, ', ' + wzgledny(naj.zmiana, stan.teraz))
    ]);
  }

  function renderOs() {
    var dni = zbudujDni(stan.repos, stan.teraz, DNI_OSI);
    var maks = dni.reduce(function (a, d) { return Math.max(a, d.razem); }, 0);
    var el = $('os');
    if (!el) return;
    el.textContent = '';
    if (!stan.repos.length && !dni.some(function (d) { return d.razem; })) {
      if (Object.keys(stan.braki).some(function (k) { return stan.braki[k]; })) {
        el.appendChild(h('p', { className: 'blad-pobrania' }, t('niePobrano')));
      }
      return;
    }
    dni.forEach(function (d, i) {
      var wysokosc = maks ? 76 : 0;
      var etykietaDnia = formatujDate(d.data + 'T00:00:00Z', jezyk);
      var opis = t('osDzien', {
        data: etykietaDnia,
        m: t('modeleIle', { n: d.m }),
        d: t('zbioryIle', { n: d.d }),
        s: t('stronyIle', { n: d.s }),
        c: t('zapisyIle', { n: d.c })
      });
      var slupki = h('span', { className: 'os-slupki' },
        ['m', 'd', 's', 'c'].map(function (klucz) {
          var v = d[klucz];
          var wys = maks && v ? Math.max(2, Math.round(v / maks * wysokosc)) : 0;
          return h('span', {
            className: klucz,
            style: 'height:' + wys + 'px'
          });
        })
      );
      var podpis = (i % 5 === 0 || i === dni.length - 1) ? String(Number(d.data.slice(8, 10))) : '';
      var przycisk = h('button', {
        type: 'button',
        className: 'os-dzien' + (stan.wybranyDzien === d.data ? ' wybrany' : ''),
        'aria-label': opis,
        title: opis,
        'aria-pressed': String(stan.wybranyDzien === d.data),
        onclick: function () {
          stan.wybranyDzien = stan.wybranyDzien === d.data ? null : d.data;
          stan.limitZmian = ILE_ZMIAN;
          renderOs();
          renderFiltr();
          renderZmiany();
        }
      }, slupki, h('span', { className: 'os-podpis' }, podpis));
      el.appendChild(przycisk);
    });
    var legenda = t('osLegenda').split('|');
    el.appendChild(h('p', { className: 'os-legenda' }, [
      h('span', { className: 'm' }, legenda[0]),
      h('span', { className: 'd' }, legenda[1]),
      h('span', { className: 's' }, legenda[2]),
      h('span', { className: 'c' }, legenda[3])
    ]));
  }

  function renderFiltr() {
    var el = $('filtr');
    if (!el) return;
    if (!stan.wybranyDzien) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.hidden = false;
    el.textContent = '';
    el.appendChild(document.createTextNode(t('filtrDnia', { data: formatujDate(stan.wybranyDzien + 'T00:00:00Z', jezyk) })));
    el.appendChild(h('button', {
      type: 'button',
      onclick: function () {
        stan.wybranyDzien = null;
        stan.limitZmian = ILE_ZMIAN;
        renderOs();
        renderFiltr();
        renderZmiany();
      }
    }, t('pokazWszystko')));
  }

  function wierszZmiany(r) {
    var nowy = czyNowy(r);
    return h('li', null,
      h('span', { className: 'znacznik ' + klasaRodzaju(r.rodzaj) }, etykietaRodzaju(r.rodzaj, nowy)),
      h('a', { className: 'nazwa', href: linkRepo(r.id) }, mojaNazwa(r.id)),
      h('span', { className: 'meta' }, r.autor + ' · ' + formatujDate(r.zmiana, jezyk) + ' · ' + wzgledny(r.zmiana, stan.teraz))
    );
  }

  function wierszGrupy(g) {
    var pierwszy = g.elementy[0];
    var nowy = czyNowy(pierwszy);
    return h('li', { className: 'grupa-zmian' },
      h('span', { className: 'znacznik ' + klasaRodzaju(pierwszy.rodzaj) }, etykietaRodzaju(pierwszy.rodzaj, nowy)),
      h('span', { className: 'nazwa' }, g.prefiks + ' (' + g.elementy.length + ')'),
      h('span', { className: 'meta' }, formatujDate(pierwszy.zmiana, jezyk) + ' · ' + wzgledny(pierwszy.zmiana, stan.teraz)),
      h('details', { className: 'seria' },
        h('summary', null, t('seriaZmian', { n: g.elementy.length })),
        h('ul', { className: 'seria-lista' }, g.elementy.map(function (r) {
          return h('li', null,
            h('a', { href: linkRepo(r.id) }, mojaNazwa(r.id)),
            h('span', { className: 'meta' }, ' · ' + r.autor + ' · ' + formatujDate(r.zmiana, jezyk)));
        })))
    );
  }

  function renderZmiany() {
    var el = $('zmiany');
    if (!el) return;
    el.textContent = '';
    var lista = ostatnieZmiany(stan.repos, 100000, stan.wybranyDzien);
    if (!lista.length) {
      el.appendChild(h('li', { className: 'puste' }, t('brakZmian')));
      return;
    }
    var grupy = grupujZmiany(lista);
    grupy.slice(0, stan.limitZmian).forEach(function (w) {
      el.appendChild(w.grupa ? wierszGrupy(w.grupa) : wierszZmiany(w.pojedyncza));
    });
    if (grupy.length > stan.limitZmian) {
      el.appendChild(h('li', { className: 'wiecej' },
        h('button', {
          type: 'button',
          onclick: function () {
            stan.limitZmian += ILE_ZMIAN_WIECEJ;
            renderZmiany();
          }
        }, t('pokazWiecej') + ' (' + (grupy.length - stan.limitZmian) + ')')));
    }
  }

  function kartaTreningu(r) {
    var dni = dniMiedzy(r.zmiana, stan.teraz);
    var karta = h('div', { className: 'trening' });
    karta.appendChild(h('h3', { className: 'tytul-treningu' }, h('a', { href: linkRepo(r.id) }, mojaNazwa(r.id))));
    var czesci = [t('punktowKontrolnych', { n: r.punkty.liczba })];
    if (r.punkty.ostatni) czesci.push(t('ostatniPunkt', { nazwa: r.punkty.ostatni.split('/').pop() }));
    if (r.punkty.krok !== null) czesci.push(t('krok', { n: formatujLiczbe(r.punkty.krok, jezyk) }));
    karta.appendChild(h('p', { className: 'szczegoly' }, czesci.join(' · ')));
    karta.appendChild(h('p', { className: 'szczegoly' }, t('zmianaRepozytorium', {
      data: formatujDate(r.zmiana, jezyk),
      kiedy: wzgledny(r.zmiana, stan.teraz)
    })));
    karta.appendChild(dni !== null && dni >= DNI_RUCHU
      ? h('span', { className: 'brak-ruchu' }, t('brakRuchu', { n: dni }))
      : h('span', { className: 'ruch' }, t('ruch', { kiedy: wzgledny(r.zmiana, stan.teraz) })));
    var log = stan.logi[r.id];
    if (log) {
      karta.appendChild(h('p', { className: 'szczegoly' }, t('logOstatni', {
        k: log.krok !== null ? formatujLiczbe(log.krok, jezyk) : t('brakDanych'),
        l: formatujStrata(log.strata)
      })));
    }
    return karta;
  }

  function renderTreningi() {
    var el = $('treningi');
    if (!el) return;
    el.textContent = '';
    var lista = stan.repos
      .filter(function (r) { return r.rodzaj === 'checkpoint'; })
      .sort(function (a, b) { return parsujCzas(b.zmiana) - parsujCzas(a.zmiana); })
      .slice(0, ILE_TRENINGOW);
    if (!lista.length) {
      var brak = Object.keys(stan.braki).some(function (k) { return stan.braki[k]; });
      el.appendChild(brak
        ? h('p', { className: 'blad-pobrania' }, t('niePobrano'))
        : h('p', { className: 'puste' }, t('brakDanych')));
      return;
    }
    var zRuchem = lista.filter(function (r) {
      var dni = dniMiedzy(r.zmiana, stan.teraz);
      return dni !== null && dni < DNI_RUCHU;
    });
    var wczesniejsze = lista.filter(function (r) { return zRuchem.indexOf(r) === -1; });
    el.appendChild(h('h3', { className: 'podtytul-treningow' }, t('hTreningiRuch', { n: DNI_RUCHU })));
    if (zRuchem.length) {
      zRuchem.forEach(function (r) { el.appendChild(kartaTreningu(r)); });
    } else {
      el.appendChild(h('p', { className: 'puste' }, t('brakTreningu')));
    }
    if (wczesniejsze.length) {
      var szczegoly = h('details', { className: 'wczesniejsze' },
        h('summary', null, t('wczesniejszeTreningi', { n: wczesniejsze.length })));
      wczesniejsze.forEach(function (r) { szczegoly.appendChild(kartaTreningu(r)); });
      el.appendChild(szczegoly);
    }
  }

  function renderArena() {
    var el = $('arena');
    if (!el) return;
    el.textContent = '';
    if (stan.arenaBlad) {
      el.appendChild(h('p', { className: 'blad-pobrania' }, t('niePobrano')));
    } else {
      var b = brakiAreny(stan.arena);
      if (!b.ileModeli) {
        el.appendChild(h('p', { className: 'puste' }, t('brakDanych')));
      } else {
        el.appendChild(h('p', { className: 'szczegoly' }, t('modeliAreny', { n: b.ileModeli })));
        var top = b.testy.filter(function (x) { return x.brakuje > 0; }).slice(0, ILE_TESTOW_TABELA);
        if (top.length) {
          el.appendChild(h('table', { className: 'arena-tabela' },
            h('caption', null, t('arenaTabela')),
            h('thead', null, h('tr', null,
              h('th', { scope: 'col' }, t('kolumnaTest')),
              h('th', { scope: 'col' }, t('kolumnaModele')))),
            h('tbody', null, top.map(function (x) {
              return h('tr', null,
                h('td', null, x.nazwa),
                h('td', { className: 'liczba' }, t('ileBrakuje', { n: x.brakuje, m: b.ileModeli })));
            }))
          ));
        }
        var modeleBox = h('details', { className: 'arena-modele' },
          h('summary', null, t('arenaModele', { n: b.ileModeli })));
        var indeks = stan.leaderboard ? indeksLeaderboard(stan.leaderboard) : [];
        b.modele.forEach(function (m) {
          var karta = h('div', { className: 'arena-model' });
          karta.appendChild(h('p', { className: 'nazwa-areny' },
            m.nazwa,
            m.odniesienie ? h('span', { className: 'meta' }, ' · ' + t('modelOdniesienia')) : null));
          var brakujace = m.brakuje.map(function (k) {
            return {
              nazwa: czytelnaNazwaTestu(k, b.etykiety),
              wLeaderboardzie: jestWLeaderboardzie(indeks, m, k)
            };
          });
          var nazwy = brakujace.map(function (x) {
            return x.wLeaderboardzie ? x.nazwa + ' (' + t('wLeaderboardzie') + ')' : x.nazwa;
          });
          if (!nazwy.length) {
            karta.appendChild(h('p', { className: 'braki' }, t('komplet')));
          } else {
            karta.appendChild(h('p', { className: 'braki' },
              t('brakTestu', { lista: nazwy.slice(0, ILE_NAZW_ARENY).join(', ') })));
            if (nazwy.length > ILE_NAZW_ARENY) {
              karta.appendChild(h('details', { className: 'arena-reszta' },
                h('summary', null, t('orazInnych', { n: nazwy.length - ILE_NAZW_ARENY })),
                h('p', { className: 'braki' }, nazwy.slice(ILE_NAZW_ARENY).join(', '))));
            }
            if (brakujace.some(function (x) { return !x.wLeaderboardzie; })) {
              karta.appendChild(h('p', { className: 'zacheta' },
                h('a', { href: API + '/spaces/SlayerLab/post-training-arena' }, t('zacheta'))));
            }
          }
          modeleBox.appendChild(karta);
        });
        el.appendChild(modeleBox);
      }
    }
    var lb = $('arena');
    if (lb) {
      if (stan.leaderboard) {
        var p = podsumujLeaderboard(stan.leaderboard);
        lb.appendChild(h('p', { className: 'szczegoly' },
          t('leaderboardInfo', {
            n: formatujLiczbe(p.pomiarow, jezyk),
            t: formatujLiczbe(p.testow, jezyk),
            data: p.ostatni ? formatujDate(p.ostatni, jezyk) : t('brakDanych')
          }) + ' ',
          h('a', { href: API + '/spaces/SlayerLab/leaderboard-pl' }, 'leaderboard-pl')));
      } else if (stan.leaderboardBlad) {
        lb.appendChild(h('p', { className: 'puste' }, 'leaderboard-pl: ' + t('niePobrano')));
      }
    }
  }

  function renderPobrania() {
    var el = $('pobrania');
    if (!el) return;
    el.textContent = '';
    var lista = topPobrania(stan.repos, ILE_POBRAN);
    if (!lista.length) {
      var brak = Object.keys(stan.braki).some(function (k) { return stan.braki[k]; });
      el.appendChild(h('li', { className: 'puste' }, brak ? t('niePobrano') : t('bezPobran')));
      return;
    }
    lista.forEach(function (r) {
      el.appendChild(h('li', null,
        h('span', { className: 'imie' }, h('a', { className: 'nazwa-repo', href: linkRepo(r.id) }, mojaNazwa(r.id))),
        h('span', { className: 'ile', title: t('pobraniaIle', { n: r.pobrania }) }, formatujLiczbe(r.pobrania, jezyk))
      ));
    });
  }

  function renderStopka() {
    var el = $('stopka-tekst');
    if (!el) return;
    el.textContent = '';
    el.appendChild(document.createTextNode(t('stopka') + ' '));
    el.appendChild(h('span', { className: 'liczba' }, t('zapytania', { n: stan.zapytania, limit: LIMIT_ZAPYTAN })));
    ustaw('stopka-autor', t('autorStrony'));
    ustaw('stopka-linki', [
      h('a', { href: API + '/spaces/SlayerLab/leaderboard-pl' }, 'leaderboard-pl'),
      ' · ',
      h('a', { href: API + '/spaces/SlayerLab/post-training-arena' }, 'post-training-arena')
    ]);
  }

  function renderAktualizacja() {
    var el = $('aktualizacja');
    if (!el) return;
    var s = stanAktualizacji(stan.aktualizacja, stan.teraz);
    el.className = s.stara ? 'aktualizacja ostrzezenie' : 'aktualizacja';
    el.textContent = '';
    if (!s.jest) {
      // strona bez dziennego zrzutu: dane sa pobierane na zywo, wiec nie ma czego datowac
      return;
    }
    el.appendChild(document.createTextNode(t('ostatniaAktualizacja', {
      data: formatujDate(s.kiedy, jezyk) + ' (' + wzgledny(s.kiedy, stan.teraz) + ')'
    })));
    if (s.stara) el.appendChild(document.createTextNode(' – ' + t('daneStare')));
  }

  function renderCalosc() {
    renderNaglowek();
    renderOstatni();
    renderOs();
    renderFiltr();
    renderZmiany();
    renderTreningi();
    renderArena();
    renderPobrania();
    renderStopka();
    renderAktualizacja();
  }

  function adresyZrodel() {
    return {
      listy: {
        model: API + '/api/models?author=SlayerLab&limit=500&full=true',
        dataset: API + '/api/datasets?author=SlayerLab&limit=500&full=true',
        space: API + '/api/spaces?author=SlayerLab&limit=500&full=true'
      },
      arena: API + '/spaces/SlayerLab/post-training-arena/raw/main/data.json',
      leaderboard: API + '/spaces/SlayerLab/leaderboard-pl/raw/main/results.json'
    };
  }

  async function zbierzDane(licznik) {
    var adresy = adresyZrodel();
    var rodzaje = ['model', 'dataset', 'space'];
    var wyniki = await Promise.allSettled(rodzaje.map(function (r) {
      return pobierzJson(adresy.listy[r], licznik);
    }));
    var repos = [];
    var braki = {};
    wyniki.forEach(function (w, i) {
      if (w.status === 'fulfilled') repos = repos.concat(normalizujRepos(w.value, rodzaje[i]));
      else braki[rodzaje[i]] = true;
    });
    return { repos: repos.map(klasyfikuj), braki: braki };
  }

  async function odswiez() {
    var licznik = nowyLicznik(LIMIT_ZAPYTAN);
    var adresy = adresyZrodel();
    stan.teraz = Date.now();
    stan.wybranyDzien = null;
    stan.logi = {};
    var zebrane = await zbierzDane(licznik);
    stan.repos = zebrane.repos;
    stan.braki = zebrane.braki;
    var dodatkowe = [];
    dodatkowe.push(
      pobierzJson(adresy.arena, licznik)
        .then(function (d) { stan.arena = d; stan.arenaBlad = false; })
        .catch(function () { stan.arena = []; stan.arenaBlad = true; })
    );
    dodatkowe.push(
      pobierzJson(adresy.leaderboard, licznik)
        .then(function (d) { stan.leaderboard = d; stan.leaderboardBlad = false; })
        .catch(function () { stan.leaderboard = null; stan.leaderboardBlad = true; })
    );
    var zLogami = stan.repos
      .filter(function (r) { return r.rodzaj === 'checkpoint' && r.maLog; })
      .sort(function (a, b) { return parsujCzas(b.zmiana) - parsujCzas(a.zmiana); })
      .slice(0, ILE_LOGOW);
    zLogami.forEach(function (r) {
      dodatkowe.push(
        pobierzOgon(API + '/' + r.id + '/resolve/main/logs/events.jsonl', licznik)
          .then(function (tekst) { stan.logi[r.id] = parsujOgonLogu(tekst); })
          .catch(function () { stan.logi[r.id] = null; })
      );
    });
    await Promise.all(dodatkowe);
    stan.zapytania = licznik.ile();
    renderCalosc();
  }

  async function wczytajAktualizacje(fetchImpl) {
    var f = wybierzFetch(fetchImpl);
    if (!f) return null;
    try {
      var odp = await f('dane/stan.json', { headers: { Accept: 'application/json' } });
      if (!odp || !odp.ok) return null;
      var dane = await odp.json();
      if (dane && typeof dane.zaktualizowano === 'string') {
        stan.aktualizacja = { kiedy: dane.zaktualizowano, pozycje: dane.pozycje || null };
      }
    } catch (e) {
      return null;
    }
    renderAktualizacja();
    return stan.aktualizacja;
  }

  function init() {
    if (typeof document === 'undefined') return;
    var bpl = $('jezyk-pl');
    var ben = $('jezyk-en');
    if (bpl) bpl.addEventListener('click', function () { jezyk = 'pl'; renderCalosc(); });
    if (ben) ben.addEventListener('click', function () { jezyk = 'en'; renderCalosc(); });
    renderCalosc();
    wczytajAktualizacje();
    odswiez();
    if (typeof setInterval === 'function') setInterval(odswiez, 600000);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      t: t,
      forma: forma,
      dzien: dzien,
      dniMiedzy: dniMiedzy,
      wzgledny: wzgledny,
      formatujDate: formatujDate,
      formatujLiczbe: formatujLiczbe,
      formatujStrata: formatujStrata,
      normalizujRepos: normalizujRepos,
      mojaNazwa: mojaNazwa,
      linkRepo: linkRepo,
      czyPunktKontrolny: czyPunktKontrolny,
      krokZPliku: krokZPliku,
      podsumujPunkty: podsumujPunkty,
      klasyfikuj: klasyfikuj,
      czyNowy: czyNowy,
      zbudujDni: zbudujDni,
      ostatnieZmiany: ostatnieZmiany,
      rodzinaNazwy: rodzinaNazwy,
      grupujZmiany: grupujZmiany,
      topPobrania: topPobrania,
      brakiAreny: brakiAreny,
      czytelnaNazwaTestu: czytelnaNazwaTestu,
      etykietyAreny: etykietyAreny,
      modeleAreny: modeleAreny,
      kluczNazwy: kluczNazwy,
      kluczeTestu: kluczeTestu,
      kluczeModelu: kluczeModelu,
      indeksLeaderboard: indeksLeaderboard,
      jestWLeaderboardzie: jestWLeaderboardzie,
      podsumujLeaderboard: podsumujLeaderboard,
      parsujOgonLogu: parsujOgonLogu,
      nowyLicznik: nowyLicznik,
      adresyZrodel: adresyZrodel,
      stanAktualizacji: stanAktualizacji,
      wczytajAktualizacje: wczytajAktualizacje,
      pobierzJson: pobierzJson,
      pobierzOgon: pobierzOgon,
      ustawJezyk: function (j) { jezyk = j === 'en' ? 'en' : 'pl'; },
      ustawStan: function (dane) {
        Object.keys(dane).forEach(function (k) { stan[k] = dane[k]; });
      },
      renderCalosc: renderCalosc,
      odswiez: odswiez,
      LIMIT_ZAPYTAN: LIMIT_ZAPYTAN
    };
  }
})();




