/* Mode Synthèse du corrigé Feuille 7 (Séquence 4), exercices 9 et 10 — inséré dans la page par
   sequence4-correction-feuille7-ex9-10-diaporama.py (ajouter_synthese). GEN.eX(fixe) renvoie
   { en: énoncé, co: corrigé (cases .rp), xps: détails au clic (.xp) } ; fixe = true : énoncé de la feuille,
   sinon « Nouvel énoncé » (réponses cachées derrière « ? »). Schémas du cours (ellipses v1 → v2 → v3,
   flèche globale ; réciproque) ; CM -> taux : barre / formule / retour à la définition. */
(function () {
  'use strict';
  function ent(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function choix(t) { return t[Math.floor(Math.random() * t.length)]; }
  function mult(step, a, b) { return step * ent(Math.ceil(a / step), Math.floor(b / step)); }
  function arr(x) { return Math.round(x * 1e9) / 1e9; }
  function entier(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function r(x, n) { var k = Math.pow(10, n); return Math.round(x * k) / k; }
  function exact(x, n) { return entier(arr(x * Math.pow(10, n))); }
  // Écriture française ; partie décimale groupée par 3 (1,157 625).
  function fr(x) {
    x = arr(x);
    var neg = x < 0, s = String(Math.abs(x)), p = s.split('.');
    var e = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
    var d = p[1] ? p[1].replace(/(\d{3})(?=\d)/g, '$1\\,') : '';
    return (neg ? '-' : '') + e + (d ? '{,}' + d : '');
  }
  function eur(x) { return entier(x) ? fr(x) : fr(Math.round(x * 100) / 100).replace(/\{,\}(\d)$/, function (_, d) { return '{,}' + d + '0'; }); }
  function m(t) { return '\\(' + t + '\\)'; }
  function pc(x) { return fr(x) + '\\,\\%'; }
  function dfrac(n, d) { return '\\dfrac{' + n + '}{' + d + '}'; }
  function nb(h) { return '<span style="white-space:nowrap">' + h + '</span>'; }
  function txt(l) { return l.replace(/\\,/g, ' ').replace(/\{,\}/g, ',').replace(/\\%/g, '%'); }
  function cm(t) { return arr(1 + t / 100); }
  function cmCalc(nom, t) { return nb(m(nom + '=1' + (t > 0 ? '+' : '-') + dfrac(fr(Math.abs(t)), 100) + '=' + fr(cm(t)))); }
  function evo(t, env) { return (t > 0 ? 'hausse' : 'baisse') + (env ? ' d\'environ ' : ' de ') + m(pc(Math.abs(t))); }
  var CMg = '\\CM_g', CMr = '\\CM_{\\text{rec}}', Q = '&nbsp;?', uid = 0;

  var cacher = false;
  function rp(key, c) {
    if (!cacher) return '<td class="rpc"><button type="button" class="rp" data-x="' + key + '" aria-pressed="false">' + c + '</button></td>';
    return '<td class="rpc"><button type="button" class="rp cache" data-x="' + key + '" aria-pressed="false" aria-label="Voir la réponse et son calcul">' +
      '<span class="rp-q" aria-hidden="true">?</span><span class="rp-r">' + c + '</span></button></td>';
  }
  function xp(key, titre, c) { return '<div class="xp" data-x="' + key + '" hidden><div class="xp-t">' + titre + '</div>' + c + '</div>'; }
  function fig(t, f) { return '<div class="ex8"><div>' + t + '</div>' + f + '</div>'; }
  function table(head, rows) {
    var h = '<table class="t sy"><tr>' + head.map(function (e) { return '<td class="hd">' + e + '</td>'; }).join('') + '</tr>';
    rows.forEach(function (l) { h += '<tr><td class="lab" style="text-align:left">' + l[0] + '</td>' + l[1] + '</tr>'; });
    return h + '</table>';
  }

  /* ---------- Figures ---------- */
  var SERIF = 'Latin Modern Roman, Times New Roman, serif', VI = '#6741D9', K = '#1D2733', BLEU = '#1C7ED6';
  function T(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (o.sz || 16) + '" fill="' + (o.c || K) + '"' +
      (o.f ? ' font-family="' + o.f + '"' : '') + (o.it ? ' font-style="italic"' : '') + (o.w ? ' font-weight="' + o.w + '"' : '') + '>' + s + '</text>';
  }
  function marker(id, col) {
    return '<marker id="' + id + '" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L12,6 L0,12 L3,6 z" fill="' + col + '"/></marker>';
  }
  function noeud(cx, cy, i, v) {
    var s = '<ellipse cx="' + cx + '" cy="' + cy + '" rx="60" ry="42" fill="#fff" stroke="' + K + '" stroke-width="2"/>';
    var nom = '<tspan>v</tspan><tspan font-size="16" dy="6" font-style="normal">' + i + '</tspan>';
    if (v === '' || v === undefined) return s + T(cx, cy + 8, nom, { f: 'Times New Roman, serif', it: 1, sz: 26 });
    return s + T(cx, cy - 6, nom, { f: 'Times New Roman, serif', it: 1, sz: 22 }) + T(cx, cy + 28, v, { f: SERIF, sz: 25, c: v === '?' ? VI : K });
  }
  // Évolutions successives (comme le cours) : v1 → v2 → … ; flèches « × CM » ; flèche globale « × CM_g » en dessous.
  function successives(vals, fl, glob) {
    var id = 'fsu' + (++uid), n = vals.length, dx = 215, x0 = 75, cy = 70, W = x0 * 2 + dx * (n - 1);
    var s = '<svg class="sch-su" viewBox="0 0 ' + W + ' 210" font-family="Source Sans 3, sans-serif" role="img" aria-label="Évolutions successives" style="width:' + (n * 8.5) + 'em">' +
      '<defs>' + marker(id, K) + marker(id + 'b', BLEU) + '</defs>';
    vals.forEach(function (v, i) { s += noeud(x0 + i * dx, cy, i + 1, v); });
    fl.forEach(function (f, i) {
      var a = x0 + i * dx + 62, b = x0 + (i + 1) * dx - 64;
      s += '<line x1="' + a + '" y1="' + cy + '" x2="' + b + '" y2="' + cy + '" stroke="' + K + '" stroke-width="2" marker-end="url(#' + id + ')"/>' +
        T((a + b) / 2, cy - 14, '× ' + f, { f: SERIF, sz: 21, c: f === '?' ? VI : K });
    });
    var xa = x0, xb = x0 + (n - 1) * dx;
    s += '<path d="M' + xa + ',' + (cy + 44) + ' Q' + ((xa + xb) / 2) + ',' + (cy + 150) + ' ' + xb + ',' + (cy + 44) + '" fill="none" stroke="' + BLEU + '" stroke-width="2.4" marker-end="url(#' + id + 'b)"/>' +
      T((xa + xb) / 2, cy + 132, '× ' + glob, { f: SERIF, sz: 23, c: glob.indexOf('?') >= 0 ? VI : BLEU, w: 600 });
    return s + '</svg>';
  }
  // Évolution réciproque (comme le cours) : arc « × CM » au-dessus, arc « × CM_rec » en dessous.
  function reciproque(c, crec) {
    var id = 'fre' + (++uid);
    return '<svg class="sch-re" viewBox="0 0 470 230" font-family="Source Sans 3, sans-serif" role="img" aria-label="Évolution réciproque">' +
      '<defs>' + marker(id, K) + marker(id + 'b', BLEU) + '</defs>' + noeud(80, 115, 1, '') + noeud(390, 115, 2, '') +
      '<path d="M100,75 Q235,-5 370,75" fill="none" stroke="' + K + '" stroke-width="2" marker-end="url(#' + id + ')"/>' + T(235, 30, '× ' + c, { f: SERIF, sz: 27 }) +
      '<path d="M370,155 Q235,235 100,155" fill="none" stroke="' + BLEU + '" stroke-width="2.4" marker-end="url(#' + id + 'b)"/>' +
      T(235, 224, '× ' + crec, { f: SERIF, sz: 27, c: crec.indexOf('?') >= 0 ? VI : BLEU, w: 600 }) + '</svg>';
  }
  // Barre de l'activité (départ 100 %, part ajoutée verte / retirée rouge).
  function accolade(x1, x2, y, haut) {
    var a = Math.min(5, (x2 - x1) / 4), mi = (x1 + x2) / 2, d = haut ? -1 : 1, y1 = y + d * a, y2 = y + 2 * d * a;
    var P = function (x, yy) { return x.toFixed(1) + ',' + yy.toFixed(1); };
    return '<path d="M' + P(x1, y) + ' Q' + P(x1, y1) + ' ' + P(x1 + a, y1) + ' L' + P(mi - a, y1) + ' Q' + P(mi, y1) + ' ' + P(mi, y2) +
      ' Q' + P(mi, y1) + ' ' + P(mi + a, y1) + ' L' + P(x2 - a, y1) + ' Q' + P(x2, y1) + ' ' + P(x2, y) + '" fill="none" stroke="#1D2733" stroke-width="1.2"/>';
  }
  function barreCm(c, env) {
    var P = arr(c * 100), hausse = P > 100, ecart = arr(Math.abs(P - 100)), vis = Math.max(ecart, 12),
        fin = hausse ? 100 + vis : 100, k = 290 / Math.max(fin, 112), yb = 62, hb = 26;
    function X(v) { return 20 + v * k; }
    function t(x, y, s, col, sz) { return '<text x="' + x.toFixed(1) + '" y="' + y + '" text-anchor="middle" font-size="' + (sz || 13) + '" fill="' + (col || '#1D2733') + '">' + s + '</text>'; }
    function rect(x0, w, f, st) { return '<rect x="' + X(x0).toFixed(1) + '" y="' + yb + '" width="' + (w * k).toFixed(1) + '" height="' + hb + '" fill="' + f + '" stroke="' + st + '" stroke-width="1.5"/>'; }
    var W = X(fin) + 20, s = '<svg class="barre2" viewBox="0 0 ' + W.toFixed(0) + ' 152" font-family="Source Sans 3, sans-serif" role="img" aria-label="Barre des pourcentages">';
    var e = txt(fr(env ? r(ecart, 2) : ecart)), arrivee = 'arrivée : ' + txt(fr(c)) + ' = ' + txt(fr(P)) + ' %';
    if (hausse) {
      s += rect(0, 100, '#E3F4F7', '#0B7285') + rect(100, vis, '#E6F9EE', '#2F9E44');
      s += accolade(X(0), X(100), yb - 4, true) + t(X(50), yb - 18, 'départ : 100 %');
      s += accolade(X(100), X(fin), yb - 4, true) + t((X(100) + X(fin)) / 2, yb - 18, (env ? '≈ +' : '+') + e + ' %', '#2B8A3E', 14);
      s += accolade(X(0), X(fin), yb + hb + 4, false) + t((X(0) + X(fin)) / 2, yb + hb + 30, arrivee);
    } else {
      var g = 100 - vis;
      s += rect(0, g, '#E3F4F7', '#0B7285') + rect(g, vis, '#FFF0F0', '#C2255C');
      s += accolade(X(0), X(100), yb - 30, true) + t(X(50), yb - 44, 'départ : 100 %');
      s += accolade(X(g), X(100), yb - 4, true) + t((X(g) + X(100)) / 2, yb - 18, (env ? '≈ −' : '−') + e + ' %', '#C2255C', 14);
      s += accolade(X(0), X(g), yb + hb + 4, false) + t((X(0) + X(g)) / 2, yb + hb + 30, arrivee);
    }
    if (ecart < 12) s += t(W / 2, 146, '(petite part agrandie : pas à l’échelle)', '#868E96', 11);
    return s + '</svg>';
  }
  // CM -> taux : barre / formule / retour à la définition. env : taux arrondi au centième.
  function troisMethodes(c, nomCM, envForce) {
    var t = arr((c - 1) * 100), arrondi = !exact(t, 2), env = arrondi || !!envForce, tr = r(t, 2), h = t > 0, s = h ? '+' : '-',
        cl = fr(c), P = fr(arr(c * 100)), ta = fr(Math.abs(t)), ec = fr(arr(Math.abs(c - 1))),
        fin = arrondi ? '\\approx' + fr(Math.abs(tr)) + '\\,\\%' : '', nom = nomCM || '\\CM', long = cl.length > 9;
    // Nombres longs (1,157 625) : on va à la ligne avant « ≈ » pour rester dans le cadre.
    function fn(x) { return long && fin ? nb(m(x)) + '<br>' + nb(m(fin)) : nb(m(x + fin)); }
    var m1 = '<div><div class="mt">Avec la barre</div>' + barreCm(c, arrondi) + nb(m(cl + '=' + P + '\\,\\%')) + ' de la valeur de départ&nbsp;: ' +
      (h ? fn(P + '\\,\\%-100\\,\\%=' + ta + '\\,\\%') + ' en plus.' : fn('100\\,\\%-' + P + '\\,\\%=' + ta + '\\,\\%') + ' en moins.') + '</div>';
    var m2 = '<div><div class="mt">Avec la formule</div>' + nb(m('t=(' + nom + '-1)\\times100')) + '<br>' +
      (long ? nb(m('t=(' + cl + '-1)\\times100')) + '<br>' + nb(m('\\phantom{t}=' + fr(t) + (arrondi ? '\\approx' + fr(tr) : '')))
            : nb(m('t=(' + cl + '-1)\\times100=' + fr(t) + (arrondi ? '\\approx' + fr(tr) : '')))) + '<br>' +
      nb(m('t' + (h ? '>' : '<') + '0')) + '&nbsp;: ' + evo(tr, env) + '.</div>';
    var m3 = '<div><div class="mt">Retour à la définition</div>' + nb(m(cl + (h ? '>' : '<') + '1')) + '&nbsp;: c\'est une ' + (h ? 'hausse' : 'baisse') +
      ',<br>' + nb('on l\'écrit ' + m('1' + s + '\\dots')) + '&nbsp;:<br>' + (cl.length > 9 ? nb(m(cl + '=1' + s + ec)) + '<br>' + nb(m('\\phantom{' + cl + '}=1' + s + dfrac(ta, 100)))
                     : nb(m(cl + '=1' + s + ec + '=1' + s + dfrac(ta, 100)))) + '<br>donc une ' + evo(tr, env) + '.</div>';
    return '<div class="meth3">' + m1 + m2 + m3 + '</div>';
  }
  function bloc(t, f) { return '<div class="sy-l">' + fig(t, f) + '</div>'; }

  var GEN = {};

  /* ===== Ex 9 : évolutions successives ===== */
  var OBJ9 = ['d\'une console', 'd\'un vélo', 'd\'un manteau', 'd\'une trottinette', 'd\'un téléviseur', 'd\'un casque audio'];
  var CTX94 = [['La population d\'une ville', 'par an', 'ans'], ['Le nombre d\'abonnés d\'une salle de sport', 'par an', 'ans'],
               ['Le prix d\'un abonnement', 'par an', 'ans'], ['Le chiffre d\'affaires d\'une entreprise', 'par mois', 'mois']];
  function phrase(t) { return (t > 0 ? 'augmente' : 'baisse') + ' de ' + m(pc(Math.abs(t))); }
  GEN.e9 = function (fixe) {
    cacher = !fixe;
    var obj, t1, t2, v1, t, n, ctx;
    if (fixe) { obj = 'd\'une console'; t1 = 15; t2 = -20; v1 = 400; t = 5; n = 3; ctx = CTX94[0]; }
    else {
      var g0, v3;
      do {
        t1 = choix([-1, 1]) * mult(5, 5, 50); t2 = (t1 > 0 ? -1 : 1) * mult(5, 5, 40);
        g0 = arr(cm(t1) * cm(t2)); v1 = mult(20, 100, 1200); v3 = arr(v1 * g0);
      } while (g0 === 1 || !exact(v3, 2) || !exact(v1 * cm(t1), 2));
      obj = choix(OBJ9);
      do { t = choix([-1, 1, 1]) * choix([2, 3, 4, 5, 6, 8, 10, 12]); n = choix([2, 3, 4]); } while (exact((Math.pow(cm(t), n) - 1) * 100, 2));
      ctx = choix(CTX94);
    }
    var c1 = cm(t1), c2 = cm(t2), g = arr(c1 * c2), tg = arr((g - 1) * 100), v2 = arr(v1 * c1), v3b = arr(v1 * g);
    var c = cm(t), G = arr(Math.pow(c, n)), TG = (G - 1) * 100, nom = ['', '', 'deux', 'trois', 'quatre'][n];
    var bas = t1 < 0 ? 'baisse' : 'hausse', haut = t1 < 0 ? 'hausse' : 'baisse';
    var qs = ['Le prix ' + obj + ' ' + phrase(t1) + ', puis ' + phrase(t2) + '. Calculer le coefficient multiplicateur global et en déduire l\'évolution globale du prix.',
      'Au départ, son prix était de ' + m(fr(v1)) + '&nbsp;€. Quel est son prix après les deux évolutions' + Q,
      'Le résultat change-t-il si la ' + haut + ' a lieu avant la ' + bas + Q + ' Justifier.',
      ctx[0] + ' ' + (t > 0 ? 'augmente' : 'baisse') + ' de ' + m(pc(Math.abs(t))) + ' ' + ctx[1] + ' pendant ' + nom + ' ' + ctx[2] +
        '. Calculer le taux d\'évolution global, arrondi au centième de pourcent. Est-ce ' + m(pc(n * Math.abs(t))) + Q];
    if (fixe) qs[1] = 'La console coûtait ' + m(fr(v1)) + '&nbsp;€ au départ. Combien coûte-t-elle après les deux évolutions' + Q;
    var prod = []; for (var i = 0; i < n; i++) prod.push(fr(c));
    var rows = [
      ['1. Coefficient multiplicateur global', rp('n9a', m(fr(g)))],
      ['1. Évolution globale', rp('n9b', evo(tg))],
      ['2. Prix après les deux évolutions', rp('n9c', m(eur(v3b)) + '&nbsp;€')],
      ['3. Dans l\'autre ordre', rp('n9d', 'Non, même résultat')],
      ['4. Taux d\'évolution global', rp('n9e', evo(r(TG, 2), true) + ', pas ' + m(pc(n * Math.abs(t))))]];
    var xps = [
      xp('n9a', 'Question 1 · coefficient global', fig(cmCalc('\\CM_1', t1) + '<br>' + cmCalc('\\CM_2', t2) + '<br>' +
        nb(m(CMg + '=\\CM_1\\times\\CM_2=' + fr(c1) + '\\times' + fr(c2) + '=' + fr(g))), successives(['', '', ''], [txt(fr(c1)), txt(fr(c2))], txt(fr(g))))),
      xp('n9b', 'Question 1 · ' + m(CMg + '=' + fr(g)) + '&nbsp;: trois façons de trouver l\'évolution', troisMethodes(g, CMg)),
      xp('n9c', 'Question 2 · on cherche ' + m('v_3'), fig(nb(m('v_3=v_1\\times' + CMg + '=' + fr(v1) + '\\times' + fr(g) + '=' + eur(v3b))),
        successives([txt(fr(v1)), txt(eur(v2)), '?'], [txt(fr(c1)), txt(fr(c2))], txt(fr(g))))),
      xp('n9d', 'Question 3 · l\'ordre ne compte pas', fig(nb(m(CMg + '=' + fr(c2) + '\\times' + fr(c1) + '=' + fr(g))) + '<br>' +
        nb(m(fr(c2) + '\\times' + fr(c1) + '=' + fr(c1) + '\\times' + fr(c2))) + '&nbsp;: on obtient la même ' + evo(tg) + '.',
        successives(['', '', ''], [txt(fr(c2)), txt(fr(c1))], txt(fr(g))))),
      xp('n9e', 'Question 4 · ' + nom + ' évolutions identiques', fig(cmCalc('\\CM', t) + '<br>' +
        nb(m(CMg + '=' + prod.join('\\times') + '=' + fr(c) + '^' + n + '=' + fr(G))),
        successives(prod.map(function () { return ''; }).concat(['']), prod.map(txt), txt(fr(G)))) +
        troisMethodes(G, CMg))];
    return { en: '<ol>' + qs.map(function (q) { return '<li>' + q + '</li>'; }).join('') + '</ol>', co: table(['', 'Réponse'], rows), xps: xps.join('') };
  };

  /* ===== Ex 10 : évolution réciproque ===== */
  function rec(t) { var c = cm(t), rc = 1 / c, ex = exact(rc, 4); return { c: c, ex: ex, rca: ex ? arr(rc) : r(rc, 4) }; }
  function recCalc(t) {
    var R = rec(t);
    return cmCalc('\\CM', t) + '<br>' + nb(m(CMr + '=\\dfrac{1}{\\CM}=' + dfrac(1, fr(R.c)) + (R.ex ? '=' : '\\approx') + fr(R.rca)));
  }
  GEN.e10 = function (fixe) {
    cacher = !fixe;
    var t1, t2, t3, en1, en2, qui;
    if (fixe) {
      t1 = 25; t2 = -40; t3 = -10; qui = 'Tom';
      en1 = 'Le prix d\'un article augmente de ' + m(pc(25)) + '. Quelle évolution faut-il ensuite appliquer pour revenir au prix initial' + Q;
      en2 = 'Pendant les soldes, un manteau est vendu avec une remise de ' + m(pc(40)) + '. De quel pourcentage faudrait-il augmenter le prix soldé pour retrouver le prix initial' + Q + ' Arrondir au centième.';
    } else {
      t1 = choix([25, 60, 100, 150, 300, 400, -20, -50, -60, -75, -80]);
      do { t2 = choix([-1, -1, 1]) * choix([10, 15, 30, 35, 40, 45, 70]); } while (rec(t2).ex);
      t3 = choix([-1, 1]) * choix([5, 10, 20, 30, 40, 50]);
      qui = choix(['Léa', 'Yanis', 'Inès', 'Noah']);
      en1 = 'Le prix ' + choix(['d\'un article', 'd\'un billet de train', 'd\'un forfait', 'd\'une action en bourse']) + ' ' + phrase(t1) + '. Quelle évolution faut-il ensuite appliquer pour revenir au prix initial' + Q;
      en2 = (t2 < 0 ? 'Pendant les soldes, un ' + choix(['manteau', 'blouson', 'sac']) + ' est vendu avec une remise de ' + m(pc(-t2)) + '. De quel pourcentage faudrait-il augmenter le prix soldé pour retrouver le prix initial' + Q
                     : 'Le prix d\'un ' + choix(['abonnement', 'forfait', 'billet']) + ' augmente de ' + m(pc(t2)) + '. De quel pourcentage faudrait-il baisser le nouveau prix pour retrouver le prix initial' + Q) + ' Arrondir au centième.';
    }
    var en3 = qui + ' affirme&nbsp;: «&nbsp;après une ' + evo(t3) + ', il suffit d\'une ' + evo(-t3) + ' pour revenir au départ&nbsp;». A-t-' + (/^(Léa|Inès)$/.test(qui) ? 'elle' : 'il') + ' raison' + Q;
    var R1 = rec(t1), R2 = rec(t2), R3 = rec(t3), c3 = cm(t3), c3b = cm(-t3), p3 = arr(c3 * c3b);
    function tauxRec(R) { var tt = arr((R.rca - 1) * 100); return { t: r(tt, 2), env: !R.ex || !exact(tt, 2) }; }
    var T1 = tauxRec(R1), T2 = tauxRec(R2), T3 = tauxRec(R3);
    var rows = [['1. Évolution pour revenir au prix initial', rp('n10a', evo(T1.t, T1.env))],
                ['2. Évolution pour retrouver le prix initial', rp('n10b', evo(T2.t, T2.env))],
                ['3. ' + qui + ' a-t-' + (/^(Léa|Inès)$/.test(qui) ? 'elle' : 'il') + ' raison&nbsp;?', rp('n10c', 'Non&nbsp;: ' + evo(T3.t, T3.env))]];
    function detail(key, titre, t, R, avant) {
      return xp(key, titre, bloc((avant || '') + recCalc(t), reciproque(txt(fr(R.c)), txt(fr(R.rca)))) + troisMethodes(R.rca, CMr, !R.ex));
    }
    var xps = [
      detail('n10a', 'Question 1 · évolution réciproque', t1, R1),
      detail('n10b', 'Question 2 · évolution réciproque', t2, R2),
      detail('n10c', 'Question 3 · ' + evo(t3) + ' puis ' + evo(-t3), t3, R3,
        nb(m(fr(c3) + '\\times' + fr(c3b) + '=' + fr(p3) + '\\neq1')) + '&nbsp;: on ne revient pas au départ.<br>')];
    return { en: '<ol><li>' + en1 + '</li><li>' + en2 + '</li><li>' + en3 + '</li></ol>', co: table(['', 'Réponse'], rows), xps: xps.join('') };
  };

  window.SYNTH_GEN = GEN;
  Array.prototype.forEach.call(document.querySelectorAll('.sy-ex[data-syinit]'), function (ex) {
    var res = GEN[ex.getAttribute('data-sygen')](true);
    ex.querySelector('.sy-en').innerHTML = res.en;
    ex.querySelector('.sy-co').innerHTML = res.co;
    ex.querySelector('.sy-xps').innerHTML = res.xps;
  });
})();
