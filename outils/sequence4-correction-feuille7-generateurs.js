/* Générateurs des « Autre énoncé » du diaporama Feuille 7 (ex 1, 2, 4) — inséré dans la page par
   sequence4-correction-feuille7-diaporama.py. Chaque générateur renvoie [énoncé, réponse] (HTML + MathJax).
   Pourcentages multiples de 5, nombres « ronds » pour un calcul de tête ou à la calculatrice. */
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
  function pc(x) { return x === '@' ? '@\\,\\%' : fr(x) + '\\,\\%'; }   // x en pourcentage ; '@' : remplacé plus tard
  function dec(pct) { return fr(pct / 100); }              // 35 -> 0,35
  function pgcd(a, b) { while (b) { var t = b; b = a % b; a = t; } return a; }
  function dfrac(n, d) { return '\\dfrac{' + n + '}{' + d + '}'; }
  var Q = '&nbsp;?', DP = '&nbsp;: ', PV = '&nbsp;; ';

  // Fractions irréductibles à écriture décimale « simple »
  function pool(dens) {
    var t = [];
    dens.forEach(function (d) { for (var n = 1; n < d; n++) if (pgcd(n, d) === 1) t.push([n, d]); });
    return t;
  }
  function tableau(cols, vide) {   // cols = [[n, d, type]] ; type : case donnée (f, d, p)
    var lignes = [['Fraction', 'f'], ['Décimal', 'd'], ['Pourcentage', 'p']];
    var h = '<div class="tw"><table class="t">';
    lignes.forEach(function (l) {
      h += '<tr><td class="hd">' + l[0] + '</td>';
      cols.forEach(function (c) {
        var v = c[0] / c[1];
        var txt = l[1] === 'f' ? dfrac(c[0], c[1]) : l[1] === 'd' ? fr(v) : pc(v * 100);
        h += '<td>' + (vide && c[2] !== l[1] ? '' : m(txt)) + '</td>';
      });
      h += '</tr>';
    });
    return h + '</table></div>';
  }

  var GEN = {};

  /* Ex 1 Q1 : tableau fraction / décimal / pourcentage */
  GEN.e1q1 = function () {
    var cols, vals;
    do {
      cols = [
        choix(pool([4, 5, 20, 25, 50])).concat('f'),
        choix(pool([4, 5, 10, 20, 25])).concat('d'),
        choix(pool([8, 40])).concat('p'),                // pourcentage non entier (12,5 % ; 17,5 %…)
        choix(pool([8, 20, 25, 50])).concat('f'),
        choix(pool([10, 20, 25, 50])).concat('p')
      ];
      vals = cols.map(function (c) { return arr(c[0] / c[1]); });
    } while (vals.some(function (v, i) { return vals.indexOf(v) !== i; }));
    return ['Compléter le tableau (fractions irréductibles).' + tableau(cols, true), tableau(cols, false)];
  };

  /* Ex 1 Q2 : proportion p = n / N */
  var CTX12 = [
    function (N, n) { return ['Un club de sport compte ' + m(fr(N)) + ' adhérents, dont ' + m(fr(n)) + ' ont moins de ' + m('12') + '&nbsp;ans. Calculer la proportion d\'adhérents de moins de ' + m('12') + '&nbsp;ans.', 'des adhérents ont moins de ' + m('12') + '&nbsp;ans.']; },
    function (N, n) { return ['Une commune compte ' + m(fr(N)) + ' habitants, dont ' + m(fr(n)) + ' ont plus de ' + m('65') + '&nbsp;ans. Calculer la proportion d\'habitants de plus de ' + m('65') + '&nbsp;ans.', 'des habitants ont plus de ' + m('65') + '&nbsp;ans.']; },
    function (N, n) { return ['Un cinéma a vendu ' + m(fr(N)) + ' places cette semaine, dont ' + m(fr(n)) + ' à tarif réduit. Calculer la proportion de places vendues à tarif réduit.', 'des places ont été vendues à tarif réduit.']; },
    function (N, n) { return ['Une entreprise compte ' + m(fr(N)) + ' salariés, dont ' + m(fr(n)) + ' travaillent à temps partiel. Calculer la proportion de salariés à temps partiel.', 'des salariés travaillent à temps partiel.']; },
    function (N, n) { return ['Un festival a accueilli ' + m(fr(N)) + ' spectateurs, dont ' + m(fr(n)) + ' venus en train. Calculer la proportion de spectateurs venus en train.', 'des spectateurs sont venus en train.']; }
  ];
  GEN.e1q2 = function () {
    var f = choix(pool([4, 5, 8, 10, 20, 25, 40])), N;
    var step = f[1] * 50 / pgcd(f[1], 50);           // N multiple de 50 et de d : effectifs « ronds »
    if (step < 100 && f[1] % 4 === 0) step = 100;
    N = mult(step, 200, 2400);
    var n = N * f[0] / f[1], t = choix(CTX12)(N, n), p = f[0] / f[1];
    return [t[0] + ' L\'écrire sous forme de fraction irréductible, de nombre décimal et de pourcentage.',
      m('p=\\dfrac{n}{N}=' + dfrac(fr(n), fr(N)) + '=' + dfrac(f[0], f[1]) + '=' + fr(p) + '=' + pc(p * 100)) + DP + m(pc(p * 100)) + ' ' + t[1]];
  };

  /* Ex 2 Q1 : partie n = p × N */
  var CTX21 = [
    function () { var N = mult(20, 20, 200); return [N, 'Le forfait mobile de Sam comprend ' + m(fr(N)) + '&nbsp;Go. Sam en a déjà utilisé ' + m(pc('@')) + '. Combien de Go Sam a-t-il utilisés' + Q, 'Go ont été utilisés.']; },
    function () { var N = mult(20, 200, 1000); return [N, 'Le disque dur de Tom a une capacité de ' + m(fr(N)) + '&nbsp;Go. ' + m(pc('@')) + ' de cet espace est occupé. Combien de Go sont occupés' + Q, 'Go sont occupés.']; },
    function () { var N = mult(20, 400, 2000); return [N, 'Inès a un budget vacances de ' + m(fr(N)) + '&nbsp;€. Elle consacre ' + m(pc('@')) + ' de ce budget au logement. Quelle somme consacre-t-elle au logement' + Q, '€ sont consacrés au logement.']; },
    function () { var N = mult(20, 120, 600); return [N, 'Un roman compte ' + m(fr(N)) + ' pages. Jade en a lu ' + m(pc('@')) + '. Combien de pages Jade a-t-elle lues' + Q, 'pages ont été lues.']; },
    function () { var N = choix([40, 60, 80]); return [N, 'Le réservoir d\'une voiture a une capacité de ' + m(fr(N)) + '&nbsp;L. Il est rempli à ' + m(pc('@')) + '. Combien de litres contient-il' + Q, 'litres sont dans le réservoir.']; }
  ];
  GEN.e2q1 = function () {
    var c = choix(CTX21)(), N = c[0], p = mult(5, 5, 95), n = arr(p * N / 100);
    return [c[1].split('@').join(p),
      m('n=p\\times N=' + dec(p) + '\\times' + fr(N) + '=' + fr(n)) + DP + m(fr(n)) + ' ' + c[2]];
  };

  /* Ex 2 Q2 : tout N = n / p */
  var CTX22 = [
    [100, 1000, 20000, function (p, n) { return 'Dans une commune, ' + m(pc(p)) + ' des habitants ont moins de ' + m('15') + '&nbsp;ans, soit ' + m(fr(n)) + ' personnes. Combien d\'habitants compte cette commune' + Q; }, 'La commune compte', 'habitants.'],
    [20, 100, 600, function (p, n) { return 'Dans un club de tennis, ' + m(pc(p)) + ' des adhérents sont des enfants, soit ' + m(fr(n)) + ' enfants. Combien d\'adhérents compte ce club' + Q; }, 'Le club compte', 'adhérents.'],
    [20, 600, 2000, function (p, n) { return 'Dans un lycée, ' + m(pc(p)) + ' des élèves sont externes, soit ' + m(fr(n)) + ' élèves. Combien d\'élèves compte ce lycée' + Q; }, 'Le lycée compte', 'élèves.'],
    [20, 100, 800, function (p, n) { return 'Pendant les soldes, un magasin a vendu ' + m(fr(n)) + ' jeans, soit ' + m(pc(p)) + ' de son stock. Combien de jeans y avait-il en stock' + Q; }, 'Il y avait', 'jeans en stock.']
  ];
  GEN.e2q2 = function () {
    var c = choix(CTX22), N = mult(c[0], c[1], c[2]), p = mult(5, 5, 95), n = arr(p * N / 100);
    return [c[3](p, n),
      m('N=\\dfrac{n}{p}=' + dfrac(fr(n), dec(p)) + '=' + fr(N)) + PV + 'vérification' + DP + m(fr(n) + '\\lt ' + fr(N)) + '.<br>' + c[4] + ' ' + m(fr(N)) + ' ' + c[5]];
  };

  /* Ex 2 Q3 : p % d'un nombre vaut n */
  GEN.e2q3 = function () {
    var p = mult(5, 5, 95), N = mult(20, 40, 980), n = arr(p * N / 100);
    return [m(pc(p)) + ' d\'un nombre est égal à ' + m(fr(n)) + '. Quel est ce nombre' + Q,
      m('N=\\dfrac{n}{p}=' + dfrac(fr(n), dec(p)) + '=' + fr(N)) + PV + 'vérification' + DP + m(dec(p) + '\\times' + fr(N) + '=' + fr(n)) + '.'];
  };

  /* Ex 4 : proportion de proportion (Q1 p = p1 × p2, Q2 n = p × N, Q3 deux sous-groupes) */
  var CTX4 = [
    { intro: function (N, a, b) { return 'Une entreprise compte ' + m(fr(N)) + ' salariés. ' + m(pc(a)) + ' des salariés travaillent à l\'atelier et, parmi eux, ' + m(pc(b)) + ' travaillent de nuit.'; },
      q1: 'Quelle proportion des salariés de l\'entreprise travaillent à l\'atelier de nuit' + Q + ' Donner le résultat en pourcentage.', c1: 'des salariés travaillent à l\'atelier de nuit.',
      q2: 'Combien de salariés travaillent à l\'atelier de nuit' + Q, c2: 'salariés travaillent à l\'atelier de nuit.',
      q3: function (c) { return 'Parmi les autres salariés (ceux qui travaillent dans les bureaux), ' + m(pc(c)) + ' travaillent de nuit. Quelle proportion des salariés de l\'entreprise travaillent de nuit' + Q; },
      A: 'Atelier', Nmax: 4000, B: 'Bureaux', c3: 'des salariés travaillent de nuit' },
    { intro: function (N, a, b) { return 'Un club sportif compte ' + m(fr(N)) + ' licenciés. ' + m(pc(a)) + ' des licenciés sont des adultes et, parmi eux, ' + m(pc(b)) + ' font de la compétition.'; },
      q1: 'Quelle proportion des licenciés du club sont des adultes qui font de la compétition' + Q + ' Donner le résultat en pourcentage.', c1: 'des licenciés sont des adultes qui font de la compétition.',
      q2: 'Combien d\'adultes font de la compétition' + Q, c2: 'adultes font de la compétition.',
      q3: function (c) { return 'Parmi les autres licenciés (les jeunes), ' + m(pc(c)) + ' font de la compétition. Quelle proportion des licenciés du club font de la compétition' + Q; },
      A: 'Adultes', Nmax: 2000, B: 'Jeunes', c3: 'des licenciés font de la compétition' },
    { intro: function (N, a, b) { return 'Un collège compte ' + m(fr(N)) + ' élèves. ' + m(pc(a)) + ' des élèves sont demi-pensionnaires et, parmi eux, ' + m(pc(b)) + ' prennent le bus scolaire.'; },
      q1: 'Quelle proportion des élèves du collège sont des demi-pensionnaires qui prennent le bus' + Q + ' Donner le résultat en pourcentage.', c1: 'des élèves sont des demi-pensionnaires qui prennent le bus.',
      q2: 'Combien de demi-pensionnaires prennent le bus' + Q, c2: 'demi-pensionnaires prennent le bus.',
      q3: function (c) { return 'Parmi les autres élèves (les externes), ' + m(pc(c)) + ' prennent le bus. Quelle proportion des élèves du collège prennent le bus' + Q; },
      A: 'Demi-pensionnaires', Nmax: 1200, B: 'Externes', c3: 'des élèves prennent le bus' },
    { intro: function (N, a, b) { return 'Une médiathèque compte ' + m(fr(N)) + ' abonnés. ' + m(pc(a)) + ' des abonnés ont moins de ' + m('18') + '&nbsp;ans et, parmi eux, ' + m(pc(b)) + ' empruntent des mangas.'; },
      q1: 'Quelle proportion des abonnés ont moins de ' + m('18') + '&nbsp;ans et empruntent des mangas' + Q + ' Donner le résultat en pourcentage.', c1: 'des abonnés ont moins de ' + m('18') + '&nbsp;ans et empruntent des mangas.',
      q2: 'Combien d\'abonnés de moins de ' + m('18') + '&nbsp;ans empruntent des mangas' + Q, c2: 'abonnés de moins de ' + m('18') + '&nbsp;ans empruntent des mangas.',
      q3: function (c) { return 'Parmi les abonnés de ' + m('18') + '&nbsp;ans et plus, ' + m(pc(c)) + ' empruntent des mangas. Quelle proportion des abonnés empruntent des mangas' + Q; },
      A: 'Moins de 18 ans', Nmax: 4000, B: '18 ans et plus', c3: 'des abonnés empruntent des mangas' }
  ];
  function tirage4() {
    var c = choix(CTX4), N = mult(400, 400, c.Nmax), a = mult(5, 20, 80), b = mult(5, 10, 90), d;
    do { d = mult(5, 5, 90); } while (d === b);
    return { c: c, N: N, a: a, b: b, d: d, r: arr(a * b / 100) };   // r : p1 × p2 en %
  }
  GEN.e4q1 = function () {
    var t = tirage4();
    return [t.c.intro(t.N, t.a, t.b) + '<br>' + t.c.q1,
      m('p=p_1\\times p_2=' + dec(t.a) + '\\times' + dec(t.b) + '=' + dec(t.r)) + DP + m(pc(t.r)) + ' ' + t.c.c1];
  };
  GEN.e4q2 = function () {
    var t = tirage4(), n = arr(t.r * t.N / 100);
    return [t.c.intro(t.N, t.a, t.b) + '<br>' + t.c.q2,
      m('p=' + dec(t.a) + '\\times' + dec(t.b) + '=' + dec(t.r)) + PV + m('n=p\\times N=' + dec(t.r) + '\\times' + fr(t.N) + '=' + fr(n)) + DP + m(fr(n)) + ' ' + t.c.c2];
  };
  GEN.e4q3 = function () {
    var t = tirage4(), autres = 100 - t.a, r2 = arr(autres * t.d / 100), tot = arr(t.r + r2);
    return [t.c.intro(t.N, t.a, t.b) + '<br>' + t.c.q3(t.d),
      t.c.A + DP + m(dec(t.a) + '\\times' + dec(t.b) + '=' + dec(t.r)) + ', soit ' + m(pc(t.r)) + '.<br>' +
      t.c.B + DP + m('100\\,\\%-' + pc(t.a) + '=' + pc(autres)) + PV + m(dec(autres) + '\\times' + dec(t.d) + '=' + dec(r2)) + ', soit ' + m(pc(r2)) + '.<br>' +
      m(pc(t.r) + '+' + pc(r2) + '=' + pc(tot)) + ' ' + t.c.c3 + ' (et non ' + m(pc(t.b) + '+' + pc(t.d) + '=' + pc(t.b + t.d)) + ').'];
  };

  /* Branchement dans la page */
  // Pas de coupure de ligne entre un nombre et son unité (« 18 ans », « 80 Go »).
  function insecable(h) { return h.replace(/(\\\((?:(?!\\\)).)*\\\)&nbsp;[^\s<&.,;:?]+)/g, '<span style="white-space:nowrap">$1</span>'); }
  function remplir(blk) {
    var r = GEN[blk.getAttribute('data-gen')]().map(insecable), rep = blk.nextElementSibling;
    blk.querySelector('.gen-enonce').innerHTML = r[0];
    rep.querySelector('.gen-rep').innerHTML = r[1];
    return [blk, rep];
  }
  function nouveau(blk) {
    var els = remplir(blk);
    if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise(els);
    if (window.diapoCacherReponse) window.diapoCacherReponse(blk);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.blk.autre[data-gen]'), function (blk) {
    remplir(blk);
    blk.querySelector('button.de').addEventListener('click', function (e) { e.stopPropagation(); nouveau(blk); this.blur(); });
  });
  // Touche N : nouvel énoncé sur la diapo affichée.
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'n' && e.key !== 'N') return;
    var sl = document.querySelector('.slide:not([hidden])'), blk = sl && sl.querySelector('.blk.autre[data-gen]');
    if (blk) { e.preventDefault(); nouveau(blk); }
  });
})();
