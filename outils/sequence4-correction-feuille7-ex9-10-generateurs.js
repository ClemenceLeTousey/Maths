/* Générateurs des « Autre énoncé » du diaporama Feuille 7 (ex 9, 10) — inséré dans la page par
   sequence4-correction-feuille7-ex9-10-diaporama.py. Chaque générateur renvoie [énoncé, réponse] (HTML + MathJax).
   Notations du cours : CM_1, CM_2, CM_g, CM_rec ; t = (CM − 1) × 100. */
(function () {
  'use strict';
  function ent(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function choix(t) { return t[Math.floor(Math.random() * t.length)]; }
  function mult(step, a, b) { return step * ent(Math.ceil(a / step), Math.floor(b / step)); }
  function arr(x) { return Math.round(x * 1e9) / 1e9; }
  function entier(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  // Écriture française ; partie décimale groupée par 3 (1,157 625).
  function fr(x) {
    x = arr(x);
    var neg = x < 0, s = String(Math.abs(x)), p = s.split('.');
    var e = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
    var d = p[1] ? p[1].replace(/(\d{3})(?=\d)/g, '$1\\,') : '';
    return (neg ? '-' : '') + e + (d ? '{,}' + d : '');
  }
  function eur(x) { return entier(x) ? fr(x) : fr(Math.round(x * 100) / 100).replace(/\{,\}(\d)$/, function (_, d) { return '{,}' + d + '0'; }); }
  function r(x, n) { var k = Math.pow(10, n); return Math.round(x * k) / k; }
  function exact(x, n) { return entier(arr(x * Math.pow(10, n))); }
  function m(t) { return '\\(' + t + '\\)'; }
  function pc(x) { return fr(x) + '\\,\\%'; }
  function dfrac(n, d) { return '\\dfrac{' + n + '}{' + d + '}'; }
  function cm(t) { return arr(1 + t / 100); }                       // t signé
  function evo(t) { return (t > 0 ? 'hausse' : 'baisse') + ' de ' + m(pc(Math.abs(t))); }
  function cmCalc(nom, t) { return m(nom + '=1' + (t > 0 ? '+' : '-') + dfrac(fr(Math.abs(t)), 100) + '=' + fr(cm(t))); }
  var CM = '\\textsf{CM}', CMg = CM + '_g', CMr = CM + '_{\\text{rec}}';
  var Q = '&nbsp;?', DP = '&nbsp;: ', PV = '&nbsp;; ';

  var GEN = {};

  /* ===== Ex 9 : évolutions successives ===== */
  function deuxEvos() {
    var t1 = choix([-1, 1]) * mult(5, 5, 50), t2;
    do { t2 = choix([-1, 1, -1]) * mult(5, 5, 40); } while (t2 === -t1 || (t1 > 0) === (t2 > 0) && Math.random() < .6);
    var g = arr(cm(t1) * cm(t2));
    return { t1: t1, t2: t2, g: g, tg: arr((g - 1) * 100) };
  }
  function phrase(t) { return (t > 0 ? 'augmente' : 'baisse') + ' de ' + m(pc(Math.abs(t))); }
  function phrase2(t1, t2) { return (t1 > 0) === (t2 > 0) ? (t2 > 0 ? 'augmente encore' : 'baisse encore') + ' de ' + m(pc(Math.abs(t2))) : phrase(t2); }
  function calculG(e) {
    return cmCalc(CM + '_1', e.t1) + ' et ' + cmCalc(CM + '_2', e.t2) + '.<br>' +
      m(CMg + '=' + CM + '_1\\times' + CM + '_2=' + fr(cm(e.t1)) + '\\times' + fr(cm(e.t2)) + '=' + fr(e.g)) + PV +
      m('t=(' + fr(e.g) + '-1)\\times100=' + fr(e.tg));
  }
  var OBJ9 = ['d\'un vélo', 'd\'une console', 'd\'un manteau', 'd\'une trottinette', 'd\'un téléviseur', 'd\'un casque audio'];

  GEN.e9q1 = function () {
    var e = deuxEvos(), somme = e.t1 + e.t2;
    return ['Le prix ' + choix(OBJ9) + ' ' + phrase(e.t1) + ', puis ' + phrase2(e.t1, e.t2) + '. Calculer le coefficient multiplicateur global et en déduire l\'évolution globale du prix.',
      calculG(e) + '.<br>' + (e.tg === 0 ? 'Le prix revient à sa valeur de départ.' : 'Le prix connaît une ' + evo(e.tg).replace(' de ', ' globale de ')) +
        (e.tg !== 0 ? ' (et non une ' + (somme === 0 ? 'évolution nulle' : evo(somme)) + ').' : '')];
  };

  GEN.e9q2 = function () {
    var e, v1, v3;
    do { e = deuxEvos(); v1 = mult(20, 100, 1200); v3 = arr(v1 * e.g); } while (!exact(v3, 2) || e.tg === 0);
    return ['Le prix ' + choix(OBJ9) + ', de ' + m(fr(v1)) + '&nbsp;€, ' + phrase(e.t1) + ', puis ' + phrase2(e.t1, e.t2) + '. Quel est son prix après ces deux évolutions' + Q,
      cmCalc(CM + '_1', e.t1) + ' et ' + cmCalc(CM + '_2', e.t2) + PV + m(CMg + '=' + fr(cm(e.t1)) + '\\times' + fr(cm(e.t2)) + '=' + fr(e.g)) + '.<br>' +
      m(fr(v1) + '\\times' + fr(e.g) + '=' + eur(v3)) + DP + 'le nouveau prix est de ' + m(eur(v3)) + '&nbsp;€.'];
  };

  GEN.e9q3 = function () {
    var e;
    do { e = deuxEvos(); } while ((e.t1 > 0) === (e.t2 > 0) || e.tg === 0);
    var a = e.t1 < 0 ? e.t1 : e.t2, b = e.t1 < 0 ? e.t2 : e.t1, g = e.g;
    return ['Deux magasins vendent le même article au même prix. Dans le premier, le prix baisse de ' + m(pc(-a)) + ', puis augmente de ' + m(pc(b)) +
        '. Dans le second, il augmente d\'abord de ' + m(pc(b)) + ', puis baisse de ' + m(pc(-a)) + '. Les deux prix finaux sont-ils égaux' + Q,
      'Premier magasin' + DP + m(CMg + '=' + fr(cm(a)) + '\\times' + fr(cm(b)) + '=' + fr(g)) + '.<br>' +
      'Second magasin' + DP + m(CMg + '=' + fr(cm(b)) + '\\times' + fr(cm(a)) + '=' + fr(g)) + '.<br>' +
      'Oui&nbsp;: les deux prix sont multipliés par le même nombre (l\'ordre des facteurs d\'un produit ne change pas le résultat).'];
  };

  GEN.e9q4 = function () {
    var t, n, g, tg;
    do { t = choix([-1, 1, 1]) * choix([2, 3, 4, 5, 6, 8, 10, 12]); n = choix([2, 3, 4]); g = arr(Math.pow(cm(t), n)); tg = (g - 1) * 100; } while (exact(tg, 2));
    var ctx = choix([['La population d\'une ville', 'par an', 'ans'], ['Le nombre d\'abonnés d\'une salle de sport', 'par an', 'ans'], ['Le prix d\'un abonnement', 'par an', 'ans'], ['Le chiffre d\'affaires d\'une entreprise', 'par mois', 'mois']]);
    var nom = ['', '', 'deux', 'trois', 'quatre'][n], prod = [];
    for (var i = 0; i < n; i++) prod.push(fr(cm(t)));
    return [ctx[0] + ' ' + (t > 0 ? 'augmente' : 'baisse') + ' de ' + m(pc(Math.abs(t))) + ' ' + ctx[1] + ' pendant ' + nom + ' ' + ctx[2] + '. Calculer le taux d\'évolution global, arrondi au centième. Est-ce une ' + evo(n * t) + Q,
      cmCalc(CM, t) + PV + m(CMg + '=' + prod.join('\\times') + '=' + fr(cm(t)) + '^' + n + '=' + fr(g)) + '.<br>' +
      m('t=(' + fr(g) + '-1)\\times100\\approx' + fr(r(tg, 2))) + DP + evo(r(tg, 2)).replace(' de ', ' globale d\'environ ') + ', et non de ' + m(pc(n * Math.abs(t))) + '.'];
  };

  /* ===== Ex 10 : taux réciproque ===== */
  function recCalc(t) {
    var c = cm(t), rc = 1 / c, ex = exact(rc, 4), rca = r(rc, 4), tr = r((rc - 1) * 100, 2);
    return { c: c, ex: ex, rca: rca, tr: tr,
      txt: cmCalc(CM, t) + '.<br>' + m(CMr + '=' + dfrac(1, fr(c)) + (ex ? '=' : '\\approx') + fr(rca)) + PV +
        m('(' + fr(rca) + '-1)\\times100' + (ex && exact(tr, 2) ? '=' : '\\approx') + fr(tr)) };
  }
  GEN.e10q1 = function () {
    var t = choix([25, 60, 100, 150, 300, 400, -20, -50, -60, -75, -80]), R = recCalc(t);
    var objet = choix(['d\'un article', 'd\'un billet de train', 'd\'un forfait', 'd\'une action en bourse']);
    return ['Le prix ' + objet + ' ' + phrase(t) + '. Quelle évolution faut-il ensuite appliquer pour revenir au prix initial' + Q,
      R.txt + '.<br>Il faut une ' + evo(R.tr) + ' (et non une ' + (t > 0 ? 'baisse' : 'hausse') + ' de ' + m(pc(Math.abs(t))) + ').'];
  };
  GEN.e10q2 = function () {
    var t, R;
    do { t = choix([-1, -1, 1]) * choix([10, 15, 30, 35, 40, 45, 70]); R = recCalc(t); } while (exact(R.tr, 2) && R.ex);
    var en = t < 0
      ? choix(['Pendant les soldes, un ' + choix(['manteau', 'blouson', 'sac']) + ' est vendu avec une remise de ' + m(pc(-t)) + '. De quel pourcentage faudrait-il augmenter le prix soldé pour retrouver le prix initial' + Q,
               'Le cours d\'une action baisse de ' + m(pc(-t)) + '. De quel pourcentage doit-il ensuite augmenter pour revenir à sa valeur de départ' + Q])
      : 'Le prix d\'un ' + choix(['abonnement', 'forfait', 'billet']) + ' augmente de ' + m(pc(t)) + '. De quel pourcentage faudrait-il baisser le nouveau prix pour retrouver le prix initial' + Q;
    return [en + ' Arrondir au centième.', R.txt + '.<br>Il faut une ' + evo(R.tr).replace(' de ', ' d\'environ ') + '.'];
  };
  GEN.e10q3 = function () {
    var t = choix([-1, 1]) * choix([5, 10, 20, 25, 30, 40, 50]), c = cm(t), c2 = cm(-t), p = arr(c * c2), R = recCalc(t);
    var qui = choix(['Tom', 'Léa', 'Yanis', 'Inès', 'Noah']);
    return [qui + ' affirme&nbsp;: «&nbsp;après une ' + evo(t) + ', il suffit d\'une ' + evo(-t) + ' pour revenir au départ&nbsp;». Cette affirmation est-elle exacte' + Q,
      'Non&nbsp;: ' + m(fr(c) + '\\times' + fr(c2) + '=' + fr(p) + '\\neq1') + ' (il manque ' + m(pc(arr((1 - p) * 100))) + ').<br>' +
      'Il faut ' + m(CMr + '=' + dfrac(1, fr(c)) + (R.ex ? '=' : '\\approx') + fr(R.rca)) + ', soit une ' + evo(R.tr).replace(' de ', R.ex && exact(R.tr, 2) ? ' de ' : ' d\'environ ') + '.'];
  };

  /* Branchement dans la page */
  function insecable(h) { return h.replace(/(\\\((?:(?!\\\)).)*\\\)&nbsp;[^\s<&.,;:?]+)/g, '<span style="white-space:nowrap">$1</span>'); }
  function remplir(blk) {
    var res = GEN[blk.getAttribute('data-gen')]().map(insecable), rep = blk.nextElementSibling;
    blk.querySelector('.gen-enonce').innerHTML = res[0];
    rep.querySelector('.gen-rep').innerHTML = res[1];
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
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'n' && e.key !== 'N') return;
    var sl = document.querySelector('.slide:not([hidden])'), blk = sl && sl.querySelector('.blk.autre[data-gen]');
    if (blk) { e.preventDefault(); nouveau(blk); }
  });
})();
