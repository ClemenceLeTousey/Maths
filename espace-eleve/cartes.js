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
     analogie : (facultatif) encadré « Pour comprendre », sous « Pour retenir »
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
                '@figure',
                'Exemple : $x+4=10 \\iff x=6$ (on soustrait $4$ aux deux membres).'
            ],
            figure: 'regle1',
            memo: 'Comme une balance en équilibre : si on ajoute ou enlève la même chose dans les deux plateaux, elle reste en équilibre.'
        },
        {
            id: 'regle-2', niveau: 'seconde', theme: 'Équations et inéquations',
            titre: 'Règle 2',
            exemples: ['Je **multiplie** ou je **divise** les deux membres d\'une **égalité** par un même nombre.', 'Que devient l\'égalité ? À quelle condition ?'],
            verso: [
                'On ne change pas une égalité si on multiplie (ou on divise) les deux membres par un même nombre **non nul**.',
                '$x=y \\iff x\\times k=y\\times k$ et $x=y \\iff \\dfrac{x}{k}=\\dfrac{y}{k}$ (avec $k\\neq 0$)',
                '@figure',
                'Exemple : $3x=12 \\iff x=4$ (on divise les deux membres par $3$).'
            ],
            figure: 'regle2',
            memo: 'Si on garde la même fraction de chaque plateau (ou si on double tout), la balance reste en équilibre.'
        },
        {
            id: 'regle-3', niveau: 'seconde', theme: 'Équations et inéquations',
            titre: 'Règle 3',
            exemples: ['J\'**ajoute** ou je **soustrais** un même nombre aux deux membres d\'une **inégalité**.', 'Que devient l\'ordre ?'],
            verso: [
                'On **conserve l\'ordre** dans une inégalité si on ajoute (ou on soustrait) un même nombre aux deux membres.',
                '$x<y \\iff x+k<y+k$ et $x<y \\iff x-k<y-k$',
                '@figure',
                'Exemple : $x+5<2 \\iff x<-3$ (on soustrait $5$ aux deux membres).'
            ],
            figure: 'regle3',
            memo: 'Tout le monde monte (ou descend) de la même hauteur $k$ : le plus grand reste le plus grand.'
        },
        {
            id: 'regle-4', niveau: 'seconde', theme: 'Équations et inéquations',
            titre: 'Règle 4',
            exemples: ['Je **multiplie** ou je **divise** les deux membres d\'une **inégalité** par un même nombre **positif**.', 'Que devient l\'ordre ?'],
            verso: [
                'On **conserve l\'ordre** dans une inégalité si on multiplie (ou on divise) les deux membres par un même nombre **positif** non nul.',
                'Si $k>0$ : $x<y \\iff x\\times k<y\\times k$ et $x<y \\iff \\dfrac{x}{k}<\\dfrac{y}{k}$',
                '@figure',
                'Exemple : $2x\\geqslant 6 \\iff x\\geqslant 3$ (on divise par $2>0$ : l\'ordre est conservé).'
            ],
            figure: 'regle4',
            memo: 'Tout le monde est agrandi (ou rétréci) dans les mêmes proportions : le plus grand reste le plus grand.'
        },
        {
            id: 'regle-5', niveau: 'seconde', theme: 'Équations et inéquations',
            titre: 'Règle 5',
            exemples: ['Je **multiplie** ou je **divise** les deux membres d\'une **inégalité** par un même nombre **négatif**.', 'Que devient l\'ordre ?'],
            verso: [
                'On **inverse l\'ordre** dans une inégalité si on multiplie (ou on divise) les deux membres par un même nombre **négatif** non nul.',
                'Si $k<0$ : $x<y \\iff x\\times k>y\\times k$ et $x<y \\iff \\dfrac{x}{k}>\\dfrac{y}{k}$',
                '@figure',
                'Exemple : $-2x<6 \\iff x>-3$ (on divise par $-2<0$ : l\'ordre change).',
                'Multiplier par $-2$, c\'est agrandir (règle 4 : l\'ordre est conservé) puis prendre le reflet (l\'ordre s\'inverse).'
            ],
            figure: 'regle5',
            memo: 'Nombre négatif ⟹ je retourne le signe d\'inégalité. Comme un reflet dans l\'eau : le plus grand a le reflet le plus profond.'
        },

        /* ---------- Fonctions (Séquence 6) ---------- */
        {
            id: 'calculer-image', niveau: 'seconde', theme: 'Fonctions',
            titre: 'Calculer une image',
            exemples: ['Calculer l\'image de $-3$ par la fonction $f$ définie par $f(x)=2x^2-1$.', 'Calculer $f(-3)$.'],
            verso: [
                'Calculer l\'image de $\\textcolor{#2f6fdf}{-3}$, c\'est calculer $f(\\textcolor{#2f6fdf}{-3})$ : on **fait rentrer $\\textcolor{#2f6fdf}{-3}$ dans la machine $f$** et on regarde ce qui sort.',
                '@figure',
                'Dans l\'expression $f(\\textcolor{#2f6fdf}{x})=2\\textcolor{#2f6fdf}{x}^2-1$, on **remplace $\\textcolor{#2f6fdf}{x}$ par $\\textcolor{#2f6fdf}{-3}$**, mis **entre parenthèses**, et on respecte les priorités opératoires.',
                '$f(\\textcolor{#2f6fdf}{-3})=2\\times(\\textcolor{#2f6fdf}{-3})^2-1=2\\times 9-1=17$. L\'image de $\\textcolor{#2f6fdf}{-3}$ par $f$ est $17$.'
            ],
            figure: 'machine',
            memo: '**L\'**image : elle est unique. On entre l\'antécédent dans la machine, il en sort l\'image.',
            analogie: 'Une machine à café : je mets une capsule (l\'antécédent), il sort **un seul** café (l\'image), toujours le même pour cette capsule. Jamais un café **et** un pain à la fois ! En revanche, deux capsules différentes peuvent donner le même café : une image peut avoir **plusieurs** antécédents.'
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

    /* ---------- Figures (SVG) : placées au dos à l'endroit d'une ligne « @figure » ----------
       Règles 3, 4, 5 : deux personnages x (petit) et y (grand) ; la hauteur de la tête représente le nombre. */
    var X = 'var(--c-seconde)', Y = 'var(--attention)', T = 'var(--muted)';
    var POLICE_MATH = 'font-family="KaTeX_Math, \'Latin Modern Math\', \'Cambria Math\', \'Times New Roman\', serif" font-style="italic"';
    var POLICE_SERIF = 'font-family="\'Latin Modern Roman\', \'Times New Roman\', serif"';
    // lettres isolées x, y, k en italique mathématique (comme en LaTeX) ; chiffres et symboles restent droits
    function lettres(s) {
        return s.replace(/(^|[\s(−+×÷0-9])([xyk])(?=[\s)]|$)/g, '$1<tspan ' + POLICE_MATH + ' font-weight="400" font-size="1.2em">$2</tspan>');
    }
    function titre(x, y, s) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="15" font-weight="700" style="fill:currentColor">' + lettres(s) + '</text>'; }
    function ineg(x, y, s) {   // inégalité sous une case, espacée comme en LaTeX
        return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="19" ' + POLICE_SERIF + ' style="fill:currentColor">' + lettres(s.replace(/ /g, '  ')) + '</text>';
    }
    // bonhomme : pieds en (cx, pied), taille h ; e : échelle de la tête et des membres ; nom : étiquette (ou rien)
    function bonhomme(cx, pied, h, coul, nom, e) {
        e = e || 1;
        var r = 9 * e, tete = pied - h + r, cou = tete + r, hanche = pied - h * 0.42, bras = 11 * e, jambe = 8 * e;
        return '<g style="stroke:' + coul + ';fill:none" stroke-width="' + Math.max(1.5, 3 * e) + '" stroke-linecap="round">' +
            '<circle cx="' + cx + '" cy="' + tete + '" r="' + r + '" style="fill:' + coul + '"/>' +
            '<line x1="' + cx + '" y1="' + cou + '" x2="' + cx + '" y2="' + hanche + '"/>' +
            '<line x1="' + (cx - bras) + '" y1="' + (cou + h * 0.22) + '" x2="' + cx + '" y2="' + (cou + 6 * e) + '"/>' +
            '<line x1="' + (cx + bras) + '" y1="' + (cou + h * 0.22) + '" x2="' + cx + '" y2="' + (cou + 6 * e) + '"/>' +
            '<line x1="' + (cx - jambe) + '" y1="' + pied + '" x2="' + cx + '" y2="' + hanche + '"/>' +
            '<line x1="' + (cx + jambe) + '" y1="' + pied + '" x2="' + cx + '" y2="' + hanche + '"/></g>' +
            (nom ? etiquette(cx + r + 6, tete + 5, nom, coul) : '');
    }
    function etiquette(x, y, nom, coul) { return '<text x="' + x + '" y="' + y + '" font-size="18" ' + POLICE_SERIF + ' style="fill:' + coul + '">' + lettres(nom) + '</text>'; }
    function cote(x, y1, y2) {   // flèche double « k »
        return '<g style="stroke:' + T + '" stroke-width="1.5"><line x1="' + x + '" y1="' + y1 + '" x2="' + x + '" y2="' + y2 + '"/>' +
            '<path d="M' + (x - 4) + ' ' + (y1 + 6) + ' L' + x + ' ' + y1 + ' L' + (x + 4) + ' ' + (y1 + 6) + 'M' + (x - 4) + ' ' + (y2 - 6) + ' L' + x + ' ' + y2 + ' L' + (x + 4) + ' ' + (y2 - 6) + '" fill="none"/></g>' +
            '<text x="' + (x - 8) + '" y="' + ((y1 + y2) / 2 + 5) + '" text-anchor="end" ' + POLICE_MATH + ' font-size="19" style="fill:' + T + '">k</text>';
    }
    function sol(x1, x2, y) { return '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke-width="2" style="stroke:currentColor"/>'; }
    function separateur(x, y1, y2) { return '<line x1="' + x + '" y1="' + y1 + '" x2="' + x + '" y2="' + y2 + '" stroke-dasharray="4 5" style="stroke:var(--line)" stroke-width="1.5"/>'; }
    function svg(h, label, s, w) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (w || 600) + ' ' + h + '" role="img" aria-label="' + label + '" font-family="inherit">' + s + '</svg>'; }

    var FIGURES = {
        // Règle 3 : tout le monde monte sur une table (+ k) ou descend d'une marche (− k)
        regle3: function () {
            var b = 170, k = 40, s = '';
            s += titre(100, 20, 'Au sol') + sol(20, 180, b);
            s += bonhomme(75, b, 55, X, 'x') + bonhomme(125, b, 85, Y, 'y');
            s += ineg(100, 240, 'x &lt; y');
            s += titre(300, 20, 'Sur une table (+ k)') + sol(220, 380, b);
            s += '<rect x="245" y="' + (b - k) + '" width="110" height="7" rx="2" style="fill:' + T + '"/>' +
                 '<line x1="252" y1="' + (b - k) + '" x2="252" y2="' + b + '" stroke-width="4" style="stroke:' + T + '"/>' +
                 '<line x1="348" y1="' + (b - k) + '" x2="348" y2="' + b + '" stroke-width="4" style="stroke:' + T + '"/>';
            s += cote(236, b - k, b);
            s += bonhomme(275, b - k, 55, X, 'x') + bonhomme(325, b - k, 85, Y, 'y');
            s += ineg(300, 240, 'x + k &lt; y + k');
            s += titre(500, 20, 'Une marche plus bas (− k)');
            s += '<path d="M420 ' + b + ' H445 V' + (b + k) + ' H555 V' + b + ' H580" fill="none" stroke-width="2" style="stroke:currentColor"/>';
            s += cote(436, b, b + k);
            s += bonhomme(475, b + k, 55, X, 'x') + bonhomme(525, b + k, 85, Y, 'y');
            s += ineg(500, 240, 'x − k &lt; y − k');
            s += separateur(200, 34, 220) + separateur(400, 34, 220);
            return svg(250, 'Deux personnages x et y, y plus grand que x. Au sol : x est plus petit que y. Montés tous les deux sur une table de hauteur k : x plus k reste plus petit que y plus k. Descendus tous les deux d\'une marche de hauteur k : x moins k reste plus petit que y moins k. L\'ordre est conservé.', s);
        },
        // Règle 4 : tout le monde est agrandi (× 2) ou rétréci (÷ 2) dans les mêmes proportions
        regle4: function () {
            var b = 205, hx = 42, hy = 64, s = '';
            function paire(c, f) { return bonhomme(c - 25, b, hx * f, X, 'x', hx * f / 70) + bonhomme(c + 25, b, hy * f, Y, 'y', hy * f / 70); }
            function pile(cx, h, coul, nom) { return bonhomme(cx, b, h, coul, nom, h / 70) + bonhomme(cx, b - h, h, coul, nom, h / 70); }   // deux personnages l'un sur l'autre
            function repere(x1, x2, y) { return '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke-dasharray="3 4" stroke-width="1.2" style="stroke:' + T + '"/>'; }
            s += titre(100, 20, 'Au départ') + sol(20, 180, b) + paire(100, 1);
            s += ineg(100, 245, 'x &lt; y');
            // case du milieu (plus large) : 2x = deux x empilés, 2y = deux y empilés
            var c = 330;
            s += titre(c, 20, 'Tous agrandis (× 2)') + sol(c - 120, c + 120, b);
            s += pile(c - 95, hx, X, 'x') + bonhomme(c - 35, b, 2 * hx, X, '2x', 2 * hx / 70);
            s += bonhomme(c + 35, b, 2 * hy, Y, '2y', 2 * hy / 70) + pile(c + 95, hy, Y, 'y');
            s += repere(c - 105, c - 45, b - 2 * hx) + repere(c + 45, c + 105, b - 2 * hy);
            s += ineg(c, 245, '2x &lt; 2y');
            s += titre(560, 20, 'Tous rétrécis (÷ 2)') + sol(480, 640, b) + paire(560, 0.5);
            s += ineg(560, 245, 'x ÷ 2 &lt; y ÷ 2');
            s += separateur(200, 34, 225) + separateur(460, 34, 225);
            return svg(260, 'Deux personnages x et y, y plus grand que x. Agrandis tous les deux deux fois : 2x, aussi grand que deux x empilés, reste plus petit que 2y, aussi grand que deux y empilés. Rétrécis tous les deux de moitié : x divisé par 2 reste plus petit que y divisé par 2. L\'ordre est conservé.', s, 660);
        },
        // Règle 5 : multiplier par −1, c'est passer au reflet dans l'eau : le plus grand a le reflet le plus profond
        regle5: function () {
            var b = 125, hx = 50, hy = 80, s = '';
            function reflet(cx, h, coul, nom) {
                var e = 1, r = 9 * e, tete = b + h - r;
                return '<g opacity="0.6" transform="translate(0 ' + (2 * b) + ') scale(1 -1)">' + bonhomme(cx, b, h, coul, '', e) + '</g>' + etiquette(cx + r + 6, tete + 6, nom, coul);
            }
            // au départ : sur la terre ferme
            s += titre(150, 20, 'Au départ') + sol(40, 260, b);
            s += bonhomme(125, b, hx, X, 'x') + bonhomme(175, b, hy, Y, 'y');
            s += ineg(150, 262, 'x &lt; y');
            // au bord du lac : le reflet = × (−1)
            s += titre(450, 20, 'Le reflet dans l\'eau (× (−1))');
            s += '<rect x="340" y="' + b + '" width="220" height="' + (hy + 18) + '" rx="4" style="fill:var(--bleu-doux)"/>' + sol(340, 560, b);
            s += bonhomme(425, b, hx, X, 'x') + bonhomme(475, b, hy, Y, 'y');
            s += reflet(425, hx, X, '−x') + reflet(475, hy, Y, '−y');
            // repères de hauteur des têtes reflétées
            s += '<g stroke-dasharray="3 4" stroke-width="1.2" style="stroke:' + T + '"><line x1="345" y1="' + (b + hx - 9) + '" x2="415" y2="' + (b + hx - 9) + '"/><line x1="345" y1="' + (b + hy - 9) + '" x2="465" y2="' + (b + hy - 9) + '"/></g>';
            s += ineg(450, 262, '−x &gt; −y');
            s += separateur(300, 34, 240);
            return svg(275, 'Deux personnages x et y, y plus grand que x. Leur reflet dans l\'eau représente moins x et moins y : le reflet du plus grand, y, descend plus bas que celui de x. Donc moins x est plus grand que moins y : l\'ordre est inversé.', s);
        }
    };

    /* Règles 1 et 2 : balance de Roberval (comme la feuille de remédiation Séquence 3) :
       carré jaune = x, rond vert = 1 ; les pièces barrées en rouge sont enlevées des deux plateaux. */
    function pieces(x0, P, carres, ronds, barCarres, barRonds) {
        var s = '', n = 0, i;
        function place() { var c = n % 4, r = Math.floor(n / 4); n++; return { x: x0 + 6 + c * 23, y: P - 21 - r * 22 }; }
        function croix(x, y) { return '<path d="M' + (x - 1) + ' ' + (y - 1) + ' l20 20 M' + (x - 1) + ' ' + (y + 19) + ' l20 -20" stroke="#e03131" stroke-width="2.5" stroke-linecap="round"/>'; }
        for (i = 0; i < carres; i++) { var a = place(); s += '<rect x="' + a.x + '" y="' + a.y + '" width="18" height="18" fill="#fcc419" stroke="#5c4400" stroke-width="1.2"/>' + (i >= carres - barCarres ? croix(a.x, a.y) : ''); }
        for (i = 0; i < ronds; i++) { var b = place(); s += '<circle cx="' + (b.x + 9) + '" cy="' + (b.y + 9) + '" r="9" fill="#51cf66" stroke="#1b5e20" stroke-width="1.2"/><text x="' + (b.x + 9) + '" y="' + (b.y + 12.5) + '" text-anchor="middle" font-size="10" fill="#0b3d17">1</text>' + (i >= ronds - barRonds ? croix(b.x, b.y) : ''); }
        return s;
    }
    // g, d : [carrés, ronds] de chaque plateau ; bar : [carrés barrés, ronds barrés] dans chaque plateau
    function balance(c, P, g, d, bar) {
        bar = bar || [0, 0];
        return '<rect x="' + (c - 125) + '" y="' + P + '" width="100" height="5" fill="#c2255c"/>' +
            '<rect x="' + (c + 25) + '" y="' + P + '" width="100" height="5" fill="#c2255c"/>' +
            '<path d="M' + (c - 75) + ' ' + (P + 5) + ' V' + (P + 20) + ' H' + (c + 75) + ' V' + (P + 5) + '" fill="none" stroke-width="2" style="stroke:currentColor"/>' +
            '<path d="M' + c + ' ' + (P + 20) + ' V' + (P - 8) + ' M' + (c - 4) + ' ' + (P - 2) + ' L' + c + ' ' + (P - 9) + ' L' + (c + 4) + ' ' + (P - 2) + '" fill="none" stroke-width="1.5" style="stroke:currentColor"/>' +
            '<path d="M' + (c - 11) + ' ' + (P + 40) + ' H' + (c + 11) + ' L' + c + ' ' + (P + 20) + ' Z" fill="none" stroke-width="1.5" style="stroke:currentColor"/>' +
            pieces(c - 125, P, g[0], g[1], bar[0], bar[1]) + pieces(c + 25, P, d[0], d[1], bar[0], bar[1]);
    }
    function legende(y) {
        return '<rect x="212" y="' + (y - 13) + '" width="15" height="15" fill="#fcc419" stroke="#5c4400"/>' +
            '<text x="233" y="' + y + '" font-size="16" ' + POLICE_SERIF + ' style="fill:currentColor">' + lettres('= x') + '</text>' +
            '<circle cx="330" cy="' + (y - 5.5) + '" r="8" fill="#51cf66" stroke="#1b5e20"/><text x="330" y="' + (y - 2) + '" text-anchor="middle" font-size="9" fill="#0b3d17">1</text>' +
            '<text x="344" y="' + y + '" font-size="16" ' + POLICE_SERIF + ' style="fill:currentColor">= 1</text>';
    }
    FIGURES.regle1 = function () {
        var P = 140, s = '';
        s += titre(150, 20, 'On enlève 2 de chaque plateau (− 2)') + balance(150, P, [3, 2], [0, 8], [0, 2]);
        s += ineg(150, 210, '3x + 2 = 8');
        s += titre(450, 20, 'La balance reste en équilibre') + balance(450, P, [3, 0], [0, 6]);
        s += ineg(450, 210, '3x = 6');
        s += separateur(300, 34, 220) + legende(245);
        return svg(255, 'Balance en équilibre : trois carrés x et deux ronds valant 1 à gauche, huit ronds à droite, soit 3x plus 2 égale 8. On enlève deux ronds dans chaque plateau : la balance reste en équilibre, avec trois carrés à gauche et six ronds à droite, soit 3x égale 6.', s);
    };
    // Règle 2 : chaque plateau est partagé en parts égales alignées (un bloc x d'un côté = une colonne de deux ronds de l'autre)
    function balanceParts(c, P, parts, garde) {
        var s = '', i, H = 40, W = 28;
        function x0(cote, i) { return c + (cote ? 25 : -125) + 5 + i * 31; }
        function croix(x, y) { return '<path d="M' + (x - 2) + ' ' + (y - 2) + ' L' + (x + W + 2) + ' ' + (y + H + 2) + ' M' + (x - 2) + ' ' + (y + H + 2) + ' L' + (x + W + 2) + ' ' + (y - 2) + '" stroke="#e03131" stroke-width="3" stroke-linecap="round"/>'; }
        s += '<rect x="' + (c - 125) + '" y="' + P + '" width="100" height="5" fill="#c2255c"/><rect x="' + (c + 25) + '" y="' + P + '" width="100" height="5" fill="#c2255c"/>' +
            '<path d="M' + (c - 75) + ' ' + (P + 5) + ' V' + (P + 20) + ' H' + (c + 75) + ' V' + (P + 5) + '" fill="none" stroke-width="2" style="stroke:currentColor"/>' +
            '<path d="M' + c + ' ' + (P + 20) + ' V' + (P - 8) + ' M' + (c - 4) + ' ' + (P - 2) + ' L' + c + ' ' + (P - 9) + ' L' + (c + 4) + ' ' + (P - 2) + '" fill="none" stroke-width="1.5" style="stroke:currentColor"/>' +
            '<path d="M' + (c - 11) + ' ' + (P + 40) + ' H' + (c + 11) + ' L' + c + ' ' + (P + 20) + ' Z" fill="none" stroke-width="1.5" style="stroke:currentColor"/>';
        for (i = 0; i < parts; i++) {
            var y = P - H - 1, a = x0(0, i), b = x0(1, i);
            s += '<rect x="' + a + '" y="' + y + '" width="' + W + '" height="' + H + '" fill="#fcc419" stroke="#5c4400" stroke-width="1.2"/>' +
                 '<text x="' + (a + W / 2) + '" y="' + (y + H / 2 + 6) + '" text-anchor="middle" ' + POLICE_MATH + ' font-size="19" fill="#5c4400">x</text>';
            s += '<rect x="' + b + '" y="' + y + '" width="' + W + '" height="' + H + '" rx="3" fill="none" stroke-dasharray="3 3" stroke-width="1.2" style="stroke:' + T + '"/>';
            [y + 10.5, y + 29.5].forEach(function (cy) {
                s += '<circle cx="' + (b + W / 2) + '" cy="' + cy + '" r="8.5" fill="#51cf66" stroke="#1b5e20" stroke-width="1.2"/><text x="' + (b + W / 2) + '" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="10" fill="#0b3d17">1</text>';
            });
            if (i >= garde) s += croix(a, y) + croix(b, y);
        }
        return s;
    }
    FIGURES.regle2 = function () {
        var P = 140, s = '';
        s += titre(150, 20, 'Un tiers de chaque plateau (÷ 3)') + balanceParts(150, P, 3, 1);
        s += ineg(150, 210, '3x = 6');
        s += titre(450, 20, 'La balance reste en équilibre') + balanceParts(450, P, 1, 1);
        s += ineg(450, 210, 'x = 2');
        s += separateur(300, 34, 220) + legende(245);
        return svg(255, 'Balance en équilibre : trois blocs x à gauche, six ronds valant 1 à droite rangés en trois colonnes de deux, soit 3x égale 6. On partage chaque plateau en trois parts égales et on garde une part : un bloc x à gauche, deux ronds à droite. La balance reste en équilibre : x égale 2.', s);
    };

    /* Calculer une image : la machine du cours (Séquence 6) ; on entre −3, l'écran affiche le calcul, 17 sort. */
    var IMG = (function () { var sc = typeof document !== 'undefined' && document.currentScript; return sc && sc.src ? sc.src.replace(/espace-eleve\/cartes\.js.*$/, 'img/') : '../img/'; })();
    FIGURES.machine = function () {
        var s = '', W = 340, H = 217, x0 = 95, y0 = 40;
        function c(t) { return '<tspan style="fill:' + X + '" font-weight="700">' + t + '</tspan>'; }   // en couleur
        function f() { return '<tspan ' + POLICE_MATH + '>f</tspan>'; }
        function xm() { return '<tspan ' + POLICE_MATH + ' style="fill:' + X + '" font-weight="700">x</tspan>'; }
        function bulle(cx, cy, t, legende) {
            return '<rect x="' + (cx - 30) + '" y="' + (cy - 20) + '" width="60" height="34" rx="17" style="fill:var(--surface);stroke:' + X + '" stroke-width="2.5"/>' +
                '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="20" font-weight="700" ' + POLICE_SERIF + ' style="fill:' + X + '">' + t + '</text>' +
                '<text x="' + cx + '" y="' + (cy + 34) + '" text-anchor="middle" font-size="13" font-weight="700" style="fill:currentColor">' + legende + '</text>';
        }
        // la machine du cours, avec seulement « Machine f » sur l'écran
        s += '<rect x="' + (x0 - 6) + '" y="' + (y0 - 4) + '" width="' + (W + 12) + '" height="' + (H + 8) + '" rx="14" fill="#fff"/>';
        s += '<image href="' + IMG + 'machine-fonction.png" x="' + x0 + '" y="' + y0 + '" width="' + W + '" height="' + H + '"/>';
        s += '<text x="' + (x0 + 0.46 * W) + '" y="' + (y0 + 0.6 * H) + '" text-anchor="middle" font-size="15" fill="#14213d" ' + POLICE_SERIF + '>Machine ' + f() + '</text>';
        // entrée et sortie
        s += bulle(45, 50, '−3', 'antécédent');
        s += '<path d="M77 42 Q120 14 ' + (x0 + 0.12 * W) + ' ' + (y0 + 0.17 * H) + '" fill="none" stroke-width="2.5" style="stroke:' + X + '" marker-end="url(#fleche-machine)"/>';
        s += bulle(545, 262, '17', 'image');
        s += '<path d="M' + (x0 + 0.86 * W) + ' ' + (y0 + 0.92 * H) + ' Q' + (x0 + 0.95 * W) + ' 272 512 264" fill="none" stroke-width="2.5" style="stroke:' + X + '" marker-end="url(#fleche-machine)"/>';
        s += '<defs><marker id="fleche-machine" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" style="fill:' + X + '"/></marker></defs>';
        // le calcul, à droite de la machine
        var bx = 455, by = 30, L = 'font-size="16" ' + POLICE_SERIF + ' style="fill:currentColor"';
        s += '<rect x="' + bx + '" y="' + by + '" width="235" height="150" rx="10" style="fill:var(--bleu-doux);stroke:var(--line)" stroke-width="1.5"/>';
        s += '<text x="' + (bx + 14) + '" y="' + (by + 24) + '" font-size="13" font-weight="700" style="fill:currentColor">Le calcul</text>';
        s += '<text x="' + (bx + 14) + '" y="' + (by + 54) + '" ' + L + '>' + f() + '(' + xm() + ') = 2' + xm() + '² − 1</text>';
        s += '<text x="' + (bx + 14) + '" y="' + (by + 82) + '" ' + L + '>' + f() + '(' + c('−3') + ') = 2 × (' + c('−3') + ')² − 1</text>';
        s += '<text x="' + (bx + 66) + '" y="' + (by + 108) + '" ' + L + '>= 2 × 9 − 1</text>';
        s += '<text x="' + (bx + 66) + '" y="' + (by + 134) + '" ' + L + '>= 17</text>';
        // en bas à gauche : f : −3 ↦ 17, que l'on écrit souvent f(−3) = 17
        s += '<text x="20" y="300" font-size="19" ' + POLICE_SERIF + ' style="fill:currentColor">' + f() + '\u00a0:\u00a0' + c('−3') + '\u00a0\u00a0⟼\u00a0\u00a017' +
             '<tspan font-size="15" font-family="inherit">, que l\'on écrit souvent\u00a0\u00a0</tspan>' + f() + '(' + c('−3') + ')\u00a0=\u00a017</text>';
        return svg(312, 'On fait entrer le nombre moins 3 (l\'antécédent) dans la machine f du cours ; il en sort 17 (l\'image). Le calcul : f de x égale 2 x au carré moins 1, donc f de moins 3 égale 2 fois moins 3 au carré moins 1, égale 2 fois 9 moins 1, égale 17.', s, 700);
    };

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

    /* ---------- Menu des cartes et paquet en cours ---------- */
    var zone, cartesNiveau = [], filtre = 'tout', vue = 'menu', paquet = [], pos = 0, retournee = false;
    var COULEURS = ['#2f6fdf', '#1f8f55', '#8e2bb0', '#e8740c', '#c4202b', '#0b7285'];

    function melanger(t) { for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }
    function themes() { var t = []; cartesNiveau.forEach(function (c) { if (t.indexOf(c.theme) < 0) t.push(c.theme); }); return t; }
    function couleur(theme) { return COULEURS[Math.max(0, themes().indexOf(theme)) % COULEURS.length]; }
    function choisies() {
        return cartesNiveau.filter(function (c) {
            return filtre === 'tout' || (filtre === 'revoir' ? etat[c.id] !== 'sait' : c.theme === filtre);
        });
    }
    function menu() { vue = 'menu'; dessiner(); var n = zone.querySelector('.carte-porte'); if (n) n.focus(); }
    function ouvrir(liste, i) { paquet = liste; pos = i; retournee = false; vue = 'cartes'; dessiner(); var n = zone.querySelector('.carte'); if (n) n.focus(); }
    function reviser() { ouvrir(melanger(choisies().slice()), 0); }

    function entete() {
        var tete = el('div', 'cartes-tete', zone);
        texte(el('h2', '', tete), 'Cartes mémoire · Consignes');
        var sues = cartesNiveau.filter(function (c) { return etat[c.id] === 'sait'; }).length;
        var prog = el('div', 'cartes-progres', zone);
        var barre = el('div', 'cartes-barre', prog); barre.setAttribute('aria-hidden', 'true');
        el('span', '', barre).style.width = (cartesNiveau.length ? 100 * sues / cartesNiveau.length : 0) + '%';
        el('span', 'aide', prog).textContent = 'Je sais ' + sues + ' carte' + (sues > 1 ? 's' : '') + ' sur ' + cartesNiveau.length;
    }

    function dessiner() {
        zone.textContent = '';
        entete();
        if (vue === 'menu') return dessinerMenu();
        dessinerCarte();
    }

    function dessinerMenu() {
        texte(el('p', 'aide', zone), 'Choisis une carte, ou révise-les toutes dans le désordre. Sur chaque carte, demande-toi **ce qu\'on attend de toi** et **quel outil utiliser**, puis retourne-la pour vérifier.');
        var filtres = el('div', 'cartes-filtres', zone);
        filtres.setAttribute('role', 'group'); filtres.setAttribute('aria-label', 'Choisir les cartes');
        var nbRevoir = cartesNiveau.filter(function (c) { return etat[c.id] !== 'sait'; }).length;
        [['tout', 'Toutes (' + cartesNiveau.length + ')']].concat(themes().map(function (t) { return [t, t]; }), [['revoir', 'Pas encore sues (' + nbRevoir + ')']]).forEach(function (f) {
            var b = el('button', 'cartes-filtre', filtres);
            b.type = 'button'; b.textContent = f[1];
            b.setAttribute('aria-pressed', filtre === f[0] ? 'true' : 'false');
            b.onclick = function () { filtre = f[0]; dessiner(); };
        });
        var liste = choisies();
        if (!liste.length) {
            el('p', 'cartes-vide', zone).textContent = filtre === 'revoir' ? 'Bravo, tu sais toutes les cartes ! 🎉' : 'Aucune carte pour l\'instant.';
            return;
        }
        var act = el('div', 'cartes-actions', zone);
        var rev = el('button', '', act); rev.type = 'button';
        rev.textContent = '🔀 Réviser ces ' + liste.length + ' cartes dans le désordre';
        rev.onclick = reviser;

        var grille = el('div', 'cartes-portes', zone);
        liste.forEach(function (c, i) {
            var b = el('button', 'carte-porte', grille);
            b.type = 'button';
            b.style.setProperty('--fond', couleur(c.theme));
            el('span', 'porte-theme', b).textContent = c.theme;
            texte(el('span', 'porte-titre', b), c.titre);
            if (etat[c.id]) {
                var st = el('span', 'porte-etat ' + etat[c.id], b);
                st.textContent = etat[c.id] === 'sait' ? '✓' : '↺';
                st.title = etat[c.id] === 'sait' ? 'Je savais' : 'À revoir';
            }
            b.setAttribute('aria-label', c.theme + ' : ' + c.titre + (etat[c.id] === 'sait' ? ' (sue)' : etat[c.id] === 'revoir' ? ' (à revoir)' : ''));
            b.onclick = function () { ouvrir(liste.slice(), i); };
        });
    }

    function dessinerCarte() {
        var haut = el('div', 'cartes-actions cartes-haut', zone);
        var retour = el('button', 'secondaire', haut); retour.type = 'button'; retour.textContent = '← Toutes les cartes';
        retour.onclick = menu;

        if (pos >= paquet.length) {
            var nbRevoir = cartesNiveau.filter(function (c) { return etat[c.id] !== 'sait'; }).length;
            var fin = el('div', 'cartes-vide', zone);
            el('p', '', fin).textContent = 'Paquet terminé ! ' + (nbRevoir ? 'Il te reste ' + nbRevoir + ' carte' + (nbRevoir > 1 ? 's' : '') + ' à revoir.' : 'Tu sais toutes les cartes. 🎉');
            var re = el('button', '', fin); re.type = 'button'; re.textContent = 'Recommencer (cartes mélangées)';
            re.onclick = reviser;
            var m = el('button', 'secondaire', fin); m.type = 'button'; m.textContent = 'Retour à toutes les cartes';
            m.onclick = menu;
            re.focus();
            return;
        }
        el('span', 'aide', haut).textContent = 'Carte ' + (pos + 1) + ' / ' + paquet.length;

        var c = paquet[pos];
        var carte = el('div', 'carte' + (retournee ? ' retournee' : ''), zone);
        carte.style.setProperty('--fond', couleur(c.theme));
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
            if (p === '@figure') { puces = null; if (FIGURES[c.figure]) el('div', 'carte-figure', verso).innerHTML = FIGURES[c.figure](); return; }
            if (/^•\s*/.test(p)) { if (!puces) puces = el('ul', 'carte-puces', verso); texte(el('li', '', puces), p.replace(/^•\s*/, '')); }
            else { puces = null; texte(el('p', '', verso), p); }
        });
        if (c.memo) { var mm = el('div', 'carte-memo', verso); el('strong', '', mm).textContent = 'Pour retenir · '; texte(mm, c.memo); }
        if (c.analogie) { var an = el('div', 'carte-analogie', verso); el('strong', '', an).textContent = '☕ Pour comprendre · '; texte(an, c.analogie); }

        function retourner() { retournee = !retournee; dessiner(); var n = zone.querySelector('.carte'); if (n) n.focus(); }
        carte.onclick = function (e) { if (!e.target.closest('a')) retourner(); };
        carte.onkeydown = function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); retourner(); } };

        var act = el('div', 'cartes-actions', zone);
        if (pos > 0) {
            var prec = el('button', 'secondaire', act); prec.type = 'button'; prec.textContent = '← Précédente';
            prec.onclick = function () { pos--; retournee = false; dessiner(); };
        }
        if (!retournee) {
            var ret = el('button', '', act); ret.type = 'button'; ret.textContent = 'Retourner la carte ↻';
            ret.onclick = retourner;
            if (pos < paquet.length - 1) {
                var suiv = el('button', 'secondaire', act); suiv.type = 'button'; suiv.textContent = 'Suivante →';
                suiv.onclick = function () { pos++; retournee = false; dessiner(); };
            }
        } else {
            var ko = el('button', 'carte-ko', act); ko.type = 'button'; ko.textContent = '↺ À revoir';
            var ok = el('button', 'carte-ok', act); ok.type = 'button'; ok.textContent = '✓ Je savais';
            var noter = function (v) {
                etat[c.id] = v; ecrire();
                // une carte à revoir revient un peu plus loin dans le paquet
                if (v === 'revoir' && paquet.indexOf(c, pos + 1) < 0) paquet.splice(Math.min(pos + 3, paquet.length), 0, c);
                pos++; retournee = false; dessiner();
                var n = zone.querySelector('.carte') || zone.querySelector('.cartes-vide button'); if (n) n.focus();
            };
            ko.onclick = function () { noter('revoir'); };
            ok.onclick = function () { noter('sait'); };
        }
        if (etat[c.id]) el('span', 'aide cartes-statut', act).textContent = etat[c.id] === 'sait' ? 'Déjà sue la dernière fois ✓' : 'À revoir la dernière fois';
    }

    return {
        cartes: CARTES,
        // « comptes » : seuls ces comptes voient l'onglet Cartes (en préparation) ; null = tous les élèves des niveaux concernés
        comptes: ['PROF-2NDE'],
        visible: function (s) { var l = this.comptes; return !!s && (!l || l.indexOf(String(s.code || '').toUpperCase()) >= 0); },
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
            menu();
        }
    };
})();
