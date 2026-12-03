/* Générateurs des « Autre énoncé » du diaporama Feuille 7 (ex 5, 7, 8) — inséré dans la page par
   sequence4-correction-feuille7-ex5-7-8-diaporama.py. Chaque générateur renvoie [énoncé, réponse] (HTML + MathJax).
   Taux « ronds » (multiples de 5 le plus souvent) ; un seul taux à arrondir au centième (ex 5, dernière ligne). */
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
  function eur(x) { return entier(x) ? fr(x) : fr(Math.round(x * 100) / 100).replace(/\{,\}(\d)$/, function (_, d) { return '{,}' + d + '0'; }); }   // 37,8 -> 37,80
  function centimes(x) { return fr(Math.floor(x)) + '{,}' + String(Math.round(x * 100) % 100 + 100).slice(1); }   // 1 -> 1,00
  function sg(v, x) { return (v > 0 ? '+' : '') + x; }                  // signe + explicite si v > 0 ; x : écriture LaTeX
  function m(t) { return '\\(' + t + '\\)'; }
  function pc(x) { return fr(x) + '\\,\\%'; }
  function dfrac(n, d) { return '\\dfrac{' + n + '}{' + d + '}'; }
  function melange(t) { for (var i = t.length - 1; i > 0; i--) { var j = ent(0, i), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }
  var CM = '\\textsf{CM}';
  var Q = '&nbsp;?', DP = '&nbsp;: ', PV = '&nbsp;; ';

  var GEN = {};

  /* ===== Ex 5 : variation absolue et taux d'évolution (tableau de 4 lignes) ===== */
  function ligneEffectif(labels, signe) {
    var v1, t, v2;
    do {
      v1 = mult(signe ? 20 : 500, signe ? 200 : 2000, signe ? 1500 : 20000);
      t = signe ? -choix([5, 10, 15, 20, 25]) : choix([-1, 1]) * mult(5, 5, 40);
      v2 = arr(v1 * (1 + t / 100));
    } while (!entier(v2));
    return { lab: choix(labels), v1: v1, v2: v2, eu: false };
  }
  GEN.e5 = function () {
    var L = [];
    L.push(ligneEffectif(['Abonnés d\'une chaîne', 'Visiteurs d\'un site (par mois)', 'Spectateurs d\'un festival', 'Abonnés d\'un compte'], false));
    var v1, t, v2;
    do { v1 = choix([0.8, 1.2, 1.5, 1.6, 2, 2.4, 2.5, 3.2]); t = choix([5, 10, 12.5, 15, 20, 25, 30]); v2 = arr(v1 * (1 + t / 100)); }
    while (!entier(arr(v2 * 100)));
    L.push({ lab: choix(['Ticket de bus (€)', 'Baguette de pain (€)', 'Café au distributeur (€)', 'Timbre (€)']), v1: v1, v2: v2, eu: true });
    L.push(ligneEffectif(['Habitants d\'un village', 'Élèves d\'un collège', 'Licenciés d\'un club', 'Lecteurs d\'un magazine'], true));
    var d, tt;
    do { v1 = ent(7, 16); d = choix([-3, -2, -1, 1, 2, 3]); tt = d / v1 * 100; } while (entier(arr(tt * 100)) || v1 + d > 20);
    L.push({ lab: choix(['Note d\'Inès (sur 20)', 'Note de Hugo (sur 20)', 'Note de Lina (sur 20)']), v1: v1, v2: v1 + d, eu: false });

    function tab(plein) {
      var h = '<div class="tw"><table class="t"><tr><td class="hd"></td><td class="hd">\\(v_1\\)</td><td class="hd">\\(v_2\\)</td><td class="hd">Variation absolue</td><td class="hd">Taux d\'évolution</td></tr>';
      L.forEach(function (l) {
        var va = arr(l.v2 - l.v1), tx = arr(va / l.v1 * 100), ex = entier(arr(tx * 100)), f = l.eu ? centimes : fr;
        h += '<tr><td style="text-align:left">' + l.lab + '</td><td>' + m(f(l.v1)) + '</td><td>' + m(f(l.v2)) + '</td>';
        if (plein) {
          h += '<td>' + m(sg(va, f(va))) + (l.eu ? '&nbsp;€' : '') + '</td><td>' + m(dfrac(f(l.v2) + '-' + f(l.v1), f(l.v1)) + (ex ? '=' + sg(tx, pc(tx)) : '\\approx' + sg(tx, pc(Math.round(tx * 100) / 100)))) + '</td>';
        } else h += '<td></td><td></td>';
        h += '</tr>';
      });
      return h + '</table></div>';
    }
    return ['Compléter le tableau. Arrondir les taux au centième si besoin.' + tab(false), tab(true)];
  };

  /* ===== Ex 7 a : évolution -> coefficient multiplicateur ===== */
  GEN.e7a = function () {
    var ev = melange([
      ['hausse', mult(1, 2, 30)],
      ['baisse', mult(1, 2, 60)],
      ['hausse', mult(10, 110, 300)],
      ['baisse', mult(1, 1, 9) + 0.5]
    ]);
    var en = '<div class="tw"><table class="t"><tr><td class="hd">Évolution</td><td class="hd">Coefficient multiplicateur</td></tr>', rep = [];
    ev.forEach(function (e) {
      var c = arr(1 + (e[0] === 'hausse' ? 1 : -1) * e[1] / 100);
      en += '<tr><td>' + e[0] + ' de ' + m(pc(e[1])) + '</td><td></td></tr>';
      rep.push(e[0] + ' de ' + m(pc(e[1])) + DP + m(CM + '=1' + (e[0] === 'hausse' ? '+' : '-') + dfrac(fr(e[1]), 100) + '=' + fr(c)));
    });
    return ['Compléter le tableau.' + en + '</table></div>', rep.join('<br>')];
  };

  /* ===== Ex 7 b : coefficient multiplicateur -> évolution ===== */
  GEN.e7b = function () {
    var cs = melange([
      arr(1 + mult(1, 2, 95) / 100),
      arr(1 - mult(1, 2, 90) / 100),
      choix([2, 3, 4, 1.5, 2.5]),
      arr(1 + choix([-1, 1]) * (mult(1, 1, 9) + 0.5) / 100)
    ]);
    var en = '<div class="tw"><table class="t"><tr><td class="hd">Évolution</td><td class="hd">Coefficient multiplicateur</td></tr>', rep = [];
    cs.forEach(function (c) {
      var t = arr((c - 1) * 100);
      en += '<tr><td></td><td>' + m(fr(c)) + '</td></tr>';
      rep.push(m(CM + '=' + fr(c)) + DP + m('(' + fr(c) + '-1)\\times100=' + fr(t)) + DP + (t > 0 ? 'hausse' : 'baisse') + ' de ' + m(pc(Math.abs(t))) + '.');
    });
    return ['Compléter le tableau.' + en + '</table></div>', rep.join('<br>')];
  };

  /* ===== Ex 8 : coefficient multiplicateur en situation ===== */
  var OBJ = [
    ['Un vélo électrique', 'son', 'Son', 'Le vélo', 800, 2400, 10],
    ['Une trottinette', 'son', 'Son', 'La trottinette', 200, 600, 10],
    ['Un ordinateur portable', 'son', 'Son', 'L\'ordinateur', 400, 1500, 10],
    ['Une console de jeux', 'son', 'Son', 'La console', 200, 600, 10],
    ['Un casque audio', 'son', 'Son', 'Le casque', 40, 300, 5]
  ];
  function cm(sens, t) { return arr(1 + (sens === 'hausse' ? 1 : -1) * t / 100); }
  function cmCalc(sens, t) { return m(CM + '=1' + (sens === 'hausse' ? '+' : '-') + dfrac(fr(t), 100) + '=' + fr(cm(sens, t))); }

  GEN.e8q1 = function () {
    var o = choix(OBJ), v1, sens, t, c, v2;
    do { v1 = mult(o[6], o[4], o[5]); sens = choix(['hausse', 'baisse']); t = mult(1, 2, 40); c = cm(sens, t); v2 = arr(v1 * c); }
    while (!entier(arr(v2 * 100)));
    var verbe = sens === 'hausse' ? 'augmente' : 'baisse';
    return [o[0] + ' coûte ' + m(eur(v1)) + '&nbsp;€. ' + o[2] + ' prix ' + verbe + ' de ' + m(pc(t)) + '. Calculer ' + o[1] + ' nouveau prix.',
      cmCalc(sens, t) + PV + m('v_2=v_1\\times' + CM + '=' + eur(v1) + '\\times' + fr(c) + '=' + eur(v2)) + '.<br>' + o[3] + ' coûte ' + m(eur(v2)) + '&nbsp;€.'];
  };

  var ABO = [
    ['un abonnement', 'L\'abonnement coûtait'],
    ['un forfait téléphonique', 'Le forfait coûtait'],
    ['une place de concert', 'La place coûtait']
  ];
  GEN.e8q2 = function () {
    var a = choix(ABO), v1, sens, t, c, v2, faux;
    do {
      v1 = mult(1, 12, 90);
      sens = choix(['hausse', 'hausse', 'baisse']); t = choix([2, 4, 5, 8, 10, 12, 15, 20, 25]);
      c = cm(sens, t); v2 = arr(v1 * c);
    } while (!entier(arr(v2 * 100)));
    faux = arr(v2 * cm(sens === 'hausse' ? 'baisse' : 'hausse', t));
    return ['Après une ' + sens + ' de ' + m(pc(t)) + ', ' + a[0] + ' coûte ' + m(eur(v2)) + '&nbsp;€. Quel était son prix avant la ' + sens + Q,
      cmCalc(sens, t) + PV + m('v_1=\\dfrac{v_2}{' + CM + '}=' + dfrac(eur(v2), fr(c)) + '=' + eur(v1)) + '.<br>' + a[1] + ' ' + m(eur(v1)) + '&nbsp;€ '
        + '(et non ' + m(eur(v2) + '\\times' + fr(cm(sens === 'hausse' ? 'baisse' : 'hausse', t)) + (entier(arr(faux * 100)) ? '=' : '\\approx') + eur(Math.round(faux * 100) / 100)) + ').'];
  };

  var EVO = [   // [début de phrase, unité, sujet de la conclusion, min, max, pas]
    ['Un loyer passe de', '€', 'le loyer', 400, 900, 10],
    ['Le prix d\'un abonnement passe de', '€', 'le prix de l\'abonnement', 20, 80, 5],
    ['Le nombre d\'adhérents d\'un club passe de', '', 'le nombre d\'adhérents', 100, 900, 50],
    ['La population d\'une commune passe de', 'habitants', 'la population', 1000, 9000, 500]
  ];
  GEN.e8q3 = function () {
    var e = choix(EVO), eu = e[1] === '€', v1, t, c, v2;
    do { v1 = mult(e[5], e[3], e[4]); t = choix([-1, 1]) * mult(1, 1, 30); c = arr(1 + t / 100); v2 = arr(v1 * c); }
    while (!entier(arr(v2 * (eu ? 100 : 1))));
    var f = eu ? eur : fr, u = e[1] ? '&nbsp;' + e[1] : '';
    return [e[0] + ' ' + m(f(v1)) + (eu ? u : '') + ' à ' + m(f(v2)) + u + '. Calculer le coefficient multiplicateur, puis en déduire le taux d\'évolution.',
      m(CM + '=\\dfrac{v_2}{v_1}=' + dfrac(f(v2), f(v1)) + '=' + fr(c)) + PV + m('t=(' + fr(c) + '-1)\\times100=' + fr(t)) + '.<br>' +
      e[2].charAt(0).toUpperCase() + e[2].slice(1) + ' a ' + (t > 0 ? 'augmenté' : 'baissé') + ' de ' + m(pc(Math.abs(t))) + '.'];
  };

  /* Branchement dans la page */
  // Pas de coupure de ligne entre un nombre et son unité (« 80 € », « 18 ans »).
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
  window.GEN_F7 = GEN;   // pour les tests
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
