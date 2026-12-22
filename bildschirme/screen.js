/*
 * Bildschirme im Restaurant – baut Menü-Tafel oder Video-Wand aus js/menu.js + bildschirme/config.js.
 * Adresse: screen.html?nr=1..4&stil=cloud|olive|burgund|creme|karten|teller|hochkant
 */
(function () {
  "use strict";

  var C = window.ZATAR_SCREENS || {};
  var M = window.ZATAR_MENU || {};
  var P = new URLSearchParams(location.search);
  var STILE = ["olive", "cloud", "burgund", "creme", "karten", "teller", "hochkant"];

  var stil = P.get("stil");
  if (STILE.indexOf(stil) < 0) stil = STILE.indexOf(C.stil) >= 0 ? C.stil : "cloud";
  /* G „hochkant“: wie F, aber für Fernseher im Hochformat (1080 × 1920) */
  var hoch = stil === "hochkant";
  if (hoch) stil = "teller";
  var nr = P.get("nr") || "1";
  var plan = (C.bildschirme || {})[nr] || (C.bildschirme || {})[1] || { bereiche: ["manakish"], spalten: 2 };

  document.documentElement.setAttribute("data-stil", stil);
  document.documentElement.setAttribute("data-nr", nr);
  if (hoch) document.documentElement.setAttribute("data-format", "hoch");
  var stage = document.getElementById("stage");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function euro(n) {
    return Number(n).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  }
  /* Original-Logo (wie auf der Tüte): ZA-Monogramm über „Zatar زعتر“ – eine Datei, eine Farbe */
  function brand(extra) {
    return '<div class="brand ' + (extra || "") + '" role="img" aria-label="Zatar – زعتر"></div>';
  }

  /* ---------- Menü-Tafel ---------- */
  function badges(it, cat) {
    if (cat.noBadge) return "";
    if (it.vegan === true) return tag("vegan");
    if (it.veg) return it.vegan === "wunsch" ? tag("wunsch") : tag("veg");
    return "";
  }
  /* Blatt-Symbol: Ring = vegetarisch, gefüllt = vegan, gestrichelt + * = auf Wunsch vegan (und vegetarisch) */
  function tag(kind) {
    var label = { veg: "vegetarisch", vegan: "vegan", wunsch: "vegetarisch, auf Wunsch vegan" }[kind];
    return '<span class="tag tag--' + kind + '" role="img" aria-label="' + label + '"><i class="tag__leaf"></i></span>';
  }
  function mark() { return '<span class="mark" role="img" aria-label="Empfehlung des Hauses"></span>'; }

  function item(it, cat) {
    return '<li class="item' + (it.star ? " is-star" : "") + (it.desc ? "" : " no-desc") + '">' +
      '<span class="item__name">' + (it.star ? mark() : "") + esc(it.name) + badges(it, cat) + "</span>" +
      '<span class="item__lead" aria-hidden="true"></span>' +
      '<span class="item__price">' + euro(it.price) + "</span>" +
      (it.desc ? '<span class="item__desc">' + esc(it.desc) + "</span>" : "") +
      '<span class="item__ar" lang="ar" dir="rtl">' + esc(it.ar) + "</span>" +
    "</li>";
  }

  /* Seitenleiste: Logo, Foto (config.js) oder Einleitung. Empfehlungen sind in der Karte mit der Raute markiert. */
  function panel(keys, stars) {
    var first = M[keys[0]] || {};
    var media = mediaHtml(first);
    return '<aside class="panel">' +
      '<div class="panel__brand">' + brand() + '<p class="ruled">' + esc(C.unterzeile || "Arabische Bäckerei & Küche") + "</p></div>" +
      '<div class="panel__media' + photoKind() + '">' + media + "</div>" +
      "<div></div>" +
    "</aside>";
  }

  /* Welche Symbole kommen auf diesem Bildschirm vor (nur die zeigt die Legende) + Empfehlungen */
  function collect(keys) {
    var used = { veg: false, vegan: false, wunsch: false, star: false }, stars = [];
    keys.forEach(function (k) {
      var cat = M[k];
      cat.items.forEach(function (it) {
        if (it.star) { used.star = true; stars.push(it); }
        if (cat.noBadge || !it.veg) return;
        used[it.vegan === true ? "vegan" : it.vegan === "wunsch" ? "wunsch" : "veg"] = true;
      });
    });
    return { used: used, stars: stars };
  }
  function legendHtml(used) {
    return (used.star ? '<span class="foot__key">' + mark() + "Empfehlung des Hauses</span>" : "") +
      (used.veg ? '<span class="foot__key">' + tag("veg") + "vegetarisch</span>" : "") +
      (used.vegan ? '<span class="foot__key">' + tag("vegan") + "vegan</span>" : "") +
      (used.wunsch ? '<span class="foot__key">' + tag("wunsch") + "auf Wunsch vegan</span>" : "");
  }
  function listHtml(items, cat, cols) {
    var rows = Math.ceil(items.length / cols);
    return '<ul class="list" style="--cols:' + cols + ";--rows:" + rows + '">' +
      items.map(function (it, i) {
        var html = item(it, cat);
        return (i + 1) % rows === 0 ? html.replace('class="item', 'class="item is-col-end') : html;
      }).join("") + "</ul>";
  }
  function headHtml(cat, extra) {
    return '<div class="head ' + (extra || "") + '"><h1 class="head__title">' + esc(cat.title) + "</h1>" +
      '<span class="head__ar" lang="ar" dir="rtl">' + esc(cat.titleAr || cat.ar) + "</span></div>";
  }
  /* foto in config.js: Text ("fotos/a.png") oder Eintrag mit Beschriftung ({ bild, name, ar }), auch als Liste.
     nichtIn: "creme" blendet einen Eintrag in diesen Stilen aus. */
  function inStil(liste) { return [].concat(liste).indexOf(stil) > -1; }
  function fotoListe() {
    return [].concat(plan.foto || []).map(function (f) { return typeof f === "string" ? { bild: f } : f; })
      .filter(function (f) { return f && f.bild && !(f.nichtIn && [].concat(f.nichtIn).indexOf(stil) > -1) &&
        !(f.nurIn && [].concat(f.nurIn).indexOf(stil) < 0); });
  }
  function firstFoto() { var f = fotoListe()[0]; return f ? f.bild : ""; }
  function mediaHtml(first, foto) {
    foto = foto === undefined ? firstFoto() : foto;
    if (foto) return '<img class="panel__photo" src="' + esc(foto) + '" alt="">';
    if (P.get("vorschau")) return '<div class="panel__ph"><span>Platz für ein Foto</span><code>config.js → foto</code></div>';
    return (first.intro ? '<p class="panel__intro">' + esc(first.intro) + "</p>" : "") +
      (first.introAr ? '<p class="panel__intro-ar" lang="ar" dir="rtl">' + esc(first.introAr) + "</p>" : "");
  }
  function photoKind(foto) {
    foto = foto === undefined ? firstFoto() : foto;
    return foto ? (/\.png$/i.test(foto) ? " is-cutout" : " has-photo") : "";
  }
  function watchPhoto() {
    var img = stage.querySelector(".panel__photo");
    if (img) img.addEventListener("error", function () {
      img.parentNode.classList.remove("has-photo", "is-cutout");
      img.remove();
    });
  }

  /* ---------- Stil „olive“: eigenes Konzept – wie eine gedruckte Speisekarte ----------
     Doppelter Goldrahmen um den ganzen Bildschirm, das Logo sitzt in der oberen Rahmenlinie,
     die Legende in der unteren. Mitte: das Gericht frei (Foto), darunter die Einleitung.
     Eine Kategorie: Logo und Titel oben über die ganze Breite, Ecken frei für weitere Fotos (eckfotos).
     Links und rechts die Karte, mit Punktlinie zwischen Gericht und Preis. */
  function tafel(keys) {
    var c = collect(keys), first = M[keys[0]] || {};
    var single = keys.length === 1;
    var sides;
    if (single) {
      var its = first.items, half = Math.ceil(its.length / 2);
      sides = [its.slice(0, half), its.slice(half)].map(function (part) {
        return '<section class="cat">' + listHtml(part, first, 1) + "</section>";
      });
    } else {
      sides = keys.slice(0, 2).map(function (k) {
        return '<section class="cat">' + headHtml(M[k]) + listHtml(M[k].items, M[k], 1) + "</section>";
      });
    }
    var brandBlock = '<div class="tafel__brand">' + brand() + "</div>" +
      '<p class="tafel__sub">' + esc(C.unterzeile || "Arabische Bäckerei & Küche") + "</p>";
    /* eckfotos: Text ("fotos/a.png") oder Eintrag { bild, video, videoStil, nurIn, nichtIn, rand: "weich" } */
    var ecken = (plan.eckfotos || []).map(function (f) {
      f = typeof f === "string" ? { bild: f } : (f || {});
      return (f.nurIn && !inStil(f.nurIn)) || (f.nichtIn && inStil(f.nichtIn)) ? {} : f;
    });
    function corner(f) {
      f = f || {};
      if (f.video && (!f.videoStil || inStil(f.videoStil)))
        return '<div class="tafel__corner"><video class="tafel__dish tafel__vid tafel__vid--ecke' + (f.rand === "weich" ? " tafel__vid--szene" : "") +
          '" src="' + esc(f.video) + '"' + (f.bild ? ' poster="' + esc(f.bild) + '" data-ersatz="' + esc(f.bild) + '"' : "") +
          ' muted autoplay loop playsinline preload="auto" aria-label="' + esc(f.name || "") + '"></video></div>';
      return '<div class="tafel__corner">' + (f.bild ? '<img class="tafel__dish' + (/\.png$/i.test(f.bild) ? " is-cutout" : "") +
        '" src="' + esc(f.bild) + '" alt="">' : "") + "</div>";
    }
    stage.innerHTML =
      '<div class="tafel' + (single ? " tafel--single" : "") + '">' +
        /* Eine Kategorie: oben Logo und Titel über die ganze Breite, die Karte darunter */
        (single ? '<header class="tafel__top">' + corner(ecken[0]) +
          '<div class="tafel__title">' + brandBlock + headHtml(first, "head--top") + "</div>" +
          corner(ecken[1]) + "</header>" : "") +
        '<div class="tafel__side">' + sides[0] + "</div>" +
        '<div class="tafel__mid">' + (single ? "" : brandBlock) +
          '<div class="tafel__media">' + middleHtml(first) + "</div>" +
        "</div>" +
        '<div class="tafel__side">' + (sides[1] || "") + "</div>" +
        '<footer class="foot"><span class="foot__legend">' + legendHtml(c.used) + "</span>" +
          (C.fusszeile ? '<span class="foot__note">' + esc(C.fusszeile) + "</span>" : "") + "</footer>" +
      "</div>";
    stage.querySelectorAll("img.tafel__dish").forEach(function (img) {
      img.addEventListener("error", function () { (img.closest(".tafel__fig") || img).remove(); });
    });
    /* Lädt das Video nicht, steht wieder das freigestellte Foto da */
    stage.querySelectorAll("video.tafel__vid--hoch").forEach(function (v) {
      v.addEventListener("error", function () {
        (v.closest(".tafel__fig") || v).remove();
      }, true);
    });
    stage.querySelectorAll("video.tafel__vid:not(.tafel__vid--hoch)").forEach(function (v) {
      v.addEventListener("error", function () {
        if (!v.dataset.ersatz) { v.remove(); return; }
        var img = document.createElement("img");
        img.className = "tafel__dish is-cutout"; img.src = v.dataset.ersatz; img.alt = v.getAttribute("aria-label") || "";
        v.replaceWith(img);
      }, true);
    });
    stage.querySelectorAll("video.tafel__vid").forEach(function (v) {
      /* Seitenverhältnis setzen, sobald bekannt – sonst bleiben Videos in den Ecken zu schmal */
      function ratio() { if (v.videoWidth) v.style.aspectRatio = v.videoWidth + " / " + v.videoHeight; }
      if (v.readyState >= 1) ratio(); else v.addEventListener("loadedmetadata", ratio);
      var p = v.play && v.play(); if (p && p.catch) p.catch(function () {});
    });
  }
  /* Mitte (olive): ein oder mehrere Fotos (foto in config.js, auch als Liste) frei, ohne Rahmen.
     Darunter die Einleitung der Kategorie, wenn Platz ist. */
  function middleHtml(first) {
    var fotos = fotoListe();
    var html = fotos.map(function (f) {
      /* Video (z. B. dampfende Manakish) nur in den Stilen aus videoStil; das Foto bleibt Ersatz */
      var vid = f.video && (!f.videoStil || [].concat(f.videoStil).indexOf(stil) > -1);
      var media = vid
        ? '<video class="tafel__dish tafel__vid" src="' + esc(f.video) + '" poster="' + esc(f.bild) +
          '" data-ersatz="' + esc(f.bild) + '" muted autoplay loop playsinline preload="auto" aria-label="' + esc(f.name || "") + '"></video>'
        : '<img class="tafel__dish' + (/\.png$/i.test(f.bild) ? " is-cutout" : "") +
          '" src="' + esc(f.bild) + '" alt="' + esc(f.name || "") + '">';
      return '<figure class="tafel__fig">' + media +
        (f.name || f.ar ? '<figcaption><span class="tafel__cap">' + esc(f.name || "") + "</span>" +
          (f.ar ? '<span class="tafel__cap-ar" lang="ar" dir="rtl">' + esc(f.ar) + "</span>" : "") + "</figcaption>" : "") +
        "</figure>";
    }).join("");
    /* mitteVideo (config.js): ein Hochformat-Video steht in der Mitte über den Fotos – nur in den Stilen aus videoStil.
       Lädt es nicht, fällt es einfach weg. */
    var mv = plan.mitteVideo;
    if (mv && mv.video && (!mv.videoStil || [].concat(mv.videoStil).indexOf(stil) > -1)) {
      html = '<figure class="tafel__fig tafel__fig--video"><video class="tafel__dish tafel__vid tafel__vid--hoch" src="' + esc(mv.video) +
        '" muted autoplay loop playsinline preload="auto" aria-label="' + esc(mv.name || "") + '"></video>' +
        (mv.name || mv.ar ? '<figcaption><span class="tafel__cap">' + esc(mv.name || "") + "</span>" +
          (mv.ar ? '<span class="tafel__cap-ar" lang="ar" dir="rtl">' + esc(mv.ar) + "</span>" : "") + "</figcaption>" : "") +
        "</figure>" + html;
      fotos = [mv].concat(fotos);
    }
    var intro = (first.intro ? '<p class="panel__intro">' + esc(first.intro) + "</p>" : "") +
      (first.introAr ? '<p class="panel__intro-ar" lang="ar" dir="rtl">' + esc(first.introAr) + "</p>" : "");
    if (!html && P.get("vorschau")) html = '<div class="panel__ph"><span>Platz für ein Foto</span><code>config.js → foto</code></div>';
    /* Bei mehreren Fotos ist die Mitte voll – dann ohne Einleitung */
    return html + (intro && fotos.length < 2 ? '<div class="tafel__intro">' + intro + "</div>" : "");
  }


  /* ---------- Stil E „karten“ (nach Pinterest-Beispiel 1) ----------
     Weißer Grund, darauf helle Karten mit runden Ecken:
     links eine Leiste mit Logo, Spruch und Legende; rechts die Gerichte in Karten.
     Gerichte mit Foto (foto in config.js) bekommen eine eigene große Karte. */
  function slogan() {
    return '<p class="slogan"><span class="slogan__de">Frisch aus dem Steinofen</span>' +
      '<span class="slogan__ar" lang="ar" dir="rtl">فريش من الفرن</span></p>';
  }
  function findItem(cat, name) {
    var n = String(name || "").toLowerCase();
    for (var i = 0; i < cat.items.length; i++) if (cat.items[i].name.toLowerCase() === n) return cat.items[i];
    return null;
  }
  function featureHtml(f, cat) {
    var it = (f.name && findItem(cat, f.name)) || { name: f.titel || f.name, ar: f.ar, preis: f.preis };
    return '<article class="feat">' +
      '<div class="feat__img"><img' + (f.klasse ? ' class="' + esc(f.klasse) + '"' : "") + ' src="' + esc(f.bild) + '" alt="' + esc(it.name) + '"></div>' +
      '<div class="feat__text">' +
        '<h3 class="feat__name">' + (it.star ? mark() : "") + esc(it.name) + badges(it, cat) + "</h3>" +
        '<span class="feat__ar" lang="ar" dir="rtl">' + esc(it.ar || f.ar || "") + "</span>" +
        (it.desc ? '<p class="feat__desc">' + esc(it.desc) + "</p>" : "") +
        (it.price != null ? '<span class="feat__price">' + euro(it.price) + "</span>" : it.preis ? '<span class="feat__price">' + it.preis + "</span>" : "") +
      "</div></article>";
  }
  function karten(keys) {
    var c = collect(keys), single = keys.length === 1, first = M[keys[0]] || {};
    var cats = keys.map(function (k) { return M[k]; }).filter(Boolean);
    /* Alle drei Bildschirme wie Bildschirm 1: oben die Titel, darunter zwei große Fotokarten,
       darunter zwei Listen; links die Leiste mit Logo und Legende.
       Fotokarte: name = Gericht mit Preis, bereich = ganze Kategorie mit „ab“-Preis. */
    function fundort(f) {
      for (var i = 0; i < cats.length; i++) { var it = f.name && findItem(cats[i], f.name); if (it) return { it: it, cat: cats[i] }; }
      return null;
    }
    var feats = fotoListe().slice(0, 2);
    var gezeigt = feats.map(fundort).filter(Boolean).map(function (x) { return x.it; });
    function ohne(items) { return items.filter(function (it) { return gezeigt.indexOf(it) < 0; }); }
    var lists, heads;
    if (single) {
      var rest = ohne(first.items), half = Math.ceil(rest.length / 2);
      lists = [[rest.slice(0, half), first], [rest.slice(half), first]];
      heads = '<header class="karten__title">' + headHtml(first, "head--karten") + "</header>";
    } else {
      lists = cats.map(function (k) { return [ohne(k.items), k]; });
      heads = '<header class="karten__heads" style="--n:' + keys.length + '">' +
        keys.map(function (k) { return headHtml(M[k], "head--karten"); }).join("") + "</header>";
    }
    var cols = (feats.length ? ['<div class="karten__feats">' + feats.map(function (f) {
        var x = fundort(f);
        if (x) return featureHtml(f, x.cat);
        var b = f.bereich && M[f.bereich];
        if (b) {
          var min = Math.min.apply(null, b.items.map(function (i) { return i.price; }).filter(function (p) { return p != null; }));
          return featureHtml({ bild: f.bild, klasse: f.klasse, titel: b.title, ar: b.titleAr || b.ar, preis: isFinite(min) ? "ab " + euro(min) : "" }, b);
        }
        return featureHtml(f, first);
      }).join("") + "</div>"] : [])
      .concat(lists.map(function (l) { return '<section class="karte">' + listHtml(l[0], l[1], 1) + "</section>"; }));
    stage.innerHTML =
      '<div class="karten side-ar">' +
        '<aside class="karten__side">' +
          '<div class="karten__brand">' + brand() + '<p class="ruled">' + esc(C.unterzeile || "Arabische Bäckerei & Küche") + "</p></div>" +
          '<div class="karten__legend">' + legendHtml(c.used) + "</div>" +
          (C.fusszeile ? '<p class="karten__note">' + esc(C.fusszeile) + "</p>" : "") +
        "</aside>" +
        '<div class="karten__main">' + heads +
          '<div class="karten__body' + (feats.length ? " has-feats" : "") + '" style="--n:2">' + cols.join("") + "</div>" +
        "</div>" +
      "</div>";
    stage.querySelectorAll(".feat img").forEach(function (img) {
      img.addEventListener("error", function () { img.closest(".feat__img").remove(); });
    });
  }

  /* ---------- Stil F „teller“ (nach Pinterest-Beispiel 2) ----------
     Heller Grund, freigestellte Gerichte ragen an den Ecken über den Bildschirmrand,
     großer Titel in der Mitte, die Karte in Spalten mit Gerichten und Preisen in Gold. */
  function teller(keys) {
    var c = collect(keys), single = keys.length === 1, first = M[keys[0]] || {};
    var fotos = fotoListe().filter(function (f) { return /\.png$/i.test(f.bild); }).slice(0, 4);
    var plates = fotos.map(function (f, i) {
      return '<img class="plate plate--' + (i + 1) + (f.klasse ? " " + esc(f.klasse) : "") + '" src="' + esc(f.bild) + '" alt="">';
    }).join("");
    function titel(cat) {
      return '<h1 class="teller__title">' + esc(cat.title) + '<span class="teller__title-ar" lang="ar" dir="rtl">' + esc(cat.titleAr || cat.ar) + "</span></h1>";
    }
    var sub = '<p class="teller__sub">' + esc(C.unterzeile || "Arabische Bäckerei & Küche") + "</p>";
    var body, top;
    if (single) {
      var nc = hoch ? 1 : 3, its = first.items, per = Math.ceil(its.length / nc);   /* hochkant: eine breite Spalte */
      body = (hoch ? [0] : [0, 1, 2]).map(function (i) {
        return '<section class="teller__col">' + listHtml(its.slice(i * per, (i + 1) * per), first, 1) + "</section>";
      }).join("");
      top = '<header class="teller__top">' + brand() + sub + titel(first) + "</header>";   /* Unterzeile direkt unter dem Logo, wie auf 2 und 3 */
    } else {
      /* Mehrere Kategorien: Kopf wie auf Bildschirm 1 (Logo + Unterzeile, Ecken frei für Fotos),
         jede Spalte bekommt ihren Titel im selben Stil wie „Manakish“ */
      body = keys.map(function (k) {
        return '<section class="teller__col">' + titel(M[k]).replace('class="teller__title"', 'class="teller__title teller__title--col"') +
          listHtml(M[k].items, M[k], 1) + "</section>";
      }).join("");
      top = '<header class="teller__top">' + brand() + sub + "</header>";
    }
    stage.innerHTML =
      '<div class="teller side-ar' + (single ? " teller--single" : "") + (fotos.length ? " has-plates" : "") + '" data-nr="' + esc(nr) + '">' + plates + top +
        '<div class="teller__body" style="--n:' + (hoch ? 1 : single ? 3 : keys.length) +
          /* hochkant mit mehreren Kategorien: untereinander, Höhe nach Anzahl der Gerichte */
          (hoch && !single ? ";grid-template-rows:" + keys.map(function (k) { return (M[k].items.length + 2.4) + "fr"; }).join(" ") : "") +
          '">' + body + "</div>" +
        '<footer class="foot"><span class="foot__legend">' + legendHtml(c.used) + "</span>" +
          (C.fusszeile ? '<span class="foot__note">' + esc(C.fusszeile) + "</span>" : "") + "</footer>" +
      "</div>";
    stage.querySelectorAll(".plate").forEach(function (img) { img.addEventListener("error", function () { img.remove(); }); });
  }

  function board() {
    var keys = (plan.bereiche || []).filter(function (k) { return M[k]; });
    if (stil === "olive" || stil === "creme") return tafel(keys);   /* D „creme“: Aufbau wie olive */
    if (stil === "karten") return karten(keys);                     /* E: Karten auf unscharfem Foto */
    if (stil === "teller") return teller(keys);                     /* F: Teller an den Ecken */
    var n = keys.length || 1;
    var c = collect(keys), used = c.used, stars = c.stars;
    var cats = "";

    keys.forEach(function (k) {
      var cat = M[k];
      var cols = keys.length === 1 ? (plan.spalten || 2) : 1;
      cats += '<section class="cat">' + headHtml(cat) + listHtml(cat.items, cat, cols) + "</section>";
    });

    var legend = legendHtml(used);

    stage.innerHTML =
      '<div class="board board--n' + n + '">' + panel(keys, stars) +
        '<div class="main">' +
          '<div class="cats" style="--n:' + n + '">' + cats + "</div>" +
          '<footer class="foot"><span class="foot__legend">' + legend + "</span>" +
            '<span class="foot__note">' + esc(C.fusszeile || "") + "</span></footer>" +
        "</div>" +
      "</div>";

    watchPhoto();
  }

  /* Alles muss passen: erst einzelne Zeilen anpassen, dann – nur falls nötig – die ganze Tafel verkleinern */
  function overflows(el) { return el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1; }
  function tooWide(el) { return el.scrollWidth > el.clientWidth + 1; }
  function fit() {
    var lists = stage.querySelectorAll(".list");
    if (!lists.length) return;
    var items = stage.querySelectorAll(".list .item");
    var tafelMode = !!stage.querySelector(".tafel, .side-ar");   /* Arabisch neben dem Namen (B, D, E, F) */
    var s = 1;
    stage.style.setProperty("--fit", s);

    function fitRows() {
      for (var k = 0; k < items.length; k++) {
        var it = items[k], name = it.querySelector(".item__name"), nf = 1, df = 1;
        it.style.removeProperty("--nf"); it.style.removeProperty("--df");
        /* Stil olive: Arabisch steht neben dem Namen. Passt die Zeile auch leicht verkleinert nicht,
           kommt das Arabische (wie früher) nach unten rechts. */
        if (tafelMode) {
          it.classList.remove("ar-below");
          while ((tooWide(name) || tooWide(it)) && nf > 0.8) { nf -= 0.02; it.style.setProperty("--nf", nf.toFixed(2)); }
          if (tooWide(name) || tooWide(it)) { it.classList.add("ar-below"); nf = 1; it.style.removeProperty("--nf"); }
        }
        /* zu langer Name: nur diese Zeile etwas kleiner */
        while (tooWide(name) && nf > 0.78) { nf -= 0.02; it.style.setProperty("--nf", nf.toFixed(2)); }
        /* zu lange Beschreibung: erst kleiner, sie darf auch zweizeilig werden */
        while (overflows(it) && df > 0.86) { df -= 0.02; it.style.setProperty("--df", df.toFixed(2)); }
      }
    }
    function anyOver() {
      for (var i = 0; i < lists.length; i++) if (overflows(lists[i])) return true;
      for (var j = 0; j < items.length; j++) if (overflows(items[j]) || tooWide(items[j].querySelector(".item__name"))) return true;
      return false;
    }
    /* Kategorie-Überschrift (Deutsch + Arabisch) zu breit für ihre Spalte: nur die Überschrift kleiner */
    var heads = stage.querySelectorAll(".head, .teller__title");
    for (var h = 0; h < heads.length; h++) {
      var hf = 1;
      heads[h].style.removeProperty("--hf");
      while (tooWide(heads[h]) && hf > 0.7) { hf -= 0.02; heads[h].style.setProperty("--hf", hf.toFixed(2)); }
    }
    fitRows();
    while (anyOver() && s > 0.7) { s -= 0.02; stage.style.setProperty("--fit", s.toFixed(2)); fitRows(); }
    /* Stil olive: lieber alles etwas kleiner (bis 0,84) als einzelne Zeilen mit Arabisch unten –
       so bleibt die Karte einheitlich */
    function below() { return stage.querySelectorAll(".ar-below").length; }
    while (tafelMode && below() && s > 0.84) { s -= 0.02; stage.style.setProperty("--fit", s.toFixed(2)); fitRows(); }
    /* …und lieber alles minimal kleiner als eine einzelne Zeile sichtbar kleiner als die anderen */
    function smallest() {
      var m = 1;
      for (var q = 0; q < items.length; q++) m = Math.min(m, parseFloat(items[q].style.getPropertyValue("--nf")) || 1);
      return m;
    }
    while (tafelMode && smallest() < 0.92 && s > 0.84) { s -= 0.02; stage.style.setProperty("--fit", s.toFixed(2)); fitRows(); }

    /* Seitenleiste zu voll (langes Intro): Intro kleiner */
    var media = stage.querySelector(".panel__media, .tafel__media"), intro = stage.querySelector(".panel__intro");
    if (media && intro) {
      var fs = 34;
      while (overflows(media) && fs > 24) { fs -= 1; intro.style.fontSize = fs + "px"; }
    }
  }

  /* ---------- Video-Wand ---------- */
  /* Instagram: Logo (Glyphe, einfarbig) + Name + QR-Code (führt zu instagram.com/zatar.patisserie, geprüft) */
  var INSTA_GLYPH = '<svg class="insta__glyph" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/>' +
    '<circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.6" cy="6.4" r="1.4" fill="currentColor"/></svg>';
  function instaHtml(cls) {
    var name = C.instagram || "zatar.patisserie";
    return '<div class="insta ' + cls + '">' +
      '<div class="insta__qr"><img src="insta-qr.svg" alt="QR-Code zu Instagram @' + esc(name) + '"></div>' +
      '<div class="insta__text">' +
        '<p class="insta__call">Folgt uns auf Instagram</p>' +
        '<p class="insta__name">' + INSTA_GLYPH + "@" + esc(name) + "</p>" +
        '<p class="insta__ar" lang="ar" dir="rtl">تابعونا على إنستغرام</p>' +
      "</div></div>";
  }

  function videoWall() {
    var list = (C.videos || []).slice();
    if (P.get("video")) list = [P.get("video")];   // nur zum Testen: screen.html?nr=4&video=…
    stage.innerHTML =
      '<div class="vid">' +
        '<video class="vid__player" muted playsinline autoplay preload="auto"></video>' +
        '<div class="vid__fallback">' + brand("brand--hero") +
          '<p class="ruled">' + esc(C.unterzeile || "Arabische Bäckerei & Küche") + "</p>" +
          '<div class="vid__slogan"><p class="vid__tag">Frisch aus dem Steinofen</p><span class="vid__sep"></span>' +
          '<p class="vid__tag-ar" lang="ar" dir="rtl">فريش من الفرن</p></div>' +
          instaHtml("insta--gross") + "</div>" +
        brand("brand--corner") + instaHtml("insta--ecke") +
      "</div>";
    var wall = stage.querySelector(".vid");
    var v = stage.querySelector("video");
    var i = 0, failed = {};

    function fallback() { wall.classList.add("is-fallback"); v.removeAttribute("src"); v.load(); }
    function next() {
      var ok = list.filter(function (src) { return !failed[src]; });
      if (!ok.length) return fallback();
      i = (i + 1) % list.length;
      if (failed[list[i]]) return next();
      play();
    }
    function play() {
      if (!list.length) return fallback();
      wall.classList.remove("is-fallback");
      v.loop = list.length === 1;
      v.src = list[i];
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* Autoplay blockiert: stumm ist erlaubt, sonst Fallback */ });
    }
    v.addEventListener("ended", next);
    v.addEventListener("error", function () { failed[list[i]] = true; next(); });
    play();
  }

  /* ---------- Skalierung: gestaltet für 1920 × 1080, füllt aber jedes Fenster ganz ----------
     Ist das Fenster breiter als 16:9 (z. B. Laptop mit Browserleisten), wird die Fläche breiter;
     ist es höher (z. B. 16:10), wird sie höher. Die Höhe bzw. Breite bleibt bei 1080 bzw. 1920 px,
     sodass Schriften gleich groß wirken. Extreme Formate werden begrenzt (dann schmale Ränder). */
  function scale() {
    /* &drehen=90 oder -90: Seite gedreht ausgeben – für Fernseher, die hochkant hängen, das Bild aber quer bekommen */
    var dreh = Number(P.get("drehen")) || 0, quer = Math.abs(dreh) % 180 === 90;
    var w = quer ? window.innerHeight : window.innerWidth, h = quer ? window.innerWidth : window.innerHeight, BW = hoch ? 1080 : 1920, BH = hoch ? 1920 : 1080, W = BW, H = BH, s;
    if (w / h >= BW / BH) { s = h / BH; W = Math.min(Math.round(w / s), hoch ? 1440 : 2592); }   /* quer: bis 2,4 : 1 – hochkant: bis 3 : 4 */
    else { s = w / BW; H = Math.min(Math.round(h / s), hoch ? 2560 : 1536); }                    /* quer: bis 1,25 : 1 – hochkant: bis 9 : 21 */
    stage.style.width = W + "px";
    stage.style.height = H + "px";
    stage.style.transform = "translate(-50%, -50%)" + (dreh ? " rotate(" + dreh + "deg)" : "") + " scale(" + s + ")";
    return W + "x" + H;
  }

  /* ---------- Neu laden (nur wenn der Server erreichbar ist, sonst bleibt die Tafel stehen) ---------- */
  function scheduleReload() {
    var min = Number(C.neuLadenMinuten) || 0;
    if (!min || P.get("vorschau")) return;
    setTimeout(function tryReload() {
      fetch(location.href, { cache: "no-store" })
        .then(function (r) { if (r.ok) location.reload(); else throw 0; })
        .catch(function () { setTimeout(tryReload, 5 * 60000); });
    }, min * 60000);
  }

  if (plan.video) videoWall(); else board();
  var groesse = scale(), neuTimer;
  window.addEventListener("resize", function () {
    var g = scale();
    if (g === groesse) return;
    clearTimeout(neuTimer);
    neuTimer = setTimeout(function () { groesse = g; fit(); }, 250);   /* Schriftgrößen an die neue Fläche anpassen */
  });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
    fit();
    document.documentElement.classList.add("is-ready");
  });
  scheduleReload();
})();
