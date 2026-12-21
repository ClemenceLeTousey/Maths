/* Onglet « Apprendre » (icône cerveau, 19/12/2026) : diaporama à découvrir seul + conseils pour bien apprendre.
   EN TEST : seuls les comptes de « comptes » (en bas du fichier) voient l'onglet ; null = tous les élèves de Seconde.
   Idées tirées des séances d'AP « sciences cognitives » (Site - Coulisses/Ressources du site/Apprendre) ; textes et dessins refaits.
   Rien n'est envoyé en ligne : l'univers choisi et le défi de la semaine restent sur l'appareil. */
window.APPRENDRE = (function () {
    'use strict';

    /* ---------- Textes : univers au choix ---------- */
    var UNIVERS = {
        // Sport
        tennis: { nom: 'Tennis', ico: '🎾',
            debut: 'Les premiers services finissent dans le filet. Il faut penser au lancer, au bras, aux jambes, à la raquette : trop de choses à la fois.',
            gamme: 'Des paniers entiers de services, toujours le même geste.',
            declic: 'Le geste part tout seul. En match, tu penses à <b>où</b> servir, plus à <b>comment</b> servir.' },
        ping: { nom: 'Tennis de table', ico: '🏓',
            debut: 'La balle va trop vite. Elle finit dans le filet ou loin derrière la table, et les effets d’en face te piègent à chaque fois.',
            gamme: 'Des échanges réguliers, coup droit puis revers, des centaines de balles avec le même geste.',
            declic: 'Tu lis l’effet avant que la balle arrive et ton poignet s’adapte. Tu penses à <b>où</b> la placer.' },
        hand: { nom: 'Handball', ico: '🤾',
            debut: 'Au poste de pivot, tu reçois la balle dos au but, avec quelqu’un sur le dos. Le temps de réfléchir, l’occasion est passée.',
            gamme: 'Des gammes de pivot : réception, appui, rotation, tir. Et on recommence.',
            declic: 'Tes appuis se placent tout seuls. Tu peux regarder la défense et choisir ton côté.' },
        foot: { nom: 'Football', ico: '⚽',
            debut: 'Tu regardes tes pieds, la balle t’échappe, et quand tu lèves la tête, tout le monde a bougé.',
            gamme: 'Des conduites de balle entre les plots, des passes contre un mur, pied droit et pied gauche.',
            declic: 'La balle reste près de toi sans que tu la regardes. Tu vois enfin les appels de ton équipe.' },
        basket: { nom: 'Basket', ico: '🏀',
            debut: 'Tu dribbles en fixant le ballon et tes tirs touchent à peine l’arceau.',
            gamme: 'Des séries de lancers francs, toujours la même routine, et des dribbles des deux mains.',
            declic: 'Le geste part tout seul, même avec la fatigue. Tu penses à la défense, plus à ton coude.' },
        escalade: { nom: 'Escalade', ico: '🧗',
            debut: 'Tu serres les prises beaucoup trop fort. Tes avant-bras brûlent et tu bloques à trois mètres du sol.',
            gamme: 'Des voies faciles pour bien poser ses pieds, et le même passage difficile essayé dix fois.',
            declic: 'Tu pousses sur tes jambes sans y penser. Tu lis la voie d’en bas et tu prévois tes mouvements.' },
        natation: { nom: 'Natation', ico: '🏊',
            debut: 'Bras, jambes, respiration : impossible de tout coordonner. Tu bois la tasse et une longueur t’épuise.',
            gamme: 'Des longueurs avec une planche, juste les jambes, puis juste les bras, puis tout ensemble.',
            declic: 'Ta respiration s’est calée toute seule. Tu penses à ton allure et tu enchaînes les longueurs.' },
        danse: { nom: 'Danse', ico: '💃',
            debut: 'Tu comptes les temps dans ta tête, tu pars du mauvais pied et tes bras oublient de suivre.',
            gamme: 'Le même enchaînement, lentement, puis au bon tempo, encore et encore devant le miroir.',
            declic: 'Ton corps connaît la suite. Tu écoutes la musique et tu peux enfin y mettre ton style.' },
        skate: { nom: 'Skate', ico: '🛹',
            debut: 'La planche part sans toi. Pour réussir un seul ollie, il faut des dizaines d’essais et quelques bleus.',
            gamme: 'Le même mouvement de pied, à l’arrêt, puis en roulant, session après session.',
            declic: 'Tes pieds savent quoi faire. Tu regardes l’obstacle, plus ta planche.' },
        cheval: { nom: 'Équitation', ico: '🐴',
            debut: 'Tu rebondis sur la selle, tes jambes bougent dans tous les sens et le cheval décide à ta place.',
            gamme: 'Des tours de manège au trot, parfois sans étriers, pour trouver l’équilibre.',
            declic: 'Tu accompagnes le mouvement sans y penser. Tu te concentres sur ton parcours et sur ton cheval.' },
        voile: { nom: 'Voile', ico: '⛵',
            debut: 'Tu pousses la barre du mauvais côté, la voile claque, la bôme te frôle la tête et le bateau s’arrête face au vent.',
            gamme: 'Des virements de bord entre deux bouées, encore et encore, par tous les vents.',
            declic: 'Tu sens le vent sur ton visage et ta main règle la voile. Tu penses à ta trajectoire.' },
        // Musique
        guitare: { nom: 'Guitare', ico: '🎸',
            debut: 'Les cordes font mal au bout des doigts, les accords grésillent et chaque changement prend trois secondes.',
            gamme: 'Des gammes et des changements d’accords, lentement, un peu chaque jour.',
            declic: 'La corne s’est formée, la main gauche se place toute seule. Tu écoutes enfin la musique que tu joues.' },
        piano: { nom: 'Piano', ico: '🎹',
            debut: 'La main droite y arrive, la gauche aussi. Mais les deux ensemble, c’est la panne générale.',
            gamme: 'Des gammes, puis chaque main séparément, lentement, avant de les réunir.',
            declic: 'Tes mains sont devenues indépendantes. Tu penses aux nuances, plus aux touches.' },
        flute: { nom: 'Flûte traversière', ico: '🎶',
            debut: 'Tu souffles… et il ne sort que de l’air. Il faut chercher longtemps la position des lèvres pour obtenir une seule note, et la tête tourne.',
            gamme: 'Des sons tenus, longs et réguliers, un peu chaque jour, puis des gammes.',
            declic: 'Tes lèvres trouvent leur place toutes seules. Tu penses à la mélodie et à ton souffle.' },
        violon: { nom: 'Violon', ico: '🎻',
            debut: 'Ça grince. Aucun repère sur le manche : un millimètre d’écart et la note est fausse.',
            gamme: 'Des cordes à vide pour l’archet, des gammes lentes pour la justesse.',
            declic: 'Tes doigts tombent au bon endroit et ton oreille corrige aussitôt. Le son devient beau.' },
        batterie: { nom: 'Batterie', ico: '🥁',
            debut: 'Dès que le pied bouge, les mains se trompent. Tes bras et tes jambes refusent de faire des choses différentes.',
            gamme: 'Le même rythme au métronome, très lentement, puis un peu plus vite chaque jour.',
            declic: 'Chaque membre fait sa partie tout seul. Tu écoutes le reste du groupe.' },
        chant: { nom: 'Chant', ico: '🎤',
            debut: 'Tu manques de souffle avant la fin de la phrase et les notes aiguës t’échappent.',
            gamme: 'Des vocalises et des exercices de respiration, avant chaque chanson.',
            declic: 'Ton souffle se place de lui-même. Tu penses aux paroles et à l’émotion.' },
        // Créer
        dessin: { nom: 'Dessin', ico: '✏️',
            debut: 'Dans ta tête, c’était un visage. Sur la feuille, les yeux ne sont pas à la même hauteur et la main ressemble à une fourchette.',
            gamme: 'Des carnets de croquis : des mains, des yeux, des cubes en perspective, par dizaines.',
            declic: 'Ton œil repère les proportions et ta main suit. Tu choisis ce que tu veux raconter.' },
        cuisine: { nom: 'Cuisine', ico: '🍳',
            debut: 'Tu relis la recette à chaque ligne, les pâtes débordent et les oignons brûlent pendant ce temps.',
            gamme: 'Refaire les mêmes bases : couper, saisir, assaisonner, monter une sauce.',
            declic: 'Tu surveilles trois casseroles à l’oreille et à l’odeur. Tu inventes tes propres recettes.' },
        couture: { nom: 'Couture', ico: '🧵',
            debut: 'Le fil casse, la couture zigzague et il faut tout découdre.',
            gamme: 'Des lignes droites sur des chutes de tissu, puis des courbes, puis des ourlets.',
            declic: 'Tes mains guident le tissu sans à-coups. Tu imagines tes propres modèles.' },
        cartes: { nom: 'Tours de cartes', ico: '🃏',
            debut: 'Les cartes tombent par terre et tout le monde a vu le truc.',
            gamme: 'La même manipulation des centaines de fois, devant un miroir.',
            declic: 'Tes doigts travaillent en secret. Toi, tu regardes ton public et tu racontes une histoire.' },
        // Technique et jeux
        meca: { nom: 'Mécanique', ico: '🔧',
            debut: 'Trop de pièces, trop de vis, et il en reste toujours une à la fin. Tu ne sais pas par où commencer.',
            gamme: 'Démonter, nettoyer, remonter. Puis recommencer sur un autre moteur.',
            declic: 'Tu reconnais une panne au bruit. Tes mains trouvent le bon outil et tu réfléchis à la cause.' },
        brico: { nom: 'Bricolage', ico: '🔨',
            debut: 'Le clou se tord, la planche est coupée de travers et l’étagère penche.',
            gamme: 'Mesurer, tracer, couper, visser : les mêmes gestes à chaque projet.',
            declic: 'Tes coupes sont droites du premier coup. Tu conçois tes meubles au lieu de suivre la notice.' },
        code: { nom: 'Coder', ico: '💻',
            debut: 'Vingt lignes de programme, douze messages d’erreur, et une heure perdue pour deux points oubliés.',
            gamme: 'Des petits programmes, beaucoup de bugs, et des boucles écrites encore et encore.',
            declic: 'Tu écris une boucle sans réfléchir à sa syntaxe et tu comprends les messages d’erreur. Tu penses à ton idée.' },
        jeux: { nom: 'Jeux vidéo', ico: '🎮',
            debut: 'Tu regardes la manette pour trouver le bon bouton, tu te perds sur la carte et tu rates tes combinaisons.',
            gamme: 'Refaire le même niveau, la même combinaison, le même trajet, des dizaines de fois.',
            declic: 'Tes doigts connaissent les touches et tu te repères sans la carte. Tu penses à ta stratégie.' },
        echecs: { nom: 'Échecs', ico: '♟️',
            debut: 'Tu calcules le trajet de chaque pièce et tu perds ta dame sans l’avoir vu venir.',
            gamme: 'Des petits problèmes d’échecs, tous les jours, et l’analyse de ses parties perdues.',
            declic: 'Tu reconnais les situations d’un coup d’œil. Tu construis un plan plusieurs coups à l’avance.' },
        cube: { nom: 'Rubik’s Cube', ico: '🧩',
            debut: 'Tu finis une face… et tu détruis tout en essayant la deuxième.',
            gamme: 'Les mêmes suites de mouvements, répétées jusqu’à ce que les doigts les connaissent.',
            declic: 'Tes doigts enchaînent tout seuls. Pendant ce temps, tes yeux préparent la suite.' },
        // Tous les jours
        marcher: { nom: 'Marcher', ico: '👣',
            debut: 'Tu ne t’en souviens pas, mais il y a eu des centaines de chutes. Et personne n’a dit : « La marche, ce n’est pas pour toi. »',
            gamme: 'Se lever, faire deux pas, tomber, se relever. Toute la journée, pendant des mois.',
            declic: 'Tu marches en parlant, en rêvant, en montant un escalier. Tu n’y penses même plus.' },
        conduire: { nom: 'Conduire', ico: '🚗',
            debut: 'Embrayage, vitesses, rétroviseurs, panneaux, piétons : tout arrive en même temps, et la voiture cale au feu vert.',
            gamme: 'Des heures de conduite : démarrages en côte, créneaux, ronds-points.',
            declic: 'Tes pieds et tes mains passent les vitesses tout seuls. Ton attention reste sur la route.' },
        velo: { nom: 'Vélo', ico: '🚲',
            debut: 'Pédaler, tenir le guidon, regarder devant, freiner : trop d’un coup. Et tu tombes.',
            gamme: 'Des allers-retours sur un parking, avec quelqu’un qui tient la selle, puis qui la lâche.',
            declic: 'Tu ne penses plus à ton équilibre depuis des années. Tu regardes la route.' },
        langue: { nom: 'Parler une langue', ico: '💬',
            debut: 'Tu traduis chaque mot dans ta tête et, quand ta phrase est prête, la conversation est déjà loin.',
            gamme: 'Écouter, répéter, réviser son vocabulaire, oser parler avec des fautes.',
            declic: 'Les mots viennent sans traduire. Tu penses à ce que tu veux dire, plus à la grammaire.' }
    };
    var FAMILLES = [   // ordre d'affichage
        ['Sport', 'tennis ping hand foot basket escalade natation voile danse skate cheval'],
        ['Musique', 'guitare piano flute violon batterie chant'],
        ['Créer', 'dessin cuisine couture cartes'],
        ['Technique et jeux', 'meca brico code jeux echecs cube'],
        ['Tous les jours', 'marcher velo conduire langue']
    ];

    var HERBE = [
        'Personne n’est encore passé. C’est une notion toute neuve : avancer demande un gros effort, et c’est normal.',
        'Premier passage : quelques herbes couchées. Tu as compris en classe, mais demain, retrouveras-tu la trace ?',
        'Deuxième passage : on devine une trace. Tu hésites encore, mais tu sais par où commencer.',
        'Troisième passage : un sentier se dessine. Tu avances plus vite.',
        'Quatrième passage : le sentier est net. Tu peux lever la tête et regarder autour de toi.',
        'Le chemin est tracé ! Tu l’empruntes sans y penser : c’est devenu un automatisme.'
    ];

    var DEFIS = [
        'Faire mes automatismes sur 3 jours différents, plutôt que tout le même jour',
        'Refaire, cahier fermé, un exercice que j’avais raté',
        'Réciter les formules du chapitre de mémoire, puis vérifier',
        'Travailler 20 minutes avec le téléphone dans une autre pièce',
        'Poser une question, en classe ou par message',
        // à partir d'ici : « Tu fais déjà tout ça ? » (NB_DEFIS_BASE ; ajouter à la fin, le choix est retenu par son numéro)
        'Chercher un exercice rouge de la feuille en cours',
        'Faire un devoir « Pour aller plus loin »',
        'Rester 20 minutes sur un problème qui me résiste, sans regarder la correction',
        'Résoudre un même exercice de deux façons différentes',
        'Expliquer une méthode à quelqu’un, sans donner la réponse'
    ], NB_DEFIS_BASE = 5;

    // sources vérifiées le 21/12/2026 ; lien(texte, adresse) ; doi : études originales, en anglais
    function lien(t, a) { return '<a href="' + a + '" target="_blank" rel="noopener">' + t + '</a>'; }
    function doi(t, d) { return lien(t, 'https://doi.org/' + d); }
    var JEUNES = lien('Les neuromythes à l’école, article écrit pour les jeunes', 'https://kids.frontiersin.org/fr/articles/10.3389/frym.2020.00049-fr');

    // x : affirmation ; v : vraie ou non ; e : réponse ; p : preuve ; s : sources
    var MYTHES = [
        { x: 'On n’utilise que 10 % de son cerveau.', v: false,
            e: 'On se sert de toutes les régions de son cerveau, même en dormant. D’où sort ce chiffre ? D’aucune mesure. Au début du XXe siècle, le psychologue William James écrit que nous n’exploitons qu’une petite partie de nos capacités, sans donner de nombre. En 1936, la préface d’un livre à succès transforme l’idée en « 10 % ». Le cinéma, avec <i>Lucy</i> par exemple, a fait le reste.',
            p: 'l’imagerie cérébrale ne montre aucune région éteinte en permanence. Et ton cerveau pèse environ 2 % de ton poids, mais consomme environ 20 % de ton énergie : ce serait cher payé pour 90 % d’inutile.',
            s: [JEUNES, lien('Santé.fr', 'https://www.sante.fr/decryptage/nos-reponses/utilise-t-vraiment-seulement-10-de-notre-cerveau')] },
        { x: 'Dormir aide à retenir ce qu’on a appris.', v: true,
            e: 'Pendant que tu dors, ton cerveau réactive une partie de ce que tu as appris et le range dans la mémoire à long terme. Comme s’il repassait sur le chemin sans toi. Mais il faut avoir travaillé avant : on n’apprend pas une leçon en dormant dessus !',
            p: 'des chercheurs <b>de Caen</b> et de Liège ont fait apprendre des mots à 26 jeunes adultes. La moitié a dormi la nuit suivante, l’autre non. Trois jours plus tard, les tests et l’IRM ont montré le rôle essentiel du sommeil pour retenir ce qui est important.',
            c: 'réviser un peu le soir puis dormir vaut mieux que réviser jusqu’à 2 h du matin. Entre 13 et 18 ans, il est recommandé de dormir 8 à 10 heures.',
            s: [lien('Inserm, 2011', 'https://presse.inserm.fr/wp-content/uploads/2011/02/cp_hippocampe_sommeil_150211.pdf'), doi('Rasch et Born, 2013', '10.1152/physrev.00032.2012'), doi('durée de sommeil recommandée', '10.5664/jcsm.5866')] },
        { x: 'Il y a des gens « cerveau gauche », faits pour les maths, et des gens « cerveau droit ».', v: false,
            e: 'Il y a une part de vérité : certaines tâches s’appuient davantage sur un côté, comme le langage, plutôt à gauche chez la plupart des gens. Mais les deux moitiés travaillent presque toujours ensemble, en maths comme en dessin.',
            p: 'en 2013, des chercheurs américains ont comparé les IRM de 1 011 personnes de 7 à 29 ans. Ils n’ont trouvé aucun profil global « cerveau gauche » ou « cerveau droit ».',
            s: [JEUNES, doi('Nielsen et ses collègues, 2013', '10.1371/journal.pone.0071275')] },
        { x: 'Avec l’habitude, on travaille aussi bien en surveillant son téléphone.', v: false,
            e: 'L’attention ne fait pas deux choses à la fois : elle saute de l’une à l’autre, et chaque aller-retour coûte du temps et des erreurs. Une simple notification suffit, même si tu n’y réponds pas.',
            p: 'en 2015, des étudiants ont fait un test d’attention pendant que les chercheurs appelaient certains d’entre eux ou leur envoyaient un message. Ceux dont le téléphone s’est manifesté ont fait nettement plus d’erreurs, sans même l’avoir touché.',
            s: [doi('Stothart et ses collègues, 2015', '10.1037/xhp0000100'), doi('Rubinstein et ses collègues, 2001', '10.1037/0096-1523.27.4.763')] }
    ];
    var ENCRES = [['BLEU', 'r'], ['VERT', 'b'], ['ROUGE', 'v'], ['JAUNE', 'b'], ['VERT', 'r'], ['BLEU', 'j'], ['ROUGE', 'b'], ['JAUNE', 'v'], ['BLEU', 'v'], ['ROUGE', 'j']];

    var CONSEILS = [
        { i: '💡', t: 'Comprends d’abord', x: 'On retient mal ce qu’on n’a pas compris. Cherche le sens de chaque mot et de chaque symbole, surtout dans les définitions.' },
        { i: '📕', t: 'Cache et récite', x: 'Ferme le cahier et écris ce dont tu te souviens : une définition, une formule, une méthode. Rouvre-le ensuite pour vérifier.', o: 'reviser', l: 'Ouvrir Réviser' },
        { i: '📅', t: 'Un peu, souvent', x: 'Trois fois 10 minutes dans la semaine valent mieux que 30 minutes la veille du devoir.', o: 'automatismes', l: 'Faire mes automatismes' },
        { i: '🔀', t: 'Mélange', x: 'Change de type d’exercice. C’est plus difficile, mais tu apprends à reconnaître quelle méthode utiliser, comme en devoir.' },
        { i: '🔁', t: 'Refais tes ratés', x: 'Lis la correction, cache-la, puis refais l’exercice en entier. Recommence quelques jours plus tard.', o: 'remediation', l: 'Ouvrir Remédiation' },
        { i: '🗣️', t: 'Explique', x: 'Raconte la méthode à quelqu’un, ou à voix haute pour toi. L’endroit où tu bloques, c’est ce qu’il faut revoir.' },
        { i: '📵', t: 'Une chose à la fois', x: 'Éloigne le téléphone, travaille 20 minutes, puis fais une vraie pause. Chaque notification te fait perdre le fil.' },
        { i: '😴', t: 'Dors', x: 'Pendant ton sommeil, ton cerveau consolide ce que tu as appris dans la journée. Et quand on est fatigué, on fonctionne moins bien : en devoir, en cours, et toute la journée en général.' },
        { i: '✋', t: 'Demande', x: 'Si tu bloques depuis 10 minutes, note précisément où, et pose ta question.', o: 'echange', l: 'Écrire un message' }
    ];

    /* ---------- État ---------- */
    var zone, session, num = 0, univers = null, passages = 0, liens = 0, jours = {}, reponse = null, defi = null, chronos = {}, depart = null, encre = false, mythes = {}, conseils = false, bulle = false, duo = 0, numSuite = 0, chif = 0, minuterie = null, video = 0, ours = null;   // chif : 0 consigne, 1 chiffres affichés, 2 rappel, 3 réponse ; video : 0 consigne, 1 lecture, 2 réponse
    var VIDEO = 'KB_lTKZm1Ts';

    function cle(n) { return 'apprendre:' + String(session && session.code || '').toUpperCase() + ':' + n; }
    function lire(n) { try { return localStorage.getItem(cle(n)); } catch (e) { return null; } }
    function garder(n, v) { try { localStorage.setItem(cle(n), v); } catch (e) {} }
    function u() { return UNIVERS[univers] || UNIVERS.tennis; }
    function lundi() {
        var d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7);
        return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    }

    /* ---------- Dessins ---------- */
    // herbes hautes : tirage fixe (toujours le même pré) ; plus on passe, plus les herbes du sentier sont basses
    var BRINS = (function () {
        var g = 7, l = [];
        function h() { g = (g * 16807) % 2147483647; return g / 2147483647; }
        for (var y = 52; y <= 236; y += 7) for (var x = -4 + h() * 8; x < 404; x += 7 + h() * 4) l.push([x, y + h() * 5, h(), h()]);
        return l;
    })();
    // pre(p) : pré entier ; pre(p, 'a') et pre(p, 'b') : moitiés de la comparaison, sentiers de formes différentes
    function pre(p, cote) {
        function milieu(y) { return cote === 'b' ? 206 - 40 * Math.sin((y - 20) / 62) + 9 * Math.sin(y / 15) : 200 + 46 * Math.sin((y - 50) / 34); }
        var s = '<rect width="400" height="240" class="ap-ciel"/><circle cx="345" cy="26" r="13" class="ap-soleil"/><rect y="44" width="400" height="196" class="ap-sol"/>', d = '', y;
        for (y = 46; y <= 244; y += 6) d += (d ? 'L' : 'M') + milieu(y).toFixed(1) + ' ' + y;
        s += '<path d="' + d + '" class="ap-terre" style="stroke-width:' + (10 + 5 * p) + ';opacity:' + (p / 5) + '"/>';
        BRINS.forEach(function (b) {
            if (cote && (b[0] < 85 || b[0] > 315)) return;
            if (cote === 'b') b = [400 - b[0], b[1], b[3], b[2]];   // autre pré : herbes en miroir
            var ecart = Math.abs(b[0] - milieu(b[1])), dans = ecart < 9 + 2.6 * p;
            if (dans && p === 5) return;
            var taille = (17 + 11 * b[2]) * (dans ? 1 - p * 0.18 : 1), pli = (b[3] - 0.5) * 9 + (dans ? p * 4 * (b[0] < milieu(b[1]) ? -1 : 1) : 0);
            s += '<path d="M' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + 'q0 ' + (-taille * 0.6).toFixed(1) + ' ' + pli.toFixed(1) + ' ' + (-taille).toFixed(1) + '" class="ap-brin b' + Math.floor(b[3] * 3) + '"/>';
        });
        return '<svg viewBox="' + (cote ? '95 0 210 240' : '0 0 400 240') + '" role="img" aria-label="Pré d’herbes hautes, sentier tracé à ' + p * 20 + ' %">' + s + '</svg>';
    }

    function neurones(n) {
        var e = 1.2 + n * 2.2, s = '';
        function cellule(x, y, r, nom, yNom) {
            for (var a = 0; a < 7; a++) {
                var t = a * 0.9 + x, c = Math.cos(t), z = Math.sin(t);
                s += '<path d="M' + (x + c * r * .8) + ' ' + (y + z * r * .8) + 'q' + c * 12 + ' ' + z * 8 + ' ' + (c * 20 - z * 7) + ' ' + (z * 20 + c * 7) + '" class="ap-dendrite"/>';
            }
            s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="ap-cellule"/><text x="' + x + '" y="' + yNom + '" text-anchor="middle">' + nom + '</text>';
        }
        s += '<path d="M82 92C150 40 235 150 318 92" class="ap-axone" style="stroke-width:' + e + ';opacity:' + (0.35 + n * 0.16) + '"/>';
        if (n) s += '<circle r="' + (4 + n) + '" class="ap-signal"><animateMotion dur="' + (3.2 - n * 0.6) + 's" repeatCount="indefinite" path="M82 92C150 40 235 150 318 92"/></circle>';
        cellule(70, 92, 20, 'La question', 150); cellule(330, 92, 20, 'La méthode', 150);
        return '<svg viewBox="0 0 400 165" role="img" aria-label="Deux neurones reliés ; force de la connexion : ' + n + ' sur 4">' + s + '</svg>';
    }

    // courbe de l'oubli : schéma (exponentielle avec plancher), chaque révision remonte presque en haut (SOMMET, pas 100 %) et ralentit l'oubli
    var REVISIONS = [1, 3, 7, 14], SOMMET = 0.93;
    function courbe() {
        function X(t) { return 44 + t * 11.3; } function Y(r) { return 200 - r * 170; }
        var yNom = 0;   // hauteur du nom de la courbe bleue, juste au-dessus d'elle
        function trace(liste) {
            var d = 'M' + X(0) + ' ' + Y(1), depart = 0, force = 2.2, k = 0, haut = 1;
            function reste(t) { return 0.12 + (haut - 0.12) * Math.exp(-(t - depart) / force); }
            for (var t = 0; t <= 30.001; t += 0.25) {
                d += 'L' + X(t).toFixed(1) + ' ' + Y(reste(t)).toFixed(1);
                if (t === 21) yNom = Y(reste(t)) - 9;
                if (k < liste.length && t >= liste[k]) { depart = liste[k]; force *= 2.4; haut = SOMMET; k++; d += 'L' + X(t).toFixed(1) + ' ' + Y(haut); }
            }
            return d;
        }
        var faites = REVISIONS.filter(function (j) { return jours[j]; }), s = '';
        s += '<path d="M44 22V200H388" class="ap-axe"/><text x="44" y="14">Ce dont je me souviens</text><text x="388" y="234" text-anchor="end">Jours après le cours</text>';
        [0, 7, 14, 21, 30].forEach(function (t) { s += '<text x="' + X(t) + '" y="217" text-anchor="middle">' + t + '</text>'; });
        s += '<text x="38" y="' + (Y(1) + 4) + '" text-anchor="end">tout</text><text x="38" y="204" text-anchor="end">rien</text>';
        s += '<path d="' + trace([]) + '" class="ap-oubli"/><text x="' + X(30) + '" y="195" text-anchor="end" class="ap-nom-oubli">Sans réviser</text>';
        if (faites.length) s += '<path d="' + trace(faites) + '" class="ap-memoire"/><text x="' + X(30) + '" y="' + yNom.toFixed(1) + '" text-anchor="end" class="ap-nom-memoire">Avec révisions</text>';
        faites.forEach(function (j) { s += '<circle cx="' + X(j) + '" cy="' + Y(SOMMET) + '" r="5" class="ap-point"/>'; });
        return '<svg viewBox="0 0 400 240" role="img" aria-label="Schéma de la courbe de l’oubli avec ' + faites.length + ' révision(s)">' + s + '</svg>';
    }
    function texteCourbe() {
        var n = REVISIONS.filter(function (j) { return jours[j]; }).length;
        return ['Appuie sur un jour pour ajouter une révision.',
            'Une révision : la mémoire remonte, pas tout à fait jusqu’en haut, mais elle redescend <b>moins vite</b> qu’avant.',
            'Deux révisions : la pente s’adoucit encore.',
            'Trois révisions : l’oubli ralentit nettement.',
            'Quatre petites révisions espacées : un mois après, il reste bien plus que sans réviser.'][n];
    }

    /* ---------- Diapos ---------- */
    function bouton(action, texte, classe, pression) {
        return '<button type="button" class="' + (classe || 'ap-btn') + '" data-ap="' + action + '"' + (pression === undefined ? '' : ' aria-pressed="' + !!pression + '"') + '>' + texte + '</button>';
    }
    var DIAPOS = [
        { t: 'Tu sais déjà apprendre', c: function () {
            return '<p>Pense à quelque chose que tu fais bien aujourd’hui et que tu ne savais pas faire avant. Choisis l’exemple qui te parle le plus :</p>' +
                FAMILLES.map(function (f) {
                    return '<div class="ap-famille"><b>' + f[0] + '</b><div class="ap-univers">' + f[1].split(' ').map(function (k) {
                        return bouton('univers:' + k, '<span aria-hidden="true">' + UNIVERS[k].ico + '</span>' + UNIVERS[k].nom, 'ap-carte-u', univers === k);
                    }).join('') + '</div></div>';
                }).join('') +
                (univers ? (bulle ? '<div class="ap-parole" role="status"><b>' + u().ico + ' ' + u().nom + ', au début…</b> ' + u().debut + '<i></i></div>' : '') + '<p>Ça te rappelle quelque chose ? Passe à la suite.</p>' : '<p class="aide">Ta passion n’y est pas ? Prends la plus proche : l’histoire est la même.</p>');
        } },
        { t: 'La recette est toujours la même', c: function () {
            return '<ol class="ap-etapes"><li><b>C’est dur.</b> ' + u().debut + '</li><li><b>On fait ses gammes.</b> ' + u().gamme + '</li><li><b>Ça devient naturel.</b> ' + u().declic + '</li></ol>' +
                '<p class="ap-retenir">Les efforts du début ne veulent pas dire que « ce n’est pas pour toi ». Ils veulent dire que tu es en train d’apprendre.</p>';
        } },
        { t: 'Le chemin dans les herbes hautes', c: function () {
            return '<p>Apprendre, c’est comme traverser un pré. Essaie : passe plusieurs fois, puis laisse passer du temps.</p><div class="ap-dessin">' + pre(passages) + '</div>' +
                '<div class="ap-actions">' + bouton('passer', '👣 Passer') + bouton('attendre', '🌱 Ne pas revenir') + '</div><p class="ap-bulle" aria-live="polite">' + HERBE[passages] + '</p>';
        } },
        { t: 'Pourquoi certains vont plus vite ?', c: function () {
            return '<p>Camille et Sacha font le même exercice, le même jour. Sacha avance vite, Camille se bat avec les herbes. Compare leurs chemins :</p>' +
                '<div class="ap-duel"><figure><figcaption>Camille</figcaption>' + pre(duo, 'a') + '</figure><figure><figcaption>Sacha</figcaption>' + pre(Math.min(5, 3 + duo), 'b') + '</figure></div>' +
                '<div class="ap-actions">' + bouton('duo', duo < 5 ? '👣 Un passage de plus chacun' : '↺ Recommencer') + '</div><p class="ap-bulle" aria-live="polite">' +
                ['Le chemin de Sacha est <b>déjà à moitié tracé</b>. Ce n’est pas son premier passage : une notion vue l’an dernier, de l’entraînement à la maison, quelqu’un qui lui a expliqué…',
                 'Sacha garde de l’avance. Mais regarde bien : Camille a déjà une trace.',
                 'Pour Sacha, c’est devenu facile. Pour Camille, le sentier commence à se voir.',
                 'Camille avance maintenant comme Sacha au début.',
                 'Encore un petit effort : les herbes ne gênent presque plus.',
                 'Les deux chemins sont tracés ! Ils n’ont pas la même forme : chacun a sa façon d’y arriver. Et à l’arrivée, on ne voit plus qui avait de l’avance.'][duo] +
                '</p><p class="ap-retenir">Ne compare pas ta vitesse à celle des autres. Compare ton chemin d’aujourd’hui à celui d’hier.</p>';
        } },
        { t: 'Dans ton cerveau, c’est pareil', c: function () {
            return '<p>Ton cerveau contient des milliards de neurones reliés entre eux. Quand tu utilises une connaissance, des connexions s’activent. Plus elles servent, plus elles se renforcent.</p><div class="ap-dessin">' + neurones(liens) + '</div>' +
                '<div class="ap-actions">' + bouton('activer', liens < 4 ? '⚡ S’entraîner' : '↺ Recommencer') + '</div><p class="ap-bulle" aria-live="polite">' +
                ['La connexion est fragile : retrouver la méthode est lent.', 'Le signal passe, mais doucement.', 'La connexion se renforce : tu hésites moins.', 'Le signal passe bien : la méthode vient vite.', 'Connexion solide : tu vois la question, la méthode te vient.'][liens] +
                '</p><p class="ap-retenir">Ce n’est pas « être bon ou mauvais en maths » : ton cerveau change quand tu t’entraînes.</p><p class="ap-preuve"><b>🔬 La preuve :</b> en 2004, des chercheurs ont fait passer des IRM à des adultes avant et après trois mois d’entraînement au jonglage. Des zones de leur cerveau qui servent à percevoir le mouvement avaient grossi. Après trois mois sans jongler, elles avaient en partie diminué : l’herbe repousse !</p><p class="aide">Pour vérifier : ' + doi('Draganski et ses collègues, 2004', '10.1038/427311a') + '.</p>';
        } },
        // empan : 12 chiffres isolés (trop pour la mémoire de travail), puis les mêmes en 3 dates connues
        { t: 'Combien de choses en tête ?', c: function () {
            var dates = SUITES[numSuite % SUITES.length], deja = numSuite > 0;   // deja : l'astuce des dates est connue
            var suite = '<p class="ap-chiffres">' + dates.map(function (d) { return d[0]; }).join('').split('').join(' ') + '</p>';
            if (chif === 0) return '<p>' + (deja ? '<b>Nouvelle suite !</b> Cette fois, tu connais l’astuce : cherche les dates.</p><p>Les chiffres vont s’afficher pendant <b>6 secondes</b>.' : 'Une suite de chiffres va s’afficher pendant <b>6 secondes</b>. Retiens-en le plus possible, dans l’ordre, sans rien noter.') + '</p><div class="ap-actions">' + bouton('chif:1', '▶ C’est parti') + '</div>';
            if (chif === 1) return '<p>Retiens…</p>' + suite;
            if (chif === 2) return '<p>C’est fini ! Récite la suite, ou écris-la sur un papier. Combien de chiffres as-tu retrouvés ?</p><div class="ap-actions">' + bouton('chif:3', 'Voir la réponse') + '</div>';
            var listeDates = '<p class="ap-chiffres">' + dates.map(function (d) { return d[0]; }).join(' · ') + '</p><ul class="ap-dates">' + dates.map(function (d) { return '<li><b>' + d[0] + '</b> : ' + d[1] + '</li>'; }).join('') + '</ul>';
            var autre = '<div class="ap-actions">' + bouton('chif:0', '↺ Essayer avec d’autres chiffres', 'secondaire') + '</div>';
            if (deja) return suite + '<p>Et regroupés :</p>' + listeDates + '<p class="ap-bulle">Tu en as retrouvé plus que la première fois ? Ta mémoire de travail n’a pas grandi : tu as utilisé ce que tu <b>savais déjà</b>. Et une date que tu ne connais pas reste 4 chiffres à retenir.</p>' + autre;
            return suite + '<p>Tu n’as pas tout retrouvé ? C’est normal. Ta <b>mémoire de travail</b>, celle qui garde les informations pendant que tu réfléchis, est toute petite : environ 7 chiffres, et plutôt 4 ou 5 éléments quand on ne peut pas les regrouper.</p>' +
                '<p>Maintenant, regarde la même suite autrement :</p>' + listeDates + '<p class="ap-bulle">Il n’y a plus 12 choses à retenir, mais <b>3</b>.</p><p class="ap-retenir">Plus tu connais de choses, plus tu peux en garder en tête.</p>' +
                autre + '<p class="aide">Le célèbre « 7, plus ou moins 2 » vient du psychologue ' + doi('George Miller (1956)', '10.1037/h0043158') + '. Les recherches plus récentes de ' + doi('Nelson Cowan (2001)', '10.1017/S0140525X01003922') + ' parlent plutôt d’environ 4 éléments.</p>';
        } },
        { t: 'La table et la bibliothèque', c: function () {
            return '<p>Pour réfléchir, ton cerveau fait travailler ensemble deux mémoires.</p><div class="ap-parties"><div class="ap-partie"><b>🗒️ La mémoire de travail</b><p>C’est ta <b>table</b>. Tu y poses ce dont tu as besoin tout de suite : l’énoncé, une retenue, l’étape en cours.</p><p>Elle est petite et se vide en quelques secondes.</p></div>' +
                '<div class="ap-partie"><b>📚 La mémoire à long terme</b><p>C’est ta <b>bibliothèque</b>. Elle garde tes connaissances et tes automatismes : tes tables, une formule, faire du vélo.</p><p>Elle est immense et peut garder pendant des années.</p></div></div>' +
                '<p class="ap-bulle">Comprendre en classe, c’est poser le livre sur la table. Pour le ranger dans la bibliothèque et savoir le retrouver, il faut <b>y revenir plusieurs fois</b>. C’est le chemin dans les herbes hautes !</p><p class="ap-retenir">Une formule que tu connais par cœur ne prend presque plus de place sur la table.</p>';
        } },
        { t: 'Et en maths ?', c: function () {
            return '<p>Tes gammes à toi, ce sont les <b>automatismes</b> : développer, réduire, calculer avec des fractions, lire un graphique…</p>' +
                '<p>Ta table de travail est petite. Si chaque calcul la remplit, il ne reste plus de place pour réfléchir au problème.</p>' +
                '<div class="ap-duo"><div><b>Sans automatismes</b><div class="ap-jauge" aria-hidden="true"><i style="width:80%">calculs</i><em>problème</em></div></div><div><b>Avec automatismes</b><div class="ap-jauge" aria-hidden="true"><i style="width:28%">calculs</i><em>problème</em></div></div></div>' +
                '<p class="ap-retenir">S’entraîner, c’est libérer de la place dans sa tête pour réfléchir.</p>';
        } },
        { t: 'Pourquoi j’ai tout oublié ?', c: function () {
            return '<p>Parce que ton cerveau fonctionne normalement ! En 1885, le psychologue allemand Hermann Ebbinghaus a mesuré sur lui-même la vitesse de l’oubli. Ajoute des révisions :</p><div class="ap-dessin ap-graphe">' + courbe() +
                // sans révision : explication écrite dans la zone vide du graphique (sous le graphique sur téléphone)
                (REVISIONS.some(function (j) { return jours[j]; }) ? '' : '<p><b>La courbe en pointillés</b>, c’est ce qu’il te reste d’un cours, ou d’une information complexe, si tu n’y reviens jamais. Tout est là en sortant de classe, puis une grande partie s’efface dès les premiers jours. Ensuite l’oubli ralentit, mais il ne reste plus grand-chose.</p>') + '</div>' +
                '<div class="ap-actions">' + REVISIONS.map(function (j) { return bouton('jour:' + j, 'Jour ' + j + (j === 1 ? '<small>🎵 Celui qu’on retient</small>' : ''), 'ap-btn ap-jour', jours[j]); }).join('') + '</div><p class="ap-bulle" aria-live="polite">' + texteCourbe() + '</p>' +
                '<p class="aide">C’est un schéma : la vitesse réelle de l’oubli dépend de la personne et de ce qu’elle apprend. L’expérience d’Ebbinghaus a été ' + doi('refaite en 2015', '10.1371/journal.pone.0120644') + ', avec des résultats semblables.</p>';
        } },
        { t: 'Relire ou se tester ?', c: function () {
            var r = '<p>Deux groupes étudient un texte aussi longtemps. Le premier le <b>relit</b> plusieurs fois. Le second le lit, puis essaie de l’écrire <b>de mémoire</b>. Une semaine après, qui s’en souvient le mieux ?</p><div class="ap-actions">' +
                bouton('rep:relire', 'Ceux qui ont relu', 'ap-btn ap-jour', reponse === 'relire') + bouton('rep:test', 'Ceux qui se sont testés', 'ap-btn ap-jour', reponse === 'test') + '</div>';
            if (reponse) r += '<p class="ap-bulle" aria-live="polite">' + (reponse === 'test' ? '<b>Oui !</b> ' : '<b>Eh non, et c’est une erreur très courante.</b> ') +
                'Ceux qui se sont testés retiennent environ 56 % du texte, contre 42 % pour ceux qui ont relu.</p><p>Relire donne l’<b>impression</b> de savoir, parce que le texte devient familier. Se tester demande plus d’effort, et c’est cet effort qui renforce le chemin.</p><p class="aide">Pour vérifier : ' + doi('expérience de Roediger et Karpicke, 2006', '10.1111/j.1467-9280.2006.01693.x') + ', avec des étudiants.</p>';
            return r;
        } },
        { t: 'Se tromper fait partie du jeu', c: function () {
            return '<p>Un service dans le filet, une fausse note, une vie perdue : personne n’arrête pour ça. On regarde ce qui a raté, on corrige, on recommence.</p><p>En maths, une erreur est un <b>renseignement</b>. Pose-toi trois questions :</p>' +
                '<ol class="ap-etapes"><li><b>Où</b> est-ce que ça a déraillé ? Cherche la ligne exacte.</li><li><b>Pourquoi ?</b> Étourderie, formule oubliée, énoncé mal lu ?</li><li><b>Et maintenant ?</b> Cache la correction et refais-le en entier.</li></ol>' +
                '<p class="ap-retenir">Tu ne sais pas le faire… <b>encore</b>.</p>';
        } },
        // spot « Awareness Test » de Transport for London (2008) ; copie choisie pour son titre YouTube, qui ne dévoile pas la surprise.
        // NE PAS parler de l'ours avant la réponse. La vidéo (YouTube, mode sans cookies) ne se charge qu'au clic.
        { t: 'Combien de passes ?', c: function () {
            var lien = '<a href="https://www.youtube.com/watch?v=' + VIDEO + '" target="_blank" rel="noopener">Ouvre-la sur YouTube</a>';
            if (video === 0) return '<p>Voici un test d’attention, dans une vidéo d’une minute. Deux équipes de basket se font des passes.</p><p class="ap-bulle"><b>Ta mission :</b> compte les passes de l’équipe en <b>blanc</b>. Ne perds pas le ballon des yeux !</p>' +
                '<div class="ap-actions">' + bouton('video:1', '▶ Lancer la vidéo') + '</div><p class="aide">La vidéo est en anglais et vient de YouTube : elle ne se charge que si tu la lances. Regarde-la jusqu’au bout.</p>';
            if (video === 1) return '<p>Compte les passes de l’équipe en <b>blanc</b>.</p><div class="ap-video"><iframe src="https://www.youtube-nocookie.com/embed/' + VIDEO + '?autoplay=1&amp;rel=0&amp;playsinline=1" title="Test d’attention : compter les passes" allow="autoplay; encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>' +
                '<div class="ap-actions">' + bouton('video:2', 'J’ai regardé jusqu’au bout') + '</div><p class="aide">Elle ne s’affiche pas ? ' + lien + '.</p>';
            return '<p>Il y avait 13 passes. Et l’ours qui traverse en dansant, tu l’avais vu <b>la première fois</b> ?</p><div class="ap-actions">' + bouton('ours:oui', 'Oui', 'ap-btn ap-jour', ours === 'oui') + bouton('ours:non', 'Non !', 'ap-btn ap-jour', ours === 'non') + bouton('video:1', '↺ Revoir la vidéo', 'secondaire') + '</div>' +
                (ours ? '<p class="ap-bulle" aria-live="polite">' + (ours === 'oui' ? '<b>Bien vu !</b> Beaucoup de gens le ratent.' : '<b>C’est normal</b>, et tes yeux vont très bien !') + ' Dans une expérience célèbre du même genre, avec un gorille, environ une personne sur deux n’a rien remarqué.</p>' +
                    '<p>Ton attention est comme une lampe de poche : elle éclaire très bien un endroit, et le reste passe dans le noir.</p><p class="ap-retenir">Si la lampe est sur ton téléphone, c’est le cours qui devient l’ours.</p><p class="aide">Vidéo : campagne de sécurité routière de Transport for London. Pour vérifier : ' + doi('expérience du gorille, Simons et Chabris, 1999', '10.1068/p281059') + '.</p>' : '');
        } },
        { t: 'Deux choses à la fois ?', c: function () {
            function partie(n, titre, texte) {
                return '<div class="ap-partie"><b>' + titre + '</b><p>' + texte + '</p>' + bouton('chrono:' + n, depart && depart.n === n ? '■ J’ai fini' : chronos[n] ? '↺ Refaire' : '▶ Départ') +
                    '<span class="ap-temps">' + (depart && depart.n === n ? 'C’est parti…' : chronos[n] ? (chronos[n] / 1000).toFixed(1).replace('.', ',') + ' s' : '') + '</span></div>';
            }
            var r = '<p>Fais le test, à voix haute ou dans ta tête, le plus vite possible.</p><div class="ap-parties">' +
                partie(1, 'Partie 1', 'Compte de 1 à 10, <b>puis</b> récite les lettres de A à J.') + partie(2, 'Partie 2', 'Mélange les deux : 1, A, 2, B, 3, C… jusqu’à 10, J.') + '</div>';
            if (chronos[1] && chronos[2]) r += '<p class="ap-bulle" aria-live="polite">' + (chronos[2] > chronos[1] ? 'Les mêmes nombres, les mêmes lettres, et pourtant la partie 2 t’a pris <b>' + (chronos[2] / chronos[1]).toFixed(1).replace('.', ',') + ' fois</b> plus de temps.' : 'Quelle vitesse ! La plupart des gens sont bien plus lents à la partie 2.') +
                ' Passer sans arrêt d’une tâche à l’autre coûte du temps et fait faire des erreurs.</p><p class="ap-retenir">Un exercice en surveillant son téléphone, c’est la partie 2. Éloigne-le : tu finiras plus tôt.</p><p class="aide">Pour vérifier : ' + doi('Rubinstein et ses collègues, 2001', '10.1037/0096-1523.27.4.763') + ', sur le coût des allers-retours entre deux tâches.</p>';
            return r;
        } },
        { t: 'Attention aux réflexes', c: function () {
            return '<p>Dis à voix haute la <b>couleur de l’encre</b>, sans lire le mot. Le plus vite possible !</p><p class="ap-encres">' + ENCRES.map(function (e) { return '<span class="e-' + e[1] + '">' + e[0] + '</span>'; }).join(' ') + '</p>' +
                (encre ? '<p class="ap-bulle" aria-live="polite">Difficile ? Lire est devenu si automatique que tu ne peux pas t’en empêcher. C’est la preuve que l’entraînement marche… et qu’un réflexe peut piéger.</p>' +
                    '<p>En maths aussi. Pour (<i>x</i> + 3)², le réflexe souffle « <i>x</i>² + 9 ». Le bon résultat est <span style="white-space:nowrap"><i>x</i>² + 6<i>x</i> + 9</span>.</p><p class="ap-retenir">Entraîne-toi pour aller vite, puis prends une seconde pour vérifier.</p><p class="aide">Ce test s’appelle l’effet Stroop, d’après ' + doi('John Ridley Stroop, 1935', '10.1037/h0054651') + '.</p>'
                    : '<div class="ap-actions">' + bouton('encre', 'J’ai essayé') + '</div>');
        } },
        { t: 'Vrai ou faux ?', c: function () {
            return '<p>On raconte beaucoup de choses sur le cerveau. À ton avis ?</p><ul class="ap-mythes">' + MYTHES.map(function (m, i) {
                var r = mythes[i];
                return '<li><p>' + m.x + '</p><div>' + bouton('mythe:' + i + ':1', 'Vrai', 'ap-btn ap-jour', r === 1) + bouton('mythe:' + i + ':0', 'Faux', 'ap-btn ap-jour', r === 0) + '</div>' +
                    (r === undefined ? '' : '<p class="ap-bulle" aria-live="polite"><b>' + (!!r === m.v ? 'Bien vu' : 'Eh non') + ', c’est ' + (m.v ? 'vrai' : 'faux') + '.</b> ' + m.e + '</p><p class="ap-preuve"><b>🔬 La preuve :</b> ' + m.p + '</p>' + (m.c ? '<p class="ap-preuve"><b>En pratique :</b> ' + m.c + '</p>' : '') + '<p class="aide ap-preuve">Pour vérifier : ' + m.s.join(' · ') + '</p>') + '</li>';
            }).join('') + '</ul>';
        } },
        { t: 'À toi de jouer', c: function () {
            function liste(debut, fin) {
                return '<div class="ap-defis">' + DEFIS.slice(debut, fin).map(function (d, i) { return bouton('defi:' + (debut + i), d, 'ap-defi', defi === debut + i); }).join('') + '</div>';
            }
            var papl = document.getElementById('onglet-logique');
            return '<p>Choisis <b>un seul</b> défi pour cette semaine. Petit et tenu vaut mieux que grand et abandonné.</p>' + liste(0, NB_DEFIS_BASE) +
                '<h4 class="ap-plus-loin">Tu fais déjà tout ça ?</h4><p>Alors va te heurter à plus difficile. Ne pas réussir du premier coup, c’est déstabilisant, surtout quand on n’en a pas l’habitude. C’est pourtant là qu’on progresse : devant un problème qu’on ne sait pas faire, il faut sortir <b>toute la caisse à outils</b>, essayer, se tromper, changer d’outil.</p>' +
                liste(NB_DEFIS_BASE) + (papl && !papl.hidden ? '<div class="ap-actions">' + bouton('onglet:logique', '🚀 Ouvrir PAPL', 'secondaire') + '</div>' : '') +
                (defi !== null ? '<p class="ap-bulle" aria-live="polite">C’est noté ! Ton défi reste affiché en haut de cet onglet jusqu’à dimanche.</p>' : '') +
                '<p class="aide">Ton choix reste sur cet appareil : personne d’autre ne le voit.</p>';
        } }
    ];

    // suites de « Combien de choses en tête ? » : 3 dates, affichées chiffre par chiffre ; « Recommencer » passe à la suivante
    // 2011 = année de naissance de la plupart des élèves de Seconde en 2026-2027 : à avancer d'un an à chaque rentrée
    var SUITES = [
        [['2026', 'l’année de ta rentrée en Seconde'], ['1789', 'la Révolution française'], ['1492', 'Christophe Colomb en Amérique']],
        [['2011', 'l’année de naissance de beaucoup d’élèves de Seconde'], ['1515', 'la bataille de Marignan'], ['1968', 'les grèves et manifestations de Mai 68']],
        [['1998', 'la première Coupe du monde de football gagnée par les Bleus'], ['1066', 'Guillaume le Conquérant, duc de Normandie, devient roi d’Angleterre'], ['1914', 'le début de la Première Guerre mondiale']],
        [['1889', 'l’inauguration de la tour Eiffel'], ['2024', 'les Jeux olympiques de Paris'], ['1944', 'le débarquement en Normandie']],
        [['1804', 'le sacre de Napoléon'], ['2018', 'la deuxième étoile des Bleus'], ['1936', 'les premiers congés payés']]
    ];
    var CHAPITRES = [['Apprendre', 0], ['Retenir', 8], ['Se concentrer', 11], ['Mon défi', 15]];   // [nom, première diapo]

    /* ---------- Affichage ---------- */
    // espaces insécables devant ? ! : ; » % et après « (pas de signe seul en début de ligne)
    function insecables(h) { return h.replace(/ ([?!:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
    function dessiner(focusTitre, action) {
        var d = DIAPOS[num], bloc = zone.querySelector('.ap-diapo');
        bloc.innerHTML = insecables('<h3 tabindex="-1">' + d.t + '</h3>' + d.c());
        zone.querySelector('.ap-num').textContent = (num + 1) + ' / ' + DIAPOS.length;
        bloc.hidden = zone.querySelector('.ap-nav').hidden = conseils;
        // numéros 1, 2, 3… : accès direct aux diapos de la partie en cours (rien s'il n'y en a qu'une)
        var partie = CHAPITRES.filter(function (c) { return c[1] <= num; }).length - 1, debut = CHAPITRES[partie][1];
        var fin = partie + 1 < CHAPITRES.length ? CHAPITRES[partie + 1][1] : DIAPOS.length, pas = zone.querySelector('.ap-pas');
        pas.hidden = conseils || fin - debut < 2;
        pas.innerHTML = DIAPOS.slice(debut, fin).map(function (x, i) {
            return '<button type="button" data-ap="page:' + (debut + i) + '" title="' + x.t + '" aria-label="' + (i + 1) + ' : ' + x.t + '"' + (debut + i === num ? ' aria-current="page"' : '') + '>' + (i + 1) + '</button>';
        }).join('');
        zone.querySelector('.ap-onglet-conseils').hidden = !conseils;
        zone.querySelector('.ap-barre i').style.width = conseils ? 0 : 100 * (num + 1) / DIAPOS.length + '%';
        zone.querySelectorAll('.ap-chapitres button').forEach(function (b, i) {
            var ici = i === CHAPITRES.length ? conseils : !conseils && num >= CHAPITRES[i][1] && (i === CHAPITRES.length - 1 || num < CHAPITRES[i + 1][1]);   // dernier bouton : Conseils
            if (ici) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        });
        zone.querySelector('[data-ap="prec"]').disabled = num === 0;
        var suiv = zone.querySelector('[data-ap="suiv"]');
        suiv.textContent = num === DIAPOS.length - 1 ? '↺ Revoir' : 'Suivant →';
        var rappel = zone.querySelector('.ap-rappel');
        rappel.hidden = defi === null;
        rappel.innerHTML = defi === null ? '' : '🎯 <b>Mon défi de la semaine :</b> ' + DEFIS[defi];
        var cible = focusTitre ? (conseils ? zone.querySelector('.ap-onglet-conseils h3') : bloc.querySelector('h3')) : action && bloc.querySelector('[data-ap="' + action + '"]');
        if (cible) cible.focus({ preventScroll: true });
    }
    function aller(n, versConseils) {
        conseils = !!versConseils;
        clearTimeout(minuterie); if (chif < 3) chif = 0;
        bulle = false;
        depart = null; if (video === 1) video = 0;   // quitter la diapo arrête la vidéo
        num = (n + DIAPOS.length) % DIAPOS.length;
        dessiner(true);
        var cadre = zone.querySelector('.ap-cadre');
        var barre = document.querySelector('.navbar'), bas = barre ? Math.max(0, barre.getBoundingClientRect().bottom) : 0;   // barre du site, haute sur téléphone
        cadre.style.scrollMarginTop = bas + 12 + 'px';
        if (cadre.getBoundingClientRect().top < bas) cadre.scrollIntoView({ block: 'start' });   // téléphone : on revient en haut de la diapo
    }
    // bulle au-dessus du bouton choisi (en dessous s'il n'y a pas la place), flèche pointée vers lui
    function placerBulle() {
        var b = zone && zone.querySelector('.ap-parole'), c = b && zone.querySelector('.ap-carte-u[aria-pressed="true"]');
        if (!c) return;
        var cadre = zone.querySelector('.ap-diapo'), centre = c.offsetLeft + c.offsetWidth / 2;
        var x = Math.max(10, Math.min(centre - b.offsetWidth / 2, cadre.clientWidth - b.offsetWidth - 10)), y = c.offsetTop - b.offsetHeight - 12;
        b.classList.toggle('dessous', y < 4);
        if (y < 4) y = c.offsetTop + c.offsetHeight + 12;
        b.style.left = x + 'px'; b.style.top = y + 'px';
        b.lastChild.style.left = centre - x + 'px';
    }
    window.addEventListener('resize', placerBulle);
    function agir(a) {
        var m = a.split(':'), v = m[1];
        if (a === 'prec') { if (num) aller(num - 1); return; }
        if (a === 'suiv') return aller(num + 1);
        if (a === 'conseils') return aller(num, true);
        if (m[0] === 'chap' || m[0] === 'page') return aller(+v);
        if (m[0] === 'onglet') { location.hash = v; return; }
        if (m[0] === 'univers') { bulle = !(bulle && univers === v); univers = v; garder('univers', v); }   // second clic : la bulle se referme
        if (a === 'passer') passages = Math.min(5, passages + 1);
        if (a === 'attendre') passages = Math.max(0, passages - 1);
        if (a === 'duo') duo = (duo + 1) % 6;
        if (a === 'activer') liens = (liens + 1) % 5;
        if (m[0] === 'jour') jours[v] = !jours[v];
        if (m[0] === 'rep') reponse = v;
        if (a === 'encre') encre = true;
        if (m[0] === 'video') video = +v;
        if (m[0] === 'chif') {
            if (v === '0') numSuite++;
            chif = +v; clearTimeout(minuterie);
            if (chif === 1) minuterie = setTimeout(function () { chif = 2; dessiner(false, 'chif:3'); }, 6000);
        }
        if (m[0] === 'ours') ours = v;
        if (m[0] === 'mythe') mythes[v] = +m[2];
        if (m[0] === 'chrono') {
            if (depart && depart.n === +v) { chronos[v] = Math.max(100, Date.now() - depart.t); depart = null; }
            else { delete chronos[v]; depart = { n: +v, t: Date.now() }; }
        }
        if (m[0] === 'defi') { defi = +v; garder('defi', lundi() + '|' + v); }
        dessiner(false, a);
        if (bulle) { placerBulle(); zone.querySelector('.ap-parole').scrollIntoView({ block: 'nearest' }); }
    }

    var CSS = '' +
        '.ap-cadre { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; overflow: hidden; max-width: 760px; margin: 0 auto 32px; scroll-margin-top: 80px; }' +
        '.ap-barre { height: 5px; background: var(--bleu-doux); } .ap-barre i { display: block; height: 100%; background: var(--c-seconde); transition: width .25s; }' +
        '.ap-diapo { padding: 22px 26px 8px; min-height: 430px; line-height: 1.6; }' +
        '.ap-diapo h3 { margin: 0 0 12px; font-size: 1.45rem; line-height: 1.25; color: var(--c-seconde); outline: none; } .ap-diapo p { margin: 0 0 14px; }' +
        '.ap-nav { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 20px 16px; } .ap-num { color: var(--muted); font-size: .9rem; }' +
        '.interactif .ap-nav button, .interactif .ap-btn { min-height: 44px; padding: 8px 18px; border-radius: 10px; font-size: 1rem; }' +
        '.interactif .ap-nav button:disabled { visibility: hidden; }' +
        '.ap-famille { margin-bottom: 14px; } .ap-famille > b { display: block; margin-bottom: 6px; font-size: .9rem; color: var(--muted); } .ap-univers { display: flex; flex-wrap: wrap; gap: 8px; }' +
        '.interactif button.ap-carte-u { display: inline-flex; align-items: center; gap: 7px; margin: 0; min-height: 44px; padding: 6px 13px; border-radius: 999px; background: var(--bleu-doux); color: var(--text); border: 2px solid transparent; font-size: .95rem; font-weight: 400; } .ap-carte-u span { font-size: 1.3rem; line-height: 1; }' +
        '.ap-diapo { position: relative; } .ap-parole { position: absolute; z-index: 3; box-sizing: border-box; width: min(340px, calc(100% - 20px)); padding: 12px 16px; border-radius: 14px; background: var(--c-seconde); color: var(--badge-text); line-height: 1.5; box-shadow: 0 6px 20px rgba(0, 0, 0, .28); cursor: pointer; scroll-margin: 90px 0; animation: ap-pop .16s ease-out; }' +
        '.ap-parole i { position: absolute; bottom: -7px; width: 14px; height: 14px; margin-left: -7px; background: inherit; transform: rotate(45deg); } .ap-parole.dessous i { bottom: auto; top: -7px; } @keyframes ap-pop { from { opacity: 0; transform: translateY(6px); } }' +
        '.interactif button.ap-carte-u:hover, .interactif button.ap-carte-u[aria-pressed="true"] { border-color: var(--c-seconde); }' +
        '.ap-bulle { background: var(--bleu-doux); border-radius: 12px; padding: 12px 16px; } .ap-retenir { font-weight: 600; text-align: center; padding: 10px 8px; text-wrap: balance; }' +
        '.ap-etapes { margin: 0 0 14px; padding-left: 1.4em; } .ap-etapes li { margin-bottom: 10px; } .ap-etapes li::marker { color: var(--c-seconde); font-weight: 700; }' +
        '.ap-duo { display: grid; gap: 12px; margin: 0 0 14px; } .ap-jauge { display: flex; margin-top: 4px; height: 34px; border-radius: 8px; overflow: hidden; background: var(--bleu-doux); font-size: .88rem; } .ap-jauge i, .ap-jauge em { font-style: normal; display: grid; place-items: center; overflow: hidden; } .ap-jauge i { background: var(--c-seconde); color: var(--badge-text); } .ap-jauge em { flex: 1; }' +
        '.ap-dessin svg { display: block; width: 100%; max-width: 540px; margin: 0 auto 12px; border-radius: 12px; } .ap-dessin text { font: 13px var(--f-texte); fill: var(--text); }' +
        '.ap-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-bottom: 14px; } .interactif .ap-actions button { margin: 0; }' +
        '.interactif button.ap-jour { background: var(--surface); color: var(--c-seconde); border: 2px solid var(--c-seconde); } .interactif button.ap-jour[aria-pressed="true"] { background: var(--c-seconde); color: var(--badge-text); }' +
        '.ap-ciel { fill: #cfe8fb; } .ap-soleil { fill: #ffd24d; } .ap-sol { fill: #8fbf5a; } .ap-terre { fill: none; stroke: #b98d5b; stroke-linecap: butt; } .ap-brin { fill: none; stroke-width: 2.4; stroke-linecap: round; } .ap-brin.b0 { stroke: #3f7d2c; } .ap-brin.b1 { stroke: #57993a; } .ap-brin.b2 { stroke: #74b04a; }' +
        '.ap-dendrite { fill: none; stroke: var(--c-seconde); stroke-width: 3; stroke-linecap: round; opacity: .6; } .ap-cellule { fill: var(--c-seconde); } .ap-axone { fill: none; stroke: var(--c-seconde); stroke-linecap: round; } .ap-signal { fill: #ffb703; }' +
        '.ap-axe { fill: none; stroke: var(--muted); stroke-width: 1.5; } .ap-oubli { fill: none; stroke: var(--muted); stroke-width: 2.5; stroke-dasharray: 6 5; } .ap-memoire { fill: none; stroke: var(--c-seconde); stroke-width: 3.5; stroke-linejoin: round; } .ap-point { fill: var(--orange); } .ap-dessin .ap-nom-oubli { fill: var(--muted); } .ap-dessin .ap-nom-memoire { fill: var(--c-seconde); font-weight: 700; }' +
        '.ap-defis { display: grid; gap: 8px; margin-bottom: 14px; } .interactif button.ap-defi { margin: 0; text-align: left; min-height: 44px; padding: 10px 14px; border-radius: 10px; background: var(--surface); color: var(--text); border: 2px solid var(--line); font-size: 1rem; font-weight: 400; } .interactif button.ap-defi:hover, .interactif button.ap-defi[aria-pressed="true"] { border-color: var(--c-seconde); } .interactif button.ap-defi[aria-pressed="true"] { background: var(--bleu-doux); font-weight: 600; }' +
        '.ap-chapitres { display: flex; } .ap-diapo[hidden], .ap-nav[hidden] { display: none; } .ap-onglet-conseils { padding: 22px 26px 26px; } .ap-onglet-conseils > h3 { margin: 0 0 16px; font-size: 1.45rem; line-height: 1.25; color: var(--c-seconde); outline: none; } .interactif button.ap-chap { flex: 1 1 auto; margin: 0; padding: 8px 4px; min-height: 44px; border: 0; border-radius: 0; background: var(--surface); color: var(--muted); font-size: .9rem; font-weight: 400; } .interactif button.ap-chap:hover { color: var(--c-seconde); } .interactif button.ap-chap[aria-current] { color: var(--c-seconde); font-weight: 700; }' +
        '.ap-parties { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; } .ap-partie { border: 1px solid var(--line); border-radius: 12px; padding: 14px; } .ap-partie p { margin: 4px 0 10px; } .interactif .ap-partie button { margin: 0 10px 0 0; } .ap-temps { font-weight: 700; white-space: nowrap; }' +
        '.ap-diapo .ap-chiffres { text-align: center; font: 700 1.7rem/1.4 var(--f-mono); color: var(--c-seconde); margin: 16px 0; }' +
        '.ap-duel { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; max-width: 540px; margin: 0 auto 14px; border-radius: 12px; overflow: hidden; } .ap-duel figure { margin: 0; } .ap-duel figcaption { padding: 6px; text-align: center; font-weight: 700; background: var(--bleu-doux); } .ap-duel svg { display: block; width: 100%; }' +
        '.ap-jour small { display: block; font-size: .72rem; font-weight: 400; line-height: 1.3; }' +
        '.ap-plus-loin { margin: 22px 0 8px; padding-top: 18px; border-top: 1px solid var(--line); font-size: 1.15rem; color: var(--c-seconde); }' +
        '.ap-diapo .ap-preuve { margin: 8px 0 0; padding: 0 16px; } .ap-diapo a { color: var(--c-seconde); }' +
        '.ap-graphe { position: relative; max-width: 540px; margin: 0 auto; } .ap-diapo .ap-graphe p { position: absolute; left: 33%; right: 3%; top: 11%; margin: 0; font-size: .95rem; line-height: 1.5; }' +
        '.ap-pas { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; padding: 14px 12px 0; } .ap-pas[hidden] { display: none; }' +
        '.interactif .ap-pas button { width: 36px; height: 36px; margin: 0; padding: 0; border: 2px solid var(--line); border-radius: 50%; background: var(--surface); color: var(--muted); font-size: .95rem; font-weight: 600; } .interactif .ap-pas button:hover { border-color: var(--c-seconde); color: var(--c-seconde); } .interactif .ap-pas button[aria-current] { border-color: var(--c-seconde); background: var(--c-seconde); color: var(--badge-text); }' +
        '.ap-dates { list-style: none; width: fit-content; max-width: 100%; margin: 0 auto 14px; padding: 0; } .ap-dates li { margin-bottom: 4px; }' +
        '.ap-video { aspect-ratio: 16 / 9; margin-bottom: 14px; border-radius: 12px; overflow: hidden; background: #000; } .ap-video iframe { display: block; width: 100%; height: 100%; border: 0; }' +
        '.ap-encres { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 22px; padding: 16px; border-radius: 12px; background: #fff; font-size: 1.5rem; font-weight: 800; } .ap-encres .e-r { color: #d62828; } .ap-encres .e-b { color: #1d5fd6; } .ap-encres .e-v { color: #2b8a3e; } .ap-encres .e-j { color: #e0a800; }' +
        '.ap-mythes { list-style: none; margin: 0; padding: 0; } .ap-mythes li { padding: 12px 0; border-top: 1px solid var(--line); } .ap-mythes li > div { display: flex; gap: 8px; } .ap-mythes p { margin: 0 0 8px; } .ap-mythes .ap-bulle { margin: 10px 0 0; } .interactif .ap-mythes button { margin: 0; }' +
        '.ap-rappel { max-width: 760px; margin: 0 auto 14px; background: var(--bleu-doux); border-radius: 12px; padding: 10px 16px; box-sizing: border-box; }' +
        '.ap-conseils { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 14px; list-style: none; margin: 0; padding: 0; } .ap-conseils li { display: flex; flex-direction: column; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 16px; line-height: 1.5; } .ap-conseils h4 { margin: 0 0 6px; font-size: 1.08rem; } .ap-conseils p { margin: 0 0 10px; font-size: .95rem; }' +
        '.interactif .ap-conseils button { margin: auto 0 0; align-self: flex-start; min-height: 40px; }' +
        '.interactif .ap-zone button:focus-visible { outline: 3px solid var(--c-seconde); outline-offset: 2px; }' +
        '@media (max-width: 600px) { .ap-pas { gap: 5px; padding: 12px 6px 0; } .interactif .ap-pas button { width: 34px; height: 34px; } .ap-diapo .ap-graphe p { position: static; margin: 0 0 14px; } .ap-parties { grid-template-columns: 1fr; } .interactif button.ap-chap { font-size: .75rem; padding: 8px 3px; } .ap-onglet-conseils { padding: 18px 16px 20px; } .ap-diapo { padding: 18px 16px 4px; min-height: 0; } .interactif button.ap-carte-u { padding: 6px 11px; font-size: .9rem; } .ap-nav { padding: 10px 14px 14px; } }' +
        '@media (prefers-reduced-motion: reduce) { .ap-barre i { transition: none; } .ap-signal { display: none; } .ap-parole { animation: none; } }';

    function monter() {
        if (!document.getElementById('ap-style')) {
            var st = document.createElement('style'); st.id = 'ap-style'; st.textContent = CSS; document.head.appendChild(st);
        }
        function ongletVisible(n) { var o = document.getElementById('onglet-' + n); return !!o && !o.hidden; }
        zone.className = 'ap-zone';
        zone.innerHTML = '<h2>Bien apprendre</h2><p class="ap-rappel" hidden></p>' +
            '<div class="ap-cadre" role="group" aria-label="Diaporama : comment on apprend"><div class="ap-chapitres">' + CHAPITRES.map(function (c) { return bouton('chap:' + c[1], c[0], 'ap-chap'); }).join('') + bouton('conseils', 'Conseils', 'ap-chap') + '</div><div class="ap-barre" aria-hidden="true"><i></i></div><div class="ap-pas" role="group" aria-label="Diapos de cette partie"></div><div class="ap-diapo"></div>' +
            '<div class="ap-nav">' + bouton('prec', '← Retour', 'secondaire') + '<span class="ap-num"></span>' + bouton('suiv', 'Suivant →', '') + '</div>' +
            '<div class="ap-onglet-conseils" hidden><h3 tabindex="-1">Les conseils à garder sous la main</h3><ul class="ap-conseils">' + CONSEILS.map(function (c) {
                return '<li><h4><span aria-hidden="true">' + c.i + '</span> ' + c.t + '</h4><p>' + c.x + '</p>' + (c.o && ongletVisible(c.o) ? bouton('onglet:' + c.o, c.l, 'secondaire') : '') + '</li>';
            }).join('') + '</ul></div></div>';
        zone.onclick = function (e) { var b = e.target.closest('[data-ap]'); if (b) agir(b.dataset.ap); else if (bulle) { bulle = false; dessiner(); } };   // clic ailleurs : ferme la bulle
        var cadre = zone.querySelector('.ap-cadre'), x0 = null, y0 = 0;
        cadre.onkeydown = function (e) {
            if (conseils) return;
            if (e.key === 'ArrowRight' && num < DIAPOS.length - 1) { e.preventDefault(); aller(num + 1); }
            if (e.key === 'ArrowLeft' && num) { e.preventDefault(); aller(num - 1); }
        };
        // téléphone : glisser vers la gauche ou la droite change de diapo
        cadre.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
        cadre.addEventListener('touchend', function (e) {
            if (x0 === null || conseils) return;
            var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
            if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy)) return;
            if (dx < 0 && num < DIAPOS.length - 1) aller(num + 1); else if (dx > 0 && num) aller(num - 1);
        }, { passive: true });
        dessiner();
    }

    return {
        // EN TEST (19/12/2026) : ELEVE-2NDE seulement ; null = tous les élèves de Seconde
        comptes: ['ELEVE-2NDE'],
        visible: function (s) { var l = this.comptes; return !!s && (!l || l.indexOf(String(s.code || '').toUpperCase()) >= 0); },
        eleve: function (s) {
            zone = document.getElementById('apprendre-zone');
            if (!zone) return;
            session = s || null;
            if (!s) { zone.textContent = ''; return; }
            num = 0; passages = 0; liens = 0; jours = {}; reponse = null; defi = null; chronos = {}; depart = null; encre = false; mythes = {}; conseils = false; bulle = false; duo = 0; numSuite = 0; chif = 0; clearTimeout(minuterie); video = 0; ours = null;
            univers = UNIVERS[lire('univers')] ? lire('univers') : null;
            var d = (lire('defi') || '').split('|');
            if (d[0] === lundi() && DEFIS[+d[1]]) defi = +d[1];
            monter();
        }
    };
})();
