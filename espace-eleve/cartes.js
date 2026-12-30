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
     icone    : (facultatif) emoji devant « Pour comprendre » (☕ par défaut)
     formule  : (facultatif) formule affichée en grand en haut du dos (cartes « Formules »)
     cours    : (facultatif) renvois au cours, ex. ['s4-def3', 's4-ex9:1'] : boutons « Voir dans le cours »
                au dos, qui ouvrent l'extrait en fenêtre (extraits dans cours-extraits.js)
     triangle : (facultatif) bouton « Triangle magique » au dos : 'evol:v1' (v₂ en haut, v₁ × CM en bas)
                ou 'prop:N' (n en haut, p × N en bas) ; après « : », la lettre cachée au départ (celle qu'on cherche)
   Maths entre $…$ (KaTeX), gras entre **…**, code en ligne entre `…`,
   script en bloc entre ```…``` (ex. 'Que vaut `a` ?\n```\na = 3\na = a + 2\n```' ; décalage = 4 espaces).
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

        /* ---------- Équations et inéquations : cartes ajoutées pour le DS 3 (Séquence 3, objectifs 7, 9, 10) ---------- */
        {
            id: 'eq-pas-de-solution', niveau: 'seconde', theme: 'Équations et inéquations',
            titre: 'Résoudre une équation… et les $x$ disparaissent',
            exemples: ['Résoudre l\'équation ${(2x+1)^2=(2x+3)(2x-1).}$ Que peut-on conclure ?', 'Résoudre l\'équation ${2x+3=2x+5.}$'],
            verso: [
                'On développe et on regroupe comme d\'habitude. Si les $x$ s\'en vont des deux membres, il reste une égalité **sans** $x$.',
                '**Équation 1** : ${(2x+1)^2=(2x+3)(2x-1)}$',
                '• Membre de gauche (identité remarquable) : ${(2x+1)^2=4x^2+4x+1}$.',
                '• Membre de droite (double distributivité) : ${(2x+3)(2x-1)=4x^2-2x+6x-3=4x^2+4x-3}$.',
                '• L\'équation devient ${4x^2+4x+1=4x^2+4x-3}$. On soustrait ${4x^2+4x}$ aux deux membres : ${1=-3}$.',
                '• ${1=-3}$ est **fausse**, quelle que soit la valeur de $x$ : l\'équation n\'a **pas de solution**, ${S=\\varnothing}$.',
                '**Équation 2** : ${2x+3=2x+5}$',
                '• On soustrait ${2x}$ aux deux membres : ${3=5}$, ce qui est **faux** : ${S=\\varnothing}$.',
                'Si l\'égalité qui reste est **toujours vraie** (par exemple ${0=0}$), **tout réel** est solution.'
            ],
            memo: 'Si les ${x^2}$ s\'en vont mais pas les $x$, on finit comme une équation du premier degré.'
        },
        {
            id: 'mettre-en-equation', niveau: 'seconde', theme: 'Équations et inéquations',
            titre: 'Mettre un problème en équation (ou en inéquation)',
            exemples: ['À partir de combien de séances la formule B est-elle strictement plus avantageuse ? Justifier à l\'aide d\'une inéquation.', 'Écrire une équation traduisant cette phrase.'],
            verso: [
                '• **Choisir l\'inconnue** : « soit $n$ le nombre de séances ».',
                '• **Traduire** l\'énoncé : formule A ${8n}$, formule B ${32+5n}$ ; B strictement plus avantageuse : ${32+5n<8n}$.',
                '• **Résoudre** : ${32<3n \\iff n>\\dfrac{32}{3}\\approx10{,}67}$.',
                '• **Conclure** par une phrase : $n$ est un entier, donc **à partir de ${11}$ séances**.',
                'Traduire une phrase : le premier mot (le nom noyau) est le calcul fait **en dernier**. « Le **double** de la somme de $x$ et de ${3}$ » : ${2(x+3)}$.'
            ],
            memo: '« Strictement plus avantageuse » : inégalité stricte $<$. Une inconnue entière se conclut avec le premier entier qui convient.'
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
        },

        /* ---------- Proportions (Séquence 4 - Information chiffrée) ----------
           Notations du cours : N effectif de la population (le tout), n de la sous-population (la partie), p = n/N. */
        {
            id: 'prop-calculer', niveau: 'seconde', theme: 'Proportions', triangle: 'prop:p',
            titre: 'Calculer une proportion',
            exemples: ['Dans une classe de ${30}$ élèves, ${12}$ sont externes. Quelle est la proportion d\'externes ?', 'Quel pourcentage des élèves de la classe sont externes ?'],
            verso: [
                '**On repère** :',
                '${\\begin{array}{|l|l|l|}\\hline \\text{Partie (sous-population)} & \\text{les externes} & n=12\\\\\\hline \\text{Tout (population)} & \\text{les élèves de la classe} & N=30\\\\\\hline \\text{Proportion} & \\text{?} & p=\\;?\\\\\\hline\\end{array}}$',
                '**Formule** : on connaît la **partie** $n$ et le **tout** $N$, on cherche la **proportion** : ${p=\\dfrac{n}{N}=\\dfrac{\\text{partie}}{\\text{tout}}}$.',
                'Exemple : ${p=\\dfrac{12}{30}=0{,}4=40\\,\\%}$ : ${40\\,\\%}$ des élèves sont externes.'
            ],
            memo: 'Toujours ${0\\leqslant p\\leqslant 1}$ : une partie est plus petite que le tout. Si je trouve plus de ${100\\,\\%}$, j\'ai inversé partie et tout !'
        },
        {
            id: 'prop-formes', niveau: 'seconde', theme: 'Proportions',
            titre: 'Écrire une proportion sous forme de fraction, de décimal, de pourcentage',
            exemples: ['Écrire ${\\dfrac{3}{8}}$ sous forme de pourcentage.', 'Écrire ${7\\,\\%}$ sous forme décimale puis sous forme de fraction.'],
            verso: [
                'Un pourcentage, c\'est une fraction de dénominateur ${100}$ : ${t\\,\\%=\\dfrac{t}{100}}$.',
                '• Fraction → décimal : on divise. ${\\dfrac{3}{8}=3\\div8=0{,}375}$.',
                '• Décimal → pourcentage : on multiplie par ${100}$. ${0{,}375=37{,}5\\,\\%}$.',
                '• De tête, avec une fraction connue : ${\\dfrac{3}{8}}$, c\'est la **moitié** de ${\\dfrac{3}{4}}$, donc la moitié de ${75\\,\\%}$, soit ${37{,}5\\,\\%}$.',
                '• Pourcentage → décimal → fraction : ${7\\,\\%=\\dfrac{7}{100}=0{,}07}$.'
            ],
            memo: 'À connaître par cœur : ${\\dfrac{1}{2}=50\\,\\%}$, ${\\dfrac{1}{4}=25\\,\\%}$, ${\\dfrac{3}{4}=75\\,\\%}$, ${\\dfrac{1}{5}=20\\,\\%}$, ${\\dfrac{1}{10}=10\\,\\%}$.'
        },
        {
            id: 'prop-partie', niveau: 'seconde', theme: 'Proportions', triangle: 'prop:n',
            titre: 'Calculer une partie (prendre un pourcentage d\'une quantité)',
            exemples: ['Un lycée compte ${1\\,200}$ élèves dont ${35\\,\\%}$ sont demi-pensionnaires. Combien y a-t-il de demi-pensionnaires ?', 'Calculer ${15\\,\\%}$ de ${80}$ €.'],
            verso: [
                '**On repère** :',
                '${\\begin{array}{|l|l|l|}\\hline \\text{Partie (sous-population)} & \\text{les demi-pensionnaires} & n=\\;?\\\\\\hline \\text{Tout (population)} & \\text{les élèves du lycée} & N=1\\,200\\\\\\hline \\text{Proportion} & 35\\,\\% & p=0{,}35\\\\\\hline\\end{array}}$',
                '**Formule** : on connaît le **tout** $N$ et la **proportion** $p$, on cherche la **partie** : on **multiplie**, ${n=p\\times N}$.',
                '@figure',
                '• ${n=0{,}35\\times1\\,200=420}$ : il y a ${420}$ demi-pensionnaires.',
                '• ${15\\,\\%}$ de ${80}$ € : ${0{,}15\\times80=12}$ €.'
            ],
            figure: 'triangleProportion',
            memo: 'Prendre ${t\\,\\%}$ d\'une quantité, c\'est la multiplier par ${\\dfrac{t}{100}}$. « de » se traduit par « × ».'
        },
        {
            id: 'prop-tout', niveau: 'seconde', theme: 'Proportions', triangle: 'prop:N',
            titre: 'Retrouver le tout connaissant une partie',
            exemples: ['Une remise de ${30\\,\\%}$ fait économiser ${36}$ €. Quel était le prix de la veste ?', '${42}$ élèves, soit ${12\\,\\%}$ des élèves du lycée, font du théâtre. Combien le lycée compte-t-il d\'élèves ?'],
            verso: [
                '**On repère** (la veste) :',
                '${\\begin{array}{|l|l|l|}\\hline \\text{Partie (sous-population)} & \\text{l\'économie} & n=36\\text{ €}\\\\\\hline \\text{Tout (population)} & \\text{le prix de la veste} & N=\\;?\\\\\\hline \\text{Proportion} & 30\\,\\% & p=0{,}30\\\\\\hline\\end{array}}$',
                '**Formule** : on connaît la **partie** $n$ et la **proportion** $p$, on cherche le **tout** : on **divise**, ${N=\\dfrac{n}{p}}$.',
                '@figure',
                '• ${N=\\dfrac{36}{0{,}30}=120}$ : la veste coûtait ${120}$ €.',
                '**On repère** (le théâtre) :',
                '${\\begin{array}{|l|l|l|}\\hline \\text{Partie (sous-population)} & \\text{les élèves qui font du théâtre} & n=42\\\\\\hline \\text{Tout (population)} & \\text{les élèves du lycée} & N=\\;?\\\\\\hline \\text{Proportion} & 12\\,\\% & p=0{,}12\\\\\\hline\\end{array}}$',
                '• ${N=\\dfrac{42}{0{,}12}=350}$ : le lycée compte ${350}$ élèves.'
            ],
            figure: 'triangleProportion',
            memo: 'Je vérifie : la partie doit être plus petite que le tout, ${36<120}$ ✓ ; et ${0{,}30\\times120=36}$ ✓.'
        },
        {
            id: 'prop-de-prop', niveau: 'seconde', theme: 'Proportions',
            titre: 'Calculer une proportion de proportion (pourcentage de pourcentage)',
            exemples: ['Dans une entreprise, ${52\\,\\%}$ des salariés sont des femmes et ${25\\,\\%}$ d\'entre elles sont cadres. Quelle est la proportion de femmes cadres parmi les salariés ?'],
            verso: [
                '**On repère** :',
                '${\\begin{array}{|l|l|l|}\\hline \\text{Tout (population)} & \\text{les salariés} & \\\\\\hline \\text{Partie (sous-population)} & \\text{les femmes} & p_1=0{,}52\\\\\\hline \\text{Partie de la partie} & \\text{les femmes cadres} & p_2=0{,}25\\\\\\hline \\text{Proportion cherchée} & \\text{parmi les salariés} & p=\\;?\\\\\\hline\\end{array}}$',
                '@figure',
                '**Formule** : une sous-population d\'une sous-population : on **multiplie** les proportions, ${p=p_1\\times p_2}$.',
                '${p=0{,}52\\times0{,}25=0{,}13}$ : ${13\\,\\%}$ des salariés sont des femmes cadres.'
            ],
            figure: 'propDeProp',
            memo: '« ${25\\,\\%}$ **d\'entre elles** » : ce pourcentage porte sur les femmes, pas sur tous les salariés. On multiplie, on n\'additionne pas.',
            icone: '💡',
            analogie: '${60\\,\\%}$ des élèves font du sport et ${40\\,\\%}$ des sportifs sont des garçons. Sur ${1\\,000}$ élèves : ${600}$ sportifs, puis ${0{,}40\\times600=240}$ garçons sportifs, soit ${0{,}60\\times0{,}40=0{,}24=24\\,\\%}$ du lycée.'
        },
        {
            id: 'prop-additionner', niveau: 'seconde', theme: 'Proportions',
            titre: 'Peut-on additionner ces pourcentages ?',
            exemples: ['${30\\,\\%}$ des élèves sont en Seconde et ${25\\,\\%}$ en Première. Quel pourcentage des élèves est en Seconde ou en Première ?', '${60\\,\\%}$ des élèves font du sport et ${40\\,\\%}$ des sportifs sont des garçons. Peut-on dire que ${100\\,\\%}$… ?'],
            verso: [
                'On n\'additionne des pourcentages que si :',
                '• ils portent sur la **même population** (le même tout) ;',
                '• les sous-populations n\'ont **aucun individu commun**.',
                'Seconde et Première : même population (le lycée), aucun élève dans les deux : ${30\\,\\%+25\\,\\%=55\\,\\%}$ ✓.',
                'Sport et garçons sportifs : l\'un porte sur le lycée, l\'autre sur les sportifs : on **ne peut pas** additionner ✗.'
            ],
            memo: 'Avant d\'additionner, je me demande : « pourcentage **de quoi** ? » Si ce n\'est pas le même tout, on n\'additionne pas.'
        },

        /* ---------- Évolutions (Séquence 4 - Information chiffrée) ----------
           Notations du cours : v_1 initiale, v_2 finale, CM en sans-serif, taux t ; CM = 1 ± t/100 et t = (CM − 1) × 100. */
        {
            id: 'evol-proportion-ou-evolution', niveau: 'seconde', theme: 'Évolutions', cours: ['s4-ex7'],
            titre: 'Proportion ou évolution ?',
            exemples: ['« ${40\\,\\%}$ des élèves de la classe sont externes. »', '« Le prix du ticket de bus a augmenté de ${3\\,\\%}$. »', 'Ce pourcentage décrit-il une proportion ou une évolution ?'],
            verso: [
                'On se demande : « pourcentage **de quoi** ? » et « entre **deux moments** ? »',
                '• **Proportion** : une **partie d\'un tout**, à un même moment : ${p=\\dfrac{n}{N}=\\dfrac{\\text{partie}}{\\text{tout}}}$. Ex. : ${40\\,\\%}$ des élèves sont externes.',
                '• **Évolution** : un **changement entre deux moments** : la quantité passe d\'une valeur **initiale** ${v_1}$ à une valeur **finale** ${v_2}$. Ex. : le ticket a augmenté de ${3\\,\\%}$.'
            ],
            memo: 'Mots qui annoncent une évolution : augmente, baisse, hausse, diminue, remise, soldes, « passe de … à … ».'
        },
        {
            id: 'evol-variation-absolue', niveau: 'seconde', theme: 'Évolutions', cours: ['s4-def3', 's4-prop3', 's4-ex6'],
            titre: 'Calculer une variation absolue',
            exemples: ['Le prix d\'un smartphone passe de ${560}$ € à ${590}$ €. Calculer la variation absolue.', 'La population d\'une ville passe de ${25\\,000}$ à ${23\\,500}$ habitants. De combien a-t-elle varié ?'],
            verso: [
                'La variation absolue, c\'est **de combien** la quantité a changé : on calcule **finale − initiale**.',
                '${v_2-v_1}$',
                '• ${590-560=30}$ € : le prix a augmenté de ${30}$ €.',
                '• ${23\\,500-25\\,000=-1\\,500}$ habitants : la population a baissé de ${1\\,500}$ habitants.',
                'Elle a **la même unité** que la quantité étudiée (€, habitants…). Positive : hausse ; négative : baisse.'
            ],
            memo: 'Toujours **finale − initiale**, dans cet ordre, et on garde l\'unité.'
        },
        {
            id: 'evol-taux', niveau: 'seconde', theme: 'Évolutions', cours: ['s4-def3', 's4-ex6'],
            titre: 'Calculer une variation relative (un taux d\'évolution)',
            exemples: ['Calculer le taux d\'évolution du prix du smartphone, passé de ${560}$ € à ${590}$ €.', 'Calculer la variation relative de la population.', 'Quel est le pourcentage d\'évolution ?'],
            verso: [
                '**Variation relative** et **taux d\'évolution**, c\'est **la même chose** : deux noms pour le même nombre (on dit aussi « pourcentage d\'évolution »).',
                'On **rapporte** la variation absolue à la valeur **initiale** :',
                '${t=\\dfrac{v_2-v_1}{v_1}=\\dfrac{\\text{finale}-\\text{initiale}}{\\text{initiale}}}$',
                '• ${\\dfrac{590-560}{560}=\\dfrac{30}{560}\\approx0{,}054}$, soit une **hausse** d\'environ ${5{,}4\\,\\%}$.',
                '• ${\\dfrac{23\\,500-25\\,000}{25\\,000}=\\dfrac{-1\\,500}{25\\,000}=-0{,}06}$, soit une **baisse** de ${6\\,\\%}$.',
                'Autre méthode : ${\\textsf{CM}=\\dfrac{v_2}{v_1}}$, puis ${t=(\\textsf{CM}-1)\\times100}$. Ex. : ${80}$ € → ${92}$ € : ${\\textsf{CM}=\\dfrac{92}{80}=1{,}15}$, ${t=(1{,}15-1)\\times100=15}$ : hausse de ${15\\,\\%}$.'
            ],
            memo: 'On divise toujours par la valeur **initiale** (celle du départ). Pas d\'unité ; souvent écrit en pourcentage. Positif : hausse ; négatif : baisse.',
            icone: '💡',
            analogie: 'Un jean passe de ${50}$ € à ${60}$ €, une voiture de ${15\\,000}$ € à ${15\\,010}$ € : même variation **absolue** (${+10}$ €), mais ${+20\\,\\%}$ pour le jean et à peine ${+0{,}07\\,\\%}$ pour la voiture. La variation **relative** dit si le changement est gros ou petit **par rapport au départ**.'
        },
        {
            id: 'evol-cm', niveau: 'seconde', theme: 'Évolutions', triangle: 'evol:CM', cours: ['s4-def4', 's4-prop4', 's4-ex8'],
            titre: 'Déterminer le coefficient multiplicateur associé à une évolution',
            exemples: ['Quel est le coefficient multiplicateur associé à une hausse de ${12\\,\\%}$ ?', 'Par quel nombre multiplie-t-on un prix qui baisse de ${30\\,\\%}$ ?'],
            verso: [
                'Le **coefficient multiplicateur** ${\\textsf{CM}}$ est le nombre par lequel on **multiplie** la valeur initiale pour obtenir la valeur finale : ${\\textsf{CM}=\\dfrac{v_2}{v_1}}$.',
                '@figure',
                '• Hausse de ${t\\,\\%}$ : ${\\textsf{CM}=1+\\dfrac{t}{100}}$. Ex. : ${+12\\,\\%}$ : ${\\textsf{CM}=1+\\dfrac{12}{100}=1{,}12}$.',
                '• Baisse de ${t\\,\\%}$ : ${\\textsf{CM}=1-\\dfrac{t}{100}}$. Ex. : ${-30\\,\\%}$ : ${\\textsf{CM}=1-\\dfrac{30}{100}=0{,}7}$.'
            ],
            figure: 'evolCM',
            memo: 'Hausse : on garde ${100\\,\\%}$ et on ajoute ${t\\,\\%}$. Baisse : il reste ${100\\,\\%-t\\,\\%}$. Attention : ${-30\\,\\%}$ donne ${0{,}7}$, pas ${0{,}3}$ !'
        },
        {
            id: 'evol-interpreter-cm', niveau: 'seconde', theme: 'Évolutions', cours: ['s4-prop4', 's4-ex8'],
            titre: 'Interpréter un coefficient multiplicateur',
            exemples: ['Un prix est multiplié par ${0{,}85}$. Quelle est l\'évolution en pourcentage ?', 'Multiplier par ${1{,}4}$ : est-ce une hausse ou une baisse ? De combien ?'],
            verso: [
                '• ${\\textsf{CM}>1}$ : la quantité **augmente** ; ${\\textsf{CM}<1}$ : elle **diminue** ; ${\\textsf{CM}=1}$ : rien ne change.',
                'On retrouve le taux avec ${t=(\\textsf{CM}-1)\\times100}$ :',
                '• ${t=(0{,}85-1)\\times100=-15}$ : **baisse** de ${15\\,\\%}$.',
                '• ${t=(1{,}4-1)\\times100=40}$ : **hausse** de ${40\\,\\%}$.',
                '• ${\\textsf{CM}=3}$ : ${t=(3-1)\\times100=200}$ : **hausse** de ${200\\,\\%}$ (et non de ${300\\,\\%}$).',
                'Avec la barre des pourcentages :',
                '@figure'
            ],
            figure: 'barresInterpreter',
            memo: 'On compare ${\\textsf{CM}}$ à ${1}$, pas à ${0}$ : ${0{,}85}$ est positif, mais c\'est une baisse !'
        },
        {
            id: 'evol-valeur-finale', niveau: 'seconde', theme: 'Évolutions', triangle: 'evol:v2', cours: ['s4-methode-3q', 's4-ex9:1'],
            titre: 'Appliquer une évolution (calculer la valeur finale)',
            exemples: ['Un article coûte ${400}$ €. Son prix baisse de ${6\\,\\%}$. Quel est le nouveau prix ?', 'Un loyer de ${600}$ € augmente de ${2\\,\\%}$. Calculer le nouveau loyer.'],
            verso: [
                'On cherche la valeur **finale** : on **multiplie** la valeur initiale par le coefficient multiplicateur.',
                '${v_2=v_1\\times\\textsf{CM}}$',
                '• ${\\textsf{CM}=1-\\dfrac{6}{100}=0{,}94}$, donc ${v_2=400\\times0{,}94=376}$ €.',
                '• ${\\textsf{CM}=1+\\dfrac{2}{100}=1{,}02}$, donc ${v_2=600\\times1{,}02=612}$ €.'
            ],
            memo: 'Un seul calcul ! Pas besoin de calculer la remise puis de la soustraire.'
        },
        {
            id: 'evol-valeur-initiale', niveau: 'seconde', theme: 'Évolutions', triangle: 'evol:v1', cours: ['s4-methode-3q', 's4-ex9:3'],
            titre: 'Retrouver la valeur initiale (avant l\'évolution)',
            exemples: ['Après une hausse de ${8\\,\\%}$, un livre coûte ${54}$ €. Quel était son prix avant la hausse ?', 'Soldé à ${-30\\,\\%}$, un manteau coûte ${84}$ €. Quel était son prix avant les soldes ?'],
            verso: [
                'On connaît la valeur **finale**, on cherche la valeur **initiale** : on **divise** par le coefficient multiplicateur.',
                '${v_1\\times\\textsf{CM}=v_2}$, donc ${v_1=\\dfrac{v_2}{\\textsf{CM}}}$',
                '@figure',
                '• ${\\textsf{CM}=1{,}08}$, donc ${v_1=\\dfrac{54}{1{,}08}=50}$ €. Vérification : ${50\\times1{,}08=54}$ ✓',
                '• ${\\textsf{CM}=0{,}7}$, donc ${v_1=\\dfrac{84}{0{,}7}=120}$ €.'
            ],
            figure: 'evolInitiale',
            memo: 'On ne fait **pas** ${54\\times0{,}92}$ : les ${8\\,\\%}$ portaient sur l\'ancien prix, pas sur ${54}$ €.'
        },
        {
            id: 'evol-successives', niveau: 'seconde', theme: 'Évolutions', cours: ['s4-prop5', 's4-ex10'],
            titre: 'Calculer l\'évolution globale (évolutions successives)',
            exemples: ['Un prix augmente de ${20\\,\\%}$ puis baisse de ${10\\,\\%}$. Quelle est l\'évolution globale ?', 'Une action baisse de ${5\\,\\%}$ trois jours de suite. Quel est le taux d\'évolution global ?'],
            verso: [
                'On **multiplie** les coefficients multiplicateurs successifs :',
                '${\\textsf{CM}_g=\\textsf{CM}_1\\times\\textsf{CM}_2}$, puis ${t=(\\textsf{CM}_g-1)\\times100}$.',
                '@figure',
                '• ${\\textsf{CM}_g=1{,}2\\times0{,}9=1{,}08}$, ${t=(1{,}08-1)\\times100=8}$ : **hausse globale de ${8\\,\\%}$** (et non de ${10\\,\\%}$).',
                '• ${\\textsf{CM}_g=0{,}95\\times0{,}95\\times0{,}95=0{,}95^3\\approx0{,}857}$ : **baisse globale** d\'environ ${14{,}3\\,\\%}$.'
            ],
            figure: 'evolSuccessives',
            memo: 'Les taux **ne s\'additionnent pas** : ce sont les coefficients multiplicateurs qui se **multiplient**.',
            icone: '🏷️',
            analogie: 'Une veste à ${100}$ € est soldée à ${-20\\,\\%}$, puis ${-10\\,\\%}$ en caisse : ${100\\times0{,}8=80}$ €, puis ${80\\times0{,}9=72}$ €. On paie ${28\\,\\%}$ de moins, pas ${30\\,\\%}$ : les ${10\\,\\%}$ portent sur ${80}$ €, pas sur ${100}$ €.'
        },
        {
            id: 'evol-reciproque', niveau: 'seconde', theme: 'Évolutions', cours: ['s4-def5', 's4-prop6', 's4-ex11'],
            titre: 'Calculer le taux réciproque (revenir à la valeur initiale)',
            exemples: ['Un prix a augmenté de ${25\\,\\%}$. Quelle baisse le ramènerait à sa valeur initiale ?', 'Quel est le taux d\'évolution réciproque d\'une baisse de ${20\\,\\%}$ ?'],
            verso: [
                'On cherche l\'évolution qui **annule** la première : elle part de la valeur finale ${v_2}$ et revient à la valeur initiale ${v_1}$.',
                '${\\textsf{CM}_{\\text{rec}}=\\dfrac{1}{\\textsf{CM}}}$',
                '@figure',
                '• Hausse de ${25\\,\\%}$ : ${\\textsf{CM}=1{,}25}$, ${\\textsf{CM}_{\\text{rec}}=\\dfrac{1}{1{,}25}=0{,}8}$, ${t=(0{,}8-1)\\times100=-20}$ : **baisse de ${20\\,\\%}$**.',
                '• Baisse de ${20\\,\\%}$ : ${\\textsf{CM}=0{,}8}$, ${\\textsf{CM}_{\\text{rec}}=\\dfrac{1}{0{,}8}=1{,}25}$ : **hausse de ${25\\,\\%}$**.'
            ],
            figure: 'evolReciproque',
            memo: 'Le taux réciproque de ${+25\\,\\%}$ n\'est **pas** ${-25\\,\\%}$ ! Aller-retour : ${\\textsf{CM}\\times\\textsf{CM}_{\\text{rec}}=1}$.',
            icone: '💡',
            analogie: '${80}$ € → ${100}$ € : ${+20}$ € sur ${80}$ €, c\'est ${+25\\,\\%}$. Retour ${100}$ € → ${80}$ € : ${-20}$ € sur ${100}$ €, c\'est ${-20\\,\\%}$. Même variation absolue, mais on ne la rapporte pas à la même valeur de départ.'
        },

        /* ---------- Formules · Évolutions (EF 6) : recto = la formule demandée, verso = formule + à quoi elle sert ---------- */
        {
            id: 'formule-variation-absolue', niveau: 'seconde', theme: 'Formules · Évolutions', cours: ['s4-def3', 's4-ex6'],
            titre: 'Variation absolue entre ${v_1}$ et ${v_2}$',
            formule: '${v_2-v_1}$',
            verso: ['**De combien** la quantité a changé : finale − initiale.', 'Même unité que la quantité (€, habitants…). Positive : hausse ; négative : baisse.']
        },
        {
            id: 'formule-taux', niveau: 'seconde', theme: 'Formules · Évolutions', cours: ['s4-def3', 's4-ex6'],
            titre: 'Taux d\'évolution entre ${v_1}$ et ${v_2}$',
            formule: '${t=\\dfrac{v_2-v_1}{v_1}}$',
            verso: ['Pour mesurer l\'évolution **par rapport au départ** : on divise toujours par la valeur **initiale** ${v_1}$. On écrit ensuite le résultat en pourcentage (ex. : ${0{,}2=20\\,\\%}$).', 'Positif : hausse ; négatif : baisse. On l\'appelle aussi variation relative.']
        },
        {
            id: 'formule-cm-hausse', niveau: 'seconde', theme: 'Formules · Évolutions', cours: ['s4-prop4', 's4-ex8'],
            titre: 'Coefficient multiplicateur d\'une hausse de ${t\\,\\%}$',
            formule: '${\\textsf{CM}=1+\\dfrac{t}{100}}$',
            verso: ['Pour transformer une hausse en pourcentage en un nombre par lequel **multiplier**.', 'Ex. : ${+12\\,\\%}$ donne ${\\textsf{CM}=1{,}12}$.', '@figure'],
            figure: 'barreHausse12'
        },
        {
            id: 'formule-cm-baisse', niveau: 'seconde', theme: 'Formules · Évolutions', cours: ['s4-prop4', 's4-ex8'],
            titre: 'Coefficient multiplicateur d\'une baisse de ${t\\,\\%}$',
            formule: '${\\textsf{CM}=1-\\dfrac{t}{100}}$',
            verso: ['Pour transformer une baisse en pourcentage en un nombre par lequel **multiplier**.', 'Ex. : ${-30\\,\\%}$ donne ${\\textsf{CM}=0{,}7}$ (et pas ${0{,}3}$).', '@figure'],
            figure: 'barreBaisse30'
        },
        {
            id: 'formule-cm-valeurs', niveau: 'seconde', theme: 'Formules · Évolutions', triangle: 'evol:CM', cours: ['s4-def4', 's4-ex9:2'],
            titre: 'Coefficient multiplicateur entre ${v_1}$ et ${v_2}$',
            formule: '${\\textsf{CM}=\\dfrac{v_2}{v_1}}$',
            verso: ['Quand on connaît les deux valeurs : par combien a-t-on **multiplié** ${v_1}$ pour obtenir ${v_2}$ ?', '${\\textsf{CM}>1}$ : hausse ; ${\\textsf{CM}<1}$ : baisse.']
        },
        {
            id: 'formule-taux-depuis-cm', niveau: 'seconde', theme: 'Formules · Évolutions', cours: ['s4-prop4', 's4-ex9:2'],
            titre: 'Taux d\'évolution à partir du coefficient multiplicateur',
            formule: '${t=(\\textsf{CM}-1)\\times100}$',
            verso: ['Pour retrouver le pourcentage d\'évolution quand on connaît ${\\textsf{CM}}$.', 'Ex. : ${\\textsf{CM}=0{,}85}$ donne ${t=-15}$ : baisse de ${15\\,\\%}$.', '@figure'],
            figure: 'barreCM085'
        },
        {
            id: 'formule-valeur-finale', niveau: 'seconde', theme: 'Formules · Évolutions', triangle: 'evol:v2', cours: ['s4-methode-3q', 's4-ex9:1'],
            titre: 'Valeur finale ${v_2}$',
            formule: '${v_2=v_1\\times\\textsf{CM}}$',
            verso: ['Pour appliquer une évolution : on part de ${v_1}$ et on **multiplie** par le coefficient multiplicateur.']
        },
        {
            id: 'formule-valeur-initiale', niveau: 'seconde', theme: 'Formules · Évolutions', triangle: 'evol:v1', cours: ['s4-methode-3q', 's4-ex9:3'],
            titre: 'Valeur initiale ${v_1}$',
            formule: '${v_1=\\dfrac{v_2}{\\textsf{CM}}}$',
            verso: ['Pour retrouver la valeur **avant** l\'évolution : on **divise** la valeur finale par le coefficient multiplicateur.']
        },
        {
            id: 'formule-successives', niveau: 'seconde', theme: 'Formules · Évolutions', cours: ['s4-prop5', 's4-ex10'],
            titre: 'Coefficient multiplicateur global (deux évolutions successives)',
            formule: '${\\textsf{CM}_g=\\textsf{CM}_1\\times\\textsf{CM}_2}$',
            verso: ['Pour enchaîner deux évolutions : on **multiplie** les coefficients multiplicateurs.', 'Les taux ne s\'additionnent pas.']
        },
        {
            id: 'formule-reciproque', niveau: 'seconde', theme: 'Formules · Évolutions', cours: ['s4-prop6', 's4-ex11'],
            titre: 'Coefficient multiplicateur réciproque',
            formule: '${\\textsf{CM}_{\\text{rec}}=\\dfrac{1}{\\textsf{CM}}}$',
            verso: ['Pour trouver l\'évolution qui **ramène** à la valeur initiale (qui annule la première).', 'Ex. : une hausse de ${25\\,\\%}$ est annulée par une baisse de ${20\\,\\%}$.']
        },

        /* ---------- Ensembles de nombres (Séquence 5) ---------- */
        {
            id: 'ens-plus-petit', niveau: 'seconde', theme: 'Ensembles de nombres',
            titre: 'Donner le plus petit ensemble auquel appartient un nombre',
            exemples: ['Donner le plus petit ensemble de nombres auquel appartient ${-\\dfrac{20}{5}}$.', 'Placer ${\\dfrac{3}{8}}$, ${\\dfrac{5}{6}}$ et ${\\sqrt{5}}$ dans le plus petit ensemble qui les contient.'],
            verso: [
                'Les ensembles sont emboîtés : ${\\mathbb{N}\\subset\\mathbb{Z}\\subset\\mathbb{D}\\subset\\mathbb{Q}\\subset\\mathbb{R}}$. On cherche le **premier** qui contient le nombre.',
                '**On simplifie d\'abord** : ${-\\dfrac{20}{5}=-4}$, entier négatif : ${\\mathbb{Z}}$. ${\\sqrt{4}=2}$ : ${\\mathbb{N}}$.',
                '• ${\\dfrac{3}{8}=0{,}375}$ : nombre fini de chiffres après la virgule : ${\\mathbb{D}}$ ;',
                '• ${\\dfrac{5}{6}=0{,}8333\\ldots}$ : une fraction, mais pas décimal : ${\\mathbb{Q}}$ ;',
                '• ${\\sqrt{5}}$, ${\\pi}$ : irrationnels : ${\\mathbb{R}}$.'
            ],
            memo: '$\\mathbb{N}$ naturels, $\\mathbb{Z}$ relatifs, $\\mathbb{D}$ décimaux, $\\mathbb{Q}$ quotients (fractions), $\\mathbb{R}$ réels.'
        },
        {
            id: 'ens-appartient', niveau: 'seconde', theme: 'Ensembles de nombres',
            titre: 'Compléter avec $\\in$ ou $\\notin$',
            exemples: ['Compléter : ${-5\\ \\ldots\\ \\mathbb{N}}$ ; ${\\dfrac{1}{6}\\ \\ldots\\ \\mathbb{D}}$ ; ${\\sqrt{3}\\ \\ldots\\ \\mathbb{Q}}$.', 'Compléter le tableau avec $\\in$ ou $\\notin$.'],
            verso: [
                '$\\in$ se lit « appartient à », $\\notin$ « n\'appartient pas à ».',
                'Un nombre qui appartient à un ensemble appartient aussi à **tous les ensembles plus grands** : ${-5\\notin\\mathbb{N}}$, mais ${-5\\in\\mathbb{Z}}$, ${\\mathbb{D}}$, ${\\mathbb{Q}}$ et ${\\mathbb{R}}$.',
                '• ${\\dfrac{1}{6}=0{,}1666\\ldots}$ : ${\\dfrac{1}{6}\\notin\\mathbb{D}}$, mais ${\\dfrac{1}{6}\\in\\mathbb{Q}}$ ;',
                '• ${\\sqrt{3}}$ est irrationnel : ${\\sqrt{3}\\notin\\mathbb{Q}}$, ${\\sqrt{3}\\in\\mathbb{R}}$.'
            ],
            memo: 'Je cherche le plus petit ensemble, puis je coche « $\\in$ » pour lui et tous ceux qui sont à sa droite dans ${\\mathbb{N}\\subset\\mathbb{Z}\\subset\\mathbb{D}\\subset\\mathbb{Q}\\subset\\mathbb{R}}$.'
        },
        {
            id: 'ens-contre-exemple', niveau: 'seconde', theme: 'Ensembles de nombres',
            titre: 'Donner un contre-exemple',
            exemples: ['« Le produit de deux nombres irrationnels est toujours irrationnel. » Cette affirmation est fausse : donner un contre-exemple.', '« Le quotient de deux entiers non nuls est toujours décimal. » Montrer que c\'est faux.'],
            verso: [
                'Une affirmation « **toujours** vraie » est fausse dès qu\'**un seul** exemple ne marche pas : c\'est un **contre-exemple**.',
                'On donne des nombres précis, et on montre que le résultat ne vérifie pas l\'affirmation.',
                '• ${\\sqrt{2}}$ est irrationnel, mais ${\\sqrt{2}\\times\\sqrt{2}=2}$ est un entier.',
                '• ${1}$ et ${3}$ sont des entiers non nuls, mais ${\\dfrac{1}{3}=0{,}333\\ldots}$ n\'est pas décimal.'
            ],
            memo: 'Un exemple qui marche ne prouve rien ; un seul exemple qui ne marche pas suffit à prouver que c\'est faux.'
        },
        {
            id: 'int-ecrire', niveau: 'seconde', theme: 'Ensembles de nombres',
            titre: 'Écrire une inégalité sous forme d\'intervalle',
            exemples: ['Compléter : ${1\\leqslant x<5}$, donc ${x\\in\\ \\ldots}$', 'Donner l\'ensemble des solutions de l\'inéquation sous la forme d\'un intervalle.'],
            verso: [
                '• ${1\\leqslant x<5}$ : ${x\\in[1~;~5[}$ ;',
                '• ${x>2}$ : ${x\\in\\,]2~;~+\\infty[}$ ;',
                '• ${x\\leqslant3}$ : ${x\\in\\,]{-\\infty}~;~3]}$.',
                'Crochet tourné **vers** l\'intervalle : la borne est **comprise** ($\\leqslant$, $\\geqslant$). Tourné vers l\'extérieur : la borne est **exclue** ($<$, $>$).'
            ],
            memo: 'Du côté de ${+\\infty}$ ou ${-\\infty}$, le crochet est **toujours ouvert** : on n\'écrit jamais ${[3~;~+\\infty]}$.',
            icone: '📎',
            analogie: 'Le crochet est comme une agrafe : s\'il « attrape » la borne (tourné vers l\'intervalle), elle est dedans.'
        },
        {
            id: 'int-representer', niveau: 'seconde', theme: 'Ensembles de nombres',
            titre: 'Représenter un intervalle sur une droite graduée',
            exemples: ['Représenter l\'intervalle ${[0~;~4[}$ sur la droite graduée.', 'Lire l\'intervalle représenté, puis l\'inégalité correspondante.'],
            verso: [
                'On **colorie** la partie de la droite entre les deux bornes, et on place un crochet à chaque borne, **tourné comme dans l\'écriture** de l\'intervalle.',
                '${[0~;~4[}$ : crochet tourné vers l\'intérieur en ${0}$ (compris), vers l\'extérieur en ${4}$ (exclu) ; c\'est ${0\\leqslant x<4}$.',
                'Pour ${]2~;~+\\infty[}$, on colorie à partir de ${2}$ jusqu\'au bout de la flèche.'
            ],
            memo: 'Même crochet sur la droite et dans l\'écriture de l\'intervalle.'
        },
        {
            id: 'int-inter-union', niveau: 'seconde', theme: 'Ensembles de nombres',
            titre: 'Déterminer ${I\\cap J}$ et ${I\\cup J}$',
            exemples: ['On considère ${I=[-1~;~6]}$ et ${J=\\,]2~;~9[}$. Déterminer ${I\\cap J}$ et ${I\\cup J}$.'],
            verso: [
                'On représente $I$ et $J$ sur **la même droite**, avec **deux couleurs**.',
                '• ${I\\cap J}$ (« inter ») : les nombres dans $I$ **et** dans $J$, là où il y a **les deux couleurs** : ${]2~;~6]}$ ;',
                '• ${I\\cup J}$ (« union ») : les nombres dans $I$ **ou** dans $J$, là où il y a **au moins une couleur** : ${[-1~;~9[}$.',
                'Pas de partie commune : ${I\\cap J=\\emptyset}$.'
            ],
            memo: 'Pour chaque borne de la réponse, je reprends le crochet de l\'intervalle d\'où elle vient.'
        },

        /* ---------- Interrogation 7 : intervalles, encadrement, fonctions (Séquences 5 et 6) ----------
           Le paquet reprend aussi les cartes int-inter-union et calculer-image (data-themes du bouton, index.html). */
        {
            id: 'inter-union-symboles', niveau: 'seconde', theme: 'Intersection et réunion',
            titre: 'Lire les symboles $\\cap$ et $\\cup$',
            exemples: ['Un nombre appartient à ${I\\cap J}$ : que sait-on de lui ?', 'Et s\'il appartient à ${I\\cup J}$ ?'],
            verso: [
                '• ${I\\cap J}$ se lit « $I$ **inter** $J$ » : le nombre est dans $I$ **et** dans $J$, les deux à la fois ;',
                '• ${I\\cup J}$ se lit « $I$ **union** $J$ » : le nombre est dans $I$ **ou** dans $J$, ou dans les deux.',
                '@figure',
                'Ici, ${6}$ est dans $J$ mais pas dans $I$ : ${6\\in I\\cup J}$, mais ${6\\notin I\\cap J}$.'
            ],
            figure: 'droitesInterUnion',
            memo: '$\\cup$ a la forme d\'un **U**, comme **U**nion.'
        },
        {
            id: 'inter-vide', niveau: 'seconde', theme: 'Intersection et réunion',
            titre: 'Que répondre si $I$ et $J$ n\'ont aucun nombre en commun ?',
            exemples: ['On considère ${I=[-4~;~-1[}$ et ${J=[1~;~3]}$. Déterminer ${I\\cap J}$ et ${I\\cup J}$.'],
            verso: [
                '@figure',
                '• Aucune partie n\'a les deux couleurs : ${I\\cap J=\\emptyset}$ (l\'**ensemble vide**) ;',
                '• il y a un trou entre les deux : la réunion ne s\'écrit pas en un seul intervalle, on garde le symbole : ${I\\cup J=[-4~;~-1[\\,\\cup\\,[1~;~3]}$.'
            ],
            figure: 'droitesVide',
            memo: 'On n\'écrit pas ${I\\cap J=0}$ : $0$ est un nombre, $\\emptyset$ est l\'ensemble qui ne contient rien.'
        },
        {
            id: 'union-reels', niveau: 'seconde', theme: 'Intersection et réunion',
            titre: 'Que répondre si toute la droite est coloriée ?',
            exemples: ['On considère ${I=\\,]{-\\infty}~;~2]}$ et ${J=\\,]0~;~+\\infty[}$. Déterminer ${I\\cup J}$ et ${I\\cap J}$.'],
            verso: [
                '@figure',
                '• Chaque nombre a au moins une couleur : ${I\\cup J=\\mathbb{R}}$ ;',
                '• entre $0$ et $2$, il y a les deux couleurs : ${I\\cap J=\\,]0~;~2]}$.'
            ],
            figure: 'droitesReels',
            memo: '$\\mathbb{R}$, c\'est toute la droite : ${\\mathbb{R}=\\,]{-\\infty}~;~+\\infty[}$.'
        },
        {
            id: 'precision-vocabulaire', niveau: 'seconde', theme: 'Encadrer et arrondir',
            titre: 'À l\'unité, au dixième, au centième : combien de chiffres après la virgule ?',
            exemples: ['Donner l\'arrondi de $\\pi$ à l\'unité, au dixième, au centième, au millième.', 'Que veut dire « à ${10^{-1}}$ près » ?'],
            verso: [
                '• **à l\'unité** (à l\'entier) : aucun chiffre après la virgule : ${\\pi\\approx3}$ ;',
                '• **au dixième** (à ${10^{-1}}$ près) : un chiffre : ${\\pi\\approx3{,}1}$ ;',
                '• **au centième** (à ${10^{-2}}$ près) : deux chiffres : ${\\pi\\approx3{,}14}$ ;',
                '• **au millième** (à ${10^{-3}}$ près) : trois chiffres : ${\\pi\\approx3{,}142}$.'
            ],
            memo: '${10^{-1}=0{,}1}$, ${10^{-2}=0{,}01}$, ${10^{-3}=0{,}001}$ : l\'exposant donne le nombre de chiffres après la virgule.'
        },
        {
            id: 'encadrer-reel', niveau: 'seconde', theme: 'Encadrer et arrondir',
            titre: 'Encadrer un nombre au dixième, au centième',
            exemples: ['Pour $\\sqrt7$, la calculatrice affiche `2.645751311`. Encadrer $\\sqrt7$ au dixième, puis au centième.'],
            verso: [
                'Encadrer, c\'est placer le nombre **entre deux décimaux** : un plus petit à gauche, un plus grand à droite.',
                '• **Borne de gauche** : je coupe l\'écriture au bon endroit : ${2{,}6}$ ;',
                '• **borne de droite** : j\'ajoute ${0{,}1}$ (au dixième) : ${2{,}7}$.',
                'Au dixième : ${2{,}6<\\sqrt7<2{,}7}$. Au centième : ${2{,}64<\\sqrt7<2{,}65}$.'
            ],
            memo: 'L\'écart entre les deux bornes (l\'amplitude) est ${0{,}1}$ au dixième, ${0{,}01}$ au centième. Pour un nombre négatif, l\'écriture coupée est la borne de **droite**.'
        },
        {
            id: 'arrondir-reel', niveau: 'seconde', theme: 'Encadrer et arrondir',
            titre: 'Arrondir un nombre',
            exemples: ['Donner l\'arrondi de $\\sqrt2$ au centième (écran : `1.414213562`).', 'Donner l\'arrondi de ${\\dfrac{2}{3}}$ au centième (écran : `0.666666667`).'],
            verso: [
                'L\'arrondi est la borne **la plus proche** du nombre. On regarde le chiffre suivant :',
                '• **strictement inférieur à $5$** : la plus proche est la troncature (l\'écriture coupée) ;',
                '• **supérieur ou égal à $5$** : la plus proche est l\'autre borne.',
                '@figure'
            ],
            figure: 'arrondis',
            memo: 'On écrit ${\\sqrt2\\approx1{,}41}$, pas ${\\sqrt2=1{,}41}$ : c\'est une valeur approchée.'
        },
        {
            id: 'troncature-ou-arrondi', niveau: 'seconde', theme: 'Encadrer et arrondir',
            titre: 'Troncature ou arrondi : quelle différence ?',
            exemples: ['Pour $\\sqrt7$, la calculatrice affiche `2.645751311`. Donner la troncature et l\'arrondi de $\\sqrt7$ au dixième, puis au centième.'],
            verso: [
                '• **Troncature** : je coupe, sans regarder la suite ;',
                '• **Arrondi** : je cherche la borne la plus proche, donc je regarde le chiffre suivant.',
                'Au dixième : troncature ${2{,}6}$ ; le chiffre suivant est ${4<5}$ : arrondi ${2{,}6}$.',
                'Au centième : troncature ${2{,}64}$ ; le chiffre suivant est ${5\\geqslant5}$ : arrondi ${2{,}65}$.'
            ],
            memo: 'La troncature et l\'arrondi sont parfois égaux, mais pas toujours.'
        },
        {
            id: 'image-ou-antecedent', niveau: 'seconde', theme: 'Images et antécédents',
            titre: 'Dans ${f(a)=b}$, qui est l\'image, qui est l\'antécédent ?',
            exemples: ['Traduire ${g(-6)=139}$ par une phrase avec le mot « image », puis avec le mot « antécédent ».'],
            verso: [
                'Dans la parenthèse, c\'est l\'**antécédent** ; après le signe $=$, c\'est l\'**image**.',
                '• ${139}$ est **l\'image** de ${-6}$ par $g$ ; ${-6}$ **a pour image** ${139}$ ;',
                '• ${-6}$ est **un antécédent** de ${139}$ par $g$.'
            ],
            memo: '**L\'**image : il n\'y en a qu\'une. **Un** antécédent : il peut y en avoir plusieurs, ou aucun.'
        },
        {
            id: 'chercher-antecedents', niveau: 'seconde', theme: 'Images et antécédents',
            titre: 'Déterminer par le calcul les antécédents d\'un nombre',
            exemples: ['On considère ${g(x)=5x-3}$. Déterminer l\'antécédent de ${12}$ par $g$.', 'On considère ${h(x)=4x^2-5}$. Déterminer les antécédents de ${11}$ par $h$.'],
            verso: [
                'On connaît l\'image, on cherche $x$ : on **résout l\'équation** ${g(x)=12}$.',
                '• ${5x-3=12 \\iff 5x=15 \\iff x=3}$ : l\'antécédent de ${12}$ par $g$ est ${3}$ ;',
                '• ${4x^2-5=11 \\iff x^2=4 \\iff x=2}$ ou ${x=-2}$ : les antécédents de ${11}$ par $h$ sont ${-2}$ et ${2}$.'
            ],
            memo: 'Image : je **remplace** $x$ et je calcule. Antécédent : je **résous** une équation.'
        },
        {
            id: 'point-sur-courbe', niveau: 'seconde', theme: 'Images et antécédents',
            titre: 'Un point est-il sur la courbe de $f$ ?',
            exemples: ['On considère ${f(x)=x^2-3x+1}$. Le point ${A(2~;~-1)}$ est-il sur la courbe $\\mathscr{C}_f$ ? Et le point ${B(-1~;~4)}$ ?'],
            verso: [
                'On calcule l\'image de l\'**abscisse** du point, puis on compare avec son **ordonnée**.',
                '• ${f(2)=2^2-3\\times2+1=-1}$ : c\'est l\'ordonnée de $A$, donc ${A\\in\\mathscr{C}_f}$ ;',
                '• ${f(-1)=(-1)^2-3\\times(-1)+1=5}$ et ${5\\neq4}$, donc ${B\\notin\\mathscr{C}_f}$.'
            ],
            memo: '${M(x~;~y)\\in\\mathscr{C}_f}$ revient à dire ${y=f(x)}$.'
        },

        /* ---------- Python : la boucle for (TP 3) ---------- */
        {
            id: 'py-range', niveau: 'seconde', theme: 'Python · boucle for',
            titre: 'Quelles valeurs prend la variable d\'une boucle for ?',
            exemples: ['Quelles valeurs prend `i` dans `for i in range(3, 7):` ?', 'Combien de fois les lignes décalées sous `for k in range(6):` sont-elles exécutées ?'],
            verso: [
                '`range` commence à la première valeur (${0}$ par défaut) et s\'arrête **juste avant** la valeur de fin.',
                '• `range(5)` : ${0}$, ${1}$, ${2}$, ${3}$, ${4}$ : ${5}$ tours ;',
                '• `range(2, 6)` : ${2}$, ${3}$, ${4}$, ${5}$ ;',
                '• `range(3, 7)` : ${3}$, ${4}$, ${5}$, ${6}$.'
            ],
            memo: 'La valeur de fin n\'est **jamais** prise : `range(1, 10)` s\'arrête à ${9}$.'
        },
        {
            id: 'py-decalage', niveau: 'seconde', theme: 'Python · boucle for',
            titre: 'Combien de lignes ce script affiche-t-il ?',
            exemples: ['Combien de lignes ce script affiche-t-il ?\n```\nfor k in range(3):\n    print("Salut")\nprint("Bravo")\n```'],
            verso: [
                'Seules les lignes **décalées** sous le `for` sont répétées, à chaque tour.',
                'Une ligne qui n\'est plus décalée est exécutée **une seule fois**, **après** la boucle.',
                'Ici : `Salut` ${3}$ fois, puis `Bravo` ${1}$ fois : ${4}$ lignes.'
            ],
            memo: 'Deux-points à la fin de la ligne `for`, puis je regarde le décalage : décalé = répété.'
        },
        {
            id: 'py-affectation', niveau: 'seconde', theme: 'Python · boucle for',
            titre: 'Que vaut la variable après cette ligne ?',
            exemples: ['Après ces deux lignes, que vaut `a` ?\n```\na = 3\na = a + 2\n```'],
            verso: [
                'On calcule **d\'abord à droite** du signe `=`, avec l\'**ancienne** valeur : ${3+2=5}$.',
                'Puis on **range** le résultat dans la variable de gauche : l\'ancienne valeur est **remplacée**. `a` vaut ${5}$.',
                'Un **accumulateur** (comme `somme`) s\'initialise **avant** la boucle, puis `somme = somme + i` dans la boucle.'
            ],
            memo: '`=` donne une valeur à une variable ; `==` compare deux valeurs.'
        },
        {
            id: 'py-suivi', niveau: 'seconde', theme: 'Python · boucle for',
            titre: 'Qu\'affiche ce script ? (tableau de suivi)',
            exemples: ['Qu\'affiche ce script ?\n```\ns = 2\nfor i in range(3):\n    s = s * 3\nprint(s)\n```'],
            verso: [
                'On note la valeur des variables **à chaque tour** dans un tableau de suivi :',
                '${\\begin{array}{|l|c|c|c|c|}\\hline & \\text{avant} & \\text{tour 1} & \\text{tour 2} & \\text{tour 3}\\\\\\hline \\texttt{i} & \\text{—} & 0 & 1 & 2\\\\\\hline \\texttt{s} & 2 & 6 & 18 & 54\\\\\\hline\\end{array}}$',
                'Le `print` n\'est **pas décalé** : il est exécuté une fois, après la boucle. Le script affiche seulement ${54}$.',
                'S\'il était décalé, il afficherait ${6}$, puis ${18}$, puis ${54}$.'
            ],
            memo: 'Avant de répondre, je regarde si le `print` est dans la boucle (décalé) ou après.'
        }
    ];

    /* ---------- Thèmes ouverts aux élèves : les autres cartes sont grisées « À venir »
       (pas encore relues). La professeure (RELECTURE) peut toutes les ouvrir. ---------- */
    var THEMES_OUVERTS = ['Formules · Évolutions', 'Évolutions', 'Équations et inéquations', 'Proportions', 'Ensembles de nombres', 'Python · boucle for',
        'Intersection et réunion', 'Encadrer et arrondir', 'Images et antécédents'];
    var CARTES_OUVERTES = ['calculer-image'];   // cartes ouvertes une par une, dans un thème encore fermé
    var RELECTURE = ['PROF-2NDE'];
    var toutOuvert = false;
    function aVenir(c) { return THEMES_OUVERTS.indexOf(c.theme) < 0 && CARTES_OUVERTES.indexOf(c.id) < 0; }
    function ouverte(c) { return toutOuvert || !aVenir(c); }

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

    /* ---------- Évolutions : schémas « v_1 —× CM→ v_2 » comme dans le cours (Séquence 4) ---------- */
    var SANS = 'font-family="system-ui, -apple-system, \'Segoe UI\', sans-serif"';
    function cmS(ind) {   // « CM » en sans-serif, avec un indice éventuel (1, 2, g, rec)
        return '<tspan ' + SANS + '>CM</tspan>' + (ind ? '<tspan ' + SANS + ' font-size="0.65em" dy="5">' + ind + '</tspan><tspan dy="-5"> </tspan>' : '');
    }
    function vS(i) { return '<tspan ' + POLICE_MATH + '>v</tspan><tspan font-size="0.65em" dy="5">' + i + '</tspan>'; }
    function evBoite(cx, cy, contenu, coul) {
        return '<rect x="' + (cx - 46) + '" y="' + (cy - 22) + '" width="92" height="44" rx="10" style="fill:var(--surface);stroke:' + (coul || X) + '" stroke-width="2.5"/>' +
            '<text x="' + cx + '" y="' + (cy + 7) + '" text-anchor="middle" font-size="20" ' + POLICE_SERIF + ' style="fill:currentColor">' + contenu + '</text>';
    }
    function evTexte(x, y, s, taille, coul, gras) {
        return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (taille || 17) + '"' + (gras ? ' font-weight="700"' : '') + ' ' + POLICE_SERIF + ' style="fill:' + (coul || 'currentColor') + '">' + s + '</text>';
    }
    function evFleche(d, coul) {
        return '<path d="' + d + '" fill="none" stroke-width="2.5" style="stroke:' + (coul || X) + '" marker-end="url(#fleche-evol-' + (coul ? 'b' : 'a') + ')"/>';
    }
    function evDefs() {
        return '<defs>' + [['a', X], ['b', Y]].map(function (m) {
            return '<marker id="fleche-evol-' + m[0] + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" style="fill:' + m[1] + '"/></marker>';
        }).join('') + '</defs>';
    }
    FIGURES.evolCM = function () {
        var s = evDefs();
        s += evBoite(150, 50, vS(1)) + evBoite(450, 50, vS(2));
        s += evFleche('M198 50 H400') + evTexte(300, 38, '× ' + cmS(), 20, X, true);
        s += evTexte(150, 94, 'valeur initiale', 14) + evTexte(450, 94, 'valeur finale', 14);
        s += '<line x1="60" y1="114" x2="540" y2="114" stroke-dasharray="4 5" style="stroke:var(--line)" stroke-width="1.5"/>';   // en dessous : un exemple
        s += evBoite(150, 160, '400 €') + evBoite(450, 160, '376 €');
        s += evFleche('M198 160 H400') + evTexte(300, 148, '× 0,94', 20, X, true) + evTexte(300, 186, 'baisse de 6 %', 14);
        return svg(200, 'Schéma : la valeur initiale v 1, multipliée par le coefficient multiplicateur CM, donne la valeur finale v 2. Exemple : 400 euros multipliés par 0,94 donnent 376 euros, c\'est une baisse de 6 pour cent.', s);
    };
    FIGURES.evolInitiale = function () {
        var s = evDefs();
        s += evBoite(150, 60, '?') + evBoite(450, 60, '54 €');
        s += evFleche('M190 42 Q300 12 410 42') + evTexte(300, 16, '× 1,08', 19, X, true);
        s += evFleche('M410 78 Q300 108 190 78', Y) + evTexte(300, 122, '÷ 1,08', 19, Y, true);
        s += evTexte(150, 106, 'prix avant', 14) + evTexte(450, 106, 'prix après', 14);
        return svg(140, 'Schéma : le prix avant, inconnu, multiplié par 1,08 donne 54 euros. Pour revenir en arrière, on divise 54 par 1,08.', s);
    };
    FIGURES.evolSuccessives = function () {
        var s = evDefs();
        s += evBoite(100, 50, vS(1)) + evBoite(300, 50, vS(2)) + evBoite(500, 50, vS(3));
        s += evFleche('M148 50 H250') + evTexte(200, 36, '× ' + cmS('1'), 18, X, true);
        s += evFleche('M348 50 H450') + evTexte(400, 36, '× ' + cmS('2'), 18, X, true);
        s += evFleche('M100 74 Q300 175 495 76', Y) + evTexte(300, 152, '× ' + cmS('g') + ' = ' + cmS('1') + ' × ' + cmS('2'), 18, Y, true);
        return svg(165, 'Schéma : v 1 multipliée par CM 1 donne v 2, puis v 2 multipliée par CM 2 donne v 3. Directement, v 1 multipliée par le coefficient global CM g donne v 3, avec CM g égal à CM 1 fois CM 2.', s);
    };
    // Proportion de proportion (schéma du cours, Séq. 4) : population → sous-population → partie de la partie
    FIGURES.propDeProp = function () {
        function boite(cx, l1, l2) {
            return '<rect x="' + (cx - 70) + '" y="22" width="140" height="56" rx="10" style="fill:var(--surface);stroke:' + X + '" stroke-width="2.5"/>' +
                evTexte(cx, l2 ? 46 : 56, l1, 17) + (l2 ? evTexte(cx, 68, l2, 17) : '');
        }
        var s = evDefs();
        s += boite(90, 'salariés') + boite(300, 'femmes') + boite(510, 'femmes', 'cadres');
        s += evFleche('M162 50 H226') + evTexte(195, 16, '× 0,52', 17, X, true);
        s += evFleche('M372 50 H436') + evTexte(405, 16, '× 0,25', 17, X, true);
        s += evFleche('M90 80 Q300 175 505 82', Y) + evTexte(300, 150, '× 0,52 × 0,25 = × 0,13', 18, Y, true);
        return svg(165, 'Schéma : les salariés, multipliés par 0,52, donnent les femmes ; les femmes, multipliées par 0,25, donnent les femmes cadres. Directement, les salariés multipliés par 0,13 donnent les femmes cadres.', s);
    };
    FIGURES.evolReciproque = function () {
        var s = evDefs();
        s += evBoite(150, 70, vS(1)) + evBoite(450, 70, vS(2));
        s += evFleche('M190 52 Q300 22 410 52') + evTexte(300, 26, '× ' + cmS(), 19, X, true);
        s += evFleche('M410 88 Q300 118 190 88', Y) + evTexte(300, 136, '× ' + cmS('rec') + ' = 1 ÷ ' + cmS(), 19, Y, true);
        return svg(155, 'Schéma : v 1 multipliée par CM donne v 2 ; pour revenir de v 2 à v 1, on multiplie par le coefficient réciproque CM rec, égal à 1 divisé par CM.', s);
    };

    /* Barre des pourcentages (activité « Découverte du coefficient multiplicateur ») :
       départ 100 %, part ajoutée (verte) ou retirée (rouge), arrivée = CM en %. P = arrivée en %. */
    var VERT = '#2f9e44', ROUGE = '#c2255c';
    function accoladeB(x1, x2, y, haut) {
        var a = Math.min(6, (x2 - x1) / 4), m = (x1 + x2) / 2, d = haut ? -1 : 1, y1 = y + d * a, y2 = y + 2 * d * a;
        var P = function (x, yy) { return x.toFixed(1) + ',' + yy.toFixed(1); };
        return '<path d="M' + P(x1, y) + ' Q' + P(x1, y1) + ' ' + P(x1 + a, y1) + ' L' + P(m - a, y1) + ' Q' + P(m, y1) + ' ' + P(m, y2) +
            ' Q' + P(m, y1) + ' ' + P(m + a, y1) + ' L' + P(x2 - a, y1) + ' Q' + P(x2, y1) + ' ' + P(x2, y) + '" fill="none" style="stroke:currentColor" stroke-width="1.4"/>';
    }
    function fr(n) { return String(n).replace('.', ','); }
    function barrePct(P, oy, k, x0) {   // renvoie le dessin d'une barre, haut à oy, k px pour 1 %
        var hausse = P > 100, ecart = Math.round(Math.abs(P - 100) * 100) / 100, yb = oy + 62, hb = 30, s = '';
        var px = function (v) { return x0 + v * k; };
        function rect(a, b, coul, plein) {
            return '<rect x="' + px(a).toFixed(1) + '" y="' + yb + '" width="' + ((b - a) * k).toFixed(1) + '" height="' + hb + '" style="fill:' + coul + ';stroke:' + coul + '" fill-opacity="' + (plein ? 0.22 : 0.06) + '" stroke-width="2"' + (plein ? '' : ' stroke-dasharray="5 4"') + '/>';
        }
        var arrivee = 'arrivée : ' + fr(P) + ' %  →  ' + cmS() + ' = ' + fr(P / 100);
        if (hausse) {
            s += rect(0, 100, X, true) + rect(100, P, VERT, true);
            s += accoladeB(px(0), px(100), yb - 5, true) + evTexte(px(50), yb - 22, 'départ : 100 %', 16);
            s += accoladeB(px(100), px(P), yb - 5, true) + evTexte((px(100) + px(P)) / 2, yb - 22, '+ ' + fr(ecart) + ' %', 17, VERT, true);
            s += accoladeB(px(0), px(P), yb + hb + 5, false) + evTexte((px(0) + px(P)) / 2, yb + hb + 34, arrivee, 16, X, true);
        } else {
            s += rect(0, P, X, true) + rect(P, 100, ROUGE, false);
            s += accoladeB(px(0), px(100), yb - 34, true) + evTexte(px(50), yb - 51, 'départ : 100 %', 16);
            s += accoladeB(px(P), px(100), yb - 5, true) + evTexte((px(P) + px(100)) / 2, yb - 22, '− ' + fr(ecart) + ' %', 17, ROUGE, true);
            s += accoladeB(px(0), px(P), yb + hb + 5, false) + evTexte((px(0) + px(P)) / 2, yb + hb + 34, arrivee, 16, X, true);
        }
        return s;
    }
    FIGURES.barreHausse12 = function () {
        return svg(140, 'Barre des pourcentages : on part de 100 pour cent et on ajoute 12 pour cent ; on arrive à 112 pour cent, donc CM égale 1,12.', barrePct(112, 0, 4, 50));
    };
    FIGURES.barreBaisse30 = function () {
        return svg(140, 'Barre des pourcentages : on part de 100 pour cent et on retire 30 pour cent ; il reste 70 pour cent, donc CM égale 0,7 et non 0,3.', barrePct(70, 0, 5, 50));
    };
    FIGURES.barreCM085 = function () {
        return svg(140, 'Barre des pourcentages : CM égale 0,85, soit 85 pour cent de la valeur de départ ; il manque 15 pour cent pour arriver à 100 pour cent : baisse de 15 pour cent.', barrePct(85, 0, 5, 50));
    };
    FIGURES.barresInterpreter = function () {
        var s = barrePct(85, 0, 3.4, 30) +
            '<line x1="20" y1="150" x2="580" y2="150" stroke-dasharray="4 5" style="stroke:var(--line)" stroke-width="1.5"/>' +
            barrePct(140, 160, 3.4, 30);
        return svg(300, 'Deux barres des pourcentages. CM égale 0,85 : on arrive à 85 pour cent, il manque 15 pour cent, c\'est une baisse de 15 pour cent. CM égale 1,4 : on arrive à 140 pour cent, on a ajouté 40 pour cent, c\'est une hausse de 40 pour cent.', s);
    };

    /* ---------- Interrogation 7 : intervalles sur une droite graduée, arrondi au plus proche ---------- */
    // I (bleu, au-dessus) et J (orange, en dessous) ; borne : [valeur, crochet] avec valeur null = infini ; zones : [de, à, texte] en bas
    function IT(l) { return '<tspan ' + POLICE_MATH + ' font-size="1.15em">' + l + '</tspan>'; }
    function deuxIntervalles(min, max, I, J, zones, label) {
        var x = function (v) { return 30 + (v - min) * 380 / (max - min); }, s = '', k;
        function bande(p, y, coul, nom) {
            var a = p[0][0] === null ? 14 : x(p[0][0]), b = p[1][0] === null ? 436 : x(p[1][0]);
            var r = '<path d="M' + a + ' ' + y + 'H' + b + '" stroke-width="7" style="stroke:' + coul + '"/>';
            p.forEach(function (q) {
                if (q[0] === null) return;
                var X0 = x(q[0]), d = q[1] === '[' ? 7 : -7;
                r += '<path d="M' + (X0 + d) + ' ' + (y - 13) + 'H' + X0 + 'V' + (y + 13) + 'H' + (X0 + d) + '" fill="none" stroke-width="3" style="stroke:' + coul + '"/>';
            });
            return r + '<text x="' + (a + b) / 2 + '" y="' + (y - 12) + '" text-anchor="middle" font-size="19" ' + POLICE_MATH + ' style="fill:' + coul + '">' + nom + '</text>';
        }
        s += bande(I, 34, X, 'I') + bande(J, 82, Y, 'J');
        s += '<path d="M8 118H438M430 113L438 118L430 123" fill="none" stroke-width="1.6" style="stroke:currentColor"/>';
        for (k = min; k <= max; k++) s += '<path d="M' + x(k) + ' 113V123" stroke-width="1.4" style="stroke:currentColor"/><text x="' + x(k) + '" y="142" text-anchor="middle" font-size="16" ' + POLICE_SERIF + ' style="fill:currentColor">' + String(k).replace('-', '−') + '</text>';
        zones.forEach(function (z, i) {
            var a = z[0] === null ? 14 : x(z[0]), b = z[1] === null ? 436 : x(z[1]), y = 162 + 34 * i;
            s += '<path d="M' + a + ' ' + (y - 5) + 'V' + y + 'H' + b + 'V' + (y - 5) + '" fill="none" stroke-width="1.6" style="stroke:' + T + '"/><text x="' + (a + b) / 2 + '" y="' + (y + 17) + '" text-anchor="middle" font-size="15" style="fill:currentColor">' + z[2] + '</text>';
        });
        return svg(150 + 34 * zones.length, label, s, 446);
    }
    FIGURES.droitesInterUnion = function () {
        return deuxIntervalles(-4, 8, [[-3, '['], [5, ']']], [[-2, '['], [7, '[']], [[-2, 5, IT('I') + ' ∩ ' + IT('J') + ' : les deux couleurs'], [-3, 7, IT('I') + ' ∪ ' + IT('J') + ' : au moins une couleur']],
            'I va de moins 3 compris à 5 compris, J de moins 2 compris à 7 exclu. I inter J va de moins 2 à 5, I union J va de moins 3 à 7.');
    };
    FIGURES.droitesVide = function () {
        return deuxIntervalles(-5, 4, [[-4, '['], [-1, '[']], [[1, '['], [3, ']']], [], 'I va de moins 4 compris à moins 1 exclu, J de 1 compris à 3 compris : aucune partie commune.');
    };
    FIGURES.droitesReels = function () {
        return deuxIntervalles(-4, 6, [[null], [2, ']']], [[0, ']'], [null]], [[0, 2, 'les deux couleurs']], 'I va de moins l\'infini à 2 compris, J de 0 exclu à plus l\'infini : à eux deux, ils recouvrent toute la droite. Entre 0 et 2, il y a les deux couleurs.');
    };
    // √2 et 2/3 au centième : chaque moitié du segment est coloriée selon la borne la plus proche
    FIGURES.arrondis = function () {
        function dessin(label, a, m, b, p, nom, regle, haut) {
            var x = function (u) { return 40 + 200 * u; }, s = '', k;
            var t = function (u, y, txt, c, g) { return '<text x="' + u + '" y="' + y + '" text-anchor="middle" font-size="15"' + (g ? ' font-weight="700"' : '') + ' style="fill:' + c + '">' + txt + '</text>'; };
            s += '<g stroke-width="12" opacity=".35"><path d="M' + x(0) + ' 72H' + x(.5) + '" style="stroke:' + X + '"/><path d="M' + x(.5) + ' 72H' + x(1) + '" style="stroke:' + Y + '"/></g>';
            s += '<path d="M20 72H260" stroke-width="1.5" style="stroke:currentColor"/>';
            for (k = 0; k <= 10; k++) s += '<path d="M' + x(k / 10) + ' ' + (k % 5 ? 67 : 63) + 'V' + (k % 5 ? 77 : 81) + '" stroke-width="1.3" style="stroke:currentColor"/>';
            s += t(x(.5), 18, regle, 'currentColor') + t(x(p), 52, nom, 'currentColor', true) + '<circle cx="' + x(p) + '" cy="72" r="5.5" style="fill:currentColor"/>';
            s += t(x(0), 100, a, X, true) + t(x(.5), 100, m, T) + t(x(1), 100, b, Y, true);
            s += t(x(0) + 4, 118, 'troncature', X) + (haut ? t(x(1), 118, 'arrondi', Y, true) : t(x(0) + 4, 136, 'arrondi', X, true));
            return '<div style="flex:0 1 250px">' + svg(144, label, s, 280) + '</div>';
        }
        // côte à côte sur ordinateur, l'un sous l'autre sur téléphone
        return '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px 16px">' +
            dessin('Racine de 2 est entre 1,41 et 1,42, plus proche de 1,41 : l\'arrondi est la troncature.', '1,41', '1,415', '1,42', 0.42, '√2', '1,41|42… : 4 &lt; 5', false) +
            dessin('Deux tiers est entre 0,66 et 0,67, plus proche de 0,67 : l\'arrondi est l\'autre borne.', '0,66', '0,665', '0,67', 0.667, '2/3', '0,66|66… : 6 ⩾ 5', true) + '</div>';
    };


    /* Proportions : le triangle magique du cours (n en haut, p × N en bas) ; on cache ce qu'on cherche. */
    FIGURES.triangleProportion = function () {
        var s = '', M = 'font-size="26" ' + POLICE_MATH + ' style="fill:currentColor"';
        function m(l) { return '<tspan ' + POLICE_MATH + ' font-weight="400" font-size="1.15em">' + l + '</tspan>'; }
        function tri(cx, cache) {   // cache : 'n', 'N' ou '' ; la lettre cachée est remplacée par un rond coloré
            var t = '<path d="M' + (cx - 80) + ' 150 H' + (cx + 80) + ' L' + cx + ' 25 Z" fill="none" stroke-width="2.5" style="stroke:' + X + '"/>' +
                '<line x1="' + (cx - 51) + '" y1="105" x2="' + (cx + 51) + '" y2="105" stroke-width="2" style="stroke:' + X + '"/>';
            t += cache === 'n' ? '<circle cx="' + cx + '" cy="78" r="15" style="fill:' + Y + '"/>' : '<text x="' + cx + '" y="88" text-anchor="middle" ' + M + '>n</text>';
            t += '<text x="' + (cx - 32) + '" y="138" text-anchor="middle" ' + M + '>p</text>';
            t += '<text x="' + cx + '" y="137" text-anchor="middle" font-size="22" style="fill:currentColor">×</text>';
            t += cache === 'N' ? '<circle cx="' + (cx + 32) + '" cy="129" r="13" style="fill:' + Y + '"/>' : '<text x="' + (cx + 32) + '" y="138" text-anchor="middle" ' + M + '>N</text>';
            return t;
        }
        s += tri(100, '') + evTexte(100, 182, 'le triangle magique', 14);
        s += tri(300, 'n') + evTexte(300, 182, 'on cache ' + m('n') + ' :  ' + m('n') + ' = ' + m('p') + ' × ' + m('N'), 15, Y, true);
        s += tri(500, 'N') + evTexte(500, 182, 'on cache ' + m('N') + ' :  ' + m('N') + ' = ' + m('n') + ' ÷ ' + m('p'), 15, Y, true);
        s += separateur(200, 20, 165) + separateur(400, 20, 165);
        return svg(195, 'Le triangle magique : n en haut, p fois N en bas. On cache ce qu\'on cherche : si on cache n, il reste p fois N, donc n égale p fois N. Si on cache N, il reste n sur p, donc N égale n divisé par p.', s);
    };

    /* ---------- Triangle magique interactif (bouton au dos des cartes avec « triangle ») ----------
       haut = produit des deux du bas ; on cache la lettre cherchée, il reste le calcul à faire. */
    var TRIANGLES = {
        evol: { nom: 'Évolutions', source: 'Cours Séquence 4 · méthode « Les trois questions types »',
            haut: 'v2', bas: ['v1', 'CM'],
            lettres: { v2: { svg: function () { return vS(2); }, tex: 'v_2', mot: 'la valeur finale' },
                       v1: { svg: function () { return vS(1); }, tex: 'v_1', mot: 'la valeur initiale' },
                       CM: { svg: function () { return cmS(); }, tex: '\\textsf{CM}', mot: 'le coefficient multiplicateur' } } },
        prop: { nom: 'Proportions', source: 'Cours Séquence 4 · Partie 1 · Proportions',
            haut: 'n', bas: ['p', 'N'],
            lettres: { n: { svg: function () { return '<tspan ' + POLICE_MATH + '>n</tspan>'; }, tex: 'n', mot: 'la partie' },
                       p: { svg: function () { return '<tspan ' + POLICE_MATH + '>p</tspan>'; }, tex: 'p', mot: 'la proportion' },
                       N: { svg: function () { return '<tspan ' + POLICE_MATH + '>N</tspan>'; }, tex: 'N', mot: 'le tout' } } }
    };
    function triangleSVG(t, cache) {
        var pos = {}; pos[t.haut] = [150, 92]; pos[t.bas[0]] = [100, 160]; pos[t.bas[1]] = [200, 160];
        var s = '<path d="M30 185 H270 L150 20 Z" fill="none" stroke-width="3" style="stroke:' + X + '"/>' +
            '<line x1="73" y1="125" x2="227" y2="125" stroke-width="2.5" style="stroke:' + X + '"/>' +
            '<text x="150" y="168" text-anchor="middle" font-size="26" style="fill:currentColor">×</text>';
        Object.keys(pos).forEach(function (k) {
            var x = pos[k][0], y = pos[k][1];
            s += k === cache
                ? '<circle cx="' + x + '" cy="' + (y - 9) + '" r="19" style="fill:' + Y + '"/><text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="24" font-weight="700" fill="#fff">?</text>'
                : '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="28" ' + POLICE_SERIF + ' style="fill:currentColor">' + t.lettres[k].svg() + '</text>';
        });
        var l = t.lettres;
        return svg(200, 'Triangle magique : ' + l[t.haut].mot + ' en haut, ' + l[t.bas[0]].mot + ' fois ' + l[t.bas[1]].mot + ' en bas.' + (cache ? ' On cache ' + l[cache].mot + '.' : ''), s, 300);
    }
    function triangleFormule(t, cache) {
        var l = t.lettres, h = l[t.haut].tex, a = l[t.bas[0]].tex, b = l[t.bas[1]].tex;
        if (cache === t.haut) return '$' + h + '=' + a + '\\times ' + b + '$';
        var autre = cache === t.bas[0] ? b : a;
        return '$' + l[cache].tex + '=\\dfrac{' + h + '}{' + autre + '}$';
    }
    function ouvrirTriangle(ref) {
        var p = String(ref).split(':'), t = TRIANGLES[p[0]];
        if (!t || !window.COURS_EXTRAITS || !COURS_EXTRAITS.montrer) return;
        var cache = t.lettres[p[1]] ? p[1] : t.haut;
        COURS_EXTRAITS.montrer({ type: 'Méthode', source: t.source, titre: '🔺 Triangle magique · ' + t.nom, remplir: function (corps) {
            texte(el('p', '', corps), 'On **cache** ce qu\'on cherche : ce qui reste donne le calcul. Côte à côte, on **multiplie** ; l\'un au-dessus de l\'autre, on **divise**.');
            var boite = el('div', 'triangle-magique', corps);
            var fig = el('div', 'triangle-figure', boite);
            var droite = el('div', 'triangle-droite', boite);
            el('p', 'triangle-question', droite).textContent = 'Je cherche :';
            var choix = el('div', 'triangle-choix', droite);
            var res = el('p', 'triangle-formule', droite);
            res.setAttribute('aria-live', 'polite');
            function maj() {
                fig.innerHTML = triangleSVG(t, cache);
                res.textContent = '';
                texte(res, triangleFormule(t, cache));
                Array.prototype.forEach.call(choix.children, function (b) { b.setAttribute('aria-pressed', b.dataset.l === cache ? 'true' : 'false'); });
            }
            [t.haut].concat(t.bas).forEach(function (k) {
                var b = el('button', 'cartes-filtre', choix); b.type = 'button'; b.dataset.l = k;
                texte(b, '$' + t.lettres[k].tex + '$ · ' + t.lettres[k].mot);
                b.onclick = function () { cache = k; maj(); };
            });
            maj();
        } });
    }

    /* ---------- Mémoire de l'élève (sur l'appareil) : { id: 'sait' | 'revoir' } ---------- */
    var code = '', etat = {};
    function cle() { return 'cartes-consignes-' + (code || 'anonyme'); }
    function lire() { try { return JSON.parse(localStorage.getItem(cle())) || {}; } catch (e) { return {}; } }
    function ecrire() { try { localStorage.setItem(cle(), JSON.stringify(etat)); } catch (e) {} }

    /* ---------- Rendu d'un texte : **gras**, $maths$, `code` (en ligne) et ```script``` (bloc) ---------- */
    function texte(el, s) {
        String(s).split(/(```[\s\S]*?```)/).forEach(function (b) {
            if (!b) return;
            if (/^```[\s\S]*```$/.test(b)) {   // script : bloc en police de code, lignes et décalages conservés
                var pre = document.createElement('pre'); pre.className = 'carte-code';
                pre.textContent = b.slice(3, -3).replace(/^\n/, '').replace(/\n$/, '');
                el.appendChild(pre); return;
            }
            b.split(/(\*\*[^*]+\*\*|`[^`]+`)/).forEach(function (m) {
                if (!m) return;
                if (/^`[^`]+`$/.test(m)) { var c = document.createElement('code'); c.className = 'carte-code-ligne'; c.textContent = m.slice(1, -1); el.appendChild(c); return; }
                var gras = /^\*\*[^*]+\*\*$/.test(m), span = document.createElement(gras ? 'strong' : 'span');
                if (window.MathsTexte) MathsTexte.rendu(span, gras ? m.slice(2, -2) : m); else span.textContent = gras ? m.slice(2, -2) : m;
                el.appendChild(span);
            });
        });
        return el;
    }
    function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }

    /* ---------- Menu des cartes et paquet en cours ---------- */
    var zone, cartesNiveau = [], filtre = 'tout', vue = 'menu', paquet = [], pos = 0, retournee = false;
    var COULEURS = ['#2f6fdf', '#1f8f55', '#8e2bb0', '#e8740c', '#c4202b', '#0b7285'];
    // chapitre : { titre, themes } quand on vient du bouton « Cartes mémoire » d'une interro : seules ces cartes sont proposées
    var chapitre = null;
    var retourInterro = null;   // fonction « ← Retour à Réviser » quand on vient du bouton d'une interro

    function melanger(t) { for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }
    function base() { return chapitre ? cartesNiveau.filter(function (c) { return chapitre.themes.indexOf(c.theme) >= 0 || chapitre.themes.indexOf(c.id) >= 0; }) : cartesNiveau; }
    function themesDe(l) { var t = []; l.forEach(function (c) { if (t.indexOf(c.theme) < 0) t.push(c.theme); }); return t; }
    function themes() { return themesDe(base()); }
    function couleur(theme) { return COULEURS[Math.max(0, themesDe(cartesNiveau).indexOf(theme)) % COULEURS.length]; }   // même couleur avec ou sans chapitre
    function choisies() {
        return base().filter(function (c) {
            return filtre === 'tout' || (filtre === 'revoir' ? etat[c.id] !== 'sait' && ouverte(c) : c.theme === filtre);
        });
    }
    function menu() { vue = 'menu'; dessiner(); var n = zone.querySelector('.carte-porte'); if (n) n.focus(); }
    function ouvrir(liste, i) { paquet = liste; pos = i; retournee = false; vue = 'cartes'; dessiner(); var n = zone.querySelector('.carte'); if (n) n.focus(); }
    function reviser() { ouvrir(melanger(choisies().filter(ouverte)), 0); }
    function disponibles() { return base().filter(ouverte); }

    function entete() {
        var tete = el('div', 'cartes-tete', zone);
        if (retourInterro) {
            var r = el('button', 'secondaire cartes-retour', tete); r.type = 'button'; r.textContent = '← Retour à Réviser';
            r.onclick = retourInterro;
        }
        texte(el('h2', '', tete), chapitre ? 'Cartes mémoire · ' + chapitre.titre : 'Cartes mémoire · Consignes');
        if (chapitre) {
            var bandeau = el('p', 'cartes-chapitre', tete);
            el('span', '', bandeau).textContent = 'Seulement les cartes du chapitre. ';
            var tout = el('button', 'lien', bandeau); tout.type = 'button'; tout.textContent = 'Voir toutes les cartes';
            tout.onclick = function () { chapitre = null; filtre = 'tout'; menu(); };
        }
        var dispo = disponibles();
        var sues = dispo.filter(function (c) { return etat[c.id] === 'sait'; }).length;
        var prog = el('div', 'cartes-progres', zone);
        var barre = el('div', 'cartes-barre', prog); barre.setAttribute('aria-hidden', 'true');
        el('span', '', barre).style.width = (dispo.length ? 100 * sues / dispo.length : 0) + '%';
        el('span', 'aide', prog).textContent = 'Je sais ' + sues + ' carte' + (sues > 1 ? 's' : '') + ' sur ' + dispo.length;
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
        var nbRevoir = disponibles().filter(function (c) { return etat[c.id] !== 'sait'; }).length;
        [['tout', 'Toutes (' + base().length + ')']].concat(themes().map(function (t) { return [t, t]; }), [['revoir', 'Pas encore sues (' + nbRevoir + ')']]).forEach(function (f) {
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
        var ouvertes = liste.filter(ouverte);
        if (ouvertes.length) {
            var act = el('div', 'cartes-actions', zone);
            var rev = el('button', '', act); rev.type = 'button';
            rev.textContent = '🔀 Réviser ces ' + ouvertes.length + ' cartes dans le désordre';
            rev.onclick = reviser;
        }

        var grille = el('div', 'cartes-portes', zone);
        liste.forEach(function (c) {
            var b = el('button', 'carte-porte' + (aVenir(c) ? ' a-venir' : ''), grille);
            b.type = 'button';
            b.style.setProperty('--fond', couleur(c.theme));
            el('span', 'porte-theme', b).textContent = c.theme;
            texte(el('span', 'porte-titre', b), c.titre);
            if (etat[c.id]) {
                var st = el('span', 'porte-etat ' + etat[c.id], b);
                st.textContent = etat[c.id] === 'sait' ? '✓' : '↺';
                st.title = etat[c.id] === 'sait' ? 'Je savais' : 'À revoir';
            }
            if (aVenir(c)) el('span', 'porte-avenir', b).textContent = 'À venir';
            b.setAttribute('aria-label', c.theme + ' : ' + c.titre + (aVenir(c) ? ' (à venir)' : etat[c.id] === 'sait' ? ' (sue)' : etat[c.id] === 'revoir' ? ' (à revoir)' : ''));
            if (!ouverte(c)) { b.disabled = true; return; }
            b.onclick = function () { ouvrir(ouvertes.slice(), ouvertes.indexOf(c)); };
        });
    }

    function dessinerCarte() {
        var haut = el('div', 'cartes-actions cartes-haut', zone);
        var retour = el('button', 'secondaire', haut); retour.type = 'button'; retour.textContent = '← Toutes les cartes';
        retour.onclick = menu;

        if (pos >= paquet.length) {
            var nbRevoir = disponibles().filter(function (c) { return etat[c.id] !== 'sait'; }).length;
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
        if (c.formule) texte(el('div', 'carte-formule', verso), c.formule);
        var puces = null;
        (c.verso || []).forEach(function (p) {
            if (p === '@figure') { puces = null; if (FIGURES[c.figure]) el('div', 'carte-figure', verso).innerHTML = FIGURES[c.figure](); return; }
            if (/^•\s*/.test(p)) { if (!puces) puces = el('ul', 'carte-puces', verso); texte(el('li', '', puces), p.replace(/^•\s*/, '')); }
            else { puces = null; texte(el('p', '', verso), p); }
        });
        if (c.memo) { var mm = el('div', 'carte-memo', verso); el('strong', '', mm).textContent = 'Pour retenir · '; texte(mm, c.memo); }
        if (c.analogie) { var an = el('div', 'carte-analogie', verso); el('strong', '', an).textContent = (c.icone || '☕') + ' Pour comprendre · '; texte(an, c.analogie); }
        var refs = window.COURS_EXTRAITS ? (c.cours || []).filter(COURS_EXTRAITS.existe) : [];
        var triangle = c.triangle && window.COURS_EXTRAITS && TRIANGLES[String(c.triangle).split(':')[0]];
        if (refs.length || triangle) {   // « Voir dans le cours » : l'extrait du cours s'ouvre en fenêtre, la carte ne se retourne pas
            var vc = el('div', 'carte-cours', verso);
            if (refs.length) el('span', 'carte-cours-titre', vc).textContent = '📖 Voir dans le cours :';
            refs.forEach(function (r) {
                var b = el('button', 'carte-cours-bouton', vc); b.type = 'button';
                b.textContent = COURS_EXTRAITS.libelle(r);
                if (!retournee) b.tabIndex = -1;   // face cachée : pas de focus clavier
                b.onclick = function () { COURS_EXTRAITS.ouvrir(r); };
            });
            if (triangle) {
                var bt = el('button', 'carte-cours-bouton carte-triangle', vc); bt.type = 'button';
                bt.textContent = '🔺 Triangle magique';
                if (!retournee) bt.tabIndex = -1;
                bt.onclick = function () { ouvrirTriangle(c.triangle); };
            }
        }

        function retourner() { retournee = !retournee; dessiner(); var n = zone.querySelector('.carte'); if (n) n.focus(); }
        carte.onclick = function (e) { if (!e.target.closest('a, button')) retourner(); };
        carte.onkeydown = function (e) { if (e.target !== carte) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); retourner(); } };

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
        figures: FIGURES,   // dessins des dos de cartes (page de relecture)
        // « comptes » : seuls ces comptes voient l'onglet Cartes (en préparation) ; null = tous les élèves des niveaux concernés
        comptes: null,
        visible: function (s) { var l = this.comptes; return !!s && (!l || l.indexOf(String(s.code || '').toUpperCase()) >= 0); },
        // onglet « Cartes » : seulement ces comptes (professeure) ; les élèves n'ont que les boutons « Cartes mémoire » de Réviser (06/12/2026)
        ongletComptes: ['PROF-2NDE'],
        onglet: function (s) { var l = this.ongletComptes; return !!s && (!l || l.indexOf(String(s.code || '').toUpperCase()) >= 0); },
        // plus tard : cartes venues de l'espace professeure
        ajouter: function (liste) { (liste || []).forEach(function (c) { if (c && c.id && !CARTES.some(function (x) { return x.id === c.id; })) CARTES.push(c); }); },
        // s : session élève (ou null). Niveau absent (compte TEST) : toutes les cartes.
        eleve: function (s, conteneur) {
            zone = conteneur || document.getElementById('cartes-zone');
            if (!zone) return;
            if (!s) { zone.textContent = ''; return; }
            code = s.code || ''; etat = lire();
            toutOuvert = RELECTURE.indexOf(String(code).toUpperCase()) >= 0;
            var niv = window.Interactif && Interactif.niveauClasse ? Interactif.niveauClasse(s.classe) : '';
            cartesNiveau = CARTES.filter(function (c) { return !niv || !c.niveau || c.niveau === niv; });
            filtre = 'tout'; chapitre = null; retourInterro = null;
            menu();
        },
        // ouvre le menu des cartes filtré sur un thème
        filtrer: function (theme) {
            if (!zone || !cartesNiveau.length) return;
            chapitre = null; retourInterro = null;
            filtre = cartesNiveau.some(function (c) { return c.theme === theme; }) ? theme : 'tout';
            menu();
        },
        // bouton « Cartes mémoire » d'une interro (onglet Réviser) : seulement les cartes des thèmes du chapitre
        chapitre: function (titre, liste, retour) {
            if (!zone || !cartesNiveau.length) return;
            var t = (liste || []).filter(function (x) { return cartesNiveau.some(function (c) { return c.theme === x || c.id === x; }); });   // un thème entier, ou l'identifiant d'une seule carte
            chapitre = t.length ? { titre: titre || t[0], themes: t } : null;
            retourInterro = typeof retour === 'function' ? function () { retourInterro = null; chapitre = null; filtre = 'tout'; menu(); retour(); } : null;
            filtre = 'tout';
            menu();
        }
    };
})();
