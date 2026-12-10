/* Cours en grands caractères à compléter en ligne (onglet « Cours » de l'espace élève).

   1. Onglet de l'espace élève : COURS_GC.eleve(session) affiche la liste des cours avec l'avancement.
   2. Page d'un cours (seconde/cours/sequenceN.html) : COURS_GC.page({ id }) transforme le contenu de #cours :
      - chaque <section class="partie" data-court="…"> devient un sous-onglet, avec son avancement ;
      - chaque .cadre reçoit en bas un « Voir la version complétée » dépliable (copie avec les réponses en vert) ;
      - chaque .cadre (de premier niveau) reçoit en haut à droite un post-it 📝 « Commentaires » : note libre
        de l'élève (etat.n[p<partie>-n<rang>]), enregistrée avec l'avancement (sur l'appareil + en ligne) ;
      - chaque trou <span class="t" data-type="…" data-rep="réponse|autre réponse">réponse affichée</span>
        devient un champ adapté :
          choix      : boutons (data-options="∈|∉")
          ensnb      : boutons ℕ ℤ 𝔻 ℚ ℝ (plus petit ensemble)
          nombre     : valeur numérique (fractions, √, π acceptés) ; data-forme="dec" exige a/10ⁿ ;
                       data-proche="tolérance:message" pour une valeur approchée
          intervalle : [a;b], ]-∞;a], ∅, réunions avec ∪ (diagnostic crochets, signes, séparateur)
          inegalite  : -1<x<2, x≥5… ; data-var="√2" pour encadrer autre chose que x
          egalite    : écriture comparée sans les espaces, membres échangeables
          liste      : éléments séparés par « ; » (ou « aucun »)
          regex      : data-regex (ok), data-presque + data-msg (presque), sans ^ ni $ (le $ gênerait KaTeX)
          texte      : réponse rédigée, l'élève compare avec la réponse du cours (autovalidée)
          ensembles  : boutons ℕ ℤ 𝔻 ℚ ℝ à cocher (plusieurs), data-rep="ZDQR" ; vérifiés par « Vérifier »
          critere    : un nombre au choix, dans data-dans et pas dans data-pas (ex. data-dans="Q" data-pas="N")
      - <div class="placer" data-min data-max data-points="A:1.414:\\sqrt2;…" data-fixes="E:-1.5">
        droite graduée où l'élève place des points (un trou par point) ;
      - <div class="droite" data-d='{…}'> : droite graduée dessinée (voir droite()) ; les tracés « rep »
        n'apparaissent qu'en version complétée ou quand les trous listés dans data-apres sont justes.
      - <div class="colorier" data-nom="…" data-min data-max data-pas="1" data-rep="-1:]:2:["> : droite graduée
        que l'élève colorie lui-même (glisser d'une borne à l'autre, jusqu'au bout = ±∞) puis crochets à choisir ;
        data-rep = gauche:crochet:droite:crochet, avec -inf / inf et crochet vide de leur côté (ex. "-inf::4:]").
      - <div class="colorier-deux" data-min data-max data-pas> contenant deux .colorier (data-nom, data-rep, data-lettre="I",
        data-coul="bleu|rouge") : les deux intervalles se colorient sur la MÊME droite (un trou par intervalle).
   Les maths s'écrivent entre $…$ ou $$…$$ (KaTeX), avec \N \Z \D \Q \R ; le x est un « x rond ».
   Progression : localStorage (« cours-gc:CODE:id ») + table des résultats (exercice « cours:id »).
   3. Feuille d'exercices à compléter (seconde/exercices/sequenceN-feuilleM.html) : même page, avec
      COURS_GC.page({ id, feuille: true }) : une <section class="partie"> par exercice (data-court, data-niveau
      vert|bleu|rouge, data-objectif), libellés « corrigé » et « Exercice n », vignettes compactes à la suite (sans regroupement par objectif).
      En mode « À compléter en ligne » (et en plein écran), coche ✓ à gauche de chaque question : déplie sa correction (coches()). */
(function () {
    'use strict';

    var COURS = [
        { id: 'seconde-s5', niveau: 'seconde', sequence: 'Séquence 5', titre: 'Ensembles de nombres', url: 'seconde/cours/sequence5.html',
          // titres des <section class="partie" data-court="…"> du cours, dans l'ordre (liens #partieN de la tuile)
          parties: ['Les ensembles de nombres', 'La droite numérique et les intervalles', 'Intersection et réunion', 'Distance et valeur absolue', 'Encadrement et arrondi'] },
        // feuilles d'exercices à compléter : onglet « Exercices » (exercices-gc.js), pas dans l'onglet « Cours »
        { id: 'seconde-s4-f7', type: 'feuille', niveau: 'seconde', sequence: 'Séquence 4', titre: 'Feuille 7 · Information chiffrée', url: 'seconde/exercices/sequence4-feuille7.html' },
        { id: 'seconde-s5-f8', type: 'feuille', niveau: 'seconde', sequence: 'Séquence 5', titre: 'Feuille 8 · Ensembles de nombres', url: 'seconde/exercices/sequence5-feuille8.html' },
        { id: 'seconde-s5-f9', type: 'feuille', niveau: 'seconde', sequence: 'Séquence 5', titre: 'Feuille 9 · Droite numérique et intervalles', url: 'seconde/exercices/sequence5-feuille9.html' },
        { id: 'seconde-s5-f10', type: 'feuille', niveau: 'seconde', sequence: 'Séquence 5', titre: 'Feuille 10 · Intersection et réunion ; encadrement et arrondi', url: 'seconde/exercices/sequence5-feuille10.html' },
        { id: 'seconde-s5-f11', type: 'feuille', niveau: 'seconde', sequence: 'Séquence 5', titre: 'Feuille 11 · Distance et valeur absolue', url: 'seconde/exercices/sequence5-feuille11.html' }
    ];
    // comptes qui voient l'onglet Cours (prototype : Sahëll + professeure)
    var COMPTES = ['2H-TARTAGLIA', 'PROF-2NDE'];

    var LIBS = {
        cours: { complet: 'Voir la version complétée', seul: 'N\'afficher que la version complétée', comparer: 'J\'ai écrit : comparer avec le cours', dans: 'Dans le cours :', relis: 'relis le cours, ou ouvre la version complétée en bas du cadre', scan: 'Compare avec la version complétée, en bas du cadre.',
            verifier: 'Vérifier ce cadre', partie: 'Partie', raz: 'cette partie', razConfirm: 'de la partie', unite: 'trous complétés' },
        feuille: { complet: 'Voir le corrigé', seul: 'N\'afficher que le corrigé', comparer: 'J\'ai écrit : comparer avec le corrigé', dans: 'Dans le corrigé :', relis: 'relis la consigne et le cours, ou ouvre le corrigé en bas de l\'exercice', scan: 'Compare avec le corrigé, en bas de l\'exercice.',
            verifier: 'Vérifier mes réponses', partie: 'Exercice', raz: 'cet exercice', razConfirm: 'de l\'exercice', unite: 'réponses complétées' }
    };
    var LIB = LIBS.cours;

    var MACROS = { '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}', '\\D': '\\mathbb{D}', '\\Q': '\\mathbb{Q}', '\\R': '\\mathbb{R}' };

    function lireLocal(cle) { try { return JSON.parse(localStorage.getItem(cle)); } catch (e) { return null; } }
    function ecrireLocal(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) {} }
    function codeSession(s) { return s ? String(s.code || '').toUpperCase() : 'ANONYME'; }
    function cleCours(code, id) { return 'cours-gc:' + code + ':' + id; }
    function el(tag, classe, texte) {
        var e = document.createElement(tag);
        if (classe) e.className = classe;
        if (texte != null) e.textContent = texte;
        return e;
    }

    /* ---------- Maths ---------- */
    function decoder(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' '); }
    function preparerTex(t) {
        // x rond : la variable x en italique Computer Modern (KaTeX_Math), le reste en sans-serif
        return t.replace(/(^|[^\\a-zA-Z])x(?![a-zA-Z])/g, '$1\\mathit{x}');
    }
    function tex(t, bloc) {
        if (!window.katex) return t;
        var h = katex.renderToString(preparerTex(t), { throwOnError: false, displayMode: !!bloc, macros: MACROS });
        return bloc ? h : souder(h);
    }
    /* Calcul en ligne : KaTeX autorise une coupure après chaque + − × et chaque = ≈ <.
       On regroupe les morceaux pour ne couper qu'après une relation (= ≈ < …), jamais au milieu d'un calcul. */
    function souder(h) {
        if (h.indexOf('class="base"') < 0) return h;
        var d = document.createElement('div'); d.innerHTML = h;
        var html = d.querySelector('.katex-html');
        if (!html) return h;
        var bases = Array.prototype.filter.call(html.children, function (x) { return x.classList.contains('base'); });
        if (bases.length < 2) return h;
        var groupe = null;
        bases.forEach(function (b) {
            if (!groupe) {
                if (b.previousSibling) { var z = document.createElement('span'); z.className = 'cg-coupe'; z.textContent = '\u200b'; html.insertBefore(z, b); }
                groupe = document.createElement('span'); groupe.className = 'cg-soude'; html.insertBefore(groupe, b);
            }
            groupe.appendChild(b);
            var der = null;
            for (var i = b.children.length - 1; i >= 0; i--) { var c = b.children[i]; if (!c.classList.contains('mspace') && !c.classList.contains('strut')) { der = c; break; } }
            if (der && der.classList.contains('mrel')) groupe = null;
        });
        return d.innerHTML;
    }
    function rendreMaths(html) {
        return html.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, function (tout, bloc, enLigne) {
            return tex(decoder(bloc || enLigne), !!bloc);
        });
    }

    /* ---------- Droite graduée en SVG ----------
       d = { min, max, pas (graduations), etiq: [valeurs] | 'toutes', largeur (px),
             traits: [{ a, b, ca: '['|']', cb, coul: 'bleu'|'rouge', dy, la, lb, rep }],
             points: [{ x, nom, rep, coul }], fleches: [{ a, b, texte, rep }] } */
    var COUL = { bleu: '#1971c2', rouge: '#e03131', vert: '#007d32', noir: 'currentColor' };
    function droite(d) {
        var L = d.largeur || 760, H = d.hauteur || 128, m = d.marge || 34, y0 = d.y0 || 50;
        var min = d.min, max = d.max;
        function inf(v) { return v === '-inf' ? -Infinity : v === 'inf' ? Infinity : v; }
        (d.traits || []).forEach(function (t) { t.a = inf(t.a); t.b = inf(t.b); });
        function X(v) { return v === -Infinity ? 8 : v === Infinity ? L - 14 : m + (v - min) / (max - min) * (L - 2 * m); }
        var s = '<svg class="droite-svg" viewBox="0 0 ' + L + ' ' + H + '" role="img" aria-label="' + (d.aria || 'Droite graduée') + '">';
        s += '<line x1="6" y1="' + y0 + '" x2="' + (L - 6) + '" y2="' + y0 + '" stroke="currentColor" stroke-width="2"/>';
        s += '<path d="M' + (L - 6) + ' ' + y0 + ' l-12 -6 v12 z" fill="currentColor"/>';
        if (d.pas) for (var v = min; v <= max + 1e-9; v += d.pas) {
            var entier = Math.abs(v - Math.round(v)) < 1e-9;
            var h = entier ? 9 : 5;
            s += '<line x1="' + X(v) + '" y1="' + (y0 - h) + '" x2="' + X(v) + '" y2="' + (y0 + h) + '" stroke="currentColor" stroke-width="' + (entier ? 2 : 1.3) + '"/>';
            if (d.etiq === 'toutes' && entier) s += '<text x="' + X(v) + '" y="' + (y0 + (d.yEtiq || 50)) + '" text-anchor="middle" class="etiq">' + String(Math.round(v)).replace('-', '−') + '</text>';
        }
        (Array.isArray(d.etiq) ? d.etiq : []).forEach(function (e) {
            var v = typeof e === 'object' ? e.x : e, t = typeof e === 'object' ? e.t : String(e).replace('-', '−');
            s += '<line x1="' + X(v) + '" y1="' + (y0 - 7) + '" x2="' + X(v) + '" y2="' + (y0 + 7) + '" stroke="currentColor" stroke-width="2"/>';
            s += '<text x="' + X(v) + '" y="' + (y0 + 50) + '" text-anchor="middle" class="etiq">' + t + '</text>';
        });
        (d.traits || []).forEach(function (t) {
            var c = COUL[t.coul || 'bleu'], dy = t.dy || 0, y = y0 + dy, g = '';
            g += '<line x1="' + X(t.a) + '" y1="' + y + '" x2="' + X(t.b) + '" y2="' + y + '" stroke="' + c + '" stroke-width="6"/>';
            function crochet(v, sens) {   // sens '[' : ouvert vers la droite
                if (!isFinite(v)) return '';
                // crochets bien visibles (documents grands caractères)
                if (sens === '|') return '<line x1="' + X(v) + '" y1="' + (y - 18) + '" x2="' + X(v) + '" y2="' + (y + 18) + '" stroke="' + c + '" stroke-width="5"/>';
                var x = X(v), k = sens === '[' ? 15 : -15;
                return '<path d="M' + (x + k) + ' ' + (y - 26) + ' H' + x + ' V' + (y + 26) + ' H' + (x + k) + '" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="square"/>';
            }
            g += crochet(t.a, t.ca) + crochet(t.b, t.cb);
            if (t.la != null) g += '<text x="' + X(t.a) + '" y="' + (y0 + 54) + '" text-anchor="middle" class="etiq" fill="' + c + '">' + t.la + '</text>';
            if (t.lb != null) g += '<text x="' + X(t.b) + '" y="' + (y0 + 54) + '" text-anchor="middle" class="etiq" fill="' + c + '">' + t.lb + '</text>';
            s += t.rep ? '<g class="rep">' + g + '</g>' : g;
        });
        (d.fleches || []).forEach(function (f) {
            var y = y0 - 34, g = '<line x1="' + X(f.a) + '" y1="' + y + '" x2="' + X(f.b) + '" y2="' + y + '" stroke="' + COUL.vert + '" stroke-width="2.5"/>' +
                '<path d="M' + X(f.a) + ' ' + y + ' l10 -5 v10 z M' + X(f.b) + ' ' + y + ' l-10 -5 v10 z" fill="' + COUL.vert + '"/>' +
                '<text x="' + (X(f.a) + X(f.b)) / 2 + '" y="' + (y - 9) + '" text-anchor="middle" class="etiq" fill="' + COUL.vert + '">' + f.texte + '</text>';
            s += f.rep ? '<g class="rep">' + g + '</g>' : g;
        });
        (d.points || []).forEach(function (p) {
            var c = p.rep ? COUL.vert : COUL[p.coul || 'noir'];
            var g = '<circle cx="' + X(p.x) + '" cy="' + y0 + '" r="6" fill="' + c + '"/>' +
                '<text x="' + X(p.x) + '" y="' + (y0 - 16) + '" text-anchor="middle" class="nom" fill="' + c + '">' + p.nom + '</text>';
            s += p.rep ? '<g class="rep">' + g + '</g>' : g;
        });
        return s + '</svg>';
    }

    /* ---------- Droite à colorier : « a:ca:b:cb » (a = -inf, b = inf possibles) ---------- */
    function lireColoriage(t) {
        if (!t) return null;
        var q = String(t).split(':');
        function v(x) { return x === '-inf' ? -Infinity : x === 'inf' ? Infinity : x === '' ? null : Number(x); }
        return { a: v(q[0]), ca: q[1] || '', b: v(q[2]), cb: q[3] || '' };
    }
    function ecrireColoriage(c) {
        function e(x) { return x === -Infinity ? '-inf' : x === Infinity ? 'inf' : x == null ? '' : String(x); }
        return e(c.a) + ':' + c.ca + ':' + e(c.b) + ':' + c.cb;
    }
    function nombreDroite(v) { return String(v).replace('-', '−').replace('.', ','); }
    function paramsColorier(co, c, coul, edition) {
        var min = Number(co.dataset.min), max = Number(co.dataset.max), pas = Number(co.dataset.pas || 1);
        var d = { min: min, max: max, pas: pas, etiq: 'toutes', largeur: 620, marge: 70, hauteur: 128, traits: [] };
        if (c && c.a != null) d.traits.push({ a: c.a === -Infinity ? '-inf' : c.a, b: c.b === Infinity ? 'inf' : c.b,
            ca: c.ca || (edition ? '|' : ''), cb: c.cb || (edition ? '|' : ''), coul: coul || 'bleu' });
        return d;
    }

    // deux intervalles sur la même droite (.colorier-deux) : cs = un coloriage (ou null) par intervalle
    function paramsDeux(gr, cs, edition) {
        var d = paramsColorier(gr, null);
        d.largeur = 760; d.yEtiq = 62;   // étiquettes plus bas : le crochet du second intervalle descend davantage
        gr.querySelectorAll('.colorier').forEach(function (co, i) {
            var t = paramsColorier(gr, cs && cs[i], co.dataset.coul, edition).traits[0];
            if (t) { t.dy = i ? 8 : -8; d.traits.push(t); }
        });
        return d;
    }

    /* ---------- Vérification tolérante ---------- */
    function norm(s) {
        return String(s)
            .replace(/\.\.\./g, '…').replace(/[−–—]/g, '-').replace(/~/g, '≈')
            .replace(/\s+/g, '').replace(/ /g, '')
            .replace(/<=|=</g, '≤').replace(/>=|=>/g, '≥').replace(/⩽/g, '≤').replace(/⩾/g, '≥')
            .replace(/\*/g, '×').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3')
            .replace(/infini|inf/gi, '∞').replace(/racine/gi, '√').replace(/pi/gi, 'π')
            .replace(/[Øø]|\{\}/g, '∅')
            .replace(/\./g, ',')
            .replace(/[.,;]$/, '')
            .replace(/^.*$/, simplifierCases);
    }
    // parenthèses des cases du clavier : (3)/(4) -> 3/4, √(2) -> √2, 10^(n) -> 10^n (contenu simple seulement)
    function simplifierCases(s) {
        var avant;
        do {
            avant = s;
            s = s.replace(/\(([\w,.^√π]+)\)(?=\/)/g, '$1').replace(/(\/|√|\^)\(([\w,.^√π]+)\)/g, '$1$2').replace(/(\/|√|\^)\((-[\d,.]+)\)/g, function (t, o, x) { return o === '^' ? t : o + x; });
        } while (s !== avant);
        return s;
    }
    // valeur numérique d'une écriture (fractions, √, π, puissances) ; NaN si illisible
    function valeur(s) {
        var n = norm(s);
        if (n === '+∞' || n === '∞') return Infinity;
        if (n === '-∞') return -Infinity;
        var t = n.replace(/,/g, '.').replace(/×/g, '*').replace(/\^/g, '**').replace(/²/g, '**2')
            .replace(/\|([^|]+)\|/g, 'α($1)')
            .replace(/(\d|\)|π)(?=√|π|\(|α\()/g, '$1*')
            .replace(/√\(/g, 'σ(').replace(/√(\d+(\.\d+)?)/g, 'σ($1)');
        if (!/^[-+*/().\dασπ]*$/.test(t)) return NaN;
        t = t.replace(/α\(/g, 'Math.abs(').replace(/σ\(/g, 'Math.sqrt(').replace(/π/g, 'Math.PI');
        try { var v = Function('"use strict";return (' + t + ');')(); return typeof v === 'number' ? v : NaN; } catch (e) { return NaN; }
    }
    function proches(a, b) { return isFinite(a) && isFinite(b) ? Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)) : a === b; }

    var R = {
        ok: function (msg) { return { etat: 'ok', msg: msg || '' }; },
        presque: function (msg) { return { etat: 'presque', msg: msg }; },
        faux: function (msg) { return { etat: 'faux', msg: msg || 'Pas encore : ' + LIB.relis + '.' }; }
    };

    function verifNombre(v, t) {
        var reps = t.dataset.rep.split('|');
        // « ≈ » vaut « = » ; un « % » final est accepté quand la case est suivie de « % »
        var parts = norm(v).replace(/%$/, '').split(/[=≈]/).filter(Boolean);
        if (!parts.length) return R.faux();
        var attendu = valeur(reps[0]);
        var vals = parts.map(valeur);
        if (vals.some(isNaN)) return R.faux('Je n\'arrive pas à lire ta réponse : utilise le clavier maths (√, π, fraction /).');
        var derniere = vals[vals.length - 1];
        if (t.dataset.forme === 'dec') {
            // écriture a/10^n attendue
            var f = parts[parts.length - 1];
            if (proches(derniere, attendu) && /^-?\d+\/(10\^\d+|10+)$/.test(f)) return R.ok();
            if (proches(derniere, attendu)) return R.presque('La valeur est bonne : écris-la sous la forme d\'une fraction a/10ⁿ (dénominateur 10, 100, 1000…).');
        } else if (vals.every(function (x) { return proches(x, attendu); })) return R.ok();
        if (proches(derniere, -attendu)) return R.presque('Vérifie le signe (il manque ou il y a en trop un signe moins).');
        if (t.dataset.proche) {
            var k = t.dataset.proche.indexOf(':'), tol = Number(t.dataset.proche.slice(0, k));
            if (Math.abs(derniere - attendu) <= tol) return R.presque(t.dataset.proche.slice(k + 1));
        }
        if (t.dataset.exacte && Math.abs(derniere - attendu) < 0.01) return R.presque('C\'est une valeur approchée : donne la valeur exacte (avec π ou √).');
        return R.faux();
    }

    // intervalle(s) : renvoie [{ g, a, b, d }] ou une chaîne (∅, ℝ) ou null
    function lireIntervalles(s) {
        s = norm(s).replace(/ℝ|^R$/g, 'R').replace(/U/g, '∪');
        if (s === '∅' || /^vide$/i.test(s)) return '∅';
        if (s === 'R') return [{ g: ']', a: -Infinity, b: Infinity, d: '[' }];
        var morceaux = s.split('∪'), res = [];
        for (var i = 0; i < morceaux.length; i++) {
            var m = (morceaux[i].indexOf(';') >= 0 ? /^([\[\]])(.+?)(;)(.+)([\[\]])$/ : /^([\[\]])(.+?)(,)(.+)([\[\]])$/).exec(morceaux[i]);
            if (!m) return null;
            var a = valeur(m[2]), b = valeur(m[4]);
            if (isNaN(a) || isNaN(b)) return null;
            res.push({ g: m[1], a: a, b: b, d: m[5], sep: m[3] });
        }
        return res;
    }
    function verifIntervalle(v, t) {
        var reps = t.dataset.rep.split('|');
        var lu = lireIntervalles(v);
        if (lu === null) return R.faux('Écris un intervalle avec des crochets, par exemple [2;5[ (clavier maths : [ ] ; ∞).');
        var bilan = R.faux();
        reps.forEach(function (rep) {
            if (bilan.etat === 'ok') return;
            var at = lireIntervalles(rep);
            if (at === '∅' || lu === '∅') { if (at === lu) bilan = R.ok(); return; }
            if (at.length !== lu.length) return;
            var memesBornes = true, memesCrochets = true, signes = true, ordre = true, virgule = false, crochetInfini = false;
            for (var i = 0; i < at.length; i++) {
                var x = lu[i], y = at[i];
                if (!(proches(x.a, y.a) && proches(x.b, y.b))) memesBornes = false;
                if (!(proches(x.a, -y.a) || proches(x.a, y.a)) || !(proches(x.b, -y.b) || proches(x.b, y.b))) signes = false;
                if (!(proches(x.a, y.b) && proches(x.b, y.a))) ordre = false;
                if (x.g !== y.g || x.d !== y.d) memesCrochets = false;
                if (x.sep === ',') virgule = true;
                if ((x.a === -Infinity && x.g === '[') || (x.b === Infinity && x.d === ']')) crochetInfini = true;
            }
            // la virgule à la place du « ; » est signalée en plus de l'autre erreur éventuelle
            var pv = virgule ? ' Et on sépare les bornes par un point-virgule « ; ».' : '';
            if (memesBornes && memesCrochets && !virgule) bilan = R.ok();
            else if (memesBornes && memesCrochets && virgule) bilan = R.presque('Erreur de notation : on sépare les bornes par un point-virgule « ; ».');
            else if (memesBornes && crochetInfini) bilan = R.presque('Le crochet est toujours ouvert du côté de ∞ (∞ n\'est pas un nombre).' + pv);
            else if (memesBornes) bilan = R.presque('Les bornes sont bonnes : vérifie le sens des crochets (borne comprise ou exclue ?).' + pv);
            else if (ordre) bilan = R.presque('La plus petite borne s\'écrit à gauche.' + pv);
            else if (signes && bilan.etat === 'faux') bilan = R.presque('Vérifie le signe des bornes (il manque ou il y a en trop un signe moins).' + pv);
            else if (virgule && bilan.etat === 'faux') bilan = R.faux('Pas encore. Attention aussi : on sépare les bornes par un point-virgule « ; ».');
        });
        return bilan;
    }

    // inégalité (ou encadrement) en x : renvoie { bas: {v, strict}, haut: {v, strict} } ou null
    function lireInegalite(s, variable) {
        s = norm(s);
        if (variable) s = s.split(norm(variable)).join('x');
        s = s.replace(/X/g, 'x');
        var toks = s.split(/(<|>|≤|≥)/);
        if (toks.length !== 3 && toks.length !== 5) return null;
        var r = { bas: null, haut: null };
        for (var i = 1; i < toks.length; i += 2) {
            var g = toks[i - 1], op = toks[i], d = toks[i + 1], strict = op === '<' || op === '>';
            var gauchePlusPetit = op === '<' || op === '≤';
            if (g === 'x' && d !== 'x') { var v = valeur(d); if (isNaN(v)) return null; if (gauchePlusPetit) r.haut = { v: v, strict: strict }; else r.bas = { v: v, strict: strict }; }
            else if (d === 'x' && g !== 'x') { var w = valeur(g); if (isNaN(w)) return null; if (gauchePlusPetit) r.bas = { v: w, strict: strict }; else r.haut = { v: w, strict: strict }; }
            else return null;
        }
        return r;
    }
    function verifInegalite(v, t) {
        var variable = t.dataset.var || '';
        var lu = lireInegalite(v, variable);
        var nomVar = variable || 'x';
        if (!lu) return R.faux('Écris une inégalité avec ' + nomVar + ', par exemple ' + nomVar + '≥5 ou 1<' + nomVar + '<2 (clavier maths : < ≤ > ≥).');
        var bilan = R.faux();
        t.dataset.rep.split('|').forEach(function (rep) {
            if (bilan.etat === 'ok') return;
            var at = lireInegalite(rep, variable);
            function memeBorne(a, b) { return (!a && !b) || (a && b && proches(a.v, b.v)); }
            function memeType(a, b) { return (!a && !b) || (a && b && a.strict === b.strict); }
            function oppose(a, b) { return (!a && !b) || (a && b && (proches(a.v, -b.v) || proches(a.v, b.v))); }
            if (memeBorne(lu.bas, at.bas) && memeBorne(lu.haut, at.haut)) {
                if (memeType(lu.bas, at.bas) && memeType(lu.haut, at.haut)) bilan = R.ok();
                else bilan = R.presque('Les nombres sont bons : inégalité stricte (<) ou large (≤) ? ' + (t.dataset.var ? 'Relis la consigne.' : 'Regarde les crochets.'));
            } else if (bilan.etat === 'faux' && memeBorne(lu.bas, at.haut) && memeBorne(lu.haut, at.bas)) {
                bilan = R.presque('Vérifie le sens de l\'inégalité.');
            } else if (bilan.etat === 'faux' && oppose(lu.bas, at.bas) && oppose(lu.haut, at.haut)) {
                bilan = R.presque('Vérifie le signe (il manque ou il y a en trop un signe moins).');
            }
        });
        return bilan;
    }

    function sansMult(s) { return norm(s).replace(/(\d)×(?=[a-zπ√(])/g, '$1').replace(/\((\w)\)/g, '$1'); }
    function verifEgalite(v, t) {
        var x = sansMult(v);
        var ok = false, signe = false;
        t.dataset.rep.split('|').forEach(function (rep) {
            var r = sansMult(rep), membres = r.split('=');
            var variantes = [r];
            if (membres.length === 2) variantes.push(membres[1] + '=' + membres[0]);
            variantes.forEach(function (w) {
                if (x === w) ok = true;
                else if (x.replace(/-/g, '') === w.replace(/-/g, '')) signe = true;
            });
        });
        if (ok) return R.ok();
        if (signe) return R.presque('Presque : vérifie les signes moins.');
        return R.faux();
    }

    function verifListe(v, t) {
        var x = norm(v);
        if (/^(aucun|aucune|∅|rien)$/i.test(x)) x = '∅';
        var at = norm(t.dataset.rep);
        if (at === '∅' || x === '∅') return at === x ? R.ok() : R.faux();
        if (/,/.test(x) && !/;/.test(x) && x.split(',').length > 2) return R.presque('Erreur de notation : sépare les nombres par un point-virgule « ; » (la virgule sert pour les décimaux).');
        function elements(s) { return s.replace(/^\{|\}$/g, '').split(';').filter(Boolean).map(valeur); }
        var a = elements(x), b = elements(at);
        if (a.some(isNaN)) return R.faux('Sépare les nombres par des points-virgules « ; ».');
        var manque = b.filter(function (y) { return !a.some(function (z) { return proches(z, y); }); }).length;
        var trop = a.filter(function (z) { return !b.some(function (y) { return proches(z, y); }); }).length;
        if (!manque && !trop) return R.ok();
        if (!trop) return R.presque('C\'est juste, mais il en manque ' + (manque > 1 ? manque : 'un') + '.');
        if (!manque) return R.presque('Il y en a ' + (trop > 1 ? trop : 'un') + ' en trop.');
        return R.faux();
    }

    function verifRegex(v, t) {
        var x = norm(v);
        if (new RegExp('^(?:' + t.dataset.regex + ')$').test(x)) return R.ok();
        if (t.dataset.presque && new RegExp('^(?:' + t.dataset.presque + ')$').test(x)) return R.presque(t.dataset.msg || 'Presque !');
        return R.faux();
    }

    // plus petit ensemble (N Z D Q R) d'un nombre tapé ; null si illisible
    var ORDRE = 'NZDQR', NOMS_ENS = { N: 'ℕ', Z: 'ℤ', D: '𝔻', Q: 'ℚ', R: 'ℝ' };
    function classer(s) {
        var n = norm(s), v = valeur(s);
        if (isNaN(v) || !isFinite(v)) return null;
        var entier = Math.abs(v - Math.round(v)) < 1e-9;
        if (entier) return Math.round(v) >= 0 ? 'N' : 'Z';
        var racines = n.match(/√\(?(\d+(?:[.,]\d+)?)/g) || [];
        var irr = /π/.test(n) || racines.some(function (r) { var x = Number(r.replace(/[√(]/g, '').replace(',', '.')); return Math.abs(Math.sqrt(x) - Math.round(Math.sqrt(x) * 1e6) / 1e6) > 1e-12; });
        if (irr) return 'R';
        for (var k = 1; k <= 9; k++) { var w = v * Math.pow(10, k); if (Math.abs(w - Math.round(w)) < 1e-6) return 'D'; }
        return 'Q';
    }
    function dans(c, ens) { return ORDRE.indexOf(c) <= ORDRE.indexOf(ens); }
    function verifCritere(v, t) {
        var c = classer(v);
        if (!c) return R.faux('Je n\'arrive pas à lire ton nombre : utilise le clavier maths (fraction /, √, π).');
        var d = t.dataset.dans, p = t.dataset.pas;
        if (!dans(c, d)) return R.faux('Ce nombre n\'appartient pas à ' + NOMS_ENS[d] + '.');
        if (p && dans(c, p)) return R.presque('Ce nombre appartient à ' + NOMS_ENS[p] + ' : il en faut un qui n\'y soit pas.');
        return R.ok();
    }
    function verifEnsembles(v, rep) {
        v = v || '';
        if (!v) return R.faux('Choisis au moins un ensemble.');
        var faux = v.split('').filter(function (x) { return rep.indexOf(x) < 0; });
        if (faux.length) return R.faux('Ce nombre n\'appartient pas à ' + NOMS_ENS[faux[0]] + '.');
        if (v !== rep) return R.presque('C\'est juste, mais il en manque : les ensembles sont emboîtés (ℕ ⊂ ℤ ⊂ 𝔻 ⊂ ℚ ⊂ ℝ).');
        return R.ok();
    }

    // data-approx : valeur arrondie, l'élève doit écrire « ≈ » (touche du clavier maths)
    function verifier(v, t) {
        var r = verifierType(v, t);
        if (t.dataset.approx && r.etat === 'ok' && !/≈/.test(norm(v)))
            return R.presque('C\'est une valeur arrondie : écris « ≈ » devant (touche ≈ du clavier maths).');
        return r;
    }
    function verifierType(v, t) {
        switch (t.dataset.type) {
            case 'critere': return verifCritere(v, t);
            case 'nombre': return verifNombre(v, t);
            case 'intervalle': return verifIntervalle(v, t);
            case 'inegalite': return verifInegalite(v, t);
            case 'egalite': return verifEgalite(v, t);
            case 'liste': return verifListe(v, t);
            case 'regex': return verifRegex(v, t);
            default: return norm(v).toLowerCase() === norm(t.dataset.rep).toLowerCase() ? R.ok() : R.faux();
        }
    }

    /* ---------- Aperçu : ce que l'élève tape, écrit en maths ----------
       3/4 -> fraction, (2x+1)/(3) -> fraction, √(2) -> racine, 10^(-3) -> puissance, () vide -> case □ */
    var SYMB = { '∞': '\\infty ', '≤': '\\leqslant ', '≥': '\\geqslant ', '∪': '\\cup ', '∩': '\\cap ', '∅': '\\emptyset ', 'π': '\\pi ',
        '×': '\\times ', '*': '\\times ', '∈': '\\in ', '∉': '\\notin ', '⊂': '\\subset ', '≠': '\\neq ', '≈': '\\approx ', '±': '\\pm ',
        '⟺': '\\Longleftrightarrow ', '⟹': '\\Longrightarrow ', ';': ';\\,', '…': '\\dots ', '%': '\\%', '{': '\\{', '}': '\\}',
        'ℕ': '\\N ', 'ℤ': '\\Z ', '𝔻': '\\D ', 'ⅅ': '\\D ', 'ℚ': '\\Q ', 'ℝ': '\\R ', '°': '^{\\circ}', ' ': '\\ ', '\\': '\\backslash ',
        '−': '-', '–': '-', '#': '\\#', '$': '\\$', '&': '\\&', '_': '\\_', '~': '\\sim ' };
    function versTex(s) {
        s = String(s).replace(/<=/g, '≤').replace(/>=/g, '≥');
        var i = 0;
        function groupe() {            // lit jusqu'à « ) » ou la fin : liste d'atomes
            var at = [];
            while (i < s.length && s[i] !== ')') {
                var c = s[i], m;
                if (c === '(') { i++; var g = groupe(); if (s[i] === ')') i++; at.push({ g: g }); }
                else if ((m = /^\d+([,.]\d+)?/.exec(s.slice(i)))) { at.push({ t: m[0].replace(/[,.]/, '{,}') }); i += m[0].length; }
                else if (/[a-zA-Z]/.test(c)) { at.push({ t: c }); i++; }
                else { at.push({ op: c }); i++; }
            }
            return at;
        }
        function texte(at) {            // atome -> TeX (seul) ; ent : sans parenthèses (numérateur, racine, exposant)
            if (!at) return '\\square';
            if (at.g) return at.g.length ? rendu(at.g) : '\\square';
            if (at.t) return at.t;
            return SYMB[at.op] != null ? SYMB[at.op] : at.op;
        }
        function avecPar(at) { return at && at.g ? '\\left(' + texte(at) + '\\right)' : texte(at); }
        function rendu(at) {
            var out = [];               // éléments { tex, atome }
            for (var k = 0; k < at.length; k++) {
                var a = at[k];
                if (a.op === '√') {
                    var r = at[k + 1]; k++;
                    var x = '\\sqrt{' + texte(r) + '}';
                    out.push({ tex: x, atome: true, brut: r });
                    continue;
                }
                if ((a.op === '^' || a.op === '²' || a.op === '³') && out.length) {
                    var base = out.pop(), exp;
                    if (a.op === '^') { exp = texte(at[k + 1]); k++; } else exp = a.op === '²' ? '2' : '3';
                    out.push({ tex: '{' + base.tex + '}^{' + exp + '}', atome: true });
                    continue;
                }
                if (a.op === '/' && out.length && out[out.length - 1].atome) {
                    var num = out.pop(), den = at[k + 1]; k++;
                    var d = den, denTex;
                    if (den && den.op === '√') { denTex = '\\sqrt{' + texte(at[k + 1]) + '}'; k++; }
                    else denTex = texte(d);
                    while (at[k + 1] && (at[k + 1].op === '^' || at[k + 1].op === '²' || at[k + 1].op === '³')) {
                        var o = at[k + 1]; k++;
                        if (o.op === '^') { denTex = '{' + denTex + '}^{' + texte(at[k + 1]) + '}'; k++; } else denTex = '{' + denTex + '}^{' + (o.op === '²' ? 2 : 3) + '}';
                    }
                    out.push({ tex: '\\dfrac{' + (num.brut ? texte(num.brut) : num.tex) + '}{' + denTex + '}', atome: true });
                    continue;
                }
                if (a.g) { out.push({ tex: avecPar(a), atome: true, brut: a }); continue; }
                out.push({ tex: texte(a), atome: !!a.t });
            }
            return out.map(function (o) { return o.tex; }).join('');
        }
        try { var g = groupe(); while (i < s.length) { i++; g = g.concat(groupe()); } return rendu(g); } catch (e) { return ''; }
    }

    /* ---------- Champ maths : saisie « comme sur le papier » ----------
       Fraction empilée, racine dont la barre s'étire, exposant surélevé, valeur absolue, cases vides en
       pointillés ; curseur au clic, flèches ←→↑↓, ⌫. La valeur reste du texte ((3)/(4), √(2), 10^(n), |x|),
       compris par la vérification, l'enregistrement et la vue prof comme avant.
       Modèle : ligne = [élément] ; élément = { c: '3' } ou { k: 'frac'|'sqrt'|'pow'|'abs', s: [ligne…] }. */
    var CM_OPS = '+-×=<>≤≥≈≠±⟺⟹∈∉⊂∪∩';
    var CM_REL = '=<>≤≥≈≠⟺⟹∈∉⊂';
    function cmOperande(it) { return it && (it.k ? it.k !== 'pow' : /[\w,.π∞]/.test(it.c)); }
    // début de l'opérande juste avant l'indice i (numérateur pris par « / »)
    function cmDebutOperande(row, i) {
        var j = i;
        while (j > 0 && row[j - 1].k === 'pow') j--;
        if (j > 0 && row[j - 1].c === ')') {              // groupe entre parenthèses
            var prof = 0;
            for (var m = j - 1; m >= 0; m--) {
                if (row[m].c === ')') prof++;
                else if (row[m].c === '(' && --prof === 0) return m;
            }
            return j;
        }
        if (j > 0 && row[j - 1].k) return j - 1;
        while (j > 0 && cmOperande(row[j - 1]) && !row[j - 1].k) j--;
        return j;
    }
    // texte -> modèle (accepte aussi les anciennes saisies : 3/4, (2x+1)/(3), √2, 10^(-3), x², |x|)
    function cmLire(s) {
        s = String(s || '').replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/\*/g, '×').replace(/[−–]/g, '-');
        var i = 0;
        function suite(stop) {
            var row = [];
            while (i < s.length && stop.indexOf(s[i]) < 0) {
                var c = s[i];
                if (c === '(') { i++; var g = suite(')'); if (s[i] === ')') i++; row.push({ k: 'grp', s: [g] }); }
                else if (c === '√') { i++; row.push({ k: 'sqrt', s: [operande()] }); }
                else if (c === '^') { i++; row.push({ k: 'pow', s: [operande()] }); }
                else if (c === '²' || c === '³') { i++; row.push({ k: 'pow', s: [[{ c: c === '²' ? '2' : '3' }]] }); }
                else if (c === '|') { i++; var a = suite('|)'); if (s[i] === '|') i++; row.push({ k: 'abs', s: [a] }); }
                else if (c === '/') {
                    i++;
                    var j = row.length;
                    while (j > 0 && row[j - 1].k === 'pow') j--;
                    if (j > 0 && (row[j - 1].k === 'grp' || row[j - 1].k)) j--;
                    else while (j > 0 && !row[j - 1].k && cmOperande(row[j - 1])) j--;
                    var num = row.splice(j);
                    if (num.length === 1 && num[0].k === 'grp') num = num[0].s[0];
                    var den = operande();
                    while (s[i] === '^' || s[i] === '²' || s[i] === '³') {
                        if (s[i] === '^') { i++; den.push({ k: 'pow', s: [operande()] }); }
                        else { den.push({ k: 'pow', s: [[{ c: s[i] === '²' ? '2' : '3' }]] }); i++; }
                    }
                    row.push({ k: 'frac', s: [num, den] });
                }
                else { row.push({ c: c }); i++; }
            }
            return row;
        }
        function operande() {
            var m;
            if (s[i] === '(') { i++; var g = suite(')'); if (s[i] === ')') i++; return g; }
            if (s[i] === '√') { i++; return [{ k: 'sqrt', s: [operande()] }]; }
            if ((m = /^-?[\d,.]+/.exec(s.slice(i))) || (m = /^[a-zA-Zπ]/.exec(s.slice(i)))) {
                i += m[0].length; return m[0].split('').map(function (c) { return { c: c }; });
            }
            return [];
        }
        function aplatir(row) {
            var out = [];
            row.forEach(function (it) {
                if (it.k === 'grp') { out.push({ c: '(' }); out = out.concat(aplatir(it.s[0])); out.push({ c: ')' }); }
                else { if (it.k) it.s = it.s.map(aplatir); out.push(it); }
            });
            return out;
        }
        var row = suite('');
        while (i < s.length) { row.push({ c: s[i] }); i++; row = row.concat(suite('')); }
        return aplatir(row);
    }
    function cmEcrire(row) {
        return row.map(function (it) {
            if (!it.k) return it.c;
            var a = cmEcrire(it.s[0]);
            if (it.k === 'frac') return '(' + a + ')/(' + cmEcrire(it.s[1]) + ')';
            if (it.k === 'sqrt') return '√(' + a + ')';
            if (it.k === 'pow') return '^(' + a + ')';
            return '|' + a + '|';
        }).join('');
    }

    // opts.texte : zone de rédaction (phrases, espaces, retours à la ligne, maths au milieu du texte)
    function champMaths(valeurInitiale, opts) {
        var prose = !!(opts && opts.texte);
        var racine = cmLire(valeurInitiale), cur = { row: racine, i: racine.length }, actif = false, texte = cmEcrire(racine);
        var boite = el('span', 'cg-champ cm-champ' + (prose ? ' cm-texte' : ''));
        var saisie = el('input', 'cm-saisie');
        saisie.type = 'text'; saisie.autocomplete = 'off'; saisie.spellcheck = false;
        saisie.setAttribute('autocapitalize', 'off'); saisie.setAttribute('autocorrect', 'off');
        var vue = el('span', 'cm-vue'); vue.setAttribute('aria-hidden', 'true');
        boite.appendChild(vue); boite.appendChild(saisie);
        Object.defineProperty(boite, 'value', { get: function () { return texte; },
            set: function (v) { racine = cmLire(v); cur = { row: racine, i: racine.length }; texte = cmEcrire(racine); dessiner(); } });
        boite.focus = function () { saisie.focus(); };
        boite.blur = function () { saisie.blur(); };

        // parent d'une ligne : { row, it, s } (recalculé à chaque dessin)
        function parent(row) { return row.par || null; }
        function indice(p) { return p.row.indexOf(p.it); }
        function vide(it) { return it.s.every(function (r) { return !r.length; }); }

        function changer() {
            var t = cmEcrire(racine);
            dessiner();
            if (t !== texte) { texte = t; boite.dispatchEvent(new Event('input', { bubbles: true })); }
        }
        function inserer(it) { cur.row.splice(cur.i, 0, it); cur.i++; }
        function noeud(k, n) {
            var it = { k: k, s: [] };
            for (var m = 0; m < n; m++) it.s.push([]);
            cur.row.splice(cur.i, 0, it);
            cur = { row: it.s[0], i: 0 };
            return it;
        }
        function fraction(prendre) {
            var j = prendre ? cmDebutOperande(cur.row, cur.i) : cur.i;
            var num = cur.row.splice(j, cur.i - j);
            if (num.length > 1 && num[0].c === '(' && num[num.length - 1].c === ')') num = num.slice(1, -1);
            cur.i = j;
            var it = noeud('frac', 2);
            it.s[0] = num;
            cur = num.length ? { row: it.s[1], i: 0 } : { row: it.s[0], i: 0 };
        }
        function car(c) {
            if (c === '/' || c === '÷') return fraction(true);
            if (c === '^') return noeud('pow', 1);
            if (c === '²' || c === '³') return inserer({ k: 'pow', s: [[{ c: c === '²' ? '2' : '3' }]] });
            if (c === '√') return noeud('sqrt', 1);
            if (c === '|') return noeud('abs', 1);
            if (c === '*') c = '×';
            if (c === '−' || c === '–') c = '-';
            if (c === '\r') return;
            if (prose) { if (c === '\t') c = ' '; }
            else { if (c === '.') c = ','; if (/\s/.test(c)) return; }
            if (prose && c === '>' && cur.i >= 2 && cur.row[cur.i - 1].c === '=' && cur.row[cur.i - 2].c === '<') {   // « <=> » tapé au clavier
                cur.row.splice(cur.i - 2, 2); cur.i -= 2; c = '⟺';
            }
            if (prose && c === '⟺' && cur.row === racine) {
                // mode équations : chaque ⟺ commence une nouvelle ligne (alignée avec le ⟺ du dessus, voir ligne())
                while (cur.i > 0 && cur.row[cur.i - 1].c === ' ') { cur.row.splice(cur.i - 1, 1); cur.i--; }
                if (cur.i > 0 && cur.row[cur.i - 1].c !== '\n') inserer({ c: '\n' });
            }
            inserer({ c: c });
        }
        function sortir(apres) {
            var p = parent(cur.row);
            if (!p) return false;
            cur = { row: p.row, i: indice(p) + (apres ? 1 : 0) };
            return true;
        }
        function gauche() {
            if (cur.i > 0) {
                var it = cur.row[cur.i - 1];
                if (it.k) { var r = it.s[it.s.length - 1]; cur = { row: r, i: r.length }; } else cur.i--;
                return;
            }
            var p = parent(cur.row);
            if (p && p.s > 0) { var r2 = p.it.s[p.s - 1]; cur = { row: r2, i: r2.length }; }
            else sortir(false);
        }
        function droite() {
            if (cur.i < cur.row.length) {
                var it = cur.row[cur.i];
                if (it.k) cur = { row: it.s[0], i: 0 }; else cur.i++;
                return;
            }
            var p = parent(cur.row);
            if (p && p.s < p.it.s.length - 1) cur = { row: p.it.s[p.s + 1], i: 0 };
            else sortir(true);
        }
        function vertical(haut) {
            for (var r = cur.row; r && r.par; r = r.par.row) {
                var p = r.par;
                if (p.it.k === 'frac' && p.s === (haut ? 1 : 0)) {
                    var dest = p.it.s[haut ? 0 : 1];
                    cur = { row: dest, i: Math.min(dest.length, r === cur.row ? cur.i : dest.length) };
                    return true;
                }
            }
            return false;
        }
        function effacer() {
            if (cur.i > 0) {
                var it = cur.row[cur.i - 1];
                if (!it.k || vide(it)) { cur.row.splice(cur.i - 1, 1); cur.i--; }
                else gauche();
                return;
            }
            var p = parent(cur.row);
            if (!p) return;
            var j = indice(p), n = p.it;
            if (vide(n)) { p.row.splice(j, 1); cur = { row: p.row, i: j }; return; }
            if (p.s > 0) { var r = n.s[p.s - 1]; cur = { row: r, i: r.length }; return; }
            // début de la première case : on défait l'élément en gardant son contenu (fraction : si une seule case est remplie)
            if (n.k === 'frac' && n.s[0].length && n.s[1].length) { cur = { row: p.row, i: j }; return; }
            var contenu = n.s[0].concat(n.s[1] || []);
            p.row.splice.apply(p.row, [j, 1].concat(contenu));
            cur = { row: p.row, i: j };
        }
        function supprimer() {
            if (cur.i < cur.row.length) {
                var it = cur.row[cur.i];
                if (!it.k || vide(it)) cur.row.splice(cur.i, 1); else droite();
            }
        }
        // case vide suivante (fraction, racine, exposant…), sinon la fin
        function caseSuivante() {
            var arrets = [];
            (function parcourir(row) {
                for (var j = 0; j <= row.length; j++) {
                    arrets.push({ row: row, i: j });
                    if (j < row.length && row[j].k) row[j].s.forEach(parcourir);
                }
            })(racine);
            var k = arrets.findIndex(function (a) { return a.row === cur.row && a.i === cur.i; });
            for (var n = 1; n <= arrets.length; n++) {
                var a = arrets[(k + n) % arrets.length];
                if (!a.row.length && a.row !== cur.row) { cur = a; return; }
            }
            cur = { row: racine, i: racine.length };
        }

        // touche du clavier maths
        boite.touche = function (k) {
            if (k.a === 'gauche') gauche();
            else if (k.a === 'droite') droite();
            else if (k.a === 'case') caseSuivante();
            else if (k.a === 'efface') effacer();
            else if (k.a === 'tout') { racine.length = 0; cur = { row: racine, i: 0 }; }
            else if (k.t === '()/()') fraction(false);
            else if (k.t === '√()') noeud('sqrt', 1);
            else if (k.t === '^()') noeud('pow', 1);
            else if (k.t === '||') noeud('abs', 1);
            else if (k.t === '()') { inserer({ c: '(' }); cur.row.splice(cur.i, 0, { c: ')' }); }
            else String(k.t).split('').forEach(car);
            changer();
        };

        // ---- dessin ----
        var curseurEl = null;
        function lettre(it) { return it && !it.k && /[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ'’]/.test(it.c); }
        function espace(it) { return !it || (!it.k && /\s/.test(it.c)); }
        // racine en mode rédaction : mots insécables, retour à la ligne aux espaces
        function ligne(row, classe, enProse) {
            var sp = el('span', 'cm-ligne' + (classe ? ' ' + classe : '') + (enProse ? ' cm-prose' : '') + (row.length ? '' : ' cm-vide'));
            sp._row = row;
            var elems = [], mot = null;
            // mode équations : lignes qui commencent par ⟺ (colonne des ⟺) et ligne de départ juste au-dessus (décalée d'autant)
            var tetes = {}, retraits = {};
            if (enProse && classe === 'cm-racine') {
                var debuts = [0];
                row.forEach(function (it, j) { if (it.c === '\n') debuts.push(j + 1); });
                debuts.forEach(function (d, n) {
                    if (row[d] && row[d].c === '⟺') tetes[d] = true;
                    else if (debuts[n + 1] != null && row[debuts[n + 1]] && row[debuts[n + 1]].c === '⟺') retraits[d] = true;
                });
            }
            row.forEach(function (it, j) {
                var e, prec = row[j - 1], suiv = row[j + 1];
                if (retraits[j]) { mot = null; sp.appendChild(el('span', 'cm-equiv-retrait')); }
                if (it.k) it.s.forEach(function (r, s) { r.par = { row: row, it: it, s: s }; });
                if (!it.k) {
                    var c = it.c;
                    if (c === '\n') e = el('br');
                    else if (tetes[j]) e = el('span', 'cm-c cm-equiv-tete', c);
                    else {
                        e = el('span', 'cm-c', c === '-' ? '−' : c);
                        if (c === ' ') e.className += ' cm-espace';
                        else if (/[a-zA-Z]/.test(c)) {
                            if (!enProse || (!lettre(prec) && !lettre(suiv))) e.className += c === 'x' ? ' cm-x' : ' cm-var';
                        }
                        else if (c === '(' || c === ')') e.className += ' cm-par';
                        else if (c === ';') e.className += enProse ? '' : ' cm-pv';
                        else if (CM_OPS.indexOf(c) >= 0 && !(enProse && (espace(prec) || espace(suiv)))) {
                            var unaire = !prec || (!prec.k && (CM_OPS.indexOf(prec.c) >= 0 || '([;'.indexOf(prec.c) >= 0));
                            if (CM_REL.indexOf(c) >= 0) e.className += prec ? ' cm-rel' : '';
                            else if (!unaire) e.className += ' cm-bin';
                        }
                    }
                } else if (it.k === 'frac') {
                    e = el('span', 'cm-frac');
                    e.appendChild(ligne(it.s[0], 'cm-num')); e.appendChild(ligne(it.s[1], 'cm-den'));
                } else if (it.k === 'sqrt') {
                    e = el('span', 'cm-rac');
                    e.innerHTML = '<svg class="cm-rac-signe" viewBox="0 0 10 30" preserveAspectRatio="none" aria-hidden="true">' +
                        '<path d="M0.5,18 L2.6,16 L5.4,28.5 L9.6,1 L10,1" vector-effect="non-scaling-stroke"/></svg>';
                    e.appendChild(ligne(it.s[0], 'cm-rac-contenu'));
                } else if (it.k === 'pow') {
                    e = el('span', 'cm-exp');
                    e.appendChild(ligne(it.s[0]));
                } else {
                    e = el('span', 'cm-abs');
                    e.appendChild(ligne(it.s[0]));
                }
                e._i = j;
                elems.push(e);
                if (enProse && !it.k && /\s/.test(it.c)) { mot = null; sp.appendChild(e); }
                else if (enProse) { if (!mot) { mot = el('span', 'cm-mot'); sp.appendChild(mot); } mot.appendChild(e); }
                else sp.appendChild(e);
            });
            sp._elems = elems;
            if (actif && cur.row === row) {
                curseurEl = el('span', 'cm-curseur');
                var apres = elems[cur.i], dernier = elems[elems.length - 1];
                if (apres) apres.parentNode.insertBefore(curseurEl, apres);
                else if (dernier && dernier.tagName !== 'BR') dernier.parentNode.appendChild(curseurEl);
                else sp.appendChild(curseurEl);
                sp.classList.add('cm-ici');
            }
            return sp;
        }
        function dessiner() {
            curseurEl = null;
            racine.par = null;
            vue.innerHTML = '';
            vue.appendChild(ligne(racine, 'cm-racine', prose));
            boite.classList.toggle('cm-rempli', racine.length > 0);
            ajusterParentheses();
            if (curseurEl) { curseurEl.style.animation = 'none'; void curseurEl.offsetWidth; curseurEl.style.animation = ''; }
        }
        // parenthèses aussi hautes que ce qu'elles entourent (une fraction, par exemple)
        function ajusterParentheses() {
            vue.querySelectorAll('.cm-ligne').forEach(function (sp) {
                var pile = [], enfants = sp._elems || [];
                enfants.forEach(function (e, n) {
                    if (!e.classList.contains('cm-par')) return;
                    if (e.textContent === '(') { pile.push(n); return; }
                    if (!pile.length) return;
                    var a = pile.pop(), h = 0;
                    [enfants[a], e].forEach(function (p) { p.style.transform = ''; p.classList.remove('cm-grande'); });
                    var base = e.getBoundingClientRect().height;
                    for (var m = a + 1; m < n; m++) h = Math.max(h, enfants[m].getBoundingClientRect().height);
                    if (base && h > base * 1.15) {
                        var f = Math.min(3.2, h / base * 1.02);
                        [enfants[a], e].forEach(function (p) { p.style.transform = 'scaleY(' + f.toFixed(2) + ')'; p.classList.add('cm-grande'); });
                    }
                });
            });
        }

        // ---- souris, doigt, stylet : curseur à l'endroit touché ----
        function placer(ev) {
            var cible = ev.target, sp = null;
            for (var n = cible; n && n !== boite; n = n.parentNode) if (n._row) { sp = n; break; }
            if (!sp) sp = vue.firstChild;
            var els = (sp._elems || []).filter(function (e) { return e.tagName !== 'BR'; });
            if (!els.length) { cur = { row: sp._row, i: sp._row.length }; return; }
            var rects = els.map(function (e) { return e.getBoundingClientRect(); }), y = ev.clientY;
            // la ligne visée : celle qui contient le clic, sinon la plus proche
            var ref = -1, dmin = Infinity;
            rects.forEach(function (r, k) {
                var d = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
                if (d < dmin) { dmin = d; ref = k; }
            });
            var milieu = (rects[ref].top + rects[ref].bottom) / 2;
            var ligneEls = [];
            els.forEach(function (e, k) { if (rects[k].top <= milieu && rects[k].bottom >= milieu) ligneEls.push(k); });
            var i = els[ligneEls[ligneEls.length - 1]]._i + 1;
            for (var m = 0; m < ligneEls.length; m++) {
                var r = rects[ligneEls[m]];
                if (ev.clientX < r.left + r.width / 2) { i = els[ligneEls[m]]._i; break; }
            }
            cur = { row: sp._row, i: i };
        }
        boite.addEventListener('mousedown', function (ev) { if (ev.target !== saisie) ev.preventDefault(); });
        boite.addEventListener('click', function (ev) { placer(ev); if (document.activeElement !== saisie) saisie.focus(); dessiner(); });

        // ---- clavier de l'ordinateur ou de la tablette ----
        function lireSaisie() {
            var v = saisie.value;
            saisie.value = '';
            if (!v) return;
            Array.from(v).forEach(car);
            changer();
        }
        saisie.addEventListener('input', function (ev) { ev.stopPropagation(); if (!ev.isComposing) lireSaisie(); });
        saisie.addEventListener('compositionend', lireSaisie);
        saisie.addEventListener('keydown', function (ev) {
            var t = { ArrowLeft: gauche, ArrowRight: droite, Backspace: effacer, Delete: supprimer,
                ArrowUp: function () { vertical(true); }, ArrowDown: function () { vertical(false); },
                Home: function () { cur = { row: racine, i: 0 }; }, End: function () { cur = { row: racine, i: racine.length }; } }[ev.key];
            if (prose && ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); ev.stopPropagation(); car('\n'); changer(); return; }
            if (!t || ev.isComposing) return;
            ev.preventDefault();
            t(); changer();
        });
        saisie.addEventListener('focus', function () { actif = true; boite.classList.add('cm-actif'); dessiner(); boite.dispatchEvent(new Event('focus')); });
        saisie.addEventListener('blur', function () { actif = false; boite.classList.remove('cm-actif'); dessiner(); boite.dispatchEvent(new Event('blur')); });

        // mesuré seulement une fois affiché (sous-onglet caché, champ pas encore dans la page)
        if (window.ResizeObserver) new ResizeObserver(function () { if (boite.offsetWidth) ajusterParentheses(); }).observe(boite);
        dessiner();
        return boite;
    }

    /* ---------- Clavier maths : en bas de l'écran ou en colonne à droite (bascule mémorisée) ----------
       Trois onglets : « Pour cette réponse » (touches utiles pour le trou, puis pavé de chiffres), « Symboles », « Lettres ».
       Touches utiles : data-touches="[ ] ; -∞ +∞" sur le trou (séparées par des espaces ; frac, rac, carre, puis,
       abs, par pour les touches à cases), sinon UTILES[type]. data-approx ajoute ≈.
       Touche { t, c } : t inséré, curseur placé à c caractères du début (cases à remplir) ; une sélection
       est mise dans la première case (sélectionner 3, puis fraction -> (3)/()). */
    var CHIFFRES = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', ',', { t: '-', l: '−' }];
    // clavier en bas (une seule rangée) : chiffres dans l'ordre croissant, pas en pavé de calculatrice
    var CHIFFRES_LIGNE = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', ',', { t: '-', l: '−' }];
    var FRAC = { t: '()/()', c: 1, tex: '\\dfrac{\\square}{\\square}', titre: 'Fraction', large: true };
    var RAC = { t: '√()', c: 2, tex: '\\sqrt{\\square}', titre: 'Racine carrée' };
    var CARRE = { t: '²', tex: '\\square^2', titre: 'Au carré' };
    var PUIS = { t: '^()', c: 2, tex: '\\square^{n}', titre: 'Puissance' };
    var ABS = { t: '||', c: 1, tex: '|\\square|', titre: 'Valeur absolue' };
    var PAR = { t: '()', c: 1, l: '( )', titre: 'Parenthèses' };
    var MOINS_INF = { t: '-∞', l: '−∞' }, APPROX = { t: '≈', titre: 'Environ égal (valeur arrondie)' };
    var UTILES = {
        nombre: [FRAC, RAC, CARRE, PAR, 'π'],
        intervalle: ['[', ']', ';', MOINS_INF, '+∞'],
        inegalite: ['x', '<', '≤', '>', '≥'],
        egalite: [FRAC, RAC, CARRE, PUIS, PAR, ABS, { t: '×', titre: 'Fois' }, '+', '='],
        liste: [';', FRAC, RAC],
        regex: ['…', FRAC, APPROX],
        texte: [{ t: '⟺', titre: 'Équivaut à (passe à la ligne, aligné avec le ⟺ du dessus)' }, '<', '≤', '>', '≥', '=', '≠', FRAC, RAC, CARRE, PAR]
    };
    var NOMMEES = { frac: FRAC, rac: RAC, carre: CARRE, puis: PUIS, abs: ABS, par: PAR, '-∞': MOINS_INF,
        '-': { t: '-', l: '−', titre: 'Moins' }, '×': { t: '×', titre: 'Fois' }, '≈': APPROX };
    function touchesUtiles(champ) {
        var liste = champ.dataset.touches
            ? champ.dataset.touches.split(/\s+/).filter(Boolean).map(function (t) { return NOMMEES[t] || t; })
            : (UTILES[champ.dataset.clavier] || UTILES.nombre).slice();
        if (champ.dataset.approx && liste.indexOf(APPROX) < 0) liste.push(APPROX);
        return liste;
    }
    var SYMBOLES = ['∈', '∉', '⊂', '∩', '∪', '∅', 'ℕ', 'ℤ', '𝔻', 'ℚ', 'ℝ', '[', ']', ';', '{', '}',
        '<', '≤', '>', '≥', '=', '≠', '≈', '±', '∞', { t: '-∞', l: '−∞' }, '+∞', '⟺', '⟹', '…', '%', '°', FRAC, RAC, CARRE, PUIS, ABS, 'π'];
    var LETTRES = ['x', 'y', 'z', 'a', 'b', 'c', 'd', 'k', 'n', 'p', 'q', 'r', 't', 'A', 'B', 'C', 'D', 'E', 'I', 'J', 'M', 'O'];
    var clavier = null, cible = null;
    var TACTILE = !!(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches);

    function installerClavier() {
        var bouton = el('button', 'cg-bouton-clavier'); bouton.type = 'button';
        bouton.innerHTML = '<span aria-hidden="true">⌨︎</span> Clavier maths';
        bouton.setAttribute('aria-expanded', 'false');
        var pave = el('div', 'cg-pave'); pave.hidden = true;
        pave.setAttribute('role', 'group'); pave.setAttribute('aria-label', 'Clavier maths');
        var croix = el('button', 'cg-pave-croix', '✕'); croix.type = 'button';   // croix de fermeture façon fenêtre du Mac
        croix.title = 'Fermer le clavier'; croix.setAttribute('aria-label', 'Fermer le clavier');
        croix.onclick = function () { appuyer({ a: 'fermer' }); };
        var tete = el('div', 'cg-pave-onglets'); pave.appendChild(tete);
        tete.appendChild(croix);   // dans la ligne d'onglets : toujours visible en mode bas (en colonne, elle reste en haut à gauche)
        var MODE_CLE = 'cours-gc:clavier-mode', mode = 'cote';
        try { mode = localStorage.getItem(MODE_CLE) || 'cote'; } catch (e) {}
        document.body.classList.toggle('cg-clavier-cote', mode === 'cote');
        var touches = el('div', 'cg-touches'); pave.appendChild(touches);
        var actions = el('div', 'cg-actions'); pave.appendChild(actions);
        var ONGLETS = [{ id: 'jeu', l: 'Pour cette réponse' }, { id: 'symboles', l: 'Symboles' }, { id: 'lettres', l: 'Lettres' }];
        var ongletActif = 'jeu', jeuActuel = 'nombre';
        ONGLETS.forEach(function (o) {
            var b = el('button', 'cg-pave-onglet', o.l); b.type = 'button'; b.dataset.id = o.id;
            b.onclick = function () { ongletActif = o.id; dessiner(); };
            tete.appendChild(b);
        });
        var bMode = el('button', 'cg-pave-mode'); bMode.type = 'button';
        // clavier en bas (choisi, ou forcé par un écran étroit / un fort zoom) : version compacte,
        // sans bandeau d'actions, une ligne de touches par groupe
        function compact() { return mode !== 'cote' || innerWidth < 520; }
        var etaitCompact = null;
        function majCompact() {
            var c = compact();
            document.body.classList.toggle('cg-clavier-compact', c);
            if (etaitCompact !== null && c !== etaitCompact && !pave.hidden) dessiner();
            etaitCompact = c;
        }
        addEventListener('resize', majCompact);
        function majMode() {
            document.body.classList.toggle('cg-clavier-cote', mode === 'cote');
            majCompact();
            bMode.textContent = mode === 'cote' ? '⬇︎ Clavier en bas' : '➡︎ Clavier à droite';
            bMode.title = mode === 'cote' ? 'Mettre le clavier en bas de l\'écran' : 'Mettre le clavier en colonne à droite';
        }
        bMode.onclick = function () {
            mode = mode === 'cote' ? 'bas' : 'cote';
            try { localStorage.setItem(MODE_CLE, mode); } catch (e) {}
            var a = ancre(); majMode(); retablir(a); setTimeout(visible, 50);
        };
        majMode();
        tete.appendChild(bMode);
        /* loupes − / + du clavier (vue épurée seulement, 06/12/2026), indépendantes de celles de la page (site.js) :
           CSS zoom sur le pavé ; en colonne, largeur visible = colonne × zoom, au plus 45 % de l'écran
           (--cg-pave-larg, posée ici en px écran, que le CSS redivise par le zoom pour la largeur du pavé) */
        var ZOOM_CLE = 'cours-gc:clavier-zoom', ZOOMS = [1, 1.25, 1.5, 1.75, 2], iZoom = 0;
        try { iZoom = Math.max(0, ZOOMS.indexOf(+localStorage.getItem(ZOOM_CLE))); } catch (e) {}
        var zGroupe = el('span', 'cg-pave-zoom'), zMoins, zPlus;
        [-1, 1].forEach(function (s) {
            var b = el('button', 'cg-pave-loupe'); b.type = 'button';
            b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3L20.5 20.5"/><path d="M7.5 10.5h6' + (s > 0 ? 'M10.5 7.5v6' : '') + '"/></svg>';
            b.onclick = function () { var a = ancre(); zoomClavier(iZoom + s); retablir(a); setTimeout(visible, 50); };
            zGroupe.appendChild(b);
            if (s < 0) zMoins = b; else zPlus = b;
        });
        function largeurColonne() {
            var z = document.documentElement.classList.contains('accessibilite') ? ZOOMS[iZoom] : 1;
            var cote = Math.min(300, Math.max(210, innerWidth * 0.18));
            document.body.style.setProperty('--cg-pave-larg', Math.round(Math.min(cote * z, Math.max(cote, innerWidth * 0.45))) + 'px');
        }
        function zoomClavier(i) {
            iZoom = Math.max(0, Math.min(ZOOMS.length - 1, i));
            var z = ZOOMS[iZoom], pc = Math.round(z * 100) + ' %';
            document.body.style.setProperty('--cg-pave-zoom', z);
            try { localStorage.setItem(ZOOM_CLE, z === 1 ? '' : String(z)); } catch (e) {}
            zMoins.disabled = iZoom === 0; zPlus.disabled = iZoom === ZOOMS.length - 1;
            zMoins.title = 'Clavier plus petit (' + pc + ')'; zPlus.title = 'Clavier plus grand (' + pc + ')';
            zMoins.setAttribute('aria-label', zMoins.title); zPlus.setAttribute('aria-label', zPlus.title);
            largeurColonne();
        }
        zoomClavier(iZoom);
        addEventListener('resize', largeurColonne);
        tete.appendChild(zGroupe);
        [{ a: 'gauche', l: '◀', titre: 'Curseur à gauche' }, { a: 'droite', l: '▶', titre: 'Curseur à droite' },
         { a: 'case', l: '⇥ Case suivante', titre: 'Aller à la case vide suivante (fraction, racine…)' },
         { a: 'efface', l: '⌫ Effacer', titre: 'Effacer' }, { a: 'tout', l: 'Tout effacer', titre: 'Effacer toute la réponse' },
         { a: 'valider', l: '✓ Vérifier', titre: 'Vérifier ma réponse' }, { a: 'fermer', l: 'Fermer', titre: 'Fermer le clavier' }].forEach(function (k) {
            var b = el('button', 'act act-' + k.a + (k.a === 'valider' ? ' valider' : ''), k.l); b.type = 'button'; b.title = k.titre;
            b.onclick = function () { appuyer(k); };
            actions.appendChild(b);
        });
        pave.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
        document.body.appendChild(pave);
        document.body.appendChild(bouton);
        function dessiner() {
            tete.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === ongletActif ? 'true' : 'false'); });
            touches.innerHTML = '';
            touches.classList.toggle('cg-jeu', ongletActif === 'jeu');
            if (ongletActif !== 'jeu') {
                (ongletActif === 'symboles' ? SYMBOLES : LETTRES).forEach(function (k) { touches.appendChild(touche(k)); });
                return;
            }
            var utiles = cible ? touchesUtiles(cible) : UTILES.nombre, chiffres = CHIFFRES;
            if (compact()) {   // plus de bandeau d'actions : « case suivante » et « effacer » rejoignent les touches
                utiles = utiles.concat([{ a: 'case', l: '⇥', titre: 'Case suivante (fraction, racine…)' }]);
                chiffres = CHIFFRES_LIGNE.concat([{ a: 'efface', l: '⌫', titre: 'Effacer' }]);
            }
            [{ l: 'Pour cette case', c: 'cg-utiles', liste: utiles },
             { l: 'Chiffres', c: 'cg-chiffres', liste: chiffres }].forEach(function (g) {
                var bloc = el('div', 'cg-groupe-touches ' + g.c);
                bloc.appendChild(el('div', 'cg-groupe-titre', g.l));
                var grille = el('div', 'cg-grille'); bloc.appendChild(grille);
                g.liste.forEach(function (k) { grille.appendChild(touche(k)); });
                touches.appendChild(bloc);
            });
        }
        function touche(k) {
            if (typeof k === 'string') k = { t: k };
            var b = el('button', k.large ? 'large' : null); b.type = 'button';
            if (k.tex) b.innerHTML = tex(k.tex); else b.textContent = k.l || k.t;
            b.setAttribute('aria-label', k.titre || k.l || k.t);
            if (k.titre) b.title = k.titre;
            b.onclick = function () { appuyer(k); };
            return b;
        }
        function appuyer(k) {
            if (k.a === 'fermer') return basculer(false);
            var c = cible;
            if (!c || c.disabled) return;
            if (k.a === 'valider') { c.dispatchEvent(new CustomEvent('cg-valider')); return; }
            if (c.touche) { c.touche(k); c.focus(); return; }
            var v = c.value, a = c.selectionStart, b = c.selectionEnd;
            if (a == null || (document.activeElement !== c && a === 0 && b === 0)) a = b = v.length;
            if (k.a === 'gauche') a = b = Math.max(0, a === b ? a - 1 : a);
            else if (k.a === 'droite') a = b = Math.min(v.length, a === b ? b + 1 : b);
            else if (k.a === 'case') {
                var j = v.indexOf('()', b), j2 = v.indexOf('||', b);
                if (j < 0 || (j2 >= 0 && j2 < j)) j = j2;
                if (j < 0) j = v.indexOf('()') >= 0 ? v.indexOf('()') : v.length - 1;
                a = b = Math.min(v.length, j + 1);
            } else {
                if (k.a === 'efface') { if (a === b && a > 0) a--; c.value = v.slice(0, a) + v.slice(b); b = a; }
                else if (k.a === 'tout') { c.value = ''; a = b = 0; }
                else if (k.c != null && a !== b) {
                    // sélection mise dans la première case, curseur dans la case suivante
                    var ins = k.t.slice(0, k.c) + v.slice(a, b) + k.t.slice(k.c);
                    c.value = v.slice(0, a) + ins + v.slice(b);
                    var suite = ins.indexOf('(', k.c + (b - a));
                    a = b = a + (suite >= 0 ? suite + 1 : ins.length);
                } else {
                    c.value = v.slice(0, a) + k.t + v.slice(b);
                    a = b = a + (k.c != null ? k.c : k.t.length);
                }
                c.dispatchEvent(new Event('input', { bubbles: true }));
            }
            c.focus();
            try { c.setSelectionRange(a, b); } catch (e) {}
        }
        // ouvrir/fermer change la largeur (colonne) ou le bas de page : le texte se remet en forme et la page
        // « saute » (on se retrouvait 2 ou 3 questions plus loin). On garde le champ visé (ou ce qui est en haut) à sa place.
        function ancre() {
            var e = cible && cible.isConnected && cible.getClientRects().length ? cible : null;
            if (!e) {
                var focus = document.querySelector('.cadre.cg-focus-cadre');
                var r0 = focus ? focus.getBoundingClientRect() : { left: 0, top: 0 };
                e = document.elementFromPoint(r0.left + Math.min(innerWidth / 3, 200), Math.max(r0.top, 0) + 90);
            }
            return e ? { e: e, top: e.getBoundingClientRect().top } : null;
        }
        function retablir(a) {
            if (!a || !a.e.isConnected) return;
            var d = a.e.getBoundingClientRect().top - a.top;
            if (Math.abs(d) < 2) return;
            var boite = a.e.closest && a.e.closest('.cg-focus-cadre');
            if (boite) boite.scrollTop += d; else window.scrollBy({ top: d, behavior: 'instant' });
        }
        function basculer(ouvrir) {
            var a = ancre();
            pave.hidden = !ouvrir;
            document.body.classList.toggle('cg-clavier-ouvert', ouvrir);
            retablir(a);
            bouton.setAttribute('aria-expanded', String(ouvrir));
            bouton.hidden = ouvrir;
            if (TACTILE) document.querySelectorAll('.cg-champ, .cm-saisie, .cg-texte textarea').forEach(function (c) { c.inputMode = ouvrir ? 'none' : ''; });
            if (ouvrir && cible) { if (TACTILE) cible.blur(); cible.focus(); visible(); }
        }
        // le champ visé ne doit pas rester caché derrière le clavier
        function visible() {
            if (pave.hidden || !cible) return;
            var r = cible.getBoundingClientRect();
            if (mode === 'cote' && innerWidth >= 520) {   // colonne à droite : le champ reste à gauche, il suffit qu'il soit à l'écran
                if (r.bottom > innerHeight - 20 || r.top < 0) cible.scrollIntoView({ block: 'center', behavior: 'smooth' });
                return;
            }
            var haut = pave.getBoundingClientRect().top;
            if (r.bottom > haut - 12) window.scrollBy({ top: r.bottom - haut + 90, behavior: 'smooth' });
        }
        bouton.onclick = function () { dessiner(); basculer(true); };
        clavier = {
            viser: function (champ) {
                var nouveau = champ.dataset.clavier || 'nombre';
                cible = champ;
                if (nouveau !== jeuActuel || champ.dataset.touches) { jeuActuel = nouveau; ongletActif = 'jeu'; }
                dessiner();
                setTimeout(visible, 50);
            }
        };
    }

    /* ---------- Ardoise : écriture à la main (stylet, tablette graphique, doigt, souris) ----------
       Pointer Events : pression du stylet (Wacom, Apple Pencil), gomme au bout du stylet (bouton 5),
       paume ignorée dès qu'un stylet a été vu. Coordonnées logiques : largeur 1000, lignes tous les 50.
       Trait = { e: épaisseur, p: [x, y, pression 0-9, x, y, …] } ; opts.surChangement(traits) à chaque trait. */
    var styletVu = false;
    function ardoise(opts) {
        var traits = (opts.traits || []).slice();
        var hauteur = opts.hauteur || 150, hauteurMin = hauteur, epaisseur = 3, outil = 'stylo';
        var boite = el('div', 'cg-ardoise');
        var barre = el('div', 'cg-ardoise-outils');
        var cadreDessin = el('div', 'cg-ardoise-feuille');
        var toile = el('canvas'); toile.setAttribute('aria-label', 'Zone d\'écriture à la main');
        cadreDessin.appendChild(toile);
        var poignee = el('div', 'cg-ardoise-poignee');
        poignee.setAttribute('role', 'separator'); poignee.setAttribute('aria-label', 'Tirer pour agrandir ou réduire la zone');
        poignee.title = 'Tirer vers le bas ou vers le haut pour agrandir ou réduire la zone';
        poignee.innerHTML = '<span></span>';
        boite.appendChild(barre); boite.appendChild(cadreDessin); boite.appendChild(poignee);
        function bouton(html, titre, action, classe) {
            var b = el('button', classe || null); b.type = 'button'; b.innerHTML = html; b.title = titre; b.setAttribute('aria-label', titre);
            b.onclick = action; barre.appendChild(b); return b;
        }
        var bStylo = bouton('✏️ Stylo', 'Stylo', function () { outil = 'stylo'; majBarre(); });
        var bGomme = bouton('🧽 Gomme', 'Gomme : passe sur un trait pour l\'effacer', function () { outil = 'gomme'; majBarre(); });
        var bEp = [1.8, 3, 5].map(function (e, k) {
            return bouton('<span class="cg-point" style="width:' + (6 + 4 * k) + 'px;height:' + (6 + 4 * k) + 'px"></span>', ['Trait fin', 'Trait moyen', 'Trait épais'][k],
                function () { epaisseur = e; outil = 'stylo'; majBarre(); }, 'cg-ep');
        });
        bouton('↶ Annuler', 'Annuler le dernier trait', function () { traits.pop(); dessiner(); changer(); });
        bouton('Tout effacer', 'Effacer toute la zone', function () { if (traits.length && confirm('Effacer tout ce que tu as écrit dans cette zone ?')) { traits = []; dessiner(); changer(); } });
        bouton('＋ Agrandir', 'Agrandir la zone d\'écriture', function () { hauteur += 50; dimensionner(); });
        // plus bas possible : taille de départ, sans couper ce qui est écrit
        function basEcrit() {
            var b = 0;
            traits.forEach(function (t) { for (var k = 1; k < t.p.length; k += 3) b = Math.max(b, t.p[k]); });
            return Math.ceil((b + 20) / 50) * 50;
        }
        var bReduire = bouton('− Réduire', 'Réduire la zone d\'écriture (sans couper ce qui est écrit)', function () {
            var mini = Math.max(hauteurMin, basEcrit());
            if (hauteur - 50 >= mini) { hauteur -= 50; dimensionner(); }
        });
        var statut = el('span', 'cg-ardoise-statut'); statut.setAttribute('aria-live', 'polite');
        barre.appendChild(statut);
        function majBarre() {
            bStylo.setAttribute('aria-pressed', outil === 'stylo' ? 'true' : 'false');
            bGomme.setAttribute('aria-pressed', outil === 'gomme' ? 'true' : 'false');
            bEp.forEach(function (b, k) { b.setAttribute('aria-pressed', outil === 'stylo' && [1.8, 3, 5][k] === epaisseur ? 'true' : 'false'); });
            toile.style.cursor = outil === 'gomme' ? 'cell' : 'crosshair';
        }
        // hauteur agrandie si les traits enregistrés dépassent
        traits.forEach(function (t) { for (var k = 1; k < t.p.length; k += 3) if (t.p[k] + 30 > hauteur) hauteur = Math.ceil((t.p[k] + 30) / 50) * 50; });

        var echelle = 1, ctx = toile.getContext('2d');
        function dimensionner() {
            var l = cadreDessin.clientWidth || 600;
            echelle = l / 1000;
            var dpr = window.devicePixelRatio || 1;
            toile.style.width = l + 'px'; toile.style.height = (hauteur * echelle) + 'px';
            toile.width = Math.round(l * dpr); toile.height = Math.round(hauteur * echelle * dpr);
            ctx.setTransform(dpr * echelle, 0, 0, dpr * echelle, 0, 0);
            cadreDessin.style.backgroundSize = '100% ' + (50 * echelle) + 'px';
            majReduire();
            dessiner();
        }
        function encre() { return getComputedStyle(boite).getPropertyValue('--bic').trim() || '#1f3aa6'; }
        function largeur(t, pr) { return t.e * (0.45 + pr / 9 * 0.9); }
        function segment(t, k, couleur) {
            var p = t.p;
            ctx.strokeStyle = couleur; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.lineWidth = largeur(t, p[k + 2]);
            ctx.beginPath();
            if (k === 0) { ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 0.01, p[1]); }
            else { ctx.moveTo(p[k - 3], p[k - 2]); ctx.lineTo(p[k], p[k + 1]); }
            ctx.stroke();
        }
        function dessiner() {
            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, toile.width, toile.height); ctx.restore();
            var c = encre();
            traits.forEach(function (t) { for (var k = 0; k < t.p.length; k += 3) segment(t, k, c); });
        }
        // poignée : hauteur réglée ligne par ligne en tirant (stylet, doigt, souris)
        (function () {
            var depart = null, h0 = 0, idP = null;
            poignee.addEventListener('pointerdown', function (e) {
                e.preventDefault(); idP = e.pointerId; depart = e.clientY; h0 = hauteur;
                try { poignee.setPointerCapture(e.pointerId); } catch (x) {}
                poignee.classList.add('actif');
            });
            poignee.addEventListener('pointermove', function (e) {
                if (e.pointerId !== idP) return;
                var voulu = h0 + Math.round((e.clientY - depart) / echelle / 50) * 50;
                voulu = Math.max(Math.max(hauteurMin, basEcrit()), Math.min(3000, voulu));
                if (voulu !== hauteur) { hauteur = voulu; dimensionner(); }
            });
            function lacher(e) { if (e.pointerId !== idP) return; idP = null; poignee.classList.remove('actif'); }
            poignee.addEventListener('pointerup', lacher);
            poignee.addEventListener('pointercancel', lacher);
        })();
        function majReduire() { bReduire.disabled = hauteur - 50 < Math.max(hauteurMin, basEcrit()); }
        function changer() { majReduire(); if (opts.surChangement) opts.surChangement(traits); }

        var enCours = null, gommer = false, idPointeur = null;
        function pos(e) {
            var r = toile.getBoundingClientRect();
            return [Math.round((e.clientX - r.left) / echelle), Math.round((e.clientY - r.top) / echelle)];
        }
        function pression(e) { return e.pointerType === 'pen' || (e.pressure > 0 && e.pressure !== 0.5) ? Math.round(Math.min(1, e.pressure || 0.5) * 9) : 5; }
        function effacerPres(x, y) {
            var avant = traits.length;
            traits = traits.filter(function (t) {
                for (var k = 0; k < t.p.length; k += 3) if (Math.abs(t.p[k] - x) < 14 && Math.abs(t.p[k + 1] - y) < 14) return false;
                return true;
            });
            if (traits.length !== avant) dessiner();
        }
        toile.addEventListener('pointerdown', function (e) {
            if (e.pointerType === 'pen') styletVu = true;
            if (e.pointerType === 'touch' && styletVu) return;           // paume posée pendant l'écriture au stylet
            if (idPointeur !== null) return;
            e.preventDefault();
            idPointeur = e.pointerId;
            try { toile.setPointerCapture(e.pointerId); } catch (x) {}
            gommer = outil === 'gomme' || e.button === 5 || (e.buttons & 32) === 32;
            var q = pos(e);
            if (gommer) { effacerPres(q[0], q[1]); return; }
            enCours = { e: epaisseur, p: [q[0], q[1], pression(e)] };
            traits.push(enCours);
            segment(enCours, 0, encre());
        });
        toile.addEventListener('pointermove', function (e) {
            if (e.pointerId !== idPointeur) return;
            e.preventDefault();
            var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
            if (!evs.length) evs = [e];
            var c = encre();
            evs.forEach(function (ev) {
                var q = pos(ev);
                if (gommer) { effacerPres(q[0], q[1]); return; }
                var p = enCours.p, n = p.length;
                if (Math.abs(p[n - 3] - q[0]) + Math.abs(p[n - 2] - q[1]) < 2) return;
                p.push(q[0], q[1], pression(ev));
                segment(enCours, p.length - 3, c);
            });
        });
        function fin(e) {
            if (e.pointerId !== idPointeur) return;
            idPointeur = null;
            if (gommer) { gommer = false; changer(); return; }
            enCours = null; changer();
        }
        toile.addEventListener('pointerup', fin);
        toile.addEventListener('pointercancel', fin);
        toile.addEventListener('contextmenu', function (e) { e.preventDefault(); });

        majBarre();
        if (window.ResizeObserver) new ResizeObserver(function () { if (cadreDessin.clientWidth && Math.abs(cadreDessin.clientWidth / 1000 - echelle) > 0.001) dimensionner(); }).observe(cadreDessin);
        setTimeout(dimensionner, 0);
        return { el: boite, vide: function () { return !traits.length; }, dimensionner: dimensionner,
            statut: function (t, classe) { statut.textContent = t || ''; statut.className = 'cg-ardoise-statut' + (classe ? ' ' + classe : ''); } };
    }

    /* ---------- Page d'un cours ---------- */
    function page(opts) {
        LIB = opts.feuille ? LIBS.feuille : LIBS.cours;
        var racine = document.getElementById('cours');
        if (opts.feuille) document.body.classList.add('cg-mode-feuille');
        var s = window.Interactif ? Interactif.session() : null;
        var code = codeSession(s);
        var cle = cleCours(code, opts.id);
        var etat = lireLocal(cle) || { v: {}, s: {}, t: 0 };
        var affichages = [], CLE_AFF = cleCours(code, 'feuilles') + ':affichage';   // feuilles : choix d'affichage (installerAffichage)
        etat.n = etat.n || {};      // commentaires post-it des cadres
        // écriture à la main : sur l'appareil (d : traits, t : date, p : à envoyer) + table cours_dessins
        // (maj-cours-dessins.sql), envoyée 3 s après le dernier trait et quand on quitte la page
        var cleDessins = cle + ':dessins';
        var stock = lireLocal(cleDessins) || {};
        if (!stock.d) stock = { d: stock, t: {}, p: {} };
        stock.t = stock.t || {}; stock.p = stock.p || {};
        var dessins = stock.d, minuteurDessins = null, ardoises = {};
        var indicateurs = {};      // bouton ✏️ de chaque trou : coche verte (en ligne) ou point orange (sur l'appareil)
        function majIndicateur(id) {
            var b = indicateurs[id];
            if (!b) return;
            var etatD = !dessins[id] ? '' : stock.p[id] ? 'attente' : 'enligne';
            b.dataset.dessin = etatD;
            b.title = (b.dataset.titre || '') + (etatD === 'enligne' ? ' · écriture enregistrée en ligne' : etatD === 'attente' ? ' · écriture pas encore enregistrée en ligne' : '');
        }
        function statutDessin(id, t, classe) { if (ardoises[id]) ardoises[id].statut(t, classe); majIndicateur(id); }
        function ecrireDessin(id, traits) {
            if (traits.length) dessins[id] = traits; else delete dessins[id];
            stock.t[id] = Date.now(); stock.p[id] = true;
            ecrireLocal(cleDessins, stock);
            statutDessin(id, window.Interactif && Interactif.session() ? 'Enregistrement…' : 'Gardé sur cet appareil (connecte-toi pour l\'enregistrer en ligne)', 'attente');
            clearTimeout(minuteurDessins); minuteurDessins = setTimeout(envoyerDessins, 3000);
        }
        function statutInitial(id) {
            if (!dessins[id]) return;
            if (stock.p[id]) statutDessin(id, 'Pas encore enregistré en ligne', 'attente');
            else statutDessin(id, '✓ Enregistré en ligne', 'ok');
        }
        function envoyerDessins() {
            clearTimeout(minuteurDessins); minuteurDessins = null;
            var se = window.Interactif && Interactif.session();
            if (!se) return;
            Object.keys(stock.p).forEach(function (id) {
                var traits = dessins[id] || [];
                var envoi = stock.t[id];
                Interactif.rpc('cours_dessin_enregistrer', { p_jeton: se.jeton, p_cours: opts.id, p_trou: id, p_traits: traits }).then(function (maj) {
                    if (stock.t[id] === envoi) { delete stock.p[id]; stock.t[id] = Math.max(envoi, Date.parse(maj) || envoi); ecrireLocal(cleDessins, stock); }
                    if (stock.t[id] === envoi || !stock.p[id]) statutDessin(id, '✓ Enregistré en ligne', 'ok');
                }, function (x) { statutDessin(id, 'Gardé sur cet appareil (' + x.message + ')', 'erreur'); });
            });
        }
        var trous = [];          // { id, partie, el, type, maj(etat) }
        var parties = [];

        // 1. maths
        racine.innerHTML = rendreMaths(racine.innerHTML);
        // 2. droites graduées dessinées
        racine.querySelectorAll('.droite').forEach(function (d) {
            try { d.innerHTML = droite(JSON.parse(d.dataset.d)); } catch (e) { d.textContent = '(figure illisible)'; }
        });

        // 3. parties et trous (identifiants : p<partie>-<rang>)
        racine.querySelectorAll('section.partie').forEach(function (sec, ip) {
            var p = { el: sec, num: ip + 1, court: sec.dataset.court || ('Partie ' + (ip + 1)), trous: [] };
            parties.push(p);
            var rang = 0;
            sec.querySelectorAll('.t, .placer, .colorier').forEach(function (t) {
                if (t.classList.contains('placer')) {
                    t.dataset.points.split(';').forEach(function (pt) { t.dataset['id' + pt.split(':')[0]] = 'p' + p.num + '-' + (++rang); });
                } else t.dataset.id = t.dataset.nom ? 'p' + p.num + '-' + t.dataset.nom : 'p' + p.num + '-' + (++rang);
            });
            // version complétée sous chaque cadre (copie faite AVANT de remplacer les trous)
            sec.querySelectorAll('.cadre').forEach(function (cadre, ic) {
                if (!cadre.querySelector('.t, .placer, .colorier, .rep')) { cadre.removeAttribute('data-scan'); return; }
                var brut = opts.feuille && cadre.classList.contains('exo') ? cadre.cloneNode(true) : null;
                // identifiants des trous du cadre (case « Fait sur mon cahier et corrigé » de l'affichage standard)
                var idsCadre = [];
                cadre.querySelectorAll('.t, .placer, .colorier').forEach(function (t) {
                    if (t.classList.contains('placer')) t.dataset.points.split(';').forEach(function (pt) { idsCadre.push(t.dataset['id' + pt.split(':')[0]]); });
                    else idsCadre.push(t.dataset.id);
                });
                var copie = cadre.cloneNode(true);
                copie.classList.add('complet');
                copie.removeAttribute('id');
                copie.querySelectorAll('.aide-champ').forEach(function (x) { x.remove(); });
                copie.querySelectorAll('.placer').forEach(function (pl) {
                    var pts = pl.dataset.points.split(';').map(function (x) { var q = x.split(':'); return { nom: q[0], x: Number(q[1]), rep: true }; });
                    var fix = (pl.dataset.fixes || '').split(',').filter(Boolean).map(function (x) { var q = x.split(':'); return { nom: q[0], x: Number(q[1]) }; });
                    var dv = el('div', 'droite');
                    dv.innerHTML = droite({ min: Number(pl.dataset.min), max: Number(pl.dataset.max), pas: Number(pl.dataset.pas || 0.5), etiq: 'toutes', points: fix.concat(pts) });
                    pl.parentNode.replaceChild(dv, pl);
                });
                copie.querySelectorAll('.colorier-deux').forEach(function (gr) {
                    var dv = el('div', 'droite');
                    dv.innerHTML = droite(paramsDeux(gr, Array.prototype.map.call(gr.querySelectorAll('.colorier'), function (co) { return lireColoriage(co.dataset.rep); })));
                    gr.parentNode.replaceChild(dv, gr);
                });
                copie.querySelectorAll('.colorier').forEach(function (co) {
                    var dv = el('div', 'droite');
                    dv.innerHTML = droite(paramsColorier(co, lireColoriage(co.dataset.rep), 'vert'));
                    co.parentNode.replaceChild(dv, co);
                });
                var det = el('details', 'cg-corrige');
                var sum = el('summary', null, LIB.complet);
                det.appendChild(sum);
                var contenu = el('div', 'cg-corrige-contenu');
                while (copie.firstChild) contenu.appendChild(copie.firstChild);
                contenu.className += ' complet';
                // version complétée scannée (écrite à la main) : images du cadre (data-scan, séparées par « | »)
                if (cadre.dataset.scan) {
                    contenu.innerHTML = '';
                    contenu.classList.add('cg-scan');
                    cadre.dataset.scan.split('|').forEach(function (src) {
                        var im = el('img'); im.src = src; im.alt = 'Version complétée écrite à la main (scan)'; im.loading = 'lazy';
                        contenu.appendChild(im);
                    });
                    cadre.removeAttribute('data-scan');
                }
                // option « N'afficher que la version complétée » : masque le cadre à compléter (mémorisé sur l'appareil)
                var idCadre = 'p' + p.num + '-c' + (ic + 1);
                var lab = el('label', 'cg-seul');
                var coche = el('input'); coche.type = 'checkbox';
                lab.appendChild(coche); lab.appendChild(document.createTextNode(' ' + LIB.seul));
                function appliquerSeul(on) {
                    cadre.classList.toggle('cg-seul-complet', on);
                    coche.checked = on;
                    if (on) det.open = true;
                }
                coche.onchange = function () {
                    appliquerSeul(coche.checked);
                    var seuls = lireLocal(cle + ':seul') || {};
                    if (coche.checked) seuls[idCadre] = 1; else delete seuls[idCadre];
                    ecrireLocal(cle + ':seul', seuls);
                    if (coche.checked) {
                        // le cadre à compléter disparaît : on remonte au début du cadre (sous la barre de navigation collante)
                        var nav = document.querySelector('.navbar');
                        var marge = (nav && getComputedStyle(nav).position === 'sticky' ? nav.getBoundingClientRect().height : 0) + 12;
                        var haut = cadre.getBoundingClientRect().top;
                        if (haut < marge) window.scrollBy({ top: haut - marge, behavior: 'smooth' });
                    } else cadre.scrollIntoView({ block: 'nearest' });
                };
                det.appendChild(lab);
                det.appendChild(contenu);
                cadre.appendChild(det);
                cadre._cgContenu = contenu;     // pour la coche « version complétée par-dessus » (surexposition)
                if (opts.feuille && cadre.classList.contains('exo') && !contenu.classList.contains('cg-scan')) coches(cadre, contenu);
                if ((lireLocal(cle + ':seul') || {})[idCadre]) appliquerSeul(true);
                if (brut) { lab.hidden = true; installerAffichage(sec, cadre, brut, contenu, idCadre, 'p' + p.num + '-ecrit' + (ic + 1), appliquerSeul, p, idsCadre); }
            });
            // trous -> champs
            sec.querySelectorAll('.t, .placer, .colorier').forEach(function (t) {
                if (t.closest('.cg-corrige')) return;
                if (t.classList.contains('placer')) creerPlacer(t, p);
                else if (t.classList.contains('colorier')) creerColorier(t, p);
                else creerTrou(t, p);
            });
            // bouton « Vérifier » de chaque cadre qui contient des champs à taper
            sec.querySelectorAll('.cadre').forEach(function (cadre) {
                var champs = Array.prototype.filter.call(cadre.querySelectorAll('.cg-champ, .cg-multi'), function (c) { return !c.closest('.cg-corrige'); });
                if (!champs.length) return;
                var b = el('button', 'cg-verifier', LIB.verifier); b.type = 'button';
                b.onclick = function () {
                    champs.forEach(function (c) {
                        var rempli = c.classList.contains('cg-multi') ? !!c.querySelector('[aria-pressed="true"]') : !!c.value.trim();
                        if (rempli) c.dispatchEvent(new CustomEvent('cg-valider'));
                    });
                };
                var det = cadre.querySelector(':scope > .cg-corrige');
                cadre.insertBefore(b, det);
            });
            // post-it 📝 de chaque cadre : commentaire libre de l'élève (etat.n, enregistré avec l'avancement)
            Array.prototype.filter.call(sec.querySelectorAll('.cadre'), function (c) { return !c.parentNode.closest('.cadre'); })
                .forEach(function (cadre, k) { postIt(cadre, 'p' + p.num + '-n' + (k + 1)); surexposition(cadre); });
        });

        /* Feuilles, mode « À compléter en ligne » (et plein écran) : coche ✓ à gauche de chaque question
           (li de la liste numérotée du cadre) qui déplie, sous la question, SA correction (copie du li du corrigé).
           Exercice sans liste de questions : une seule coche devant le titre, correction en bas du cadre.
           Classe cg-corrige : les réponses copiées ne deviennent pas des champs (étape « trous -> champs »). */
        function coches(cadre, contenu) {
            function lis(ol) { return ol ? Array.prototype.filter.call(ol.children, function (x) { return x.tagName === 'LI'; }) : []; }
            function installer(hote, avant, sources, libelle) {
                var bloc = el('div', 'cg-corrige cg-q-corrige'); bloc.hidden = true;
                var cont = el('div', 'cg-corrige-contenu complet');
                cont.appendChild(el('p', 'cg-q-corrige-titre', 'Correction'));
                sources.forEach(function (n) { cont.appendChild(n.cloneNode(true)); });
                bloc.appendChild(cont);
                var b = el('button', 'cg-q-coche'); b.type = 'button';
                b.innerHTML = '<span aria-hidden="true">✓</span>';
                function maj() {
                    var ouvert = !bloc.hidden;
                    b.setAttribute('aria-pressed', ouvert ? 'true' : 'false');
                    b.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
                    b.title = (ouvert ? 'Masquer la correction ' : 'Voir la correction ') + libelle;
                    b.setAttribute('aria-label', b.title);
                }
                b.onclick = function () { bloc.hidden = !bloc.hidden; maj(); if (!bloc.hidden) bloc.scrollIntoView({ block: 'nearest' }); };
                maj();
                hote.classList.add('cg-avec-coche');
                hote.insertBefore(b, hote.firstChild);
                (avant ? avant.parentNode : hote).insertBefore(bloc, avant || null);
            }
            var ol = cadre.querySelector(':scope > ol'), qs = lis(ol), qc = lis(contenu.querySelector(':scope > ol'));
            if (qs.length && qs.length === qc.length) {
                ol.classList.add('cg-ol-coches');
                qs.forEach(function (li, i) {
                    var num = li.hasAttribute('value') ? li.value : (ol.start || 1) + i;
                    installer(li, null, Array.prototype.slice.call(qc[i].childNodes), 'de la question ' + num);
                });
                return;
            }
            var titre = cadre.querySelector(':scope > .cadre-titre');
            if (!titre) return;
            var srcs = Array.prototype.filter.call(contenu.childNodes, function (n) { return !(n.classList && n.classList.contains('cadre-titre')); });
            installer(titre, cadre.querySelector(':scope > details.cg-corrige'), srcs, 'de l\'exercice');
        }

        /* Coche ✓ à gauche du 📝 : la version complétée (copie du cadre, réponses en vert) se pose PAR-DESSUS
           le cadre, au même endroit ; le cadre à compléter est seulement rendu invisible (il garde sa place et
           ce que l'élève a écrit). Plein écran d'une feuille : seule la question affichée est montrée. */
        function surexposition(cadre) {
            var contenu = cadre._cgContenu;
            if (!contenu) return;
            var sur = el('div', 'cg-sur complet cg-corrige-contenu' + (contenu.classList.contains('cg-scan') ? ' cg-scan' : ''));
            sur.hidden = true;
            Array.prototype.forEach.call(contenu.childNodes, function (n) {
                if (!(n.classList && n.classList.contains('cadre-titre'))) sur.appendChild(n.cloneNode(true));
            });
            var libelle = opts.feuille ? 'le corrigé' : 'la version complétée';
            var b = el('button', 'cg-q-coche cg-sur-coche'); b.type = 'button';
            b.innerHTML = '<span aria-hidden="true">✓</span>';
            function maj() {
                var on = !sur.hidden;
                b.setAttribute('aria-pressed', on ? 'true' : 'false');
                b.title = (on ? 'Masquer ' : 'Afficher ') + libelle + ' par-dessus';
                b.setAttribute('aria-label', b.title);
            }
            function placer() {
                // seule la question du plein écran (feuilles)
                var lis = cadre.querySelectorAll(':scope > ol > li'), copies = sur.querySelectorAll(':scope > ol > li');
                Array.prototype.forEach.call(copies, function (li, i) { if (lis[i]) li.value = lis[i].value; li.classList.toggle('cg-focus-q', !!(lis[i] && lis[i].classList.contains('cg-focus-q'))); });
                cadre.style.minHeight = '';
                if (sur.hidden) return;
                var cs = getComputedStyle(cadre), haut = parseFloat(cs.paddingTop) || 0;
                [cadre.querySelector(':scope > .cadre-titre'), cadre.querySelector(':scope > .cg-postit:not([hidden])')].forEach(function (x) {
                    if (x) haut = Math.max(haut, x.offsetTop + x.offsetHeight);
                });
                sur.style.top = haut + 'px';
                sur.style.left = cs.paddingLeft; sur.style.right = cs.paddingRight;
                // version complétée plus haute que le cadre : le cadre s'allonge (sauf plein écran, qui défile)
                if (!cadre.classList.contains('cg-focus-cadre')) {
                    var besoin = haut + sur.offsetHeight + (parseFloat(cs.paddingBottom) || 0);
                    if (besoin > cadre.offsetHeight) cadre.style.minHeight = besoin + 'px';
                }
            }
            b.onclick = function () {
                sur.hidden = !sur.hidden;
                cadre.classList.toggle('cg-sur-on', !sur.hidden);
                maj(); placer();
            };
            cadre.classList.add('cg-avec-sur');
            var postit = cadre.querySelector(':scope > .cg-postit-bouton');
            cadre.insertBefore(b, postit ? postit.nextSibling : cadre.firstChild);
            cadre.appendChild(sur);
            cadre._cgSur = { placer: placer };
            window.addEventListener('resize', function () { if (!sur.hidden) placer(); });
            if (window.ResizeObserver) new ResizeObserver(function () { if (!sur.hidden) placer(); }).observe(sur);
            maj();
        }

        function postIt(cadre, id) {
            var b = el('button', 'cg-postit-bouton'); b.type = 'button';
            b.setAttribute('aria-label', 'Commentaires'); b.title = 'Commentaires';
            // icône façon « Notes » du Mac : carré arrondi blanc, bandeau jaune, lignes grises
            b.innerHTML = '<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true" focusable="false">'
                + '<defs><clipPath id="cg-notes-' + id + '"><rect x="2" y="2" width="28" height="28" rx="7"/></clipPath></defs>'
                + '<g clip-path="url(#cg-notes-' + id + ')"><rect x="2" y="2" width="28" height="28" fill="#fff"/>'
                + '<rect x="2" y="2" width="28" height="8.5" fill="#ffd60a"/><rect x="2" y="10.5" width="28" height="1" fill="#e6b800"/>'
                + '<path d="M7 16.5h18M7 21h18M7 25.5h12" stroke="#c7c7cc" stroke-width="1.3" stroke-linecap="round"/></g>'
                + '<rect x="2.5" y="2.5" width="27" height="27" rx="6.5" fill="none" stroke="rgba(0,0,0,.18)"/></svg>';
            var note = el('div', 'cg-postit'); note.hidden = true;
            var zone = el('textarea'); zone.rows = 2; zone.maxLength = 1500;
            zone.placeholder = 'Mon commentaire sur ce cadre : une remarque, une question à poser, un point à revoir…';
            zone.setAttribute('aria-label', 'Mon commentaire sur ce cadre');
            var barre = el('div', 'cg-postit-barre');
            var etatN = el('span', 'cg-postit-etat');
            var bFermer = el('button', 'cg-postit-fermer', '✕'); bFermer.type = 'button';
            bFermer.setAttribute('aria-label', 'Fermer le commentaire'); bFermer.title = 'Fermer';
            barre.appendChild(etatN); barre.appendChild(bFermer);
            note.appendChild(zone); note.appendChild(barre);
            function ajuster() { zone.style.height = 'auto'; zone.style.height = (zone.scrollHeight + 2) + 'px'; }
            function majBouton() { b.classList.toggle('rempli', !!(etat.n[id] || '').trim()); b.setAttribute('aria-expanded', note.hidden ? 'false' : 'true'); }
            function ouvrirNote(focus) { note.hidden = false; ajuster(); majBouton(); if (focus) zone.focus(); }
            function fermerNote() { if (!zone.value.trim()) { note.hidden = true; } majBouton(); b.focus(); }
            b.onclick = function () { if (note.hidden) ouvrirNote(true); else if (!zone.value.trim()) fermerNote(); else zone.focus(); };
            bFermer.onclick = function () { note.hidden = true; majBouton(); b.focus(); };
            zone.addEventListener('input', function () {
                var v = zone.value;
                if (v.trim()) etat.n[id] = v; else delete etat.n[id];
                etatN.textContent = '✓ Enregistré'; ajuster(); majBouton(); enregistrerEtat(false);
            });
            zone.addEventListener('blur', function () { enregistrerEtat(true); if (!zone.value.trim()) fermerNote(); });
            zone.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); bFermer.onclick(); } });
            cadre.insertBefore(b, cadre.firstChild);
            var titre = cadre.querySelector(':scope > .cadre-titre');
            cadre.insertBefore(note, titre ? titre.nextSibling : b.nextSibling);
            if (etat.n[id]) { zone.value = etat.n[id]; ouvrirNote(false); }
            majBouton();
        }

        /* Feuilles : choix par exercice entre « Affichage standard » (l'énoncé comme sur la feuille papier,
           réponse écrite à la main ou sur papier, corrigé en bas), « À compléter en ligne » (champs guidés)
           et « Seulement le corrigé » (remplace la case « N'afficher que le corrigé », masquée ici).
           Choix mémorisé sur l'appareil (clé …:affichage) ; écriture à la main enregistrée comme un trou (idMain). */
        function installerAffichage(sec, cadre, std, contenu, idCadre, idMain, appliquerSeul, p, idsCadre) {
            std.classList.add('cg-standard');
            std.removeAttribute('id');
            std.querySelectorAll('.ligne-ex, .aide-champ, .rep-note').forEach(function (x) { x.remove(); });
            std.querySelectorAll('.placer').forEach(function (pl) {
                var fix = (pl.dataset.fixes || '').split(',').filter(Boolean).map(function (x) { var q = x.split(':'); return { nom: q[0], x: Number(q[1]) }; });
                var dv = el('div', 'droite');
                dv.innerHTML = droite({ min: Number(pl.dataset.min), max: Number(pl.dataset.max), pas: Number(pl.dataset.pas || 0.5), etiq: 'toutes', points: fix });
                pl.parentNode.replaceChild(dv, pl);
            });
            std.querySelectorAll('.colorier-deux').forEach(function (gr) {
                var dv = el('div', 'droite');
                dv.innerHTML = droite(paramsDeux(gr, null));
                gr.parentNode.replaceChild(dv, gr);
            });
            std.querySelectorAll('.colorier').forEach(function (co) {
                var dv = el('div', 'droite');
                dv.innerHTML = droite(paramsColorier(co, null));
                co.parentNode.replaceChild(dv, co);
            });
            std.querySelectorAll('.t').forEach(function (t) {
                var parent = t.parentNode;
                if (t.closest('td') || t.dataset.type === 'texte') t.remove();
                else parent.replaceChild(el('span', 'cg-pointilles', '……'), t);
                // pas de <br> laissé en fin de ligne
                var der = parent.lastChild;
                while (der && (der.nodeType === 3 && !der.textContent.trim() || der.nodeName === 'BR')) { var av = der.previousSibling; if (der.nodeName === 'BR') der.remove(); der = av; }
            });
            // écriture à la main
            var bMain = el('button', 'cg-main-bouton', '✏️ Écrire à la main'); bMain.type = 'button';
            bMain.title = 'Écrire au stylet, au doigt ou à la souris';
            bMain.dataset.titre = bMain.title; indicateurs[idMain] = bMain; majIndicateur(idMain);
            var zoneMain = el('div', 'cg-main-zone'), ard = null;
            zoneMain.hidden = true;
            bMain.onclick = function () {
                if (!ard) { ard = ardoise({ traits: dessins[idMain], hauteur: 400, surChangement: function (tr) { ecrireDessin(idMain, tr); } }); ardoises[idMain] = ard; zoneMain.appendChild(ard.el); statutInitial(idMain); }
                zoneMain.hidden = !zoneMain.hidden;
                bMain.textContent = zoneMain.hidden ? '✏️ Écrire à la main' : '✏️ Masquer l\'écriture à la main';
                if (!zoneMain.hidden) ard.dimensionner();
            };
            var blocMain = el('div', 'cg-std-main');
            blocMain.appendChild(bMain); blocMain.appendChild(zoneMain);
            std.appendChild(blocMain);
            // corrigé
            var det = el('details', 'cg-corrige');
            det.appendChild(el('summary', null, LIB.complet));
            det.appendChild(contenu.cloneNode(true));
            std.appendChild(det);
            // « Fait sur mon cahier et corrigé » : l'exercice compte comme fait dans l'avancement (etat.cahier, envoyé avec le reste)
            p.cahier = p.cahier || {};
            p.cahier[idCadre] = idsCadre;
            var labCahier = el('label', 'cg-cahier'), cCahier = el('input');
            cCahier.type = 'checkbox';
            cCahier.checked = !!(etat.cahier && etat.cahier[idCadre]);
            labCahier.appendChild(cCahier); labCahier.appendChild(document.createTextNode(' Fait sur mon cahier et corrigé'));
            cCahier.onchange = function () {
                etat.cahier = etat.cahier || {};
                if (cCahier.checked) etat.cahier[idCadre] = 1; else delete etat.cahier[idCadre];
                enregistrerEtat(true);
            };
            std.appendChild(labCahier);
            cadre.parentNode.insertBefore(std, cadre.nextSibling);
            if (dessins[idMain]) bMain.onclick();

            // choix de l'affichage
            var choix = el('div', 'cg-affichage'); choix.setAttribute('role', 'radiogroup'); choix.setAttribute('aria-label', 'Affichage de l\'exercice');
            var radios = {};
            [['standard', 'Affichage standard'], ['enligne', 'À compléter en ligne'], ['corrige', 'Seulement le corrigé']].forEach(function (o) {
                var lab = el('label'), r = el('input');
                r.type = 'radio'; r.name = 'affichage-' + idCadre; r.value = o[0];
                r.onchange = function () {
                    // le choix vaut pour tous les exercices de la feuille, et devient l'affichage par défaut des autres feuilles
                    affichages.forEach(function (a) { a(o[0]); });
                    ecrireLocal(cle + ':affichage', {});           // anciens choix exercice par exercice : abandonnés
                    ecrireLocal(cle + ':affichage-feuille', o[0]);
                    ecrireLocal(CLE_AFF, o[0]);
                    ecrireLocal(cle + ':seul', {});
                    choix.scrollIntoView({ block: 'nearest' });
                };
                radios[o[0]] = r;
                lab.appendChild(r); lab.appendChild(document.createTextNode(' ' + o[1]));
                choix.appendChild(lab);
            });
            function appliquer(mode) {
                var s = mode === 'standard';
                cadre.hidden = s; std.hidden = !s;
                appliquerSeul(mode === 'corrige');
                radios[mode].checked = true;
                if (s && ard && !zoneMain.hidden) ard.dimensionner();
            }
            cadre.parentNode.insertBefore(choix, cadre);
            affichages.push(appliquer);
            // choix fait sur cette feuille, sinon ancien choix propre à l'exercice, sinon dernier choix fait sur une autre feuille
            var MODES = { standard: 1, enligne: 1, corrige: 1 };
            var memo = lireLocal(cle + ':affichage-feuille');
            if (!MODES[memo]) memo = (lireLocal(cle + ':affichage') || {})[idCadre] || ((lireLocal(cle + ':seul') || {})[idCadre] ? 'corrige' : null);
            if (!MODES[memo]) memo = lireLocal(CLE_AFF);
            appliquer(MODES[memo] ? memo : 'enligne');
        }

        function enregistrerEtat(t) {
            etat.t = Date.now();
            ecrireLocal(cle, etat);
            majProgression();
            if (t) planifierEnvoi();
        }

        function creerTrou(t, p) {
            var id = t.dataset.id, type = t.dataset.type || 'nombre';
            var trou = { id: id, partie: p, el: t, type: type };
            trous.push(trou); p.trous.push(trou);
            var reponseHtml = t.innerHTML;
            // texte de « comparer » : la réponse du cours, ou (version complétée scannée, sans réponse tapée) un renvoi au scan
            var compareHtml = reponseHtml.trim() ? '<span class="cg-comparaison-titre">' + LIB.dans + '</span> <span class="vert">' + reponseHtml + '</span>'
                : '<span class="cg-comparaison-titre">' + LIB.scan + '</span>';
            var bloc = el('span', 'cg-trou cg-' + type);
            var retour = el('span', 'cg-retour'); retour.setAttribute('aria-live', 'polite');

            function afficher(r, silencieux) {
                bloc.classList.remove('ok', 'presque', 'faux', 'fait');
                if (r) bloc.classList.add(r.etat);
                retour.innerHTML = '';
                if (!r) return;
                if (r.etat === 'ok' || r.etat === 'fait') retour.innerHTML = '<span class="cg-icone" aria-label="Juste">✓</span>';
                else retour.innerHTML = '<span class="cg-icone" aria-hidden="true">' + (r.etat === 'presque' ? '!' : '✗') + '</span> <span class="cg-msg">' + r.msg + '</span>';
                trou.etat = r.etat;
                if (!silencieux) majRevelations();
            }
            trou.afficher = afficher;

            if (type === 'ensembles') {
                var multi = el('span', 'cg-choix cg-multi'); multi.setAttribute('role', 'group'); multi.setAttribute('aria-label', 'Ensembles auxquels le nombre appartient');
                'NZDQR'.split('').forEach(function (o) {
                    var b = el('button', 'cg-option'); b.type = 'button';
                    b.innerHTML = tex('\\' + o);
                    b.dataset.val = o;
                    b.setAttribute('aria-pressed', (etat.v[id] || '').indexOf(o) >= 0 ? 'true' : 'false');
                    b.onclick = function () {
                        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
                        etat.v[id] = Array.prototype.filter.call(multi.querySelectorAll('.cg-option'), function (x) { return x.getAttribute('aria-pressed') === 'true'; }).map(function (x) { return x.dataset.val; }).join('');
                        if (etat.s[id]) { delete etat.s[id]; afficher(null); }
                        enregistrerEtat(true);
                    };
                    multi.appendChild(b);
                });
                multi.addEventListener('cg-valider', function () {
                    var r = verifEnsembles(etat.v[id], t.dataset.rep);
                    etat.s[id] = r.etat; afficher(r); enregistrerEtat(true);
                });
                bloc.appendChild(multi);
                if (etat.s[id]) afficher(verifEnsembles(etat.v[id], t.dataset.rep), true);
            } else if (type === 'choix' || type === 'ensnb') {
                var opts = type === 'ensnb' ? ['N', 'Z', 'D', 'Q', 'R'] : t.dataset.options.split('|');
                var groupe = el('span', 'cg-choix'); groupe.setAttribute('role', 'group');
                opts.forEach(function (o) {
                    var b = el('button', 'cg-option'); b.type = 'button';
                    b.innerHTML = type === 'ensnb' ? tex('\\' + o) : rendreMaths(o);
                    b.dataset.val = o;
                    b.onclick = function () {
                        groupe.querySelectorAll('.cg-option').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
                        etat.v[id] = o;
                        var r;
                        if (o === t.dataset.rep) r = R.ok();
                        else if (type === 'ensnb') {
                            var ordre = 'NZDQR';
                            r = ordre.indexOf(o) > ordre.indexOf(t.dataset.rep)
                                ? R.presque('Il appartient bien à cet ensemble, mais ce n\'est pas le plus petit.')
                                : R.faux('Non : ce nombre n\'appartient pas à cet ensemble.');
                        } else r = R.faux('Non : réessaie.');
                        etat.s[id] = r.etat; afficher(r); enregistrerEtat(true);
                    };
                    groupe.appendChild(b);
                });
                bloc.appendChild(groupe);
                if (etat.v[id] != null) groupe.querySelectorAll('.cg-option').forEach(function (x) { if (x.dataset.val === etat.v[id]) x.setAttribute('aria-pressed', 'true'); });
            } else if (type === 'texte') {
                var zone = champMaths(etat.v[id] || '', { texte: true });
                zone.style.minHeight = (1.6 * Number(t.dataset.lignes || 2) + 0.5) + 'em';
                zone.querySelector('.cm-saisie').setAttribute('aria-label', 'Réponse à rédiger');
                zone.dataset.clavier = 'texte';
                zone.classList.add('cg-champ-texte');
                zone.addEventListener('focus', function () { if (clavier) clavier.viser(zone); });
                zone.addEventListener('input', function () { etat.v[id] = zone.value; enregistrerEtat(false); });
                var b = el('button', 'cg-fini', LIB.comparer); b.type = 'button';
                var comparaison = el('span', 'cg-comparaison');
                comparaison.innerHTML = compareHtml;
                comparaison.hidden = true;
                var ard = null, bMain = el('button', 'cg-main-bouton', '✏️ Écrire à la main'); bMain.type = 'button';
                bMain.title = 'Écrire au stylet, au doigt ou à la souris';
                bMain.dataset.titre = bMain.title; indicateurs[id] = bMain; majIndicateur(id);
                var zoneMain = el('div', 'cg-main-zone');
                function ouvrirMain() {
                    if (!ard) { ard = ardoise({ traits: dessins[id], hauteur: 50 * Math.max(3, Number(t.dataset.lignes || 2) + 1), surChangement: function (tr) { ecrireDessin(id, tr); } }); ardoises[id] = ard; zoneMain.appendChild(ard.el); statutInitial(id); }
                    zoneMain.hidden = !zoneMain.hidden;
                    bMain.textContent = zoneMain.hidden ? '✏️ Écrire à la main' : '⌨︎ Masquer l\'écriture à la main';
                    if (!zoneMain.hidden) ard.dimensionner();
                }
                zoneMain.hidden = true;
                bMain.onclick = ouvrirMain;
                b.onclick = function () {
                    if (!zone.value.trim() && (!ard || ard.vide())) { zone.focus(); return; }
                    comparaison.hidden = false; etat.s[id] = 'fait'; afficher({ etat: 'fait' }); enregistrerEtat(true);
                };
                zone.addEventListener('cg-valider', b.onclick);
                bloc.appendChild(zone); bloc.appendChild(bMain); bloc.appendChild(zoneMain); bloc.appendChild(b); bloc.appendChild(comparaison);
                if (dessins[id]) ouvrirMain();
                if (etat.s[id] === 'fait') comparaison.hidden = false;
                t.parentNode.replaceChild(bloc, t);
                bloc.appendChild(retour);
                if (etat.s[id]) afficher({ etat: etat.s[id] }, true);
                return;
            } else {
                var champ = champMaths(etat.v[id] || '');
                champ.dataset.clavier = t.dataset.clavier || type;
                if (t.dataset.touches) champ.dataset.touches = t.dataset.touches;
                if (t.dataset.approx) champ.dataset.approx = '1';
                var longueur = Math.max(t.dataset.rep.split('|')[0].length, 3);
                champ.style.minWidth = 'calc(' + Math.min(longueur + 2, 20) + 'ch + 16px)';
                champ.querySelector('.cm-saisie').setAttribute('aria-label', t.dataset.aria || 'Réponse à compléter');
                var derniere = null;
                function valider() {
                    var v = champ.value;
                    if (!v.trim()) { afficher(null); delete etat.s[id]; enregistrerEtat(true); return; }
                    if (v === derniere && etat.s[id]) return;
                    derniere = v;
                    var r = verifier(v, t);
                    etat.s[id] = r.etat; etat.v[id] = v; afficher(r); enregistrerEtat(true);
                }
                champ.addEventListener('focus', function () { if (clavier) clavier.viser(champ); });
                champ.addEventListener('input', function () { etat.v[id] = champ.value; if (bloc.classList.contains('ok') || bloc.classList.contains('presque') || bloc.classList.contains('faux')) { afficher(null); delete etat.s[id]; derniere = null; } enregistrerEtat(false); });
                champ.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
                champ.addEventListener('blur', function () { if (champ.value.trim()) valider(); });
                champ.addEventListener('cg-valider', valider);
                bloc.appendChild(champ);
                var bStylet = el('button', 'cg-stylet', '✏️'); bStylet.type = 'button';
                bStylet.title = 'Écrire cette réponse à la main (stylet, doigt ou souris)';
                bStylet.setAttribute('aria-label', bStylet.title);
                bStylet.dataset.titre = bStylet.title; indicateurs[id] = bStylet; majIndicateur(id);
                bloc.appendChild(bStylet);
                var zoneM = null;
                bStylet.onclick = function () {
                    if (!zoneM) {
                        zoneM = el('div', 'cg-main-zone cg-main-champ');
                        var ard2 = ardoise({ traits: dessins[id], hauteur: 150, surChangement: function (tr) { ecrireDessin(id, tr); } });
                        ardoises[id] = ard2; statutInitial(id);
                        var bFin = el('button', 'cg-fini', LIB.comparer); bFin.type = 'button';
                        var comp = el('span', 'cg-comparaison');
                        comp.innerHTML = compareHtml;
                        comp.hidden = true;
                        bFin.onclick = function () {
                            if (ard2.vide()) return;
                            comp.hidden = false;
                            if (etat.s[id] !== 'ok') { etat.s[id] = 'fait'; afficher({ etat: 'fait' }); enregistrerEtat(true); }
                        };
                        zoneM.appendChild(ard2.el); zoneM.appendChild(bFin); zoneM.appendChild(comp);
                        if (etat.s[id] === 'fait' || etat.s[id] === 'ok') comp.hidden = false;
                        var hote = bloc.closest('li, .ligne-ex, p, .grille, .tableau') || bloc.parentNode;
                        if (hote.tagName === 'LI') hote.appendChild(zoneM); else hote.insertAdjacentElement('afterend', zoneM);
                        zoneM.ard = ard2;
                        zoneM.hidden = true;
                    }
                    zoneM.hidden = !zoneM.hidden;
                    bStylet.setAttribute('aria-pressed', zoneM.hidden ? 'false' : 'true');
                    if (!zoneM.hidden) zoneM.ard.dimensionner();
                };
                if (dessins[id]) setTimeout(function () { bStylet.onclick(); }, 0);
                if (etat.v[id] && etat.s[id]) { derniere = etat.v[id]; afficher(verifier(etat.v[id], t), true); }
                else if (etat.s[id] === 'fait') afficher({ etat: 'fait' }, true);
            }
            bloc.appendChild(retour);
            t.parentNode.replaceChild(bloc, t);
            if (etat.s[id] && type !== 'nombre' && type !== 'ensembles' && !bloc.querySelector('.cg-champ')) {
                // choix : réafficher l'état enregistré
                var o = etat.v[id], r2;
                if (o === t.dataset.rep) r2 = R.ok(); else r2 = { etat: etat.s[id], msg: etat.s[id] === 'presque' ? 'Ce n\'est pas le plus petit ensemble.' : 'Non : réessaie.' };
                afficher(r2, true);
            }
        }

        function creerPlacer(pl, p) {
            var min = Number(pl.dataset.min), max = Number(pl.dataset.max), pas = Number(pl.dataset.pas || 0.5);
            var tol = Number(pl.dataset.tol || 0.2);
            var pts = pl.dataset.points.split(';').map(function (x) { var q = x.split(':'); return { nom: q[0], x: Number(q[1]), label: q[2] || q[0] }; });
            var fix = (pl.dataset.fixes || '').split(',').filter(Boolean).map(function (x) { var q = x.split(':'); return { nom: q[0], x: Number(q[1]) }; });
            var bloc = el('div', 'cg-placer');
            var consigne = el('p', 'cg-placer-aide', 'Choisis un point, puis touche la droite à l\'endroit voulu.');
            var boutons = el('div', 'cg-choix');
            var dessin = el('div', 'droite cg-placer-droite');
            var retour = el('p', 'cg-retour'); retour.setAttribute('aria-live', 'polite');
            bloc.appendChild(consigne); bloc.appendChild(boutons); bloc.appendChild(dessin); bloc.appendChild(retour);
            pl.parentNode.replaceChild(bloc, pl);
            var choisi = pts[0].nom;
            var trousPts = {};
            pts.forEach(function (pt) {
                var id = pl.dataset['id' + pt.nom];
                var trou = { id: id, partie: p, el: bloc, type: 'placer' };
                trou.afficher = function (r) { trou.etat = r ? r.etat : null; };
                trousPts[pt.nom] = trou;
                trous.push(trou); p.trous.push(trou);
                if (etat.s[id]) trou.etat = etat.s[id];
                var b = el('button', 'cg-option'); b.type = 'button';
                b.innerHTML = pt.nom + ' ' + rendreMaths('$(' + pt.label + ')$');
                b.onclick = function () { choisi = pt.nom; maj(); };
                b.dataset.nom = pt.nom;
                boutons.appendChild(b);
            });
            var L = 760, m = 34;
            function maj() {
                var places = pts.filter(function (pt) { return etat.v[trousPts[pt.nom].id] != null; })
                    .map(function (pt) { var v = Number(etat.v[trousPts[pt.nom].id]); return { x: v, nom: pt.nom, coul: trousPts[pt.nom].etat === 'ok' ? 'vert' : trousPts[pt.nom].etat === 'faux' ? 'rouge' : 'bleu' }; });
                dessin.innerHTML = droite({ min: min, max: max, pas: pas, etiq: 'toutes', points: fix.concat(places), largeur: L });
                boutons.querySelectorAll('.cg-option').forEach(function (b) {
                    var tr = trousPts[b.dataset.nom];
                    b.setAttribute('aria-pressed', b.dataset.nom === choisi ? 'true' : 'false');
                    b.classList.toggle('ok', tr.etat === 'ok');
                    b.classList.toggle('faux', tr.etat === 'faux');
                });
                var fauxNoms = pts.filter(function (pt) { return trousPts[pt.nom].etat === 'faux'; }).map(function (pt) { return pt.nom; });
                var okNb = pts.filter(function (pt) { return trousPts[pt.nom].etat === 'ok'; }).length;
                retour.textContent = fauxNoms.length ? 'À déplacer : ' + fauxNoms.join(', ') + ' (choisis le point puis touche la droite à nouveau).'
                    : okNb === pts.length ? '✓ Tous les points sont bien placés.' : '';
                var svg = dessin.querySelector('svg');
                svg.style.cursor = 'crosshair';
                svg.addEventListener('click', function (ev) {
                    var r = svg.getBoundingClientRect();
                    var xs = (ev.clientX - r.left) / r.width * L;
                    var v = min + (xs - m) / (L - 2 * m) * (max - min);
                    v = Math.round(v * 20) / 20;
                    var pt = pts.filter(function (q) { return q.nom === choisi; })[0];
                    var tr = trousPts[pt.nom];
                    etat.v[tr.id] = v;
                    etat.s[tr.id] = Math.abs(v - pt.x) <= tol ? 'ok' : 'faux';
                    tr.etat = etat.s[tr.id];
                    // point suivant pas encore juste
                    var suivant = pts.filter(function (q) { return trousPts[q.nom].etat !== 'ok'; })[0];
                    if (tr.etat === 'ok' && suivant) choisi = suivant.nom;
                    enregistrerEtat(true);
                    maj();
                });
            }
            maj();
        }

        // une droite à colorier : un seul intervalle (.colorier) ou deux, I et J, sur la même droite (.colorier-deux)
        function creerColorier(co, p) {
            var gr = co.closest('.colorier-deux');
            if (gr && gr._cgFait) return;   // second intervalle du groupe : déjà créé avec le premier
            if (gr) gr._cgFait = true;
            var items = (gr ? Array.prototype.slice.call(gr.querySelectorAll('.colorier')) : [co]).map(function (x) {
                trous.push({ id: x.dataset.id, partie: p, el: x, type: 'colorier', afficher: function () {} });
                p.trous.push(trous[trous.length - 1]);
                return { id: x.dataset.id, rep: lireColoriage(x.dataset.rep), lettre: x.dataset.lettre, coul: x.dataset.coul || 'bleu',
                    c: lireColoriage(etat.v[x.dataset.id]) || { a: null, ca: '', b: null, cb: '' } };
            });
            var actif = 0, it, id, rep, c;   // intervalle en cours de coloriage
            function choisir(n) { actif = n; it = items[n]; id = it.id; rep = it.rep; c = it.c; debut = null; }
            function vider() { c = it.c = { a: null, ca: '', b: null, cb: '' }; }
            // paramètres du dessin ; « neuf » remplace le coloriage en cours (pendant le geste)
            function params(neuf, coul) {
                if (!gr) return paramsColorier(co, neuf || (c.a != null ? c : null), coul, true);
                return paramsDeux(gr, items.map(function (x, n) { return n === actif && neuf ? neuf : x.c; }), true);
            }
            var bloc = el('div', 'cg-trou cg-colorier');
            var dessin = el('div', 'droite cg-colorier-droite');
            var crochets = el('div', 'cg-colorier-crochets');
            var bas = el('div', 'cg-colorier-bas');
            var effacer = el('button', 'cg-raz lien', 'Effacer'); effacer.type = 'button';
            var retour = el('p', 'cg-retour'); retour.setAttribute('aria-live', 'polite');
            bas.appendChild(effacer);
            var choix = el('div', 'cg-colorier-lettres');
            if (gr) { choix.setAttribute('role', 'group'); choix.setAttribute('aria-label', 'Intervalle à colorier'); bloc.appendChild(choix); }
            bloc.appendChild(dessin); bloc.appendChild(crochets); bloc.appendChild(bas); bloc.appendChild(retour);
            (gr || co).parentNode.replaceChild(bloc, gr || co);
            var d0 = gr ? paramsDeux(gr, null) : paramsColorier(co, null), L = d0.largeur, m = d0.marge;
            var debut = null;   // première borne touchée (coloriage en deux touches)
            choisir(0);
            function valeurEn(ev, svg) {
                var r = svg.getBoundingClientRect(), xs = (ev.clientX - r.left) / r.width * L;
                if (xs < m * 0.55) return -Infinity;
                if (xs > L - m * 0.55) return Infinity;
                var v = d0.min + (xs - m) / (L - 2 * m) * (d0.max - d0.min);
                v = Math.round(v / d0.pas) * d0.pas;
                return Math.max(d0.min, Math.min(d0.max, Math.round(v * 1000) / 1000));
            }
            function poser(v1, v2) {
                var a = Math.min(v1, v2), b = Math.max(v1, v2);
                if (a !== c.a) c.ca = ''; if (b !== c.b) c.cb = '';
                c.a = a; c.b = b;
                if (!isFinite(a)) c.ca = ''; if (!isFinite(b)) c.cb = '';
            }
            function complet() { return c.a != null && c.b != null && (!isFinite(c.a) || c.ca) && (!isFinite(c.b) || c.cb); }
            function verifier() {
                if (c.a == null) { delete etat.v[id]; delete etat.s[id]; return null; }
                etat.v[id] = ecrireColoriage(c);
                if (!complet()) { delete etat.s[id]; return { etat: null, msg: 'Choisis ' + (isFinite(c.a) && isFinite(c.b) && !c.ca && !c.cb ? 'les crochets' : 'le crochet') + ' ci-dessous.' }; }
                var msgs = [];
                [['a', 'ca', 'gauche', '−∞'], ['b', 'cb', 'droite', '+∞']].forEach(function (k) {
                    var att = rep[k[0]], v = c[k[0]];
                    if (att === v) { if (isFinite(v) && c[k[1]] !== rep[k[1]]) msgs.push('Vérifie le crochet en ' + nombreDroite(v) + ' : ce nombre fait-il partie de l\'intervalle ?'); }
                    else if (!isFinite(att)) msgs.push('À ' + k[2] + ', l\'intervalle n\'est pas limité : colorie jusqu\'au bout de la droite (' + k[3] + ').');
                    else if (!isFinite(v)) msgs.push('À ' + k[2] + ', l\'intervalle s\'arrête : il ne va pas jusqu\'à ' + k[3] + '.');
                    else msgs.push('La borne de ' + k[2] + ' n\'est pas la bonne.');
                });
                etat.s[id] = msgs.length ? 'faux' : 'ok';
                var reste = items.filter(function (x) { return etat.s[x.id] !== 'ok'; })[0];
                return msgs.length ? R.faux(msgs.join(' ')) : R.ok(!gr ? 'Bien colorié.' : reste ? it.lettre + ' est bien colorié. Choisis maintenant ' + reste.lettre + '.'
                    : 'Les deux intervalles sont bien coloriés. Lis maintenant l\'intersection (les deux couleurs) et la réunion (au moins une couleur).');
            }
            function maj(enregistrer) {
                var r = verifier();
                if (enregistrer) enregistrerEtat(true);
                var coul = r && r.etat === 'ok' ? 'vert' : 'bleu';
                var d = params(null, coul);
                if (debut != null && c.a == null) d.points = [{ x: isFinite(debut) ? debut : debut < 0 ? d0.min - 0.6 * d0.pas : d0.max + 0.6 * d0.pas, nom: '', coul: it.coul }];
                dessin.innerHTML = droite(d);
                if (gr) {
                    choix.innerHTML = '';
                    items.forEach(function (x, n) {
                        var ok = etat.s[x.id] === 'ok';
                        var bt = el('button', 'cg-option cg-lettre-' + x.coul); bt.type = 'button';
                        bt.innerHTML = rendreMaths('$' + x.lettre + '$') + ' en ' + x.coul + (ok ? ' ✓' : '');
                        bt.setAttribute('aria-pressed', n === actif ? 'true' : 'false');
                        bt.setAttribute('aria-label', 'Colorier ' + x.lettre + ' en ' + x.coul + (ok ? ' (juste)' : ''));
                        bt.onclick = function () { choisir(n); maj(false); choix.children[n].focus({ preventScroll: true }); };
                        choix.appendChild(bt);
                    });
                    effacer.textContent = 'Effacer ' + it.lettre;
                }
                bloc.classList.remove('ok', 'faux');
                if (r && r.etat) bloc.classList.add(r.etat);
                retour.innerHTML = r && r.msg ? (r.etat === 'ok' ? '<span class="cg-icone">✓</span> ' : r.etat === 'faux' ? '<span class="cg-icone">✗</span> ' : '') + '<span class="cg-msg">' + r.msg + '</span>' : '';
                if (c.a == null) retour.innerHTML = '<span class="cg-msg cg-placer-aide">' + (debut == null ? 'Colorie ' + (gr ? it.lettre + ' en ' + it.coul : 'l\'intervalle') + ' : glisse le doigt d\'une borne à l\'autre (ou touche une borne puis l\'autre). Jusqu\'au bout de la droite = ±∞.' : 'Touche maintenant l\'autre borne.') + '</span>';
                // crochets
                crochets.innerHTML = '';
                [['a', 'ca'], ['b', 'cb']].forEach(function (k) {
                    var v = c[k[0]];
                    if (v == null || !isFinite(v)) return;
                    var g = el('span', 'cg-colorier-borne');
                    g.appendChild(el('span', 'cg-colorier-en', 'En ' + nombreDroite(v) + ' :'));
                    var ch = el('span', 'cg-choix');
                    ['[', ']'].forEach(function (s) {
                        var bt = el('button', 'cg-option', s); bt.type = 'button';
                        bt.setAttribute('aria-pressed', c[k[1]] === s ? 'true' : 'false');
                        bt.setAttribute('aria-label', 'Crochet ' + (s === '[' ? 'ouvert vers la droite' : 'ouvert vers la gauche') + ' en ' + nombreDroite(v));
                        bt.onclick = function () { c[k[1]] = s; maj(true); };
                        ch.appendChild(bt);
                    });
                    g.appendChild(ch);
                    crochets.appendChild(g);
                });
                var svg = dessin.querySelector('svg');
                svg.classList.add('cg-colorier-svg');
                var v0 = null, glisse = false;
                svg.addEventListener('pointerdown', function (ev) {
                    ev.preventDefault();
                    v0 = valeurEn(ev, svg); glisse = false;
                    try { svg.setPointerCapture(ev.pointerId); } catch (e) {}
                });
                svg.addEventListener('pointermove', function (ev) {
                    if (v0 == null) return;
                    var v1 = valeurEn(ev, svg);
                    if (v1 === v0 && !glisse) return;
                    glisse = true;
                    var a = Math.min(v0, v1), b = Math.max(v0, v1);
                    var d = params({ a: a, b: b, ca: '', cb: '' }, 'bleu');
                    var tmp = document.createElement('div'); tmp.innerHTML = droite(d);
                    var neuf = tmp.querySelector('svg');
                    while (svg.firstChild) svg.removeChild(svg.firstChild);
                    while (neuf.firstChild) svg.appendChild(neuf.firstChild);
                });
                function lacher(ev) {
                    if (v0 == null) return;
                    var v1 = valeurEn(ev, svg), dep = v0; v0 = null;
                    if (glisse && v1 !== dep) { debut = null; poser(dep, v1); maj(true); return; }
                    // simple touche : début puis fin du coloriage
                    if (debut == null || c.a != null) { vider(); debut = dep; maj(true); }
                    else if (dep !== debut) { poser(debut, dep); debut = null; maj(true); }
                }
                svg.addEventListener('pointerup', lacher);
                svg.addEventListener('pointercancel', function () { v0 = null; maj(false); });
            }
            effacer.onclick = function () { vider(); debut = null; maj(true); };
            maj(false);
        }

        // tracés-réponses révélés quand les trous listés dans data-apres sont justes
        function majRevelations() {
            racine.querySelectorAll('[data-apres]').forEach(function (f) {
                if (f.closest('.cg-corrige')) return;
                var p = f.closest('section.partie'), num = parties.filter(function (x) { return x.el === p; })[0].num;
                var noms = f.dataset.apres.split(/\s+/);
                var tous = noms.every(function (n) { return etat.s['p' + num + '-' + n] === 'ok'; });
                f.classList.toggle('revele', tous);
            });
        }

        // 4. sous-onglets + avancement
        var nav = document.getElementById('parties');
        var barreG = document.getElementById('avancement');
        parties.forEach(function (p) {
            var b = el('button', 'cg-onglet'); b.type = 'button'; b.setAttribute('role', 'tab');
            var niv = p.el.dataset.niveau, nEt = { vert: 1, bleu: 2, rouge: 3 }[niv] || 0;
            var etoiles = nEt ? '<span class="cg-onglet-etoiles ' + niv + '" aria-hidden="true">' + '★★★'.slice(0, nEt) + '<span class="vide">' + '★★★'.slice(nEt) + '</span></span>' : '';
            b.innerHTML = '<span class="cg-onglet-num">' + p.num + '</span><span class="cg-onglet-titre">' + (opts.feuille ? etoiles : p.court) + '</span><span class="cg-onglet-av"></span><span class="cg-onglet-barre"><span></span></span>';
            if (opts.feuille) { b.title = 'Exercice ' + p.num + ' : ' + p.court + (nEt ? ' (' + nEt + ' étoile' + (nEt > 1 ? 's' : '') + ')' : ''); b.setAttribute('aria-label', b.title); }
            b.onclick = function () { ouvrir(p.num, true); };
            p.bouton = b;
            nav.appendChild(b);
            // bas de partie : navigation
            var pied = el('div', 'cg-pied');
            var suiv = parties.length > p.num;
            if (p.num > 1) { var bp = el('button', 'cg-nav', '← ' + LIB.partie + ' ' + (p.num - 1)); bp.type = 'button'; bp.onclick = function () { ouvrir(p.num - 1, true); }; pied.appendChild(bp); }
            var raz = el('button', 'cg-raz lien', 'Effacer mes réponses de ' + LIB.raz); raz.type = 'button';
            raz.onclick = function () {
                if (!confirm('Effacer toutes tes réponses ' + LIB.razConfirm + ' ' + p.num + ' ?')) return;
                p.trous.forEach(function (tr) { delete etat.v[tr.id]; delete etat.s[tr.id]; });
                enregistrerEtat(true); location.reload();
            };
            pied.appendChild(raz);
            if (suiv) { var bs = el('button', 'cg-nav suivant', LIB.partie + ' ' + (p.num + 1) + ' →'); bs.type = 'button'; bs.onclick = function () { ouvrir(p.num + 1, true); }; pied.appendChild(bs); }
            p.el.appendChild(pied);
        });

        function compte(p) {
            var cahier = {};   // trous des exercices cochés « Fait sur mon cahier et corrigé »
            if (p.cahier && etat.cahier) Object.keys(p.cahier).forEach(function (k) { if (etat.cahier[k]) p.cahier[k].forEach(function (id) { cahier[id] = 1; }); });
            var faits = p.trous.filter(function (tr) { var e = etat.s[tr.id]; return cahier[tr.id] || e === 'ok' || e === 'fait'; }).length;
            return { faits: faits, total: p.trous.length };
        }
        function majProgression() {
            var F = 0, T = 0, nFinis = 0;
            parties.forEach(function (p) {
                var c = compte(p); F += c.faits; T += c.total;
                p.bouton.querySelector('.cg-onglet-av').textContent = c.total ? (c.faits === c.total ? '✓ ' : '') + c.faits + ' / ' + c.total : '';
                p.bouton.querySelector('.cg-onglet-barre span').style.width = (c.total ? 100 * c.faits / c.total : 0) + '%';
                p.bouton.classList.toggle('fini', c.total > 0 && c.faits === c.total);
                // commencé : au moins une réponse saisie ou vérifiée (tuiles de la vue épurée : ✓ pointillé)
                p.bouton.classList.toggle('commence', c.faits > 0 || p.trous.some(function (tr) { var v = etat.v[tr.id]; return !!etat.s[tr.id] || (v != null && v !== '' && !(Array.isArray(v) && !v.length)); }));
                if (c.total > 0 && c.faits === c.total) nFinis++;
            });
            barreG.querySelector('.cg-barre span').style.width = (T ? 100 * F / T : 0) + '%';
            barreG.querySelector('.cg-compte').textContent = F + ' / ' + T + ' ' + LIB.unite;
            // vue épurée (feuilles) : avancement compté en exercices terminés
            if (opts.feuille && document.documentElement.classList.contains('accessibilite'))
                barreG.querySelector('.cg-compte').textContent = nFinis + ' sur ' + parties.length + ' exercice' + (parties.length > 1 ? 's' : '') + ' terminé' + (nFinis > 1 ? 's' : '');
            etat.score = F; etat.total = T;
        }
        function ouvrir(n, defiler) {
            if (!parties[n - 1]) n = 1;
            parties.forEach(function (p) {
                var actif = p.num === n;
                p.el.hidden = !actif;
                p.bouton.setAttribute('aria-selected', actif ? 'true' : 'false');
            });
            try { history.replaceState(null, '', '#partie' + n); } catch (e) {}
            etat.partie = n; ecrireLocal(cle, etat);
            // saut direct (pas de défilement doux) en haut de l'exercice, sous le bandeau collant
            if (defiler) {
                var aller = function () {
                    var bandeau = document.querySelector('.navbar');
                    var h = bandeau && /sticky|fixed/.test(getComputedStyle(bandeau).position) ? bandeau.getBoundingClientRect().height : 0;
                    window.scrollTo({ top: Math.max(0, nav.getBoundingClientRect().top + window.scrollY - h - 8), behavior: 'instant' });
                };
                aller(); requestAnimationFrame(aller);
            }
        }

        // 5. envoi en ligne (au plus toutes les 5 min, et quand on quitte la page : mes_resultats ne renvoie que les 200 derniers résultats)
        var minuteur = null, aEnvoyer = false;
        function planifierEnvoi() {
            aEnvoyer = true;
            if (!minuteur) minuteur = setTimeout(envoyer, 300000);
        }
        function envoyer() {
            clearTimeout(minuteur); minuteur = null;
            var se = window.Interactif && Interactif.session();
            if (!aEnvoyer || !se) return;
            aEnvoyer = false;
            Interactif.rpc('enregistrer', {
                p_jeton: se.jeton, p_exercice: 'cours:' + opts.id, p_score: etat.score || 0, p_total: etat.total || 0,
                p_details: { v: etat.v, s: etat.s, n: etat.n, hl: etat.hl, cahier: etat.cahier, t: etat.t }, p_duree: 0
            }).then(function () { majEtatEnvoi('✓ Avancement enregistré en ligne.'); },
                function () { aEnvoyer = true; majEtatEnvoi('Avancement gardé sur cet appareil.'); });
        }
        function majEtatEnvoi(t) { var e = document.getElementById('etat-envoi'); if (e) e.textContent = t; }
        document.addEventListener('visibilitychange', function () { if (document.hidden) { envoyer(); envoyerDessins(); } });
        window.addEventListener('pagehide', function () { envoyer(); envoyerDessins(); });

        majProgression();
        majRevelations();
        var m = /#partie(\d+)/.exec(location.hash);
        ouvrir(m ? Number(m[1]) : (etat.partie || 1), false);
        installerClavier();
        pleinEcran();

        /* 6. Plein écran. Feuilles : seulement l'intitulé de l'exercice, UNE question (li de la liste
           numérotée du cadre) et ses champs. Cours : un encadré entier à la fois (Définition, Exemple…). Les vrais éléments sont gardés (classes CSS), pas copiés :
           saisie, vérification, clavier et enregistrement fonctionnent comme d'habitude. */
        function pleinEcran() {
            var etapes = [], k = -1, actuel = null, ecranTotal = false;
            // pas de bandeau : un petit ✕ dans le coin (pas de touche Échap sur tablette) et deux flèches sous la question
            var bQuitter = el('button', 'cg-focus-quitter', '✕'); bQuitter.type = 'button';
            bQuitter.title = 'Quitter le plein écran'; bQuitter.setAttribute('aria-label', bQuitter.title); bQuitter.hidden = true;
            document.body.appendChild(bQuitter);
            var barre = el('div', 'cg-focus-nav-q');
            var bPrec = el('button', 'cg-focus-fleche', '←'); bPrec.type = 'button';
            var info = el('span', 'cg-focus-info');
            var bSuiv = el('button', 'cg-focus-fleche suivant', '→'); bSuiv.type = 'button';
            barre.appendChild(bPrec); barre.appendChild(info); barre.appendChild(bSuiv);

            parties.forEach(function (p) {
                var rang = 0;
                Array.prototype.filter.call(p.el.querySelectorAll(opts.feuille ? '.cadre.exo' : '.cadre'), function (c) {
                    return !c.parentNode.closest('.cadre') && !c.closest('.cg-corrige') && !c.classList.contains('cg-standard');
                }).forEach(function (cadre, i, tous) {
                    if (!opts.feuille) { etapes.push({ p: p, cadre: cadre, li: null, i: ++rang, n: tous.length }); return; }
                    var ol = cadre.querySelector(':scope > ol');
                    var qs = ol ? Array.prototype.filter.call(ol.children, function (x) { return x.tagName === 'LI'; }) : [];
                    // numéro gardé quand les autres questions sont masquées
                    qs.forEach(function (li, i) { if (!li.hasAttribute('value')) li.value = (ol.start || 1) + i; });
                    if (qs.length) qs.forEach(function (li, i) { etapes.push({ p: p, cadre: cadre, li: li, i: i + 1, n: qs.length }); });
                    else etapes.push({ p: p, cadre: cadre, li: null });
                });
            });

            // bouton rond ⛶ dans le bandeau du haut (à côté de ☰ et ?) : toujours visible
            function bouton() {
                var logo = document.querySelector('.navbar .logo');
                if (!logo || logo.querySelector('.cg-plein-rond')) return;
                var b = el('button', 'cg-plein-rond'); b.type = 'button';
                /* 4 coins « plein écran » + loupe au centre */
                b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                    '<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/>' +
                    '<circle cx="11" cy="11" r="3.3"/><path d="M13.4 13.4L16.2 16.2"/></svg>';
                b.title = opts.feuille ? 'Plein écran : une question à la fois' : 'Plein écran : un encadré à la fois'; b.setAttribute('aria-label', b.title);
                b.onclick = function () { var n = depart(); if (n >= 0) entrer(n); };
                logo.appendChild(b);
            }
            if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bouton); else bouton();
            // question de départ : celle de la dernière case touchée dans l'exercice ouvert, sinon celle au milieu de l'écran
            function depart() {
                var p = parties.filter(function (x) { return !x.el.hidden; })[0], mieux = Infinity, n = -1, mil = window.innerHeight / 2;
                etapes.forEach(function (e, j) {
                    if (e.p !== p || !visible(e)) return;
                    if (n < 0) n = j;
                    var z = e.li || e.cadre;
                    if (dernierTrou && z.contains(dernierTrou)) { mieux = -1; n = j; return; }
                    if (mieux < 0) return;
                    var r = z.getBoundingClientRect(); if (!r.height) return;
                    var d = r.top <= mil && r.bottom >= mil ? 0 : Math.min(Math.abs(r.top - mil), Math.abs(r.bottom - mil));
                    if (d < mieux) { mieux = d; n = j; }
                });
                return n >= 0 ? n : etapes.findIndex(visible);
            }
            function visible(e) { return e && !e.cadre.hidden && !e.cadre.classList.contains('cg-seul-complet'); }
            function voisin(sens) { for (var j = k + sens; j >= 0 && j < etapes.length; j += sens) if (visible(etapes[j])) return j; return -1; }
            function libelle(b, j, sens) {
                b.hidden = j < 0;
                if (j < 0) return;
                var autre = etapes[j].cadre !== actuel.cadre;
                b.title = !opts.feuille ? (sens < 0 ? 'Encadré précédent' : 'Encadré suivant')
                    : sens < 0 ? (autre ? 'Exercice précédent' : 'Question précédente') : (autre ? 'Exercice suivant' : 'Question suivante');
                b.setAttribute('aria-label', b.title);
                b.onclick = function () { montrer(j); };
            }
            function montrer(n) {
                var e = etapes[n];
                if (!e) return;
                if (actuel) { actuel.cadre.classList.remove('cg-focus-cadre', 'cg-focus-avec-q'); if (actuel.li) actuel.li.classList.remove('cg-focus-q'); }
                if (e.p.el.hidden) ouvrir(e.p.num, false);
                k = n; actuel = e;
                e.cadre.classList.add('cg-focus-cadre');
                if (e.li) { e.cadre.classList.add('cg-focus-avec-q'); e.li.classList.add('cg-focus-q'); }
                info.textContent = e.li || !opts.feuille ? e.i + ' / ' + e.n : '';
                libelle(bPrec, voisin(-1), -1); libelle(bSuiv, voisin(1), 1);
                e.cadre.appendChild(barre);
                if (e.cadre._cgSur) e.cadre._cgSur.placer();
                bQuitter.hidden = false;
                document.body.classList.add('cg-focus');
                e.cadre.scrollTop = 0;
            }
            function entrer(n) {
                var d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen;
                if (f && !(document.fullscreenElement || document.webkitFullscreenElement)) {
                    try { var pr = f.call(d); ecranTotal = true; if (pr && pr.catch) pr.catch(function () { ecranTotal = false; }); } catch (x) { ecranTotal = false; }
                }
                montrer(n);
            }
            function quitter() {
                if (!actuel) return;
                var e = actuel;
                e.cadre.classList.remove('cg-focus-cadre', 'cg-focus-avec-q');
                if (e.li) e.li.classList.remove('cg-focus-q');
                actuel = null; k = -1;
                if (barre.parentNode) barre.parentNode.removeChild(barre);
                bQuitter.hidden = true;
                document.body.classList.remove('cg-focus');
                if (e.cadre._cgSur) e.cadre._cgSur.placer();
                if (ecranTotal && (document.fullscreenElement || document.webkitFullscreenElement)) {
                    var s = document.exitFullscreen || document.webkitExitFullscreen;
                    try { var pr = s.call(document); if (pr && pr.catch) pr.catch(function () {}); } catch (x) {}
                }
                ecranTotal = false;
                (e.li || e.cadre).scrollIntoView({ block: 'center' });
            }
            bQuitter.onclick = quitter;
            ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
                document.addEventListener(ev, function () { if (!(document.fullscreenElement || document.webkitFullscreenElement) && ecranTotal) { ecranTotal = false; quitter(); } });
            });
            document.addEventListener('keydown', function (ev) {
                if (ev.key === 'Escape' && actuel && !ev.defaultPrevented && !document.body.classList.contains('cg-retour-ouvert')) quitter();
            });
        }

        // bouton « Un souci ? Une idée ? » : contexte = partie ouverte + cadre de la dernière case touchée
        var dernierTrou = null;
        racine.addEventListener('focusin', function (e) { var t = e.target.closest('[data-id]'); if (t) dernierTrou = t; });
        racine.addEventListener('pointerdown', function (e) { var t = e.target.closest('[data-id]'); if (t) dernierTrou = t; });
        navigationFlottante();
        surligneur();

        /* 7. Surligneur (mode accessibilité de site.js seulement) : rond en bas à droite, au-dessus du clavier,
           qui ouvre une palette jaune / vert / rose + gomme. Couleur choisie : chaque texte sélectionné dans un
           cadre (souris, ou Maj + flèches) est surligné ; gomme : sélectionner efface, cliquer sur un surlignage l'enlève.
           Dans une formule KaTeX, on surligne ce qu'on veut (un nombre d'un ensemble…) ; un morceau entièrement couvert
           est coloré d'un bloc. Pas dans les champs ni dans les corrigés dépliés.
           Enregistré avec l'avancement : etat.hl[p<partie>-n<rang>] = [[début, fin, couleur], …], positions comptées
           en caractères dans le texte du cadre (formules comprises, sans leur MathML). */
        function surligneur() {
            if (!document.documentElement.classList.contains('accessibilite')) return;
            etat.hl = etat.hl || {};   // (etat.h : anciens surlignages, formule = 1 caractère, abandonnés)
            var COULEURS = { j: { nom: 'jaune', hex: '#ffd43b' }, v: { nom: 'vert', hex: '#69db7c' }, r: { nom: 'rose', hex: '#f783ac' } };
            var EXCLUS = 'button, input, textarea, select, svg, canvas, .cg-trou, .cg-corrige, .cg-postit, .cg-retour, .placer, .colorier, .katex-mathml, .cg-indic, .cg-affichage, .cg-std-main, .cg-sur, .cg-surl-calque';
            // cadres à compléter (p<partie>-n<rang>) et énoncés de l'« Affichage standard » des feuilles (p<partie>-s<rang>),
            // chacun avec ses propres surlignages
            var cadres = [];   // { el, id }
            parties.forEach(function (p) {
                var kn = 0, ks = 0;
                Array.prototype.filter.call(p.el.querySelectorAll('.cadre'), function (c) { return !c.parentNode.closest('.cadre') && !c.closest('.cg-corrige'); })
                    .forEach(function (c) {
                        var std = c.classList.contains('cg-standard');
                        cadres.push({ el: c, id: 'p' + p.num + (std ? '-s' + (++ks) : '-n' + (++kn)) });
                    });
                // texte posé hors cadre, directement dans la partie (paragraphes, listes, tableaux, sous-titres) :
                // chaque bloc a ses propres surlignages (p<partie>-h<rang>)
                var kh = 0;
                Array.prototype.forEach.call(p.el.children, function (b) {
                    if (!b.matches('p, ul, ol, h3, h4, .tableau, table, blockquote') || b.matches(EXCLUS) || b.querySelector('.cadre')) return;
                    if (!/\S/.test(b.textContent)) return;
                    cadres.push({ el: b, id: 'p' + p.num + '-h' + (++kh) });
                });
            });
            if (!cadres.length) return;
            // affiché à l'écran ? (pas offsetParent : il vaut null pour le cadre du plein écran, en position fixed)
            function affiche(x) { return x.getClientRects().length > 0; }

            // morceaux de texte du cadre, dans l'ordre : nœuds texte (y compris ceux des formules KaTeX, caractère par caractère)
            function unites(cadre) {
                var l = [], pos = 0;
                (function parcourir(n) {
                    for (var c = n.firstChild; c; c = c.nextSibling) {
                        if (c.nodeType === 3) { l.push({ n: c, a: pos, b: pos + c.data.length }); pos += c.data.length; }
                        else if (c.nodeType === 1) {
                            if (c.matches(EXCLUS)) continue;
                            parcourir(c);
                        }
                    }
                })(cadre);
                return l;
            }
            function effacerMarques(cadre) {
                cadre.querySelectorAll('mark.cg-surl').forEach(function (m) {
                    var par = m.parentNode;
                    while (m.firstChild) par.insertBefore(m.firstChild, m);
                    par.removeChild(m); par.normalize();
                });
                cadre.querySelectorAll('.cg-surl:not(mark)').forEach(function (k) { k.classList.remove('cg-surl', 'cg-surl-j', 'cg-surl-v', 'cg-surl-r'); delete k.dataset.surl; });
            }
            function dessiner(c) {
                effacerMarques(c.el);
                var zones = etat.hl[c.id] || [];
                if (!zones.length) return;
                var us = unites(c.el), parNoeud = new Map(), faits = new Set();
                us.forEach(function (u) { parNoeud.set(u.n, u); });
                // formules : le plus grand morceau (formule entière, ensemble, nombre…) couvert par UNE zone est
                // coloré d'un bloc (fond continu, espaces compris) ; sinon on descend jusqu'aux caractères
                function couvrir(e) {
                    var tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), t, a = null, b = null, liste = [];
                    while ((t = tw.nextNode())) { var u = parNoeud.get(t); if (!u) continue; liste.push(u); if (a === null) a = u.a; b = u.b; }
                    if (a === null || a === b) return;
                    for (var i = 0; i < zones.length; i++) {
                        if (zones[i][0] <= a && zones[i][1] >= b) {
                            e.classList.add('cg-surl', 'cg-surl-' + zones[i][2]); e.dataset.surl = i;
                            liste.forEach(function (u) { faits.add(u); });
                            return;
                        }
                    }
                    Array.prototype.forEach.call(e.children, function (x) { if (!x.matches(EXCLUS)) couvrir(x); });
                }
                c.el.querySelectorAll('.katex').forEach(function (k) { if (!k.closest(EXCLUS)) couvrir(k); });
                us.forEach(function (u) {
                    if (faits.has(u)) return;
                    var segs = [];
                    zones.forEach(function (z, i) {
                        var s = Math.max(z[0], u.a), e = Math.min(z[1], u.b);
                        if (s < e) segs.push({ s: s - u.a, e: e - u.a, c: z[2], i: i });
                    });
                    if (!segs.length) return;
                    segs.sort(function (x, y) { return y.s - x.s; }).forEach(function (sg) {
                        var t = u.n;
                        if (!/\S/.test(t.data.slice(sg.s, sg.e))) return;    // espaces seuls entre deux blocs : rien
                        if (sg.e < t.data.length) t.splitText(sg.e);
                        var milieu = sg.s > 0 ? t.splitText(sg.s) : t;
                        var m = el('mark', 'cg-surl cg-surl-' + sg.c); m.dataset.surl = sg.i;
                        milieu.parentNode.insertBefore(m, milieu); m.appendChild(milieu);
                    });
                });
                fond(c);
            }
            /* Fond des surlignages : les <mark> ne donnent que la couleur du texte ; le fond est un calque derrière le
               texte du cadre, UN rectangle à coins arrondis par ligne et par zone (pas de petits blocs séparés dans les
               formules KaTeX). Recalculé quand le cadre change de taille (partie ouverte, zoom, case remplie…). */
            function fond(c) {
                var calque = c.el.querySelector(':scope > .cg-surl-calque');
                var zones = etat.hl[c.id] || [];
                if (!zones.length) { if (calque) calque.remove(); return; }
                if (!calque) {
                    calque = el('div', 'cg-surl-calque'); calque.setAttribute('aria-hidden', 'true');
                    c.el.appendChild(calque); c.el.classList.add('cg-surl-porteur');
                }
                calque.textContent = '';
                if (!affiche(c.el)) return;
                // (cadre en plein écran : position fixed + défilement interne → on compte le défilement)
                // origine et échelle prises sur le calque lui-même (inset 0, défile avec le cadre) : justes aussi sous
                // le zoom CSS des loupes de la vue épurée (site.js), où les rectangles écran sont multipliés par le zoom
                var us = unites(c.el), cr = calque.getBoundingClientRect();
                var ech = calque.offsetWidth ? cr.width / calque.offsetWidth : 1;
                if (!(ech > 0.01)) ech = 1;
                var ox = cr.left, oy = cr.top;
                function point(pos, fin) {
                    for (var i = 0; i < us.length; i++) {
                        var u = us[i];
                        if (fin ? (pos > u.a && pos <= u.b) : (pos >= u.a && pos < u.b)) return [u.n, pos - u.a];
                    }
                    return null;
                }
                zones.forEach(function (z, iz) {
                    var d = point(z[0], false), f = point(z[1], true);
                    if (!d || !f) return;
                    var r = document.createRange();
                    try { r.setStart(d[0], d[1]); r.setEnd(f[0], f[1]); } catch (e) { return; }
                    // regroupe les rectangles par ligne (chevauchement vertical) puis réunion horizontale
                    var lignes = [];
                    Array.prototype.forEach.call(r.getClientRects(), function (q) {
                        if (q.width < 2 || q.height < 2) return;   // (MathML masqué de KaTeX : 1 px)
                        for (var i = 0; i < lignes.length; i++) {
                            var L = lignes[i], h = Math.min(q.bottom, L.b) - Math.max(q.top, L.t);
                            if (h > 0.4 * Math.min(q.height, L.b - L.t)) {
                                L.l = Math.min(L.l, q.left); L.r = Math.max(L.r, q.right);
                                L.t = Math.min(L.t, q.top); L.b = Math.max(L.b, q.bottom); return;
                            }
                        }
                        lignes.push({ l: q.left, r: q.right, t: q.top, b: q.bottom });
                    });
                    lignes.forEach(function (L) {
                        var b = el('div', 'cg-surl-fond cg-surl-' + z[2]); b.dataset.surl = iz;
                        b.style.left = ((L.l - ox) / ech - 2) + 'px'; b.style.top = ((L.t - oy) / ech) + 'px';
                        b.style.width = ((L.r - L.l) / ech + 4) + 'px'; b.style.height = ((L.b - L.t) / ech) + 'px';
                        calque.appendChild(b);
                    });
                });
            }
            // zones [s, e[ retirées de la liste (gomme, ou avant de poser une autre couleur)
            function retirer(zones, s, e) {
                var res = [];
                zones.forEach(function (z) {
                    if (z[1] <= s || z[0] >= e) { res.push(z); return; }
                    if (z[0] < s) res.push([z[0], s, z[2]]);
                    if (z[1] > e) res.push([e, z[1], z[2]]);
                });
                return res;
            }
            function fusionner(zones) {
                zones.sort(function (x, y) { return x[0] - y[0]; });
                var res = [];
                zones.forEach(function (z) {
                    var d = res[res.length - 1];
                    if (d && d[2] === z[2] && z[0] <= d[1]) d[1] = Math.max(d[1], z[1]); else res.push(z.slice());
                });
                return res;
            }
            function enregistrer(c, zones) {
                var txt = unites(c.el).map(function (u) { return u.n.data; }).join('');
                zones = zones.filter(function (z) { return /\S/.test(txt.slice(z[0], z[1])); });
                if (zones.length) etat.hl[c.id] = zones; else delete etat.hl[c.id];
                dessiner(c); enregistrerEtat(true);
            }
            // sélection -> [début, fin[ dans le texte du cadre
            function bornes(c, r) {
                var s = null, e = null;
                unites(c.el).forEach(function (u) {
                    var a, b;
                    {
                        var lg = u.n.data.length;
                        var da = u.n === r.startContainer ? r.startOffset : (r.comparePoint(u.n, 0) === 0 ? 0 : -1);
                        if (da < 0) return;
                        if (u.n !== r.endContainer && r.comparePoint(u.n, 0) === 1) return;
                        var db = u.n === r.endContainer ? r.endOffset : lg;
                        if (da >= db) return;
                        a = u.a + da; b = u.a + db;
                    }
                    if (s === null || a < s) s = a;
                    if (e === null || b > e) e = b;
                });
                return s === null ? null : [s, e];
            }

            // (anciens surlignages réduits à des espaces : retirés au chargement)
            cadres.forEach(function (c) {
                var zs = etat.hl[c.id]; if (!zs) return;
                var txt = unites(c.el).map(function (u) { return u.n.data; }).join('');
                zs = zs.filter(function (z) { return /\S/.test(txt.slice(z[0], z[1])); });
                if (zs.length) etat.hl[c.id] = zs; else delete etat.hl[c.id];
            });
            cadres.forEach(dessiner);
            // le fond suit la mise en page : taille du cadre, polices chargées, cases remplies
            var aRedessiner = new Set(), prevu = false;
            function plusTard(c) {
                if (!etat.hl[c.id]) return;
                aRedessiner.add(c);
                if (prevu) return; prevu = true;
                requestAnimationFrame(function () { prevu = false; aRedessiner.forEach(fond); aRedessiner.clear(); });
            }
            if (window.ResizeObserver) {
                var obs = new ResizeObserver(function (es) {
                    es.forEach(function (e) { cadres.forEach(function (c) { if (c.el === e.target) plusTard(c); }); });
                });
                cadres.forEach(function (c) { obs.observe(c.el); });
            }
            window.addEventListener('resize', function () { cadres.forEach(plusTard); });
            if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { cadres.forEach(plusTard); });
            document.addEventListener('input', function (ev) { cadres.forEach(function (c) { if (c.el.contains(ev.target)) plusTard(c); }); });

            // ---- palette ----
            function icone(coul) {
                return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">' +
                    '<rect x="1.5" y="18.6" width="11" height="3.6" rx="1.2" fill="' + coul + '" opacity=".75"/>' +
                    '<g transform="rotate(45 13 11)" stroke="#2b2b2b" stroke-width="1.2" stroke-linejoin="round">' +
                    '<rect x="10" y="0.5" width="6" height="10.5" rx="1.3" fill="' + coul + '"/>' +
                    '<path d="M9.6 11h6.8l-.9 2.6h-5z" fill="#2b2b2b"/>' +
                    '<path d="M10.8 13.6h4.4l-1.3 4.6h-1.8z" fill="' + coul + '"/></g></svg>';
            }
            var GOMME = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">' +
                '<path d="M3 21h18" stroke="#868e96" stroke-width="1.6" stroke-linecap="round"/>' +
                '<g transform="rotate(-40 12 12)" stroke="#2b2b2b" stroke-width="1.2" stroke-linejoin="round">' +
                '<rect x="3.5" y="8" width="17" height="8" rx="1.6" fill="#fff"/><path d="M11 8h8a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-8z" fill="#74c0fc"/></g></svg>';

            /* Rond, trois états : vide (éteint) → clic : contour en pointillés + palette ouverte (choix de la couleur
               ou de la gomme) → clic : contour plein, palette fermée, surligneur ACTIF (il le reste) → clic : éteint. */
            var outil = 'j', etatRond = 'off', actif = false;
            var rond = el('button', 'cg-surl-rond'); rond.type = 'button';
            rond.addEventListener('contextmenu', function (e) { e.preventDefault(); });
            var palette = el('div', 'cg-surl-palette'); palette.hidden = true;
            palette.setAttribute('role', 'group'); palette.setAttribute('aria-label', 'Couleur du surligneur');
            var boutons = {};
            Object.keys(COULEURS).concat('gomme').forEach(function (k) {
                var b = el('button', 'cg-surl-outil' + (k === 'gomme' ? ' gomme' : '')); b.type = 'button';
                if (k === 'gomme') b.innerHTML = GOMME; else b.style.setProperty('--surl', COULEURS[k].hex);
                b.title = k === 'gomme' ? 'Gomme : sélectionne ou clique sur un surlignage pour l\'effacer' : 'Surligneur ' + COULEURS[k].nom;
                b.setAttribute('aria-label', b.title);
                b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
                b.addEventListener('click', function () { outil = k; majRond(); });
                boutons[k] = b; palette.appendChild(b);
            });
            document.body.appendChild(palette); document.body.appendChild(rond);
            function passer(e) { etatRond = e; actif = e === 'actif'; majRond(); }
            function majRond() {
                palette.hidden = etatRond !== 'choix';
                Object.keys(boutons).forEach(function (x) { boutons[x].setAttribute('aria-pressed', x === outil ? 'true' : 'false'); });
                document.body.classList.toggle('cg-surl-mode', actif);
                document.body.classList.toggle('cg-surl-gomme', actif && outil === 'gomme');
                rond.innerHTML = outil === 'gomme' ? GOMME : icone(COULEURS[outil].hex);
                rond.classList.toggle('choix', etatRond === 'choix');
                rond.classList.toggle('actif', actif);
                rond.setAttribute('aria-pressed', actif ? 'true' : 'false');
                rond.setAttribute('aria-expanded', etatRond === 'choix' ? 'true' : 'false');
                rond.title = etatRond === 'choix' ? 'Choisis la couleur, puis clique ici pour activer le surligneur'
                    : actif ? 'Éteindre le surligneur' : 'Surligneur : choisir la couleur';
                rond.setAttribute('aria-label', rond.title);
            }
            rond.addEventListener('click', function () { passer(etatRond === 'off' ? 'choix' : etatRond === 'choix' ? 'actif' : 'off'); });
            document.addEventListener('keydown', function (ev) {
                if (ev.key === 'Escape' && etatRond !== 'off') { passer('off'); rond.focus(); }
            });
            function apresUsage() {}
            passer('off');

            // ---- surligner / gommer à la fin d'une sélection ----
            function appliquer() {
                if (!actif) return;
                var sel = window.getSelection();
                if (!sel || sel.isCollapsed || !sel.rangeCount) return;
                // toutes les bornes d'abord : redessiner un cadre modifie les nœuds de la sélection
                var r = sel.getRangeAt(0), aFaire = [];
                cadres.forEach(function (c) {
                    if (!affiche(c.el) || !r.intersectsNode(c.el)) return;
                    var bn = bornes(c, r);
                    if (bn) aFaire.push({ c: c, bn: bn });
                });
                if (!aFaire.length) return;
                sel.removeAllRanges();
                aFaire.forEach(function (x) {
                    var zones = retirer(etat.hl[x.c.id] || [], x.bn[0], x.bn[1]);
                    if (outil !== 'gomme') zones = fusionner(zones.concat([[x.bn[0], x.bn[1], outil]]));
                    enregistrer(x.c, zones);
                });
                apresUsage();
            }
            function horsTexte(t) { return t.closest && t.closest('input, textarea, select, button, .cg-trou, .cg-surl-palette, .cg-surl-rond, .cg-pave'); }
            document.addEventListener('mouseup', function (ev) { if (actif && !horsTexte(ev.target)) setTimeout(appliquer, 0); });
            document.addEventListener('touchend', function (ev) { if (actif && !horsTexte(ev.target)) setTimeout(appliquer, 350); });
            document.addEventListener('keyup', function (ev) { if (actif && ev.shiftKey === false && /^(Shift|Arrow)/.test(ev.key) && !horsTexte(ev.target)) appliquer(); });
            // gomme : un clic sur un surlignage l'enlève entièrement
            document.addEventListener('click', function (ev) {
                if (!actif || outil !== 'gomme') return;
                var m = ev.target.closest && ev.target.closest('.cg-surl');
                if (!m) {
                    // pas sur une lettre surlignée : un fond de surlignage sous le clic, à 6 px près (espace, caractère seul…)
                    var MARGE = 6, mieux = Infinity;
                    document.querySelectorAll('.cg-surl-fond').forEach(function (f) {
                        var q = f.getBoundingClientRect();
                        var dx = Math.max(q.left - ev.clientX, 0, ev.clientX - q.right), dy = Math.max(q.top - ev.clientY, 0, ev.clientY - q.bottom);
                        var d = Math.max(dx, dy);
                        if (d <= MARGE && d < mieux) { mieux = d; m = f; }
                    });
                }
                if (!m) return;
                var sel = window.getSelection();
                if (sel && !sel.isCollapsed) return;
                var c = cadres.filter(function (x) { return x.el.contains(m); })[0];
                if (!c) return;
                var i = Number(m.dataset.surl), zones = (etat.hl[c.id] || []).slice();
                if (!(i >= 0 && i < zones.length)) return;
                zones.splice(i, 1);
                ev.preventDefault();
                enregistrer(c, zones);
                apresUsage();
            });
        }

        retours(opts, function () {
            var p = parties.filter(function (x) { return !x.el.hidden; })[0] || parties[0];
            var c = { partie: p ? p.num : null, court: p ? p.court : '', cadres: [] };
            if (!p) return c;
            // tous les cadres de la partie ouverte (Définition 2, Propriété 3, Exemple 5, Exercice 4…)
            var liste = Array.from(p.el.querySelectorAll('.cadre')).filter(function (x) { return !x.parentNode.closest('.cadre'); }), avant = '';
            liste.forEach(function (x) {
                var t = titreCadre(x);
                if (!t) t = (NOMS_CADRES[(x.className.match(/\b(dfn|prp|dem|exemple|noter|attention|methode)\b/) || [])[1]] || 'Encadré') + (avant ? ' (après ' + avant + ')' : '');
                else avant = t.split(' – ')[0];
                c.cadres.push(t);
            });
            // présélection : cadre de la dernière case touchée, sinon cadre au milieu de l'écran
            var choisi = null;
            if (dernierTrou && p.el.contains(dernierTrou)) { choisi = dernierTrou.closest('.cadre'); c.trou = dernierTrou.dataset.id; }
            if (!choisi) {
                var mil = window.innerHeight / 2, mieux = Infinity;
                liste.forEach(function (x) {
                    var r = x.getBoundingClientRect(); if (!r.height) return;
                    var d = r.top <= mil && r.bottom >= mil ? 0 : Math.min(Math.abs(r.top - mil), Math.abs(r.bottom - mil));
                    if (d < mieux && d < window.innerHeight / 2) { mieux = d; choisi = x; }
                });
            }
            while (choisi && choisi.parentNode.closest('.cadre')) choisi = choisi.parentNode.closest('.cadre');
            var k = liste.indexOf(choisi);
            c.cadre = k >= 0 ? c.cadres[k] : '';
            return c;
        });
        window.addEventListener('hashchange', function () { var h = /#partie(\d+)/.exec(location.hash); if (h) ouvrir(Number(h[1]), false); });

        // reprise depuis un autre appareil : la version en ligne la plus récente gagne
        if (s && window.Interactif) {
            Interactif.rpc('mes_resultats', { p_jeton: s.jeton }).then(function (l) {
                var r = (l || []).filter(function (x) { return x.exercice === 'cours:' + opts.id; })[0];
                if (r && r.details && (r.details.t || 0) > (etat.t || 0)) {
                    etat.v = r.details.v || {}; etat.s = r.details.s || {}; etat.n = r.details.n || etat.n; etat.hl = r.details.hl || etat.hl; etat.cahier = r.details.cahier || etat.cahier; etat.t = r.details.t;
                    ecrireLocal(cle, etat);
                    location.reload();
                }
            }, function () {});
            // écritures à la main faites sur un autre appareil (plus récentes) ; envoi de celles d'ici
            Interactif.rpc('cours_dessins_eleve', { p_jeton: s.jeton, p_cours: opts.id }).then(function (enLigne) {
                enLigne = enLigne || {};
                var change = false;
                Object.keys(enLigne).forEach(function (id) {
                    var m = Date.parse(enLigne[id].maj) || 0;
                    if (!stock.p[id] && (!stock.t[id] || m > stock.t[id] + 1000)) { dessins[id] = enLigne[id].traits; stock.t[id] = m; change = true; }
                });
                Object.keys(dessins).forEach(function (id) { if (!enLigne[id] && !stock.p[id]) stock.p[id] = true; });
                ecrireLocal(cleDessins, stock);
                if (change) { location.reload(); return; }
                Object.keys(indicateurs).forEach(majIndicateur);
                if (Object.keys(stock.p).length) envoyerDessins();
            }, function () {});
        }
    }

    /* ---------- Bouton « Un souci ? Une idée ? » ----------
       Visible pour les comptes COMPTES. Le message part dans la messagerie habituelle (envoyer_message :
       onglet « Messages » de l'espace prof, réponse lue par l'élève dans son onglet Messages), précédé de
       « ⚠️ Souci » ou « 💡 Idée », du cours et de l'endroit (partie, cadre, case), et suivi de l'appareil.
       Sans connexion ou en cas d'échec, le message attend sur l'appareil et repart plus tard. */
    var GENRES = { souci: { icone: '⚠️', lib: 'Quelque chose ne marche pas', court: 'Souci' },
                   idee:  { icone: '💡', lib: 'J\'ai une idée', court: 'Idée' } };
    /* Boutons ronds empilés au-dessus de la bulle 💬 (en bas à gauche) : 🧑‍🎓 retour à l'espace élève,
       📄 onglet « Exercices » (feuilles). Pour tous les élèves ; le texte se déplie au survol comme la bulle. */
    var RACINE_ESPACE = (function () {
        var sc = document.currentScript;
        return sc ? sc.src.replace(/cours-gc\.js(\?.*)?$/, '') : '';
    })();
    function navigationFlottante() {
        if (!RACINE_ESPACE || document.querySelector('.cg-nav-flottante')) return;
        var pile = el('div', 'cg-nav-flottante');
        [{ icone: '📄', texte: 'Feuilles d\'exercices', href: RACINE_ESPACE + '#exercices' },
         { icone: '🧑‍🎓', texte: 'Retour à l\'espace élève', href: RACINE_ESPACE }].forEach(function (b) {
            var a = el('a', 'cg-nav-bouton');
            a.href = b.href; a.setAttribute('aria-label', b.texte); a.title = b.texte;
            a.innerHTML = '<span class="cg-retour-icone" aria-hidden="true">' + b.icone + '</span><span class="cg-retour-texte" aria-hidden="true">' + b.texte + '</span>';
            pile.appendChild(a);
        });
        document.body.appendChild(pile);
    }

    var NOMS_CADRES = { dfn: 'Définition', prp: 'Propriété', dem: 'Démonstration', exemple: 'Exemple', noter: 'À noter', attention: 'Attention', methode: 'Méthode' };
    // titre lisible d'un cadre : texte du .cadre-titre, maths KaTeX gardées une seule fois (sans le MathML)
    function titreCadre(cadre) {
        var t = cadre && cadre.querySelector('.cadre-titre');
        if (!t) return '';
        var copie = t.cloneNode(true);
        copie.querySelectorAll('.katex-mathml, .cg-indic, button').forEach(function (x) { x.remove(); });
        return copie.textContent.replace(/\s+/g, ' ').replace(/[\s–-]+$/, '').trim().slice(0, 120);
    }

    function retours(opts, contexte) {
        var s = window.Interactif ? Interactif.session() : null;
        if (!s || COMPTES.indexOf(codeSession(s)) < 0) return;
        var code = codeSession(s);
        var cleAttente = 'cours-gc:' + code + ':retours-attente', cleVu = 'cours-gc:' + code + ':retours-vu';
        var mesRetours = [];

        var bouton = el('button', 'cg-retour-bouton');
        bouton.type = 'button';
        bouton.setAttribute('aria-label', 'Un souci ? Une idée ?');
        bouton.innerHTML = '<span class="cg-retour-icone" aria-hidden="true">💬</span><span class="cg-retour-texte" aria-hidden="true">Un souci ? Une idée ?</span><span class="cg-retour-pastille" hidden></span>';
        document.body.appendChild(bouton);

        var fond = el('div', 'cg-retour-fond');
        fond.hidden = true;
        fond.innerHTML =
            '<div class="cg-retour-boite" role="dialog" aria-modal="true" aria-labelledby="cg-retour-titre">' +
            '<button type="button" class="cg-retour-fermer" aria-label="Fermer">✕</button>' +
            '<h2 id="cg-retour-titre">Dis-moi !</h2>' +
            '<div class="cg-retour-genres" role="radiogroup" aria-label="Type de message">' +
            Object.keys(GENRES).map(function (g) {
                return '<button type="button" role="radio" aria-checked="false" data-genre="' + g + '"><span aria-hidden="true">' + GENRES[g].icone + '</span> ' + GENRES[g].lib + '</button>';
            }).join('') + '</div>' +
            '<label class="cg-retour-lieu"><span>C\'est à propos de :</span> <select></select></label>' +
            '<label class="cg-retour-lab" for="cg-retour-texte"></label>' +
            '<textarea id="cg-retour-texte" rows="5" maxlength="1600"></textarea>' +
            '<div class="cg-retour-pj">' +
            '<button type="button" class="cg-retour-capturer"><span aria-hidden="true">📷</span> Capturer l\'écran</button>' +
            '<label class="cg-retour-fichier"><span aria-hidden="true">📎</span> Joindre une image <input type="file" accept="image/*" hidden></label>' +
            '<span class="cg-retour-apercu" hidden><img alt="Capture jointe"> <button type="button" class="cg-retour-retirer">retirer</button></span>' +
            '</div>' +
            '<p class="aide cg-retour-pj-aide">Tu peux aussi coller une capture dans le message (Ctrl+V / ⌘V). Vérifie qu\'elle ne montre que la page du cours.</p>' +
            '<div class="cg-retour-actions"><button type="button" class="cg-retour-envoyer">Envoyer</button><span class="cg-retour-etat" aria-live="polite"></span></div>' +
            '<details class="cg-retour-mes"><summary>Mes messages</summary><div class="cg-retour-liste"></div>' +
            '<p class="aide"><a href="' + '../../index.html#echange' + '">Tous mes messages</a></p></details>' +
            '</div>';
        document.body.appendChild(fond);
        var boite = fond.querySelector('.cg-retour-boite'), texte = fond.querySelector('textarea'),
            lieu = fond.querySelector('.cg-retour-lieu'), etatEl = fond.querySelector('.cg-retour-etat'),
            lab = fond.querySelector('.cg-retour-lab'), envoyerB = fond.querySelector('.cg-retour-envoyer');
        var genre = null, ctx = null;

        // Capture jointe : réduite (JPEG, 1600 px de large au plus, < 900 000 caractères) comme dans l'onglet Messages
        var image = null, apercuPj = fond.querySelector('.cg-retour-apercu'), champPj = fond.querySelector('.cg-retour-fichier input'),
            capturerB = fond.querySelector('.cg-retour-capturer');
        function retirerImage() { image = null; apercuPj.hidden = true; champPj.value = ''; }
        function depuisCanvas(src, w, h) {
            var k = Math.min(1, 1600 / w), cv = document.createElement('canvas');
            cv.width = Math.round(w * k); cv.height = Math.round(h * k);
            var c2 = cv.getContext('2d');
            c2.fillStyle = '#fff'; c2.fillRect(0, 0, cv.width, cv.height);
            c2.drawImage(src, 0, 0, cv.width, cv.height);
            var q = 0.82, d = cv.toDataURL('image/jpeg', q);
            while (d.length > 900000 && q > 0.3) { q -= 0.15; d = cv.toDataURL('image/jpeg', q); }
            if (d.length > 900000) { etatEl.textContent = 'Capture trop lourde, essaie d\'en prendre une plus petite.'; etatEl.className = 'cg-retour-etat faux'; return; }
            image = d;
            apercuPj.querySelector('img').src = d;
            apercuPj.hidden = false; etatEl.textContent = ''; etatEl.className = 'cg-retour-etat';
        }
        function prendreImage(fichier) {
            if (!fichier || !/^image\//.test(fichier.type)) return;
            etatEl.textContent = 'Préparation de la capture…'; etatEl.className = 'cg-retour-etat';
            var url = URL.createObjectURL(fichier), img = new Image();
            img.onload = function () { URL.revokeObjectURL(url); depuisCanvas(img, img.width, img.height); };
            img.onerror = function () { URL.revokeObjectURL(url); etatEl.textContent = 'Ce fichier n\'est pas une image lisible.'; etatEl.className = 'cg-retour-etat faux'; };
            img.src = url;
        }
        champPj.onchange = function () { prendreImage(champPj.files[0]); };
        fond.querySelector('.cg-retour-retirer').onclick = retirerImage;
        texte.addEventListener('paste', function (e) {
            var items = (e.clipboardData && e.clipboardData.items) || [];
            for (var i = 0; i < items.length; i++) {
                if (items[i].kind === 'file' && /^image\//.test(items[i].type)) { e.preventDefault(); prendreImage(items[i].getAsFile()); return; }
            }
        });
        // « Capturer l'écran » : la fenêtre se cache, le navigateur demande quoi partager (cet onglet proposé
        // d'abord), on prend une image puis la fenêtre revient. Sans getDisplayMedia (iPad, iPhone) : bouton caché.
        var peutCapturer = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) && !/iPad|iPhone|Android/.test(appareil());
        capturerB.hidden = !peutCapturer;
        capturerB.onclick = function () {
            fond.style.visibility = 'hidden';
            var flux = null;
            navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'browser' }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include' }).then(function (f) {
                flux = f;
                var v = document.createElement('video');
                v.muted = true; v.playsInline = true; v.srcObject = f;
                return v.play().then(function () {
                    return new Promise(function (ok) { setTimeout(ok, 350); });   // laisser la fenêtre disparaître de l'image
                }).then(function () { depuisCanvas(v, v.videoWidth, v.videoHeight); });
            }).catch(function (x) {
                if (x && x.name !== 'NotAllowedError' && x.name !== 'AbortError') {
                    etatEl.textContent = 'Capture impossible ici : utilise « Joindre une image » ou colle ta capture.'; etatEl.className = 'cg-retour-etat presque';
                }
            }).then(function () {
                if (flux) flux.getTracks().forEach(function (t) { t.stop(); });
                fond.style.visibility = '';
                capturerB.focus();
            });
        };

        function choisir(g) {
            genre = g;
            fond.querySelectorAll('[data-genre]').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.genre === g ? 'true' : 'false'); });
            lab.textContent = g === 'idee' ? 'Ton idée (ce qui t\'aiderait, ce que tu aimerais avoir) :' : 'Qu\'est-ce qui ne marche pas ? Qu\'est-ce que tu as fait juste avant ?';
            texte.placeholder = g === 'idee' ? 'Par exemple : une touche en plus sur le clavier, écrire plus gros…' : 'Par exemple : la case ne se valide pas alors que ma réponse est juste…';
        }
        fond.querySelectorAll('[data-genre]').forEach(function (b) { b.onclick = function () { choisir(b.dataset.genre); texte.focus(); }; });

        function ouvrirBoite() {
            ctx = contexte();
            var sel = lieu.querySelector('select'), partieLib = ctx.court ? LIB.partie + ' ' + ctx.partie + ' · ' + ctx.court : '';
            sel.innerHTML = '';
            var opt = function (v, t) { var o = document.createElement('option'); o.value = v; o.textContent = t; sel.appendChild(o); };
            ctx.cadres.forEach(function (t, i) { opt('c' + i, t); });
            if (partieLib) opt('partie', (/^exercice/i.test(partieLib) ? 'Tout l\'' : 'Toute la ') + partieLib.charAt(0).toLowerCase() + partieLib.slice(1));
            opt('', 'Rien de précis');
            var i0 = ctx.cadres.indexOf(ctx.cadre);
            sel.value = i0 >= 0 ? 'c' + i0 : partieLib ? 'partie' : '';
            lieu.hidden = !partieLib;
            etatEl.textContent = ''; etatEl.className = 'cg-retour-etat';
            if (!genre) choisir('souci');
            fond.hidden = false;
            document.body.classList.add('cg-retour-ouvert');
            afficherListe(); chargerListe();
            setTimeout(function () { texte.focus(); }, 30);
        }
        function fermer() { fond.hidden = true; document.body.classList.remove('cg-retour-ouvert'); bouton.focus(); }
        bouton.onclick = ouvrirBoite;
        fond.querySelector('.cg-retour-fermer').onclick = fermer;
        fond.addEventListener('click', function (e) { if (e.target === fond) fermer(); });
        fond.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); });

        // messages en attente sur l'appareil
        function attente() { return lireLocal(cleAttente) || []; }
        function envoyerUn(r) {
            var se = window.Interactif && Interactif.session();
            if (!se) return Promise.reject(new Error('pas connecté'));
            return Interactif.rpc('envoyer_message', { p_jeton: se.jeton, p_texte: r.texte, p_image: r.image || null });
        }
        function appareil() {
            var ua = navigator.userAgent;
            return /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPad' : /iPhone/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' :
                /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'Chromebook' : /Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'appareil inconnu';
        }
        function rediger(g, m, c) {
            var cours = COURS.filter(function (x) { return x.id === opts.id; })[0];
            var ou = c.partie ? [LIB.partie + ' ' + c.partie + (c.court ? ' (' + c.court + ')' : ''), c.cadre, c.trou ? 'case ' + c.trou : ''].filter(Boolean).join(' · ') : '';
            return GENRES[g].icone + ' ' + GENRES[g].court + ' · ' + (cours ? cours.sequence + ' · ' + cours.titre : opts.id) +
                (ou ? '\n' + ou : '') + '\n\n' + m + '\n\n— ' + c.appareil + ', ' + c.largeur + ' px, clavier ' + c.clavier;
        }
        // retrouve, dans mes_messages, ceux envoyés par ce bouton : { genre, message, envoye_le, reponse, repondu_le }
        function lireRetour(x) {
            var g = /^⚠️ Souci/.test(x.texte || '') ? 'souci' : /^💡 Idée/.test(x.texte || '') ? 'idee' : null;
            if (!g) return null;
            var corps = x.texte.split('\n\n');
            return { genre: g, message: corps.length >= 3 ? corps.slice(1, -1).join('\n\n') : x.texte, image: !!x.image, envoye_le: x.envoye_le, reponse: x.reponse, repondu_le: x.repondu_le };
        }
        function viderAttente() {
            var l = attente();
            if (!l.length) return Promise.resolve();
            var restants = [];
            return l.reduce(function (p, r) {
                return p.then(function () { return envoyerUn(r).catch(function () { restants.push(r); }); });
            }, Promise.resolve()).then(function () { ecrireLocal(cleAttente, restants); });
        }

        envoyerB.onclick = function () {
            var m = texte.value.trim();
            if (!m) { etatEl.textContent = 'Écris d\'abord ton message.'; etatEl.className = 'cg-retour-etat faux'; texte.focus(); return; }
            var c = { appareil: appareil(), largeur: window.innerWidth, clavier: document.body.classList.contains('cg-clavier-cote') ? 'à droite' : 'en bas' };
            var v = lieu.hidden ? '' : lieu.querySelector('select').value;
            if (v) {
                c.partie = ctx.partie; c.court = ctx.court;
                if (v !== 'partie') { c.cadre = ctx.cadres[Number(v.slice(1))]; if (c.cadre === ctx.cadre) c.trou = ctx.trou; }
            }
            var r = { genre: genre, message: m, texte: rediger(genre, m, c), image: image };
            envoyerB.disabled = true; etatEl.textContent = 'Envoi…'; etatEl.className = 'cg-retour-etat';
            envoyerUn(r).then(function () {
                texte.value = ''; retirerImage();
                etatEl.textContent = '✓ Merci ! Ton message est envoyé.'; etatEl.className = 'cg-retour-etat ok';
                chargerListe();
            }, function (x) {
                if (/trop long|Écris|beaucoup/i.test(x && x.message || '')) { etatEl.textContent = x.message; etatEl.className = 'cg-retour-etat faux'; return; }
                var l = attente(); l.push(r); ecrireLocal(cleAttente, l);
                texte.value = ''; retirerImage();
                etatEl.textContent = 'Message gardé sur cet appareil : il partira dès que la connexion revient.'; etatEl.className = 'cg-retour-etat presque';
                afficherListe();
            }).then(function () { envoyerB.disabled = false; });
        };

        function afficherListe() {
            var zone = fond.querySelector('.cg-retour-liste'), l = attente().map(function (r) { return { genre: r.genre, message: r.message, image: !!r.image, attente: true }; }).concat(mesRetours);
            fond.querySelector('.cg-retour-mes summary').textContent = 'Mes messages' + (l.length ? ' (' + l.length + ')' : '');
            if (!l.length) { zone.innerHTML = '<p class="aide">Aucun message pour l\'instant.</p>'; return; }
            zone.innerHTML = '';
            l.forEach(function (r) {
                var d = el('div', 'cg-retour-item' + (r.attente ? ' attente' : r.reponse ? ' fait' : ''));
                var tete = el('div', 'cg-retour-item-tete', GENRES[r.genre].icone + ' ' + GENRES[r.genre].court +
                    (r.envoye_le ? ' · ' + new Date(r.envoye_le).toLocaleDateString('fr-FR') : '') + (r.image ? ' · 📎 capture jointe' : '') + ' · ' + (r.attente ? 'Pas encore envoyé' : r.reponse ? 'Répondu' : 'Envoyé'));
                d.appendChild(tete);
                d.appendChild(el('p', null, r.message));
                if (r.reponse) d.appendChild(el('p', 'cg-retour-reponse', 'Réponse : ' + r.reponse));
                zone.appendChild(d);
            });
        }
        function majPastille() {
            var vu = lireLocal(cleVu) || '';
            var nouv = mesRetours.some(function (r) { return r.reponse && r.repondu_le > vu; });
            bouton.querySelector('.cg-retour-pastille').hidden = !nouv;
            if (nouv) fond.querySelector('.cg-retour-mes').open = true;
        }
        function chargerListe() {
            var se = window.Interactif && Interactif.session();
            if (!se) return;
            viderAttente().then(function () { return Interactif.rpc('mes_messages', { p_jeton: se.jeton }); }).then(function (l) {
                mesRetours = (l || []).map(lireRetour).filter(Boolean);
                afficherListe(); majPastille();
                if (!fond.hidden && mesRetours.length) {     // boîte ouverte : les réponses sont lues
                    ecrireLocal(cleVu, mesRetours.reduce(function (m, r) { return r.repondu_le && r.repondu_le > m ? r.repondu_le : m; }, ''));
                    bouton.querySelector('.cg-retour-pastille').hidden = true;
                }
            }, function () {});
        }
        chargerListe();
    }

    /* ---------- Onglet « Cours » de l'espace élève ---------- */
    function eleve(s, zoneId) {
        var zone = document.getElementById(zoneId || 'cours-zone');
        if (!zone) return;
        zone.innerHTML = '';
        if (!s) return;
        var code = codeSession(s);
        zone.appendChild(el('p', 'aide', 'Le cours en grands caractères, à compléter comme sur la feuille. Ton avancement est enregistré : tu peux t\'arrêter et reprendre plus tard.'));
        var liste = el('div', 'cg-liste');
        zone.appendChild(liste);
        var cartes = {};
        COURS.filter(function (c) { return c.type !== 'feuille'; }).forEach(function (c) {
            // tuile : titre = lien vers le cours ; dessous, un lien vers chaque partie (#partieN)
            var a = el('div', 'cg-carte');
            a.innerHTML = '<span class="cg-carte-seq">' + c.sequence + '</span><a class="cg-carte-titre" href="' + c.url + '">' + c.titre + '</a>' +
                '<span class="cg-carte-barre"><span></span></span><span class="cg-carte-av">Pas encore commencé</span>';
            if (c.parties && c.parties.length) {
                // sommaire repliable (icône table des matières) : titres des \section du .tex = parties du cours
                var som = el('details', 'cg-carte-sommaire'), sum = el('summary');
                sum.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
                    '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor"/></svg>Sommaire';
                som.appendChild(sum);
                var ol = el('ol', 'cg-carte-parties');
                c.parties.forEach(function (t, i) {
                    var li = el('li'), lien = el('a', null, t);
                    lien.href = c.url + '#partie' + (i + 1);
                    li.appendChild(lien); ol.appendChild(li);
                });
                som.appendChild(ol); a.appendChild(som);
            }
            liste.appendChild(a);
            cartes[c.id] = a;
            var loc = lireLocal(cleCours(code, c.id));
            if (loc && loc.total) majCarte(a, loc.score, loc.total);
        });
        function majCarte(a, f, t) {
            a.querySelector('.cg-carte-barre span').style.width = (t ? 100 * f / t : 0) + '%';
            a.querySelector('.cg-carte-av').textContent = f === t ? '✓ Terminé (' + t + ' trous)' : f + ' / ' + t + ' trous complétés';
        }
        if (window.Interactif) Interactif.rpc('mes_resultats', { p_jeton: s.jeton }).then(function (l) {
            COURS.forEach(function (c) {
                if (!cartes[c.id]) return;
                var r = (l || []).filter(function (x) { return x.exercice === 'cours:' + c.id; })[0];
                var loc = lireLocal(cleCours(code, c.id));
                if (r && r.total && (!loc || !loc.t || (r.details && r.details.t > loc.t))) majCarte(cartes[c.id], r.score, r.total);
            });
        }, function () {});
    }

    /* ---------- Pour l'espace prof : trous d'un cours (mêmes identifiants que page()) et dessin d'une écriture ---------- */
    function lireTrous(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var liste = [];
        doc.querySelectorAll('#cours section.partie').forEach(function (sec, ip) {
            var num = ip + 1, rang = 0, court = sec.dataset.court || ('Partie ' + num);
            // feuille : écriture à la main de l'« Affichage standard » (une par exercice, voir installerAffichage)
            if (doc.querySelector('#cours.feuille')) sec.querySelectorAll('.cadre').forEach(function (cadre, ic) {
                if (!cadre.classList.contains('exo') || !cadre.querySelector('.t, .placer, .colorier, .rep')) return;
                liste.push({ id: 'p' + num + '-ecrit' + (ic + 1), partie: num, court: court, type: 'standard',
                    titre: (cadre.querySelector('.cadre-titre') || {}).textContent || '', contexte: 'Exercice fait en « Affichage standard » (énoncé seul)', rep: '' });
            });
            sec.querySelectorAll('.t, .placer, .colorier').forEach(function (t) {
                var bloc = t.closest('li, .ligne-ex, td, .grille > div, p') || t.parentNode;
                var cadre = t.closest('.cadre'), titre = cadre ? (cadre.querySelector('.cadre-titre') || {}).textContent || '' : '';
                if (cadre && cadre.classList.contains('dem')) titre = 'Démonstration';
                if (t.classList.contains('placer')) {
                    t.dataset.points.split(';').forEach(function (pt) {
                        var q = pt.split(':');
                        liste.push({ id: 'p' + num + '-' + (++rang), partie: num, court: court, type: 'placer', titre: titre,
                            contexte: 'Placer le point ' + q[0] + ' $(' + (q[2] || q[1]) + ')$', rep: q[1] });
                    });
                    return;
                }
                if (t.classList.contains('colorier')) {
                    var ligne = t.closest('tr'), gr = t.closest('.colorier-deux') || t;
                    // énoncé du cas : paragraphe juste avant le groupe, ou début de la question (<li>)
                    var av = gr !== t && gr.previousElementSibling, li = gr !== t && gr.closest('li'), enonce = '';
                    if (li) for (var nd = li.firstChild; nd && nd !== gr; nd = nd.nextSibling) enonce += nd.outerHTML || nd.textContent;
                    else if (av) enonce = av.innerHTML;
                    enonce = enonce.trim();
                    liste.push({ id: t.dataset.nom ? 'p' + num + '-' + t.dataset.nom : 'p' + num + '-' + (++rang), partie: num, court: court, type: 'colorier', titre: titre,
                        contexte: 'Colorier ' + (t.dataset.lettre ? '$' + t.dataset.lettre + '$ sur la droite' : 'la droite') + (enonce ? ' : ' + enonce : '') + (ligne && ligne.cells[0] && !ligne.cells[0].querySelector('.t') ? ' : ' + ligne.cells[0].innerHTML.trim() : ''),
                        rep: t.dataset.rep, min: gr.dataset.min, max: gr.dataset.max, pas: gr.dataset.pas });
                    return;
                }
                var id = t.dataset.nom ? 'p' + num + '-' + t.dataset.nom : 'p' + num + '-' + (++rang);
                var copie = bloc.cloneNode(true);
                copie.querySelectorAll('.t').forEach(function (x) {
                    var m = doc.createElement('span');
                    m.className = 'cg-marque';
                    m.textContent = '▢';
                    x.parentNode.replaceChild(m, x);
                });
                copie.querySelectorAll('.droite, .figure-venn, .videos, .cg-placer').forEach(function (x) { x.remove(); });
                liste.push({ id: id, partie: num, court: court, type: t.dataset.type || 'nombre', titre: titre,
                    contexte: copie.innerHTML.trim().slice(0, 600), rep: t.innerHTML });
            });
        });
        return liste;
    }
    function dessinerTraits(toile, traits, largeur) {
        var h = 100;
        (traits || []).forEach(function (t) { for (var k = 1; k < t.p.length; k += 3) h = Math.max(h, t.p[k] + 20); });
        var ech = largeur / 1000, dpr = window.devicePixelRatio || 1;
        toile.style.width = largeur + 'px'; toile.style.height = (h * ech) + 'px';
        toile.width = Math.round(largeur * dpr); toile.height = Math.round(h * ech * dpr);
        var ctx = toile.getContext('2d');
        ctx.setTransform(dpr * ech, 0, 0, dpr * ech, 0, 0);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--bic').trim() || '#1f3aa6';
        (traits || []).forEach(function (t) {
            var p = t.p;
            for (var k = 0; k < p.length; k += 3) {
                ctx.lineWidth = t.e * (0.45 + p[k + 2] / 9 * 0.9);
                ctx.beginPath();
                if (k === 0) { ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 0.01, p[1]); } else { ctx.moveTo(p[k - 3], p[k - 2]); ctx.lineTo(p[k], p[k + 1]); }
                ctx.stroke();
            }
        });
    }

    window.COURS_GC = {
        cours: COURS,
        comptes: COMPTES,
        visible: function (s) { return !!s && COMPTES.indexOf(codeSession(s)) >= 0; },
        eleve: eleve,
        page: page,
        droite: droite,
        // droite coloriée (vue prof) : t = trou de lireTrous, v = « a:ca:b:cb »
        droiteColoriee: function (t, v, coul) {
            var co = { dataset: { min: t.min, max: t.max, pas: t.pas } };
            return '<div class="droite">' + droite(paramsColorier(co, lireColoriage(v), coul, true)) + '</div>';
        },
        versTex: versTex, champMaths: champMaths, ardoise: ardoise,   // ardoise : brouillon de seconde/serie11-evaluation.html
        // clavier maths hors des pages de cours (brouillons de seconde/serie11-evaluation.html) : installé au premier appel
        viserClavier: function (champ) { if (!clavier) installerClavier(); clavier.viser(champ); },
        // écriture d'un élève affichée en maths (vue prof) : HTML statique
        ecritureHtml: function (v, texte) { return '<span class="cm-lecture">' + champMaths(v, { texte: !!texte }).querySelector('.cm-vue').outerHTML + '</span>'; }, lireTrous: lireTrous, dessinerTraits: dessinerTraits, rendreMaths: rendreMaths,
        cleCours: cleCours, codeSession: codeSession,
        _verifier: verifier, _valeur: valeur, _classer: classer, _verifEnsembles: verifEnsembles
    };
})();
