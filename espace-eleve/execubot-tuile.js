/* Onglet « Execubot » de l'espace élève : les niveaux d'Execubot rangés par notion (if, else, elif, for, while)
   et par couleur (vert, bleu, rouge), un tirage au hasard, et un temps de jeu limité par jour.
   Le jeu lui-même = seconde/execubot/tuile.html (copie GPL d'Execubot, forge cpiquet/execubot), ouvert dans un cadre
   par-dessus la page, un niveau à la fois ; il renvoie erreurs et réussite par postMessage.
   Niveaux : 1 à 36 = nos niveaux « boucles for » (ceux du parcours de l'onglet Python, inchangés) ;
             1000 + n = niveau n de la forge, ajoutés au jeu compilé par Site - Coulisses/Execubot boucles for/ajouter_niveaux_forge.py.
   Résultats en ligne comme Logique : rpc « enregistrer », exercice « execubot:<id> » (details : étoiles, erreurs, jour, tempsJour),
   et « execubot:temps » (temps de jeu du jour) quand on ferme le jeu. Ne jamais changer l'id d'un niveau en ligne. */
window.EXECUBOT = (function () {
    'use strict';

    var LIMITE = 15 * 60;   // secondes de jeu par jour (solo) ; plus tard : 15 min de multijoueur en plus
    var COMPTES_PROF = ['PROF-2NDE'];

    // rubriques dans l'ordre ; « ouverte » : toujours (for, déjà vu en TP), ou après tous les verts de la rubrique « apres »
    var RUBRIQUES = [
        { id: 'if', titre: 'if', sous: 'si… alors', icone: '❓',
          intro: 'Le bloc décalé sous **if** n\'est exécuté que si la condition est vraie.',
          niveaux: { vert: [1037, 1047, 1005], bleu: [1007, 1036, 1021], rouge: [1026, 1022, 1015] } },
        { id: 'else', titre: 'if / else', sous: 'si… sinon', icone: '🔀', apres: 'if',
          intro: 'Si la condition est vraie : le bloc sous **if**. Sinon : le bloc sous **else**. Jamais les deux.',
          niveaux: { vert: [1038, 1056, 1009, 1043, 1035, 1040, 1041, 1042], bleu: [1048, 1050, 1053, 1051, 1054, 1060, 1063], rouge: [1017, 1045, 1059, 1064, 1046, 1055, 1058, 1062] } },
        { id: 'elif', titre: 'if / elif / else', sous: 'plusieurs cas', icone: '🚦', apres: 'else',
          intro: 'Les conditions sont testées dans l\'ordre : seul le **premier** bloc dont la condition est vraie est exécuté.',
          niveaux: { vert: [1010, 1011, 1012, 1039], bleu: [1049, 1061, 1018, 1044], rouge: [1052, 1057, 1030, 1065] } },
        { id: 'for', titre: 'Boucle for', sous: 'répéter n fois', icone: '🔁',
          intro: '**for i in range(n)** répète n fois le bloc décalé. Déjà vu au TP 3 : cette rubrique est ouverte d\'office.',
          niveaux: { vert: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], bleu: [12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 1003, 1004, 1070],
                     rouge: [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 1075, 1071, 1027, 1008, 1076, 1066, 1072, 1067, 1077, 1073, 1074, 1078] } },
        { id: 'while', titre: 'Boucle while', sous: 'tant que', icone: '⏳', apres: 'for',
          intro: '**while** répète le bloc **tant que** la condition est vraie : on la reteste avant chaque tour.',
          niveaux: { vert: [1068, 1006, 1013, 1025, 1029, 1023], bleu: [1024, 1069, 1028, 1016, 1079, 1031, 1080], rouge: [1083, 1081, 1082, 1034, 1085, 1084] } }
    ];
    var COULEURS = [
        { id: 'vert', nom: 'Vert', aide: 'pour démarrer' },
        { id: 'bleu', nom: 'Bleu', aide: 'pour s\'entraîner' },
        { id: 'rouge', nom: 'Rouge', aide: 'pour aller plus loin' }
    ];

    /* ---------- État ---------- */
    var session = null, code = '', meilleures = {}, temps = { jour: '', s: 0 }, toutOuvert = false, zone = null;
    var jeu = null;   // partie en cours : { id, rubrique, couleur, erreurs, debut, cadre… }
    function prof() { return COMPTES_PROF.indexOf(code) >= 0; }
    function aujourdhui() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function lireLocal(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
    function ecrireLocal(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function cle(x) { return 'execubot-' + x + '-' + (code || 'anonyme'); }
    function ecrire() { ecrireLocal(cle('etoiles'), meilleures); }
    function ecrireTemps() { ecrireLocal(cle('temps'), temps); }
    function majJour() { var j = aujourdhui(); if (temps.jour !== j) { temps = { jour: j, s: 0 }; ecrireTemps(); } }
    function reste() { majJour(); return Math.max(0, LIMITE - temps.s); }
    function epuise() { return !prof() && reste() <= 0; }
    function noter(id, et) { if (!(meilleures[id] >= et)) { meilleures[id] = et; ecrire(); } }
    function etoiles(erreurs) { return erreurs === 0 ? 3 : erreurs <= 2 ? 2 : 1; }

    function rub(id) { return RUBRIQUES.filter(function (r) { return r.id === id; })[0]; }
    function tous(r) { return r.niveaux.vert.concat(r.niveaux.bleu, r.niveaux.rouge); }
    function vertsFinis(r) { return r.niveaux.vert.every(function (id) { return meilleures[id] >= 1; }); }
    function ouverte(r) { return toutOuvert || !r.apres || vertsFinis(rub(r.apres)); }
    function couleurDe(id) { var c = null; RUBRIQUES.forEach(function (r) { COULEURS.forEach(function (k) { if (r.niveaux[k.id].indexOf(id) >= 0) c = { rubrique: r, couleur: k.id }; }); }); return c; }
    function totalEtoiles() { var t = 0; RUBRIQUES.forEach(function (r) { tous(r).forEach(function (id) { t += meilleures[id] || 0; }); }); return t; }
    function nbNiveaux() { return RUBRIQUES.reduce(function (s, r) { return s + tous(r).length; }, 0); }
    function hasard(t) { return t[Math.floor(Math.random() * t.length)]; }
    // tirage : un niveau pas encore réussi de la liste (sinon n'importe lequel), jamais celui qu'on vient de jouer si on peut l'éviter
    function tirer(liste, sauf) {
        var neufs = liste.filter(function (id) { return !meilleures[id] && id !== sauf; });
        var autres = liste.filter(function (id) { return id !== sauf; });
        return hasard(neufs.length ? neufs : autres.length ? autres : liste);
    }
    function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ' min ' + ('0' + s % 60).slice(-2); }

    /* ---------- Rendu de la carte des rubriques ---------- */
    function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
    function texte(e, s) {   // **gras**
        String(s).split(/(\*\*[^*]+\*\*)/).forEach(function (m) {
            if (!m) return;
            var g = /^\*\*[^*]+\*\*$/.test(m);
            el(g ? 'strong' : 'span', '', e).textContent = g ? m.slice(2, -2) : m;
        });
        return e;
    }
    function bouton(parent, cls, label, f) { var b = el('button', cls, parent); b.type = 'button'; b.textContent = label; b.onclick = f; return b; }
    function rangee(n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '★' : '☆'; return s; }

    function carte() {
        if (!zone) return;
        zone.textContent = '';
        majJour();
        var tete = el('div', 'exb-tete', zone);
        el('h2', '', tete).textContent = 'Execubot';
        el('p', 'exb-score', tete).textContent = '★ ' + totalEtoiles() + ' / ' + nbNiveaux() * 3;
        var t = el('p', 'exb-temps' + (epuise() ? ' fini' : ''), tete);
        t.textContent = prof() ? '⏱ ' + mmss(temps.s) + ' jouées aujourd\'hui (pas de limite pour toi)'
            : epuise() ? '⏰ Plus de temps aujourd\'hui : reviens demain !' : '⏱ Il te reste ' + mmss(reste()) + ' de jeu aujourd\'hui';
        texte(el('p', 'aide exb-intro', zone), 'Lis le programme Python **ligne par ligne**, puis déplace le robot avec les **flèches du clavier** (ou en glissant le doigt) exactement comme le programme le ferait. Commence chaque rubrique par le **vert** ; finir tous les verts d\'une rubrique ouvre la suivante. Tu as **15 minutes de jeu par jour**.');
        var act = el('p', 'exb-actions', zone);
        var ouvertes = RUBRIQUES.filter(ouverte);
        var mel = bouton(act, '', '🎲 Un niveau au hasard', function () {
            var l = []; ouvertes.forEach(function (r) { l = l.concat(tous(r)); });
            lancer(tirer(l), { melange: true });
        });
        mel.disabled = epuise();
        if (session && prof()) bouton(act, 'secondaire', toutOuvert ? '🔒 Revenir au déblocage normal' : '🔓 Tout débloquer (aperçu professeure)', function () { toutOuvert = !toutOuvert; carte(); });

        RUBRIQUES.forEach(function (r) {
            var ok = ouverte(r);
            var sec = el('section', 'exb-rubrique' + (ok ? '' : ' ferme'), zone);
            var h = el('h3', '', sec);
            el('span', 'exb-icone', h).textContent = ok ? r.icone : '🔒';
            el('code', 'exb-mot', h).textContent = r.titre;
            el('span', 'exb-sous', h).textContent = '· ' + r.sous;
            var faits = tous(r).filter(function (id) { return meilleures[id] >= 1; }).length;
            el('span', 'exb-compte', h).textContent = faits + ' / ' + tous(r).length;
            if (!ok) { el('p', 'aide', sec).textContent = 'Finis tous les niveaux verts de « ' + rub(r.apres).titre + ' » pour ouvrir cette rubrique.'; return; }
            texte(el('p', 'aide', sec), r.intro);
            COULEURS.forEach(function (k) {
                var ids = r.niveaux[k.id];
                var ligne = el('div', 'exb-ligne ' + k.id, sec);
                var lib = el('div', 'exb-lib', ligne);
                el('strong', '', lib).textContent = k.nom;
                el('span', '', lib).textContent = k.aide;
                var d = bouton(lib, 'exb-de', '🎲', function () { lancer(tirer(ids), { rubrique: r, couleur: k.id }); });
                d.title = 'Un niveau ' + k.nom.toLowerCase() + ' au hasard'; d.setAttribute('aria-label', d.title + ' (' + r.titre + ')');
                d.disabled = epuise();
                var liste = el('ol', 'exb-niveaux', ligne);
                ids.forEach(function (id, i) {
                    var et = meilleures[id] || 0, li = el('li', '', liste);
                    var b = el('button', 'exb-niveau' + (et ? ' fait' : ''), li);
                    b.type = 'button'; b.disabled = epuise();
                    el('span', 'exb-num', b).textContent = i + 1;
                    el('span', 'exb-et', b).textContent = et ? rangee(et) : '';
                    b.setAttribute('aria-label', r.titre + ', ' + k.nom.toLowerCase() + ' ' + (i + 1) + (et ? ', réussi, ' + et + ' étoile' + (et > 1 ? 's' : '') + ' sur 3' : ', pas encore réussi'));
                    b.onclick = function () { lancer(id, { rubrique: r, couleur: k.id }); };
                });
            });
        });
        el('p', 'aide exb-rgpd', zone).textContent = 'Données enregistrées : ton identifiant, les niveaux réussis, tes erreurs, la date et ton temps de jeu. Seule ta professeure les consulte ; elles sont effacées en fin d\'année scolaire.';
        var cr = el('p', 'aide exb-credit', zone);
        cr.appendChild(document.createTextNode('Execubot est un jeu libre de Célia Piquet et Florent Gallaire : '));
        var a = el('a', '', cr); a.href = 'https://execubot.fr'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'execubot.fr ↗';
    }

    /* ---------- Partie : le jeu dans un cadre par-dessus la page ---------- */
    var fenetre = null, minuteur = 0, derniere = 0;
    function lancer(id, ctx) {
        if (epuise()) { carte(); return; }
        var c = couleurDe(id) || {};
        jeu = { id: id, ctx: ctx || {}, rubrique: c.rubrique, couleur: c.couleur, erreurs: 0, debut: Date.now(), tempsSauve: false };
        if (!fenetre) {
            fenetre = el('div', 'exb-fenetre', document.body);
            fenetre.setAttribute('role', 'dialog'); fenetre.setAttribute('aria-modal', 'true'); fenetre.setAttribute('aria-label', 'Execubot');
            var barre = el('div', 'exb-barre', fenetre);
            fenetre._titre = el('span', 'exb-titre', barre);
            fenetre._temps = el('span', 'exb-chrono', barre);
            fenetre._autre = bouton(barre, 'secondaire', '🎲 Autre niveau', function () {
                var j = jeu; if (!j) return;
                var l;
                if (j.ctx.melange) { l = []; RUBRIQUES.filter(ouverte).forEach(function (r) { l = l.concat(tous(r)); }); }
                else l = j.rubrique ? j.rubrique.niveaux[j.couleur] : [j.id];
                fermerTemps(); lancer(tirer(l, j.id), j.ctx);
            });
            bouton(barre, '', '✕ Fermer', fermer);
            fenetre._cadre = el('iframe', 'exb-cadre', fenetre);
            fenetre._cadre.title = 'Execubot';
            fenetre._cadre.onload = function () { try { this.contentWindow.focus(); } catch (e) {} };   // flèches du clavier tout de suite
            fenetre._msg = el('div', 'exb-message', fenetre); fenetre._msg.setAttribute('role', 'status'); fenetre._msg.hidden = true;
            window.addEventListener('message', recevoir);
            document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && fenetre && !fenetre.hidden) fermer(); });
        }
        var r = jeu.rubrique, k = jeu.couleur;
        var num = r ? r.niveaux[k].indexOf(id) + 1 : '';
        fenetre._titre.textContent = r ? r.titre + ' · ' + k + ' ' + num : 'Execubot';
        fenetre._titre.className = 'exb-titre ' + (k || '');
        fenetre._msg.hidden = true;
        fenetre._autre.disabled = false;
        fenetre._cadre.src = 'seconde/execubot/tuile.html?levels=' + id + '&needTuto=false&needChrono=false';
        fenetre.hidden = false;
        document.documentElement.classList.add('exb-ouvert');
        derniere = Date.now();
        clearInterval(minuteur);
        minuteur = setInterval(tic, 1000);
        tic();
        try { fenetre._cadre.focus(); } catch (e) {}
    }
    // une seconde de jeu = fenêtre ouverte et page visible
    function tic() {
        if (!fenetre || fenetre.hidden) return;
        var n = Date.now(), dt = Math.min(5, Math.round((n - derniere) / 1000)); derniere = n;
        majJour();
        if (!document.hidden && dt > 0) { temps.s += dt; if (temps.s % 5 < dt) ecrireTemps(); }
        fenetre._temps.textContent = prof() ? '⏱ ' + mmss(temps.s) : '⏱ ' + mmss(reste());
        fenetre._temps.classList.toggle('bientot', !prof() && reste() <= 60);
        if (epuise() && jeu && !jeu.prevenu) {
            jeu.prevenu = true;
            fenetre._autre.disabled = true;
            fenetre._msg.hidden = false;
            fenetre._msg.textContent = '⏰ Tes 15 minutes du jour sont écoulées : termine ce niveau, puis à demain !';
        }
    }
    function recevoir(e) {
        if (!fenetre || e.source !== fenetre._cadre.contentWindow || !e.data || !e.data.execubot || !jeu) return;
        var d = e.data;
        if (d.type === 'fermer') { fermer(); return; }
        if (d.type === 'erreur') { jeu.erreurs++; return; }
        if (d.type === 'reussi' && Number(d.id) === jeu.id && !jeu.fini) {
            jeu.fini = true;
            var et = etoiles(d.erreurs != null ? d.erreurs : jeu.erreurs);
            noter(jeu.id, et);
            ecrireTemps();
            enregistrer('execubot:' + jeu.id, 1, 1, { etoiles: et, erreurs: d.erreurs, detail: d.detail || [], rubrique: jeu.rubrique && jeu.rubrique.id, couleur: jeu.couleur, jour: temps.jour, tempsJour: temps.s }, d.temps);
            jeu.tempsSauve = true;
            fenetre._msg.hidden = false;
            fenetre._msg.textContent = rangee(et) + '  Niveau réussi' + (et === 3 ? ' sans erreur, bravo !' : ' !') + (epuise() ? ' Tes 15 minutes du jour sont écoulées : à demain !' : '');
            if (epuise()) fenetre._autre.disabled = true;
        }
    }
    function fermerTemps() {
        // temps du jour gardé en ligne aussi (pour ne pas repartir à zéro sur un autre appareil)
        if (jeu && !jeu.tempsSauve) enregistrer('execubot:temps', 0, 0, { jour: temps.jour, tempsJour: temps.s }, Math.round((Date.now() - jeu.debut) / 1000));
    }
    function fermer() {
        if (!fenetre || fenetre.hidden) return;
        fermerTemps();
        clearInterval(minuteur);
        ecrireTemps();
        fenetre.hidden = true;
        fenetre._cadre.src = 'about:blank';
        document.documentElement.classList.remove('exb-ouvert');
        jeu = null;
        carte();
    }

    /* ---------- En ligne : même table que les automatismes ---------- */
    function enregistrer(exercice, score, total, details, duree) {
        if (!session || !window.Interactif) return;
        Interactif.rpc('enregistrer', { p_jeton: session.jeton, p_exercice: exercice, p_score: score, p_total: total, p_details: details, p_duree: duree || 0 })
            .then(function () {}, function () {});
    }
    function chargerEnLigne() {
        if (!session || !window.Interactif) return;
        var s = session;
        Interactif.rpc('mes_resultats', { p_jeton: s.jeton }).then(function (l) {
            if (session !== s) return;
            var change = false, j = aujourdhui();
            (l || []).forEach(function (r) {
                var m = /^execubot:(.+)$/.exec(r.exercice || ''), d = r.details || {};
                if (!m) return;
                if (d.jour === j && typeof d.tempsJour === 'number' && d.tempsJour > temps.s) { majJour(); temps.s = d.tempsJour; ecrireTemps(); change = true; }
                if (m[1] === 'temps') return;
                var et = typeof d.etoiles === 'number' ? d.etoiles : 1;
                if (!(meilleures[m[1]] >= et)) { meilleures[m[1]] = et; change = true; }
            });
            if (change) { ecrire(); if (!jeu) carte(); }
        }, function () {});
    }

    return {
        rubriques: RUBRIQUES,
        // « comptes » : seuls ces comptes voient l'onglet Execubot ; null = tous les élèves de Seconde
        comptes: ['PROF-2NDE'],
        visible: function (s) { var l = this.comptes; return !!s && (!l || l.indexOf(String(s.code || '').toUpperCase()) >= 0); },
        eleve: function (s, conteneur) {
            zone = conteneur || document.getElementById('execubot-zone');
            if (!zone) return;
            if (fenetre && !fenetre.hidden) fermer();
            session = s || null;
            if (!s) { zone.textContent = ''; return; }
            code = String(s.code || '').toUpperCase(); toutOuvert = false;
            meilleures = lireLocal(cle('etoiles')) || {};
            temps = lireLocal(cle('temps')) || { jour: '', s: 0 };
            majJour();
            carte();
            chargerEnLigne();
        }
    };
})();
