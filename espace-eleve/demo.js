/* ==========================================================================
   Mode démonstration (23/12/2026) : un compte prof fictif pour qu'un collègue teste le site.
   Chargé par site.js (tout en haut) seulement quand le navigateur est en mode démo (localStorage « site-demo »).
   On y entre avec :
     - espace prof (espace-eleve/prof.html) : mot de passe « Gibbs » ;
     - espace élève (espace-eleve/) : identifiant 2A-GIBBS, mot de passe « Gibbs ».
   En mode démo :
     - AUCUN appel ne part vers la base Supabase : chaque fonction (prof_…, mes_…, enregistrer…) est simulée ici,
       sur une base fictive gardée dans ce navigateur (3 classes inventées 2A, 2C, 2D, noms inventés) ;
     - le stockage du navigateur est séparé (clés préfixées « demo: » par site.js) : la vraie session,
       les noms mémorisés et les brouillons de la professeure ne sont ni lus ni modifiés ;
     - l'emploi du temps, les classes et les disponibilités de soutien sont fictifs (window.SITE_DEMO,
       lu par accueil-prof.js, soutien.js, plan-travail.js, notifications-prof.js, suivi-eval.js, prof.html).
   Les séries, cours, TP et évaluations en ligne sont les vrais fichiers du site.
   Bandeau en bas de page : « Remettre la démo à zéro » et « Quitter la démo ».
   ========================================================================== */
(function () {
    'use strict';
    var MDP_PROF = 'Gibbs', ELEVE = '2A-GIBBS', MDP_ELEVE = 'Gibbs', JETON = 'demo-eleve';
    var CLE_BASE = 'demo-base', VERSION = 1;
    var CLASSES = ['2A', '2C', '2D'];

    /* ---------- Hasard reproductible (même base fictive à chaque remise à zéro) ---------- */
    var graine = 20261223;
    function hasard() {
        graine |= 0; graine = graine + 0x6D2B79F5 | 0;
        var t = Math.imul(graine ^ graine >>> 15, 1 | graine);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    function entre(a, b) { return a + Math.floor(hasard() * (b - a + 1)); }
    function un(l) { return l[Math.floor(hasard() * l.length)]; }
    function melange(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(hasard() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }

    /* ---------- Élèves fictifs ---------- */
    var SAVANTS = ['ABEL', 'AGNESI', 'BANACH', 'BERNOULLI', 'BOOLE', 'BOREL', 'CANTOR', 'CARDAN', 'CAUCHY', 'CHATELET', 'DEDEKIND', 'DESCARTES',
        'EUCLIDE', 'EULER', 'FERMAT', 'FIBONACCI', 'FOURIER', 'GALOIS', 'GAUSS', 'GERMAIN', 'HILBERT', 'HYPATIE', 'JOHNSON', 'KEPLER',
        'KOVALEVSKAIA', 'LAGRANGE', 'LAPLACE', 'LEIBNIZ', 'LOVELACE', 'MONGE', 'NAPIER', 'NASH', 'NEWTON', 'NOETHER', 'PASCAL', 'POINCARE',
        'POISSON', 'RIEMANN', 'TARTAGLIA', 'THALES', 'TURING', 'VIETE'];
    var PRENOMS = ['Léa', 'Hugo', 'Chloé', 'Lucas', 'Manon', 'Nathan', 'Inès', 'Louis', 'Jade', 'Gabriel', 'Camille', 'Arthur', 'Zoé', 'Raphaël',
        'Lina', 'Jules', 'Emma', 'Adam', 'Louise', 'Noah', 'Alice', 'Sacha', 'Mila', 'Tom', 'Rose', 'Ethan', 'Anna', 'Timéo', 'Lou', 'Maël',
        'Sarah', 'Liam', 'Nina', 'Théo', 'Clara', 'Yanis'];
    var NOMS = ['MARTIN', 'BERNARD', 'DUBOIS', 'THOMAS', 'ROBERT', 'RICHARD', 'PETIT', 'DURAND', 'LEROY', 'MOREAU', 'SIMON', 'LAURENT',
        'LEFEBVRE', 'MICHEL', 'GARCIA', 'DAVID', 'BERTRAND', 'ROUX', 'VINCENT', 'FOURNIER', 'MOREL', 'GIRARD', 'ANDRE', 'MERCIER', 'DUPONT',
        'LAMBERT', 'BONNET', 'FRANCOIS', 'MARTINEZ', 'LEGRAND', 'GARNIER', 'FAURE', 'ROUSSEAU', 'BLANC', 'GUERIN', 'MULLER', 'HENRY',
        'ROUSSEL', 'NICOLAS', 'PERRIN', 'MORIN', 'MATHIEU', 'CLEMENT', 'GAUTHIER', 'DUMONT', 'LOPEZ', 'FONTAINE', 'CHEVALIER'];
    var CRENEAUX = ['L10', 'M13', 'J12', 'J13'];

    var ELEVES = [], NOMS_ELEVES = {}, DISPOS = {};
    (function () {
        var g = graine;
        CLASSES.forEach(function (c, ic) {
            melange(SAVANTS).slice(0, 22).forEach(function (s) {
                var code = c + '-' + s;
                if (code === ELEVE) return;
                ELEVES.push({ code: code, classe: c });
            });
        });
        ELEVES.push({ code: ELEVE, classe: '2A' });
        var vus = {};
        ELEVES.forEach(function (e) {
            var n;
            do { n = un(NOMS) + ' ' + un(PRENOMS); } while (vus[n]);
            vus[n] = 1;
            NOMS_ELEVES[e.code] = e.code === ELEVE ? 'GIBBS Élève-démo' : n;
            DISPOS[e.code] = e.code === ELEVE ? CRENEAUX.slice() : melange(CRENEAUX).slice(0, entre(1, 3)).filter(function (x, i, l) {
                return !(x === 'J13' && l.indexOf('J12') >= 0);   // garder une heure pour manger le jeudi
            });
        });
        graine = g;
    })();

    // Emploi du temps fictif (même format que EDT dans accueil-prof.js) : 4 h de maths par classe, SNT une semaine sur deux
    var EDT = [
        { jour: 0, debut: '8h', fin: '9h', classe: '2A', matiere: 'Maths', salle: 'B 104' },
        { jour: 0, debut: '11h', fin: '12h', classe: '2C', matiere: 'Maths', salle: 'B 104' },
        { jour: 0, debut: '14h', fin: '15h', classe: '2D', matiere: 'Maths', salle: 'B 104' },
        { jour: 1, debut: '9h', fin: '10h', classe: '2A', matiere: 'Maths', salle: 'B 104' },
        { jour: 1, debut: '14h', fin: '15h', classe: '2D', matiere: 'SNT', salle: 'C 012', semaine: 'A' },
        { jour: 1, debut: '15h', fin: '16h', classe: '2C', matiere: 'Maths', salle: 'B 104' },
        { jour: 2, debut: '8h', fin: '9h', classe: '2D', matiere: 'Maths', salle: 'B 104' },
        { jour: 2, debut: '10h', fin: '11h', classe: '2A', matiere: 'SNT', salle: 'C 012', semaine: 'B' },
        { jour: 2, debut: '11h', fin: '12h', classe: '2C', matiere: 'Maths', salle: 'B 106' },
        { jour: 3, debut: '8h', fin: '9h', classe: '2A', matiere: 'Maths', salle: 'B 104' },
        { jour: 3, debut: '14h', fin: '15h', classe: '2C', matiere: 'Maths', salle: 'B 104' },
        { jour: 3, debut: '16h', fin: '17h', classe: '2D', matiere: 'Maths', salle: 'B 104' },
        { jour: 4, debut: '9h', fin: '10h', classe: '2D', matiere: 'Maths', salle: 'B 104' },
        { jour: 4, debut: '10h', fin: '11h', classe: '2C', matiere: 'SNT', salle: 'C 012', semaine: 'A' },
        { jour: 4, debut: '14h', fin: '15h', classe: '2A', matiere: 'Maths', salle: 'B 104' }
    ];

    window.SITE_DEMO = { classes: CLASSES, edt: EDT, dispos: DISPOS, noms: NOMS_ELEVES, eleve: ELEVE, quitter: quitter, remettreAZero: remettreAZero };

    // Noms fictifs « mémorisés » (onglet Réglages › Comptes) : la démo les affiche d'emblée
    try { if (!localStorage.getItem('interactif-noms')) localStorage.setItem('interactif-noms', JSON.stringify(NOMS_ELEVES)); } catch (e) {}

    /* ---------- Base fictive ---------- */
    var B = null;
    function maintenant() { return new Date().toISOString(); }
    function il_y_a(jours, heure) { var d = new Date(); d.setDate(d.getDate() - jours); d.setHours(heure == null ? entre(8, 21) : heure, entre(0, 59), 0, 0); return d.toISOString(); }
    function isoJ(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    function nid() { return B.id++; }
    function classeDe(code) { var e = B.eleves.filter(function (x) { return x.code === code; })[0]; return e ? e.classe : null; }
    function avecClasse(l) { return l.filter(function (x) { return classeDe(x.code); }).map(function (x) { return Object.assign({}, x, { classe: classeDe(x.code) }); }); }

    var MOIS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    function lundiGroupe(groupe) {
        var m = /semaine du (\d+)(?:er)?(?: ([a-zéû]+))? au (\d+)(?:er)? ([a-zéû]+)/i.exec(groupe || '');
        if (!m) return null;
        var mois = MOIS_FR.indexOf((m[2] || m[4]).toLowerCase());
        if (mois < 0) return null;
        var auj = new Date(), debut = auj.getMonth() >= 7 ? auj.getFullYear() : auj.getFullYear() - 1;
        return new Date(mois >= 7 ? debut : debut + 1, mois, +m[1]);
    }

    function generer() {
        graine = 20261223;
        B = { version: VERSION, id: 1000, eleves: ELEVES.map(function (e) { return { code: e.code, classe: e.classe }; }),
              resultats: [], messages: [], soutien: [], plan: [], notes: [], push_programme: [], push_regles: [], push_series: [],
              push_journal: [], push_preferences: [], presence: [], reunion_pp: [], sondages: [], sondage_reponses: [], strikes: [],
              groupes: [], traineau: [], cours_dessins: [], cours_retours: [], deblocages: [], echanges: [], notes_prof: [],
              agenda: [], copies: [], bloc_notes: [], participation: [], fiches: [] };
        var niveauEleve = {}, assidu = {};
        B.eleves.forEach(function (e) { niveauEleve[e.code] = 0.35 + hasard() * 0.6; assidu[e.code] = 0.45 + hasard() * 0.55; });

        // Résultats des séries d'automatismes déjà ouvertes (Jour 1 à 3 : 9 questions, 3 par couleur ; bilans : 10 questions)
        var cat = (window.INTERACTIF_CATALOGUE || []).filter(function (x) { return x.niveau === 'seconde' && !x.tp && !x.archive && /serie\d+-(j\d|bilan)$/.test(x.id); });
        var lundiDe = {};
        cat.forEach(function (x) { var l = lundiGroupe(x.groupe); if (l) lundiDe[(/serie(\d+)/.exec(x.id) || [])[1]] = l; });
        var auj = new Date();
        B.eleves.forEach(function (e) {
            if (e.code === ELEVE) return;   // l'élève de démo commence sans résultat : le collègue fait les séries lui-même
            cat.forEach(function (x) {
                var num = (/serie(\d+)/.exec(x.id) || [])[1], lundi = lundiDe[num];
                if (!lundi || lundi > auj) return;
                if (window.Interactif && Interactif.visible && !Interactif.visible(x, { code: e.code, classe: e.classe })) return;
                var bilan = /bilan$/.test(x.id), jour = +((/-j(\d)$/.exec(x.id) || [])[1] || 4);
                if (hasard() > (bilan ? assidu[e.code] * 0.5 : assidu[e.code])) return;
                var essais = !bilan && hasard() < 0.25 ? 2 : 1;
                for (var k = 0; k < essais; k++) {
                    var total = bilan ? 10 : 9, det = [], score = 0, p = Math.min(0.97, niveauEleve[e.code] + 0.15 * k);
                    for (var q = 0; q < total; q++) {
                        var n = bilan ? 0 : Math.floor(q / 3) + 1, ok = hasard() < p - (n - 1) * 0.12;
                        if (ok) score++;
                        var d = { t: 'Question ' + (q + 1) + ' (exemple fictif)', r: ok ? 'bonne réponse' : 'réponse fausse', ok: ok };
                        if (!ok) d.b = 'bonne réponse';
                        if (n) d.n = n;
                        if (!ok && hasard() < 0.15) d.aide = true;
                        det.push(d);
                    }
                    var t = new Date(lundi); t.setDate(t.getDate() + Math.min(jour - 1, 4) + (k ? 1 : 0)); t.setHours(entre(17, 21), entre(0, 59));
                    if (t > auj) t = new Date(auj.getTime() - entre(1, 48) * 3600e3);
                    B.resultats.push({ id: nid(), code: e.code, exercice: x.id, score: score, total: total, details: det, duree_s: entre(150, 900), fait_le: t.toISOString() });
                }
            });
        });

        function eleveDe(c) { var l = B.eleves.filter(function (e) { return e.classe === c && e.code !== ELEVE; }); return un(l).code; }
        // Messages
        [['2A', 'Bonjour madame, je n\'ai pas compris la question 3 du jour 2 : pourquoi on développe avant de réduire ?', 3, 'On développe d\'abord pour enlever les parenthèses, puis on regroupe les termes de même degré. Regarde l\'exemple 2 du cours !'],
         ['2C', 'Est-ce que le bilan compte dans la moyenne ?', 2, null],
         ['2D', 'J\'ai eu un problème de connexion hier soir, ma série n\'a pas été enregistrée.', 1, null],
         ['2A', 'Merci pour la fiche de remédiation, c\'est plus clair maintenant.', 5, 'Avec plaisir, continue comme ça !']
        ].forEach(function (m) {
            B.messages.push({ id: nid(), code: eleveDe(m[0]), texte: m[1], envoye_le: il_y_a(m[2]), image: null,
                              reponse: m[3], repondu_le: m[3] ? il_y_a(m[2] - 1) : null, reponse_lue: !!m[3] && m[2] > 3, lu_prof: m[2] > 2 });
        });

        // Soutien : quelques inscrits aux prochaines séances
        if (window.SOUTIEN && SOUTIEN.seances) {
            var avenir = [];
            SOUTIEN.seances().forEach(function (s) { s.seances.forEach(function (se) { if (!SOUTIEN.passee(se.id)) avenir.push(se); }); });
            avenir.slice(0, 4).forEach(function (se) {
                melange(B.eleves).filter(function (e) { return e.code !== ELEVE && (DISPOS[e.code] || []).indexOf(se.cle) >= 0; }).slice(0, entre(2, 5))
                    .forEach(function (e) { B.soutien.push({ code: e.code, seance: se.id }); });
            });
        }

        // Notes publiées (une interro avec étoiles, un DS avec grille)
        B.eleves.forEach(function (e) {
            if (e.code === ELEVE) {
                B.notes.push({ code: e.code, evaluation: 'Interro 3', total: 7.5, sur: 10, publie_le: il_y_a(30, 18),
                               detail: { sujet: 'A', etoiles: 2, ex: grille(10, 0.75) } });
                return;
            }
            var p = niveauEleve[e.code];
            var g1 = grille(10, p), t1 = somme(g1);
            B.notes.push({ code: e.code, evaluation: 'Interro 3', total: t1, sur: 10, publie_le: il_y_a(30, 18),
                           detail: { sujet: un(['A', 'B']), etoiles: t1 >= 8 ? 3 : t1 >= 6 ? 2 : 0, ex: g1 } });
            var g2 = grille(20, p), t2 = somme(g2);
            B.notes.push({ code: e.code, evaluation: 'DS 2', total: t2, sur: 20, publie_le: il_y_a(12, 19), detail: { sujet: un(['A', 'B']), ex: g2 } });
        });
        function grille(sur, p) {
            var ex = [], parEx = sur === 20 ? [6, 5, 5, 4] : [4, 3, 3];
            parEx.forEach(function (m, i) {
                var qs = [], reste = m, k = 0;
                while (reste > 0) { var mx = Math.min(reste, un([1, 1.5, 2])); reste -= mx; k++;
                    var v = Math.round(Math.min(mx, Math.max(0, mx * (p + (hasard() - 0.5) * 0.6))) * 2) / 2;
                    qs.push({ l: (i + 1) + '.' + 'abcdef'[k - 1], max: mx, v: v }); }
                ex.push({ n: i + 1, titre: 'Exercice ' + (i + 1), qs: qs });
            });
            return ex;
        }
        function somme(g) { return g.reduce(function (s, e) { return s + e.qs.reduce(function (a, q) { return a + (q.v || 0); }, 0); }, 0); }

        // Strikes (séries pas faites à temps) et une demande de troc d'étoiles
        CLASSES.forEach(function (c) {
            for (var i = 0; i < 3; i++) B.strikes.push({ id: nid(), code: eleveDe(c), serie: 'Série 13', motif: 'série incomplète à la date limite',
                                                         donne_le: il_y_a(5, 8), solde_le: null, rachete: false, remis_a_zero: false });
        });
        var s0 = B.strikes[0];
        B.echanges.push({ id: nid(), code: s0.code, genre: 'strikes', evaluation: '', etoiles: 25, points: 0, nb_strikes: 1, statut: 'demande', demande_le: il_y_a(2), traite_le: null });

        // Groupes (demi-classes) : groupe d'origine 1 ou 2
        B.eleves.forEach(function (e, i) { var g = i % 2 + 1; B.groupes.push({ code: e.code, groupe: g, groupe_origine: g }); });

        // Sondage en cours, avec quelques réponses
        B.sondages.push({ id: 'demo-series', titre: 'Les séries', question: 'Les séries d\'automatismes de cette semaine étaient :',
                          choix: ['Trop faciles', 'Bien dosées', 'Un peu difficiles', 'Trop difficiles'], codes: [], classes: CLASSES.slice(), actif: true, cree_le: il_y_a(6) });
        melange(B.eleves).slice(0, 30).forEach(function (e) {
            if (e.code === ELEVE) return;
            B.sondage_reponses.push({ code: e.code, sondage: 'demo-series', reponse: un(['Trop faciles', 'Bien dosées', 'Bien dosées', 'Un peu difficiles', 'Trop difficiles']), repondu_le: il_y_a(entre(1, 5)) });
        });

        // Réunion parents-professeurs
        var j = new Date(); j.setDate(j.getDate() + 14);
        B.reunion_pp.push({ id: nid(), code: eleveDe('2A'), jour: isoJ(j), heure: '17:00', note: 'Parents inquiets pour le dernier DS.', fait: false });
        B.reunion_pp.push({ id: nid(), code: eleveDe('2C'), jour: isoJ(j), heure: '17:15', note: '', fait: false });

        // Retour sur un cours, agenda, bloc-notes
        B.cours_retours.push({ id: nid(), code: eleveDe('2D'), cours: 'seconde-sequence6', genre: 'souci', message: 'Dans l\'exemple 3, il manque une parenthèse ?',
                               contexte: {}, statut: 'nouveau', reponse: null, cree: il_y_a(3), maj: il_y_a(3) });
        var a = new Date(); a.setDate(a.getDate() + 3);
        B.agenda.push({ id: nid(), jour: isoJ(a), heure: '12:30', texte: 'Conseil pédagogique (exemple)' });
        B.bloc_notes.push({ id: nid(), contenu: '<p><b>Bienvenue dans la démo !</b></p><p>Tout ce que vous voyez est fictif : 3 classes inventées (2A, 2C, 2D), des élèves inventés, un emploi du temps inventé. Vous pouvez tout essayer : publier, supprimer, répondre… Rien n\'est envoyé, et « Remettre la démo à zéro » (en bas de page) remet tout comme au début.</p><p>Côté élève : espace élève, identifiant <b>2A-GIBBS</b>, mot de passe <b>Gibbs</b>.</p>',
                            epingle: true, fait: false, cree_le: maintenant(), modifie_le: maintenant() });

        // En ligne en ce moment
        melange(B.eleves).slice(0, 3).forEach(function (e) { if (e.code !== ELEVE) B.presence.push({ code: e.code, page: 'espace-eleve/', vu: new Date(Date.now() - entre(1, 40) * 60e3).toISOString() }); });
        enregistrerBase();
    }

    function chargerBase() {
        if (B) return B;
        try { var x = JSON.parse(localStorage.getItem(CLE_BASE)); if (x && x.version === VERSION) B = x; } catch (e) {}
        if (!B) generer();
        return B;
    }
    var avertiPlein = false;
    function enregistrerBase() {
        try { localStorage.setItem(CLE_BASE, JSON.stringify(B)); }
        catch (e) {
            if (!avertiPlein) { avertiPlein = true; console.warn('Démo : stockage du navigateur plein, les changements ne seront pas gardés après rechargement.'); }
        }
    }

    /* ---------- Fonctions simulées ---------- */
    function erreur(m) { throw new Error(m); }
    function prof(a) { if (a.p_mdp !== MDP_PROF) erreur('Mot de passe incorrect.'); }
    function eleve(a, doux) {
        if (a.p_jeton === JETON) return ELEVE;
        if (doux) return null;
        erreur('Session expirée, reconnectez-vous.');
    }
    function par(cle, sens) { return function (x, y) { return (x[cle] < y[cle] ? -1 : x[cle] > y[cle] ? 1 : 0) * (sens || 1); }; }
    function supprimer(table, test) { var n = 0; B[table] = B[table].filter(function (x) { if (test(x)) { n++; return false; } return true; }); return n; }
    function compte(table, test) { return B[table].filter(test).length; }
    function existe(code) { return !!classeDe(String(code || '').toUpperCase()); }
    function nonVide(l) { return l && l.length ? l : null; }

    var F = {
        /* ----- Élève ----- */
        connexion: function (a) {
            if (String(a.p_code || '').trim().toUpperCase() !== ELEVE || a.p_mdp !== MDP_ELEVE)
                erreur('Mode démo : seul le compte ' + ELEVE + ' (mot de passe ' + MDP_ELEVE + ') existe. Pour revenir au vrai site : « Quitter la démo » en bas de page.');
            return { jeton: JETON, code: ELEVE, classe: '2A', genre: null };
        },
        deconnexion: function () { return null; },
        enregistrer: function (a) {
            var c = eleve(a);
            B.resultats.push({ id: nid(), code: c, exercice: a.p_exercice, score: a.p_score, total: a.p_total, details: a.p_details, duree_s: a.p_duree, fait_le: maintenant() });
        },
        enregistrer_remediation: function (a) {
            var c = eleve(a);
            supprimer('resultats', function (r) { return r.code === c && r.exercice === a.p_exercice; });
            F.enregistrer(a);
        },
        mes_resultats: function (a) {
            var c = eleve(a);
            return B.resultats.filter(function (r) { return r.code === c; }).sort(par('fait_le', -1)).slice(0, 200)
                .map(function (r) { return { exercice: r.exercice, score: r.score, total: r.total, details: r.details, fait_le: r.fait_le }; });
        },
        envoyer_message: function (a) {
            var c = eleve(a), t = String(a.p_texte || '').trim();
            if (!t && !a.p_image) erreur('Écris un message ou ajoute une capture.');
            B.messages.push({ id: nid(), code: c, texte: t, envoye_le: maintenant(), image: a.p_image || null, reponse: null, repondu_le: null, reponse_lue: false, lu_prof: false });
        },
        mes_messages: function (a) {
            var c = eleve(a);
            return B.messages.filter(function (m) { return m.code === c; }).sort(par('envoye_le', -1)).map(function (m) {
                return { id: m.id, texte: m.texte, envoye_le: m.envoye_le, image: !!m.image, reponse: m.reponse, repondu_le: m.repondu_le, lue: m.reponse_lue };
            });
        },
        messages_lus: function (a) { var c = eleve(a); B.messages.forEach(function (m) { if (m.code === c && m.reponse) m.reponse_lue = true; }); },
        mes_creneaux: function (a) { var c = eleve(a); return B.soutien.filter(function (s) { return s.code === c; }).map(function (s) { return s.seance; }).sort(); },
        enregistrer_creneaux: function (a) {
            var c = eleve(a), l = a.p_creneaux || [];
            supprimer('soutien', function (s) { return s.code === c; });
            l.filter(function (x, i) { return l.indexOf(x) === i; }).forEach(function (x) { B.soutien.push({ code: c, seance: x }); });
        },
        mon_genre: function () { return null; },
        mes_notes: function (a) {
            var c = eleve(a);
            return B.notes.filter(function (n) { return n.code === c; }).sort(par('publie_le'))
                .map(function (n) { return { evaluation: n.evaluation, total: n.total, sur: n.sur, detail: n.detail, publie_le: n.publie_le }; });
        },
        mes_preferences: function (a) { var c = eleve(a); return B.push_preferences.filter(function (p) { return p.code === c; }).map(function (p) { return p.categorie; }); },
        enregistrer_preferences: function (a) {
            var c = eleve(a);
            supprimer('push_preferences', function (p) { return p.code === c; });
            (a.p_coupees || []).forEach(function (x) { B.push_preferences.push({ code: c, categorie: x }); });
        },
        mes_notifications: function (a) {
            var c = eleve(a), l = B.push_journal.filter(function (j) { return j.code === c && !j.efface; }).sort(par('recu_le', -1));
            return { non_lues: l.filter(function (j) { return !j.lu_le; }).length,
                     liste: l.slice(0, 30).map(function (j) { return { titre: j.titre, texte: j.texte, url: j.url, recu_le: j.recu_le, lu: !!j.lu_le }; }) };
        },
        notifications_lues: function (a) { var c = eleve(a); B.push_journal.forEach(function (j) { if (j.code === c && !j.lu_le) j.lu_le = maintenant(); }); },
        notifications_effacer: function (a) { var c = eleve(a); B.push_journal.forEach(function (j) { if (j.code === c) { j.efface = true; j.lu_le = j.lu_le || maintenant(); } }); },
        push_abonner: function (a) { eleve(a); },
        push_desabonner: function (a) { eleve(a); },
        signaler_presence: function (a) {
            var c = eleve(a, true); if (!c) return;
            supprimer('presence', function (p) { return p.code === c; });
            B.presence.push({ code: c, page: String(a.p_page || '').slice(0, 200), vu: maintenant() });
        },
        quitter_presence: function (a) { var c = eleve(a, true); if (c) supprimer('presence', function (p) { return p.code === c; }); },
        sondages_en_cours: function (a) {
            var c = eleve(a), cl = classeDe(c);
            return B.sondages.filter(function (s) {
                var vise = (s.codes || []).indexOf(c) >= 0 || (s.classes || []).some(function (k) { return k === cl || (/%$/.test(k) && cl.indexOf(k.slice(0, -1)) === 0); });
                return s.actif && vise && !B.sondage_reponses.some(function (r) { return r.code === c && r.sondage === s.id; });
            }).map(function (s) { return { id: s.id, titre: s.titre, question: s.question, choix: s.choix }; });
        },
        repondre_sondage: function (a) {
            var c = eleve(a);
            supprimer('sondage_reponses', function (r) { return r.code === c && r.sondage === a.p_sondage; });
            B.sondage_reponses.push({ code: c, sondage: a.p_sondage, reponse: a.p_reponse, repondu_le: maintenant() });
        },
        mes_strikes: function (a) {
            var c = eleve(a);
            return B.strikes.filter(function (s) { return s.code === c; }).sort(par('donne_le')).map(function (s) {
                return { serie: s.serie, motif: s.motif, donne_le: s.donne_le, solde_le: s.solde_le, rachete: s.rachete, remis_a_zero: s.remis_a_zero };
            });
        },
        traineau_classement: function (a) {
            var c = eleve(a), top = B.traineau.slice().sort(function (x, y) { return y.score - x.score; }).slice(0, 3);
            var moi = B.traineau.filter(function (t) { return t.code === c; })[0];
            return { top: top.map(function (t) { return { code: t.code, score: t.score }; }), moi: moi ? moi.score : null };
        },
        traineau_inscrire: function (a) {
            var c = eleve(a), moi = B.traineau.filter(function (t) { return t.code === c; })[0];
            if (!moi) B.traineau.push({ code: c, score: a.p_score, quand: maintenant() });
            else if (moi.score < a.p_score) { moi.score = a.p_score; moi.quand = maintenant(); }
            return F.traineau_classement(a);
        },
        cours_dessin_enregistrer: function (a) {
            var c = eleve(a);
            supprimer('cours_dessins', function (d) { return d.code === c && d.cours === a.p_cours && d.trou === a.p_trou; });
            if (a.p_traits && a.p_traits.length) B.cours_dessins.push({ code: c, cours: a.p_cours, trou: a.p_trou, traits: a.p_traits, maj: maintenant() });
            return maintenant();
        },
        cours_dessins_eleve: function (a) {
            var c = eleve(a), o = {};
            B.cours_dessins.forEach(function (d) { if (d.code === c && d.cours === a.p_cours) o[d.trou] = { traits: d.traits, maj: d.maj }; });
            return o;
        },
        cours_retour_envoyer: function (a) {
            var c = eleve(a), i = nid();
            if (!String(a.p_message || '').trim()) erreur('Message vide.');
            B.cours_retours.push({ id: i, code: c, cours: a.p_cours, genre: a.p_genre, message: String(a.p_message).trim(), contexte: a.p_contexte || {}, statut: 'nouveau', reponse: null, cree: maintenant(), maj: maintenant() });
            return i;
        },
        cours_retours_eleve: function (a) { var c = eleve(a); return B.cours_retours.filter(function (r) { return r.code === c; }).sort(par('cree', -1)); },
        deblocage_demander: function (a) {
            var c = eleve(a);
            var ouvert = B.deblocages.filter(function (d) { return d.code === c && d.exercice === a.p_exercice && !d.accorde_le; })[0];
            if (ouvert) return ouvert.id;
            var deja = compte('deblocages', function (d) { return d.code === c && d.exercice === a.p_exercice && d.accorde_le; });
            if (deja >= 3) erreur('Ce bilan a déjà été débloqué 3 fois : plus de déblocage possible.');
            var mid = nid();
            B.messages.push({ id: mid, code: c, texte: '🔒 Demande de déblocage : ' + (a.p_titre || a.p_exercice) + ' (déblocage ' + (deja + 1) + ' sur 3 au plus). Bilan bloqué après une sortie de la page.',
                              envoye_le: maintenant(), image: null, reponse: null, repondu_le: null, reponse_lue: false, lu_prof: false });
            var i = nid();
            B.deblocages.push({ id: i, code: c, exercice: a.p_exercice, titre: a.p_titre || '', message_id: mid, demande_le: maintenant(), accorde_le: null });
            return i;
        },
        deblocage_etat: function (a) {
            var c = eleve(a);
            return B.deblocages.filter(function (d) { return d.code === c && d.exercice === a.p_exercice; }).map(function (d) { return { id: d.id, demande_le: d.demande_le, accorde_le: d.accorde_le }; });
        },
        mes_echanges: function (a) {
            var c = eleve(a);
            return B.echanges.filter(function (x) { return x.code === c; }).sort(par('demande_le'));
        },
        demander_echange: function (a) {
            var c = eleve(a), T = window.TROC_ETOILES || {}, pts = 0, nb = 0, ev = String(a.p_evaluation || '').trim();
            if (a.p_genre === 'devoir' || a.p_genre === 'interro') {
                var r = T[a.p_genre] || { paquet: 25, points: 0.25 };
                if (!a.p_etoiles || a.p_etoiles % r.paquet) erreur('Nombre d\'étoiles invalide (par paquets de 25).');
                pts = a.p_etoiles / r.paquet * r.points;
            } else if (a.p_genre === 'strikes') {
                var ouverts = compte('strikes', function (s) { return s.code === c && !s.solde_le; });
                nb = a.p_etoiles >= 40 ? 2 : 1; ev = '';
                if (ouverts >= 3) erreur('Tu as ' + ouverts + ' strikes : la colle ne peut pas être rachetée.');
                if (nb > ouverts) erreur('Tu n\'as que ' + ouverts + ' strike(s) en cours.');
            } else erreur('Échange inconnu.');
            var i = nid();
            B.echanges.push({ id: i, code: c, genre: a.p_genre, evaluation: ev, etoiles: a.p_etoiles, points: pts, nb_strikes: nb, statut: 'demande', demande_le: maintenant(), traite_le: null });
            return i;
        },
        annuler_echange: function (a) {
            var c = eleve(a);
            B.echanges.forEach(function (x) { if (x.id === a.p_id && x.code === c && x.statut === 'demande') { x.statut = 'annule'; x.traite_le = maintenant(); } });
        },
        ma_copie_annotee: function (a) {
            var c = eleve(a), n = B.notes.filter(function (x) { return x.code === c && x.evaluation === a.p_evaluation; })[0];
            var k = n && n.detail && n.detail.copie;
            if (!k) return [];
            return B.copies.filter(function (x) { return x.evaluation === a.p_evaluation && x.cle === k; }).sort(par('page')).map(function (x) { return x.image; });
        },
        mes_fiches_remediation: function (a) {
            var c = eleve(a);
            return B.fiches.filter(function (f) { return f.code === c; }).sort(par('publie_le', -1)).map(function (f) { return { evaluation: f.evaluation, pdf: f.pdf, publie_le: f.publie_le }; });
        },
        prof_tp_remise_a_zero: function (a) {
            var c = eleve(a);
            return supprimer('resultats', function (r) { return r.code === c && (a.p_exercices || []).indexOf(r.exercice) >= 0 && /^seconde\/tp-/.test(r.exercice); });
        },

        /* ----- Professeure ----- */
        prof_resultats: function () {
            return { eleves: B.eleves.slice().sort(par('code')),
                     resultats: B.resultats.slice().sort(par('fait_le')) };
        },
        prof_supprimer_resultat: function (a) { supprimer('resultats', function (r) { return r.id === a.p_id; }); },
        prof_messages: function () {
            return avecClasse(B.messages).sort(par('envoye_le', -1)).map(function (m) {
                return { id: m.id, code: m.code, classe: m.classe, texte: m.texte, envoye_le: m.envoye_le, image: !!m.image,
                         reponse: m.reponse, repondu_le: m.repondu_le, reponse_lue: m.reponse_lue, lu_prof: m.lu_prof };
            });
        },
        prof_messages_lus: function () { B.messages.forEach(function (m) { m.lu_prof = true; }); },
        prof_supprimer_message: function (a) { supprimer('messages', function (m) { return m.id === a.p_id; }); },
        prof_image: function (a) { var m = B.messages.filter(function (x) { return x.id === a.p_id; })[0]; return m ? m.image : null; },
        prof_repondre: function (a) {
            var m = B.messages.filter(function (x) { return x.id === a.p_id; })[0], t = String(a.p_texte || '').trim() || null;
            if (!m) erreur('Message introuvable.');
            m.reponse = t; m.repondu_le = t ? maintenant() : null; m.reponse_lue = false;
            if (t) notifier(m.code, '💬 Réponse de ta professeure', 'Ta professeure a répondu à ton message.', 'espace-eleve/#echange', 'prof');
        },
        prof_creneaux: function () { return avecClasse(B.soutien).sort(function (x, y) { return x.seance < y.seance ? -1 : x.seance > y.seance ? 1 : x.code < y.code ? -1 : 1; }); },
        prof_modifier_creneau: function (a) {
            var c = String(a.p_code || '').toUpperCase();
            if (a.p_inscrit) { if (!existe(c)) erreur('Élève inconnu.'); if (!B.soutien.some(function (s) { return s.code === c && s.seance === a.p_seance; })) B.soutien.push({ code: c, seance: a.p_seance }); }
            else supprimer('soutien', function (s) { return s.code === c && s.seance === a.p_seance; });
        },
        prof_plan: function () { return B.plan.slice().sort(par('classe')); },
        prof_plan_enregistrer: function (a) {
            supprimer('plan', function (p) { return p.classe === a.p_classe; });
            B.plan.push({ classe: a.p_classe, coches: a.p_coches || {}, notes: a.p_notes || {}, maj_le: maintenant() });
        },
        prof_publier_notes: function (a) {
            var n = 0, ev = String(a.p_evaluation || '').trim();
            if (!ev) erreur('Données invalides.');
            (a.p_notes || []).forEach(function (x) {
                var c = String(x.code || '').toUpperCase(); if (!existe(c)) return;
                supprimer('notes', function (nt) { return nt.code === c && nt.evaluation === ev; });
                B.notes.push({ code: c, evaluation: ev, total: x.total, sur: x.sur, detail: x.detail, publie_le: maintenant() }); n++;
            });
            return n;
        },
        prof_retirer_notes: function (a) {
            return supprimer('notes', function (nt) { return nt.evaluation === a.p_evaluation && String(classeDe(nt.code)).toUpperCase() === String(a.p_classe).toUpperCase(); });
        },
        prof_notes_publiees: function () { return regrouper(B.notes); },
        prof_notes_eleves: function () {
            return B.notes.slice().sort(par('publie_le')).map(function (n) { return { code: n.code, evaluation: n.evaluation, total: n.total, sur: n.sur, publie_le: n.publie_le }; });
        },
        prof_note_eleve: function (a) {
            var n = B.notes.filter(function (x) { return x.code === String(a.p_code).toUpperCase() && x.evaluation === a.p_evaluation; })[0];
            return n ? { evaluation: n.evaluation, total: n.total, sur: n.sur, detail: n.detail, publie_le: n.publie_le } : null;
        },
        prof_etoiles: function () {
            return B.notes.filter(function (n) { return n.detail && typeof n.detail.etoiles === 'number'; }).sort(par('publie_le'))
                .map(function (n) { return { code: n.code, evaluation: n.evaluation, etoiles: n.detail.etoiles, publie_le: n.publie_le }; });
        },
        prof_publier_copie: function (a) {
            if (a.p_page === 1) supprimer('copies', function (x) { return x.evaluation === a.p_evaluation && x.cle === a.p_cle; });
            supprimer('copies', function (x) { return x.evaluation === a.p_evaluation && x.cle === a.p_cle && x.page === a.p_page; });
            B.copies.push({ evaluation: a.p_evaluation, cle: a.p_cle, page: a.p_page, image: a.p_image });
        },
        prof_publier_fiche: function (a) {
            var c = String(a.p_code || '').toUpperCase(); if (!existe(c)) return 0;
            supprimer('fiches', function (f) { return f.code === c && f.evaluation === a.p_evaluation; });
            B.fiches.push({ code: c, evaluation: a.p_evaluation, pdf: a.p_pdf, publie_le: maintenant() });
            return 1;
        },
        prof_retirer_fiches: function (a) {
            return supprimer('fiches', function (f) { return f.evaluation === a.p_evaluation && String(classeDe(f.code)).toUpperCase() === String(a.p_classe).toUpperCase(); });
        },
        prof_fiches_publiees: function () { return regrouper(B.fiches); },

        prof_notif_programmer: function (a) {
            if (!String(a.p_titre || '').trim()) erreur('Titre obligatoire (80 caractères au plus), texte de 300 caractères au plus.');
            if (!(a.p_codes || []).length && !(a.p_classes || []).length) erreur('Choisissez au moins une classe ou un élève.');
            var i = nid();
            B.push_programme.push({ id: i, envoyer_le: a.p_envoyer_le || maintenant(), envoye_le: null, titre: a.p_titre.trim(), texte: String(a.p_texte || '').trim(),
                                    url: a.p_url || 'espace-eleve/', codes: nonVide(a.p_codes), classes: nonVide(a.p_codes) ? null : a.p_classes, exercices: nonVide(a.p_exercices), categorie: null });
            return i;
        },
        prof_notif_supprimer: function (a) { supprimer('push_programme', function (p) { return p.id === a.p_id && !p.envoye_le; }); },
        prof_notif_liste: function () {
            envoyerNotifs();
            return {
                notifs: B.push_programme.slice().sort(par('envoyer_le', -1)).map(function (p) {
                    return Object.assign({}, p, { recues: compte('push_journal', function (j) { return j.programme === p.id; }),
                                                  lues: compte('push_journal', function (j) { return j.programme === p.id && j.lu_le; }) });
                }),
                eleves: B.eleves.slice().sort(function (x, y) { return x.classe < y.classe ? -1 : x.classe > y.classe ? 1 : x.code < y.code ? -1 : 1; }),
                abonnes: [], coupees: B.push_preferences.slice(),
                regles: B.push_regles.slice().sort(function (x, y) { return x.jour - y.jour || (x.heure < y.heure ? -1 : 1); }),
                serie_en_cours: null
            };
        },
        prof_regle_ajouter: function (a) {
            if (['rappel', 'dispo'].indexOf(a.p_type) < 0) erreur('Type de règle invalide (' + a.p_type + ').');
            if (!String(a.p_titre || '').trim()) erreur('Titre obligatoire (80 caractères au plus), texte de 300 caractères au plus.');
            var i = nid();
            B.push_regles.push({ id: i, type: a.p_type, jour: a.p_jour, heure: a.p_heure, codes: nonVide(a.p_codes), classes: nonVide(a.p_codes) ? null : a.p_classes,
                                 titre: a.p_titre.trim(), texte: String(a.p_texte || '').trim(), actif: true, derniere: null });
            return i;
        },
        prof_regle_activer: function (a) { B.push_regles.forEach(function (r) { if (r.id === a.p_id) r.actif = !!a.p_actif; }); },
        prof_regle_supprimer: function (a) { supprimer('push_regles', function (r) { return r.id === a.p_id; }); },
        prof_series_sync: function (a) { B.push_series = (a.p_series || []).slice(); },
        prof_en_ligne: function () {
            var h = Date.now() - 3600e3;
            return avecClasse(B.presence).filter(function (p) { return new Date(p.vu).getTime() > h; }).sort(par('vu', -1));
        },
        prof_reunion_pp: function () { return avecClasse(B.reunion_pp).sort(function (x, y) { return x.jour < y.jour ? -1 : x.jour > y.jour ? 1 : x.heure < y.heure ? -1 : x.heure > y.heure ? 1 : x.id - y.id; }); },
        prof_enregistrer_rdv: function (a) {
            var c = String(a.p_code || '').trim().toUpperCase();
            if (!existe(c)) erreur('Élève inconnu : ' + c);
            if (!a.p_jour || !a.p_heure) erreur('Rendez-vous invalide.');
            var r = { code: c, jour: a.p_jour, heure: String(a.p_heure).slice(0, 5), note: a.p_note || '', fait: !!a.p_fait };
            if (a.p_id == null) { r.id = nid(); B.reunion_pp.push(r); return r.id; }
            B.reunion_pp.forEach(function (x) { if (x.id === a.p_id) Object.assign(x, r); });
            return a.p_id;
        },
        prof_supprimer_rdv: function (a) { supprimer('reunion_pp', function (r) { return r.id === a.p_id; }); },
        prof_sondages: function () {
            return { sondages: B.sondages.slice().sort(par('cree_le', -1)),
                     reponses: avecClasse(B.sondage_reponses).sort(par('repondu_le', -1)) };
        },
        prof_enregistrer_sondage: function (a) {
            var choix = (a.p_choix || []).map(function (x) { return String(x).trim(); }).filter(Boolean);
            if (!String(a.p_question || '').trim() || choix.length < 2 || choix.length > 10) erreur('Sondage invalide : une question et 2 à 10 choix (150 caractères au plus chacun).');
            var s = B.sondages.filter(function (x) { return x.id === a.p_id; })[0];
            var v = { id: a.p_id, titre: String(a.p_titre || '').trim() || 'Une petite question', question: a.p_question.trim(), choix: choix,
                      codes: (a.p_codes || []).map(function (x) { return String(x).trim().toUpperCase(); }).filter(Boolean),
                      classes: (a.p_classes || []).map(function (x) { return String(x).trim(); }).filter(Boolean), actif: !!a.p_actif };
            if (s) Object.assign(s, v); else { v.cree_le = maintenant(); B.sondages.push(v); }
        },
        prof_supprimer_sondage: function (a) { supprimer('sondages', function (s) { return s.id === a.p_sondage; }); supprimer('sondage_reponses', function (r) { return r.sondage === a.p_sondage; }); },
        prof_strikes: function () { return avecClasse(B.strikes).sort(function (x, y) { return x.donne_le < y.donne_le ? -1 : x.donne_le > y.donne_le ? 1 : x.id - y.id; }); },
        prof_donner_strikes: function (a) {
            var n = 0, serie = String(a.p_serie || '').trim();
            (a.p_strikes || []).forEach(function (x) {
                var c = String(x.code || '').toUpperCase();
                if (!existe(c) || B.strikes.some(function (s) { return s.code === c && s.serie === serie; })) return;
                B.strikes.push({ id: nid(), code: c, serie: serie, motif: String(x.motif || '').slice(0, 200), donne_le: maintenant(), solde_le: null, rachete: false, remis_a_zero: false }); n++;
            });
            return n;
        },
        prof_retirer_strike: function (a) { supprimer('strikes', function (s) { return s.id === a.p_id; }); },
        prof_colle_faite: function (a) {
            var c = String(a.p_code || '').toUpperCase(), t = maintenant();
            var l = B.strikes.filter(function (s) { return s.code === c && !s.solde_le; }).sort(function (x, y) { return x.donne_le < y.donne_le ? -1 : x.donne_le > y.donne_le ? 1 : x.id - y.id; }).slice(0, 3);
            l.forEach(function (s) { s.solde_le = t; });
            return l.length;
        },
        prof_annuler_colle: function (a) {
            var c = String(a.p_code || '').toUpperCase();
            var l = B.strikes.filter(function (s) { return s.code === c && s.solde_le && !s.rachete && !s.remis_a_zero; });
            if (!l.length) return 0;
            var d = l.map(function (s) { return s.solde_le; }).sort().pop();
            l = l.filter(function (s) { return s.solde_le === d; });
            l.forEach(function (s) { s.solde_le = null; });
            return l.length;
        },
        prof_echanges: function () {
            return avecClasse(B.echanges).sort(function (x, y) { return x.demande_le < y.demande_le ? 1 : x.demande_le > y.demande_le ? -1 : y.id - x.id; }).map(function (x) {
                var n = B.notes.filter(function (k) { return k.code === x.code && k.evaluation === x.evaluation; })[0];
                return Object.assign({}, x, { note: n ? n.total : null, sur: n ? n.sur : null });
            });
        },
        prof_traiter_echange: function (a) {
            if (['valide', 'refuse'].indexOf(a.p_statut) < 0) erreur('Statut invalide.');
            var x = B.echanges.filter(function (e) { return e.id === a.p_id && e.statut === 'demande'; })[0], n = 0;
            if (!x) erreur('Demande introuvable ou déjà traitée.');
            if (a.p_statut === 'valide' && x.genre === 'strikes') {
                B.strikes.filter(function (s) { return s.code === x.code && !s.solde_le; }).sort(par('donne_le')).slice(0, x.nb_strikes)
                    .forEach(function (s) { s.solde_le = maintenant(); s.rachete = true; n++; });
            }
            x.statut = a.p_statut; x.traite_le = maintenant();
            return n;
        },
        prof_groupes: function () {
            return avecClasse(B.groupes).map(function (g) { return { code: g.code, classe: g.classe, groupe: g.groupe, origine: g.groupe_origine }; })
                .sort(function (x, y) { return x.classe < y.classe ? -1 : x.classe > y.classe ? 1 : (x.groupe || 0) - (y.groupe || 0) || (x.code < y.code ? -1 : 1); });
        },
        prof_placer_groupe: function (a) {
            var c = String(a.p_code || '').trim().toUpperCase();
            if (!existe(c)) erreur('Élève inconnu : ' + c);
            var g = B.groupes.filter(function (x) { return x.code === c; })[0];
            if (g) g.groupe = a.p_groupe; else B.groupes.push({ code: c, groupe: a.p_groupe, groupe_origine: null });
        },
        prof_retablir_groupes: function (a) {
            supprimer('groupes', function (g) { return classeDe(g.code) === a.p_classe && g.groupe_origine == null; });
            B.groupes.forEach(function (g) { if (classeDe(g.code) === a.p_classe) g.groupe = g.groupe_origine; });
        },
        prof_traineau_effacer: function (a) { return supprimer('traineau', function (t) { return t.code === String(a.p_code || '').trim().toUpperCase(); }); },
        prof_cours_dessins: function (a) {
            return avecClasse(B.cours_dessins.filter(function (d) { return d.cours === a.p_cours; }))
                .map(function (d) { return { code: d.code, classe: d.classe, trou: d.trou, traits: d.traits, maj: d.maj }; });
        },
        prof_cours_retours: function () { return avecClasse(B.cours_retours).sort(par('cree', -1)); },
        prof_cours_retour_maj: function (a) {
            B.cours_retours.forEach(function (r) {
                if (r.id !== a.p_id) return;
                if (a.p_statut) r.statut = a.p_statut;
                if (a.p_reponse != null) r.reponse = String(a.p_reponse).trim() || null;
                r.maj = maintenant();
            });
        },
        prof_cours_retour_supprimer: function (a) { supprimer('cours_retours', function (r) { return r.id === a.p_id; }); },
        prof_deblocages: function () {
            return B.deblocages.slice().sort(function (x, y) { return y.id - x.id; }).map(function (d) {
                return Object.assign({}, d, { accordes: compte('deblocages', function (x) { return x.code === d.code && x.exercice === d.exercice && x.accorde_le; }) });
            });
        },
        prof_debloquer: function (a) {
            var d = B.deblocages.filter(function (x) { return x.id === a.p_id; })[0];
            if (!d) erreur('Demande introuvable.');
            if (d.accorde_le) return;
            var deja = compte('deblocages', function (x) { return x.code === d.code && x.exercice === d.exercice && x.accorde_le; });
            if (deja >= 3) erreur('Déjà 3 déblocages pour ce bilan.');
            d.accorde_le = maintenant();
            B.messages.forEach(function (m) {
                if (m.id === d.message_id) { m.reponse = '🔓 Bilan débloqué (' + (deja + 1) + ' sur 3). Retourne sur la page du bilan pour recommencer.'; m.repondu_le = maintenant(); m.reponse_lue = false; }
            });
        },
        prof_notes_perso: function () { return B.notes_prof.slice(); },
        prof_note_perso_enregistrer: function (a) {
            var c = String(a.p_code || '').toUpperCase();
            if (!existe(c)) erreur('Élève inconnu.');
            supprimer('notes_prof', function (n) { return n.code === c; });
            if (String(a.p_texte || '').trim()) B.notes_prof.push({ code: c, texte: a.p_texte, modifie_le: maintenant() });
        },
        prof_agenda: function () { return B.agenda.slice().sort(function (x, y) { return x.jour < y.jour ? -1 : x.jour > y.jour ? 1 : (x.heure || '') < (y.heure || '') ? -1 : 1; }); },
        prof_agenda_ajouter: function (a) {
            if (!String(a.p_texte || '').trim()) erreur('Texte vide.');
            var i = nid();
            B.agenda.push({ id: i, jour: String(a.p_jour).slice(0, 10), heure: a.p_heure || '', texte: a.p_texte.trim() });
            return i;
        },
        prof_agenda_supprimer: function (a) { supprimer('agenda', function (x) { return x.id === a.p_id; }); },
        prof_bloc_notes: function () { return B.bloc_notes.slice().sort(par('modifie_le', -1)); },
        prof_bloc_note_enregistrer: function (a) {
            var t = maintenant(), n = a.p_id != null && B.bloc_notes.filter(function (x) { return x.id === a.p_id; })[0];
            if (n) Object.assign(n, { contenu: a.p_contenu || '', epingle: !!a.p_epingle, fait: !!a.p_fait, modifie_le: t });
            else { n = { id: nid(), contenu: a.p_contenu || '', epingle: !!a.p_epingle, fait: !!a.p_fait, cree_le: t, modifie_le: t }; B.bloc_notes.push(n); }
            return { id: n.id, modifie_le: t };
        },
        prof_bloc_note_supprimer: function (a) { supprimer('bloc_notes', function (x) { return x.id === a.p_id; }); },
        prof_participation: function () { return B.participation.map(function (p) { return { code: p.code, jour: p.jour, seance: p.seance, niveau: p.niveau, commentaire: p.commentaire }; }); },
        prof_participation_enregistrer: function (a) {
            var l = typeof a.p_lignes === 'string' ? JSON.parse(a.p_lignes) : (a.p_lignes || []);
            l.forEach(function (x) {
                supprimer('participation', function (p) { return p.code === x.code && p.jour === x.jour && p.seance === x.seance; });
                if (existe(x.code) && (x.niveau != null || String(x.commentaire || '').trim()))
                    B.participation.push({ code: x.code, jour: x.jour, seance: String(x.seance).slice(0, 60), niveau: x.niveau, commentaire: String(x.commentaire || '').trim().slice(0, 500) });
            });
        }
    };

    // regroupement par évaluation et par classe (prof_notes_publiees, prof_fiches_publiees)
    function regrouper(l) {
        var m = {};
        l.forEach(function (x) {
            var c = String(classeDe(x.code) || '').toUpperCase(), k = x.evaluation + '|' + c;
            if (!c) return;
            if (!m[k]) m[k] = { evaluation: x.evaluation, classe: c, n: 0, publie_le: x.publie_le };
            m[k].n++; if (x.publie_le > m[k].publie_le) m[k].publie_le = x.publie_le;
        });
        return Object.keys(m).sort().map(function (k) { return m[k]; });
    }
    // notifications : pas de téléphone en démo, elles arrivent seulement dans la cloche de l'élève de démo
    function notifier(code, titre, texte, url, categorie, programme) {
        B.push_journal.push({ code: code, titre: titre, texte: texte, url: url, categorie: categorie, programme: programme || null, recu_le: maintenant(), lu_le: null, efface: false });
    }
    function envoyerNotifs() {
        var t = maintenant();
        B.push_programme.forEach(function (p) {
            if (p.envoye_le || p.envoyer_le > t) return;
            p.envoye_le = t;
            B.eleves.forEach(function (e) {
                var vise = p.codes ? p.codes.indexOf(e.code) >= 0 : (p.classes || []).some(function (k) { return k === e.classe || (/%$/.test(k) && e.classe.indexOf(k.slice(0, -1)) === 0); });
                if (vise) notifier(e.code, p.titre, String(p.texte).replace('{n}', '?'), p.url, p.categorie, p.id);
            });
        });
    }

    /* ---------- Réponses à la place de Supabase (appelé par le fetch de site.js) ---------- */
    function reponse(v, statut) {
        var corps = v === undefined ? '' : JSON.stringify(v);
        return new Response(corps, { status: statut || 200, headers: { 'Content-Type': 'application/json' } });
    }
    window.SITE_DEMO_RPC = function (url, o) {
        url = String(url);
        if (/\/functions\/v1\//.test(url)) return Promise.resolve(reponse({ ok: true }));
        var m = /\/rest\/v1\/rpc\/([a-z_]+)/.exec(url);
        if (!m) return Promise.resolve(reponse({ message: 'Mode démo : pas d\'accès à la base.' }, 400));
        var nom = m[1], a = {};
        try { a = o && o.body ? JSON.parse(o.body) : {}; } catch (e) {}
        return new Promise(function (ok) {
            setTimeout(function () {   // petit délai, comme un vrai serveur
                try {
                    chargerBase();
                    var f = F[nom];
                    if (!f) { console.warn('Démo : fonction non simulée', nom); ok(reponse(null)); return; }
                    if (/^prof_/.test(nom) && nom !== 'prof_tp_remise_a_zero') prof(a);
                    var v = f(a);
                    if (!/^(prof_resultats|prof_messages$|prof_creneaux|prof_plan$|prof_notes|prof_note_eleve|prof_etoiles|prof_echanges|prof_strikes|prof_groupes|prof_en_ligne|prof_reunion_pp|prof_sondages|prof_agenda$|prof_bloc_notes|prof_participation$|prof_cours_retours|prof_cours_dessins|prof_deblocages|prof_fiches_publiees|prof_image|mes_|sondages_en_cours|deblocage_etat|traineau_classement|cours_dessins_eleve|cours_retours_eleve|ma_copie_annotee|mon_genre|connexion)/.test(nom))
                        enregistrerBase();
                    ok(reponse(v));
                } catch (e) {
                    ok(reponse({ message: e.message || String(e) }, 400));
                }
            }, 60);
        });
    };

    /* ---------- Sortir / remettre à zéro ---------- */
    function clesDemo(stock) {
        var l = [];
        for (var i = 0; i < stock.length; i++) { var k = stock.key(i); if (k && k.indexOf('demo:') === 0) l.push(k); }
        return l;
    }
    function effacer(garder) {
        var brut = window.SITE_DEMO_STOCKAGE;
        [localStorage, sessionStorage].forEach(function (s) {
            clesDemo(s).forEach(function (k) { if (!garder || garder.indexOf(k) < 0) brut.removeItem.call(s, k); });
        });
    }
    function quitter() {
        effacer();
        window.SITE_DEMO_STOCKAGE.removeItem.call(localStorage, 'site-demo');
        location.reload();
    }
    function remettreAZero() {
        if (!confirm('Remettre la démo à zéro ? Tout ce qui a été fait pendant la démo est effacé (vous restez connecté).')) return;
        effacer(['demo:interactif-prof', 'demo:interactif-session']);
        location.reload();
    }

    /* ---------- Bandeau et réglages d'affichage ---------- */
    document.addEventListener('DOMContentLoaded', function () {
        var b = document.createElement('div');
        b.id = 'bandeau-demo';
        b.setAttribute('role', 'note');
        b.style.cssText = 'position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:99999;background:#5f3dc4;color:#fff;' +
            'font:14px/1.3 system-ui,sans-serif;padding:7px 10px 7px 14px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.25);' +
            'display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 20px)';
        b.innerHTML = '<span>🧪 <b>Mode démo</b> · données fictives, rien n\'est envoyé</span>' +
            '<button type="button" data-d="zero" style="font:inherit;border:0;border-radius:999px;padding:4px 10px;cursor:pointer;background:#fff;color:#5f3dc4">Remettre à zéro</button>' +
            '<button type="button" data-d="quitter" style="font:inherit;border:1px solid #fff;border-radius:999px;padding:4px 10px;cursor:pointer;background:transparent;color:#fff">Quitter la démo</button>';
        b.querySelector('[data-d="zero"]').onclick = remettreAZero;
        b.querySelector('[data-d="quitter"]').onclick = function () {
            if (confirm('Quitter la démo ? Les données de la démo sont effacées de ce navigateur.')) quitter();
        };
        document.body.appendChild(b);

        // Plan de travail (prof.html) : boutons et filtres des classes fictives
        var f = document.getElementById('pt-filtre');
        if (f) {
            var bt = f.querySelectorAll('button[data-f]');
            for (var i = 1; i < bt.length; i++) { var c = CLASSES[i - 1]; if (c) { bt[i].dataset.f = c; bt[i].textContent = c; } else bt[i].hidden = true; }
            var st = document.createElement('style');
            st.textContent = CLASSES.map(function (c) {
                return '[data-filtre="' + c + '"] .pt-cases label:not([data-c="' + c + '"]), [data-filtre="' + c + '"] .pt-cols span:not([data-c="' + c + '"])';
            }).join(',\n') + ' { display: none; }';
            document.head.appendChild(st);
        }
        // Formulaire de connexion de l'espace élève : rappel des identifiants de démo
        var champ = document.querySelector('input[name="code"]');
        if (champ) champ.placeholder = ELEVE;
    });
})();
