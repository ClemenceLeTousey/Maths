/* Onglet « Logique » de l'espace élève : un jeu en mondes et niveaux (débloquage progressif).
   Chaque niveau = une suite de questions ; à la fin : 0 à 3 étoiles et une mention.
   Résultats enregistrés en ligne comme les automatismes (rpc « enregistrer », exercice « logique:<id> »),
   relus avec « mes_resultats » ; copie sur l'appareil pour l'affichage immédiat.

   AJOUTER UNE QUESTION : un bloc dans la liste « questions » d'un niveau.
     contexte : (facultatif) la règle ou la situation, affichée en encadré au-dessus de la question
     q        : la question
     rep      : jeu de réponses prédéfini (ONP, VF, PROP, SYMB, ENS, CM, THEO, NB, COFFRE, L3, L4) ou liste de réponses (mélangées)
     bonne    : le texte exact de la bonne réponse
     expl     : l'explication affichée après la réponse
     th       : (facultatif) thème : deux questions qui se suivent n'ont pas le même thème
   Question « ordre » : { type: 'ordre', q, etapes: [dans le bon ordre], expl } : l'élève remet les étapes dans l'ordre.
   Ne jamais changer l'id d'un niveau en ligne (il sert à retrouver les résultats). Maths entre $…$, gras entre **…**. */
window.LOGIQUE = (function () {
    'use strict';

    var JEUX = {
        ONP: ['Oui', 'Non', 'On ne peut pas savoir'],
        VF: ['Vrai', 'Faux'],
        PROP: ['Proposition vraie', 'Proposition fausse', 'Pas une proposition'],
        SYMB: ['$\\Longrightarrow$', '$\\Longleftarrow$', '$\\Longleftrightarrow$'],
        ENS: ['$\\mathbb{N}$', '$\\mathbb{Z}$', '$\\mathbb{D}$', '$\\mathbb{Q}$', '$\\mathbb{R}$'],
        THEO: ['Théorème de Pythagore', 'Théorème de Thalès', 'Réciproque de Pythagore', 'Réciproque de Thalès', 'Contraposée de Pythagore', 'Contraposée de Thalès'],
        NB: ['$0$', '$1$', '$2$', '$3$'],
        COFFRE: ['Dans A', 'Dans B', 'Dans C', 'On ne peut pas savoir'],
        L3: ['Ligne 1', 'Ligne 2', 'Ligne 3', 'Aucune erreur'],
        L4: ['Ligne 1', 'Ligne 2', 'Ligne 3', 'Ligne 4', 'Aucune erreur'],
        CM: ['Chevalier', 'Menteur', 'On ne peut pas savoir', 'Impossible']
    };
    var IMP = '$\\Longrightarrow$', REC = '$\\Longleftarrow$', EQU = '$\\Longleftrightarrow$';
    var NS = ['nécessaire mais pas suffisante', 'suffisante mais pas nécessaire', 'nécessaire et suffisante'];

    /* ---------- Figures (SVG) ----------
       fig({ pts: {A: [x, y]…}  (un nom commençant par _ n'est pas écrit),
             segs: ['AB'…] (ou ['_1', '_2']), tirets: [segments en pointillés],
             cotes: [['AB', '3']…], droit: 'BAC' ou ['BAC', …] (angle droit au sommet du milieu),
             egaux: [['AB', 'CD'], ['BC', 'AD']] (1 trait, puis 2 traits… : longueurs égales),
             points: 'MN' (petites croix), lab: {K: [dx, dy]} (place du nom), h: hauteur, alt }) */
    function fig(d) {
        var P = d.pts, noms = Object.keys(P), vus = noms.filter(function (k) { return k[0] !== '_'; }), gx = 0, gy = 0, svg = [];
        vus.forEach(function (k) { gx += P[k][0] / vus.length; gy += P[k][1] / vus.length; });
        function loin(x, y, r) { var dx = x - gx, dy = y - gy, n = Math.hypot(dx, dy) || 1; return [x + r * dx / n, y + r * dy / n]; }
        function bouts(sg) { return typeof sg === 'string' ? [P[sg[0]], P[sg[1]]] : [P[sg[0]], P[sg[1]]]; }
        function ligne(sg, tir) { var e = bouts(sg), a = e[0], b = e[1]; svg.push('<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"' + (tir ? ' stroke-dasharray="6 5" stroke-width="1.5"' : '') + '/>'); }
        (d.segs || []).forEach(function (sg) { ligne(sg, false); });
        (d.tirets || []).forEach(function (sg) { ligne(sg, true); });
        [].concat(d.droit || []).forEach(function (dr) {
            var O = P[dr[1]], U = P[dr[0]], V = P[dr[2]], t = 12;
            function u(Q) { var dx = Q[0] - O[0], dy = Q[1] - O[1], n = Math.hypot(dx, dy); return [t * dx / n, t * dy / n]; }
            var a = u(U), b = u(V);
            svg.push('<polyline fill="none" stroke-width="1.5" points="' + (O[0] + a[0]) + ',' + (O[1] + a[1]) + ' ' + (O[0] + a[0] + b[0]) + ',' + (O[1] + a[1] + b[1]) + ' ' + (O[0] + b[0]) + ',' + (O[1] + b[1]) + '"/>');
        });
        (d.egaux || []).forEach(function (groupe, g) {
            groupe.forEach(function (sg) {
                var e = bouts(sg), a = e[0], b = e[1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = Math.hypot(b[0] - a[0], b[1] - a[1]);
                var ux = (b[0] - a[0]) / n, uy = (b[1] - a[1]) / n;
                for (var i = 0; i <= g; i++) {
                    var c = (i - g / 2) * 5, x = m[0] + c * ux, y = m[1] + c * uy;
                    svg.push('<line stroke-width="1.5" x1="' + (x - 6 * uy).toFixed(1) + '" y1="' + (y + 6 * ux).toFixed(1) + '" x2="' + (x + 6 * uy).toFixed(1) + '" y2="' + (y - 6 * ux).toFixed(1) + '"/>');
                }
            });
        });
        (d.points || '').split('').forEach(function (k) { var q = P[k]; svg.push('<path d="M' + (q[0] - 4) + ' ' + (q[1] - 4) + 'l8 8m0 -8l-8 8"/>'); });
        vus.forEach(function (k) {
            var q = d.lab && d.lab[k] ? [P[k][0] + d.lab[k][0], P[k][1] + d.lab[k][1]] : loin(P[k][0], P[k][1], 15);
            svg.push('<text class="nom" x="' + q[0].toFixed(1) + '" y="' + q[1].toFixed(1) + '">' + k + '</text>');
        });
        (d.cotes || []).forEach(function (c) {
            var a = P[c[0][0]], b = P[c[0][1]], q = loin((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
            var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], nx = -(b[1] - a[1]), ny = b[0] - a[0], n = Math.hypot(nx, ny);
            if (nx * (m[0] - gx) + ny * (m[1] - gy) < 0) { nx = -nx; ny = -ny; }
            var r = 14 + 10 * Math.abs(nx / n);   // un texte est plus large que haut
            svg.push('<text class="cote" x="' + (m[0] + r * nx / n).toFixed(1) + '" y="' + (m[1] + r * ny / n).toFixed(1) + '">' + c[1] + '</text>');
        });
        return '<svg viewBox="0 0 320 ' + (d.h || 200) + '" role="img" aria-label="' + d.alt + '"><g stroke="currentColor" stroke-width="2" stroke-linecap="round">' + svg.filter(function (x) { return x.indexOf('<text') < 0; }).join('') + '</g><g fill="currentColor" text-anchor="middle" dominant-baseline="central">' + svg.filter(function (x) { return x.indexOf('<text') === 0; }).join('') + '</g></svg>';
    }
    // configuration de Thalès « triangle » : M sur [AB], N sur [AC], rapports k et l
    function figThales(k, l, alt) {
        var A = [150, 25], B = [40, 185], C = [290, 170];
        function sur(Q, r) { return [+(A[0] + r * (Q[0] - A[0])).toFixed(1), +(A[1] + r * (Q[1] - A[1])).toFixed(1)]; }
        return fig({ pts: { A: A, B: B, C: C, M: sur(B, k), N: sur(C, l) }, segs: ['AB', 'AC', 'BC', 'MN'], points: 'MN', alt: alt });
    }
    // triangle ABC coupé par (MN) : la même figure sert pour Pythagore et pour Thalès ; droit : angle droit codé en A
    function figMixte(droit) {
        return fig({ h: 215, pts: { A: [60, 180], B: [60, 30], C: [260, 180], M: [60, 130], N: [126.7, 180] }, segs: ['AB', 'AC', 'BC', 'MN'], droit: droit ? 'BAC' : [], points: 'MN',
            lab: { A: [-14, 14], M: [-18, 0], N: [0, 20] }, alt: 'Triangle ABC' + (droit ? ' rectangle en A' : '') + ', M sur le segment AB, N sur le segment AC, droite MN' });
    }
    // figures du niveau « Le milieu » et « Quadrilatères » (montrées avec la correction : elles donneraient la réponse)
    var SOUS = { A: [0, 18], B: [0, 18], K: [0, -18], I: [0, 18] };
    var F_MILIEU = fig({ h: 110, pts: { A: [40, 55], K: [160, 55], B: [280, 55] }, segs: ['AB'], egaux: [['AK', 'KB']], points: 'K', lab: SOUS, alt: 'K milieu du segment AB : KA = KB' });
    var F_MEDIATRICE = fig({ pts: { A: [50, 150], I: [160, 150], B: [270, 150], K: [160, 45], _1: [160, 195], _2: [160, 15] }, segs: ['AB', 'KA', 'KB'], tirets: [['_1', '_2']], egaux: [['KA', 'KB'], ['AI', 'IB']], droit: 'BIK', points: 'KI', lab: { A: [-14, 0], B: [14, 0], I: [-12, 16], K: [16, -10] }, alt: 'K sur la médiatrice de AB, au-dessus du segment : KA = KB mais K n’est pas le milieu I' });
    var F_SUR_SEGMENT = fig({ h: 110, pts: { A: [40, 55], K: [105, 55], B: [280, 55] }, segs: ['AB'], points: 'K', lab: SOUS, alt: 'K sur le segment AB, mais pas au milieu' });
    var F_DETOUR = fig({ pts: { A: [40, 150], B: [280, 150], K: [125, 45] }, segs: ['AB'], tirets: ['KA', 'KB'], points: 'K', alt: 'K hors du segment AB : le trajet A, K, B est plus long que AB' });
    var F_DEHORS = fig({ h: 110, pts: { K: [40, 55], A: [120, 55], B: [280, 55] }, segs: ['AB'], tirets: ['KA'], points: 'KA', lab: SOUS, alt: 'K, A, B alignés dans cet ordre avec AB = 2 AK : K est hors du segment AB' });
    var F_CERCLE = fig({ pts: { A: [110, 105], B: [270, 105], K: [150, 35.7] }, segs: ['AB', 'AK'], points: 'KA', lab: { A: [-6, 18], B: [0, 18], K: [12, -12] }, alt: 'K sur le cercle de centre A et de rayon la moitié de AB, hors du segment AB' })
        .replace('</svg>', '<circle cx="110" cy="105" r="80" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 5"/></svg>');
    var CARRE = { pts: { A: [100, 170], B: [220, 170], C: [220, 50], D: [100, 50] }, segs: ['AB', 'BC', 'CD', 'DA'] };
    function plus(base, x) { var o = {}; [base, x].forEach(function (s) { for (var k in s) o[k] = s[k]; }); return fig(o); }
    var LOSANGE = { pts: { A: [60, 100], B: [160, 170], C: [260, 100], D: [160, 30] }, segs: ['AB', 'BC', 'CD', 'DA'], egaux: [['AB', 'BC', 'CD', 'DA']] };


    // même contexte pour plusieurs questions
    function avec(contexte, liste) { return liste.map(function (q) { q.contexte = contexte; return q; }); }

    /* ---------- Banques de questions « Si… alors… » de la vie courante (Monde 1) ----------
       regle(texte, [[question, réponse, raisonnement, explication facultative], …])
       réponse : 'O' (Oui), 'N' (Non), '?' (On ne peut pas savoir)
       raisonnement : 'd' règle appliquée, 'c' contraposée, 'r' réciproque (pas garantie), 'i' cas dont la règle ne parle pas */
    var REP = { O: 'Oui', N: 'Non', '?': 'On ne peut pas savoir' };
    var EXPL = {
        d: 'La règle s\'applique directement : c\'est exactement ce qu\'elle dit.',
        c: 'Si c\'était le cas, la règle imposerait le contraire de ce qu\'on observe. Donc non : c\'est la **contraposée** de la règle.',
        r: 'La règle ne dit pas que c\'est la seule explication possible : ce qu\'on observe peut arriver pour une autre raison. (C\'est la **réciproque**, elle n\'est pas garantie.)',
        i: 'La règle ne dit rien de ce cas-là : elle ne parle que de la situation où sa condition est remplie.'
    };
    function regle(texte, items) {
        return items.map(function (x) { return { contexte: '**' + texte + '**', q: x[0], rep: 'ONP', bonne: REP[x[1]], expl: x[3] || EXPL[x[2]] }; });
    }
    var BANQUE_SI = [].concat(
        regle('Une réunion de cosmonautes du monde entier a lieu à Paris. Les cosmonautes américains portent tous une chemise rouge.', [
            ['À l\'aéroport, on voit quelqu\'un qui porte une chemise **blanche**. Est-il cosmonaute américain ?', 'N', 'c', 'S\'il était cosmonaute américain, il porterait une chemise rouge. Sa chemise n\'est pas rouge : ce n\'est donc pas un cosmonaute américain.'],
            ['À côté, quelqu\'un porte une chemise **rouge**. Est-il cosmonaute américain ?', '?', 'r', 'La règle ne dit pas que seuls les Américains portent du rouge. N\'importe qui peut porter une chemise rouge !'],
            ['Le haut-parleur annonce l\'arrivée d\'un cosmonaute **russe**. Porte-t-il une chemise rouge ?', '?', 'i', 'La règle ne parle que des Américains : elle ne dit rien de la chemise des autres cosmonautes.'],
            ['Dans le hall, on voit un cosmonaute **américain** qui porte un manteau. Porte-t-il une chemise rouge ?', 'O', 'd', 'Tous les cosmonautes américains portent une chemise rouge : celui-ci aussi, même si on ne la voit pas sous son manteau.']
        ]),
        regle('S\'il pleut, Léa prend son parapluie.', [
            ['Il pleut. Léa a-t-elle son parapluie ?', 'O', 'd'],
            ['Léa a son parapluie. Est-ce qu\'il pleut ?', '?', 'r', 'Léa peut prendre son parapluie par précaution, quand le ciel est gris, sans qu\'il pleuve.'],
            ['Il ne pleut pas. Léa a-t-elle son parapluie ?', '?', 'i'],
            ['Léa n\'a pas son parapluie. Est-ce qu\'il pleut ?', 'N', 'c', 'S\'il pleuvait, elle aurait son parapluie. Elle ne l\'a pas : il ne pleut donc pas.']
        ]),
        regle('Tous les élèves de la 2nde B ont une calculatrice NumWorks.', [
            ['Hugo est en 2nde B. A-t-il une NumWorks ?', 'O', 'd'],
            ['Sami n\'a pas de NumWorks. Est-il en 2nde B ?', 'N', 'c'],
            ['Inès a une NumWorks. Est-elle en 2nde B ?', '?', 'r', 'D\'autres élèves, dans d\'autres classes, ont aussi une NumWorks.'],
            ['Nina est en 2nde C. A-t-elle une NumWorks ?', '?', 'i']
        ]),
        regle('Au self, quand il y a des frites, il y a du ketchup.', [
            ['Aujourd\'hui, il y a des frites. Y a-t-il du ketchup ?', 'O', 'd'],
            ['Aujourd\'hui, il n\'y a pas de ketchup. Y a-t-il des frites ?', 'N', 'c'],
            ['Aujourd\'hui, il y a du ketchup. Y a-t-il des frites ?', '?', 'r', 'Il peut y avoir du ketchup avec autre chose que des frites.'],
            ['Aujourd\'hui, il n\'y a pas de frites. Y a-t-il du ketchup ?', '?', 'i']
        ]),
        regle('Tous les chats sont des mammifères.', [
            ['Félix est un chat. Est-ce un mammifère ?', 'O', 'd'],
            ['Rex est un mammifère. Est-ce un chat ?', '?', 'r', 'Rex peut être un chien, un dauphin…'],
            ['Nemo n\'est pas un mammifère. Est-ce un chat ?', 'N', 'c'],
            ['Bulle n\'est pas un chat. Est-ce un mammifère ?', '?', 'i']
        ]),
        regle('Quand le feu est rouge, les voitures s\'arrêtent.', [
            ['Le feu est rouge. Les voitures sont-elles arrêtées ?', 'O', 'd'],
            ['Les voitures roulent. Le feu est-il rouge ?', 'N', 'c'],
            ['Les voitures sont arrêtées. Le feu est-il rouge ?', '?', 'r', 'Elles peuvent être arrêtées pour une autre raison : un bouchon, un piéton…'],
            ['Le feu est vert. Les voitures sont-elles arrêtées ?', '?', 'i']
        ]),
        regle('Si un élève a 20 au contrôle, il reçoit un autocollant.', [
            ['Malo a eu 20. Reçoit-il un autocollant ?', 'O', 'd'],
            ['Jade a reçu un autocollant. A-t-elle eu 20 ?', '?', 'r'],
            ['Enzo n\'a pas reçu d\'autocollant. A-t-il eu 20 ?', 'N', 'c'],
            ['Lina a eu 15. Reçoit-elle un autocollant ?', '?', 'i']
        ]),
        regle('Tous les joueurs de l\'équipe de basket mesurent plus d\'1,80 m.', [
            ['Yanis joue dans l\'équipe. Mesure-t-il plus d\'1,80 m ?', 'O', 'd'],
            ['Clara mesure 1,65 m. Joue-t-elle dans l\'équipe ?', 'N', 'c'],
            ['Adam mesure 1,90 m. Joue-t-il dans l\'équipe ?', '?', 'r'],
            ['Lou ne joue pas dans l\'équipe. Mesure-t-elle plus d\'1,80 m ?', '?', 'i']
        ]),
        regle('S\'il neige, le car scolaire ne passe pas.', [
            ['Il neige. Le car passe-t-il ?', 'N', 'd', 'La règle s\'applique directement : quand il neige, le car **ne** passe **pas**.'],
            ['Le car est passé ce matin. Neigeait-il ?', 'N', 'c'],
            ['Le car n\'est pas passé. Neigeait-il ?', '?', 'r', 'Le car peut ne pas passer pour une autre raison : une panne, une grève…'],
            ['Il ne neige pas. Le car passe-t-il ?', '?', 'i']
        ]),
        regle('Tous les poissons vivent dans l\'eau.', [
            ['Un animal est un poisson. Vit-il dans l\'eau ?', 'O', 'd'],
            ['Un animal vit dans l\'eau. Est-ce un poisson ?', '?', 'r', 'Il peut s\'agir d\'un dauphin, d\'une grenouille…'],
            ['Un animal ne vit pas dans l\'eau. Est-ce un poisson ?', 'N', 'c'],
            ['Un animal n\'est pas un poisson. Vit-il dans l\'eau ?', '?', 'i']
        ]),
        regle('Si on appuie sur l\'interrupteur, la lampe s\'allume.', [
            ['On appuie sur l\'interrupteur. La lampe est-elle allumée ?', 'O', 'd'],
            ['La lampe est éteinte. A-t-on appuyé sur l\'interrupteur ?', 'N', 'c'],
            ['La lampe est allumée. A-t-on appuyé sur l\'interrupteur ?', '?', 'r', 'Elle était peut-être déjà allumée, ou allumée par un autre interrupteur.'],
            ['On n\'a pas touché à l\'interrupteur. La lampe est-elle allumée ?', '?', 'i']
        ]),
        regle('Chaque fois que Noé joue aux jeux vidéo le soir, il se couche après minuit.', [
            ['Hier soir, Noé a joué aux jeux vidéo. S\'est-il couché après minuit ?', 'O', 'd'],
            ['Ce soir, Noé s\'est couché à 22 h. A-t-il joué aux jeux vidéo ?', 'N', 'c'],
            ['Samedi, Noé s\'est couché à 1 h du matin. A-t-il joué aux jeux vidéo ?', '?', 'r', 'Il a pu se coucher tard pour une autre raison : un film, une fête…'],
            ['Dimanche, Noé n\'a pas joué. S\'est-il couché après minuit ?', '?', 'i']
        ]),
        regle('Tous les élèves inscrits à l\'option théâtre restent le mercredi après-midi.', [
            ['Emma est inscrite à l\'option théâtre. Reste-t-elle le mercredi après-midi ?', 'O', 'd'],
            ['Paul part à midi le mercredi. Est-il inscrit à l\'option théâtre ?', 'N', 'c'],
            ['Sarah reste le mercredi après-midi. Est-elle inscrite à l\'option théâtre ?', '?', 'r', 'Elle peut rester pour l\'UNSS, une colle, le CDI…'],
            ['Liam n\'est pas inscrit à l\'option théâtre. Reste-t-il le mercredi après-midi ?', '?', 'i']
        ]),
        regle('Si le réservoir est vide, la voiture ne démarre pas.', [
            ['Le réservoir est vide. La voiture démarre-t-elle ?', 'N', 'd', 'La règle s\'applique directement : réservoir vide, la voiture **ne** démarre **pas**.'],
            ['La voiture a démarré. Le réservoir est-il vide ?', 'N', 'c'],
            ['La voiture ne démarre pas. Le réservoir est-il vide ?', '?', 'r', 'La panne peut venir d\'ailleurs : la batterie, par exemple.'],
            ['Le réservoir est plein. La voiture démarre-t-elle ?', '?', 'i']
        ]),
        regle('Tous les gâteaux de la boulangerie Dupont contiennent du beurre.', [
            ['Ce gâteau vient de chez Dupont. Contient-il du beurre ?', 'O', 'd'],
            ['Ce gâteau ne contient pas de beurre. Vient-il de chez Dupont ?', 'N', 'c'],
            ['Ce gâteau contient du beurre. Vient-il de chez Dupont ?', '?', 'r'],
            ['Ce gâteau vient d\'une autre boulangerie. Contient-il du beurre ?', '?', 'i']
        ]),
        regle('S\'il y a de l\'orage, le match est annulé.', [
            ['Il y a de l\'orage. Le match est-il annulé ?', 'O', 'd'],
            ['Le match a eu lieu. Y avait-il de l\'orage ?', 'N', 'c'],
            ['Le match est annulé. Y a-t-il de l\'orage ?', '?', 'r', 'Un match peut être annulé pour d\'autres raisons : un terrain gelé, des joueurs absents…'],
            ['Il fait beau. Le match est-il annulé ?', '?', 'i']
        ]),
        regle('Quand Maya est malade, elle reste chez elle.', [
            ['Maya est malade. Est-elle chez elle ?', 'O', 'd'],
            ['Maya est au lycée. Est-elle malade ?', 'N', 'c'],
            ['Maya est chez elle. Est-elle malade ?', '?', 'r', 'Elle peut être chez elle simplement parce que c\'est le week-end.'],
            ['Maya est en pleine forme. Est-elle chez elle ?', '?', 'i']
        ]),
        regle('Tous les élèves qui ont eu plus de 18 au contrôle avaient rendu leur DM.', [
            ['Ali a eu 19. Avait-il rendu son DM ?', 'O', 'd'],
            ['Léna n\'avait pas rendu son DM. A-t-elle eu plus de 18 ?', 'N', 'c'],
            ['Tim avait rendu son DM. A-t-il eu plus de 18 ?', '?', 'r'],
            ['Eva a eu 12. Avait-elle rendu son DM ?', '?', 'i']
        ]),
        regle('Quand un téléphone est à 0 % de batterie, il s\'éteint.', [
            ['Le téléphone de Kim est à 0 %. Est-il éteint ?', 'O', 'd'],
            ['Le téléphone de Rayan est allumé. Est-il à 0 % ?', 'N', 'c'],
            ['Le téléphone d\'Anna est éteint. Est-il à 0 % ?', '?', 'r', 'Anna a peut-être simplement éteint son téléphone.'],
            ['Le téléphone de Léo est à 50 %. Est-il éteint ?', '?', 'i']
        ]),
        regle('Tous les trains pour Paris partent du quai 2.', [
            ['Un train part pour Paris. Part-il du quai 2 ?', 'O', 'd'],
            ['Un train part du quai 5. Va-t-il à Paris ?', 'N', 'c'],
            ['Un train part du quai 2. Va-t-il à Paris ?', '?', 'r'],
            ['Un train va à Caen. Part-il du quai 2 ?', '?', 'i']
        ]),
        regle('Quand il fait plus de 30 °C, la piscine est ouverte.', [
            ['Il fait 32 °C. La piscine est-elle ouverte ?', 'O', 'd'],
            ['La piscine est fermée. Fait-il plus de 30 °C ?', 'N', 'c'],
            ['La piscine est ouverte. Fait-il plus de 30 °C ?', '?', 'r'],
            ['Il fait 20 °C. La piscine est-elle ouverte ?', '?', 'i']
        ]),
        regle('Tous les élèves du club robotique savent programmer en Python.', [
            ['Nour est au club robotique. Sait-elle programmer en Python ?', 'O', 'd'],
            ['Basile ne sait pas programmer en Python. Est-il au club robotique ?', 'N', 'c'],
            ['Iris sait programmer en Python. Est-elle au club robotique ?', '?', 'r'],
            ['Max n\'est pas au club robotique. Sait-il programmer en Python ?', '?', 'i']
        ]),
        regle('Si le chien aboie, c\'est que quelqu\'un sonne à la porte.', [
            ['Le chien aboie. Quelqu\'un sonne-t-il ?', 'O', 'd'],
            ['Personne ne sonne. Le chien aboie-t-il ?', 'N', 'c'],
            ['Quelqu\'un sonne. Le chien aboie-t-il ?', '?', 'r', 'Attention au sens de la règle : c\'est l\'aboiement qui garantit la sonnette, pas l\'inverse. Le chien dort peut-être !'],
            ['Le chien n\'aboie pas. Quelqu\'un sonne-t-il ?', '?', 'i']
        ]),
        regle('Toutes les pizzas du menu contiennent de la mozzarella.', [
            ['Ce plat est une pizza du menu. Contient-il de la mozzarella ?', 'O', 'd'],
            ['Ce plat ne contient pas de mozzarella. Est-ce une pizza du menu ?', 'N', 'c'],
            ['Ce plat contient de la mozzarella. Est-ce une pizza du menu ?', '?', 'r', 'Une salade ou des lasagnes peuvent aussi contenir de la mozzarella.'],
            ['Cette pizza n\'est pas au menu. Contient-elle de la mozzarella ?', '?', 'i']
        ]),
        regle('Si sa note est inférieure à 8, l\'élève va en remédiation.', [
            ['Lucie a eu 6. Va-t-elle en remédiation ?', 'O', 'd'],
            ['Tom ne va pas en remédiation. Sa note est-elle inférieure à 8 ?', 'N', 'c'],
            ['Zoé va en remédiation. Sa note est-elle inférieure à 8 ?', '?', 'r', 'Elle peut y aller aussi parce qu\'elle le souhaite.'],
            ['Hugo a eu 14. Va-t-il en remédiation ?', '?', 'i']
        ])
    );

    /* Tournures piégeuses : la règle « Si… alors… » est cachée */
    var BANQUE_DETECTIVE = [].concat(
        regle('Seuls les élèves qui ont rendu leur DM peuvent aller au CDI.', [
            ['Tom est au CDI. A-t-il rendu son DM ?', 'O', 'd', '« Seuls ceux qui ont rendu leur DM » : être au CDI **implique** d\'avoir rendu son DM.'],
            ['Zoé a rendu son DM. Est-elle au CDI ?', '?', 'r', 'Elle a le droit d\'y aller, mais elle peut très bien être ailleurs.'],
            ['Kylian n\'a pas rendu son DM. Est-il au CDI ?', 'N', 'c'],
            ['Alice n\'est pas au CDI. A-t-elle rendu son DM ?', '?', 'i']
        ]),
        regle('Aucun élève de la 2nde C n\'a son portable en cours.', [
            ['Mila est en 2nde C. A-t-elle son portable en cours ?', 'N', 'd', 'La règle cachée : « Si on est en 2nde C, alors on n\'a pas son portable en cours ».'],
            ['Théo a son portable en cours. Est-il en 2nde C ?', 'N', 'c'],
            ['Inès n\'a pas son portable en cours. Est-elle en 2nde C ?', '?', 'r'],
            ['Sacha est en 2nde B. A-t-il son portable en cours ?', '?', 'i']
        ]),
        regle('Il faut un billet pour entrer au concert.', [
            ['Ines est entrée au concert. A-t-elle un billet ?', 'O', 'd', 'La règle cachée : « Si on est entré, alors on a un billet ».'],
            ['Marc n\'a pas de billet. Est-il entré au concert ?', 'N', 'c'],
            ['Lola a un billet. Est-elle entrée au concert ?', '?', 'r', 'Le billet est **nécessaire**, pas **suffisant** : elle est peut-être restée chez elle.'],
            ['Bob n\'est pas entré au concert. A-t-il un billet ?', '?', 'i']
        ]),
        regle('On ne peut voter que si on a 18 ans ou plus.', [
            ['Jade a voté. A-t-elle 18 ans ou plus ?', 'O', 'd', 'La règle cachée : « Si on a voté, alors on a 18 ans ou plus ».'],
            ['Enzo a 16 ans. A-t-il voté ?', 'N', 'c'],
            ['Paul a 30 ans. A-t-il voté ?', '?', 'r', 'Il en a le droit, mais il n\'a peut-être pas voté.'],
            ['Lisa n\'a pas voté. A-t-elle moins de 18 ans ?', '?', 'i']
        ]),
        regle('Il suffit d\'appuyer sur le bouton rouge pour arrêter la machine.', [
            ['On a appuyé sur le bouton rouge. La machine est-elle arrêtée ?', 'O', 'd', 'La règle cachée : « Si on appuie sur le bouton rouge, alors la machine s\'arrête ».'],
            ['La machine tourne. A-t-on appuyé sur le bouton rouge ?', 'N', 'c'],
            ['La machine est arrêtée. A-t-on appuyé sur le bouton rouge ?', '?', 'r', 'Le bouton est **suffisant**, pas **nécessaire** : on a pu la débrancher.'],
            ['Personne n\'a touché au bouton rouge. La machine est-elle arrêtée ?', '?', 'i']
        ]),
        regle('Personne n\'entre dans le labo sans badge.', [
            ['Yasmine est dans le labo. A-t-elle un badge ?', 'O', 'd', 'La règle cachée : « Si on est entré dans le labo, alors on a un badge ».'],
            ['Karim n\'a pas de badge. Est-il dans le labo ?', 'N', 'c'],
            ['Lou a un badge. Est-elle dans le labo ?', '?', 'r'],
            ['Ben n\'est pas dans le labo. A-t-il un badge ?', '?', 'i']
        ]),
        regle('Pas de dessert pour ceux qui n\'ont pas fini leur assiette.', [
            ['Rose a eu un dessert. A-t-elle fini son assiette ?', 'O', 'c', 'Si elle n\'avait pas fini son assiette, elle n\'aurait pas eu de dessert : c\'est la **contraposée** de la règle.'],
            ['Gabin n\'a pas fini son assiette. A-t-il un dessert ?', 'N', 'd', 'La règle s\'applique directement : assiette pas finie, pas de dessert.'],
            ['Anaïs a fini son assiette. A-t-elle un dessert ?', '?', 'i', 'La règle ne dit rien de ceux qui ont fini : elle ne promet pas de dessert.'],
            ['Mathis n\'a pas de dessert. A-t-il fini son assiette ?', '?', 'r', 'Il n\'avait peut-être plus faim, ou il n\'aime pas le dessert du jour.']
        ]),
        regle('Tous ceux qui sont arrivés en retard ont été notés sur le cahier.', [
            ['Tim est arrivé en retard. Est-il noté sur le cahier ?', 'O', 'd'],
            ['Ella n\'est pas notée sur le cahier. Est-elle arrivée en retard ?', 'N', 'c'],
            ['Nils est noté sur le cahier. Est-il arrivé en retard ?', '?', 'r', 'On peut être noté sur le cahier pour une autre raison : un oubli de matériel, par exemple.'],
            ['Maé est arrivée à l\'heure. Est-elle notée sur le cahier ?', '?', 'i']
        ]),
        regle('Ma sœur ne sort jamais sans son écharpe.', [
            ['Ma sœur est dehors. A-t-elle son écharpe ?', 'O', 'd', 'La règle cachée : « Si elle sort, alors elle a son écharpe ».'],
            ['Son écharpe est accrochée au porte-manteau. Est-elle dehors ?', 'N', 'c'],
            ['Ma sœur porte son écharpe. Est-elle dehors ?', '?', 'r', 'Elle peut avoir froid à la maison !'],
            ['Ma sœur est à la maison. A-t-elle son écharpe ?', '?', 'i']
        ]),
        regle('Chaque fois qu\'il y a un contrôle, Romane révise la veille.', [
            ['Il y a un contrôle demain. Romane révise-t-elle ce soir ?', 'O', 'd'],
            ['Romane n\'a pas révisé hier soir. Y a-t-il un contrôle aujourd\'hui ?', 'N', 'c'],
            ['Romane révise ce soir. Y a-t-il un contrôle demain ?', '?', 'r', 'Elle peut réviser pour le plaisir… ou pour un DM.'],
            ['Il n\'y a pas de contrôle demain. Romane révise-t-elle ce soir ?', '?', 'i']
        ])
    );

    var MONDES = [
        /* ================= Monde 1 ================= */
        {
            id: 'm1', icone: '🧑‍🚀', titre: 'La logique de tous les jours',
            intro: 'Pas de calcul ici : seulement du bon sens… et un peu de rigueur.',
            carte: { titre: 'Si… alors…', texte: 'Règle « Si **P** alors **Q** ».\n• On sait que P est vrai : alors Q est vrai.\n• On sait que Q est faux : alors P est faux (c\'est la **contraposée**).\n• On sait que Q est vrai, ou que P est faux : **on ne peut pas savoir**.' },
            niveaux: [
                {
                    id: 'm1-cosmonautes', titre: 'Si… alors…', tirage: 10, banque: BANQUE_SI,
                    intro: 'Chaque question donne une **règle**. Réponds en t\'appuyant **seulement** sur elle : oui, non… ou on ne peut pas savoir. Chaque partie tire $10$ questions au hasard.'
                },
                {
                    id: 'm1-detective', titre: 'Le détective', tirage: 10, banque: BANQUE_DETECTIVE,
                    intro: 'Attention aux tournures : « seuls », « il faut », « il suffit », « aucun », « jamais sans »… Repère d\'abord la règle « Si… alors… » cachée.'
                },
                {
                    id: 'm1-proposition', titre: 'Proposition ou pas ?',
                    intro: 'Une **proposition mathématique** est une phrase qui affirme quelque chose. Elle est **binaire** : elle n\'a que deux valeurs possibles, **vrai** ou **faux** (comme $1$ ou $0$, allumé ou éteint). Jamais « un peu vrai », jamais les deux à la fois.\n⚠️ Attention, ce n\'est pas la « proposition » de la grammaire (un groupe de mots organisé autour d\'un verbe) ! « Ferme la porte ! » est une proposition en grammaire, mais **pas** une proposition mathématique : ce n\'est ni vrai ni faux.',
                    questions: [
                        { q: '« Ferme la porte ! »', rep: 'PROP', bonne: 'Pas une proposition', expl: 'C\'est un ordre : il n\'est ni vrai ni faux. En grammaire, c\'est pourtant une proposition : le mot n\'a pas le même sens en maths !' },
                        { q: '« $7$ est un nombre pair. »', rep: 'PROP', bonne: 'Proposition fausse', expl: '$7$ n\'est pas divisible par $2$.' },
                        { q: '« Rouen est en Normandie. »', rep: 'PROP', bonne: 'Proposition vraie', expl: 'C\'est une affirmation, et elle est vraie.' },
                        { q: '« Quelle heure est-il ? »', rep: 'PROP', bonne: 'Pas une proposition', expl: 'Une question n\'affirme rien.' },
                        { q: '« $3\\times 4=12$ »', rep: 'PROP', bonne: 'Proposition vraie', expl: 'Une égalité affirme quelque chose : ici, c\'est vrai.' },
                        { q: '« $2+2=5$ »', rep: 'PROP', bonne: 'Proposition fausse', expl: 'Une proposition peut être fausse : c\'est toujours une proposition.' },
                        { q: '« Tous les nombres entiers sont pairs. »', rep: 'PROP', bonne: 'Proposition fausse', expl: '$3$ est un entier qui n\'est pas pair : c\'est un **contre-exemple**.' },
                        { q: 'Une proposition peut-elle être **à la fois** vraie et fausse ?', rep: ['Oui', 'Non', 'Parfois'], bonne: 'Non',
                          expl: 'En mathématiques, un énoncé est **soit** vrai, **soit** faux. Jamais les deux.' }
                    ]
                },
                {
                    id: 'm1-negation', titre: 'Le contraire',
                    intro: 'La **négation** d\'une proposition affirme son contraire : exactement l\'une des deux est vraie.',
                    questions: [
                        { q: 'Quelle est la négation de « Le verre est plein » ?', rep: ['Le verre est vide', 'Le verre n\'est pas plein', 'Le verre est à moitié plein'], bonne: 'Le verre n\'est pas plein',
                          expl: '« Vide » est trop fort : un verre à moitié plein n\'est ni plein ni vide.' },
                        { q: 'Quelle est la négation de « Tous les élèves ont rendu leur DM » ?', rep: ['Aucun élève n\'a rendu son DM', 'Au moins un élève n\'a pas rendu son DM', 'Quelques élèves ont rendu leur DM'], bonne: 'Au moins un élève n\'a pas rendu son DM',
                          expl: 'Il suffit d\'**un seul** oubli pour que « tous » soit faux.' },
                        { q: 'Quelle est la négation de « Aucun élève n\'est absent » ?', rep: ['Tous les élèves sont absents', 'Au moins un élève est absent', 'Aucun élève n\'est présent'], bonne: 'Au moins un élève est absent',
                          expl: 'Un seul absent suffit à rendre « aucun absent » faux.' },
                        { q: 'Quelle est la négation de « Léo a plus de 15 ans » ?', rep: ['Léo a moins de 15 ans', 'Léo a 15 ans ou moins', 'Léo a exactement 15 ans'], bonne: 'Léo a 15 ans ou moins',
                          expl: 'Il ne faut pas oublier le cas où Léo a exactement 15 ans.' },
                        { q: 'Quelle est la négation de « Il pleut **et** il fait froid » ?', rep: ['Il ne pleut pas et il ne fait pas froid', 'Il ne pleut pas ou il ne fait pas froid', 'Il fait beau et chaud'], bonne: 'Il ne pleut pas ou il ne fait pas froid',
                          expl: 'Pour que « pluie et froid » soit faux, il suffit qu\'**une** des deux choses manque.' },
                        { q: 'Quelle est la négation de « Au moins un élève a eu 20 » ?', rep: ['Tous les élèves ont eu 20', 'Aucun élève n\'a eu 20', 'Un élève n\'a pas eu 20'], bonne: 'Aucun élève n\'a eu 20',
                          expl: '« Au moins un » est faux seulement s\'il n\'y en a **aucun**.' },
                        { q: 'Quelle est la négation de « Il ne pleut pas » ?', rep: ['Il pleut', 'Il ne pleut pas', 'Il neige'], bonne: 'Il pleut',
                          expl: 'Le contraire du contraire, c\'est la proposition de départ.' }
                    ]
                },
                {
                    id: 'm1-et-ou', titre: 'Fromage ou dessert ?',
                    intro: 'En mathématiques, « **A ou B** » est vrai dès que **au moins l\'un** des deux est vrai (éventuellement les deux). « **A et B** » est vrai seulement si **les deux** sont vrais.',
                    questions: [
                        { q: 'En maths, « A ou B » est vrai quand…', rep: ['exactement l\'un des deux est vrai', 'au moins l\'un des deux est vrai', 'les deux sont vrais'], bonne: 'au moins l\'un des deux est vrai',
                          expl: 'Contrairement au menu du restaurant (« fromage ou dessert », pas les deux), le « ou » des maths accepte les deux à la fois.' },
                        { q: '« $4$ est pair **ou** $4$ est positif. »', rep: 'VF', bonne: 'Vrai', expl: 'Les deux sont vrais, donc le « ou » est vrai.' },
                        { q: '« $3$ est pair **ou** $3$ est négatif. »', rep: 'VF', bonne: 'Faux', expl: 'Aucun des deux n\'est vrai.' },
                        { q: '« $5$ est impair **et** $5>10$. »', rep: 'VF', bonne: 'Faux', expl: '$5>10$ est faux : le « et » est faux.' },
                        { q: '« $2^2=4$ **et** $3^2=9$. »', rep: 'VF', bonne: 'Vrai', expl: 'Les deux égalités sont vraies.' },
                        { contexte: '**Pour avoir son permis, il faut réussir le code et la conduite.**', q: 'Mia a réussi le code, mais pas la conduite. A-t-elle son permis ?', rep: 'ONP', bonne: 'Non',
                          expl: 'Il faut **les deux**.' },
                        { contexte: '**Le musée est gratuit pour les moins de 12 ans ou les plus de 65 ans.**', q: 'Lucas a 10 ans. L\'entrée est-elle gratuite pour lui ?', rep: 'ONP', bonne: 'Oui',
                          expl: 'Une seule des deux conditions suffit.' },
                        { contexte: '**Le musée est gratuit pour les moins de 12 ans ou les plus de 65 ans.**', q: 'Sa mère a 40 ans. L\'entrée est-elle gratuite pour elle ?', rep: 'ONP', bonne: 'Non',
                          expl: 'Elle ne remplit aucune des deux conditions.' }
                    ]
                },
                {
                    id: 'm1-necessaire', titre: 'Nécessaire ou suffisant ?',
                    intro: 'Si « P $\\Longrightarrow$ Q » : P est une condition **suffisante** pour avoir Q, et Q est une condition **nécessaire** pour avoir P.',
                    questions: [
                        { q: 'Pour voter en France, avoir 18 ans est une condition…', rep: ['nécessaire mais pas suffisante', 'suffisante mais pas nécessaire', 'nécessaire et suffisante'], bonne: 'nécessaire mais pas suffisante',
                          expl: 'Sans 18 ans, on ne vote pas. Mais il faut aussi être de nationalité française et inscrit sur les listes.' },
                        { q: 'Pour être en Normandie, être à Rouen est une condition…', rep: ['nécessaire mais pas suffisante', 'suffisante mais pas nécessaire', 'nécessaire et suffisante'], bonne: 'suffisante mais pas nécessaire',
                          expl: 'Être à Rouen suffit. Mais on peut être en Normandie sans être à Rouen (au Havre par exemple).' },
                        { q: 'Pour qu\'un nombre entier soit divisible par $4$, être pair est une condition…', rep: ['nécessaire mais pas suffisante', 'suffisante mais pas nécessaire', 'nécessaire et suffisante'], bonne: 'nécessaire mais pas suffisante',
                          expl: 'Un multiple de $4$ est toujours pair, mais $6$ est pair sans être divisible par $4$.' },
                        { q: 'Pour qu\'un nombre entier soit divisible par $10$, se terminer par $0$ est une condition…', rep: ['nécessaire mais pas suffisante', 'suffisante mais pas nécessaire', 'nécessaire et suffisante'], bonne: 'nécessaire et suffisante',
                          expl: 'Les deux phrases disent la même chose : elles sont **équivalentes**.' },
                        { q: 'Pour être un vélo, avoir des roues est une condition…', rep: ['nécessaire mais pas suffisante', 'suffisante mais pas nécessaire', 'nécessaire et suffisante'], bonne: 'nécessaire mais pas suffisante',
                          expl: 'Tous les vélos ont des roues, mais une voiture aussi !' },
                        { q: '« Si je suis à Paris, alors je suis en France » est vraie. Sa **réciproque**, « Si je suis en France, alors je suis à Paris », est…', rep: 'VF', bonne: 'Faux',
                          expl: 'On peut être en France sans être à Paris. Une implication vraie peut avoir une réciproque fausse.' }
                    ]
                }
            ]
        },

        /* ================= Monde 2 ================= */
        {
            id: 'm2', icone: '🔢', titre: 'Les ensembles de nombres',
            intro: '$\\mathbb{N}\\subset\\mathbb{Z}\\subset\\mathbb{D}\\subset\\mathbb{Q}\\subset\\mathbb{R}$ : des ensembles rangés comme des poupées russes.',
            carte: { titre: 'Le contre-exemple', texte: 'Des exemples qui marchent **ne prouvent pas** qu\'un énoncé est vrai.\nUn **seul** exemple qui ne marche pas suffit à prouver qu\'il est faux : c\'est un **contre-exemple**.' },
            niveaux: [
                {
                    id: 'm2-ou-habite', titre: 'Où habite ce nombre ?',
                    intro: 'Pour chaque nombre, choisis le **plus petit** ensemble auquel il appartient.',
                    questions: [
                        { q: '$-7$', rep: 'ENS', bonne: '$\\mathbb{Z}$', expl: 'Entier négatif : il est dans $\\mathbb{Z}$, pas dans $\\mathbb{N}$.' },
                        { q: '$\\sqrt{16}$', rep: 'ENS', bonne: '$\\mathbb{N}$', expl: '$\\sqrt{16}=4$, un entier naturel.' },
                        { q: '$\\dfrac{3}{4}$', rep: 'ENS', bonne: '$\\mathbb{D}$', expl: '$\\dfrac{3}{4}=0{,}75$ : un nombre décimal.' },
                        { q: '$\\dfrac{1}{3}$', rep: 'ENS', bonne: '$\\mathbb{Q}$', expl: '$\\dfrac{1}{3}=0{,}333\\ldots$ ne s\'arrête jamais : rationnel, pas décimal.' },
                        { q: '$\\dfrac{-12}{4}$', rep: 'ENS', bonne: '$\\mathbb{Z}$', expl: '$\\dfrac{-12}{4}=-3$ : un entier relatif, même s\'il est écrit en fraction.' },
                        { q: '$\\pi$', rep: 'ENS', bonne: '$\\mathbb{R}$', expl: '$\\pi$ n\'est pas un quotient d\'entiers : il n\'est pas rationnel.' },
                        { q: '$\\sqrt{2}$', rep: 'ENS', bonne: '$\\mathbb{R}$', expl: '$\\sqrt{2}$ n\'est pas rationnel (on le démontrera en classe).' },
                        { q: '$0$', rep: 'ENS', bonne: '$\\mathbb{N}$', expl: '$0$ est un entier naturel.' }
                    ]
                },
                {
                    id: 'm2-appartient', titre: 'Dedans ou dehors ?',
                    questions: [
                        { q: '$-3\\in\\mathbb{N}$', rep: 'VF', bonne: 'Faux', expl: '$\\mathbb{N}$ ne contient que les entiers positifs ou nuls.' },
                        { q: '$\\dfrac{1}{3}\\in\\mathbb{D}$', rep: 'VF', bonne: 'Faux', expl: 'Son écriture décimale ne s\'arrête pas.' },
                        { q: '$\\sqrt{9}\\in\\mathbb{Z}$', rep: 'VF', bonne: 'Vrai', expl: '$\\sqrt{9}=3$.' },
                        { q: '$2{,}5\\in\\mathbb{Q}$', rep: 'VF', bonne: 'Vrai', expl: '$2{,}5=\\dfrac{5}{2}$ : tout décimal est rationnel.' },
                        { q: '$\\pi=\\dfrac{22}{7}$', rep: 'VF', bonne: 'Faux', expl: '$\\dfrac{22}{7}\\approx 3{,}1429$ n\'est qu\'une **valeur approchée** de $\\pi\\approx 3{,}1416$.' },
                        { q: '$\\mathbb{N}\\subset\\mathbb{Z}$', rep: 'VF', bonne: 'Vrai', expl: 'Tout entier naturel est un entier relatif.' },
                        { q: '$\\dfrac{7}{5}\\in\\mathbb{D}$', rep: 'VF', bonne: 'Vrai', expl: '$\\dfrac{7}{5}=1{,}4$.' }
                    ]
                },
                {
                    id: 'm2-poupees', titre: 'Poupées russes',
                    questions: [
                        { q: '« Si $n\\in\\mathbb{N}$, alors $n\\in\\mathbb{Z}$. »', rep: 'VF', bonne: 'Vrai', expl: '$\\mathbb{N}$ est inclus dans $\\mathbb{Z}$.' },
                        { q: 'Sa réciproque : « Si $n\\in\\mathbb{Z}$, alors $n\\in\\mathbb{N}$. »', rep: 'VF', bonne: 'Faux', expl: 'Il existe des entiers relatifs négatifs.' },
                        { q: 'Quel nombre est un **contre-exemple** à « Si $n\\in\\mathbb{Z}$, alors $n\\in\\mathbb{N}$ » ?', rep: ['$-3$', '$3$', '$0$', '$\\dfrac{1}{2}$'], bonne: '$-3$',
                          expl: 'Il faut un nombre qui vérifie la condition ($n\\in\\mathbb{Z}$) mais pas la conclusion ($n\\notin\\mathbb{N}$). $\\dfrac{1}{2}$ ne convient pas : il n\'est même pas dans $\\mathbb{Z}$.' },
                        { q: '« Tout nombre décimal est rationnel. »', rep: 'VF', bonne: 'Vrai', expl: 'Un décimal s\'écrit $\\dfrac{a}{10^n}$, un quotient d\'entiers.' },
                        { q: 'Quel nombre est un contre-exemple à « Tout nombre rationnel est décimal » ?', rep: ['$\\dfrac{1}{3}$', '$\\dfrac{1}{2}$', '$0{,}5$', '$2$'], bonne: '$\\dfrac{1}{3}$',
                          expl: '$\\dfrac{1}{3}$ est rationnel, mais pas décimal. Les autres sont décimaux.' },
                        { q: 'Quel symbole placer entre « $x\\in\\mathbb{N}$ » et « $x\\in\\mathbb{R}$ » (dans cet ordre) ?', rep: 'SYMB', bonne: IMP,
                          expl: 'Un entier naturel est un réel, mais un réel (comme $\\pi$) n\'est pas forcément un entier naturel.' }
                    ]
                },
                {
                    id: 'm2-contre-exemples', titre: 'Chasseur de contre-exemples',
                    intro: 'Chaque affirmation est **fausse**. Trouve le contre-exemple qui le prouve.',
                    questions: [
                        { q: '« Le carré d\'un nombre est toujours plus grand que ce nombre. »', rep: ['$2$', '$0{,}5$', '$3$', '$10$'], bonne: '$0{,}5$', expl: '$0{,}5^2=0{,}25$, qui est plus petit que $0{,}5$.' },
                        { q: '« Un nombre pair est toujours un multiple de $4$. »', rep: ['$8$', '$12$', '$6$', '$16$'], bonne: '$6$', expl: '$6$ est pair, mais pas multiple de $4$.' },
                        { q: '« La somme de deux nombres impairs est impaire. »', rep: ['$2+4$', '$3+5$', '$1+2$'], bonne: '$3+5$',
                          expl: '$3$ et $5$ sont impairs et $3+5=8$ est pair. ($2+4$ et $1+2$ ne sont pas des sommes de deux impairs.)' },
                        { q: '« Si $a<b$, alors $a^2<b^2$. »', rep: ['$a=1$ et $b=2$', '$a=-3$ et $b=1$', '$a=0$ et $b=5$'], bonne: '$a=-3$ et $b=1$', expl: '$-3<1$, mais $(-3)^2=9$ n\'est pas plus petit que $1^2=1$.' },
                        { q: '« Diviser un nombre le rend toujours plus petit. »', rep: ['$6\\div 2$', '$6\\div 0{,}5$', '$10\\div 5$'], bonne: '$6\\div 0{,}5$', expl: '$6\\div 0{,}5=12$, qui est plus grand que $6$.' },
                        { q: '« Un nombre premier est toujours impair. »', rep: ['$2$', '$3$', '$7$', '$9$'], bonne: '$2$', expl: '$2$ est premier et pair. ($9$ est impair, mais il n\'est pas premier.)' },
                        { q: '« $\\sqrt{a+b}=\\sqrt{a}+\\sqrt{b}$ pour tous nombres positifs $a$ et $b$. »', rep: ['$a=0$ et $b=4$', '$a=9$ et $b=16$', '$a=0$ et $b=0$'], bonne: '$a=9$ et $b=16$',
                          expl: '$\\sqrt{9+16}=\\sqrt{25}=5$, alors que $\\sqrt{9}+\\sqrt{16}=3+4=7$.' }
                    ]
                },
                {
                    id: 'm2-intervalles', titre: 'Intervalles',
                    questions: [
                        { q: '« Si $x\\in[2\\,;5]$, alors $x\\geqslant 1$. »', rep: 'VF', bonne: 'Vrai', expl: 'Tout nombre de $[2\\,;5]$ est au moins égal à $2$, donc à $1$.' },
                        { q: 'Quel nombre est un contre-exemple à la réciproque « Si $x\\geqslant 1$, alors $x\\in[2\\,;5]$ » ?', rep: ['$3$', '$7$', '$4{,}5$'], bonne: '$7$', expl: '$7\\geqslant 1$, mais $7\\notin[2\\,;5]$.' },
                        { q: 'Quelle est la négation de « $x\\geqslant 1$ » ?', rep: ['$x\\leqslant 1$', '$x<1$', '$x>1$', '$x\\leqslant -1$'], bonne: '$x<1$', expl: '$x=1$ vérifie $x\\geqslant 1$ : il ne doit pas vérifier la négation.' },
                        { q: 'Quelle est la négation de « $x\\in[0\\,;3]$ » ?', rep: ['$x<0$ ou $x>3$', '$x<0$ et $x>3$', '$x\\in\\,]0\\,;3[$'], bonne: '$x<0$ ou $x>3$',
                          expl: 'Ne pas être dans l\'intervalle, c\'est être à gauche **ou** à droite. Un nombre ne peut pas être à la fois $<0$ et $>3$.' },
                        { q: '« Si $x>3$, alors $x>5$. »', rep: 'VF', bonne: 'Faux', expl: 'Contre-exemple : $x=4$.' },
                        { q: 'Quel symbole placer entre « $x>5$ » et « $x>3$ » (dans cet ordre) ?', rep: 'SYMB', bonne: IMP, expl: 'Un nombre plus grand que $5$ est plus grand que $3$ ; l\'inverse est faux ($4$).' }
                    ]
                }
            ]
        },

        /* ================= Monde 3 ================= */
        {
            id: 'm3', icone: '🧮', titre: 'Algèbre et équations',
            intro: '$\\Longrightarrow$ ou $\\Longleftrightarrow$ ? Dans une résolution, ce n\'est pas un détail.',
            carte: { titre: 'Réciproque et équivalence', texte: 'La **réciproque** de « Si P alors Q » est « Si Q alors P ». Elle peut être fausse !\nQuand les deux sont vraies, P et Q sont **équivalentes** : on écrit P $\\Longleftrightarrow$ Q (« si et seulement si »).' },
            niveaux: [
                {
                    id: 'm3-carre', titre: 'Le piège du carré',
                    questions: [
                        { q: '« Si $x=2$, alors $x^2=4$. »', rep: 'VF', bonne: 'Vrai', expl: '$2^2=4$.' },
                        { q: 'Sa réciproque : « Si $x^2=4$, alors $x=2$. »', rep: 'VF', bonne: 'Faux', expl: 'Contre-exemple : $x=-2$, car $(-2)^2=4$.' },
                        { q: '« $x^2=9 \\Longleftrightarrow x=3$ »', rep: 'VF', bonne: 'Faux', expl: '$x=-3$ vérifie aussi $x^2=9$.' },
                        { q: '« $x^2=9 \\Longleftrightarrow x=3$ ou $x=-3$ »', rep: 'VF', bonne: 'Vrai', expl: 'Ce sont exactement les deux solutions.' },
                        { q: '« Si $x>0$ et $y>0$, alors $xy>0$. »', rep: 'VF', bonne: 'Vrai', expl: 'Le produit de deux positifs est positif.' },
                        { q: 'Quel couple est un contre-exemple à la réciproque « Si $xy>0$, alors $x>0$ et $y>0$ » ?', rep: ['$x=-1$ et $y=-1$', '$x=1$ et $y=2$', '$x=-1$ et $y=2$'], bonne: '$x=-1$ et $y=-1$',
                          expl: '$(-1)\\times(-1)=1>0$, alors que $x$ et $y$ sont négatifs.' }
                    ]
                },
                {
                    id: 'm3-symboles', titre: '⟹ ou ⟺ ?',
                    intro: 'Choisis le symbole le plus précis entre les deux propositions, lues dans l\'ordre.',
                    questions: [
                        { q: '$x+4=10 \\quad\\ldots\\quad x=6$', rep: 'SYMB', bonne: EQU, expl: 'On passe de l\'un à l\'autre en soustrayant ou en ajoutant $4$ : c\'est la règle 1.' },
                        { q: '$x=-1 \\quad\\ldots\\quad x^2=1$', rep: 'SYMB', bonne: IMP, expl: 'Si $x^2=1$, $x$ peut aussi valoir $1$.' },
                        { q: '$x(x-2)=0 \\quad\\ldots\\quad x=2$', rep: 'SYMB', bonne: REC, expl: 'Si $x=2$, le produit est nul. Mais le produit est aussi nul pour $x=0$.' },
                        { q: '$-2x>6 \\quad\\ldots\\quad x<-3$', rep: 'SYMB', bonne: EQU, expl: 'On divise par $-2$ (négatif) en changeant le sens : c\'est la règle 5.' },
                        { q: '$x<1 \\quad\\ldots\\quad x<5$', rep: 'SYMB', bonne: IMP, expl: 'Un nombre plus petit que $1$ est plus petit que $5$ ; mais $3<5$ et $3$ n\'est pas plus petit que $1$.' },
                        { q: '$3x=12 \\quad\\ldots\\quad x=4$', rep: 'SYMB', bonne: EQU, expl: 'On divise par $3$ (non nul) : c\'est la règle 2.' }
                    ]
                },
                {
                    id: 'm3-erreur', titre: 'Trouve l\'erreur',
                    intro: 'Chaque résolution peut contenir une erreur. Repère la ligne fausse… ou dis qu\'il n\'y en a pas.',
                    questions: [
                        { contexte: 'Résoudre $-3x+2<8$.\nLigne 1 : $-3x<6$\nLigne 2 : $x<-2$', q: 'Où est l\'erreur ?', rep: ['Ligne 1', 'Ligne 2', 'Aucune erreur'], bonne: 'Ligne 2',
                          expl: 'On divise par $-3$, un nombre **négatif** : il faut changer le sens de l\'inégalité. $x>-2$.' },
                        { contexte: 'Résoudre $x^2=25$.\nLigne 1 : $x=\\sqrt{25}$\nLigne 2 : $x=5$', q: 'Où est l\'erreur ?', rep: ['Ligne 1', 'Ligne 2', 'Aucune erreur'], bonne: 'Ligne 1',
                          expl: 'On oublie la solution négative : $x^2=25 \\Longleftrightarrow x=5$ ou $x=-5$.' },
                        { contexte: 'Résoudre $2(x+3)=10$.\nLigne 1 : $2x+3=10$\nLigne 2 : $x=3{,}5$', q: 'Où est l\'erreur ?', rep: ['Ligne 1', 'Ligne 2', 'Aucune erreur'], bonne: 'Ligne 1',
                          expl: 'On distribue le $2$ aux **deux** termes : $2x+6=10$, donc $x=2$.' },
                        { contexte: 'Résoudre $5x-1=9$.\nLigne 1 : $5x=10$\nLigne 2 : $x=2$', q: 'Où est l\'erreur ?', rep: ['Ligne 1', 'Ligne 2', 'Aucune erreur'], bonne: 'Aucune erreur',
                          expl: 'On ajoute $1$, puis on divise par $5$ : tout est juste.' },
                        { contexte: 'Résoudre $\\dfrac{x}{2}=4$.\nLigne 1 : $x=4\\div 2$\nLigne 2 : $x=2$', q: 'Où est l\'erreur ?', rep: ['Ligne 1', 'Ligne 2', 'Aucune erreur'], bonne: 'Ligne 1',
                          expl: 'On multiplie les deux membres par $2$ : $x=8$.' },
                        { contexte: 'Résoudre $x^2=3x$.\nLigne 1 : je divise les deux membres par $x$\nLigne 2 : $x=3$', q: 'Où est l\'erreur ?', rep: ['Ligne 1', 'Ligne 2', 'Aucune erreur'], bonne: 'Ligne 1',
                          expl: 'On ne peut diviser que par un nombre **non nul**, et $x$ peut valoir $0$ : on perd la solution $0$. Les solutions sont $0$ et $3$.' }
                    ]
                },
                {
                    id: 'm3-parite', titre: 'Pair, impair',
                    intro: 'Un entier pair s\'écrit $2k$, un entier impair $2k+1$, avec $k$ entier.',
                    questions: [
                        { q: '« Si $n$ est pair, alors $n^2$ est pair. »', rep: 'VF', bonne: 'Vrai', expl: 'Si $n=2k$, alors $n^2=4k^2=2\\times(2k^2)$ : c\'est pair.' },
                        { q: '« La somme de deux nombres pairs est paire. »', rep: 'VF', bonne: 'Vrai', expl: '$2k+2k\'=2(k+k\')$.' },
                        { q: '« Le produit de deux nombres impairs est pair. »', rep: 'VF', bonne: 'Faux', expl: 'Contre-exemple : $3\\times 5=15$.' },
                        { q: '« Si $n$ est un multiple de $6$, alors $n$ est pair. »', rep: 'VF', bonne: 'Vrai', expl: '$n=6k=2\\times(3k)$.' },
                        { q: 'Et la réciproque : « Si $n$ est pair, alors $n$ est un multiple de $6$ » ?', rep: 'VF', bonne: 'Faux', expl: 'Contre-exemple : $4$.' },
                        { q: '« De deux entiers consécutifs $n$ et $n+1$, l\'un des deux est pair. »', rep: 'VF', bonne: 'Vrai', expl: 'Pairs et impairs se suivent en alternance.' },
                        { type: 'ordre', q: 'Remets dans l\'ordre la démonstration de : « La somme de deux nombres pairs est paire ».',
                          etapes: ['Soient $a$ et $b$ deux nombres pairs.', 'Il existe deux entiers $k$ et $k\'$ tels que $a=2k$ et $b=2k\'$.', 'Alors $a+b=2k+2k\'=2(k+k\')$.', 'Comme $k+k\'$ est un entier, $a+b$ est pair.'],
                          expl: 'On part des hypothèses, on les traduit en calcul, on calcule, puis on conclut.' }
                    ]
                }
            ]
        },

        /* ================= Monde 4 ================= */
        {
            id: 'm4', icone: '📐', titre: 'Géométrie',
            intro: 'Démontrer en géométrie : une figure ne prouve rien, les propriétés si.',
            carte: { titre: 'La contraposée', texte: 'La **contraposée** de « Si P alors Q » est « Si (non Q) alors (non P) ».\nElle est **toujours** vraie quand l\'implication est vraie.\nExemple : si $BC^2\\neq AB^2+AC^2$, alors $ABC$ n\'est pas rectangle en $A$.' },
            niveaux: [
                {
                    id: 'm4-milieu', titre: 'Le milieu', tirage: 10, banque: avec('$A$ et $B$ sont deux points distincts, $K$ est un point du plan.', [
                        // th : thème ; deux questions qui se suivent n'ont pas le même (voir « alterner »)
                        { th: 'egal', q: 'Si $K$ est le milieu de $[AB]$, alors $KA=KB$.', rep: 'VF', bonne: 'Vrai', expl: 'C\'est la définition du milieu.', figureExpl: F_MILIEU },
                        { th: 'egal', q: 'Si $KA=KB$, alors $K$ est le milieu de $[AB]$.', rep: 'VF', bonne: 'Faux', expl: 'Tout point de la **médiatrice** de $[AB]$ vérifie $KA=KB$, mais un seul est le milieu.', figureExpl: F_MEDIATRICE },
                        { th: 'egal', q: 'Si $KA\\neq KB$, alors $K$ n\'est pas le milieu de $[AB]$.', rep: 'VF', bonne: 'Vrai', expl: 'C\'est la **contraposée** de « si $K$ est le milieu de $[AB]$, alors $KA=KB$ » : elle est vraie aussi.', figureExpl: F_SUR_SEGMENT },
                        { th: 'egal', q: 'Si $K$ n\'est pas le milieu de $[AB]$, alors $KA\\neq KB$.', rep: 'VF', bonne: 'Faux', expl: 'Un point de la **médiatrice** peut vérifier $KA=KB$ sans être le milieu.', figureExpl: F_MEDIATRICE },
                        { th: 'egal', q: 'Quel symbole mettre ?\n$KA=KB$ … $K$ est le milieu de $[AB]$', rep: 'SYMB', bonne: REC, expl: 'Le milieu donne $KA=KB$, mais $KA=KB$ ne donne pas le milieu : seule la flèche vers la gauche est vraie.', figureExpl: F_MEDIATRICE },
                        { th: 'somme', q: 'Si $K$ est le milieu de $[AB]$, alors $KA+KB=AB$.', rep: 'VF', bonne: 'Vrai', expl: 'Le milieu est sur le segment $[AB]$.', figureExpl: F_MILIEU },
                        { th: 'somme', q: 'Si $KA+KB=AB$, alors $K$ est le milieu de $[AB]$.', rep: 'VF', bonne: 'Faux', expl: '$KA+KB=AB$ signifie seulement que $K\\in[AB]$ : $K$ peut être n\'importe où sur le segment.', figureExpl: F_SUR_SEGMENT },
                        { th: 'somme', q: 'Si $KA+KB=AB$, alors $K\\in[AB]$.', rep: 'VF', bonne: 'Vrai', expl: 'Hors du segment, on fait un détour : $KA+KB>AB$ (inégalité triangulaire).', figureExpl: F_DETOUR },
                        { th: 'somme', q: 'Quel symbole mettre ?\n$K\\in[AB]$ … $KA+KB=AB$', rep: 'SYMB', bonne: EQU, expl: 'Sur le segment, les longueurs s\'ajoutent ; hors du segment, on fait un détour. Les deux sens sont vrais.', figureExpl: F_DETOUR },
                        { th: 'condition', q: 'Pour que $K$ soit le milieu de $[AB]$, avoir $KA=KB$ est une condition…', rep: NS, bonne: 'nécessaire mais pas suffisante', expl: 'Le milieu vérifie toujours $KA=KB$, mais les autres points de la médiatrice aussi.', figureExpl: F_MEDIATRICE },
                        { th: 'condition', q: 'Pour que $K$ soit le milieu de $[AB]$, avoir $K\\in[AB]$ **et** $KA=KB$ est une condition…', rep: NS, bonne: 'nécessaire et suffisante', expl: 'Sur le segment **et** à égale distance : seul le milieu convient.', figureExpl: F_MILIEU },
                        { th: 'condition', q: 'Pour que $K$ appartienne à $[AB]$, être le milieu de $[AB]$ est une condition…', rep: NS, bonne: 'suffisante mais pas nécessaire', expl: 'Le milieu est sur le segment, mais un point du segment n\'est pas forcément le milieu.', figureExpl: F_SUR_SEGMENT },
                        { th: 'moitie', q: 'Si $AB=2\\,AK$, alors $K$ est le milieu de $[AB]$.', rep: 'VF', bonne: 'Faux', expl: '$K$ peut être n\'importe où sur le cercle de centre $A$ et de rayon $\\dfrac{AB}{2}$.', figureExpl: F_CERCLE },
                        { th: 'moitie', q: 'Si $A$, $B$, $K$ sont alignés et $AB=2\\,AK$, alors $K$ est le milieu de $[AB]$.', rep: 'VF', bonne: 'Faux', expl: '$K$ peut être de l\'autre côté de $A$, **hors** du segment $[AB]$.', figureExpl: F_DEHORS },
                        { th: 'moitie', q: 'Si $A$, $B$, $K$ sont alignés et $KA=KB$, alors $K$ est le milieu de $[AB]$.', rep: 'VF', bonne: 'Vrai', expl: 'Sur la droite $(AB)$, un seul point est à égale distance de $A$ et de $B$ : le milieu.', figureExpl: F_MILIEU },
                        { th: 'valeurs', q: '$AB=10$ et $KA=5$. $K$ est-il le milieu de $[AB]$ ?', rep: 'ONP', bonne: 'On ne peut pas savoir', expl: 'On ne connaît pas $KB$ : $K$ peut être n\'importe où sur le cercle de centre $A$ et de rayon $5$.', figureExpl: F_CERCLE },
                        { th: 'valeurs', q: '$AB=10$, $KA=5$ et $KB=5$. $K$ est-il le milieu de $[AB]$ ?', rep: 'ONP', bonne: 'Oui', expl: '$KA+KB=10=AB$, donc $K\\in[AB]$. De plus $KA=KB$ : $K$ est le milieu.', figureExpl: F_MILIEU },
                        { th: 'valeurs', q: '$AB=10$, $KA=6$ et $KB=6$. $K$ est-il le milieu de $[AB]$ ?', rep: 'ONP', bonne: 'Non', expl: '$KA+KB=12\\neq 10$ : $K$ n\'est pas sur $[AB]$. Il est seulement sur la médiatrice.', figureExpl: F_MEDIATRICE },
                        { th: 'valeurs', q: '$KA=5$ et $KB=5$. $K$ est-il le milieu de $[AB]$ ?', rep: 'ONP', bonne: 'On ne peut pas savoir', expl: 'Tout dépend de $AB$ : c\'est le milieu si $AB=10$, pas si $AB=8$.', figureExpl: F_MEDIATRICE },
                        { th: 'autre', q: 'Quel symbole mettre ?\n$B$ est le symétrique de $A$ par rapport à $K$ … $K$ est le milieu de $[AB]$', rep: 'SYMB', bonne: EQU, expl: 'C\'est la définition de la symétrie centrale : les deux phrases disent la même chose.', figureExpl: F_MILIEU },
                        { th: 'autre', q: 'Si $A$ et $B$ sont sur un même cercle de centre $K$, alors $K$ est le milieu de $[AB]$.', rep: 'VF', bonne: 'Faux', expl: 'On sait seulement que $KA=KB$ (deux rayons). Il faudrait que $[AB]$ soit un **diamètre**.', figureExpl: F_MEDIATRICE },
                        { th: 'autre', q: 'Quel symbole mettre ?\n$K$ est sur la médiatrice de $[AB]$ … $KA=KB$', rep: 'SYMB', bonne: EQU, expl: 'La médiatrice est l\'ensemble de **tous** les points à égale distance de $A$ et de $B$.', figureExpl: F_MEDIATRICE }
                    ])
                },
                {
                    id: 'm4-quadrilateres', titre: 'Quadrilatères',
                    questions: [
                        { q: 'Tout carré est un rectangle.', rep: 'VF', bonne: 'Vrai', expl: 'Un carré a quatre angles droits.',
                          figureExpl: plus(CARRE, { droit: ['DAB', 'ABC', 'BCD', 'CDA'], egaux: [['AB', 'BC', 'CD', 'DA']], alt: 'Carré ABCD : quatre angles droits et quatre côtés égaux' }) },
                        { q: 'Tout rectangle est un carré.', rep: 'VF', bonne: 'Faux', expl: 'Un rectangle de $2$ cm sur $5$ cm n\'est pas un carré.',
                          figureExpl: fig({ pts: { A: [25, 150], B: [255, 150], C: [255, 58], D: [25, 58] }, segs: ['AB', 'BC', 'CD', 'DA'], droit: ['DAB', 'ABC', 'BCD', 'CDA'], cotes: [['AB', '5 cm'], ['BC', '2 cm']], alt: 'Rectangle ABCD de 5 cm sur 2 cm : ce n’est pas un carré' }) },
                        { q: 'Tout losange est un parallélogramme.', rep: 'VF', bonne: 'Vrai', expl: 'Ses côtés opposés sont parallèles.',
                          figureExpl: plus(LOSANGE, { alt: 'Losange ABCD : quatre côtés égaux, côtés opposés parallèles' }) },
                        { q: 'Un parallélogramme qui a un angle droit est un rectangle.', rep: 'VF', bonne: 'Vrai', expl: 'C\'est une caractérisation du rectangle.',
                          figureExpl: fig({ pts: { A: [50, 160], B: [270, 160], C: [270, 50], D: [50, 50] }, segs: ['AB', 'BC', 'CD', 'DA'], droit: 'DAB', egaux: [['AB', 'CD'], ['BC', 'DA']], alt: 'Parallélogramme ABCD avec un angle droit en A : c’est un rectangle' }) },
                        { q: 'Un quadrilatère dont les diagonales sont perpendiculaires est un losange.', rep: 'VF', bonne: 'Faux', expl: 'Un cerf-volant a des diagonales perpendiculaires sans être un losange. Il faut que ce soit **d\'abord un parallélogramme**.',
                          figureExpl: fig({ pts: { A: [160, 26], B: [250, 80], C: [160, 172], D: [70, 80], O: [160, 80] }, segs: ['AB', 'BC', 'CD', 'DA'], tirets: ['AC', 'BD'], droit: 'BOA', egaux: [['AB', 'AD'], ['CB', 'CD']], lab: { O: [12, 14] }, alt: 'Cerf-volant ABCD : diagonales perpendiculaires, mais ce n’est pas un losange' }) },
                        { q: 'Un parallélogramme dont les diagonales sont perpendiculaires est un losange.', rep: 'VF', bonne: 'Vrai', expl: 'C\'est une caractérisation du losange.',
                          figureExpl: plus(LOSANGE, { pts: { A: [60, 100], B: [160, 170], C: [260, 100], D: [160, 30], O: [160, 100] }, tirets: ['AC', 'BD'], droit: 'COD', lab: { O: [12, 14] }, alt: 'Losange ABCD et ses diagonales perpendiculaires en O' }) },
                        { q: 'Pour que $ABCD$ soit un losange, être un parallélogramme est une condition…', rep: ['nécessaire', 'suffisante', 'nécessaire et suffisante'], bonne: 'nécessaire',
                          expl: 'Tout losange est un parallélogramme, mais un parallélogramme n\'est pas forcément un losange.',
                          figureExpl: fig({ pts: { A: [40, 160], B: [220, 160], C: [285, 50], D: [105, 50] }, segs: ['AB', 'BC', 'CD', 'DA'], egaux: [['AB', 'CD'], ['BC', 'DA']], alt: 'Parallélogramme ABCD qui n’est pas un losange' }) }
                    ]
                },
                {
                    id: 'm4-theoreme', titre: 'Quel théorème ?', tirage: 10,
                    intro: 'Pythagore ou Thalès ? Théorème, réciproque ou contraposée ? Attention : une même figure peut servir à tout, et certaines informations sont inutiles.',
                    banque: [
                        /* --- une seule figure (triangle rectangle coupé par une parallèle), six situations --- */
                        { th: 'P', q: '$ABC$ est rectangle en $A$ et $(MN)\\mathrel{/\\!/}(BC)$. On connaît $AM=3$ et $AN=4$. On veut calculer $MN$.', rep: 'THEO', bonne: 'Théorème de Pythagore', figure: figMixte(true),
                          expl: 'Le triangle $AMN$ est rectangle en $A$ et on connaît deux de ses côtés : $MN^2=3^2+4^2$. Le parallélisme ne sert à rien ici.' },
                        { th: 'T', q: '$ABC$ est rectangle en $A$ et $(MN)\\mathrel{/\\!/}(BC)$. On connaît $AM=3$, $AB=9$ et $BC=15$. On veut calculer $MN$ en une seule étape.', rep: 'THEO', bonne: 'Théorème de Thalès', figure: figMixte(true),
                          expl: 'Dans $AMN$, on ne connaît qu\'un seul côté : pas de Pythagore direct. Les droites sont parallèles : $\\dfrac{AM}{AB}=\\dfrac{MN}{BC}$.' },
                        { th: 'P', q: '$(MN)\\mathrel{/\\!/}(BC)$, $AB=9$, $AC=12$ et $BC=15$. On veut savoir si $(AB)$ et $(AC)$ sont perpendiculaires.', rep: 'THEO', bonne: 'Réciproque de Pythagore', figure: figMixte(false),
                          expl: '$BC^2=225$ et $AB^2+AC^2=81+144=225$ : égalité, donc $ABC$ est rectangle en $A$. Le parallélisme ne sert à rien.' },
                        { th: 'T', q: '$ABC$ est rectangle en $A$, $AM=3$, $AB=9$, $AN=4$ et $AC=12$. On veut savoir si $(MN)$ et $(BC)$ sont parallèles.', rep: 'THEO', bonne: 'Réciproque de Thalès', figure: figMixte(true),
                          expl: '$\\dfrac{3}{9}=\\dfrac{4}{12}$ : les rapports sont égaux, donc les droites sont parallèles. L\'angle droit ne sert à rien.' },
                        { th: 'P', q: '$AM=3$, $AN=4$ et $MN=5{,}1$. On veut savoir si le triangle $AMN$ est rectangle.', rep: 'THEO', bonne: 'Contraposée de Pythagore', figure: figMixte(false),
                          expl: '$MN^2=26{,}01$ mais $AM^2+AN^2=25$ : pas d\'égalité, donc $AMN$ n\'est **pas** rectangle, même si ça y ressemble.' },
                        { th: 'T', q: '$ABC$ est rectangle en $A$, $AM=3$, $AB=9$, $AN=4$ et $AC=12{,}1$. On veut savoir si $(MN)$ et $(BC)$ sont parallèles.', rep: 'THEO', bonne: 'Contraposée de Thalès', figure: figMixte(true),
                          expl: '$3\\times 12{,}1=36{,}3$ mais $9\\times 4=36$ : les rapports sont différents, donc les droites ne sont **pas** parallèles.' },
                        /* --- à trancher par le calcul : rien ne dit d'avance si l'égalité est vraie --- */
                        { th: 'P', q: '$DE=5$, $EF=12$ et $DF=13$. Le triangle $DEF$ est-il rectangle ? Fais le calcul, puis choisis.', rep: 'THEO', bonne: 'Réciproque de Pythagore',
                          expl: '$13^2=169$ et $5^2+12^2=25+144=169$ : égalité, le triangle est rectangle en $E$.' },
                        { th: 'P', q: '$DE=6$, $EF=7$ et $DF=9$. Le triangle $DEF$ est-il rectangle ? Fais le calcul, puis choisis.', rep: 'THEO', bonne: 'Contraposée de Pythagore',
                          expl: '$9^2=81$ mais $6^2+7^2=36+49=85$ : pas d\'égalité, le triangle n\'est **pas** rectangle.' },
                        { th: 'T', q: '$M\\in[AB]$ et $N\\in[AC]$, avec $AM=2$, $AB=5$, $AN=3$ et $AC=7{,}5$. Les droites $(MN)$ et $(BC)$ sont-elles parallèles ? Fais le calcul, puis choisis.', rep: 'THEO', bonne: 'Réciproque de Thalès',
                          figure: figThales(0.4, 0.4, 'Triangle ABC, M sur le segment AB, N sur le segment AC, droite MN'),
                          expl: '$\\dfrac{2}{5}=0{,}4$ et $\\dfrac{3}{7{,}5}=0{,}4$ : rapports égaux, les droites sont parallèles.' },
                        { th: 'T', q: '$M\\in[AB]$ et $N\\in[AC]$, avec $AM=2$, $AB=5$, $AN=3$ et $AC=8$. Les droites $(MN)$ et $(BC)$ sont-elles parallèles ? Fais le calcul, puis choisis.', rep: 'THEO', bonne: 'Contraposée de Thalès',
                          figure: figThales(0.4, 0.375, 'Triangle ABC, M sur le segment AB, N sur le segment AC, droite MN'),
                          expl: '$\\dfrac{2}{5}=0{,}4$ mais $\\dfrac{3}{8}=0{,}375$ : rapports différents, les droites ne sont **pas** parallèles.' },
                        /* --- questions d'origine --- */
                        { th: 'P', q: '$ABC$ est rectangle en $A$, $BC=10$ et $AC=8$. On veut calculer $AB$.', rep: 'THEO', bonne: 'Théorème de Pythagore',
                          figure: fig({ pts: { A: [70, 170], B: [70, 50], C: [230, 170] }, segs: ['AB', 'AC', 'BC'], droit: 'BAC', cotes: [['AB', '?'], ['AC', '8'], ['BC', '10']], alt: 'Triangle ABC rectangle en A, AC = 8, BC = 10, AB inconnu' }),
                          expl: 'On **sait** que le triangle est rectangle et on cherche une longueur : $AB^2=BC^2-AC^2$.' },
                        { th: 'P', q: 'On connaît les trois longueurs du triangle $EFG$ et on trouve que le carré du plus grand côté est égal à la somme des carrés des deux autres.', rep: 'THEO', bonne: 'Réciproque de Pythagore',
                          figure: fig({ pts: { E: [138, 40], F: [48, 160], G: [298, 160] }, segs: ['EF', 'EG', 'FG'], cotes: [['EF', '6'], ['EG', '8'], ['FG', '10']], alt: 'Triangle EFG avec EF = 6, EG = 8, FG = 10, sans codage d’angle droit' }),
                          expl: 'On **conclut** que le triangle est rectangle.' },
                        { th: 'P', q: 'On connaît les trois longueurs du triangle $RST$ et on trouve que le carré du plus grand côté n\'est **pas** égal à la somme des carrés des deux autres.', rep: 'THEO', bonne: 'Contraposée de Pythagore',
                          figure: fig({ pts: { R: [127, 63], S: [48, 160], T: [273, 160] }, segs: ['RS', 'RT', 'ST'], cotes: [['RS', '5'], ['RT', '7'], ['ST', '9']], alt: 'Triangle RST avec RS = 5, RT = 7, ST = 9' }),
                          expl: 'On conclut que le triangle **n\'est pas** rectangle.' },
                        { th: 'T', q: 'On sait que $(MN)$ et $(BC)$ sont parallèles. On connaît $AB$, $AN$ et $AC$, et on veut calculer $AM$.', rep: 'THEO', bonne: 'Théorème de Thalès',
                          figure: figThales(0.4, 0.4, 'Triangle ABC, M sur le segment AB, N sur le segment AC, droite MN'),
                          expl: 'Les droites sont **connues** parallèles : on calcule une longueur.' },
                        { th: 'T', q: 'On a calculé $\\dfrac{AM}{AB}=\\dfrac{AN}{AC}$, les points sont dans le même ordre, et on veut montrer que $(MN)$ et $(BC)$ sont parallèles.', rep: 'THEO', bonne: 'Réciproque de Thalès',
                          figure: figThales(0.4, 0.4, 'Triangle ABC, M sur le segment AB, N sur le segment AC, droite MN'),
                          expl: 'Les rapports égaux permettent de **conclure** au parallélisme.' },
                        { th: 'T', q: 'On a calculé $\\dfrac{AM}{AB}=0{,}34$ et $\\dfrac{AN}{AC}=0{,}35$.', rep: 'THEO', bonne: 'Contraposée de Thalès',
                          figure: figThales(0.34, 0.35, 'Triangle ABC, M sur le segment AB, N sur le segment AC, droite MN'),
                          expl: 'Les rapports sont différents : les droites **ne sont pas** parallèles… même si, sur la figure, elles ont l\'air de l\'être !' }
                    ]
                },
                {
                    id: 'm4-figure', titre: 'Ça se voit sur la figure ?',
                    intro: 'Les règles du débat mathématique : est-ce une preuve, oui ou non ?',
                    questions: [
                        { q: '« Sur ma figure, j\'ai mesuré $AB=5$ cm et $AC=5$ cm : donc $ABC$ est isocèle. »', rep: ['C\'est une preuve', 'Ce n\'est pas une preuve'], bonne: 'Ce n\'est pas une preuve',
                          expl: 'Une mesure sur une figure n\'est jamais exacte, et la figure peut être un cas particulier.' },
                        { q: '« J\'ai essayé avec $2$, $3$, $4$ et $10$ : ça marche à chaque fois. Donc c\'est toujours vrai. »', rep: ['C\'est une preuve', 'Ce n\'est pas une preuve'], bonne: 'Ce n\'est pas une preuve',
                          expl: 'Des exemples ne suffisent pas : il faudrait vérifier **tous** les cas, ou démontrer.' },
                        { q: '« J\'ai trouvé un nombre pour lequel c\'est faux. Donc l\'énoncé est faux. »', rep: ['C\'est une preuve', 'Ce n\'est pas une preuve'], bonne: 'C\'est une preuve',
                          expl: 'Un seul **contre-exemple** suffit à prouver qu\'un énoncé est faux.' },
                        { q: '« Le rapporteur indique $90°$ : l\'angle est droit. »', rep: ['C\'est une preuve', 'Ce n\'est pas une preuve'], bonne: 'Ce n\'est pas une preuve',
                          expl: 'L\'angle mesure peut-être $89{,}7°$ : il faut le démontrer (Pythagore, propriété…).' },
                        { q: '« $ABC$ est rectangle en $A$, donc d\'après le théorème de Pythagore, $BC^2=AB^2+AC^2$. »', rep: ['C\'est une preuve', 'Ce n\'est pas une preuve'], bonne: 'C\'est une preuve',
                          expl: 'On part d\'une hypothèse et on applique un théorème du cours.' },
                        { q: 'Un énoncé mathématique peut-il être vrai pour certains élèves et faux pour d\'autres ?', rep: ['Oui', 'Non'], bonne: 'Non',
                          expl: 'Un énoncé mathématique est soit vrai, soit faux, pour tout le monde.' }
                    ]
                },
                {
                    id: 'm5-ordre', titre: 'Démonstrations en désordre',
                    questions: [
                        { type: 'ordre', q: 'Le triangle $MET$ a pour côtés $MT=20$ cm, $EM=16$ cm et $ET=12$ cm. Remets la démonstration dans l\'ordre.',
                          etapes: ['Le côté le plus long est $[MT]$.', 'D\'une part, $MT^2=20^2=400$.', 'D\'autre part, $EM^2+ET^2=16^2+12^2=256+144=400$.', 'On constate que $MT^2=EM^2+ET^2$.', 'Donc, d\'après la réciproque du théorème de Pythagore, le triangle $MET$ est rectangle en $E$.'],
                          expl: 'Côté le plus long, les deux calculs séparés, la comparaison, puis la conclusion avec le nom du théorème.' },
                        { type: 'ordre', q: 'Les diagonales $[AC]$ et $[BD]$ du quadrilatère $ABCD$ ont le même milieu $I$. Remets la démonstration dans l\'ordre.',
                          etapes: ['On sait que $I$ est le milieu de $[AC]$ et de $[BD]$.', 'Donc les diagonales de $ABCD$ se coupent en leur milieu.', 'Or, un quadrilatère dont les diagonales se coupent en leur milieu est un parallélogramme.', 'Donc $ABCD$ est un parallélogramme.'],
                          expl: 'On sait… Or (la propriété)… Donc…' },
                        { type: 'ordre', q: '$(AC)$ et $(BD)$ sont sécantes en $O$, $(AB)\\mathrel{/\\!/}(CD)$, $OB=5$, $OD=6$, $OC=9$. On cherche $OA$.',
                          etapes: ['Les points $A$, $O$, $C$ sont alignés ainsi que $B$, $O$, $D$, et $(AB)\\mathrel{/\\!/}(CD)$.', 'Donc, d\'après le théorème de Thalès, $\\dfrac{OA}{OC}=\\dfrac{OB}{OD}=\\dfrac{AB}{CD}$.', 'En remplaçant : $\\dfrac{OA}{9}=\\dfrac{5}{6}$.', 'Donc $OA=9\\times\\dfrac{5}{6}=7{,}5$ cm.'],
                          expl: 'Hypothèses, théorème, remplacement par les valeurs, calcul.' }
                    ]
                }
            ]
        },

        /* ================= Le grand mélange (en bas, toujours ouvert) : questions des mondes 1 à 4 ================= */
        {
            id: 'm6', icone: '🎲', titre: 'Le grand mélange', libre: true,
            intro: 'Des questions tirées au hasard dans tous les mondes. Choisis ta distance !',
            niveaux: [
                { id: 'm5-melange', titre: '10 questions', melange: 10, intro: '$10$ questions tirées au hasard dans les quatre mondes.' },
                { id: 'm6-melange20', titre: '20 questions', melange: 20, intro: '$20$ questions tirées au hasard dans les quatre mondes.' },
                { id: 'm6-melange30', titre: '30 questions', melange: 30, intro: '$30$ questions tirées au hasard dans les quatre mondes. Garde ta concentration jusqu\'au bout !' }
            ]
        },

        /* ================= Le super défi (en tête de l'onglet, ouvert dès le début) : un podium =================
           « defi » : pour ouvrir la marche suivante, il faut au moins 90 % (2 étoiles : 1 erreur au plus sur 10) */
        {
            id: 'm5', icone: '🏆', titre: 'Le super défi', defi: true, libre: true,
            intro: 'Trois épreuves, trois marches. Il faut au moins **90 %** de bonnes réponses pour monter sur la marche suivante.',
            carte: { titre: 'Démontrer', texte: 'Une démonstration part de ce qu\'on **sait** (les hypothèses), utilise une **propriété** du cours, puis **conclut**.\n« On sait que… Or… Donc… »' },
            niveaux: [
                {
                    id: 'm5-chevaliers', titre: 'Chevaliers et menteurs',
                    intro: 'Sur une île vivent des **chevaliers**, qui disent toujours la vérité, et des **menteurs**, qui mentent toujours.',
                    questions: [
                        { contexte: 'Un habitant, Arthur, dit : « Je suis un chevalier. »', q: 'Qui est Arthur ?', rep: 'CM', bonne: 'On ne peut pas savoir',
                          expl: 'Un chevalier dirait cette phrase (c\'est vrai), un menteur aussi (c\'est faux pour lui, et il ment).' },
                        { contexte: 'Un habitant, Bérénice, dit : « Je suis une menteuse. »', q: 'Qui est Bérénice ?', rep: 'CM', bonne: 'Impossible',
                          expl: 'Une chevalière mentirait en le disant ; une menteuse dirait la vérité. Personne sur l\'île ne peut prononcer cette phrase !' },
                        { contexte: 'Arthur dit : « Bérénice et moi sommes **tous les deux** des menteurs. »', q: 'Qui est Arthur ?', rep: 'CM', bonne: 'Menteur',
                          expl: 'S\'il était chevalier, sa phrase serait vraie… et il serait menteur : impossible. Il est donc menteur.' },
                        { contexte: 'Arthur dit : « Bérénice et moi sommes **tous les deux** des menteurs. »', q: 'Qui est Bérénice ?', rep: 'CM', bonne: 'Chevalier',
                          expl: 'Arthur est menteur, donc sa phrase est fausse : ils ne sont pas tous les deux menteurs. Comme Arthur l\'est, Bérénice est chevalière.' },
                        { contexte: 'Camille dit : « **Au moins l\'un** de nous deux, Dylan ou moi, est un menteur. »', q: 'Qui est Camille ?', rep: 'CM', bonne: 'Chevalier',
                          expl: 'Si Camille mentait, la phrase serait fausse : aucun des deux ne serait menteur… donc Camille non plus. Contradiction : Camille dit vrai.' },
                        { contexte: 'Camille dit : « **Au moins l\'un** de nous deux, Dylan ou moi, est un menteur. »', q: 'Qui est Dylan ?', rep: 'CM', bonne: 'Menteur',
                          expl: 'Camille est chevalière et dit vrai : l\'un des deux ment, et ce n\'est pas elle.' },
                        { contexte: 'Élise dit : « **Si** je suis une chevalière, **alors** Fatou est une chevalière. »', q: 'Qui est Fatou ?', rep: 'CM', bonne: 'Chevalier',
                          expl: 'Si Élise mentait, « je suis une chevalière » serait faux et sa phrase « Si… alors… » serait vraie : impossible pour une menteuse. Élise dit donc vrai, et Fatou est chevalière.' },
                        { contexte: 'Gabriel dit : « Hugo et moi sommes **du même type**. »', q: 'Qui est Hugo ?', rep: 'CM', bonne: 'Chevalier',
                          expl: 'Si Gabriel dit vrai, Hugo est chevalier comme lui. Si Gabriel ment, ils sont de types différents : Hugo est encore chevalier !' },
                        { contexte: 'Gabriel dit : « Hugo et moi sommes **du même type**. »', q: 'Qui est Gabriel ?', rep: 'CM', bonne: 'On ne peut pas savoir',
                          expl: 'Hugo est forcément chevalier, mais Gabriel peut être chevalier (phrase vraie) ou menteur (phrase fausse).' },
                        { contexte: 'Inès dit : « Nous sommes **tous les trois** des menteurs. »\nJules dit : « **Exactement un** de nous trois est un chevalier. »\nKarim ne dit rien.', q: 'Qui est Karim ?', rep: 'CM', bonne: 'Menteur',
                          expl: 'Inès ne peut pas dire vrai : elle est menteuse, donc il y a au moins un chevalier. Si Jules mentait, ce serait Karim, seul chevalier… et Jules dirait vrai : contradiction. Jules est donc le seul chevalier.' }
                    ]
                },
                {
                    id: 'm5-coffre', titre: 'Le coffre-fort',
                    intro: 'Des codes, des indices, des étiquettes qui mentent. Prends un brouillon : ici, on élimine les possibilités une par une.',
                    questions: [
                        { contexte: 'Un code a trois chiffres.\n$682$ : un seul chiffre juste, et bien placé.\n$614$ : un seul chiffre juste, mais mal placé.\n$206$ : deux chiffres justes, mais mal placés.\n$738$ : aucun chiffre juste.\n$780$ : un seul chiffre juste, mais mal placé.', q: 'Quel est le code ?', rep: ['$042$', '$062$', '$402$', '$012$'], bonne: '$042$',
                          expl: '$738$ élimine $7$, $3$ et $8$ : avec $780$, il y a un $0$. $6$ serait bien placé dans $682$ et mal placé dans $614$ : impossible. Donc $2$ est en dernier. $0$ n\'est ni au milieu ni à la fin : il est en premier. Dans $614$, $1$ serait bien placé : c\'est donc $4$, au milieu.' },
                        { contexte: 'Un code est un nombre à deux chiffres. C\'est un multiple de $7$ et la somme de ses chiffres vaut $10$.', q: 'Combien de codes sont possibles ?', rep: 'NB', bonne: '$2$',
                          expl: 'Parmi $14, 21, 28, 35, 42, 49, 56, 63, 70, 77, 84, 91, 98$, seuls $28$ et $91$ ont une somme de chiffres égale à $10$.' },
                        { contexte: 'Un code est un nombre à deux chiffres **identiques**, multiple de $3$. On te donne un nouvel indice : « Le code est un multiple de $11$. »', q: 'Que t\'apprend ce nouvel indice ?', rep: ['Rien du tout', 'Il reste un seul code', 'Il reste deux codes', 'Il est impossible'], bonne: 'Rien du tout',
                          expl: 'Les codes possibles sont $33$, $66$ et $99$ : ils sont déjà tous multiples de $11$. L\'indice est une condition **nécessaire** déjà connue.' },
                        { contexte: 'Un trésor est dans l\'un des trois coffres A, B ou C. **Une seule** étiquette dit vrai.\nCoffre A : « Le trésor est ici. »\nCoffre B : « Le trésor n\'est pas ici. »\nCoffre C : « Le trésor n\'est pas dans A. »', q: 'Où est le trésor ?', rep: 'COFFRE', bonne: 'Dans B',
                          expl: 'Dans A : A et B disent vrai (deux). Dans C : B et C disent vrai (deux). Dans B : seule l\'étiquette C dit vrai.' },
                        { contexte: 'Un trésor est dans l\'un des trois coffres A, B ou C. **Une seule** étiquette dit vrai.\nCoffre A : « Le trésor n\'est pas dans C. »\nCoffre B : « Le trésor est dans A. »\nCoffre C : « Le trésor est ici. »', q: 'Où est le trésor ?', rep: 'COFFRE', bonne: 'On ne peut pas savoir',
                          expl: 'Dans A : deux étiquettes vraies, impossible. Dans B : seule A dit vrai. Dans C : seule C dit vrai. Il reste donc **deux** possibilités.' },
                        { contexte: 'Le code est l\'un de ces nombres : $15, 16, 19, 27, 28, 34, 36, 44, 45, 47$.\nLina connaît seulement le chiffre des dizaines, Malo seulement celui des unités. Chacun le sait.\nLina : « Je ne connais pas le code, et je suis sûre que Malo non plus. »\nMalo : « Au début je ne savais pas, mais maintenant je sais. »\nLina : « Alors moi aussi ! »', q: 'Quel est le code ?', rep: ['$16$', '$34$', '$36$', '$45$'], bonne: '$36$',
                          expl: '$9$ et $8$ n\'apparaissent qu\'une fois comme unités : Lina est sûre que Malo ne sait pas, donc la dizaine n\'est ni $1$ ni $2$. Il reste $34, 36, 44, 45, 47$. Malo sait : ce n\'est pas l\'unité $4$. Il reste $36, 45, 47$. Lina sait : la dizaine est $3$.' },
                        { contexte: 'Un code est un nombre à trois chiffres. C\'est **à la fois** le carré d\'un entier et le cube d\'un entier.', q: 'Combien de codes sont possibles ?', rep: 'NB', bonne: '$1$',
                          expl: 'Les cubes à trois chiffres sont $125, 216, 343, 512, 729$. Un seul est un carré : $729=27^2=9^3$.' },
                        { contexte: 'Un coffre a trois manettes : rouge, bleue et verte.\nSi la rouge est levée, alors la bleue est levée.\nSi la bleue est levée, alors la verte est baissée.\nLa rouge ou la verte est levée.', q: 'Que peut-on affirmer à coup sûr ?', rep: ['La rouge est levée', 'La bleue est levée', 'La rouge et la verte ne sont pas levées toutes les deux', 'La bleue et la verte sont levées toutes les deux'], bonne: 'La rouge et la verte ne sont pas levées toutes les deux',
                          expl: 'Il y a deux possibilités : rouge et bleue levées, verte baissée ; ou verte levée, les deux autres baissées. Rouge levée entraîne bleue levée, donc verte baissée.' },
                        { contexte: 'Un code est un nombre à deux chiffres. Quand on le divise par $2$, par $3$, par $4$ ou par $5$, il reste toujours $1$.', q: 'Quel est le code ?', rep: ['$31$', '$41$', '$61$', '$91$'], bonne: '$61$',
                          expl: 'Le code moins $1$ est un multiple de $2$, $3$, $4$ et $5$, donc de $60$. À deux chiffres, il n\'y a que $60+1=61$.' },
                        { contexte: 'Tu as trois clés et trois coffres. Chaque clé ouvre un seul coffre. Un essai, c\'est tester une clé dans un coffre.', q: 'Combien d\'essais suffisent, **même si tu n\'as pas de chance**, pour savoir quelle clé ouvre quel coffre ?', rep: ['$2$', '$3$', '$6$', '$9$'], bonne: '$3$',
                          expl: 'Première clé : deux essais au plus (si elle rate deux coffres, c\'est le troisième). Deuxième clé : un seul essai sur les deux coffres restants. La dernière se déduit. $2+1=3$.' }
                    ]
                },
                {
                    id: 'm5-truquees', titre: 'Démonstrations truquées',
                    intro: 'Chaque démonstration a l\'air parfaite. Trouve la **première ligne fausse**… s\'il y en a une. Attention : une conclusion vraie peut avoir une démonstration fausse !',
                    questions: [
                        { contexte: '« Démontrons que $2=1$. » Soit $a$ et $b$ deux réels non nuls tels que $a=b$.\nLigne 1 : $a^2=ab$\nLigne 2 : $a^2-b^2=ab-b^2$\nLigne 3 : $(a-b)(a+b)=b(a-b)$\nLigne 4 : $a+b=b$, donc $2b=b$ et $2=1$', q: 'Où est l\'erreur ?', rep: 'L4', bonne: 'Ligne 4',
                          expl: 'On a divisé par $a-b$. Or $a=b$, donc $a-b=0$ : on ne divise jamais par zéro !' },
                        { contexte: '« Démontrons que tous les réels sont nuls. » Soit $x$ un réel.\nLigne 1 : $x^2=(-x)^2$\nLigne 2 : $\\sqrt{x^2}=\\sqrt{(-x)^2}$\nLigne 3 : $x=-x$\nLigne 4 : $2x=0$, donc $x=0$', q: 'Où est l\'erreur ?', rep: 'L4', bonne: 'Ligne 3',
                          expl: '$\\sqrt{x^2}$ n\'est pas toujours $x$ : c\'est $x$ si $x$ est positif, et $-x$ sinon. Par exemple $\\sqrt{(-3)^2}=3$.' },
                        { contexte: '« Démontrons que le carré d\'un nombre impair est impair. »\nLigne 1 : soit $n$ impair, $n=2k+1$ avec $k$ entier\nLigne 2 : $n^2=4k^2+4k+1$\nLigne 3 : $n^2=2(2k^2+2k)+1$\nLigne 4 : $2k^2+2k$ est un entier, donc $n^2$ est impair', q: 'Où est l\'erreur ?', rep: 'L4', bonne: 'Aucune erreur',
                          expl: 'Tout est juste : on a bien écrit $n^2$ sous la forme $2\\times\\text{entier}+1$.' },
                        { contexte: '« Démontrons que la somme de deux nombres impairs est paire. »\nLigne 1 : soit $n$ et $m$ impairs, $n=2k+1$ et $m=2k+1$ avec $k$ entier\nLigne 2 : $n+m=4k+2$\nLigne 3 : $n+m=2(2k+1)$\nLigne 4 : donc $n+m$ est pair', q: 'Où est l\'erreur ?', rep: 'L4', bonne: 'Ligne 1',
                          expl: 'Avec le même $k$, on a pris $n=m$ : on ne traite pas $3+7$, par exemple. Il faut $n=2k+1$ et $m=2k\'+1$. La conclusion est vraie, mais la démonstration est fausse.' },
                        { contexte: '« Démontrons que si $n^2$ est un multiple de $4$, alors $n$ aussi. » Soit $n$ un entier.\nLigne 1 : $n^2=4k$ avec $k$ entier, donc $n^2$ est pair\nLigne 2 : $n^2$ est pair, donc $n$ est pair\nLigne 3 : $n=2p$ avec $p$ entier\nLigne 4 : donc $n$ est un multiple de $4$', q: 'Où est l\'erreur ?', rep: 'L4', bonne: 'Ligne 4',
                          expl: 'Être pair est **nécessaire** pour être multiple de $4$, mais pas **suffisant**. Contre-exemple : $n=2$, car $n^2=4$.' },
                        { contexte: 'Le quadrilatère $ABCD$ vérifie $AC=BD$.\nLigne 1 : les diagonales de $ABCD$ ont la même longueur\nLigne 2 : or, les diagonales d\'un rectangle ont la même longueur\nLigne 3 : donc $ABCD$ est un rectangle', q: 'Où est l\'erreur ?', rep: 'L3', bonne: 'Ligne 3',
                          expl: 'La ligne 2 est vraie, mais on utilise sa **réciproque**, qui est fausse : un trapèze isocèle a aussi des diagonales de même longueur.' },
                        { contexte: 'Un triangle $ABC$ vérifie $AB=5$, $AC=12$ et $BC=13$. « Démontrons qu\'il est rectangle en $A$. »\nLigne 1 : d\'après le théorème de Pythagore, $BC^2=AB^2+AC^2$\nLigne 2 : $13^2=169$ et $5^2+12^2=169$\nLigne 3 : donc $ABC$ est rectangle en $A$', q: 'Où est l\'erreur ?', rep: 'L3', bonne: 'Ligne 1',
                          expl: 'Le théorème de Pythagore ne s\'applique que si l\'on **sait déjà** que le triangle est rectangle : c\'est ce qu\'on veut démontrer ! Il faut calculer d\'abord, puis utiliser la **réciproque**.' },
                        { contexte: 'Soit $x$ un réel.\nLigne 1 : on suppose $x<3$\nLigne 2 : donc $x^2<9$\nLigne 3 : donc $-3<x<3$', q: 'Où est l\'erreur ?', rep: 'L3', bonne: 'Ligne 2',
                          expl: 'Contre-exemple : $x=-5$. On a bien $-5<3$, mais $(-5)^2=25>9$.' },
                        { contexte: 'Résoudre $\\dfrac{1}{x}<2$, avec $x\\neq 0$.\nLigne 1 : on multiplie les deux membres par $x$ : $1<2x$\nLigne 2 : on divise les deux membres par $2$ : $\\dfrac{1}{2}<x$\nLigne 3 : les solutions sont les réels $x>\\dfrac{1}{2}$', q: 'Où est l\'erreur ?', rep: 'L3', bonne: 'Ligne 1',
                          expl: 'On ne connaît pas le signe de $x$ : s\'il est négatif, l\'inégalité change de sens. On a perdu des solutions, par exemple $x=-1$, car $\\dfrac{1}{-1}=-1<2$.' },
                        { contexte: '« Démontrons que $\\sqrt{2}$ n\'est pas rationnel. »\nLigne 1 : supposons que $\\sqrt{2}=\\dfrac{p}{q}$, fraction irréductible avec $p$ et $q$ entiers non nuls\nLigne 2 : alors $p^2=2q^2$, donc $p^2$ est pair, donc $p$ est pair : $p=2k$\nLigne 3 : alors $4k^2=2q^2$, donc $q^2=2k^2$ et $q$ est pair\nLigne 4 : $p$ et $q$ sont pairs : la fraction n\'est pas irréductible, contradiction', q: 'Où est l\'erreur ?', rep: 'L4', bonne: 'Aucune erreur',
                          expl: 'C\'est une **démonstration par l\'absurde** : on suppose le contraire, et on arrive à une contradiction. Elle a plus de $2\\,000$ ans !' }
                    ]
                }
            ]
        }
    ];

    /* ---------- État : meilleures étoiles par niveau { id: étoiles } ---------- */
    var COMPTES_PROF = ['PROF-2NDE'];
    var session = null, code = '', meilleures = {}, toutOuvert = false;
    function cle() { return 'logique-' + (code || 'anonyme'); }
    function lire() { try { return JSON.parse(localStorage.getItem(cle())) || {}; } catch (e) { return {}; } }
    function ecrire() { try { localStorage.setItem(cle(), JSON.stringify(meilleures)); } catch (e) {} }
    function noter(id, et) { if (!(meilleures[id] >= et)) { meilleures[id] = et; ecrire(); } }

    function etoiles(erreurs, total) {
        if (erreurs === 0) return 3;
        if (erreurs <= Math.max(1, Math.floor(total / 10))) return 2;   // 90 % ou plus (1 erreur sur 10, 2 sur 20, 3 sur 30)
        if (erreurs <= Math.max(2, Math.floor(total / 3))) return 1;
        return 0;
    }
    var MENTIONS = ['Pas encore… retente le niveau !', 'Assez bien', 'Bien', 'Très bien'];

    function tousNiveaux() { var t = []; MONDES.forEach(function (m) { m.niveaux.forEach(function (n) { t.push({ monde: m, niveau: n }); }); }); return t; }
    function seuil(m) { return m.defi ? 2 : 1; }   // étoiles pour ouvrir le niveau suivant : au super défi, 2 (90 %)
    function mondeFini(m) { return m.niveaux.every(function (n) { return meilleures[n.id] >= seuil(m); }); }
    function mondeOuvert(i) { return toutOuvert || i === 0 || MONDES[i].libre || mondeFini(MONDES[i - 1]); }
    function niveauOuvert(m, j) { return toutOuvert || (m.defi && COMPTES_PROF.indexOf(code) >= 0) || (mondeOuvert(MONDES.indexOf(m)) && ((m.libre && !m.defi) || j === 0 || meilleures[m.niveaux[j - 1].id] >= seuil(m))); }
    function totalEtoiles() { return tousNiveaux().reduce(function (s, x) { return s + (meilleures[x.niveau.id] || 0); }, 0); }

    /* ---------- Rendu ---------- */
    function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
    function texte(e, s) {   // **gras**, $maths$, retours à la ligne
        String(s).split('\n').forEach(function (ligne, i) {
            if (i) e.appendChild(document.createElement('br'));
            ligne.split(/(\*\*[^*]+\*\*)/).forEach(function (m) {
                if (!m) return;
                var gras = /^\*\*[^*]+\*\*$/.test(m), span = document.createElement(gras ? 'strong' : 'span');
                if (window.MathsTexte) MathsTexte.rendu(span, gras ? m.slice(2, -2) : m); else span.textContent = gras ? m.slice(2, -2) : m;
                e.appendChild(span);
            });
        });
        return e;
    }
    function melanger(t) { t = t.slice(); for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }
    function bouton(parent, cls, label, f) { var b = el('button', cls, parent); b.type = 'button'; b.textContent = label; b.onclick = f; return b; }
    function rangee(n, max) { var s = ''; for (var i = 0; i < max; i++) s += i < n ? '★' : '☆'; return s; }

    var zone, partie = null;

    function carte() {
        zone.textContent = '';
        partie = null;
        var tete = el('div', 'logique-tete', zone);
        el('h2', '', tete).textContent = 'Logique';
        var total = tousNiveaux().length * 3;
        el('p', 'logique-score', tete).textContent = '★ ' + totalEtoiles() + ' / ' + total;
        texte(el('p', 'aide', zone), 'Avance de niveau en niveau : chaque niveau réussi (au moins **une étoile**) ouvre le suivant, et chaque monde terminé ouvre le monde suivant et te fait gagner une carte. Le **super défi** et le **grand mélange** sont ouverts tout de suite.');
        if (session && COMPTES_PROF.indexOf(code) >= 0) {
            var p = el('p', 'logique-prof', zone);
            bouton(p, 'secondaire', toutOuvert ? '🔒 Revenir au déblocage normal' : '🔓 Tout débloquer (aperçu professeure)', function () { toutOuvert = !toutOuvert; carte(); });
        }
        var defis = MONDES.filter(function (m) { return m.defi; });
        defis.concat(MONDES.filter(function (m) { return !m.defi; })).forEach(function (m) {   // le super défi en premier
            var i = MONDES.indexOf(m), ouvert = mondeOuvert(i);
            var sec = el('section', 'logique-monde' + (m.defi ? ' defi' : '') + (ouvert ? '' : ' ferme'), zone);
            var h = el('h3', '', sec);
            el('span', 'logique-icone', h).textContent = ouvert ? m.icone : '🔒';
            texte(el('span', '', h), (m.libre ? '' : 'Monde ' + (i + 1) + ' · ') + m.titre);
            if (!ouvert) { el('p', 'aide', sec).textContent = 'Termine le monde ' + i + ' pour ouvrir celui-ci.'; return; }
            if (m.intro) texte(el('p', 'aide', sec), m.intro);
            var chemin = el('ol', 'logique-chemin' + (m.defi ? ' podium' : ''), sec);
            m.niveaux.forEach(function (n, j) {
                var li = el('li', '', chemin), ok = niveauOuvert(m, j), et = meilleures[n.id] || 0;
                var b = el('button', 'logique-niveau' + (ok ? '' : ' ferme') + (et >= seuil(m) ? ' fait' : ''), li);
                b.type = 'button'; b.disabled = !ok;
                el('span', 'logique-num', b).textContent = m.defi ? ['🥉', '🥈', '🥇'][j] : ok ? (j + 1) : '🔒';
                if (m.defi) el('span', 'logique-place', b).textContent = ['Troisième place', 'Deuxième place', 'Première place'][j];
                texte(el('span', 'logique-nom', b), n.titre);
                el('span', 'logique-etoiles', b).textContent = ok || !m.defi ? rangee(et, 3) : '🔒 90 % à la marche d\'avant';
                b.setAttribute('aria-label', 'Niveau ' + (j + 1) + ' : ' + n.titre + (ok ? ', ' + et + ' étoile' + (et > 1 ? 's' : '') + ' sur 3' : ', verrouillé'));
                if (ok) b.onclick = function () { jouer(m, n); };
            });
            if (mondeFini(m) && m.carte) {
                var c = el('div', 'logique-carte', sec);
                el('span', 'logique-carte-badge', c).textContent = '🎴 Carte gagnée';
                el('strong', 'logique-carte-titre', c).textContent = m.carte.titre;
                texte(el('p', '', c), m.carte.texte.replace(/\n• /g, '\n•\u00a0'));
            }
        });
        // même mention que pour les automatismes : résultats dans la table « resultats », effacés par purger_annee()
        el('p', 'aide', zone).textContent = 'Données enregistrées : ton identifiant, tes réponses, ton score, la date et la durée de chaque niveau. Seule ta professeure les consulte ; elles sont effacées en fin d\'année scolaire.';
    }

    // ordre « qui embrouille » : parmi 80 mélanges, on garde celui où deux questions qui se suivent changent le plus souvent
    // de thème (th), où la même bonne réponse ne revient pas trois fois de suite, et où les réponses sont variées
    function alterner(liste, k, theme) {
        var mieux = null, min = Infinity;
        for (var e = 0; e < 80 && min > 0; e++) {
            var l = melanger(liste).slice(0, k), p = 0, vus = {};
            l.forEach(function (q, i) {
                if (i && theme(q) && theme(q) === theme(l[i - 1])) p += 3;
                if (i > 1 && q.bonne && q.bonne === l[i - 1].bonne && q.bonne === l[i - 2].bonne) p += 3;
                if (q.bonne) { vus[q.bonne] = (vus[q.bonne] || 0) + 1; if (vus[q.bonne] > Math.ceil(k / 2)) p += 2; }
            });
            if (p < min) { min = p; mieux = l; }
        }
        return mieux || [];
    }
    // toutes les questions sont mélangées ; « tirage » : n questions au hasard dans la banque du niveau
    function questionsDe(n) {
        if (n.melange) {
            var toutes = [];
            MONDES.forEach(function (m) { if (m.libre) return; m.niveaux.forEach(function (x) { (x.questions || x.banque || []).forEach(function (q) { if (q.type !== 'ordre') toutes.push({ q: q, bonne: q.bonne, monde: m.id }); }); }); });
            return alterner(toutes, n.melange, function (x) { return x.monde; }).map(function (x) { return x.q; });   // on change de monde à chaque question
        }
        var l = n.questions || n.banque || [];
        return alterner(l, n.tirage || l.length, function (q) { return q.th; });
    }

    function jouer(m, n) {
        partie = { monde: m, niveau: n, questions: questionsDe(n), pos: 0, erreurs: 0, debut: Date.now(), details: [] };
        question();
    }

    function enTete() {
        zone.textContent = '';
        var p = partie, haut = el('div', 'logique-haut', zone);
        bouton(haut, 'lien', '← Carte des mondes', carte);
        el('span', 'aide', haut).textContent = p.monde.icone + ' ' + p.niveau.titre.replace(/\$[^$]*\$/g, '') + ' · Question ' + (p.pos + 1) + ' / ' + p.questions.length;
        var barre = el('div', 'logique-barre', zone); barre.setAttribute('aria-hidden', 'true');
        el('span', '', barre).style.width = (100 * p.pos / p.questions.length) + '%';
        if (p.pos === 0 && p.niveau.intro) texte(el('p', 'logique-intro', zone), p.niveau.intro);
    }

    function question() {
        var p = partie, q = p.questions[p.pos];
        enTete();
        var boite = el('div', 'logique-question', zone);
        if (q.contexte) texte(el('div', 'logique-contexte', boite), q.contexte);
        if (q.figure) el('div', 'logique-figure', boite).innerHTML = q.figure;
        texte(el('p', 'logique-enonce', boite), q.q);
        if (q.type === 'ordre') return questionOrdre(boite, q);
        var jeu = typeof q.rep === 'string' ? JEUX[q.rep] : melanger(q.rep);
        var choix = el('div', 'logique-choix' + (jeu.length > 3 ? ' quatre' : '') + (q.rep === 'THEO' ? ' deux' : ''), boite);
        jeu.forEach(function (r) {
            var b = el('button', 'logique-rep', choix); b.type = 'button';
            texte(b, r);
            b.onclick = function () {
                var juste = r === q.bonne;
                Array.prototype.forEach.call(choix.children, function (x, k) {
                    x.disabled = true;
                    if (jeu[k] === q.bonne) x.classList.add('juste');
                });
                if (!juste) b.classList.add('faux');
                corriger(boite, juste, q);
            };
        });
        var premier = choix.querySelector('button'); if (premier) premier.focus();
    }

    function questionOrdre(boite, q) {
        var restantes = melanger(q.etapes), choisies = [];
        texte(el('p', 'aide', boite), 'Clique sur les étapes dans le bon ordre. Clique sur une étape placée pour la retirer.');
        var liste = el('ol', 'logique-ordre', boite), reserve = el('div', 'logique-reserve', boite);
        var act = el('div', 'logique-actions', boite);
        var valider = bouton(act, '', 'Valider', function () {
            var juste = choisies.every(function (e, i) { return e === q.etapes[i]; });
            valider.remove();
            Array.prototype.forEach.call(liste.children, function (li, i) { li.classList.add(choisies[i] === q.etapes[i] ? 'juste' : 'faux'); li.onclick = null; li.tabIndex = -1; });
            if (!juste) {
                var sol = el('div', 'logique-solution', boite);
                el('strong', '', sol).textContent = 'Le bon ordre :';
                var ol = el('ol', '', sol);
                q.etapes.forEach(function (e) { texte(el('li', '', ol), e); });
            }
            corriger(boite, juste, q);
        });
        function maj() {
            liste.textContent = ''; reserve.textContent = '';
            choisies.forEach(function (e, i) {
                var li = el('li', '', liste); li.tabIndex = 0; texte(li, e);
                li.onclick = function () { choisies.splice(i, 1); restantes.push(e); maj(); };
                li.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); li.onclick(); } };
            });
            restantes.forEach(function (e, i) {
                var b = el('button', 'logique-etape', reserve); b.type = 'button'; texte(b, e);
                b.onclick = function () { restantes.splice(i, 1); choisies.push(e); maj(); };
            });
            valider.disabled = restantes.length > 0;
        }
        maj();
    }

    function corriger(boite, juste, q) {
        var p = partie;
        if (!juste) p.erreurs++;
        p.details.push(juste ? 1 : 0);
        var r = el('div', 'logique-retour ' + (juste ? 'ok' : 'ko'), boite);
        r.setAttribute('role', 'status');
        el('strong', '', r).textContent = juste ? '✓ Bien vu ! ' : '✗ Pas tout à fait. ';
        if (q.expl) texte(r, q.expl);
        if (q.figureExpl) el('div', 'logique-figure', r).innerHTML = q.figureExpl;
        var act = el('div', 'logique-actions', boite);
        var dernier = p.pos === p.questions.length - 1;
        var suite = bouton(act, '', dernier ? 'Voir mon résultat →' : 'Question suivante →', function () { if (dernier) fin(); else { p.pos++; question(); } });
        suite.focus();
    }

    function fin() {
        var p = partie, total = p.questions.length, score = total - p.erreurs, et = etoiles(p.erreurs, total);
        var avant = mondeFini(p.monde);
        noter(p.niveau.id, et);
        zone.textContent = '';
        var bilan = el('div', 'logique-bilan', zone);
        el('div', 'logique-grandes-etoiles', bilan).textContent = rangee(et, 3);
        el('h3', '', bilan).textContent = MENTIONS[et];
        el('p', '', bilan).textContent = score + ' bonne' + (score > 1 ? 's' : '') + ' réponse' + (score > 1 ? 's' : '') + ' sur ' + total + '.';
        var etat = el('p', 'aide logique-etat', bilan); etat.setAttribute('aria-live', 'polite');
        p.etat = etat;
        try { enregistrer(p, score, total, et); } catch (e) { etat.textContent = 'Résultat gardé sur cet appareil seulement.'; }
        if (!avant && mondeFini(p.monde) && p.monde.carte) {
            var c = el('div', 'logique-carte nouvelle', bilan);
            el('span', 'logique-carte-badge', c).textContent = '🎴 Nouvelle carte gagnée !';
            el('strong', 'logique-carte-titre', c).textContent = p.monde.carte.titre;
            texte(el('p', '', c), p.monde.carte.texte);
            var i = MONDES.indexOf(p.monde);
            if (MONDES[i + 1] && !MONDES[i + 1].libre) el('p', '', bilan).textContent = '🔓 Le monde ' + (i + 2) + ' est ouvert : ' + MONDES[i + 1].titre + '.';
        }
        if (p.monde.defi) {
            var marche = p.monde.niveaux.indexOf(p.niveau), haut = marche === p.monde.niveaux.length - 1;
            texte(el('p', '', bilan), et < 2 ? 'Il faut au moins **90 %** de bonnes réponses pour ' + (haut ? 'gagner la première place.' : 'monter sur la marche suivante.') :
                ['🥉 Troisième place gagnée ! La deuxième marche est ouverte.', '🥈 Deuxième place gagnée ! La plus haute marche est ouverte.', '🥇 Première place : tu es en haut du podium !'][marche]);
        }
        var act = el('div', 'logique-actions', bilan);
        bouton(act, 'secondaire', '↻ Rejouer ce niveau', function () { jouer(p.monde, p.niveau); });
        var suivant = prochain(p.monde, p.niveau);
        if (et >= 1 && suivant) bouton(act, '', 'Niveau suivant →', function () { jouer(suivant.monde, suivant.niveau); });
        bouton(act, et >= 1 && suivant ? 'secondaire' : '', 'Carte des mondes', carte).focus();
    }

    function prochain(m, n) {
        var t = tousNiveaux(), k = -1;
        t.forEach(function (x, i) { if (x.niveau === n) k = i; });
        var s = t[k + 1];
        if (!s) return null;
        var j = s.monde.niveaux.indexOf(s.niveau);
        return niveauOuvert(s.monde, j) ? s : null;
    }

    /* ---------- En ligne : même table que les automatismes (exercice « logique:<id> ») ---------- */
    function enregistrer(p, score, total, et) {
        if (!session || !window.Interactif) return;
        p.etat.textContent = 'Enregistrement…';
        Interactif.rpc('enregistrer', {
            p_jeton: session.jeton, p_exercice: 'logique:' + p.niveau.id, p_score: score, p_total: total,
            p_details: { etoiles: et, mention: MENTIONS[et], reponses: p.details }, p_duree: Math.round((Date.now() - p.debut) / 1000)
        }).then(function () { p.etat.textContent = '✓ Résultat enregistré.'; },
            function (x) { p.etat.textContent = 'Résultat gardé sur cet appareil seulement (' + x.message + ').'; });
    }
    function chargerEnLigne() {
        if (!session || !window.Interactif) return;
        var s = session;
        Interactif.rpc('mes_resultats', { p_jeton: s.jeton }).then(function (l) {
            if (session !== s) return;
            var change = false;
            (l || []).forEach(function (r) {
                var m = /^logique:(.+)$/.exec(r.exercice || '');
                if (!m) return;
                var et = r.details && typeof r.details.etoiles === 'number' ? r.details.etoiles : etoiles(r.total - r.score, r.total);
                if (!(meilleures[m[1]] >= et)) { meilleures[m[1]] = et; change = true; }
            });
            if (change) { ecrire(); if (!partie) carte(); }
        }, function () {});
    }

    return {
        mondes: MONDES,
        // « comptes » : seuls ces comptes voient l'onglet Logique ; null = tous les élèves de Seconde (ouvert le 2026-12-06)
        comptes: null,
        visible: function (s) { var l = this.comptes; return !!s && (!l || l.indexOf(String(s.code || '').toUpperCase()) >= 0); },
        eleve: function (s, conteneur) {
            zone = conteneur || document.getElementById('logique-zone');
            if (!zone) return;
            session = s || null;
            if (!s) { zone.textContent = ''; return; }
            code = String(s.code || '').toUpperCase(); meilleures = lire(); toutOuvert = false;
            carte();
            chargerEnLigne();
        }
    };
})();
