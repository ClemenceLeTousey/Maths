/* Cartes mémoire « Consignes » (onglet Cartes de l'espace élève).
   Recto : une consigne classique et des exemples d'énoncés. Verso : ce que la consigne demande
   et l'outil à mobiliser.

   AJOUTER UNE CARTE : copier un bloc { … } dans CARTES ci-dessous.
     id       : identifiant unique, sans espace (sert à mémoriser « Je sais / À revoir » chez l'élève ;
                ne pas le changer une fois la carte en ligne)
     niveau   : 'seconde' (plus tard 'premiere', 'tst2s'…)
     theme    : nom du thème (les filtres sont créés automatiquement à partir des thèmes)
     titre    : la consigne (recto)
     exemples : exemples d'énoncés (recto)
     verso    : paragraphes du dos ; une ligne commençant par « • » devient une puce
     memo     : (facultatif) encadré « Pour retenir »
   Maths entre $…$ (KaTeX), gras entre **…**.
   Plus tard : cartes ajoutées depuis l'espace professeure (table Supabase), fusionnées via CARTES.ajouter(liste). */
window.CARTES = (function () {
    'use strict';

    var CARTES = [
        /* ---------- Équations et inéquations (Séquence 3) ---------- */
        {
            id: 'resoudre-eq-ineq', niveau: 'seconde', theme: 'Équations et inéquations',
            titre: 'Résoudre une équation, une inéquation',
            exemples: ['Résoudre l\'équation $3x-5=7$.', 'Résoudre l\'inéquation $-2x+1\\leqslant 9$.'],
            verso: [
                'Résoudre, c\'est **trouver toutes les valeurs de l\'inconnue** $x$ qui rendent l\'égalité (ou l\'inégalité) vraie.',
                'On transforme donc l\'équation ou l\'inéquation, étape par étape, avec les règles 1 à 5, pour **isoler $x$ dans un membre**.',
                '• Équation : on obtient une **valeur** : $3x-5=7 \\iff 3x=12 \\iff x=4$, donc $S=\\{4\\}$.',
                '• Inéquation : on obtient une **condition** : $-2x+1\\leqslant 9 \\iff -2x\\leqslant 8 \\iff x\\geqslant -4$, donc $S=[-4\\,;+\\infty[$.'
            ],
            memo: 'Toujours conclure par l\'ensemble des solutions $S$.'
        },
        {
            id: 'regle-1', niveau: 'seconde', theme: 'Équations et inéquations',
            titre: 'Règle 1',
            exemples: ['J\'**ajoute** ou je **soustrais** un même nombre aux deux membres d\'une **égalité**.', 'Que devient l\'égalité ?'],
            verso: [
                'On ne change pas une égalité si on ajoute (ou on soustrait) un même nombre aux deux membres.',
                '$x=y \\iff x+k=y+k$ et $x=y \\iff x-k=y-k$',
                'Exemple : $x+4=10 \\iff x=6$ (on soustrait $4$ aux deux membres).'
            ]
        },
        {
            id: 'regle-2', niveau: 'seconde', theme: 'Équations et inéquations',
            titre: 'Règle 2',
            exemples: ['Je **multiplie** ou je **divise** les deux membres d\'une **égalité** par un même nombre.', 'Que devient l\'égalité ? À quelle condition ?'],
            verso: [
                'On ne change pas une égalité si on multiplie (ou on divise) les deux membres par un même nombre **non nul**.',
                '$x=y \\iff x\\times k=y\\times k$ et $x=y \\iff \\dfrac{x}{k}=\\dfrac{y}{k}$ (avec $k\\neq 0$)',
                'Exemple : $3x=12 \\iff x=4$ (on divise les deux membres par $3$).'
            ]
        },
        {
            id: 'regle-3', niveau: 'seconde', theme: 'Équations et inéquations',
            titre: 'Règle 3',
            exemples: ['J\'**ajoute** ou je **soustrais** un même nombre aux deux membres d\'une **inégalité**.', 'Que devient l\'ordre ?'],
            verso: [
                'On **conserve l\'ordre** dans une inégalité si on ajoute (ou on soustrait) un même nombre aux deux membres.',
                '$x<y \\iff x+k<y+k$ et $x<y \\iff x-k<y-k$',
                'Exemple : $x+5<2 \\iff x<-3$ (on soustrait $5$ aux deux membres).'
            ]
        },
        {
            id: 'regle-4', niveau: 'seconde', theme: 'Équations et inéquations',
            titre: 'Règle 4',
            exemples: ['Je **multiplie** ou je **divise** les deux membres d\'une **inégalité** par un même nombre **positif**.', 'Que devient l\'ordre ?'],
            verso: [
                'On **conserve l\'ordre** dans une inégalité si on multiplie (ou on divise) les deux membres par un même nombre **positif** non nul.',
                'Si $k>0$ : $x<y \\iff x\\times k<y\\times k$ et $x<y \\iff \\dfrac{x}{k}<\\dfrac{y}{k}$',
                'Exemple : $2x\\geqslant 6 \\iff x\\geqslant 3$ (on divise par $2>0$ : l\'ordre est conservé).'
            ]
        },
        {
            id: 'regle-5', niveau: 'seconde', theme: 'Équations et inéquations',
            titre: 'Règle 5',
            exemples: ['Je **multiplie** ou je **divise** les deux membres d\'une **inégalité** par un même nombre **négatif**.', 'Que devient l\'ordre ?'],
            verso: [
                'On **inverse l\'ordre** dans une inégalité si on multiplie (ou on divise) les deux membres par un même nombre **négatif** non nul.',
                'Si $k<0$ : $x<y \\iff x\\times k>y\\times k$ et $x<y \\iff \\dfrac{x}{k}>\\dfrac{y}{k}$',
                'Exemple : $-2x<6 \\iff x>-3$ (on divise par $-2<0$ : l\'ordre change).'
            ],
            memo: 'Nombre négatif ⟹ je retourne le signe d\'inégalité.'
        },

        /* ---------- Fonctions (Séquence 6) ---------- */
        {
            id: 'calculer-image', niveau: 'seconde', theme: 'Fonctions',
            titre: 'Calculer une image',
            exemples: ['Calculer l\'image de $-3$ par la fonction $f$ définie par $f(x)=2x^2-1$.', 'Calculer $f(-3)$.'],
            verso: [
                'Calculer l\'image de $-3$, c\'est calculer $f(-3)$ : on **remplace $x$ par $-3$** dans l\'expression de $f(x)$.',
                'On met le nombre **entre parenthèses** et on respecte les priorités opératoires.',
                '$f(-3)=2\\times(-3)^2-1=2\\times 9-1=17$. L\'image de $-3$ par $f$ est $17$.'
            ],
            memo: '**L\'**image : elle est unique. On entre l\'antécédent dans la machine, il en sort l\'image.'
        },
        {
            id: 'lire-image-antecedent', niveau: 'seconde', theme: 'Fonctions',
            titre: 'Lire graphiquement une image, des antécédents',
            exemples: ['Lire graphiquement l\'image de $2$ par $f$.', 'Lire graphiquement les antécédents de $0$ par $f$.'],
            verso: [
                '• **Image de $a$** : je pars de $a$ sur l\'axe des **abscisses** (horizontal), je rejoins **verticalement** la courbe, je lis l\'**ordonnée** du point.',
                '• **Antécédents de $b$** : je pars de $b$ sur l\'axe des **ordonnées** (vertical), je rejoins **horizontalement** la courbe (tous les points !), je lis leurs **abscisses**.'
            ],
            memo: 'Ordre alphabétique : **A**ntécédent, **A**bscisse, axe **H**orizontal, $x$ viennent avant **I**mage, **O**rdonnée, axe **V**ertical, $y$. Point $(x\\,;\\,y)$ = (antécédent ; image).'
        },
        {
            id: 'conjecturer', niveau: 'seconde', theme: 'Raisonner',
            titre: 'Conjecturer',
            exemples: ['Quelle conjecture peut-on faire sur la nature du quadrilatère $ABCD$ ?', 'Conjecturer le maximum de la fonction à l\'aide de la calculatrice.'],
            verso: [
                'Conjecturer, c\'est **émettre une supposition** à partir d\'**observations** : une figure, un graphique, un tableau de valeurs, des calculs sur quelques exemples.',
                'On **ne démontre pas** : on écrit ce qui **semble** vrai.',
                'Rédaction : « **Il semble que** $ABCD$ soit un parallélogramme. »'
            ],
            memo: 'Une conjecture peut être fausse : il faudra ensuite la démontrer (ou la contredire par un contre-exemple).'
        },

        /* ---------- Vecteurs (Séquence 2) ---------- */
        {
            id: 'vecteurs-egaux', niveau: 'seconde', theme: 'Vecteurs',
            titre: 'Vecteurs égaux',
            exemples: ['Les vecteurs $\\overrightarrow{AB}$ et $\\overrightarrow{EF}$ sont-ils égaux ?', 'Montrer que $\\overrightarrow{AB}=\\overrightarrow{DC}$.'],
            verso: [
                'Deux vecteurs sont **égaux** s\'ils ont **même direction**, **même sens** et **même norme**.',
                'On vérifie les trois critères (sur un quadrillage : même déplacement horizontal et vertical).',
                '$\\overrightarrow{AB}=\\overrightarrow{DC}$ si et seulement si $ABCD$ est un **parallélogramme** (éventuellement aplati).'
            ],
            memo: 'Un vecteur a une infinité de représentants : son origine n\'est pas fixe.'
        },
        {
            id: 'vecteurs-opposes', niveau: 'seconde', theme: 'Vecteurs',
            titre: 'Vecteurs opposés',
            exemples: ['Que peut-on dire des vecteurs $\\overrightarrow{AB}$ et $\\overrightarrow{BA}$ ?', 'Construire un représentant du vecteur $-\\vec{u}$.'],
            verso: [
                'Le vecteur **opposé** à $\\overrightarrow{AB}$, noté $-\\overrightarrow{AB}$, a **même direction** et **même norme** que $\\overrightarrow{AB}$, mais est de **sens contraire**.',
                '$-\\overrightarrow{AB}=\\overrightarrow{BA}$ : il est associé à la translation qui transforme $B$ en $A$.',
                '$\\vec{u}+(-\\vec{u})=\\vec{0}$'
            ]
        },
        {
            id: 'vecteurs-colineaires', niveau: 'seconde', theme: 'Vecteurs',
            titre: 'Vecteurs colinéaires',
            exemples: ['Les vecteurs $\\vec{u}$ et $\\vec{v}$ sont-ils colinéaires ?', 'Montrer que les droites $(AB)$ et $(CD)$ sont parallèles.'],
            verso: [
                '$\\vec{u}$ et $\\vec{v}$ sont **colinéaires** s\'il existe un réel $k$ tel que $\\vec{v}=k\\vec{u}$ (ou $\\vec{u}=k\\vec{v}$) : ils ont **même direction**.',
                'Pour le montrer : **trouver le nombre $k$**. Exemple : $\\vec{v}=-2\\vec{u}$, donc $\\vec{u}$ et $\\vec{v}$ sont colinéaires.',
                '$\\overrightarrow{AB}$ et $\\overrightarrow{CD}$ colinéaires si et seulement si $(AB)$ et $(CD)$ sont **parallèles** (ou confondues).'
            ],
            memo: 'Colinéaires = même direction (le sens et la norme peuvent changer). Le vecteur nul est colinéaire à tous les vecteurs.'
        }
    ];

    /* ---------- Mémoire de l'élève (sur l'appareil) : { id: 'sait' | 'revoir' } ---------- */
    var code = '', etat = {};
    function cle() { return 'cartes-consignes-' + (code || 'anonyme'); }
    function lire() { try { return JSON.parse(localStorage.getItem(cle())) || {}; } catch (e) { return {}; } }
    function ecrire() { try { localStorage.setItem(cle(), JSON.stringify(etat)); } catch (e) {} }

    /* ---------- Rendu d'un texte : **gras** et $maths$ ---------- */
    function texte(el, s) {
        String(s).split(/(\*\*[^*]+\*\*)/).forEach(function (m) {
            if (!m) return;
            var gras = /^\*\*[^*]+\*\*$/.test(m), span = document.createElement(gras ? 'strong' : 'span');
            if (window.MathsTexte) MathsTexte.rendu(span, gras ? m.slice(2, -2) : m); else span.textContent = gras ? m.slice(2, -2) : m;
            el.appendChild(span);
        });
        return el;
    }
    function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }

    /* ---------- Paquet en cours ---------- */
    var zone, cartesNiveau = [], filtre = 'tout', paquet = [], pos = 0, retournee = false;

    function melanger(t) { for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }
    function themes() { var t = []; cartesNiveau.forEach(function (c) { if (t.indexOf(c.theme) < 0) t.push(c.theme); }); return t; }
    function choisies() {
        return cartesNiveau.filter(function (c) {
            return filtre === 'tout' || (filtre === 'revoir' ? etat[c.id] !== 'sait' : c.theme === filtre);
        });
    }
    function nouveauPaquet() { paquet = melanger(choisies().slice()); pos = 0; retournee = false; dessiner(); }

    function dessiner() {
        zone.textContent = '';
        var tete = el('div', 'cartes-tete', zone);
        texte(el('h2', '', tete), 'Cartes mémoire · Consignes');
        texte(el('p', 'aide', tete), 'Lis la consigne et demande-toi **ce qu\'on attend de toi** et **quel outil utiliser**. Puis retourne la carte pour vérifier.');

        // filtres
        var filtres = el('div', 'cartes-filtres', zone);
        filtres.setAttribute('role', 'group'); filtres.setAttribute('aria-label', 'Choisir les cartes');
        var nbRevoir = cartesNiveau.filter(function (c) { return etat[c.id] !== 'sait'; }).length;
        [['tout', 'Toutes (' + cartesNiveau.length + ')']].concat(themes().map(function (t) { return [t, t]; }), [['revoir', 'Pas encore sues (' + nbRevoir + ')']]).forEach(function (f) {
            var b = el('button', 'cartes-filtre', filtres);
            b.type = 'button'; b.textContent = f[1];
            b.setAttribute('aria-pressed', filtre === f[0] ? 'true' : 'false');
            b.onclick = function () { filtre = f[0]; nouveauPaquet(); };
        });

        // progression
        var sues = cartesNiveau.filter(function (c) { return etat[c.id] === 'sait'; }).length;
        var prog = el('div', 'cartes-progres', zone);
        var barre = el('div', 'cartes-barre', prog); barre.setAttribute('aria-hidden', 'true');
        el('span', '', barre).style.width = (cartesNiveau.length ? 100 * sues / cartesNiveau.length : 0) + '%';
        el('span', 'aide', prog).textContent = 'Je sais ' + sues + ' carte' + (sues > 1 ? 's' : '') + ' sur ' + cartesNiveau.length;

        if (!paquet.length) {
            el('p', 'cartes-vide', zone).textContent = filtre === 'revoir' ? 'Bravo, tu sais toutes les cartes ! 🎉' : 'Aucune carte pour l\'instant.';
            return;
        }
        if (pos >= paquet.length) {
            var fin = el('div', 'cartes-vide', zone);
            el('p', '', fin).textContent = 'Paquet terminé ! ' + (nbRevoir ? 'Il te reste ' + nbRevoir + ' carte' + (nbRevoir > 1 ? 's' : '') + ' à revoir.' : 'Tu sais toutes les cartes. 🎉');
            var re = el('button', '', fin); re.type = 'button'; re.textContent = 'Recommencer (cartes mélangées)';
            re.onclick = nouveauPaquet;
            if (nbRevoir && filtre !== 'revoir') {
                var rv = el('button', 'secondaire', fin); rv.type = 'button'; rv.textContent = 'Revoir les cartes pas encore sues';
                rv.onclick = function () { filtre = 'revoir'; nouveauPaquet(); };
            }
            re.focus();
            return;
        }

        var c = paquet[pos];
        el('p', 'cartes-compteur aide', zone).textContent = 'Carte ' + (pos + 1) + ' / ' + paquet.length;

        var carte = el('div', 'carte' + (retournee ? ' retournee' : ''), zone);
        carte.tabIndex = 0;
        carte.setAttribute('role', 'button');
        carte.setAttribute('aria-label', retournee ? 'Dos de la carte : ' + c.titre + '. Appuie pour revoir la consigne.' : 'Consigne : ' + c.titre + '. Appuie pour retourner la carte.');
        var interieur = el('div', 'carte-interieur', carte);

        var recto = el('div', 'carte-face carte-recto', interieur);
        recto.setAttribute('aria-hidden', retournee ? 'true' : 'false');
        el('span', 'carte-theme', recto).textContent = c.theme;
        texte(el('h3', 'carte-titre', recto), c.titre);
        if (c.exemples && c.exemples.length) {
            el('p', 'carte-sous', recto).textContent = 'Exemples de consignes';
            var ul = el('ul', 'carte-exemples', recto);
            c.exemples.forEach(function (x) { texte(el('li', '', ul), x); });
        }
        el('p', 'carte-indice', recto).textContent = 'Clique ou appuie sur Espace pour retourner ↻';

        var verso = el('div', 'carte-face carte-verso', interieur);
        verso.setAttribute('aria-hidden', retournee ? 'false' : 'true');
        texte(el('h3', 'carte-titre petit', verso), c.titre);
        var puces = null;
        (c.verso || []).forEach(function (p) {
            if (/^•\s*/.test(p)) { if (!puces) puces = el('ul', 'carte-puces', verso); texte(el('li', '', puces), p.replace(/^•\s*/, '')); }
            else { puces = null; texte(el('p', '', verso), p); }
        });
        if (c.memo) { var m = el('div', 'carte-memo', verso); el('strong', '', m).textContent = 'Pour retenir · '; texte(m, c.memo); }

        function retourner() { retournee = !retournee; dessiner(); var n = zone.querySelector('.carte'); if (n) n.focus(); }
        carte.onclick = function (e) { if (!e.target.closest('a')) retourner(); };
        carte.onkeydown = function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); retourner(); } };

        // actions
        var act = el('div', 'cartes-actions', zone);
        if (pos > 0) {
            var prec = el('button', 'secondaire', act); prec.type = 'button'; prec.textContent = '← Précédente';
            prec.onclick = function () { pos--; retournee = false; dessiner(); };
        }
        if (!retournee) {
            var ret = el('button', '', act); ret.type = 'button'; ret.textContent = 'Retourner la carte ↻';
            ret.onclick = retourner;
        } else {
            var ko = el('button', 'carte-ko', act); ko.type = 'button'; ko.textContent = '↺ À revoir';
            var ok = el('button', 'carte-ok', act); ok.type = 'button'; ok.textContent = '✓ Je savais';
            function noter(v) {
                etat[c.id] = v; ecrire();
                // une carte à revoir revient un peu plus loin dans le paquet
                if (v === 'revoir' && paquet.indexOf(c, pos + 1) < 0) paquet.splice(Math.min(pos + 3, paquet.length), 0, c);
                pos++; retournee = false; dessiner();
                var n = zone.querySelector('.carte') || zone.querySelector('.cartes-vide button'); if (n) n.focus();
            }
            ko.onclick = function () { noter('revoir'); };
            ok.onclick = function () { noter('sait'); };
        }
        if (etat[c.id]) el('span', 'aide cartes-statut', act).textContent = etat[c.id] === 'sait' ? 'Déjà sue la dernière fois ✓' : 'À revoir la dernière fois';
    }

    return {
        cartes: CARTES,
        // plus tard : cartes venues de l'espace professeure
        ajouter: function (liste) { (liste || []).forEach(function (c) { if (c && c.id && !CARTES.some(function (x) { return x.id === c.id; })) CARTES.push(c); }); },
        // s : session élève (ou null). Niveau absent (compte TEST) : toutes les cartes.
        eleve: function (s, conteneur) {
            zone = conteneur || document.getElementById('cartes-zone');
            if (!zone) return;
            if (!s) { zone.textContent = ''; return; }
            code = s.code || ''; etat = lire();
            var niv = window.Interactif && Interactif.niveauClasse ? Interactif.niveauClasse(s.classe) : '';
            cartesNiveau = CARTES.filter(function (c) { return !niv || !c.niveau || c.niveau === niv; });
            filtre = 'tout';
            nouveauPaquet();
        }
    };
})();
