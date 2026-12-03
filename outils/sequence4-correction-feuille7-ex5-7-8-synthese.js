/* « Nouvel énoncé » du mode Synthèse — corrigé Feuille 7 (Séquence 4), exercices 5, 7 et 8.
   Inséré dans la page par sequence4-correction-feuille7-ex5-7-8-diaporama.py (page_synth).
   Chaque générateur renvoie { en: énoncé, co: corrigé (cases .rp), xps: détails au clic (.xp) },
   construits comme la synthèse de la feuille (même barre, même schéma, mêmes trois méthodes). */
(function () {
  'use strict';
  function ent(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function choix(t) { return t[Math.floor(Math.random() * t.length)]; }
  function mult(step, a, b) { return step * ent(Math.ceil(a / step), Math.floor(b / step)); }
  function arr(x) { return Math.round(x * 1e9) / 1e9; }
  function entier(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function fr(x) {
    x = arr(x);
    var neg = x < 0, s = String(Math.abs(x)), p = s.split('.');
    var e = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
    return (neg ? '-' : '') + e + (p[1] ? '{,}' + p[1] : '');
  }
  function eur(x) { return entier(x) ? fr(x) : fr(Math.round(x * 100) / 100).replace(/\{,\}(\d)$/, function (_, d) { return '{,}' + d + '0'; }); }
  function centimes(x) { var c = Math.round(x * 100); return fr(Math.floor(c / 100)) + '{,}' + String(c % 100 + 100).slice(1); }
  function sg(v, x) { return (v > 0 ? '+' : '') + x; }
  function m(t) { return '\\(' + t + '\\)'; }
  function pc(x) { return fr(x) + '\\,\\%'; }
  function dfrac(n, d) { return '\\dfrac{' + n + '}{' + d + '}'; }
  function melange(t) { for (var i = t.length - 1; i > 0; i--) { var j = ent(0, i), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }
  function nb(h) { return '<span style="white-space:nowrap">' + h + '</span>'; }
  function txt(l) { return l.replace(/\\,/g, ' ').replace(/\{,\}/g, ','); }      // LaTeX -> texte (SVG)
  function pcTxt(x) { return String(arr(x)).replace('.', ','); }
  var uid = 0;

  // Nouvel énoncé : la réponse est cachée derrière un « ? » ; le clic la révèle, avec le calcul en dessous.
  function rp(key, c) {
    return '<td class="rpc"><button type="button" class="rp cache" data-x="' + key + '" aria-pressed="false" aria-label="Voir la réponse et son calcul">' +
      '<span class="rp-q" aria-hidden="true">?</span><span class="rp-r">' + c + '</span></button></td>';
  }
  function xp(key, titre, c) { return '<div class="xp" data-x="' + key + '" hidden><div class="xp-t">' + titre + '</div>' + c + '</div>'; }
  function table(head, rows, cls) {
    var h = '<table class="t' + (cls || '') + '"><tr>' + head.map(function (e) { return '<td class="hd">' + e + '</td>'; }).join('') + '</tr>';
    rows.forEach(function (l) {
      h += '<tr>' + l.map(function (c, j) {
        if (c.indexOf('<td') === 0) return c;
        return '<td' + (j === 0 && c && c.indexOf('\\(') !== 0 ? ' class="lab" style="text-align:left"' : '') + '>' + c + '</td>';
      }).join('') + '</tr>';
    });
    return h + '</table>';
  }

  /* Barre de l'activité (départ 100 %, part ajoutée verte / retirée rouge) — comme barre_cm() en Python. */
  function accolade(x1, x2, y, haut) {
    var a = Math.min(5, (x2 - x1) / 4), mi = (x1 + x2) / 2, d = haut ? -1 : 1, y1 = y + d * a, y2 = y + 2 * d * a;
    var P = function (x, yy) { return x.toFixed(1) + ',' + yy.toFixed(1); };
    return '<path d="M' + P(x1, y) + ' Q' + P(x1, y1) + ' ' + P(x1 + a, y1) + ' L' + P(mi - a, y1) + ' Q' + P(mi, y1) + ' ' + P(mi, y2) +
      ' Q' + P(mi, y1) + ' ' + P(mi + a, y1) + ' L' + P(x2 - a, y1) + ' Q' + P(x2, y1) + ' ' + P(x2, y) + '" fill="none" stroke="#1D2733" stroke-width="1.2"/>';
  }
  function barreCm(cm) {
    var P = arr(cm * 100), hausse = P > 100, ecart = arr(Math.abs(P - 100)), vis = Math.max(ecart, 12),
        fin = hausse ? 100 + vis : 100, k = 290 / Math.max(fin, 112), yb = 62, hb = 26;
    function X(v) { return 20 + v * k; }
    function t(x, y, s, col, sz) { return '<text x="' + x.toFixed(1) + '" y="' + y + '" text-anchor="middle" font-size="' + (sz || 13) + '" fill="' + (col || '#1D2733') + '">' + s + '</text>'; }
    function rect(x0, w, f, st) { return '<rect x="' + X(x0).toFixed(1) + '" y="' + yb + '" width="' + (w * k).toFixed(1) + '" height="' + hb + '" fill="' + f + '" stroke="' + st + '" stroke-width="1.5"/>'; }
    var W = X(fin) + 20, s = '<svg class="barre2" viewBox="0 0 ' + W.toFixed(0) + ' 152" font-family="Source Sans 3, sans-serif" role="img" aria-label="Barre des pourcentages">';
    var arrivee = 'arrivée : ' + pcTxt(cm) + ' = ' + pcTxt(P) + ' %';
    if (hausse) {
      s += rect(0, 100, '#E3F4F7', '#0B7285') + rect(100, vis, '#E6F9EE', '#2F9E44');
      s += accolade(X(0), X(100), yb - 4, true) + t(X(50), yb - 18, 'départ : 100 %');
      s += accolade(X(100), X(fin), yb - 4, true) + t((X(100) + X(fin)) / 2, yb - 18, '+' + pcTxt(ecart) + ' %', '#2B8A3E', 14);
      s += accolade(X(0), X(fin), yb + hb + 4, false) + t((X(0) + X(fin)) / 2, yb + hb + 30, arrivee);
    } else {
      var g = 100 - vis;
      s += rect(0, g, '#E3F4F7', '#0B7285') + rect(g, vis, '#FFF0F0', '#C2255C');
      s += accolade(X(0), X(100), yb - 30, true) + t(X(50), yb - 44, 'départ : 100 %');
      s += accolade(X(g), X(100), yb - 4, true) + t((X(g) + X(100)) / 2, yb - 18, '−' + pcTxt(ecart) + ' %', '#C2255C', 14);
      s += accolade(X(0), X(g), yb + hb + 4, false) + t((X(0) + X(g)) / 2, yb + hb + 30, arrivee);
    }
    if (ecart < 12) s += t(W / 2, 146, '(petite part agrandie : pas à l’échelle)', '#868E96', 11);
    return s + '</svg>';
  }

  /* Schéma du cours : ellipses v1 / v2, flèche « × CM » — comme schema_cours() en Python. */
  function schema(a, cm, b) {
    var id = 'fcn' + (++uid), VI = '#6741D9', K = '#1D2733', SERIF = 'Latin Modern Roman, Times New Roman, serif';
    function boite(cx, n, v) {
      return '<ellipse cx="' + cx + '" cy="80" rx="82" ry="56" fill="#fff" stroke="' + K + '" stroke-width="2"/>' +
        '<text x="' + cx + '" y="64" text-anchor="middle" font-family="Times New Roman, serif" font-style="italic" font-size="26" fill="' + K + '">v<tspan font-size="17" dy="6" font-style="normal">' + n + '</tspan></text>' +
        '<text x="' + cx + '" y="108" text-anchor="middle" font-family="' + SERIF + '" font-size="31" fill="' + (v === '?' ? VI : K) + '">' + v + '</text>';
    }
    return '<svg class="sch-cours" viewBox="0 0 560 160" font-family="Source Sans 3, sans-serif" role="img" aria-label="Schéma v1 vers v2">' +
      '<defs><marker id="' + id + '" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="9" markerHeight="9" orient="auto"><path d="M0,0 L12,6 L0,12 L3,6 z" fill="' + K + '"/></marker></defs>' +
      boite(90, '1', a) + boite(470, '2', b) +
      '<line x1="176" y1="80" x2="382" y2="80" stroke="' + K + '" stroke-width="2.2" marker-end="url(#' + id + ')"/>' +
      '<text x="279" y="64" text-anchor="middle" font-family="' + SERIF + '" font-size="30" fill="' + (cm.indexOf('?') >= 0 ? VI : '#1C7ED6') + '">× ' + cm + '</text></svg>';
  }
  function ex8(t, fig) { return '<div class="ex8"><div>' + t + '</div>' + fig + '</div>'; }

  /* CM -> évolution : barre / formule / retour à la définition. */
  function evo(t) { return (t > 0 ? 'hausse' : 'baisse') + ' de ' + m(pc(Math.abs(t))); }
  function troisMethodes(c) {
    var t = arr((c - 1) * 100), h = t > 0, P = fr(arr(c * 100)), ta = fr(Math.abs(t)), ec = fr(arr(Math.abs(c - 1))), cl = fr(c), s = h ? '+' : '-';
    var m1 = '<div><div class="mt">Avec la barre</div>' + barreCm(c) + nb(m(cl + '=' + P + '\\,\\%')) + ' de la valeur de départ&nbsp;: ' +
      (h ? nb(m(P + '\\,\\%-100\\,\\%=' + ta + '\\,\\%')) + ' en plus.' : nb(m('100\\,\\%-' + P + '\\,\\%=' + ta + '\\,\\%')) + ' en moins.') + '</div>';
    var m2 = '<div><div class="mt">Avec la formule</div>' + nb(m('t=(\\CM-1)\\times100')) + '<br>' + nb(m('t=(' + cl + '-1)\\times100=' + fr(t))) + '<br>' +
      nb(m('t' + (h ? '>' : '<') + '0')) + '&nbsp;: ' + evo(t) + '.</div>';
    var m3 = '<div><div class="mt">Retour à la définition</div>' + nb(m(cl + (h ? '>' : '<') + '1')) + '&nbsp;: c\'est une ' + (h ? 'hausse' : 'baisse') +
      ',<br>' + nb('on l\'écrit ' + m('1' + s + '\\dots')) + '&nbsp;:<br>' + nb(m(cl + '=1' + s + ec + '=1' + s + dfrac(ta, 100))) + '<br>donc une ' + evo(t) + '.</div>';
    return '<div class="meth3">' + m1 + m2 + m3 + '</div>';
  }

  var GEN = {};

  /* ===== Ex 5 ===== */
  function ligneEffectif(labels, baisse) {
    var v1, t, v2;
    do {
      v1 = mult(baisse ? 20 : 500, baisse ? 200 : 2000, baisse ? 1500 : 20000);
      t = baisse ? -choix([5, 10, 15, 20, 25]) : choix([-1, 1]) * mult(5, 5, 40);
      v2 = arr(v1 * (1 + t / 100));
    } while (!entier(v2));
    return { lab: choix(labels), v1: v1, v2: v2, eu: false };
  }
  GEN.e5 = function () {
    var L = [], v1, t, v2, d, tt;
    L.push(ligneEffectif(['Visiteurs d\'un site (par mois)', 'Spectateurs d\'un festival', 'Abonnés d\'un compte', 'Abonnés d\'une chaîne'], false));
    do { v1 = choix([0.8, 1.2, 1.5, 1.6, 2, 2.4, 2.5, 3.2]); t = choix([5, 10, 12.5, 15, 20, 25, 30]); v2 = arr(v1 * (1 + t / 100)); }
    while (!entier(arr(v2 * 100)));
    L.push({ lab: choix(['Baguette de pain (€)', 'Café au distributeur (€)', 'Timbre (€)', 'Ticket de bus (€)']), v1: v1, v2: v2, eu: true });
    L.push(ligneEffectif(['Élèves d\'un collège', 'Licenciés d\'un club', 'Lecteurs d\'un magazine', 'Habitants d\'un village'], true));
    do { v1 = ent(7, 16); d = choix([-3, -2, -1, 1, 2, 3]); tt = d / v1 * 100; } while (entier(arr(tt * 100)) || v1 + d > 20);
    L.push({ lab: choix(['Note de Hugo (sur 20)', 'Note de Lina (sur 20)', 'Note d\'Inès (sur 20)']), v1: v1, v2: v1 + d, eu: false });

    var H = ['', m('v_1'), m('v_2'), 'Variation absolue', 'Taux d\'évolution'], en = [], co = [], xps = [];
    L.forEach(function (l, i) {
      var f = l.eu ? centimes : fr, va = arr(l.v2 - l.v1), q = arr(va / l.v1), tx = arr(q * 100), ex = entier(arr(tx * 100)),
          lab = l.lab.replace(/ \(.*\)$/, ''), k = 'n5' + i;
      en.push([l.lab, m(f(l.v1)), m(f(l.v2)), '', '']);
      co.push([l.lab, m(f(l.v1)), m(f(l.v2)),
        rp(k + 'v', m(sg(va, f(va))) + (l.eu ? '&nbsp;€' : '')),
        rp(k + 't', m((ex ? '' : '\\approx') + sg(tx, pc(ex ? tx : Math.round(tx * 100) / 100))))]);
      xps.push(xp(k + 'v', lab + ' · variation absolue', nb(m('v_2-v_1=' + f(l.v2) + '-' + f(l.v1) + '=' + f(va)))));
      xps.push(xp(k + 't', lab + ' · taux d\'évolution', nb(m('t=\\dfrac{v_2-v_1}{v_1}=' + dfrac(f(l.v2) + '-' + f(l.v1), f(l.v1)) +
        (ex ? '=' + fr(q) + '=' + pc(tx) : '\\approx' + fr(Math.round(q * 1e4) / 1e4) + '\\approx' + pc(Math.round(tx * 100) / 100))))));
    });
    return { en: 'Compléter le tableau. Arrondir les taux au centième si besoin.<div class="tw">' + table(H, en) + '</div>',
             co: table(H, co, ' sy'), xps: xps.join('') };
  };

  /* ===== Ex 7 ===== */
  GEN.e7 = function () {
    var ev = melange([['hausse', mult(1, 2, 30)], ['baisse', mult(1, 2, 60)], ['hausse', mult(10, 110, 300)], ['baisse', mult(1, 1, 9) + 0.5]]);
    var cs = melange([arr(1 + mult(1, 2, 95) / 100), arr(1 - mult(1, 2, 90) / 100), choix([2, 3, 4, 1.5, 2.5]), arr(1 + choix([-1, 1]) * (mult(1, 1, 9) + 0.5) / 100)]);
    var H = ['Évolution', 'Coefficient multiplicateur'], ea = [], ca = [], eb = [], cb = [], xps = [];
    ev.forEach(function (e, i) {
      var h = e[0] === 'hausse', c = arr(1 + (h ? 1 : -1) * e[1] / 100), s = h ? '+' : '-', lib = e[0] + ' de ' + m(pc(e[1]));
      ea.push([lib, '']); ca.push([lib, rp('n7a' + i, m(fr(c)))]);
      xps.push(xp('n7a' + i, lib, nb(m('\\CM=1' + s + '\\dfrac{t}{100}=1' + s + dfrac(fr(e[1]), 100) + '=' + fr(c)))));
    });
    cs.forEach(function (c, i) {
      eb.push(['', m(fr(c))]); cb.push([rp('n7b' + i, evo(arr((c - 1) * 100))), m(fr(c))]);
      xps.push(xp('n7b' + i, m('\\CM=' + fr(c)) + '&nbsp;: trois façons de trouver l\'évolution', troisMethodes(c)));
    });
    return { en: 'Compléter les tableaux.<div class="tw tables2">' + table(H, ea) + table(H, eb) + '</div>',
             co: '<div class="tables2">' + table(H, ca, ' sy') + table(H, cb, ' sy') + '</div>', xps: xps.join('') };
  };

  /* ===== Ex 8 ===== */
  var OBJ = [['Un vélo électrique', 'Son', 'Le vélo', 800, 2400, 10], ['Une trottinette', 'Son', 'La trottinette', 200, 600, 10],
             ['Un ordinateur portable', 'Son', 'L\'ordinateur', 400, 1500, 10], ['Une console de jeux', 'Son', 'La console', 200, 600, 10],
             ['Un casque audio', 'Son', 'Le casque', 40, 300, 5]];
  var ABO = ['un abonnement', 'un forfait téléphonique', 'une place de concert'];
  var EVO = [['Un loyer passe de', '€', 400, 900, 10], ['Le prix d\'un abonnement passe de', '€', 20, 80, 5],
             ['Le nombre d\'adhérents d\'un club passe de', '', 100, 900, 50], ['La population d\'une commune passe de', 'habitants', 1000, 9000, 500]];
  function cm(sens, t) { return arr(1 + (sens === 'hausse' ? 1 : -1) * t / 100); }
  function cmCalc(sens, t) { return nb(m('\\CM=1' + (sens === 'hausse' ? '+' : '-') + dfrac(fr(t), 100) + '=' + fr(cm(sens, t)))); }
  GEN.e8 = function () {
    var q = [], rows = [], xps = [];
    // Q1 : valeur finale
    var o = choix(OBJ), v1, sens, t, c, v2;
    do { v1 = mult(o[5], o[3], o[4]); sens = choix(['hausse', 'baisse']); t = mult(1, 2, 40); c = cm(sens, t); v2 = arr(v1 * c); } while (!entier(arr(v2 * 100)));
    q.push(o[0] + ' coûte ' + m(eur(v1)) + '&nbsp;€. ' + o[1] + ' prix ' + (sens === 'hausse' ? 'augmente' : 'baisse') + ' de ' + m(pc(t)) + '. Calculer son nouveau prix.');
    rows.push(['1. Nouveau prix', rp('n8q1', m(eur(v2)) + '&nbsp;€')]);
    xps.push(xp('n8q1', 'Question 1 · on cherche ' + m('v_2'), ex8(cmCalc(sens, t) + '<br>' + nb(m('v_2=v_1\\times\\CM=' + eur(v1) + '\\times' + fr(c) + '=' + eur(v2))),
      schema(txt(eur(v1)), txt(fr(c)), '?'))));
    // Q2 : valeur initiale
    var a = choix(ABO);
    do { v1 = mult(1, 12, 90); sens = choix(['hausse', 'hausse', 'baisse']); t = choix([2, 4, 5, 8, 10, 12, 15, 20, 25]); c = cm(sens, t); v2 = arr(v1 * c); }
    while (!entier(arr(v2 * 100)));
    q.push('Après une ' + sens + ' de ' + m(pc(t)) + ', ' + a + ' coûte ' + m(eur(v2)) + '&nbsp;€. Quel était son prix avant la ' + sens + '&nbsp;?');
    rows.push(['2. Prix avant la ' + sens, rp('n8q2', m(eur(v1)) + '&nbsp;€')]);
    xps.push(xp('n8q2', 'Question 2 · on cherche ' + m('v_1'), ex8(cmCalc(sens, t) + '<br>' + nb(m('v_2=v_1\\times\\CM')) + '&nbsp;donc&nbsp;' +
      nb(m('v_1=\\dfrac{v_2}{\\CM}=' + dfrac(eur(v2), fr(c)) + '=' + eur(v1))), schema('?', txt(fr(c)), txt(eur(v2))))));
    // Q3 : coefficient puis taux
    var e = choix(EVO), eu = e[1] === '€', f = eu ? eur : fr, u = e[1] ? '&nbsp;' + e[1] : '';
    do { v1 = mult(e[4], e[2], e[3]); t = choix([-1, 1]) * mult(1, 1, 30); c = arr(1 + t / 100); v2 = arr(v1 * c); } while (!entier(arr(v2 * (eu ? 100 : 1))));
    q.push(e[0] + ' ' + m(f(v1)) + (eu ? u : '') + ' à ' + m(f(v2)) + u + '. Calculer le coefficient multiplicateur, puis en déduire le taux d\'évolution.');
    rows.push(['3. Coefficient multiplicateur', rp('n8q3a', m(fr(c)))]);
    rows.push(['3. Taux d\'évolution', rp('n8q3b', evo(t))]);
    xps.push(xp('n8q3a', 'Question 3 · on cherche le coefficient', ex8(nb(m('\\CM=\\dfrac{v_2}{v_1}=' + dfrac(f(v2), f(v1)) + '=' + fr(c))),
      schema(txt(f(v1)), '?', txt(f(v2))))));
    xps.push(xp('n8q3b', 'Question 3 · ' + m('\\CM=' + fr(c)) + '&nbsp;: trois façons de trouver le taux', troisMethodes(c)));
    return { en: '<ol>' + q.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>',
             co: table(['', 'Réponse'], rows, ' sy'), xps: xps.join('') };
  };

  window.SYNTH_GEN = GEN;
})();
