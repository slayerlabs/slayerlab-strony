(function () {
  "use strict";

  var NAZWY_WYNIKOW = { "tak": "udało się", "nie": "nieudane", "nie wiadomo": "nie wiadomo" };

  var wpisy = [];
  var szukajPole;
  var wynikPole;
  var dziedzinaPole;
  var tylkoNieudane;

  function el(tag, klasa, tekst) {
    var element = document.createElement(tag);
    if (klasa) element.className = klasa;
    if (tekst !== undefined && tekst !== null) element.textContent = tekst;
    return element;
  }

  function dataPoPolsku(iso) {
    if (!iso || iso.indexOf("-") === -1) return iso || "";
    var czesci = iso.split("-");
    return czesci[2] + "." + czesci[1] + "." + czesci[0];
  }

  function wpisElement(w) {
    var li = el("li", "wpis");
    li.setAttribute("data-wynik", w.udalo_sie);
    var art = document.createElement("article");

    var naglowek = el("header", "wpis-naglowek");
    naglowek.appendChild(el("h3", null, w.tytul));
    var meta = el("p", "wpis-meta");
    var czas = document.createElement("time");
    czas.dateTime = w.data;
    czas.textContent = dataPoPolsku(w.data);
    meta.appendChild(czas);
    var dziedzina = el("span", "etykieta", w.dziedzina);
    dziedzina.setAttribute("data-dziedzina", w.dziedzina);
    meta.appendChild(dziedzina);
    var werdykt = el("span", "werdykt", NAZWY_WYNIKOW[w.udalo_sie] || w.udalo_sie);
    werdykt.setAttribute("data-wynik", w.udalo_sie);
    meta.appendChild(werdykt);
    naglowek.appendChild(meta);
    art.appendChild(naglowek);

    var lista = document.createElement("dl");
    [
      ["Pytanie", w.pytanie],
      ["Co zrobiono", w.co_zrobiono],
      ["Wynik", w.wynik],
      ["Niepewność", w.niepewnosc],
      ["Wniosek", w.wniosek]
    ].forEach(function (para) {
      lista.appendChild(el("dt", null, para[0]));
      lista.appendChild(el("dd", null, para[1]));
    });
    art.appendChild(lista);

    if (w.publiczny_dowod) {
      var dowod = el("p", "dowod");
      var link = document.createElement("a");
      link.href = w.publiczny_dowod;
      link.rel = "noopener";
      link.textContent = "Publiczny dowód";
      dowod.appendChild(link);
      art.appendChild(dowod);
    }

    li.appendChild(art);
    return li;
  }

  function pasuje(w) {
    if (dziedzinaPole.value && w.dziedzina !== dziedzinaPole.value) return false;
    var wynik = tylkoNieudane.checked ? "nie" : wynikPole.value;
    if (wynik && w.udalo_sie !== wynik) return false;
    if (szukajPole.value) {
      var tekst = [w.tytul, w.pytanie, w.co_zrobiono, w.wynik, w.wniosek, w.dziedzina]
        .join(" ")
        .toLowerCase();
      if (tekst.indexOf(szukajPole.value.toLowerCase()) === -1) return false;
    }
    return true;
  }

  function rysuj() {
    var lista = document.getElementById("wpisy");
    var pusto = document.getElementById("pusto");
    lista.textContent = "";
    var widoczne = wpisy.filter(pasuje);
    widoczne.forEach(function (w) {
      lista.appendChild(wpisElement(w));
    });
    pusto.hidden = widoczne.length !== 0;
    var licznik = document.getElementById("licznik");
    var nieudane = wpisy.filter(function (w) { return w.udalo_sie === "nie"; }).length;
    licznik.textContent = "Pokazano " + widoczne.length + " z " + wpisy.length +
      " wpisów (nieudanych w całości: " + nieudane + ").";
  }

  function wypelnijDziedziny() {
    var znane = [];
    wpisy.forEach(function (w) {
      if (znane.indexOf(w.dziedzina) === -1) znane.push(w.dziedzina);
    });
    znane.sort();
    znane.forEach(function (nazwa) {
      var opcja = el("option", null, nazwa);
      opcja.value = nazwa;
      dziedzinaPole.appendChild(opcja);
    });
  }

  function podepnij() {
    szukajPole.addEventListener("input", rysuj);
    wynikPole.addEventListener("change", function () {
      tylkoNieudane.checked = wynikPole.value === "nie";
      rysuj();
    });
    dziedzinaPole.addEventListener("change", rysuj);
    tylkoNieudane.addEventListener("change", function () {
      if (tylkoNieudane.checked) {
        wynikPole.value = "nie";
      } else if (wynikPole.value === "nie") {
        wynikPole.value = "";
      }
      rysuj();
    });
  }

  function start(dane) {
    wpisy = (dane.wpisy || []).slice().sort(function (a, b) {
      if (a.data !== b.data) return a.data < b.data ? 1 : -1;
      return a.id < b.id ? 1 : -1;
    });
    var znacznik = document.getElementById("ostatnia-zmiana");
    if (dane.ostatnia_zmiana) znacznik.textContent = "Ostatnia zmiana: " + dataPoPolsku(dane.ostatnia_zmiana);
    szukajPole = document.getElementById("szukaj");
    wynikPole = document.getElementById("wynik");
    dziedzinaPole = document.getElementById("dziedzina");
    tylkoNieudane = document.getElementById("tylko-nieudane");
    wypelnijDziedziny();
    podepnij();
    rysuj();
  }

  function blad() {
    document.getElementById("licznik").textContent =
      "Nie udało się wczytać danych. Otwórz stronę przez lokalny serwer (np. python -m http.server).";
  }

  if (window.DZIENNIK) {
    start(window.DZIENNIK);
  } else {
    fetch("dziennik.json")
      .then(function (odp) { return odp.json(); })
      .then(start)
      .catch(blad);
  }
})();
