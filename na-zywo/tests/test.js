'use strict';

const fs = require('fs');
const path = require('path');
const a = require('../app.js');

const PROBKI = path.join(__dirname, 'probki');

function probka(nazwa) {
  return fs.readFileSync(path.join(PROBKI, nazwa), 'utf8');
}

function probkaJson(nazwa) {
  return JSON.parse(probka(nazwa));
}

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

const TERAZ = Date.parse('2026-12-19T12:00:00Z');

sprawdz('forma odmienia po polsku', () => {
  rownosc(a.forma(1, '{n} model|{n} modele|{n} modeli'), '{n} model');
  rownosc(a.forma(3, '{n} model|{n} modele|{n} modeli'), '{n} modele');
  rownosc(a.forma(12, '{n} model|{n} modele|{n} modeli'), '{n} modeli');
  rownosc(a.forma(22, '{n} model|{n} modele|{n} modeli'), '{n} modele');
});

sprawdz('teksty PL i EN', () => {
  a.ustawJezyk('pl');
  rownosc(a.t('godzinyTemu', { n: 1 }), '1 godzinę temu');
  rownosc(a.t('godzinyTemu', { n: 3 }), '3 godziny temu');
  rownosc(a.t('godzinyTemu', { n: 13 }), '13 godzin temu');
  a.ustawJezyk('en');
  rownosc(a.t('hOs'), 'Last 30 days');
  rownosc(a.t('godzinyTemu', { n: 1 }), '1 hour ago');
  rownosc(a.t('godzinyTemu', { n: 3 }), '3 hours ago');
  a.ustawJezyk('pl');
  rownosc(a.t('hOs'), 'Ostatnie 30 dni');
});

sprawdz('wzgledny czas', () => {
  rownosc(a.wzgledny('2026-12-19T11:30:00Z', TERAZ), 'mniej niż godzinę temu');
  rownosc(a.wzgledny('2026-12-19T09:00:00Z', TERAZ), '3 godziny temu');
  rownosc(a.wzgledny('2026-12-14T12:00:00Z', TERAZ), '5 dni temu');
  rownosc(a.wzgledny('nie-data', TERAZ), 'brak danych');
  rownosc(a.dniMiedzy('2026-12-14T12:00:00Z', TERAZ), 5);
});

sprawdz('formaty daty i liczby', () => {
  rownosc(a.formatujDate('2026-12-14T17:34:06.000Z', 'pl'), '14.12.2026');
  rownosc(a.formatujDate('2026-12-14T17:34:06.000Z', 'en'), '14 Dec 2026');
  rownosc(a.formatujDate('nie-data', 'pl'), 'brak danych');
  rownosc(a.formatujLiczbe(1234567, 'pl'), '1 234 567');
  rownosc(a.formatujLiczbe(1234567, 'en'), '1,234,567');
  rownosc(a.formatujLiczbe(0, 'pl'), '0');
  rownosc(a.formatujStrata(3.2510364), '3.25');
  rownosc(a.formatujStrata(null), 'brak danych');
});

sprawdz('wspolne adresy zrodel dla strony i odswiezania', () => {
  const adresy = a.adresyZrodel();
  rownosc(Object.keys(adresy.listy).sort(), ['dataset', 'model', 'space']);
  rownosc(adresy.listy.model, 'https://huggingface.co/api/models?author=SlayerLab&limit=500&full=true');
  rownosc(adresy.listy.dataset, 'https://huggingface.co/api/datasets?author=SlayerLab&limit=500&full=true');
  rownosc(adresy.listy.space, 'https://huggingface.co/api/spaces?author=SlayerLab&limit=500&full=true');
  rownosc(adresy.arena, 'https://huggingface.co/spaces/SlayerLab/post-training-arena/raw/main/data.json');
  rownosc(adresy.leaderboard, 'https://huggingface.co/spaces/SlayerLab/leaderboard-pl/raw/main/results.json');
});

sprawdz('data ostatniej aktualizacji i ostrzezenie po 48 godzinach', () => {
  rownosc(a.stanAktualizacji(null, TERAZ), { jest: false, stara: false, kiedy: '' });
  rownosc(a.stanAktualizacji({ kiedy: 'nie-data' }, TERAZ).jest, false);
  rownosc(a.stanAktualizacji({ kiedy: '2026-12-18T12:00:00Z' }, TERAZ).stara, false);
  rownosc(a.stanAktualizacji({ kiedy: '2026-12-17T11:00:00Z' }, TERAZ).stara, true);
});

sprawdz('odmiana liczebnikow i jezyk', () => {
  a.ustawJezyk('pl');
  rownosc(a.t('modeleIle', { n: 1 }), '1 model');
  rownosc(a.t('modeleIle', { n: 2 }), '2 modele');
  rownosc(a.t('modeleIle', { n: 5 }), '5 modeli');
  rownosc(a.t('modeleIle', { n: 22 }), '22 modele');
  rownosc(a.t('zbioryIle', { n: 3 }), '3 zbiory');
  rownosc(a.t('stronyIle', { n: 1 }), '1 strona (Space)');
  rownosc(a.t('stronyIle', { n: 2 }), '2 strony (Space)');
  rownosc(a.t('stronyIle', { n: 5 }), '5 stron (Space)');
  rownosc(a.t('zapisyIle', { n: 1 }), '1 zapis treningu');
  rownosc(a.t('zapisyIle', { n: 3 }), '3 zapisy treningu');
  rownosc(a.t('zapisyIle', { n: 12 }), '12 zapisów treningu');
  rownosc(a.t('nowaPrzestrzen'), 'nowa strona (Space)');
  rownosc(a.t('nowePunkty'), 'nowe zapisy treningu');
  rownosc(a.t('podtytul').includes(' - '), false);
});

sprawdz('normalizacja repozytoriow', () => {
  const lista = a.normalizujRepos(probkaJson('modele_male.json'), 'model');
  rownosc(lista.length, 2);
  rownosc(lista[0].id, 'SlayerLab/Slayer1B-1.12');
  rownosc(lista[0].pobrania, 421);
  rownosc(lista[1].pliki.length, 5);
  if (lista.some((r) => r.id === 'SlayerLab/projekt-wewnetrzny')) {
    throw new Error('prywatne repozytorium nie może trafić na listę');
  }
});

sprawdz('brak pol i puste dane', () => {
  rownosc(a.normalizujRepos([], 'model'), []);
  rownosc(a.normalizujRepos(null, 'model'), []);
  const lista = a.normalizujRepos(probkaJson('modele_brak_pol.json'), 'model');
  rownosc(lista.length, 1);
  rownosc(lista[0].autor, 'SlayerLab');
  rownosc(lista[0].pliki, []);
  rownosc(lista[0].pobrania, 0);
});

sprawdz('punkty kontrolne', () => {
  const p = a.podsumujPunkty(['logs/events.jsonl', 'points/ckpt_step_00004100.pt', 'points/ckpt_step_00066218.pt', 'resume/ckpt.pt']);
  rownosc(p.liczba, 3);
  rownosc(p.krok, 66218);
  rownosc(p.ostatni, 'points/ckpt_step_00066218.pt');
  rownosc(a.krokZPliku('final_2m_8x8/ckpt_100k.pt'), 100000);
  rownosc(a.krokZPliku('resume/ckpt.pt'), null);
  const p2 = a.podsumujPunkty(['step-002000/checkpoint.json', 'step-002000/model.safetensors', 'step-010000/model.safetensors']);
  rownosc(p2.liczba, 2);
  rownosc(p2.krok, 10000);
  rownosc(p2.ostatni, 'step-10000');
  rownosc(a.czyPunktKontrolny('README.md'), false);
  rownosc(a.podsumujPunkty([]).liczba, 0);
});

sprawdz('klasyfikacja repozytoriow', () => {
  const modele = a.normalizujRepos(probkaJson('modele_male.json'), 'model');
  const repo = a.klasyfikuj(modele[1]);
  rownosc(repo.rodzaj, 'checkpoint');
  rownosc(repo.maLog, true);
  const zwykly = a.klasyfikuj(modele[0]);
  rownosc(zwykly.rodzaj, 'model');
  rownosc(zwykly.maLog, false);
  rownosc(a.czyNowy({ utworzono: '2026-12-01T10:00:00Z', zmiana: '2026-12-01T12:00:00Z' }), true);
  rownosc(a.czyNowy({ utworzono: '2026-11-01T10:00:00Z', zmiana: '2026-12-01T12:00:00Z' }), false);
  rownosc(a.czyNowy({}), false);
});

sprawdz('os 30 dni', () => {
  const repos = [
    { rodzaj: 'model', zmiana: '2026-12-19T08:00:00Z' },
    { rodzaj: 'dataset', zmiana: '2026-12-19T08:00:00Z' },
    { rodzaj: 'checkpoint', zmiana: '2026-12-01T08:00:00Z' },
    { rodzaj: 'model', zmiana: '2026-01-01T08:00:00Z' }
  ];
  const dni = a.zbudujDni(repos, TERAZ, 30);
  rownosc(dni.length, 30);
  rownosc(dni[29].data, '2026-12-19');
  rownosc(dni[29].m, 1);
  rownosc(dni[29].d, 1);
  rownosc(dni[29].razem, 2);
  rownosc(dni[11].c, 1);
  rownosc(dni[0].razem, 0);
  rownosc(a.zbudujDni([], TERAZ, 30).every((d) => d.razem === 0), true);
});

sprawdz('ostatnie zmiany i filtr dnia', () => {
  const repos = [
    { id: 'a/x', rodzaj: 'model', zmiana: '2026-12-01T08:00:00Z' },
    { id: 'a/y', rodzaj: 'dataset', zmiana: '2026-12-19T08:00:00Z' },
    { id: 'a/z', rodzaj: 'space', zmiana: '2026-12-10T08:00:00Z' },
    { id: 'a/q', rodzaj: 'model', zmiana: 'nie-data' }
  ];
  rownosc(a.ostatnieZmiany(repos, 25, null).map((r) => r.id), ['a/y', 'a/z', 'a/x']);
  rownosc(a.ostatnieZmiany(repos, 2, null).length, 2);
  rownosc(a.ostatnieZmiany(repos, 25, '2026-12-10').map((r) => r.id), ['a/z']);
  rownosc(a.ostatnieZmiany([], 25, null), []);
});

sprawdz('laczenie serii zmian z jednego dnia', () => {
  const lista = [
    { id: 'SlayerLab/tok-32k', rodzaj: 'model', zmiana: '2026-12-19T10:00:00Z' },
    { id: 'SlayerLab/tok-64k', rodzaj: 'model', zmiana: '2026-12-19T09:00:00Z' },
    { id: 'SlayerLab/tok-128k', rodzaj: 'model', zmiana: '2026-12-19T08:00:00Z' },
    { id: 'SlayerLab/tok-256k', rodzaj: 'model', zmiana: '2026-12-19T07:00:00Z' },
    { id: 'SlayerLab/inny-model', rodzaj: 'model', zmiana: '2026-12-19T06:00:00Z' },
    { id: 'SlayerLab/tok-32k', rodzaj: 'dataset', zmiana: '2026-12-19T05:00:00Z' },
    { id: 'SlayerLab/tok-64k', rodzaj: 'model', zmiana: '2026-12-18T05:00:00Z' }
  ];
  const g = a.grupujZmiany(lista);
  rownosc(g.length, 4);
  rownosc(g[0].grupa.elementy.length, 4);
  rownosc(g[0].grupa.prefiks, 'tok');
  rownosc(g[1].pojedyncza.id, 'SlayerLab/inny-model');
  rownosc(g[2].pojedyncza.id, 'SlayerLab/tok-32k');
  rownosc(g[3].pojedyncza.id, 'SlayerLab/tok-64k');
  rownosc(a.grupujZmiany([]), []);
});

sprawdz('najpopularniejsze pobrania', () => {
  const repos = [
    { id: 'b/x', pobrania: 5 },
    { id: 'a/y', pobrania: 5 },
    { id: 'c/z', pobrania: 100 },
    { id: 'd/w', pobrania: 0 }
  ];
  rownosc(a.topPobrania(repos, 10).map((r) => r.id), ['c/z', 'a/y', 'b/x']);
  rownosc(a.topPobrania(repos, 1).map((r) => r.id), ['c/z']);
  rownosc(a.topPobrania([], 10), []);
});

sprawdz('braki areny', () => {
  const b = a.brakiAreny(probkaJson('arena.json'));
  rownosc(b.ileModeli, 3);
  const m1 = b.modele.find((m) => m.id === 'wrobel-rl-02');
  rownosc(m1.brakuje.slice().sort(), ['agent_panel', 'multiblimp_pl']);
  const m2 = b.modele.find((m) => m.id === 'ref-bielik-11b');
  rownosc(m2.odniesienie, true);
  rownosc(m2.brakuje.slice().sort(), ['agent_panel', 'gpqa_diamond']);
  const m3 = b.modele.find((m) => m.id === 'slayer1b-30-11');
  rownosc(m3.brakuje.length, 4);
  rownosc(b.testy[0].brakuje >= b.testy[b.testy.length - 1].brakuje, true);
  rownosc(a.brakiAreny([]).ileModeli, 0);
  rownosc(a.brakiAreny(null).modele, []);
});

sprawdz('czytelne nazwy testow areny', () => {
  rownosc(a.czytelnaNazwaTestu('arc_easy'), 'ARC-Easy');
  rownosc(a.czytelnaNazwaTestu('ruler_128k'), 'RULER 128K');
  rownosc(a.czytelnaNazwaTestu('bfcl_v4'), 'BFCL V4');
  rownosc(a.czytelnaNazwaTestu('ifeval'), 'IFEval');
  rownosc(a.czytelnaNazwaTestu('nowy_test'), 'Nowy Test');
  rownosc(a.czytelnaNazwaTestu('arc_easy', { arc_easy: 'ARC Easy z data.json' }), 'ARC Easy z data.json');
  const dane = {
    test_labels: { arc_easy: 'ARC-Easy (etykieta)' },
    models: [{ id: 'm1', metrics: { arc_easy: null, inny_test: 1 } }]
  };
  rownosc(a.modeleAreny(dane).length, 1);
  rownosc(a.etykietyAreny(dane).arc_easy, 'ARC-Easy (etykieta)');
  const b = a.brakiAreny(dane);
  rownosc(b.testy[0].nazwa, 'ARC-Easy (etykieta)');
  rownosc(a.brakiAreny({ models: [] }).modele, []);
});

sprawdz('leaderboard pokrywa brak areny (jawna tabela dopasowan)', () => {
  const lb = a.indeksLeaderboard(probkaJson('leaderboard.json'));
  const slayer = { id: 'slayer1b-30-11', nazwa: 'Slayer1B 30.11' };
  rownosc(a.jestWLeaderboardzie(lb, slayer, 'ifeval'), true);
  rownosc(a.jestWLeaderboardzie(lb, slayer, 'arc_challenge'), true);
  rownosc(a.jestWLeaderboardzie(lb, slayer, 'arc_easy'), false);
  rownosc(a.jestWLeaderboardzie(lb, slayer, 'agent_panel'), false);
  const lb2 = a.indeksLeaderboard([{ benchmark: 'GPQA Diamond', model: 'Wrobel 1.7B RL 02' }]);
  rownosc(a.jestWLeaderboardzie(lb2, { id: 'wrobel-rl-02', nazwa: 'Wrobel-1.7B-RL-02' }, 'gpqa_diamond'), true);
  rownosc(a.jestWLeaderboardzie(lb2, { id: 'inny-model', nazwa: 'Inny' }, 'gpqa_diamond'), false);
  rownosc(a.jestWLeaderboardzie([], slayer, 'ifeval'), false);
});

sprawdz('podsumowanie leaderboardu', () => {
  const p = a.podsumujLeaderboard(probkaJson('leaderboard.json'));
  rownosc(p.pomiarow, 4);
  rownosc(p.testow, 2);
  rownosc(p.ostatni, '2026-12-10');
  rownosc(a.podsumujLeaderboard([]), { pomiarow: 0, testow: 0, ostatni: '' });
});

sprawdz('parsowanie ogona logu', () => {
  const o = a.parsujOgonLogu(probka('events_ogon.jsonl'));
  rownosc(o.krok, 64820);
  rownosc(o.strata, 3.3253374695777893);
  rownosc(a.parsujOgonLogu(probka('log_inny_format.jsonl')).krok, 1240);
  rownosc(a.parsujOgonLogu(''), null);
  rownosc(a.parsujOgonLogu('jakis tekst\nbez jsona'), null);
  rownosc(a.parsujOgonLogu(null), null);
});

function element(tag) {
  const e = {
    tagName: tag,
    dzieci: [],
    atrybuty: {},
    klasa: '',
    ukryty: false,
    appendChild(d) { e.dzieci.push(d); return d; },
    setAttribute(k, v) { e.atrybuty[k] = String(v); },
    addEventListener() {},
    get textContent() { return e.dzieci.map(tekst).join(''); },
    set textContent(v) { e.dzieci = v === '' || v === null || v === undefined ? [] : [String(v)]; }
  };
  Object.defineProperty(e, 'className', {
    get() { return e.klasa; },
    set(v) { e.klasa = v; }
  });
  Object.defineProperty(e, 'hidden', {
    get() { return e.ukryty; },
    set(v) { e.ukryty = Boolean(v); }
  });
  return e;
}

function tekst(d) {
  if (typeof d === 'string') return d;
  if (!d || !d.dzieci) return '';
  return d.dzieci.map(tekst).join('');
}

const IDENTYFIKATORY = [
  'podtytul', 'h-os', 'h-zmiany', 'h-treningi', 'h-arena', 'h-pobrania',
  'zrodlo-os', 'zrodlo-zmiany', 'zrodlo-treningi', 'zrodlo-arena', 'zrodlo-pobrania',
  'stopka-tekst', 'stopka-autor', 'stopka-linki', 'jezyk-pl', 'jezyk-en', 'ostatni-ruch', 'os', 'filtr', 'zmiany',
  'treningi', 'arena', 'pobrania', 'aktualizacja'
];

function fakeDocument() {
  const mapa = {};
  IDENTYFIKATORY.forEach((id) => { mapa[id] = element('div'); });
  return {
    mapa,
    getElementById(id) { return mapa[id] || null; },
    createElement(tag) { return element(tag); },
    createTextNode(s) { return String(s); },
    documentElement: { lang: 'pl' },
    readyState: 'complete',
    addEventListener() {}
  };
}

function danePrzykladu() {
  const modele = a.normalizujRepos(probkaJson('modele_male.json'), 'model').map(a.klasyfikuj);
  modele.push(a.klasyfikuj({ id: 'SlayerLab/arena', autor: 'SlayerLab', rodzaj: 'space', utworzono: '2026-12-19T03:00:00Z', zmiana: '2026-12-19T03:30:00Z', pliki: [], pobrania: 0 }));
  return {
    teraz: TERAZ,
    wybranyDzien: null,
    repos: modele,
    braki: {},
    arena: probkaJson('arena.json'),
    arenaBlad: false,
    leaderboard: probkaJson('leaderboard.json'),
    leaderboardBlad: false,
    logi: { 'SlayerLab/SlayLiq-v2-1.7B-checkpoints': { krok: 64820, strata: 3.325 } },
    zapytania: 6,
    aktualizacja: null
  };
}

sprawdz('data ostatniej aktualizacji i ostrzezenie po 48 godzinach', () => {
  rownosc(a.stanAktualizacji(null, TERAZ), { jest: false, stara: false, kiedy: '' });
  rownosc(a.stanAktualizacji({ kiedy: 'nie-data' }, TERAZ).jest, false);
  rownosc(a.stanAktualizacji({ kiedy: '2026-12-18T12:00:00Z' }, TERAZ).stara, false);
  rownosc(a.stanAktualizacji({ kiedy: '2026-12-17T11:00:00Z' }, TERAZ).stara, true);
});

sprawdz('rysowanie strony w zastepczym DOM', () => {
  global.document = fakeDocument();
  try {
    a.ustawJezyk('pl');
    a.ustawStan(danePrzykladu());
    a.renderCalosc();
    const d = global.document.mapa;
    if (!d['ostatni-ruch'].textContent.includes('Ostatni ruch')) throw new Error('brak zdania o ostatnim ruchu');
    if (d.aktualizacja.textContent !== '') throw new Error('bez dziennego zrzutu wiersz z data ma byc pusty');
    a.ustawStan({ aktualizacja: { kiedy: '2026-12-18T12:00:00Z' } });
    a.renderCalosc();
    if (!d.aktualizacja.textContent.includes('Dane z: 18.12.2026')) throw new Error('brak daty aktualizacji');
    if (d.aktualizacja.textContent.includes('ponad 48')) throw new Error('ostrzezenie przy swiezych danych');
    a.ustawStan({ aktualizacja: { kiedy: '2026-12-17T11:00:00Z' } });
    a.renderCalosc();
    if (!d.aktualizacja.textContent.includes('ponad 48 godzin')) throw new Error('brak ostrzezenia po 48 godzinach');
    if (!d.aktualizacja.textContent.includes('nie działa')) throw new Error('brak informacji o niedzialajacym odswiezaniu');
    a.ustawStan({ aktualizacja: null });
    a.renderCalosc();
    if (!d['h-os'].textContent.includes('30 dni')) throw new Error('brak tytulu osi');
    if (d.os.dzieci.length < 30) throw new Error('os ma mniej niz 30 slupkow');
    if (!d.zmiany.textContent.includes('Slayer1B-1.12')) throw new Error('brak zmian');
    if (!d.treningi.textContent.includes('SlayLiq-v2-1.7B-checkpoints')) throw new Error('brak treningow');
    if (!d.treningi.textContent.includes('64 820')) throw new Error('brak kroku z logu');
    if (!d.treningi.textContent.includes('Treningi z ruchem w ostatnich 3 dniach')) throw new Error('brak podzialu treningow');
    if (!d.treningi.textContent.includes('Teraz nie widać żadnego trwającego treningu')) throw new Error('brak komunikatu o braku trwajacych treningow');
    if (!d.treningi.textContent.includes('Wcześniejsze treningi')) throw new Error('brak zwinietych wczesniejszych treningow');
    if (!d.arena.textContent.includes('Wrobel-1.7B-RL-02')) throw new Error('brak areny');
    if (!d.arena.textContent.includes('Zrób ten pomiar')) throw new Error('brak zachety');
    if (!d.arena.textContent.includes('Którego testu brakuje najczęściej')) throw new Error('brak tabeli brakow areny');
    if (!d.arena.textContent.includes('GPQA Diamond')) throw new Error('brak czytelnej nazwy testu areny');
    if (!d.arena.textContent.includes('Modele (3)')) throw new Error('brak zwiniętej listy modeli areny');
    if (!d.arena.textContent.includes('jest w leaderboardzie')) throw new Error('brak oznaczenia wyniku z leaderboardu');
    if (!d.pobrania.textContent.includes('421')) throw new Error('brak pobran');
    if (!d['stopka-tekst'].textContent.includes('6 z 12')) throw new Error('brak licznika zapytan');
    if (!d['stopka-autor'].textContent.includes('adgr3 (GitHub), adegier (Hugging Face)')) throw new Error('brak autora strony');
    if (!d['stopka-linki'].textContent.includes('leaderboard-pl')) throw new Error('brak linku do leaderboardu');
    if (!d['stopka-linki'].textContent.includes('post-training-arena')) throw new Error('brak linku do areny');
    if (d['ostatni-ruch'].textContent.includes('projekt-wewnetrzny')) throw new Error('prywatna nazwa na stronie');
  } finally {
    delete global.document;
  }
});

sprawdz('rysowanie strony: bledy zrodel', () => {
  global.document = fakeDocument();
  try {
    a.ustawJezyk('pl');
    const dane = danePrzykladu();
    dane.repos = [];
    dane.braki = { model: true, dataset: true, space: true };
    dane.arenaBlad = true;
    dane.leaderboardBlad = true;
    a.ustawStan(dane);
    a.renderCalosc();
    const d = global.document.mapa;
    if (!d['ostatni-ruch'].textContent.includes('nie udało się pobrać')) throw new Error('brak komunikatu bledu');
    if (!d.arena.textContent.includes('nie udało się pobrać')) throw new Error('arena bez komunikatu bledu');
    if (!d['h-arena'].textContent.includes('areny')) throw new Error('reszta strony nie dziala');
  } finally {
    delete global.document;
  }
});

sprawdz('przelaczenie na angielski', () => {
  global.document = fakeDocument();
  try {
    a.ustawJezyk('en');
    a.ustawStan(danePrzykladu());
    a.renderCalosc();
    const d = global.document.mapa;
    if (!d['h-os'].textContent.includes('Last 30 days')) throw new Error('brak angielskiego tytulu');
    if (!d['ostatni-ruch'].textContent.includes('Last activity')) throw new Error('brak angielskiego zdania');
    a.ustawJezyk('pl');
  } finally {
    delete global.document;
  }
});

sprawdz('lista zmian: 10 domyslnie i pokaz wiecej', () => {
  global.document = fakeDocument();
  try {
    const repos = [];
    for (let i = 1; i <= 12; i++) {
      repos.push({ id: 'SlayerLab/model-' + i, autor: 'SlayerLab', rodzaj: 'model', pliki: [], utworzono: '2026-12-01T00:00:00Z', zmiana: '2026-12-' + String(10 + i) + 'T00:00:00Z' });
    }
    a.ustawJezyk('pl');
    a.ustawStan(danePrzykladu());
    a.ustawStan({ repos: repos.map(a.klasyfikuj), limitZmian: 10 });
    a.renderCalosc();
    const d = global.document.mapa;
    rownosc(d.zmiany.dzieci.length, 11);
    if (!d.zmiany.textContent.includes('pokaż więcej (2)')) throw new Error('brak przycisku pokaz wiecej');
    a.ustawStan({ limitZmian: 20 });
    a.renderCalosc();
    rownosc(global.document.mapa.zmiany.dzieci.length, 12);
    if (global.document.mapa.zmiany.textContent.includes('pokaż więcej')) throw new Error('przycisk zostal po pokazaniu wszystkich');
  } finally {
    delete global.document;
  }
});


(async function () {
  await sprawdzAsync('404 daje blad z kodem', async () => {
    const falszywy = async () => ({ ok: false, status: 404 });
    let blad = null;
    try {
      await a.pobierzJson('https://przyklad/data.json', a.nowyLicznik(12), falszywy);
    } catch (e) {
      blad = e;
    }
    if (!blad) throw new Error('oczekiwano błędu');
    rownosc(blad.status, 404);
  });

  await sprawdzAsync('licznik blokuje nadmiarowe zapytanie', async () => {
    const licznik = a.nowyLicznik(2);
    const falszywy = async () => ({ ok: true, json: async () => ({}), text: async () => '' });
    await a.pobierzJson('u', licznik, falszywy);
    await a.pobierzJson('u', licznik, falszywy);
    let blad = null;
    try {
      await a.pobierzJson('u', licznik, falszywy);
    } catch (e) {
      blad = e;
    }
    if (!blad) throw new Error('trzecie zapytanie powinno być zablokowane');
    rownosc(licznik.ile(), 2);
  });

  await sprawdzAsync('ogon logu pobierany zakresem Range', async () => {
    let naglowki = null;
    const falszywy = async (url, opcje) => {
      naglowki = opcje.headers;
      return { ok: true, text: async () => '{"updates": 5, "metrics": {"loss": 1.5}}' };
    };
    const tekst = await a.pobierzOgon('https://przyklad/log', a.nowyLicznik(12), falszywy);
    rownosc(naglowki.Range, 'bytes=-20000');
    rownosc(a.parsujOgonLogu(tekst).krok, 5);
  });

  await sprawdzAsync('wczytanie daty aktualizacji z dane/stan.json', async () => {
    const falszywy = async () => ({ ok: true, json: async () => ({ zaktualizowano: '2026-12-19T10:00:00Z', pozycje: { model: 5 } }) });
    const wynik = await a.wczytajAktualizacje(falszywy);
    rownosc(wynik.kiedy, '2026-12-19T10:00:00Z');
    rownosc(wynik.pozycje.model, 5);
    const brak = await a.wczytajAktualizacje(async () => ({ ok: false, status: 404 }));
    rownosc(brak, null);
    a.ustawStan({ aktualizacja: null });
  });

  if (process.argv.includes('--live')) {
    await sprawdzAsync('siec: lista modeli SlayerLab', async () => {
      const dane = await a.pobierzJson(
        'https://huggingface.co/api/models?author=SlayerLab&limit=500&full=true',
        a.nowyLicznik(12)
      );
      const lista = a.normalizujRepos(dane, 'model');
      if (lista.length < 1) throw new Error('pusta lista modeli');
      if (!lista.every((r) => r.id.indexOf('SlayerLab/') === 0)) throw new Error('repozytorium obcego autora');
    });

    await sprawdzAsync('siec: cale odswiezenie strony w zastepczym DOM', async () => {
      global.document = fakeDocument();
      try {
        a.ustawJezyk('pl');
        await a.odswiez();
        const d = global.document.mapa;
        if (!d['ostatni-ruch'].textContent.includes('Ostatni ruch')) throw new Error('brak zdania o ostatnim ruchu');
        ['os', 'zmiany', 'treningi', 'arena', 'pobrania'].forEach((id) => {
          if (!d[id].textContent && d[id].dzieci.length === 0) throw new Error('sekcja ' + id + ' pusta');
        });
        if (!d['stopka-tekst'].textContent.includes('z 12')) throw new Error('brak licznika zapytan');
      } finally {
        delete global.document;
      }
    });
  }

  console.log('testy ' + zdane + ' z ' + (zdane + niezdane) +
    (process.argv.includes('--live') ? ' (z siecia)' : ' (bez sieci)'));
  if (niezdane > 0) process.exitCode = 1;
})();
