/* Mode Synthèse du corrigé Feuille 7 (Séquence 4), exercices 1, 2 et 4 — inséré dans la page par
   sequence4-correction-feuille7-diaporama.py (ajouter_synthese). Chaque générateur GEN.eX(fixe) renvoie
   { en: énoncé, co: corrigé (cases .rp), xps: détails au clic (.xp) } ; fixe = true : énoncé de la feuille,
   sinon valeurs tirées au hasard (« Nouvel énoncé »). Figures reprises du cours : triangle magique,
   barre partie / tout, chaîne de la proportion de proportion. */
(function () {
  'use strict';
  function ent(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function choix(t) { return t[Math.floor(Math.random() * t.length)]; }
  function mult(step, a, b) { return step * ent(Math.ceil(a / step), Math.floor(b / step)); }
  function arr(x) { return Math.round(x * 1e9) / 1e9; }
  function fr(x) {
    x = arr(x);
    var neg = x < 0, s = String(Math.abs(x)), p = s.split('.');
    var e = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
    return (neg ? '-' : '') + e + (p[1] ? '{,}' + p[1] : '');
  }
  function m(t) { return '\\(' + t + '\\)'; }
  function pc(x) { return fr(x) + '\\,\\%'; }
  function dec(p) { return fr(p / 100); }
  function pgcd(a, b) { while (b) { var t = b; b = a % b; a = t; } return a; }
  function dfrac(n, d) { return '\\dfrac{' + n + '}{' + d + '}'; }
  function nb(h) { return '<span style="white-space:nowrap">' + h + '</span>'; }
  function txt(l) { return l.replace(/\\,/g, ' ').replace(/\{,\}/g, ',').replace(/\\%/g, '%'); }
  var Q = '&nbsp;?', uid = 0;

  // Nouvel énoncé : la réponse est cachée derrière un « ? » ; le clic la révèle, avec le calcul en dessous
  // (énoncé de la feuille : réponses visibles).
  var cacher = false;
  function rp(key, c) {
    if (!cacher) return '<td class="rpc"><button type="button" class="rp" data-x="' + key + '" aria-pressed="false">' + c + '</button></td>';
    return '<td class="rpc"><button type="button" class="rp cache" data-x="' + key + '" aria-pressed="false" aria-label="Voir la réponse et son calcul">' +
      '<span class="rp-q" aria-hidden="true">?</span><span class="rp-r">' + c + '</span></button></td>';
  }
  function xp(key, titre, c) { return '<div class="xp" data-x="' + key + '" hidden><div class="xp-t">' + titre + '</div>' + c + '</div>'; }
  function fig(t, f) { return '<div class="ex8"><div>' + t + '</div>' + f + '</div>'; }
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

  /* ---------- Figures (comme dans le cours) ---------- */
  var SERIF = 'Latin Modern Roman, Times New Roman, serif', ROSE = '#E64980', VI = '#6741D9', K = '#1D2733', BLEU = '#1C7ED6';
  function T(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (o.sz || 16) + '" fill="' + (o.c || K) + '"' +
      (o.f ? ' font-family="' + o.f + '"' : '') + (o.it ? ' font-style="italic"' : '') + (o.w ? ' font-weight="' + o.w + '"' : '') + '>' + s + '</text>';
  }
  function accolade(x1, x2, y, haut) {
    var a = Math.min(6, (x2 - x1) / 4), mi = (x1 + x2) / 2, d = haut ? -1 : 1, y1 = y + d * a, y2 = y + 2 * d * a;
    var P = function (x, yy) { return x.toFixed(1) + ',' + yy.toFixed(1); };
    return '<path d="M' + P(x1, y) + ' Q' + P(x1, y1) + ' ' + P(x1 + a, y1) + ' L' + P(mi - a, y1) + ' Q' + P(mi, y1) + ' ' + P(mi, y2) +
      ' Q' + P(mi, y1) + ' ' + P(mi + a, y1) + ' L' + P(x2 - a, y1) + ' Q' + P(x2, y1) + ' ' + P(x2, y) + '" fill="none" stroke="' + K + '" stroke-width="1.3"/>';
  }
  // Triangle magique : n en haut, p × N en bas ; « ? » (violet) = ce qu'on cherche, qu'on cache.
  function triangle(n, p, N) {
    function c(v) { return v === '?' ? VI : K; }
    return '<svg class="sch-tri" viewBox="0 0 300 215" font-family="Source Sans 3, sans-serif" role="img" aria-label="Triangle magique">' +
      '<path d="M20,205 L280,205 L150,12 z" fill="#fff" stroke="' + ROSE + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<line x1="78.6" y1="118" x2="221.4" y2="118" stroke="' + ROSE + '" stroke-width="2"/>' +
      T(150, 80, 'n', { f: SERIF, it: 1, sz: 24, c: c(n) }) + T(150, 108, n, { f: SERIF, sz: 24, c: c(n) }) +
      T(96, 156, 'p', { f: SERIF, it: 1, sz: 24, c: c(p) }) + T(96, 188, p, { f: SERIF, sz: 24, c: c(p) }) +
      T(204, 156, 'N', { f: SERIF, it: 1, sz: 24, c: c(N) }) + T(204, 188, N, { f: SERIF, sz: 24, c: c(N) }) +
      T(150, 180, '×', { sz: 30, c: ROSE }) + '</svg>';
  }
  // Barre partie / tout.
  function barrePT(n, N, P) {
    var x0 = 20, W = 480, wp = W * P / 100;
    return '<svg class="barre-pt" viewBox="0 0 520 150" font-family="Source Sans 3, sans-serif" role="img" aria-label="Partie et tout">' +
      '<rect x="' + x0 + '" y="62" width="' + W + '" height="36" fill="#E6F6F4" stroke="#0B7285" stroke-width="1.5"/>' +
      '<rect x="' + x0 + '" y="62" width="' + wp.toFixed(1) + '" height="36" fill="#38A89D" stroke="#0B7285" stroke-width="1.5"/>' +
      (wp > 55 ? T(x0 + wp / 2, 87, txt(pc(P)), { c: '#fff', w: 700, sz: 20 }) : '') +
      accolade(x0, x0 + wp, 56, true) + T(x0 + Math.max(wp / 2, 75), 28, 'partie : n = ' + n, { sz: 20 }) +
      accolade(x0, x0 + W, 104, false) + T(x0 + W / 2, 143, 'tout : N = ' + N, { sz: 20 }) + '</svg>';
  }
  // Proportion de proportion : trois cadres (effectif + nom), flèches × p1, × p2 et flèche bleue globale × p.
  function chaine(vals, labs, m1, m2, mg) {
    var id = 'fch' + (++uid), xs = [10, 230, 450], w = 140, y = 22, h = 90;
    var s = '<svg class="sch-ch" viewBox="0 0 600 210" font-family="Source Sans 3, sans-serif" role="img" aria-label="Proportion de proportion">' +
      '<defs><marker id="' + id + '" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L12,6 L0,12 L3,6 z" fill="' + K + '"/></marker>' +
      '<marker id="' + id + 'b" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L12,6 L0,12 L3,6 z" fill="' + BLEU + '"/></marker></defs>';
    xs.forEach(function (x, i) {
      s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="#fff" stroke="' + K + '" stroke-width="1.6"/>';
      s += T(x + w / 2, y + 36, vals[i], { f: SERIF, sz: 27, c: vals[i] === '?' ? VI : K });
      labs[i].forEach(function (l, k) { s += T(x + w / 2, y + 60 + k * 18, l, { sz: 15, c: '#5B6878' }); });
    });
    s += '<line x1="152" y1="67" x2="226" y2="67" stroke="' + K + '" stroke-width="2" marker-end="url(#' + id + ')"/>' + T(190, 56, '× ' + m1, { f: SERIF, sz: 21 });
    s += '<line x1="372" y1="67" x2="446" y2="67" stroke="' + K + '" stroke-width="2" marker-end="url(#' + id + ')"/>' + T(410, 56, '× ' + m2, { f: SERIF, sz: 21 });
    s += '<path d="M80,116 Q300,222 520,116" fill="none" stroke="' + BLEU + '" stroke-width="2.4" marker-end="url(#' + id + 'b)"/>' +
      T(300, 200, '× ' + mg, { f: SERIF, sz: 23, c: BLEU, w: 600 });
    return s + '</svg>';
  }

  var GEN = {};

  /* ===== Ex 1 : fraction / décimal / pourcentage, puis une proportion ===== */
  function pool(dens) {
    var t = [];
    dens.forEach(function (d) { for (var n = 1; n < d; n++) if (pgcd(n, d) === 1) t.push([n, d]); });
    return t;
  }
  var CTX12 = [
    function (N, n) { return 'Un lycée compte ' + m(fr(N)) + ' élèves, dont ' + m(fr(n)) + ' en Seconde. Calculer la proportion d\'élèves de Seconde dans ce lycée.'; },
    function (N, n) { return 'Un club de sport compte ' + m(fr(N)) + ' adhérents, dont ' + m(fr(n)) + ' ont moins de ' + m('12') + '&nbsp;ans. Calculer la proportion d\'adhérents de moins de ' + m('12') + '&nbsp;ans.'; },
    function (N, n) { return 'Une commune compte ' + m(fr(N)) + ' habitants, dont ' + m(fr(n)) + ' ont plus de ' + m('65') + '&nbsp;ans. Calculer la proportion d\'habitants de plus de ' + m('65') + '&nbsp;ans.'; },
    function (N, n) { return 'Un cinéma a vendu ' + m(fr(N)) + ' places cette semaine, dont ' + m(fr(n)) + ' à tarif réduit. Calculer la proportion de places vendues à tarif réduit.'; },
    function (N, n) { return 'Une entreprise compte ' + m(fr(N)) + ' salariés, dont ' + m(fr(n)) + ' travaillent à temps partiel. Calculer la proportion de salariés à temps partiel.'; }
  ];
  // Écriture décimale -> fraction décimale -> fraction irréductible.
  // Fraction égale de dénominateur 100 (ou 1 000) : flèches « × k » au numérateur et au dénominateur.
  function fracFleches(n, d, k, N, D, suite) {
    var id = 'ffl' + (++uid), x1 = 45, x2 = 175, xs = 222;
    function frac(x, a, b) {
      var w = Math.max(String(a).length, String(b).length) * 15 + 12;
      return T(x, 62, a, { f: SERIF, sz: 28 }) + '<line x1="' + (x - w / 2) + '" y1="73" x2="' + (x + w / 2) + '" y2="73" stroke="' + K + '" stroke-width="1.6"/>' +
        T(x, 103, b, { f: SERIF, sz: 28 });
    }
    function fl(y0, yc, yl) {
      return '<path d="M' + (x1 + 16) + ',' + y0 + ' Q' + ((x1 + x2) / 2) + ',' + yc + ' ' + (x2 - 18) + ',' + y0 + '" fill="none" stroke="' + BLEU + '" stroke-width="2" marker-end="url(#' + id + ')"/>' +
        T((x1 + x2) / 2, yl, '× ' + k, { f: SERIF, sz: 22, c: BLEU });
    }
    return '<svg class="frac-fl" viewBox="0 0 400 160" font-family="Source Sans 3, sans-serif" role="img" aria-label="Fraction égale en centièmes">' +
      '<defs><marker id="' + id + '" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L12,6 L0,12 L3,6 z" fill="' + BLEU + '"/></marker></defs>' +
      frac(x1, n, d) + T(110, 83, '=', { f: SERIF, sz: 28 }) + frac(x2, N, D) +
      fl(40, 2, 18) + fl(112, 150, 152) +
      '<text x="' + xs + '" y="83" font-family="' + SERIF + '" font-size="28" fill="' + K + '">' + suite + '</text></svg>';
  }
  // Fraction -> décimal : deux méthodes (fraction en centièmes, puis division).
  function deuxMethodes(n, d) {
    var v = arr(n / d), D = 100 % d === 0 ? 100 : 1000 % d === 0 ? 1000 : 0, div = nb(m(dfrac(n, d) + '=' + n + '\\div' + d + '=' + fr(v)));
    if (!D || d === D || d === 10) return div;
    var k = D / d;
    return '<div class="meth3 m2"><div><div class="mt">Fraction égale en ' + (D === 100 ? 'centièmes' : 'millièmes') + '</div>' +
      fracFleches(n, d, k, n * k, txt(fr(D)), '= ' + txt(fr(v))) + '</div>' +
      '<div><div class="mt">Avec la division</div>' + div + '</div></div>';
  }
  function versFraction(nn, dd) {
    var v = arr(nn / dd), mm = (String(v).split('.')[1] || '').length, D = Math.pow(10, mm), Kk = Math.round(v * D), g = D / dd;
    return fr(v) + '=' + dfrac(Kk, fr(D)) + (g > 1 ? '=' + dfrac(Kk + '\\div' + g, fr(D) + '\\div' + g) + '=' + dfrac(nn, dd) : '');
  }
  GEN.e1 = function (fixe) {
    cacher = !fixe;
    var cols, vals, f, N, n, ctx;
    if (fixe) {
      cols = [[3, 4, 'f'], [7, 20, 'd'], [1, 8, 'p'], [2, 25, 'f'], [1, 25, 'p']]; N = 1250; n = 375; ctx = CTX12[0];
    } else {
      do {
        cols = [choix(pool([4, 5, 20, 25, 50])).concat('f'), choix(pool([4, 5, 10, 20, 25])).concat('d'), choix(pool([8, 40])).concat('p'),
                choix(pool([8, 20, 25, 50])).concat('f'), choix(pool([10, 20, 25, 50])).concat('p')];
        vals = cols.map(function (c) { return arr(c[0] / c[1]); });
      } while (vals.some(function (v, i) { return vals.indexOf(v) !== i; }));
      f = choix(pool([4, 5, 8, 10, 20, 25, 40]));
      var step = f[1] * 50 / pgcd(f[1], 50);
      if (step < 100 && f[1] % 4 === 0) step = 100;
      N = mult(step, 200, 2400); n = N * f[0] / f[1]; ctx = choix(CTX12.slice(1));
    }
    var lignes = [['Fraction', 'f'], ['Décimal', 'd'], ['Pourcentage', 'p']], NOM = { f: 'fraction', d: 'décimal', p: 'pourcentage' };
    function ecr(c, t) { var v = c[0] / c[1]; return t === 'f' ? dfrac(c[0], c[1]) : t === 'd' ? fr(v) : pc(v * 100); }
    function tab(co) {
      var h = '<table class="t' + (co ? ' sy' : '') + '">';
      lignes.forEach(function (l) {
        h += '<tr><td class="hd">' + l[0] + '</td>';
        cols.forEach(function (c, i) {
          if (c[2] === l[1]) h += '<td>' + m(ecr(c, l[1])) + '</td>';
          else h += co ? rp('n1c' + i + l[1], m(ecr(c, l[1]))) : '<td></td>';
        });
        h += '</tr>';
      });
      return h + '</table>';
    }
    var xps = [];
    cols.forEach(function (c, i) {
      var v = c[0] / c[1], P = arr(v * 100);
      ['f', 'd', 'p'].forEach(function (t) {
        if (t === c[2]) return;
        var e;
        if (t === 'p') e = fr(v) + '=' + dfrac(fr(P), 100) + '=' + pc(P);
        else if (t === 'd') e = c[2] === 'f' ? null : pc(P) + '=' + dfrac(fr(P), 100) + '=' + fr(v);
        else e = versFraction(c[0], c[1]);
        xps.push(xp('n1c' + i + t, 'Colonne ' + (i + 1) + ' · ' + NOM[t], e === null ? deuxMethodes(c[0], c[1]) : nb(m(e))));
      });
    });
    var g = pgcd(n, N), a = n / g, b = N / g, p = arr(n / N), P = arr(p * 100);
    xps.push(xp('n1qf', 'Question 2 · fraction', fig(nb(m('p=\\dfrac{n}{N}=' + dfrac(fr(n), fr(N)) + '=' + dfrac(a, b))), barrePT(txt(fr(n)), txt(fr(N)), P))));
    xps.push(xp('n1qd', 'Question 2 · décimal', deuxMethodes(a, b)));
    xps.push(xp('n1qp', 'Question 2 · pourcentage', nb(m(fr(p) + '=' + dfrac(fr(P), 100) + '=' + pc(P)))));
    return {
      en: '<ol><li>Compléter le tableau (fractions irréductibles).<div class="tw">' + tab(false) + '</div></li><li>' + ctx(N, n) +
          ' L\'écrire sous forme de fraction irréductible, de nombre décimal et de pourcentage.</li></ol>',
      co: '<div class="sy-q">Question 1</div>' + tab(true) + '<div class="sy-q">Question 2</div>' +
          table(['', 'Fraction', 'Décimal', 'Pourcentage'], [['Proportion', rp('n1qf', m(dfrac(a, b))), rp('n1qd', m(fr(p))), rp('n1qp', m(pc(P)))]], ' sy'),
      xps: xps.join('')
    };
  };

  /* ===== Ex 2 : trouver la partie ou le tout ===== */
  var C21 = [   // [N(), énoncé(p, N), libellé, unité]
    [function () { return 80; }, function (p, N) { return 'Le forfait mobile de Léa comprend ' + m(fr(N)) + '&nbsp;Go. Elle en a déjà utilisé ' + m(pc(p)) + '. Combien de Go a-t-elle utilisés' + Q; }, 'Go utilisés', 'Go'],
    [function () { return mult(20, 200, 1000); }, function (p, N) { return 'Le disque dur de Tom a une capacité de ' + m(fr(N)) + '&nbsp;Go. ' + m(pc(p)) + ' de cet espace est occupé. Combien de Go sont occupés' + Q; }, 'Go occupés', 'Go'],
    [function () { return mult(20, 400, 2000); }, function (p, N) { return 'Inès a un budget vacances de ' + m(fr(N)) + '&nbsp;€. Elle consacre ' + m(pc(p)) + ' de ce budget au logement. Quelle somme consacre-t-elle au logement' + Q; }, 'Somme pour le logement', '€'],
    [function () { return mult(20, 120, 600); }, function (p, N) { return 'Un roman compte ' + m(fr(N)) + ' pages. Jade en a lu ' + m(pc(p)) + '. Combien de pages Jade a-t-elle lues' + Q; }, 'Pages lues', 'pages'],
    [function () { return choix([40, 60, 80]); }, function (p, N) { return 'Le réservoir d\'une voiture a une capacité de ' + m(fr(N)) + '&nbsp;L. Il est rempli à ' + m(pc(p)) + '. Combien de litres contient-il' + Q; }, 'Litres dans le réservoir', 'L']
  ];
  var C22 = [   // [pas, min, max, énoncé(p, n), libellé, unité]
    [100, 1000, 20000, function (p, n) { return 'Dans une commune, ' + m(pc(p)) + ' des habitants ont moins de ' + m('15') + '&nbsp;ans, soit ' + m(fr(n)) + ' personnes. Combien d\'habitants compte cette commune' + Q; }, 'Habitants de la commune', 'habitants'],
    [20, 100, 600, function (p, n) { return 'Dans un club de tennis, ' + m(pc(p)) + ' des adhérents sont des enfants, soit ' + m(fr(n)) + ' enfants. Combien d\'adhérents compte ce club' + Q; }, 'Adhérents du club', 'adhérents'],
    [20, 600, 2000, function (p, n) { return 'Dans un lycée, ' + m(pc(p)) + ' des élèves sont externes, soit ' + m(fr(n)) + ' élèves. Combien d\'élèves compte ce lycée' + Q; }, 'Élèves du lycée', 'élèves'],
    [20, 100, 800, function (p, n) { return 'Pendant les soldes, un magasin a vendu ' + m(fr(n)) + ' jeans, soit ' + m(pc(p)) + ' de son stock. Combien de jeans y avait-il en stock' + Q; }, 'Jeans en stock', 'jeans']
  ];
  function unite(u) { return u ? '&nbsp;' + u : ''; }
  GEN.e2 = function (fixe) {
    cacher = !fixe;
    var c1, p1, N1, c2, p2, N2, p3, N3;
    if (fixe) { c1 = C21[0]; p1 = 35; N1 = 80; c2 = C22[0]; p2 = 18; N2 = 7500; p3 = 42; N3 = 150; }
    else {
      c1 = choix(C21.slice(1)); N1 = c1[0](); p1 = mult(5, 5, 95);
      c2 = choix(C22); N2 = mult(c2[0], c2[1], c2[2]); p2 = mult(5, 5, 95);
      p3 = mult(5, 5, 95); N3 = mult(20, 40, 980);
    }
    var n1 = arr(p1 * N1 / 100), n2 = arr(p2 * N2 / 100), n3 = arr(p3 * N3 / 100);
    var qs = [c1[1](p1, N1), c2[3](p2, n2), m(pc(p3)) + ' d\'un nombre est égal à ' + m(fr(n3)) + '. Quel est ce nombre' + Q];
    var rows = [['1. ' + c1[2], rp('n2q1', m(fr(n1)) + unite(c1[3]))],
                ['2. ' + c2[4], rp('n2q2', m(fr(N2)))],
                ['3. Nombre cherché', rp('n2q3', m(fr(N3)))]];
    // Méthode 1 : formule (et triangle magique) ; méthode 2 : tableau de proportionnalité (produit en croix).
    function deux(formule, tri, p, n, N, lab, cherche) {
      var q = '<span class="inc">?</span>', cn = cherche === 'n' ? q : m(fr(n)), cN = cherche === 'N' ? q : m(fr(N));
      var tab = '<table class="t tpp"><tr><td class="hd">Pourcentage</td><td>' + m(fr(p)) + '</td><td>' + m('100') + '</td></tr>' +
        '<tr><td class="hd">' + lab + '</td><td>' + cn + '</td><td>' + cN + '</td></tr></table>';
      var croix = cherche === 'n' ? m('?=\\dfrac{' + fr(N) + '\\times' + fr(p) + '}{100}=' + fr(n)) : m('?=\\dfrac{' + fr(n) + '\\times100}{' + fr(p) + '}=' + fr(N));
      return '<div class="meth3 m2"><div><div class="mt">Avec la formule</div>' + fig(nb(m(formule)), tri) + '</div>' +
        '<div><div class="mt">Avec un tableau de proportionnalité</div>' + tab + 'Produit en croix&nbsp;: ' + nb(croix) + '</div></div>';
    }
    function lab(u) { return u ? u.charAt(0).toUpperCase() + u.slice(1) : 'Quantité'; }
    var xps = [
      xp('n2q1', 'Question 1 · on cherche la partie ' + m('n'), deux('n=p\\times N=' + dec(p1) + '\\times' + fr(N1) + '=' + fr(n1),
        triangle('?', txt(dec(p1)), txt(fr(N1))), p1, n1, N1, lab(c1[3]), 'n')),
      xp('n2q2', 'Question 2 · on cherche le tout ' + m('N'), deux('N=\\dfrac{n}{p}=' + dfrac(fr(n2), dec(p2)) + '=' + fr(N2),
        triangle(txt(fr(n2)), txt(dec(p2)), '?'), p2, n2, N2, lab(c2[5]), 'N')),
      xp('n2q3', 'Question 3 · on cherche le tout ' + m('N'), deux('N=\\dfrac{n}{p}=' + dfrac(fr(n3), dec(p3)) + '=' + fr(N3),
        triangle(txt(fr(n3)), txt(dec(p3)), '?'), p3, n3, N3, 'Nombre', 'N'))];
    return { en: '<ol>' + qs.map(function (q) { return '<li>' + q + '</li>'; }).join('') + '</ol>', co: table(['', 'Réponse'], rows, ' sy'), xps: xps.join('') };
  };

  /* ===== Ex 4 : proportion de proportion ===== */
  var C4 = [
    { intro: function (N, a, b) { return 'Dans un lycée de ' + m(fr(N)) + ' élèves, ' + m(pc(a)) + ' des élèves sont des filles. Parmi les filles, ' + m(pc(b)) + ' sont inscrites à l\'association sportive (AS).'; },
      q1: 'Quelle proportion des élèves du lycée sont des filles inscrites à l\'AS' + Q + ' Donner le résultat en pourcentage.',
      q2: 'Combien de filles sont inscrites à l\'AS' + Q,
      q3: function (d) { return 'Parmi les garçons, ' + m(pc(d)) + ' sont inscrits à l\'AS. Quelle proportion des élèves du lycée sont inscrits à l\'AS' + Q; },
      l: ['Filles inscrites à l\'AS (proportion)', 'Filles inscrites à l\'AS (nombre)', 'Élèves inscrits à l\'AS (proportion)'],
      tout: ['élèves'], A: ['filles'], AC: ['filles', 'inscrites à l\'AS'], B: ['garçons'], BC: ['garçons', 'inscrits à l\'AS'], nB: 'Garçons' },
    { intro: function (N, a, b) { return 'Une entreprise compte ' + m(fr(N)) + ' salariés. ' + m(pc(a)) + ' des salariés travaillent à l\'atelier et, parmi eux, ' + m(pc(b)) + ' travaillent de nuit.'; },
      q1: 'Quelle proportion des salariés de l\'entreprise travaillent à l\'atelier de nuit' + Q + ' Donner le résultat en pourcentage.',
      q2: 'Combien de salariés travaillent à l\'atelier de nuit' + Q,
      q3: function (d) { return 'Parmi les autres salariés (ceux qui travaillent dans les bureaux), ' + m(pc(d)) + ' travaillent de nuit. Quelle proportion des salariés de l\'entreprise travaillent de nuit' + Q; },
      l: ['Atelier, de nuit (proportion)', 'Atelier, de nuit (nombre)', 'Salariés de nuit (proportion)'],
      tout: ['salariés'], A: ['atelier'], AC: ['atelier', 'de nuit'], B: ['bureaux'], BC: ['bureaux', 'de nuit'], nB: 'Bureaux', Nmax: 4000 },
    { intro: function (N, a, b) { return 'Un club sportif compte ' + m(fr(N)) + ' licenciés. ' + m(pc(a)) + ' des licenciés sont des adultes et, parmi eux, ' + m(pc(b)) + ' font de la compétition.'; },
      q1: 'Quelle proportion des licenciés du club sont des adultes qui font de la compétition' + Q + ' Donner le résultat en pourcentage.',
      q2: 'Combien d\'adultes font de la compétition' + Q,
      q3: function (d) { return 'Parmi les autres licenciés (les jeunes), ' + m(pc(d)) + ' font de la compétition. Quelle proportion des licenciés du club font de la compétition' + Q; },
      l: ['Adultes en compétition (proportion)', 'Adultes en compétition (nombre)', 'Licenciés en compétition (proportion)'],
      tout: ['licenciés'], A: ['adultes'], AC: ['adultes', 'en compétition'], B: ['jeunes'], BC: ['jeunes', 'en compétition'], nB: 'Jeunes', Nmax: 2000 },
    { intro: function (N, a, b) { return 'Un collège compte ' + m(fr(N)) + ' élèves. ' + m(pc(a)) + ' des élèves sont demi-pensionnaires et, parmi eux, ' + m(pc(b)) + ' prennent le bus scolaire.'; },
      q1: 'Quelle proportion des élèves du collège sont des demi-pensionnaires qui prennent le bus' + Q + ' Donner le résultat en pourcentage.',
      q2: 'Combien de demi-pensionnaires prennent le bus' + Q,
      q3: function (d) { return 'Parmi les autres élèves (les externes), ' + m(pc(d)) + ' prennent le bus. Quelle proportion des élèves du collège prennent le bus' + Q; },
      l: ['Demi-pensionnaires en bus (proportion)', 'Demi-pensionnaires en bus (nombre)', 'Élèves en bus (proportion)'],
      tout: ['élèves'], A: ['demi-', 'pensionnaires'], AC: ['demi-pens.', 'en bus'], B: ['externes'], BC: ['externes', 'en bus'], nB: 'Externes', Nmax: 1200 }
  ];
  GEN.e4 = function (fixe) {
    cacher = !fixe;
    var c, N, a, b, d;
    if (fixe) { c = C4[0]; N = 1200; a = 45; b = 40; d = 50; }
    else { c = choix(C4.slice(1)); N = mult(400, 400, c.Nmax); a = mult(5, 20, 80); b = mult(5, 10, 90); do { d = mult(5, 5, 90); } while (d === b); }
    var r = arr(a * b / 100), nA = arr(N * a / 100), nAC = arr(nA * b / 100), ab = 100 - a, r2 = arr(ab * d / 100),
        nB = arr(N * ab / 100), nBC = arr(nB * d / 100), tot = arr(r + r2);
    var rows = [['1. ' + c.l[0], rp('n4q1', m(pc(r)))], ['2. ' + c.l[1], rp('n4q2', m(fr(nAC)))], ['3. ' + c.l[2], rp('n4q3', m(pc(tot)))]];
    var xps = [
      xp('n4q1', 'Question 1 · proportion de proportion', fig(nb(m('p=p_1\\times p_2=' + dec(a) + '\\times' + dec(b) + '=' + dec(r) + '=' + pc(r))),
        chaine([txt(fr(N)), txt(fr(nA)), cacher ? '?' : txt(fr(nAC))], [c.tout, c.A, c.AC], txt(dec(a)), txt(dec(b)), txt(dec(r))))),
      xp('n4q2', 'Question 2 · on cherche la partie ' + m('n'), fig(nb(m('n=p\\times N=' + dec(r) + '\\times' + fr(N) + '=' + fr(nAC))),
        triangle('?', txt(dec(r)), txt(fr(N))))),
      xp('n4q3', 'Question 3 · deux sous-groupes', fig(c.nB + '&nbsp;: ' + nb(m('100\\,\\%-' + pc(a) + '=' + pc(ab))) + '<br>' +
        nb(m('p\'=' + dec(ab) + '\\times' + dec(d) + '=' + dec(r2))) + '<br>' + nb(m('p=' + dec(r) + '+' + dec(r2) + '=' + dec(tot) + '=' + pc(tot))),
        chaine([txt(fr(N)), txt(fr(nB)), txt(fr(nBC))], [c.tout, c.B, c.BC], txt(dec(ab)), txt(dec(d)), txt(dec(r2)))))];
    return { en: c.intro(N, a, b) + '<ol><li>' + c.q1 + '</li><li>' + c.q2 + '</li><li>' + c.q3(d) + '</li></ol>',
             co: table(['', 'Réponse'], rows, ' sy'), xps: xps.join('') };
  };

  window.SYNTH_GEN = GEN;
  // Énoncé de la feuille construit ici (avant la mise en forme MathJax de la page).
  Array.prototype.forEach.call(document.querySelectorAll('.sy-ex[data-syinit]'), function (ex) {
    var r = GEN[ex.getAttribute('data-sygen')](true);
    ex.querySelector('.sy-en').innerHTML = r.en;
    ex.querySelector('.sy-co').innerHTML = r.co;
    ex.querySelector('.sy-xps').innerHTML = r.xps;
  });
})();
