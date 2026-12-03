/* Cours en grands caractères à compléter en ligne (onglet « Cours » de l'espace élève).

   1. Onglet de l'espace élève : COURS_GC.eleve(session) affiche la liste des cours avec l'avancement.
   2. Page d'un cours (seconde/cours/sequenceN.html) : COURS_GC.page({ id }) transforme le contenu de #cours :
      - chaque <section class="partie" data-court="…"> devient un sous-onglet, avec son avancement ;
      - chaque .cadre reçoit en bas un « Voir la version complétée » dépliable (copie avec les réponses en vert) ;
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
   Les maths s'écrivent entre $…$ ou $$…$$ (KaTeX), avec \N \Z \D \Q \R ; le x est un « x rond ».
   Progression : localStorage (« cours-gc:CODE:id ») + table des résultats (exercice « cours:id »).
   3. Feuille d'exercices à compléter (seconde/exercices/sequenceN-feuilleM.html) : même page, avec
      COURS_GC.page({ id, feuille: true }) : une <section class="partie"> par exercice (data-court, data-niveau
      vert|bleu|rouge, data-objectif), libellés « corrigé » et « Exercice n », vignettes compactes. */
(function () {
    'use strict';

    var COURS = [
        { id: 'seconde-s5', niveau: 'seconde', sequence: 'Séquence 5', titre: 'Ensembles de nombres', url: 'seconde/cours/sequence5.html' },
        // feuilles d'exercices à compléter : onglet « Exercices » (exercices-gc.js), pas dans l'onglet « Cours »
        { id: 'seconde-s4-f7', type: 'feuille', niveau: 'seconde', sequence: 'Séquence 4', titre: 'Feuille 7 · Information chiffrée', url: 'seconde/exercices/sequence4-feuille7.html' },
        { id: 'seconde-s5-f8', type: 'feuille', niveau: 'seconde', sequence: 'Séquence 5', titre: 'Feuille 8 · Ensembles de nombres', url: 'seconde/exercices/sequence5-feuille8.html' }
    ];
    // comptes qui voient l'onglet Cours (prototype : Sahëll + professeure)
    var COMPTES = ['2H-TARTAGLIA', 'PROF-2NDE'];

    var LIBS = {
        cours: { complet: 'Voir la version complétée', comparer: 'J\'ai écrit : comparer avec le cours', dans: 'Dans le cours :', relis: 'relis le cours, ou ouvre la version complétée en bas du cadre',
            verifier: 'Vérifier ce cadre', partie: 'Partie', raz: 'cette partie', razConfirm: 'de la partie', unite: 'trous complétés' },
        feuille: { complet: 'Voir le corrigé', comparer: 'J\'ai écrit : comparer avec le corrigé', dans: 'Dans le corrigé :', relis: 'relis la consigne et le cours, ou ouvre le corrigé en bas de l\'exercice',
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
        return katex.renderToString(preparerTex(t), { throwOnError: false, displayMode: !!bloc, macros: MACROS });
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
        var L = d.largeur || 760, H = d.hauteur || 110, m = 34, y0 = d.y0 || 50;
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
            if (d.etiq === 'toutes' && entier) s += '<text x="' + X(v) + '" y="' + (y0 + 34) + '" text-anchor="middle" class="etiq">' + String(Math.round(v)).replace('-', '−') + '</text>';
        }
        (Array.isArray(d.etiq) ? d.etiq : []).forEach(function (e) {
            var v = typeof e === 'object' ? e.x : e, t = typeof e === 'object' ? e.t : String(e).replace('-', '−');
            s += '<line x1="' + X(v) + '" y1="' + (y0 - 7) + '" x2="' + X(v) + '" y2="' + (y0 + 7) + '" stroke="currentColor" stroke-width="2"/>';
            s += '<text x="' + X(v) + '" y="' + (y0 + 34) + '" text-anchor="middle" class="etiq">' + t + '</text>';
        });
        (d.traits || []).forEach(function (t) {
            var c = COUL[t.coul || 'bleu'], dy = t.dy || 0, y = y0 + dy, g = '';
            g += '<line x1="' + X(t.a) + '" y1="' + y + '" x2="' + X(t.b) + '" y2="' + y + '" stroke="' + c + '" stroke-width="6"/>';
            function crochet(v, sens) {   // sens '[' : ouvert vers la droite
                if (!isFinite(v)) return '';
                var x = X(v), k = sens === '[' ? 9 : -9;
                return '<path d="M' + (x + k) + ' ' + (y - 15) + ' H' + x + ' V' + (y + 15) + ' H' + (x + k) + '" fill="none" stroke="' + c + '" stroke-width="3.5"/>';
            }
            g += crochet(t.a, t.ca) + crochet(t.b, t.cb);
            if (t.la != null) g += '<text x="' + X(t.a) + '" y="' + (y0 + 40) + '" text-anchor="middle" class="etiq" fill="' + c + '">' + t.la + '</text>';
            if (t.lb != null) g += '<text x="' + X(t.b) + '" y="' + (y0 + 40) + '" text-anchor="middle" class="etiq" fill="' + c + '">' + t.lb + '</text>';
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

    /* ---------- Vérification tolérante ---------- */
    function norm(s) {
        return String(s)
            .replace(/\.\.\./g, '…').replace(/[−–—]/g, '-').replace(/~/g, '≈')
            .replace(/\s+/g, '').replace(/ /g, '')
            .replace(/<=|=</g, '≤').replace(/>=|=>/g, '≥').replace(/⩽/g, '≤').replace(/⩾/g, '≥')
            .replace(/\*/g, '×').replace(/÷/g, '/')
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

    /* ---------- Clavier maths ancré en bas de l'écran ----------
       Trois onglets : « Pour cette réponse » (touches adaptées au trou), « Symboles », « Lettres ».
       Touche { t, c } : t inséré, curseur placé à c caractères du début (cases à remplir) ; une sélection
       est mise dans la première case (sélectionner 3, puis fraction -> (3)/()). */
    var CHIFFRES = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', ',', { t: '-', l: '−' }];
    var FRAC = { t: '()/()', c: 1, tex: '\\dfrac{\\square}{\\square}', titre: 'Fraction', large: true };
    var RAC = { t: '√()', c: 2, tex: '\\sqrt{\\square}', titre: 'Racine carrée' };
    var CARRE = { t: '²', tex: '\\square^2', titre: 'Au carré' };
    var PUIS = { t: '^()', c: 2, tex: '\\square^{n}', titre: 'Puissance' };
    var ABS = { t: '||', c: 1, tex: '|\\square|', titre: 'Valeur absolue' };
    var PAR = { t: '()', c: 1, l: '( )', titre: 'Parenthèses' };
    var OUTILS = [FRAC, RAC, CARRE, PUIS, PAR, '(', ')', ABS, 'π', '+', { t: '×', titre: 'Fois' }, '='];
    var JEUX = {
        nombre: CHIFFRES.concat(OUTILS, [{ t: '≈', titre: 'Environ égal (valeur arrondie)' }]),
        intervalle: CHIFFRES.concat(['[', ']', ';', { t: '-∞', l: '−∞' }, '+∞', '∅', '∪', '∩', FRAC, RAC, 'π']),
        inegalite: CHIFFRES.concat(['x', '<', '≤', '>', '≥', FRAC, RAC, 'π', PAR]),
        egalite: CHIFFRES.concat(['a', 'n', 'p', 'q', 'k'], OUTILS),
        liste: CHIFFRES.concat([';', FRAC, RAC, 'π']),
        regex: CHIFFRES.concat(['…', FRAC, { t: '≈', titre: 'Environ égal (valeur arrondie)' }]),
        texte: CHIFFRES.concat(OUTILS, ['<', '≤', '>', '≥', '≠', '≈', '⟺'])
    };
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
        var tete = el('div', 'cg-pave-onglets'); pave.appendChild(tete);
        var touches = el('div', 'cg-touches'); pave.appendChild(touches);
        var actions = el('div', 'cg-actions'); pave.appendChild(actions);
        var ONGLETS = [{ id: 'jeu', l: 'Pour cette réponse' }, { id: 'symboles', l: 'Symboles' }, { id: 'lettres', l: 'Lettres' }];
        var ongletActif = 'jeu', jeuActuel = 'nombre';
        ONGLETS.forEach(function (o) {
            var b = el('button', 'cg-pave-onglet', o.l); b.type = 'button'; b.dataset.id = o.id;
            b.onclick = function () { ongletActif = o.id; dessiner(); };
            tete.appendChild(b);
        });
        [{ a: 'gauche', l: '◀', titre: 'Curseur à gauche' }, { a: 'droite', l: '▶', titre: 'Curseur à droite' },
         { a: 'case', l: '⇥ Case suivante', titre: 'Aller à la case vide suivante (fraction, racine…)' },
         { a: 'efface', l: '⌫ Effacer', titre: 'Effacer' }, { a: 'tout', l: 'Tout effacer', titre: 'Effacer toute la réponse' },
         { a: 'valider', l: '✓ Vérifier', titre: 'Vérifier ma réponse' }, { a: 'fermer', l: 'Fermer', titre: 'Fermer le clavier' }].forEach(function (k) {
            var b = el('button', 'act' + (k.a === 'valider' ? ' valider' : ''), k.l); b.type = 'button'; b.title = k.titre;
            b.onclick = function () { appuyer(k); };
            actions.appendChild(b);
        });
        pave.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
        document.body.appendChild(pave);
        document.body.appendChild(bouton);
        function dessiner() {
            tete.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === ongletActif ? 'true' : 'false'); });
            var liste = ongletActif === 'symboles' ? SYMBOLES : ongletActif === 'lettres' ? LETTRES : (JEUX[jeuActuel] || JEUX.nombre);
            touches.innerHTML = '';
            liste.forEach(function (k) {
                if (typeof k === 'string') k = { t: k };
                var b = el('button', k.large ? 'large' : null); b.type = 'button';
                if (k.tex) b.innerHTML = tex(k.tex); else b.textContent = k.l || k.t;
                b.setAttribute('aria-label', k.titre || k.l || k.t);
                if (k.titre) b.title = k.titre;
                b.onclick = function () { appuyer(k); };
                touches.appendChild(b);
            });
        }
        function appuyer(k) {
            if (k.a === 'fermer') return basculer(false);
            var c = cible;
            if (!c || c.disabled) return;
            if (k.a === 'valider') { c.dispatchEvent(new CustomEvent('cg-valider')); return; }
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
        function basculer(ouvrir) {
            pave.hidden = !ouvrir;
            document.body.classList.toggle('cg-clavier-ouvert', ouvrir);
            bouton.setAttribute('aria-expanded', String(ouvrir));
            bouton.hidden = ouvrir;
            if (TACTILE) document.querySelectorAll('.cg-champ, .cg-texte textarea').forEach(function (c) { c.inputMode = ouvrir ? 'none' : ''; });
            if (ouvrir && cible) { if (TACTILE) cible.blur(); cible.focus(); visible(); }
        }
        // le champ visé ne doit pas rester caché derrière le clavier
        function visible() {
            if (pave.hidden || !cible) return;
            var r = cible.getBoundingClientRect(), haut = pave.getBoundingClientRect().top;
            if (r.bottom > haut - 12) window.scrollBy({ top: r.bottom - haut + 90, behavior: 'smooth' });
        }
        bouton.onclick = function () { dessiner(); basculer(true); };
        clavier = {
            viser: function (champ) {
                var nouveau = champ.dataset.clavier || 'nombre';
                cible = champ;
                if (nouveau !== jeuActuel) { jeuActuel = nouveau; ongletActif = 'jeu'; }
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
            sec.querySelectorAll('.t, .placer').forEach(function (t) {
                if (t.classList.contains('placer')) {
                    t.dataset.points.split(';').forEach(function (pt) { t.dataset['id' + pt.split(':')[0]] = 'p' + p.num + '-' + (++rang); });
                } else t.dataset.id = t.dataset.nom ? 'p' + p.num + '-' + t.dataset.nom : 'p' + p.num + '-' + (++rang);
            });
            // version complétée sous chaque cadre (copie faite AVANT de remplacer les trous)
            sec.querySelectorAll('.cadre').forEach(function (cadre) {
                if (!cadre.querySelector('.t, .placer, .rep')) return;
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
                var det = el('details', 'cg-corrige');
                var sum = el('summary', null, LIB.complet);
                det.appendChild(sum);
                var contenu = el('div', 'cg-corrige-contenu');
                while (copie.firstChild) contenu.appendChild(copie.firstChild);
                contenu.className += ' complet';
                det.appendChild(contenu);
                cadre.appendChild(det);
            });
            // trous -> champs
            sec.querySelectorAll('.t, .placer').forEach(function (t) {
                if (t.closest('.cg-corrige')) return;
                if (t.classList.contains('placer')) creerPlacer(t, p);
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
        });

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
                var zone = el('textarea', 'cg-texte');
                zone.rows = Number(t.dataset.lignes || 2);
                zone.setAttribute('aria-label', 'Réponse à rédiger');
                zone.dataset.clavier = 'texte';
                zone.classList.add('cg-champ-texte');
                zone.value = etat.v[id] || '';
                zone.addEventListener('focus', function () { if (clavier) clavier.viser(zone); });
                zone.addEventListener('input', function () { etat.v[id] = zone.value; enregistrerEtat(false); });
                var b = el('button', 'cg-fini', LIB.comparer); b.type = 'button';
                var comparaison = el('span', 'cg-comparaison');
                comparaison.innerHTML = '<span class="cg-comparaison-titre">' + LIB.dans + '</span> <span class="vert">' + reponseHtml + '</span>';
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
                var champ = el('input', 'cg-champ');
                champ.type = 'text';
                champ.autocomplete = 'off'; champ.spellcheck = false;
                champ.setAttribute('autocapitalize', 'off');
                champ.dataset.clavier = t.dataset.clavier || type;
                var longueur = Math.max(t.dataset.rep.split('|')[0].length, 3);
                champ.style.width = 'calc(' + Math.min(longueur + 3, 24) + 'ch + 20px)';
                champ.setAttribute('aria-label', t.dataset.aria || 'Réponse à compléter');
                champ.value = etat.v[id] || '';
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
                var apercu = el('span', 'cg-apercu'); apercu.setAttribute('aria-hidden', 'true');
                function majApercu() {
                    var v = champ.value, montrer = /[\/^√²³|∞]|\(\)/.test(v);
                    apercu.hidden = !montrer;
                    if (montrer) apercu.innerHTML = tex(versTex(v));
                }
                champ.addEventListener('input', majApercu);
                majApercu();
                bloc.appendChild(apercu);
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
                        comp.innerHTML = '<span class="cg-comparaison-titre">' + LIB.dans + '</span> <span class="vert">' + reponseHtml + '</span>';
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
        var objectifPrec = null;
        parties.forEach(function (p) {
            var b = el('button', 'cg-onglet'); b.type = 'button'; b.setAttribute('role', 'tab');
            var niv = p.el.dataset.niveau, nEt = { vert: 1, bleu: 2, rouge: 3 }[niv] || 0;
            var etoiles = nEt ? '<span class="cg-onglet-etoiles ' + niv + '" aria-hidden="true">' + '★★★'.slice(0, nEt) + '<span class="vide">' + '★★★'.slice(nEt) + '</span></span>' : '';
            b.innerHTML = '<span class="cg-onglet-num">' + p.num + '</span><span class="cg-onglet-titre">' + (opts.feuille ? etoiles : p.court) + '</span><span class="cg-onglet-av"></span><span class="cg-onglet-barre"><span></span></span>';
            if (opts.feuille) { b.title = 'Exercice ' + p.num + ' : ' + p.court + (nEt ? ' (' + nEt + ' étoile' + (nEt > 1 ? 's' : '') + ')' : ''); b.setAttribute('aria-label', b.title); }
            b.onclick = function () { ouvrir(p.num, true); };
            p.bouton = b;
            var obj = p.el.dataset.objectif;
            if (obj && obj !== objectifPrec) { objectifPrec = obj; nav.appendChild(el('span', 'cg-parties-objectif', obj)); }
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
            var faits = p.trous.filter(function (tr) { var e = etat.s[tr.id]; return e === 'ok' || e === 'fait'; }).length;
            return { faits: faits, total: p.trous.length };
        }
        function majProgression() {
            var F = 0, T = 0;
            parties.forEach(function (p) {
                var c = compte(p); F += c.faits; T += c.total;
                p.bouton.querySelector('.cg-onglet-av').textContent = c.total ? (c.faits === c.total ? '✓ ' : '') + c.faits + ' / ' + c.total : '';
                p.bouton.querySelector('.cg-onglet-barre span').style.width = (c.total ? 100 * c.faits / c.total : 0) + '%';
                p.bouton.classList.toggle('fini', c.total > 0 && c.faits === c.total);
            });
            barreG.querySelector('.cg-barre span').style.width = (T ? 100 * F / T : 0) + '%';
            barreG.querySelector('.cg-compte').textContent = F + ' / ' + T + ' ' + LIB.unite;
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
            if (defiler) window.scrollTo({ top: nav.getBoundingClientRect().top + window.scrollY - 8, behavior: 'smooth' });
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
                p_details: { v: etat.v, s: etat.s, t: etat.t }, p_duree: 0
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
        window.addEventListener('hashchange', function () { var h = /#partie(\d+)/.exec(location.hash); if (h) ouvrir(Number(h[1]), false); });

        // reprise depuis un autre appareil : la version en ligne la plus récente gagne
        if (s && window.Interactif) {
            Interactif.rpc('mes_resultats', { p_jeton: s.jeton }).then(function (l) {
                var r = (l || []).filter(function (x) { return x.exercice === 'cours:' + opts.id; })[0];
                if (r && r.details && (r.details.t || 0) > (etat.t || 0)) {
                    etat.v = r.details.v || {}; etat.s = r.details.s || {}; etat.t = r.details.t;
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

    /* ---------- Onglet « Cours » de l'espace élève ---------- */
    function eleve(s, zoneId) {
        var zone = document.getElementById(zoneId || 'cours-zone');
        if (!zone) return;
        zone.innerHTML = '';
        if (!s) return;
        var code = codeSession(s);
        zone.appendChild(el('h2', null, 'Mes cours à compléter'));
        zone.appendChild(el('p', 'aide', 'Le cours en grands caractères, à compléter comme sur la feuille. Ton avancement est enregistré : tu peux t\'arrêter et reprendre plus tard.'));
        var liste = el('div', 'cg-liste');
        zone.appendChild(liste);
        var cartes = {};
        COURS.filter(function (c) { return c.type !== 'feuille'; }).forEach(function (c) {
            var a = el('a', 'cg-carte');
            a.href = c.url;
            a.innerHTML = '<span class="cg-carte-seq">' + c.sequence + '</span><span class="cg-carte-titre">' + c.titre + '</span>' +
                '<span class="cg-carte-barre"><span></span></span><span class="cg-carte-av">Pas encore commencé</span>';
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
            sec.querySelectorAll('.t, .placer').forEach(function (t) {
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
        versTex: versTex, lireTrous: lireTrous, dessinerTraits: dessinerTraits, rendreMaths: rendreMaths,
        cleCours: cleCours, codeSession: codeSession,
        _verifier: verifier, _valeur: valeur, _classer: classer, _verifEnsembles: verifEnsembles
    };
})();
