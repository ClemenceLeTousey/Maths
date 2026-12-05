/* ==========================================================================
   Onglet « Exercices » de l'espace élève, dans cet ordre :
   - « Feuilles en cours » puis « Anciennes feuilles » : feuilles d'exercices à compléter (entrées type: 'feuille'
     de COURS_GC.cours, cours-gc.js, avec ancienne: true pour les anciennes), avec leur avancement ;
   - « Correction » : corrigés en grands caractères, par séquence puis par séance (« Exercices du 03.12 », repliable).
   Mêmes comptes que l'onglet « Cours » (COURS_GC.comptes, cours-gc.js).

   Pour ajouter une séance : une <section class="seance" id="s-AAAA-MM-JJ"> en haut de la page
   de la séquence (un <article class="exo" id="…"> par exercice), puis la séance en tête de
   « seances » ci-dessous, avec les mêmes id.
   ========================================================================== */
var EXOS_GC = (function () {
    var CORRIGES = [
        {
            id: 'seconde-s4', niveau: 'seconde', sequence: 'Séquence 4', titre: 'Information chiffrée',
            url: 'seconde/exercices/sequence4.html',
            seances: [
                {
                    id: '2026-12-03', titre: 'Exercices du 03.12',
                    exos: [
                        { id: 'ex33', titre: 'Exercice 33 p. 259' },
                        { id: 'f7-ex1', titre: 'Feuille 7 · Exercice 1' },
                        { id: 'f7-ex2', titre: 'Feuille 7 · Exercice 2' },
                        { id: 'f7-ex4', titre: 'Feuille 7 · Exercice 4' },
                        { id: 'ex84', titre: 'Exercice 84 p. 265' }
                    ]
                }
            ]
        }
    ];

    // mode accessibilité : thème de chaque séquence, et sous-titre court d'une feuille quand il diffère de son titre
    var THEMES = { 'Séquence 4': 'Information chiffrée', 'Séquence 5': 'Ensembles de nombres' };
    var SOUS_TITRES = { 'seconde-s4-f7': 'Bilan proportions et évolutions' };
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    function visible(s) { return !!(window.COURS_GC && COURS_GC.visible(s)); }
    function trouver(id) { return CORRIGES.filter(function (c) { return c.id === id; })[0]; }

    // liste des séances d'une séquence ; base = chemin vers la page (vide sur la page elle-même)
    function liste(c, base) {
        var d = el('div', 'cg-seances');
        c.seances.forEach(function (s) {
            var b = el('div', 'cg-seance');
            var h = el('a', 'cg-seance-titre', s.titre);
            h.href = base + '#s-' + s.id;
            b.appendChild(h);
            var ul = el('ul', 'cg-exos');
            s.exos.forEach(function (x) {
                var li = el('li'), a = el('a', null, x.titre);
                a.href = base + '#' + x.id;
                li.appendChild(a); ul.appendChild(li);
            });
            b.appendChild(ul);
            d.appendChild(b);
        });
        return d;
    }

    /* ---------- Onglet de l'espace élève ---------- */
    function eleve(s, zoneId) {
        var zone = document.getElementById(zoneId || 'exercices-zone');
        if (!zone) return;
        zone.innerHTML = '';
        if (!s) return;
        // Feuilles à compléter
        // (ancienne: true → rubrique « Anciennes feuilles »)
        var feuilles = window.COURS_GC ? COURS_GC.cours.filter(function (c) { return c.type === 'feuille'; }) : [];
        var cartes = {}, code = COURS_GC.codeSession(s);
        function majCarte(a, f, n) {
            a.querySelector('.cg-carte-barre span').style.width = (n ? 100 * f / n : 0) + '%';
            a.querySelector('.cg-carte-av').textContent = f === n ? '✓ Terminée (' + n + ' réponses)' : f + ' / ' + n + ' réponses complétées';
        }
        function lire(cle) { try { return JSON.parse(localStorage.getItem(cle)); } catch (e) { return null; } }
        function bloc(titre, aide, liste) {
            if (!liste.length) return;
            zone.appendChild(el('h2', null, titre));
            if (aide) zone.appendChild(el('p', 'aide', aide));
            var lf = el('div', 'cg-liste');
            liste.forEach(function (c) { carte(c, lf); });
            zone.appendChild(lf);
        }
        function carte(c, lf) {
            var a = el('a', 'cg-carte');
            a.href = c.url;
            var seq = c.sequence, titre = c.titre;
            // mode accessibilité (site.js) : « Séquence 4 - Information chiffrée » / « F7 - Bilan proportions et évolutions »
            if (document.documentElement.classList.contains('accessibilite')) {
                var m = /^Feuille (\d+)\s*·\s*(.*)$/.exec(c.titre);
                if (THEMES[c.sequence]) seq = c.sequence + ' - ' + THEMES[c.sequence];
                if (m) titre = 'F' + m[1] + ' - ' + (SOUS_TITRES[c.id] || m[2]);
            }
            a.innerHTML = '<span class="cg-carte-seq">' + seq + '</span><span class="cg-carte-titre">' + titre + '</span>' +
                '<span class="cg-carte-barre"><span></span></span><span class="cg-carte-av">Pas encore commencée</span>';
            lf.appendChild(a);
            cartes[c.id] = a;
            var loc = lire(COURS_GC.cleCours(code, c.id));
            if (loc && loc.total) majCarte(a, loc.score, loc.total);
        }
        bloc('Feuilles en cours', 'Les feuilles d\'exercices à compléter : choisis l\'exercice, réponds au clavier ou à la main. Ton avancement est enregistré.',
            feuilles.filter(function (c) { return !c.ancienne; }));
        bloc('Anciennes feuilles', null, feuilles.filter(function (c) { return c.ancienne; }));
        if (window.Interactif) Interactif.rpc('mes_resultats', { p_jeton: s.jeton }).then(function (l) {
            feuilles.forEach(function (c) {
                var r = (l || []).filter(function (x) { return x.exercice === 'cours:' + c.id; })[0];
                var loc = lire(COURS_GC.cleCours(code, c.id));
                if (r && r.total && (!loc || !loc.t || (r.details && r.details.t > loc.t))) majCarte(cartes[c.id], r.score, r.total);
            });
        }, function () {});
        // Correction
        // Correction des exercices du manuel : pastille de la séquence, puis une séance repliable par date
        zone.appendChild(el('h2', null, 'Correction des exercices du manuel'));
        zone.appendChild(el('p', 'aide', 'Les corrigés des exercices faits en classe, en grands caractères, rangés par séance.'));
        CORRIGES.forEach(function (c) {
            var b = el('div', 'cg-correction');
            b.appendChild(el('span', 'cg-pastille-seq', c.sequence + ' · ' + c.titre));
            c.seances.forEach(function (s) {
                var d = el('details', 'cg-carte cg-carte-exos cg-seance-pli');
                d.appendChild(el('summary', 'cg-seance-titre', s.titre));
                var ul = el('ul', 'cg-exos');
                s.exos.forEach(function (x) {
                    var li = el('li'), a = el('a', null, x.titre);
                    a.href = c.url + '#' + x.id;
                    li.appendChild(a); ul.appendChild(li);
                });
                d.appendChild(ul);
                b.appendChild(d);
            });
            zone.appendChild(b);
        });
    }

    /* ---------- Page des corrigés d'une séquence ---------- */
    function page(opts) {
        var c = trouver(opts.id), zone = document.getElementById('corriges');
        if (!zone) return;
        if (window.COURS_GC) zone.querySelectorAll('.consigne, .corr').forEach(function (e) { e.innerHTML = COURS_GC.rendreMaths(e.innerHTML); });
        var som = document.getElementById('sommaire');
        if (som && c) { som.appendChild(el('h2', null, 'Sommaire')); som.appendChild(liste(c, '')); }
        zone.querySelectorAll('article.exo').forEach(function (a) {
            var r = el('a', 'cg-retour-sommaire', '↑ Retour au sommaire');
            r.href = '#sommaire';
            a.appendChild(r);
        });
        // l'ancre (#ex33…) est posée avant le rendu des maths : on y retourne une fois la page en place
        if (location.hash) { var cible = document.getElementById(location.hash.slice(1)); if (cible) setTimeout(function () { cible.scrollIntoView(); }, 50); }
    }

    return { corriges: CORRIGES, visible: visible, eleve: eleve, page: page };
})();
