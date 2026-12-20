(function () {
  'use strict';

  // Kolejnosc grup na stronie; "przygotowaniu" rysujemy osobno, na koncu,
  // w zwiniętej sekcji.
  var GRUPY = ['pl', 'mieszane', 'odpowiedzi', 'pomocnicze'];

  // Wyjatki od domyslnej klasyfikacji (jezyk z karty + liczba wierszy).
  // Wszystko inne: 0 wierszy -> przygotowaniu; jezyki [pl] -> teksty polskie;
  // inne jezyki -> teksty angielskie i mieszane; brak jezykow -> pomocnicze.
  var KLASYFIKACJA = {
    'SlayerLab/Slayer1B-Dataset': 'przygotowaniu',
    'SlayerLab/fabryka-track-polish-mix': 'pomocnicze',
    'SlayerLab/fabryka-track-w-pl': 'pomocnicze',
    'SlayerLab/slayer-1.08b-instruct': 'przygotowaniu',
    'SlayerLab/slayer-1.08b-pretrain': 'przygotowaniu',
    'SlayerLab/slayer-corpus': 'mieszane',
    'SlayerLab/slayer-pl-8x3b': 'pl',
    'SlayerLab/slayer-pl-logika-2b': 'pl',
    'SlayerLab/slayer1b-sft-mix-v3': 'odpowiedzi'
  };

  var NAZWY_JEZYKOW = {
    pl: { pl: 'polski', en: 'angielski', jbo: 'lojban' },
    en: { pl: 'Polish', en: 'English', jbo: 'Lojban' }
  };

  var JEDNOSTKI_TOKENOW = {
    pl: { B: 'mld', bn: 'mld', M: 'mln', K: 'tys.', mld: 'mld', mln: 'mln', miliard: 'mld', milion: 'mln' },
    en: { B: 'B', bn: 'B', M: 'M', K: 'K', mld: 'B', mln: 'M', miliard: 'B', milion: 'M' }
  };

  var POLA_BRAKI = ['opis', 'wiersze', 'rozmiar_bajtow', 'jezyki', 'licencja', 'zrodla',
    'zmieniono', 'pobrania30d', 'tokeny', 'statystyki'];

  var ETYKIETY_BRAKI = {
    opis: 'opis',
    wiersze: 'wiersze',
    rozmiar_bajtow: 'rozmiar',
    jezyki: 'jezyki',
    licencja: 'licencja',
    zrodla: 'zrodla',
    zmieniono: 'zmiana',
    pobrania30d: 'pobrania',
    tokeny: 'tokeny',
    statystyki: 'statystyki'
  };

  var TEKSTY = {
    pl: {
      tytul: 'SlayerLab: z czego uczą się modele',
      podtytul: 'Publiczne zbiory treningowe SlayerLab na Hugging Face · stan z {data} · zbiorów: {n}',
      podsumowanieTytul: 'W skrócie',
      zbiorow: 'zbiorów',
      lacznyRozmiar: 'łączny rozmiar',
      sumaZ: 'z {n} z {w} zbiorów (tylko te, które podają rozmiar)',
      pobrania30: 'pobrania (30 dni)',
      najwiekszy: 'największy zbiór',
      slupkiTytul: 'Dziesięć największych zbiorów',
      slupkiOpis: 'Długość słupka jest proporcjonalna do rozmiaru; największy zbiór ma pełną szerokość.',
      grupa_pl: 'Teksty polskie',
      grupa_mieszane: 'Teksty angielskie i mieszane',
      grupa_odpowiedzi: 'Dane do uczenia odpowiedzi',
      grupa_pomocnicze: 'Dane pomocnicze',
      grupa_przygotowaniu: 'W przygotowaniu lub sama dokumentacja',
      grupaOpis_pl: 'Korpusy tekstów polskich.',
      grupaOpis_mieszane: 'Korpusy angielskie oraz polsko-angielskie.',
      grupaOpis_odpowiedzi: 'Rozmowy i przykłady do dostrajania instrukcyjnego.',
      grupaOpis_pomocnicze: 'Tokenizery, zbiory testowe i kopie.',
      grupaOpis_przygotowaniu: 'Puste zbiory, zbiory w przygotowaniu i karty z samą dokumentacją.',
      wiersze: 'wiersze',
      rozmiar: 'rozmiar',
      jezyki: 'języki',
      licencja: 'licencja',
      zrodla: 'źródła',
      zmiana: 'ostatnia zmiana',
      pobrania: 'pobrania (30 dni)',
      tokeny: 'tokeny',
      statystyki: 'statystyki',
      opis: 'opis',
      szczegoly: 'szczegóły techniczne',
      identyfikator: 'identyfikator',
      konfiguracja: 'konfiguracja',
      podzial: 'podział',
      kolumny: 'kolumny',
      przykladow: 'przykładów',
      cytat: 'cytat z karty o tokenach',
      zrodlaPelne: 'pełna lista źródeł',
      uwagi: 'uwagi',
      brakiTytul: 'Czego nie podają karty zbiorów',
      brakiWstep: 'Pola bez danych nie są pokazywane na kartach. Liczby mówią, ile z {n} zbiorów nie ma danego pola w karcie.',
      rozne: 'różne, zależnie od źródła',
      brak: 'brak danych',
      zapisaneDane: 'zapisane dane',
      naZywo: 'na żywo',
      daneZ: 'Dane z publicznego API Hugging Face (bez klucza).',
      podtytulNaZywo: 'Publiczne zbiory treningowe SlayerLab na Hugging Face · pobrania i daty zmian: na żywo z HF ({kiedy}) · pozostałe dane: zapisane z {data} · zbiorów: {n}',
      podtytulZapisane: 'Publiczne zbiory treningowe SlayerLab na Hugging Face · wszystkie dane zapisane z {data} (odświeżenie na żywo: {powod}) · zbiorów: {n}',
      grupa_nowe: 'Nowe',
      grupaOpis_nowe: 'Zbiory z API HF, których nie ma w zapisanych danych - pokazane samą nazwą.',
      nieWApi: 'brak w API HF - nie usunięto, dane zapisane',
      brakSieci: 'brak połączenia',
      nieUdalo: 'Nie udało się wczytać danych strony. Spróbuj ponownie później.'
    },
    en: {
      tytul: 'SlayerLab: what the models learn from',
      podtytul: 'SlayerLab public training datasets on Hugging Face · as of {data} · datasets: {n}',
      podsumowanieTytul: 'At a glance',
      zbiorow: 'datasets',
      lacznyRozmiar: 'total size',
      sumaZ: 'from {n} of {w} datasets (only those that report a size)',
      pobrania30: 'downloads (30 days)',
      najwiekszy: 'largest dataset',
      slupkiTytul: 'Ten largest datasets',
      slupkiOpis: 'Bar length is proportional to size; the largest dataset is full width.',
      grupa_pl: 'Polish texts',
      grupa_mieszane: 'English and mixed texts',
      grupa_odpowiedzi: 'Answer-training data',
      grupa_pomocnicze: 'Auxiliary data',
      grupa_przygotowaniu: 'In preparation or documentation only',
      grupaOpis_pl: 'Polish text corpora.',
      grupaOpis_mieszane: 'English and Polish-English corpora.',
      grupaOpis_odpowiedzi: 'Conversations and examples for instruction tuning.',
      grupaOpis_pomocnicze: 'Tokenizers, test sets and copies.',
      grupaOpis_przygotowaniu: 'Empty datasets, datasets in preparation and documentation-only cards.',
      wiersze: 'rows',
      rozmiar: 'size',
      jezyki: 'languages',
      licencja: 'license',
      zrodla: 'sources',
      zmiana: 'last changed',
      pobrania: 'downloads (30 days)',
      tokeny: 'tokens',
      statystyki: 'statistics',
      opis: 'description',
      szczegoly: 'technical details',
      identyfikator: 'identifier',
      konfiguracja: 'config',
      podzial: 'split',
      kolumny: 'columns',
      przykladow: 'examples',
      cytat: 'token quote from the card',
      zrodlaPelne: 'full source list',
      uwagi: 'notes',
      brakiTytul: 'What the dataset cards do not provide',
      brakiWstep: 'Fields without data are hidden on the cards. The numbers show how many of the {n} datasets lack each field in their card.',
      rozne: 'varies by source',
      brak: 'no data',
      zapisaneDane: 'saved data',
      naZywo: 'live',
      daneZ: 'Data from the public Hugging Face API (no key).',
      podtytulNaZywo: 'SlayerLab public training datasets on Hugging Face · downloads and change dates: live from HF ({kiedy}) · everything else: saved on {data} · datasets: {n}',
      podtytulZapisane: 'SlayerLab public training datasets on Hugging Face · all data saved on {data} (live refresh: {powod}) · datasets: {n}',
      grupa_nowe: 'New',
      grupaOpis_nowe: 'Datasets from the HF API that are not in the saved data - shown by name only.',
      nieWApi: 'not in the HF API - kept, saved data shown',
      brakSieci: 'no connection',
      nieUdalo: 'Could not load the page data. Please try again later.'
    }
  };

  var jezyk = 'pl';
  var dane = null;
  var opisy = {};
  // Stan odswiezania na zywo: null = jeszcze nie probowano, {stan:'ok'|'blad'}.
  var naZywo = null;
  var noweZbiory = [];

  function t(klucz) {
    var zestaw = TEKSTY[jezyk] || {};
    return zestaw[klucz] !== undefined ? zestaw[klucz] : klucz;
  }

  function locale() {
    return jezyk === 'pl' ? 'pl-PL' : 'en-GB';
  }

  // --- liczby i daty -----------------------------------------------------

  function formatujLiczbe(n) {
    if (typeof n !== 'number' || !isFinite(n)) return null;
    return new Intl.NumberFormat(locale()).format(n);
  }

  function formatujRozmiar(bajty) {
    if (typeof bajty !== 'number' || !isFinite(bajty)) return null;
    var jednostki = ['B', 'kB', 'MB', 'GB', 'TB'];
    var i = 0;
    var w = bajty;
    while (w >= 1000 && i < jednostki.length - 1) { w /= 1000; i += 1; }
    var cyfry = i === 0 ? 0 : (w < 10 ? 2 : (w < 100 ? 1 : 0));
    var f = new Intl.NumberFormat(locale(), { maximumFractionDigits: cyfry });
    return f.format(w) + ' ' + jednostki[i];
  }

  function formatujDate(iso, zGodzina) {
    if (!iso) return null;
    var d = new Date(iso);
    if (isNaN(d.getTime())) return null;
    var opcje = { day: 'numeric', month: 'long', year: 'numeric' };
    if (zGodzina) { opcje.hour = '2-digit'; opcje.minute = '2-digit'; }
    return new Intl.DateTimeFormat(locale(), opcje).format(d);
  }

  function liczbaZeZnakow(tekst) {
    var s = String(tekst).replace(/\s/g, '');
    if (s.indexOf('.') !== -1) s = s.replace(/,/g, '');
    else if (/^\d{1,3}(,\d{3})+$/.test(s)) s = s.replace(/,/g, '');
    else s = s.replace(',', '.');
    var n = parseFloat(s);
    return isFinite(n) ? n : null;
  }

  // Liczba tokenow z karty po polsku (16,58 mld) albo po angielsku (16.58B).
  function formatujTokeny(tekst) {
    if (!tekst) return null;
    var s = String(tekst);
    var m = s.match(/\d[\d\s.,]*/);
    if (!m) return null;
    var num = m[0].replace(/[\s.,]+$/, '');
    if (!num || !/\d/.test(num)) return null;
    var n = liczbaZeZnakow(num);
    if (n === null) return null;
    var jednostka = null;
    var mu = s.slice(m.index + num.length).match(/^\s*(miliard\w*|milion\w*|mld|mln|bn|[BMK])\b/i);
    if (mu) {
      var u = mu[1];
      u = u.length === 1 ? u.toUpperCase() : u.toLowerCase();
      if (u.indexOf('miliard') === 0) u = 'miliard';
      if (u.indexOf('milion') === 0) u = 'milion';
      jednostka = JEDNOSTKI_TOKENOW[jezyk][u] || null;
    }
    var okolo = m.index > 0 && /[~≈]/.test(s.charAt(m.index - 1));
    var liczba = new Intl.NumberFormat(locale(), { maximumFractionDigits: 3 }).format(n);
    var slowo = jezyk === 'pl'
      ? (n === 1 ? 'token' : 'tokenów')
      : (n === 1 ? 'token' : 'tokens');
    var przyrostek = jednostka ? (jezyk === 'en' ? jednostka : ' ' + jednostka) : '';
    return (okolo ? '~' : '') + liczba + przyrostek + ' ' + slowo;
  }

  // Cytat z karty bez uciętych słów na brzegach („…tokeni…” -> „…tokenizer…”).
  function czyscCytat(cytat) {
    var s = String(cytat || '').trim();
    if (!s) return '';
    var przod = s.charAt(0) === '…';
    var tyl = s.charAt(s.length - 1) === '…';
    if (przod) {
      var i = s.indexOf(' ');
      if (i !== -1) s = s.slice(i + 1);
    }
    if (tyl) {
      var j = s.lastIndexOf(' ');
      if (j !== -1) s = s.slice(0, j);
    }
    s = s.trim();
    return (przod ? '…' : '') + s + (tyl ? '…' : '');
  }

  // --- etykiety pol ---

  function nazwaJezyka(kod) {
    var mapa = NAZWY_JEZYKOW[jezyk] || {};
    return mapa[kod] || kod;
  }

  function nazwaLicencji(licencja) {
    if (/^other\b/i.test(String(licencja))) return t('rozne');
    return licencja;
  }

  function skrocListe(lista, ile) {
    if (!lista || !lista.length) return null;
    if (lista.length <= ile) return lista.join(', ');
    return lista.slice(0, ile).join(', ') + ' +' + (lista.length - ile);
  }

  function opisDla(id, zbiorOpisow) {
    var wpis = zbiorOpisow && zbiorOpisow[id];
    return wpis && wpis[jezyk] ? wpis[jezyk] : null;
  }

  // --- grupy --------------------------------------------------------------

  function grupaZbioru(z) {
    if (!z) return 'pomocnicze';
    if (z.id && KLASYFIKACJA[z.id]) return KLASYFIKACJA[z.id];
    if (z.wiersze === 0) return 'przygotowaniu';
    var j = Array.isArray(z.jezyki) ? z.jezyki : [];
    if (j.length === 1 && j[0] === 'pl') return 'pl';
    if (j.length) return 'mieszane';
    return 'pomocnicze';
  }

  function porownaj(a, b) {
    var ra = typeof a.rozmiar_bajtow === 'number' ? a.rozmiar_bajtow : -1;
    var rb = typeof b.rozmiar_bajtow === 'number' ? b.rozmiar_bajtow : -1;
    if (ra !== rb) return rb - ra;
    var wa = typeof a.wiersze === 'number' ? a.wiersze : -1;
    var wb = typeof b.wiersze === 'number' ? b.wiersze : -1;
    if (wa !== wb) return wb - wa;
    return String(a.nazwa || a.id).localeCompare(String(b.nazwa || b.id), 'pl');
  }

  function grupuj(zbiory) {
    var wynik = { przygotowaniu: [] };
    GRUPY.forEach(function (g) { wynik[g] = []; });
    (zbiory || []).forEach(function (z) { wynik[grupaZbioru(z)].push(z); });
    Object.keys(wynik).forEach(function (g) { wynik[g].sort(porownaj); });
    return wynik;
  }

  function podsumowanie(zbiory) {
    var suma = 0;
    var ile = 0;
    var pobrania = 0;
    var najwiekszy = null;
    (zbiory || []).forEach(function (z) {
      if (typeof z.rozmiar_bajtow === 'number') {
        suma += z.rozmiar_bajtow;
        ile += 1;
        if (!najwiekszy || z.rozmiar_bajtow > najwiekszy.rozmiar_bajtow) najwiekszy = z;
      }
      if (typeof z.pobrania30d === 'number') pobrania += z.pobrania30d;
    });
    return { zbiorow: (zbiory || []).length, rozmiar: suma, ileRozmiar: ile, pobrania: pobrania, najwiekszy: najwiekszy };
  }

  function brakiLista(braki) {
    if (!braki) return [];
    return POLA_BRAKI.map(function (p) { return { pole: p, ile: braki[p] || 0 }; })
      .filter(function (b) { return b.ile > 0; })
      .sort(function (a, b) { return b.ile - a.ile; });
  }

  // --- zawartosc karty ----------------------------------------------------

  function polaKarty(z) {
    var pola = [];
    if (typeof z.wiersze === 'number') {
      pola.push({ etykieta: t('wiersze'), wartosc: formatujLiczbe(z.wiersze) });
    }
    if (typeof z.rozmiar_bajtow === 'number') {
      pola.push({ etykieta: t('rozmiar'), wartosc: formatujRozmiar(z.rozmiar_bajtow) });
    }
    if (z.jezyki && z.jezyki.length) {
      pola.push({ etykieta: t('jezyki'), wartosc: z.jezyki.map(nazwaJezyka).join(', ') });
    }
    if (z.licencja) {
      pola.push({ etykieta: t('licencja'), wartosc: nazwaLicencji(z.licencja) });
    }
    if (z.zrodla && z.zrodla.length) {
      pola.push({ etykieta: t('zrodla'), wartosc: skrocListe(z.zrodla, 3) });
    }
    var data = formatujDate(z.zmieniono);
    if (data) pola.push({ etykieta: t('zmiana'), wartosc: data });
    if (typeof z.pobrania30d === 'number') {
      pola.push({ etykieta: t('pobrania'), wartosc: formatujLiczbe(z.pobrania30d) });
    }
    // liczba "na kazda czesc" to nie liczba tokenow calego zbioru - wtedy mowi o niej opis
    if (z.tokeny && z.tokeny.tekst && !/tok\S*\s+(każd|each)/i.test(z.tokeny.cytat || '')) {
      var tokeny = formatujTokeny(z.tokeny.tekst);
      if (tokeny) pola.push({ etykieta: t('tokeny'), wartosc: tokeny });
    }
    return pola;
  }

  function szczegolyKarty(z) {
    var linie = [];
    var s = z.statystyki;
    if (s) {
      var czesci = [];
      if (s.config) czesci.push(t('konfiguracja') + ': ' + s.config);
      if (s.split) czesci.push(t('podzial') + ': ' + s.split);
      if (typeof s.przykladow === 'number') czesci.push(t('przykladow') + ': ' + formatujLiczbe(s.przykladow));
      if (czesci.length) linie.push(czesci.join(' · '));
      if (s.kolumny && s.kolumny.length) {
        linie.push(t('kolumny') + ' (' + s.kolumny.length + '): ' + s.kolumny.join(', '));
      }
    }
    if (z.zrodla && z.zrodla.length > 3) {
      linie.push(t('zrodlaPelne') + ': ' + z.zrodla.join(', '));
    }
    if (z.tokeny && z.tokeny.cytat) {
      linie.push(t('cytat') + ': „' + czyscCytat(z.tokeny.cytat) + '”');
    }
    if (z.uwagi && z.uwagi.length) {
      linie.push(t('uwagi') + ': ' + z.uwagi.join('; '));
    }
    if (linie.length) linie.push(t('identyfikator') + ': ' + z.id);
    return linie;
  }

  // --- rysowanie ----------------------------------------------------------

  function el(doc, tag, klasa, tekst) {
    var e = doc.createElement(tag);
    if (klasa) e.className = klasa;
    if (tekst !== undefined && tekst !== null) e.textContent = tekst;
    return e;
  }

  function naglowekSekcji(doc, tekst, liczba) {
    var h = el(doc, 'h2', 'sekcja-tytul', tekst + ' ');
    if (typeof liczba === 'number') h.appendChild(el(doc, 'span', 'grupa-liczba', '(' + liczba + ')'));
    return h;
  }

  function karta(doc, z, zbiorOpisow) {
    var k = el(doc, 'article', 'karta');
    var h = el(doc, 'h2');
    var a = el(doc, 'a', null, z.nazwa || z.id);
    a.href = z.link || ('https://huggingface.co/datasets/' + z.id);
    a.rel = 'noopener';
    h.appendChild(a);
    k.appendChild(h);

    if (z.nieWApi) k.appendChild(el(doc, 'p', 'znacznik', t('nieWApi')));

    var opis = opisDla(z.id, zbiorOpisow);
    if (opis) k.appendChild(el(doc, 'p', 'opis', opis));

    var pola = polaKarty(z);
    if (pola.length) {
      var dl = el(doc, 'dl', 'pola');
      pola.forEach(function (p) {
        var w = el(doc, 'div', 'pole');
        w.appendChild(el(doc, 'dt', null, p.etykieta));
        w.appendChild(el(doc, 'dd', null, p.wartosc));
        dl.appendChild(w);
      });
      k.appendChild(dl);
    }

    var linie = szczegolyKarty(z);
    if (linie.length) {
      var d = el(doc, 'details', 'szczegoly');
      d.appendChild(el(doc, 'summary', null, t('szczegoly')));
      var ul = el(doc, 'ul');
      linie.forEach(function (l) { ul.appendChild(el(doc, 'li', null, l)); });
      d.appendChild(ul);
      k.appendChild(d);
    }
    return k;
  }

  function siatka(doc, lista, zbiorOpisow) {
    var s = el(doc, 'div', 'siatka');
    lista.forEach(function (z) { s.appendChild(karta(doc, z, zbiorOpisow)); });
    return s;
  }

  function sekcjaPodsumowania(doc, zbiory) {
    var p = podsumowanie(zbiory);
    var sekcja = el(doc, 'section', 'podsumowanie');
    sekcja.appendChild(el(doc, 'h2', 'sekcja-tytul', t('podsumowanieTytul')));
    var dl = el(doc, 'dl', 'liczby');

    function kafelek(etykieta, wartosc, uwaga) {
      var w = el(doc, 'div', 'liczba');
      w.appendChild(el(doc, 'dt', null, etykieta));
      var dd = el(doc, 'dd');
      dd.appendChild(el(doc, 'span', 'liczba-wartosc', wartosc));
      if (uwaga) dd.appendChild(el(doc, 'span', 'liczba-uwaga', uwaga));
      w.appendChild(dd);
      return w;
    }

    dl.appendChild(kafelek(t('zbiorow'), formatujLiczbe(p.zbiorow)));
    dl.appendChild(kafelek(
      t('lacznyRozmiar'),
      formatujRozmiar(p.rozmiar) || t('brak'),
      t('sumaZ').replace('{n}', formatujLiczbe(p.ileRozmiar)).replace('{w}', formatujLiczbe(p.zbiorow))
    ));
    dl.appendChild(kafelek(t('pobrania30'), formatujLiczbe(p.pobrania)));
    dl.appendChild(kafelek(
      t('najwiekszy'),
      p.najwiekszy ? formatujRozmiar(p.najwiekszy.rozmiar_bajtow) : t('brak'),
      p.najwiekszy ? (p.najwiekszy.nazwa || p.najwiekszy.id) : ''
    ));
    sekcja.appendChild(dl);
    return sekcja;
  }

  function sekcjaSlupkow(doc, zbiory) {
    var zRozmiarem = (zbiory || []).filter(function (z) {
      return typeof z.rozmiar_bajtow === 'number' && z.rozmiar_bajtow > 0;
    });
    if (!zRozmiarem.length) return null;
    zRozmiarem.sort(porownaj);
    var max = zRozmiarem[0].rozmiar_bajtow;
    zRozmiarem = zRozmiarem.slice(0, 10);
    var sekcja = el(doc, 'section', 'slupki-sekcja');
    sekcja.appendChild(el(doc, 'h2', 'sekcja-tytul', t('slupkiTytul')));
    sekcja.appendChild(el(doc, 'p', 'slupki-opis', t('slupkiOpis')));
    var ul = el(doc, 'ul', 'slupki');
    zRozmiarem.forEach(function (z) {
      var nazwa = z.nazwa || z.id;
      var wartosc = formatujRozmiar(z.rozmiar_bajtow);
      var li = el(doc, 'li', 'slupek');
      li.appendChild(el(doc, 'span', 'slupek-nazwa', nazwa));
      var tor = el(doc, 'span', 'slupek-tor');
      tor.setAttribute('role', 'img');
      tor.setAttribute('aria-label', nazwa + ': ' + wartosc);
      var pasek = el(doc, 'span', 'slupek-pasek');
      pasek.setAttribute('aria-hidden', 'true');
      pasek.style.width = Math.max(1, Math.round(z.rozmiar_bajtow / max * 1000) / 10) + '%';
      tor.appendChild(pasek);
      li.appendChild(tor);
      li.appendChild(el(doc, 'span', 'slupek-wartosc', wartosc));
      ul.appendChild(li);
    });
    sekcja.appendChild(ul);
    return sekcja;
  }

  function sekcjaGrupy(doc, klucz, lista, zbiorOpisow) {
    var sekcja = el(doc, 'section', 'grupa grupa-' + klucz);
    sekcja.appendChild(naglowekSekcji(doc, t('grupa_' + klucz), lista.length));
    sekcja.appendChild(el(doc, 'p', 'grupa-opis', t('grupaOpis_' + klucz)));
    sekcja.appendChild(siatka(doc, lista, zbiorOpisow));
    return sekcja;
  }

  function sekcjaPrzygotowaniu(doc, lista, zbiorOpisow) {
    var d = el(doc, 'details', 'grupa grupa-przygotowaniu');
    var s = el(doc, 'summary');
    s.appendChild(el(doc, 'span', null, t('grupa_przygotowaniu') + ' '));
    s.appendChild(el(doc, 'span', 'grupa-liczba', '(' + lista.length + ')'));
    d.appendChild(s);
    d.appendChild(el(doc, 'p', 'grupa-opis', t('grupaOpis_przygotowaniu')));
    d.appendChild(siatka(doc, lista, zbiorOpisow));
    return d;
  }

  function sekcjaBrakow(doc, daneWej) {
    var n = daneWej.zbiorow || (daneWej.zbiory || []).length;
    var sekcja = el(doc, 'section', 'braki');
    sekcja.appendChild(el(doc, 'h2', 'sekcja-tytul', t('brakiTytul')));
    sekcja.appendChild(el(doc, 'p', 'braki-wstep', t('brakiWstep').replace('{n}', formatujLiczbe(n))));
    var ul = el(doc, 'ul');
    brakiLista(daneWej.braki).forEach(function (b) {
      ul.appendChild(el(doc, 'li', null, t(ETYKIETY_BRAKI[b.pole]) + ': ' + formatujLiczbe(b.ile) + ' z ' + formatujLiczbe(n)));
    });
    sekcja.appendChild(ul);
    return sekcja;
  }

  function sekcjaNowe(doc, nowe) {
    var sekcja = el(doc, 'section', 'grupa grupa-nowe');
    sekcja.appendChild(naglowekSekcji(doc, t('grupa_nowe'), nowe.length));
    sekcja.appendChild(el(doc, 'p', 'grupa-opis', t('grupaOpis_nowe')));
    var ul = el(doc, 'ul', 'lista-nowe');
    nowe.forEach(function (id) { ul.appendChild(el(doc, 'li', null, id)); });
    sekcja.appendChild(ul);
    return sekcja;
  }

  // Cala tresc strony pod naglowkiem: podsumowanie, slupki, grupy,
  // nowe zbiory z API, zwinięta sekcja "w przygotowaniu" i braki kart na dole.
  function rysujTresc(doc, korzen, daneWej, zbiorOpisow, opcje) {
    var zbiory = daneWej.zbiory || [];
    korzen.appendChild(sekcjaPodsumowania(doc, zbiory));
    var slupki = sekcjaSlupkow(doc, zbiory);
    if (slupki) korzen.appendChild(slupki);
    var grupy = grupuj(zbiory);
    GRUPY.forEach(function (g) {
      if (grupy[g].length) korzen.appendChild(sekcjaGrupy(doc, g, grupy[g], zbiorOpisow));
    });
    var nowe = (opcje && opcje.nowe) || [];
    if (nowe.length) korzen.appendChild(sekcjaNowe(doc, nowe));
    if (grupy.przygotowaniu.length) {
      korzen.appendChild(sekcjaPrzygotowaniu(doc, grupy.przygotowaniu, zbiorOpisow));
    }
    korzen.appendChild(sekcjaBrakow(doc, daneWej));
  }

  // Podtytul mowi wprost, ktore dane sa swieze (z API), a ktore zapisane.
  function opisStanu() {
    var data = formatujDate(dane.wygenerowano, true) || t('brak');
    var n = formatujLiczbe(dane.zbiorow) || '0';
    if (naZywo && naZywo.stan === 'ok') {
      return t('podtytulNaZywo')
        .replace('{kiedy}', formatujDate(naZywo.kiedy, true) || t('brak'))
        .replace('{data}', data)
        .replace('{n}', n);
    }
    if (naZywo && naZywo.stan === 'blad') {
      return t('podtytulZapisane')
        .replace('{data}', data)
        .replace('{powod}', naZywo.powod || t('brak'))
        .replace('{n}', n);
    }
    return t('podtytul').replace('{data}', data).replace('{n}', n);
  }

  function rysujNaglowek(doc) {
    doc.title = t('tytul');
    doc.getElementById('tytul').textContent = t('tytul');
    var pod = doc.getElementById('podtytul');
    if (dane) {
      pod.textContent = opisStanu();
    } else {
      pod.textContent = '';
    }
    var pl = doc.getElementById('jezyk-pl');
    var en = doc.getElementById('jezyk-en');
    pl.className = jezyk === 'pl' ? 'wybrany' : '';
    en.className = jezyk === 'en' ? 'wybrany' : '';
    pl.setAttribute('aria-pressed', String(jezyk === 'pl'));
    en.setAttribute('aria-pressed', String(jezyk === 'en'));
    doc.documentElement.lang = jezyk;
    doc.getElementById('stopka-tlumaczenie').hidden = jezyk !== 'en';
    var stopkaDane = doc.getElementById('stopka-dane');
    if (dane) {
      stopkaDane.textContent = t('daneZ') + ' ' + t('zapisaneDane') + ': ' +
        (formatujDate(dane.wygenerowano, true) || t('brak')) +
        (naZywo && naZywo.stan === 'ok'
          ? ' · ' + t('naZywo') + ': ' + (formatujDate(naZywo.kiedy, true) || t('brak'))
          : '');
    } else {
      stopkaDane.textContent = '';
    }
  }

  function rysuj(doc) {
    rysujNaglowek(doc);
    var tresc = doc.getElementById('tresc');
    if (!tresc) return;
    tresc.textContent = '';
    if (!dane) return;
    rysujTresc(doc, tresc, dane, opisy, { nowe: noweZbiory });
  }

  function ustawJezyk(nowy) {
    if (nowy !== 'pl' && nowy !== 'en') return;
    jezyk = nowy;
    if (typeof document !== 'undefined') rysuj(document);
  }

  function pokazKomunikat(doc, tekst) {
    var k = doc.getElementById('komunikat');
    if (!k) return;
    k.textContent = tekst;
    k.hidden = false;
  }

  function wczytaj(adres) {
    return fetch(adres).then(function (odp) {
      if (!odp.ok) throw new Error('HTTP ' + odp.status);
      return odp.json();
    });
  }

  // --- odswiezanie na zywo ------------------------------------------------
  // Najwyzej jedno zapytanie do publicznego API HF na otwarcie strony: lista
  // zbiorow SlayerLab z pobraniami i data ostatniej zmiany. Reszta danych
  // (wiersze, rozmiar, jezyki, licencja, statystyki) pochodzi z zbiory.json.

  var API_HF = 'https://huggingface.co/api/datasets?author=SlayerLab';

  function adresApi() {
    return API_HF;
  }

  // Laczy zapisane dane z lista z API: pobrania i daty zmian na swiezo, nowe
  // zbiory osobno, brakujace w API oznaczone (nie usuwane po cichu).
  function scalNaZywo(zapisane, lista) {
    var wgId = {};
    (lista || []).forEach(function (r) {
      if (r && typeof r.id === 'string' && r.id) wgId[r.id] = r;
    });
    var znane = {};
    var zbiory = ((zapisane && zapisane.zbiory) || []).map(function (z) {
      znane[z.id] = true;
      var kopia = {};
      Object.keys(z).forEach(function (k) { kopia[k] = z[k]; });
      var r = wgId[z.id];
      if (!r) {
        kopia.nieWApi = true;
        return kopia;
      }
      if (typeof r.downloads === 'number') kopia.pobrania30d = r.downloads;
      if (typeof r.lastModified === 'string') kopia.zmieniono = r.lastModified;
      return kopia;
    });
    var nowe = Object.keys(wgId).filter(function (id) { return !znane[id]; }).sort();
    return { zbiory: zbiory, nowe: nowe };
  }

  function opisBledu(e) {
    if (e && e.status) return 'HTTP ' + e.status;
    return t('brakSieci');
  }

  // Jedno zapytanie; przy bledzie (429, brak sieci) zostaja zapisane dane,
  // a podtytul mowi, ze odswiezenie sie nie udalo.
  function pobierzNaZywo(doc, fetchImpl) {
    var f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
    if (!f) {
      naZywo = { stan: 'blad', powod: t('brakSieci') };
      rysuj(doc);
      return Promise.resolve(naZywo);
    }
    return f(adresApi(), { headers: { Accept: 'application/json' } })
      .then(function (odp) {
        if (!odp || !odp.ok) {
          var e = new Error('HTTP ' + (odp ? odp.status : '?'));
          e.status = odp ? odp.status : 0;
          throw e;
        }
        return odp.json();
      })
      .then(function (lista) {
        if (!Array.isArray(lista)) throw new Error('lista: zla odpowiedz');
        var scalone = scalNaZywo(dane, lista);
        if (dane) dane.zbiory = scalone.zbiory;
        noweZbiory = scalone.nowe;
        naZywo = { stan: 'ok', kiedy: new Date().toISOString() };
        rysuj(doc);
        return naZywo;
      })
      .catch(function (e) {
        naZywo = { stan: 'blad', powod: opisBledu(e) };
        rysuj(doc);
        return naZywo;
      });
  }

  function start(doc) {
    doc.getElementById('jezyk-pl').addEventListener('click', function () { ustawJezyk('pl'); });
    doc.getElementById('jezyk-en').addEventListener('click', function () { ustawJezyk('en'); });
    rysuj(doc);
    Promise.all([
      wczytaj('dane/zbiory.json'),
      wczytaj('dane/opisy.json').catch(function () { return {}; })
    ]).then(function (wyniki) {
      var json = wyniki[0];
      if (!json || !Array.isArray(json.zbiory) || !json.zbiory.length) {
        throw new Error('brak listy zbiorow');
      }
      dane = json;
      opisy = wyniki[1] || {};
      rysuj(doc);
      pobierzNaZywo(doc);
    }).catch(function () {
      pokazKomunikat(doc, t('nieUdalo'));
    });
  }

  if (typeof document !== 'undefined') start(document);

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      TEKSTY: TEKSTY,
      GRUPY: GRUPY,
      KLASYFIKACJA: KLASYFIKACJA,
      formatujLiczbe: formatujLiczbe,
      formatujRozmiar: formatujRozmiar,
      formatujTokeny: formatujTokeny,
      czyscCytat: czyscCytat,
      nazwaLicencji: nazwaLicencji,
      grupaZbioru: grupaZbioru,
      grupuj: grupuj,
      podsumowanie: podsumowanie,
      brakiLista: brakiLista,
      polaKarty: polaKarty,
      szczegolyKarty: szczegolyKarty,
      opisDla: opisDla,
      rysujTresc: rysujTresc,
      ustawJezyk: ustawJezyk,
      adresApi: adresApi,
      scalNaZywo: scalNaZywo,
      pobierzNaZywo: pobierzNaZywo,
      ustawDane: function (d) { dane = d; },
      stanNaZywo: function () { return { naZywo: naZywo, nowe: noweZbiory.slice() }; },
      resetujNaZywo: function () { naZywo = null; noweZbiory = []; }
    };
  }
})();
