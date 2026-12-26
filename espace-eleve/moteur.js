/* Exercices interactifs : connexion élève, enregistrement des résultats, déroulé d'un exercice.
   Nécessite config.js, expr.js et KaTeX. */
(function () {
    'use strict';

    var CFG = window.INTERACTIF_CONFIG;
    var CLE_SESSION = 'interactif-session';
    var CLE_ATTENTE = 'interactif-attente';

    /* ---------- Stockage local (protégé : peut être bloqué) ---------- */
    function lireLocal(cle) { try { return JSON.parse(localStorage.getItem(cle)); } catch (e) { return null; } }
    function ecrireLocal(cle, v) {
        try { if (v == null) localStorage.removeItem(cle); else localStorage.setItem(cle, JSON.stringify(v)); } catch (e) {}
    }

    /* ---------- Aperçu professeure (bouton « Visualiser le TP » de l'onglet Suivi TP, prof.html) ----------
       La page d'un TP ouverte avec ?apercu-prof=1 se comporte comme pour le compte PROF-2NDE : choix mode
       professeure / mode élève, pas de code d'accès, pas de quiz surveillé ; RIEN n'est envoyé à la base
       (session fictive, appels avec jeton refusés). Gardé pour l'onglet (sessionStorage) pour suivre la case
       « Version hybride » ; exige un clic dans l'espace professeure depuis moins de 12 h (localStorage). */
    var APERCU = (function () {
        try {
            if (!/\/(seconde|premiere)\/(tp-|activite-|dl1-)[^\/]*\.html$/.test(location.pathname) || /[?&]vue-eleve=/.test(location.search)) return false;
            if (/[?&]apercu-prof=1/.test(location.search)) sessionStorage.setItem('tp-apercu-prof', '1');
            var t = +localStorage.getItem('tp-apercu-prof') || 0;
            return sessionStorage.getItem('tp-apercu-prof') === '1' && Date.now() - t < 12 * 3600e3;
        } catch (e) { return false; }
    })();
    function quitterApercu() {
        APERCU = false;
        try { sessionStorage.removeItem('tp-apercu-prof'); } catch (e) {}
        location.href = location.pathname;
    }

    /* ---------- Appels à la base ---------- */
    function rpc(fonction, args) {
        if (APERCU && args && 'p_jeton' in args) return Promise.reject(new Error('aperçu professeure : rien n’est enregistré en ligne'));
        var entetes = { 'Content-Type': 'application/json', apikey: CFG.cle };
        if (!/^sb_/.test(CFG.cle)) entetes.Authorization = 'Bearer ' + CFG.cle; // ancienne clé « anon »
        return fetch(CFG.url + '/rest/v1/rpc/' + fonction, {
            method: 'POST', headers: entetes, body: JSON.stringify(args || {})
        }).then(function (r) {
            return r.text().then(function (t) {
                var d = t ? JSON.parse(t) : null;
                if (!r.ok) throw new Error((d && d.message) || 'Erreur du serveur (' + r.status + ')');
                return d;
            });
        }, function () { throw new Error('Pas de connexion internet ?'); });
    }

    function session() {
        if (APERCU) return { code: 'PROF-2NDE', nom: 'Aperçu professeure', apercu: true, jeton: null };
        return lireLocal(CLE_SESSION);
    }
    // connexion / déconnexion : la cloche (site.js) s'installe ou se retire sans recharger la page
    function signalerSession() { try { window.dispatchEvent(new Event('interactif-session')); } catch (e) {} }

    function connecter(code, mdp) {
        return rpc('connexion', { p_code: code, p_mdp: mdp }).then(function (s) {
            ecrireLocal(CLE_SESSION, s);
            ecrireLocal('interactif-derniere-connexion', new Date().toISOString());
            signalerSession();
            return s;
        });
    }

    function deconnecter() {
        if (APERCU) { quitterApercu(); return; }
        var s = session();
        ecrireLocal(CLE_SESSION, null);
        signalerSession();
        if (s) {
            var fin = function () { return rpc('deconnexion', { p_jeton: s.jeton }); };
            rpc('quitter_presence', { p_jeton: s.jeton }).then(fin, fin).catch(function () {});
        }
    }

    /* ---------- Présence (onglet « En ligne » de l'espace professeure) ----------
       Tant qu'une page de l'espace élève est ouverte ET visible, elle signale l'élève connecté
       toutes les minutes (code + page). Rien quand l'onglet est caché, ni sur la page professeure.
       Sans le script maj-en-ligne.sql dans Supabase, l'appel échoue en silence. */
    var PRESENCE_MS = 60000, dernierePresence = 0;
    function pagePresence() {
        var chemin = location.pathname.replace(/^.*\/espace-eleve\//, '') + location.search;
        if (/(^|\/)(index\.html)?$/.test(location.pathname.replace(/^.*\/espace-eleve/, ''))) {
            var onglet = (location.hash || '').replace('#', '');
            var ONGLETS = { automatismes: 'Automatismes', tp: 'Python', evaluations: 'Évaluations', soutien: 'Soutien', echange: 'Messages', remediation: 'Remédiation', cours: 'Cours', exercices: 'Exercices' };
            return 'Espace élève · ' + (ONGLETS[onglet] || 'Automatismes');
        }
        var cat = (window.INTERACTIF_CATALOGUE || []).filter(function (x) { return x.url === chemin; })[0];
        return cat ? cat.court : (document.title || chemin);
    }
    function signalerPresence(force) {
        var s = session();
        if (!s || document.hidden || /\/prof\.html$/.test(location.pathname)) return;
        if (!force && Date.now() - dernierePresence < PRESENCE_MS - 2000) return;
        dernierePresence = Date.now();
        rpc('signaler_presence', { p_jeton: s.jeton, p_page: pagePresence() }).catch(function () {});
    }
    setInterval(signalerPresence, PRESENCE_MS);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) signalerPresence(); });
    window.addEventListener('interactif-session', function () { signalerPresence(true); });
    window.addEventListener('hashchange', function () { signalerPresence(true); });
    setTimeout(function () { signalerPresence(true); }, 1500);

    /* Fin de l'Execubot (seconde/execubot/, après le test « La boucle for ») : le jeu laisse sur l'appareil la clé
       « execubot-fini » ({ code, niveaux, temps en ms }) ; la première page du site ouverte ensuite avec ce compte l'enregistre
       sous « seconde/execubot-for », puis prévient la page (événement « execubot-enregistre », écouté par l'onglet Python). */
    var execubotEnCours = false;
    function envoyerExecubot() {
        var s = session(), f = lireLocal('execubot-fini');
        if (execubotEnCours || APERCU || !s || !s.jeton || !f || String(f.code || '').toUpperCase() !== String(s.code || '').toUpperCase()) return;
        execubotEnCours = true;
        // une ligne par niveau réussi (Suivi TP : colonnes Erreurs et Réponse = mauvais déplacements) ; ancien format : partie finie
        var niv = Array.isArray(f.niveaux) ? f.niveaux : null;
        var score = niv ? +f.faits || niv.length : 10, total = niv ? +f.total || 10 : 10;
        var details = niv ? niv.map(function (n, k) {
            return { t: 'Niveau ' + (k + 1) + ' (n° ' + n.n + ')', e: n.e || 0,
                r: (n.t != null ? n.t + ' s' : '') + (n.err && n.err.length ? '\n' + n.err.join('\n') : '') };
        }) : [{ t: 'Execubot · 10 niveaux', r: 'partie finie' }];
        if (f.jeu) details.push({ t: 'Temps de jeu', j: +f.jeu, r: Math.floor(f.jeu / 60) + ' min ' + (f.jeu % 60) + ' s' + (f.jeu >= 300 ? ' (5 min atteintes : TP débloqués)' : '') });
        var duree = f.jeu ? +f.jeu : niv ? niv.reduce(function (a, n) { return a + (+n.t || 0); }, 0) : Math.round((+f.temps || 0) / 1000);
        rpc('enregistrer', { p_jeton: s.jeton, p_exercice: 'seconde/execubot-for', p_score: score, p_total: total,
            p_details: details, p_duree: duree }).then(function () {
            ecrireLocal('execubot-fini', null); execubotEnCours = false;
            try { window.dispatchEvent(new CustomEvent('execubot-enregistre', { detail: { score: score, total: total, details: details } })); } catch (e) {}
        }, function () { execubotEnCours = false; });
    }
    setTimeout(envoyerExecubot, 500);
    window.addEventListener('interactif-session', envoyerExecubot);

    /* Résultats non envoyés (réseau coupé) : gardés et renvoyés plus tard */
    function envoyerAttente() {
        if (APERCU) return Promise.resolve();
        var s = session(), file = lireLocal(CLE_ATTENTE) || [];
        if (!s || !file.length) return Promise.resolve();
        var r = file[0];
        if (r.code !== s.code) { file.shift(); ecrireLocal(CLE_ATTENTE, file); return envoyerAttente(); }
        return rpc('enregistrer', {
            p_jeton: s.jeton, p_exercice: r.exercice, p_score: r.score, p_total: r.total,
            p_details: r.details, p_duree: r.duree
        }).then(function () {
            ecrireLocal(CLE_ATTENTE, (lireLocal(CLE_ATTENTE) || []).slice(1));
            return envoyerAttente();
        });
    }

    // enregistre un résultat et l'indique dans l'élément etat
    function sauver(r, etat) {
        if (!session()) { etat.textContent = 'Tu n\'es pas connecté(e) : ce résultat n\'est pas enregistré.'; return; }
        etat.textContent = 'Enregistrement…';
        enregistrer(r).then(function () { etat.textContent = '✓ Résultat enregistré.'; },
            function (x) { etat.textContent = 'Résultat gardé sur cet appareil, il sera envoyé plus tard (' + x.message + ').'; });
    }

    function enregistrer(r) {
        var s = session();
        if (!s) return Promise.reject(new Error('non connecté'));
        if (APERCU) return Promise.reject(new Error('aperçu professeure : rien n’est enregistré en ligne'));
        r.code = s.code;
        ecrireLocal(CLE_ATTENTE, (lireLocal(CLE_ATTENTE) || []).concat([r]));
        return envoyerAttente();
    }

    /* ---------- Petits outils ---------- */
    function el(tag, classe, texte) {
        var e = document.createElement(tag);
        if (classe) e.className = classe;
        if (texte != null) e.textContent = texte;
        return e;
    }

    function maths(cible, tex, bloc) {
        if (window.katex) katex.render(tex, cible, { throwOnError: false, displayMode: !!bloc });
        else cible.textContent = tex;
    }

    /* Texte « mixte » (HTML + maths entre $...$ ou $$...$$) -> HTML */
    function mixte(s) {
        return String(s).replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, function (tout, bloc, enLigne) {
            if (!window.katex) return tout;
            return katex.renderToString(bloc || enLigne, { throwOnError: false, displayMode: !!bloc });
        });
    }

    var alea = {
        entier: function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
        nonNul: function (a, b) { var n; do { n = alea.entier(a, b); } while (n === 0); return n; },
        choix: function (t) { return t[Math.floor(Math.random() * t.length)]; },
        signe: function () { return Math.random() < 0.5 ? -1 : 1; }
    };

    /* poly([3, -2, 1]) -> "3x^2-2x+1" (lisible par Expr et par KaTeX) */
    function poly(coefs, lettre) {
        lettre = lettre || 'x';
        var s = '', d = coefs.length - 1;
        coefs.forEach(function (c, i) {
            var deg = d - i;
            if (c === 0) return;
            var abs = Math.abs(c), signe = c < 0 ? '-' : (s ? '+' : '');
            var partie = deg === 0 ? '' : deg === 1 ? lettre : lettre + '^' + deg;
            var nombre = (abs === 1 && deg > 0) ? '' : String(abs);
            s += signe + nombre + partie;
        });
        return s || '0';
    }

    /* Nombre entre parenthèses s'il est négatif : 3 \times (-2) */
    function par(n) { return n < 0 ? '(' + n + ')' : String(n); }

    /* ---------- Bandeau de connexion ---------- */
    /* Menu « compte » : rond à icône personnage en haut à droite de la barre (mode classique et accessibilité).
       Il affiche le compte connecté, « Se déconnecter » ou « Se connecter » (qui mène au formulaire du bandeau).
       Il remplace la ligne « Connecté(e) : … » ; sans barre de navigation, la ligne reste comme avant. */
    var compteNav = null;
    function menuCompte(cible, auChangement) {
        var nav = document.querySelector('.navbar');
        if (!nav) return false;
        if (!compteNav) {
            var ancien = nav.querySelector('.compte-nav');   // rond posé par site.js (au cas où) : remplacé par celui-ci
            if (ancien) ancien.remove();
            var css = document.createElement('style');
            css.textContent =
                '.navbar.avec-compte > .nav-links { margin-left: auto; }' +
                '.compte-nav { position: relative; flex: none; order: 10; display: flex; align-items: center; }' +
                ':root.accessibilite .compte-nav { margin-left: auto; }' +
                '.compte-nav > button { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; padding: 0;' +
                ' border-radius: 10px; border: 0; background: none; color: var(--muted); cursor: pointer; }' +   /* au trait comme les autres icônes de la barre (06/12/2026) */
                '.compte-nav > button:hover, .compte-nav > button:focus-visible, .compte-nav > button[aria-expanded="true"] { color: var(--text); background: rgba(102,112,138,.13); outline: none; }' +
                '.compte-nav > button svg { width: 20px; height: 20px; overflow: visible; }' +
                ':root:not(.accessibilite) .navbar.avec-compte:not(.deux-lignes) > .compte-nav { margin-left: -16px; }' +   /* même écart que entre les autres icônes */
                '.compte-nav .bonnet { display: none; }' +
                '.avec-noel .compte-nav .bonnet { display: inline; }' +
            '.avec-noel .compte-nav .chapeau { display: none; }' +   /* bonnet de Noël pendant la période du mode Noël */
                '.compte-nav > button .point { position: absolute; right: 6px; bottom: 6px; width: 10px; height: 10px; border-radius: 50%; background: #2b8a3e; border: 2px solid var(--surface); }' +
                '.compte-menu { position: absolute; top: calc(100% + 8px); right: 0; z-index: 1100; min-width: 230px; max-width: calc(100vw - 24px);' +
                ' background: var(--surface); color: var(--text); border: 1px solid var(--line); border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,.18); padding: 6px 0; }' +
                '.compte-menu p { margin: 0; padding: 8px 16px; font-size: 0.85rem; color: var(--muted); }' +
                '.compte-menu p strong { display: block; color: var(--text); font-family: var(--f-mono); font-size: 1.05rem; }' +
                '.compte-menu button { display: block; width: 100%; text-align: left; font: inherit; font-size: 0.95rem; padding: 10px 16px;' +
                ' background: none; border: 0; border-top: 1px solid var(--line); border-radius: 0; color: var(--text); cursor: pointer; }' +
                '.compte-menu button:hover, .compte-menu button:focus-visible { background: var(--bg); outline: none; }' +
                'form.connexion.arrivee { outline: 3px solid var(--c-seconde); outline-offset: 3px; }' +
                /* barre trop longue pour une ligne : titre + compte en haut, tous les liens sur la 2e ligne (jamais le rond seul en dessous) */
                ':root:not(.accessibilite) .navbar.deux-lignes > .compte-nav { order: 1; margin-left: auto; }' +
                ':root:not(.accessibilite) .navbar.deux-lignes > .nav-links { order: 2; flex-basis: 100%; margin-left: -10px; }';
            document.head.appendChild(css);
            var boite = el('div', 'compte-nav'), bt = el('button'), menu = el('div', 'compte-menu');
            bt.type = 'button'; bt.setAttribute('aria-haspopup', 'true'); bt.setAttribute('aria-expanded', 'false');
            menu.hidden = true;
            boite.appendChild(bt); boite.appendChild(menu);
            nav.appendChild(boite); nav.classList.add('avec-compte');
            var ouvrir = function (oui) { menu.hidden = !oui; bt.setAttribute('aria-expanded', oui ? 'true' : 'false'); };
            bt.onclick = function (e) { e.stopPropagation(); ouvrir(menu.hidden); if (!menu.hidden) { var b = menu.querySelector('button'); if (b) b.focus(); } };
            menu.addEventListener('click', function (e) { e.stopPropagation(); });
            document.addEventListener('click', function () { if (!menu.hidden) ouvrir(false); });
            document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { ouvrir(false); bt.focus(); } });
            compteNav = { bt: bt, menu: menu, ouvrir: ouvrir };
            // deux lignes seulement si tout ne tient pas sur une : on remet la barre sur une ligne, on mesure, on décide
            var liens = nav.querySelector('.nav-links'), logo = nav.querySelector('.logo');
            var ajuster = function () {
                if (!liens || !logo) return;
                nav.classList.remove('deux-lignes');
                var haut = logo.offsetTop, h = logo.offsetHeight;
                var deborde = Math.abs(boite.offsetTop - haut) > h / 2 || Math.abs(liens.offsetTop - haut) > h / 2 || liens.offsetHeight > h * 1.5;
                if (deborde) nav.classList.add('deux-lignes');
            };
            ajuster();
            window.addEventListener('resize', ajuster);
            window.addEventListener('load', ajuster);
            if (window.ResizeObserver && liens) new ResizeObserver(ajuster).observe(liens);   // boutons ajoutés plus tard (cloche, Vue épurée…)
            if (window.MutationObserver) new MutationObserver(ajuster).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        }
        var s = session(), c = compteNav;
        c.ouvrir(false);
        c.bt.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6"/>' +
            '<g class="chapeau" stroke-width="1" stroke="#1d3f8f"><path d="M8.3 4.6V7C9.6 8.2 14.4 8.2 15.7 7V4.6Z" fill="#2f6fdf"/><path d="M12 .6 20 3.9 12 7.2 4 3.9Z" fill="#2f6fdf"/><path d="M12 3.9 18.6 4.6V8" fill="none" stroke="#f2b705" stroke-width="1.3"/><circle cx="18.6" cy="8.8" r="1.1" fill="#f2b705" stroke="#b98600" stroke-width=".6"/></g>' +
                '<g class="bonnet" stroke-width="1"><path d="M7.9 6.2C8 2.9 10 1.2 12.6 1.2 15.1 1.2 17.4 2.6 19.2 5.2L16.1 6.2Z" fill="#e5383b" stroke="#b3202a"/>' +
            '<rect x="7" y="5.4" width="10" height="2.5" rx="1.25" fill="#fff"/><circle cx="19.4" cy="5.9" r="1.5" fill="#fff"/></g></svg>' + (s ? '<span class="point" aria-hidden="true"></span>' : '');
        c.bt.title = s ? 'Compte : ' + s.code : 'Compte : non connecté(e)';
        c.bt.setAttribute('aria-label', c.bt.title);
        c.menu.innerHTML = '';
        var info = el('p', null, s ? 'Connecté(e) :' : 'Pas connecté(e)');
        if (s) info.appendChild(el('strong', null, s.code));
        c.menu.appendChild(info);
        var action = el('button', null, s ? 'Se déconnecter' : 'Se connecter');
        action.type = 'button';
        action.onclick = function () {
            c.ouvrir(false);
            if (session()) { deconnecter(); bandeau(cible, auChangement); if (auChangement) auChangement(null); c.bt.focus(); return; }
            var f = cible.querySelector('form.connexion');   // saut direct au formulaire, cadre d'arrivée, curseur dans « Identifiant »
            if (!f) return;
            f.scrollIntoView({ block: 'center' });
            f.classList.add('arrivee'); setTimeout(function () { f.classList.remove('arrivee'); }, 2500);
            if (f.code) f.code.focus({ preventScroll: true });
        };
        c.menu.appendChild(action);
        return true;
    }

    function bandeau(cible, auChangement) {
        cible.innerHTML = '';
        if (APERCU) {
            var pa = el('p', 'connecte');
            pa.appendChild(document.createTextNode('👩‍🏫 '));
            pa.appendChild(el('strong', null, 'Aperçu professeure'));
            pa.appendChild(document.createTextNode(' : rien n’est enregistré · '));
            var bq = el('button', 'lien', 'Quitter l’aperçu');
            bq.type = 'button'; bq.onclick = quitterApercu;
            pa.appendChild(bq); cible.appendChild(pa);
            return;
        }
        var s = session();
        var avecMenu = menuCompte(cible, auChangement);
        if (s && avecMenu) return;
        if (s) {
            var p = el('p', 'connecte');
            p.appendChild(document.createTextNode('Connecté(e) : '));
            p.appendChild(el('strong', null, s.code));
            p.appendChild(document.createTextNode(' · '));
            var b = el('button', 'lien', 'Ce n\'est pas moi / Se déconnecter');
            b.type = 'button';
            b.onclick = function () { deconnecter(); bandeau(cible, auChangement); if (auChangement) auChangement(null); };
            p.appendChild(b);
            cible.appendChild(p);
            return;
        }
        var f = el('form', 'connexion');
        f.innerHTML =
            '<p class="connexion-titre">Connecte-toi pour que tes résultats soient enregistrés</p>' +
            '<label>Identifiant <input name="code" autocomplete="username" placeholder="2B-EULER" required></label>' +
            '<label>Mot de passe <input name="mdp" type="password" autocomplete="current-password" required></label>' +
            '<button type="submit">Se connecter</button><p class="erreur" aria-live="polite"></p>';
        f.onsubmit = function (e) {
            e.preventDefault();
            var err = f.querySelector('.erreur');
            err.textContent = 'Connexion…';
            connecter(f.code.value, f.mdp.value).then(function (s) {
                bandeau(cible, auChangement);
                envoyerAttente().catch(function () {});
                if (auChangement) auChangement(s);
            }, function (x) { err.textContent = x.message; });
        };
        cible.appendChild(f);
    }

    /* Boutons English / Nederlands (def.traduction, seconde/traduction.js) : traduction de l'énoncé
       affichée sous la question ; rien n'est affiché si une phrase n'est pas couverte. */
    function traductions(q, li, tete) {
        var src = q.texte != null ? q.texte : q.consigne;
        var trads = Traduction.langues.map(function (l) {
            var t = Traduction.traduire(src, l[0]);
            if (t != null && q.texte == null && q.enonce) t += ' $' + q.enonce + '$';
            return t;
        });
        if (trads.some(function (t) { return t == null; })) return;
        var meta = li.querySelector('.q-meta');
        if (!meta) { meta = el('div', 'q-meta'); li.insertBefore(meta, tete); }
        var barre = el('span', 'q-langues'), boite = el('div', 'q-traduction'), boutons = [];
        boite.hidden = true;
        Traduction.langues.forEach(function (l, k) {
            var b = el('button', 'q-langue');
            b.type = 'button'; b.lang = l[0]; b.title = l[1]; b.setAttribute('aria-label', l[1]);
            b.innerHTML = l[2] || l[1];
            b.setAttribute('aria-pressed', 'false');
            b.addEventListener('click', function () {
                var ouvert = b.getAttribute('aria-pressed') === 'true';
                boutons.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
                li.langue = ouvert ? null : l[0];       // langue choisie : le rappel suit
                if (li.majRappel) li.majRappel();
                if (ouvert) { boite.hidden = true; return; }
                b.setAttribute('aria-pressed', 'true');
                boite.lang = l[0];
                boite.innerHTML = mixte(trads[k]);
                boite.hidden = false;
            });
            boutons.push(b); barre.appendChild(b);
        });
        meta.appendChild(barre);
        tete.parentNode.insertBefore(boite, tete.nextSibling);
    }

    /* ---------- Clavier maths d'une question ----------
       Petit bouton (icône de clavier) à côté de la réponse : il ouvre un pavé avec chiffres, carré, cube,
       puissance, fraction, parenthèses, lettres de l'expression, flèches et effacement. Pratique sur téléphone,
       où ² ^ / ( ) sont difficiles à trouver. Sur écran tactile, le clavier du téléphone est masqué
       (inputmode="none") tant que le pavé est ouvert. Un seul pavé ouvert à la fois. */
    var TACTILE = !!(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches);
    var paveOuvert = null;
    var ICONE_CLAVIER = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">' +
        '<rect x="1.8" y="5" width="20.4" height="14" rx="2.6"/>' +
        '<path d="M5.5 9h1M9.2 9h1M12.9 9h1M16.6 9h1.9M5.5 12h1M9.2 12h1M12.9 12h1M16.6 12h1.9M7.5 15.3h9"/></svg>';

    function clavierMaths(champs, lettres, avecEgal) {
        var cible = champs[0];
        champs.forEach(function (c) { c.addEventListener('focus', function () { cible = c; }); });

        var bouton = el('button', 'q-clavier'); bouton.type = 'button';
        bouton.innerHTML = ICONE_CLAVIER + '<span>Clavier maths</span>';
        bouton.title = 'Ouvrir le clavier maths : carré, puissance, fraction, parenthèses…';
        bouton.setAttribute('aria-label', 'Clavier maths');
        bouton.setAttribute('aria-expanded', 'false');

        var pave = el('div', 'q-pave'); pave.hidden = true;
        pave.setAttribute('role', 'group'); pave.setAttribute('aria-label', 'Clavier maths');
        // t : texte inséré ; tex : étiquette en maths ; a : action (efface, gauche, droite)
        var lettresT = lettres.split('').slice(0, 3).map(function (l) { return { t: l, cl: 'lettre' }; });
        var touches = [
            { t: '7' }, { t: '8' }, { t: '9' }, { t: '+', cl: 'op' }, { t: '(', cl: 'op' }, { t: ')', cl: 'op' }, { a: 'efface', l: '⌫', cl: 'act', titre: 'Effacer' },
            { t: '4' }, { t: '5' }, { t: '6' }, { t: '-', l: '−', cl: 'op' }, { t: '²', tex: '\\square^2', cl: 'op', titre: 'Au carré' }, { t: '³', tex: '\\square^3', cl: 'op', titre: 'Au cube' }, { a: 'gauche', l: '◀', cl: 'act', titre: 'Curseur à gauche' },
            { t: '1' }, { t: '2' }, { t: '3' }, { t: '*', l: '×', cl: 'op', titre: 'Fois' }, { t: '/', tex: '\\frac{a}{b}', cl: 'op', titre: 'Fraction (barre de fraction)' }, { t: '^', tex: '\\square^n', cl: 'op', titre: 'Puissance' }, { a: 'droite', l: '▶', cl: 'act', titre: 'Curseur à droite' },
            { t: '0' }, { t: ',', titre: 'Virgule' }
        ].concat(lettresT, avecEgal ? [{ t: '=', cl: 'op', titre: 'Égal (calcul intermédiaire)' }] : []);

        touches.forEach(function (k) {
            var b = el('button', k.cl || null); b.type = 'button';
            if (k.tex) maths(b, k.tex); else b.textContent = k.l || k.t;
            b.setAttribute('aria-label', k.titre || k.l || k.t);
            if (k.titre) b.title = k.titre;
            b.addEventListener('click', function () { appuyer(k); });
            pave.appendChild(b);
        });
        // la touche cliquée ne prend pas le focus : le curseur reste dans la case réponse
        pave.addEventListener('mousedown', function (ev) { ev.preventDefault(); });

        function appuyer(k) {
            var c = cible;
            if (!c || c.disabled) return;
            var v = c.value, a = c.selectionStart, b = c.selectionEnd;
            if (a == null || document.activeElement !== c && a === 0 && b === 0) a = b = v.length;
            if (k.a === 'gauche') a = b = Math.max(0, a === b ? a - 1 : a);
            else if (k.a === 'droite') a = b = Math.min(v.length, a === b ? b + 1 : b);
            else {
                if (k.a === 'efface') { if (a === b && a > 0) a--; c.value = v.slice(0, a) + v.slice(b); b = a; }
                else { c.value = v.slice(0, a) + k.t + v.slice(b); a = b = a + k.t.length; }
                c.dispatchEvent(new Event('input', { bubbles: true }));     // aperçu en direct
            }
            c.focus();
            try { c.setSelectionRange(a, b); } catch (e) {}
        }

        function basculer(ouvrir) {
            if (ouvrir && paveOuvert && paveOuvert !== api) paveOuvert.basculer(false);
            pave.hidden = !ouvrir;
            bouton.setAttribute('aria-expanded', String(ouvrir));
            paveOuvert = ouvrir ? api : (paveOuvert === api ? null : paveOuvert);
            if (TACTILE) champs.forEach(function (c) { c.inputMode = ouvrir ? 'none' : ''; });
            if (ouvrir && cible && !cible.disabled) {
                if (TACTILE) cible.blur();         // referme le clavier du téléphone s'il était ouvert
                cible.focus();
                try { cible.setSelectionRange(cible.value.length, cible.value.length); } catch (e) {}
            }
        }
        bouton.addEventListener('click', function () { basculer(pave.hidden); });

        var api = {
            bouton: bouton, pave: pave, basculer: basculer,
            retirer: function () { basculer(false); bouton.remove(); pave.remove(); }
        };
        return api;
    }

    /* ---------- Déroulé d'un exercice ----------
       def = { id, titre, nb, generer: function (i) -> question,
               parNiveau (séries verte/bleue/rouge), parQuestion (avec parNiveau : chaque question se valide seule) }
       question = { consigne, enonce (TeX), prefixe (TeX), attendu (texte), forme: 'developpee' | 'factorisee' (+ facteur) | null,
                    irreductible (type 'nombre' : fraction irréductible exigée),
                    correction: [lignes TeX alignées sur =] } */
    function exercice(def) {
        var zone = document.getElementById('exercice');
        var zoneBandeau = document.getElementById('bandeau');
        bandeau(zoneBandeau);
        envoyerAttente().catch(function () {});

        function lancer() {
            zone.innerHTML = '';
            var debut = Date.now(), repondues = 0, score = 0, details = [], reprises = [], enregistre = false, conv = null;
            var liste = el('ol', 'questions');
            zone.appendChild(liste);

            var bilan = el('div', 'bilan');
            zone.appendChild(bilan);

            if (def.parNiveau) paliers();
            else if (def.chrono) { chrono(); return; }
            else for (var i = 0; i < def.nb; i++) liste.appendChild(question(def.generer(i), i));

            var premier = liste.querySelector('input');
            if (premier) premier.focus();

            function question(q, i, essai, unParUn) {
                var seul = !def.parNiveau || def.parQuestion || unParUn;   // un bouton « Valider » par question
                var li = el('li', 'q');
                if (q.objectif || q.niveau) {
                    var meta = el('div', 'q-meta');
                    if (q.niveau) {
                        var et = el('span', 'q-niveau n' + q.niveau);
                        et.textContent = '★★★'.slice(0, q.niveau) + '☆☆☆'.slice(0, 3 - q.niveau);
                        et.title = 'Niveau ' + q.niveau;
                        meta.appendChild(et);
                    }
                    if (q.objectif) meta.appendChild(el('span', null, q.objectif));
                    li.appendChild(meta);
                }
                var tete = el('div', 'q-enonce');
                tete.appendChild(el('span', 'q-num', String(i + 1)));
                if (q.texte != null) { var t = el('div', 'q-texte'); t.innerHTML = mixte(q.texte); tete.appendChild(t); }
                else {
                    if (q.consigne) tete.appendChild(el('span', 'q-consigne', q.consigne + ' '));
                    var e = el('span'); maths(e, q.enonce); tete.appendChild(e);
                }
                li.appendChild(tete);
                if (def.traduction && window.Traduction) traductions(q, li, tete);
                // figure (SVG) : affichée sous l'énoncé, non enregistrée (seule q.figureNote l'est)
                if (q.figure) { var fig = el('div', 'q-figure'); fig.innerHTML = q.figure; li.appendChild(fig); }

                var saisie = el('div', 'q-saisie');
                var apercu = el('div', 'q-apercu');
                var retour = el('div', 'q-retour');
                var bouton = el('button', null, 'Valider'); bouton.type = 'button';
                var type = q.type || 'expr', lire, champs = [];

                function champ(classe) {
                    var c = el('input', classe);
                    c.autocomplete = 'off'; c.spellcheck = false; c.setAttribute('autocapitalize', 'off');
                    c.setAttribute('aria-label', 'Réponse ' + (i + 1));
                    c.addEventListener('keydown', function (ev) {
                        if (ev.key !== 'Enter') return;
                        if (def.chrono) { if (li.entree) li.entree(); }
                        else if (seul) valider();
                    });
                    c.addEventListener('input', function () { retour.textContent = ''; retour.className = 'q-retour'; });
                    champs.push(c);
                    return c;
                }
                function prefixe() {
                    if (q.prefixe) { var pf = el('span', 'q-prefixe'); maths(pf, q.prefixe); saisie.appendChild(pf); }
                }
                function nombre(texte) { var v = Expr.valeur(Expr.lire(texte, ''), {}); if (!isFinite(v)) throw new Error('?'); return v; }
                function proche(u, v) { return Math.abs(u - v) < 1e-9 * Math.max(1, Math.abs(v)); }

                if (type === 'expr' || type === 'nombre') {
                    prefixe();
                    var c = champ(); saisie.appendChild(c);
                    var lettres = type === 'expr' ? (q.variables || 'x') : '';
                    var attendu = type === 'expr' ? Expr.lire(q.attendu, lettres) : null;
                    // type 'nombre' : calcul intermédiaire permis (0,4+0,23=0,63), la réponse est le dernier membre
                    function membres() {
                        return type === 'nombre' ? c.value.split('=') : [c.value];
                    }
                    c.addEventListener('input', function () {
                        if (!c.value.trim()) { apercu.textContent = ''; return; }
                        var ms = membres();
                        if (ms.length > 1 && !ms[ms.length - 1].trim()) ms.pop(); // « = » qu'on vient de taper
                        try { maths(apercu, (q.prefixe ? q.prefixe + ' ' : '') + ms.map(function (m) { return Expr.tex(Expr.lire(m, lettres)); }).join('=')); apercu.classList.remove('illisible'); }
                        catch (x) { apercu.textContent = x.message; apercu.classList.add('illisible'); }
                    });
                    lire = function () {
                        if (type === 'nombre') {
                            var ms = membres();
                            if (ms.some(function (m) { return !m.trim(); })) return { attention: 'Termine ton calcul : il manque un nombre autour d\'un signe « = ».' };
                            var arbres = ms.map(function (m) { return Expr.lire(m, ''); }), fin = arbres[arbres.length - 1];
                            if (q.decimal) {
                                if (/[\/]/.test(ms[ms.length - 1])) return { attention: 'Donne l\'écriture décimale (sans fraction).' };
                                if (ms.length > 1 && fin.t !== 'num' && !(fin.t === 'neg' && fin.a.t === 'num'))
                                    return { attention: 'Termine le calcul : écris un seul nombre après le dernier « = ».' };
                            }
                            var okN = arbres.every(function (a) { return proche(Expr.valeur(a, {}), q.attendu); });
                            if (okN && q.irreductible) {     // fraction attendue sous forme irréductible
                                var der = ms[ms.length - 1].replace(/\s/g, ''), mf = /^[-+]?\(?(-?\d+)\)?\/\(?(-?\d+)\)?$/.exec(der);
                                var pg = function (x, y) { x = Math.abs(x); y = Math.abs(y); while (y) { var t = y; y = x % y; x = t; } return x; };
                                if (mf && pg(+mf[1], +mf[2]) > 1) return { attention: 'C\'est égal, mais simplifie ta fraction (fraction irréductible).' };
                                if (mf && Math.abs(+mf[2]) === 1) return { attention: 'C\'est égal, mais écris simplement le nombre entier.' };
                                if (!mf && Math.abs(q.attendu % 1) > 1e-9) return { attention: 'Écris le résultat sous la forme d\'une fraction irréductible, par exemple 7/12.' };
                            }
                            return { ok: okN, r: c.value };
                        }
                        var arbre = Expr.lire(c.value, lettres);
                        var juste = Expr.egales(arbre, attendu, lettres);
                        if (juste && q.forme === 'developpee' && !Expr.developpeeReduite(arbre))
                            return { attention: 'C\'est égal, mais ce n\'est pas encore développé et réduit : continue !' };
                        if (juste && q.forme === 'factorisee') {
                            // un produit, dont une parenthèse est le facteur attendu (q.facteur), au signe près
                            var n = arbre, fs = [];
                            while (n.t === 'neg') n = n.a;
                            // (x-5)^2 compte comme le produit (x-5)(x-5)
                            (function facteurs(m) { if (m.t === '*') { facteurs(m.a); facteurs(m.b); } else if (m.t === '^' && m.a.t === 'par') fs.push(m.a); else fs.push(m); })(n);
                            var pars = fs.filter(function (f) { return f.t === 'par'; });
                            if ((n.t !== '*' && !(n.t === '^' && n.a.t === 'par')) || !pars.length)
                                return { attention: 'C\'est égal, mais ce n\'est pas un produit : factorise !' };
                            if (q.facteur) {
                                var fa = Expr.lire(q.facteur, lettres), oppose = { t: 'neg', a: fa };
                                if (!pars.some(function (f) { return Expr.egales(f.a, fa, lettres) || Expr.egales(f.a, oppose, lettres); }))
                                    return { attention: 'C\'est égal, mais on peut encore factoriser : cherche le plus grand facteur commun.' };
                                if (lettres === 'x' && !pars.every(function (f) { return Expr.developpeeReduite(f.a); }))
                                    return { attention: 'C\'est presque ça : réduis ce qu\'il y a dans la parenthèse.' };
                            }
                        }
                        return { ok: juste, r: c.value };
                    };
                } else if (type === 'champs') {
                    // gabarit : texte mixte où chaque [] devient une case ; attendus : nombres
                    var morceaux = q.gabarit.split('[]');
                    morceaux.forEach(function (m, k) {
                        if (m) { var sp = el('span', 'q-gabarit'); sp.innerHTML = mixte(m); saisie.appendChild(sp); }
                        if (k < morceaux.length - 1) saisie.appendChild(champ('court'));
                    });
                    lire = function () {
                        var vals = champs.map(function (c) { return nombre(c.value); });
                        // bonnes valeurs mais pas dans l'ordre demandé (« du plus petit au plus grand ») : on le signale sans compter faux
                        var att = q.attendus, croissant = att.length > 1 && att.every(function (v, k) { return !k || att[k - 1] < v; });
                        if (croissant && /plus petit au plus grand|ordre croissant/.test(q.texte || '') &&
                            !vals.every(function (v, k) { return proche(v, att[k]); })) {
                            var restants = att.slice();
                            var memes = vals.every(function (v) {
                                var i = restants.findIndex(function (a) { return proche(v, a); });
                                if (i < 0) return false; restants.splice(i, 1); return true;
                            });
                            if (memes) return { attention: 'Tes valeurs sont justes, mais la consigne demande de ranger les solutions dans l\'ordre croissant (du plus petit au plus grand).' };
                        }
                        return { ok: vals.every(function (v, k) { return proche(v, q.attendus[k]); }), r: champs.map(function (c) { return c.value; }).join(' ; ') };
                    };
                } else if (type === 'ordre') {
                    var cc = champ('lettres'); cc.placeholder = 'lettres';
                    saisie.appendChild(cc);
                    lire = function () {
                        var r = cc.value.toUpperCase().replace(/[^A-Z]/g, '');
                        if (r.length !== q.attendu.length) return { attention: q.aideLettres || 'Écris les ' + q.attendu.length + ' lettres, du plus petit au plus grand.' };
                        return { ok: r === q.attendu, r: r };
                    };
                } else if (type === 'qcm') {
                    var choix = -1, groupe = el('div', 'q-qcm' + (q.qcmLignes ? ' q-qcm-lignes' : ''));  // q.qcmLignes : une option par ligne
                    q.options.forEach(function (o, k) {
                        var b = el('button', 'q-option'); b.type = 'button';
                        b.innerHTML = '<span class="q-lettre">' + 'ABCDEF'[k] + '</span> ' + mixte(o);
                        b.onclick = function () {
                            if (b.disabled) return;
                            choix = k;
                            groupe.querySelectorAll('.q-option').forEach(function (x) { x.classList.remove('choisie'); });
                            b.classList.add('choisie');
                            retour.textContent = '';
                        };
                        groupe.appendChild(b);
                    });
                    saisie.appendChild(groupe);
                    lire = function () {
                        if (choix < 0) return { attention: 'Choisis une réponse.' };
                        return { ok: choix === q.bonne, r: 'ABCDEF'[choix] };
                    };
                }
                // parQuestion (avec parNiveau) : un bouton « Valider » par question, en plus du bouton de la série
                var clavier = (type === 'expr' || type === 'nombre' || type === 'champs')
                    ? clavierMaths(champs, type === 'expr' ? (q.variables || 'x') : '', type === 'nombre') : null;
                if (clavier) saisie.appendChild(clavier.bouton);
                if (seul && !def.chrono) saisie.appendChild(bouton);
                li.appendChild(saisie);
                li.appendChild(apercu); li.appendChild(retour);
                if (clavier) li.appendChild(clavier.pave);

                // questions vertes : rappel de méthode à la demande (noté dans le détail pour la professeure)
                var aide = false, btnRappel = null;
                if (q.rappel && !def.chrono) {
                    // rappel dans la langue choisie avec les drapeaux (li.langue), s'il est traduit ; sinon en français
                    var boiteRappel = null;
                    var rappelTraduit = function () {
                        var lg = li.langue, t = lg && window.Traduction && Traduction.rappel ? Traduction.rappel(q.rappelNom, lg, q.rappel) : null;
                        return t ? { lg: lg, texte: t, mots: Traduction.textes[lg] } : null;
                    };
                    var libelleRappel = function () {
                        var tr = rappelTraduit();
                        btnRappel.textContent = tr ? tr.mots.bouton : (q.rappelTitre === 'Méthode' ? 'Je ne sais pas, j\'ai besoin de la méthode' : 'Je ne sais pas, j\'ai besoin d\'un rappel');
                        if (tr) btnRappel.lang = tr.lg; else btnRappel.removeAttribute('lang');
                    };
                    var remplirRappel = function () {
                        var tr = rappelTraduit();
                        boiteRappel.lang = tr ? tr.lg : 'fr';
                        boiteRappel.innerHTML = tr
                            ? '<strong>' + tr.mots.titre + '</strong><br>' + mixte(tr.texte) + '<br><em>' + tr.mots.fin + '</em>'
                            : '<strong>' + (q.rappelTitre || 'Rappel') + '</strong><br>' + mixte(q.rappel) + '<br><em>À toi maintenant : réponds à la question.</em>';
                    };
                    li.majRappel = function () { if (boiteRappel) remplirRappel(); else if (btnRappel) libelleRappel(); };
                    btnRappel = el('button', 'secondaire rappel-btn'); btnRappel.type = 'button';
                    libelleRappel();
                    btnRappel.onclick = function () {
                        aide = true;
                        boiteRappel = el('div', 'q-rappel');
                        remplirRappel();
                        btnRappel.replaceWith(boiteRappel);
                        btnRappel = null;
                        var c0 = li.querySelector('input:not([disabled])');
                        if (c0) c0.focus();
                    };
                    li.appendChild(btnRappel);
                }
                // coup de pouce à la demande (toutes couleurs) (q.coupDePouce : la première étape, sans la réponse),
                // noté dans le détail pour la professeure comme les rappels
                var pouce = false;
                if (q.coupDePouce && !def.chrono) {
                    var btnPouce = el('button', 'secondaire rappel-btn pouce-btn'); btnPouce.type = 'button';
                    btnPouce.textContent = '👍 Je bloque : un coup de pouce ?';
                    btnPouce.onclick = function () {
                        pouce = true;
                        var boitePouce = el('div', 'q-rappel q-pouce');
                        boitePouce.innerHTML = '<strong>Coup de pouce</strong><br>' + mixte(q.coupDePouce) + '<br><em>À toi de continuer.</em>';
                        btnPouce.replaceWith(boitePouce);
                        var c0 = li.querySelector('input:not([disabled])');
                        if (c0) c0.focus();
                    };
                    li.appendChild(btnPouce);
                }
                // questions de Pythagore (q.carres) : tableau des carrés de 1 à 25 à déplier (outil, ne compte pas comme un rappel)
                var btnCarres = null;
                if (q.carres) {
                    btnCarres = el('button', 'secondaire rappel-btn carres-btn'); btnCarres.type = 'button';
                    btnCarres.textContent = '🔢 Tableau des carrés';
                    var boiteCarres = null;
                    btnCarres.onclick = function () {
                        if (!boiteCarres) {
                            var t = '<table class="q-carres"><tr><th>n</th>', u = '<tr><th>n²</th>', k;
                            for (k = 1; k <= 25; k++) { t += '<td>' + k + '</td>'; u += '<td>' + k * k + '</td>'; }
                            boiteCarres = el('div', 'q-carres-boite');
                            boiteCarres.innerHTML = t + '</tr>' + u + '</tr></table>';
                            btnCarres.after(boiteCarres);
                        } else boiteCarres.hidden = !boiteCarres.hidden;
                        btnCarres.textContent = boiteCarres.hidden ? '🔢 Tableau des carrés' : '🔢 Masquer le tableau des carrés';
                    };
                    li.appendChild(btnCarres);
                }
                bouton.onclick = valider;

                // Lit la réponse ; renvoie null (avec un message) si elle est vide ou mal écrite
                function controler() {
                    var res;
                    if (champs.length && champs.some(function (c) { return !c.value.trim(); })) {
                        retour.textContent = 'Réponse manquante.'; retour.className = 'q-retour attention'; return null;
                    }
                    try { res = lire(); }
                    catch (x) { retour.textContent = 'Corrige ta saisie avant de valider.'; retour.className = 'q-retour attention'; return null; }
                    if (res.attention) { retour.textContent = res.attention; retour.className = 'q-retour attention'; return null; }
                    return res;
                }
                function valider() {
                    if (bouton.disabled) return;
                    var res = controler();
                    if (res) appliquer(res);
                }
                li.controler = controler;
                li.appliquer = function (res) { appliquer(res); };

                function appliquer(res) {
                    var juste = res.ok;
                    bouton.disabled = true; bouton.remove();
                    if (btnRappel) { btnRappel.remove(); btnRappel = null; }
                    if (btnCarres) { if (btnCarres.nextSibling && btnCarres.nextSibling.className === 'q-carres-boite') btnCarres.nextSibling.remove(); btnCarres.remove(); btnCarres = null; }
                    if (clavier) { clavier.retirer(); clavier = null; }
                    champs.forEach(function (c) { c.disabled = true; });
                    li.querySelectorAll('.q-option').forEach(function (b, k) {
                        b.disabled = true;
                        if (k === q.bonne) b.classList.add('bonne');
                    });
                    li.classList.add(juste ? 'juste' : 'faux');
                    retour.className = 'q-retour';
                    retour.textContent = juste ? '✓ Bravo !' : futur() ? '✗ Nom de Zeus ! Correction :' : halloween() ? '✗ Bouh ! Correction :' : '✗ Ce n\'est pas ça. Correction :';
                    if (q.correction || q.explication) {
                        var c = el('div', 'q-correction');
                        if (q.correction) maths(c, '\\begin{aligned}' + q.correction.join('\\\\') + '\\end{aligned}', true);
                        else c.innerHTML = mixte(q.explication);
                        li.appendChild(c);
                    }
                    var d = q.texte != null ? { t: q.texte + (q.figureNote ? ' <i>(figure : ' + q.figureNote + ')</i>' : ''), r: res.r, ok: juste } : { q: q.enonce, r: res.r, ok: juste };
                    if (type === 'qcm') d.b = 'ABCDEF'[q.bonne];
                    if (q.niveau) d.n = q.niveau;
                    if (aide) d.aide = 1;
                    if (pouce) d.pouce = 1;
                    li.d = d;
                    li.fait = true;
                    if (li.apresValidation) li.apresValidation();
                    if (def.parQuestion || unParUn) {   // on passe à la question suivante de la série
                        var prochaine = li.nextElementSibling && li.nextElementSibling.querySelector('input:not([disabled]), .q-option:not([disabled])');
                        if (prochaine) prochaine.focus();
                    }
                    if (essai > 1) {             // série refaite : gardée dans le détail, hors score
                        d.e = essai;
                        if (!enregistre && !def.parNiveau) reprises.push(d);
                        return;
                    }
                    repondues++; if (juste) score++;
                    details[i] = d;
                    var suivant = !def.parNiveau && li.nextElementSibling && li.nextElementSibling.querySelector('input, .q-option');
                    if (suivant) suivant.focus();
                    if (repondues === def.nb && !def.parNiveau) terminer(score);
                }
                return li;
            }

            /* Mode « par niveau » : série verte (un bouton « Valider mes réponses » pour toute la série) ;
               une fois la verte faite, bleue et rouge débloquées ensemble, questions validées et refaites une par une
               (UN_PAR_UN ; sinon, après validation : refaire la série avec d'autres nombres, ou passer à la suivante).
               Chaque série validée est enregistrée tout de suite (une ligne par couleur), pour qu'un élève
               puisse s'arrêter après la verte. Les reprises sont enregistrées aussi : pour chaque couleur,
               c'est le meilleur essai qui compte (bilanCouleurs). */
            function paliers() {
                var NOMS = { 1: 'Série verte', 2: 'Série bleue', 3: 'Série rouge' };
                var indices = {}, ordre = [];
                for (var i = 0; i < def.nb; i++) {
                    var n = def.niveau ? def.niveau(i) : def.generer(i).niveau || 1;
                    if (!indices[n]) { indices[n] = []; ordre.push(n); }
                    indices[n].push(i);
                }
                var meilleurs = {};             // meilleur essai de chaque couleur
                // seule la verte est obligatoire (règle des strikes) : bandeau en haut de la page, « facultative » sur les autres
                var FAC = function (n) { return n > 1 && indices[1] ? ' (facultative)' : ''; };
                if (indices[1] && ordre.length > 1) {
                    var oblig = el('p', 'obligatoire');
                    oblig.innerHTML = '✅ <strong>Seule la <span class="q-niveau n1">série verte</span> est obligatoire.</strong> ' +
                        'Les séries <span class="q-niveau n2">bleue</span> et <span class="q-niveau n3">rouge</span> sont <strong>facultatives</strong> : elles sont là pour aller plus loin.';
                    var aideHaut = zone.parentNode.querySelector(':scope > .aide');
                    zone.parentNode.insertBefore(oblig, aideHaut || zone);
                }
                liste.remove();
                conv = convecteur(def.nb);
                zone.insertBefore(conv.bloc, bilan);
                // Une fois la verte faite, la bleue ET la rouge sont débloquées ensemble ; leurs questions
                // se valident une par une et chacune peut être refaite seule avec d'autres nombres.
                var UN_PAR_UN = !!indices[1] && ordre.length > 1 && !def.chrono;
                var debloque = false;
                ouvrir(0, 1);

                function debloquer() {
                    if (debloque) return;
                    debloque = true;
                    var acces = el('div', 'palier-actions palier-acces');
                    ordre.slice(1).forEach(function (m) {
                        var b = el('button', 'suite n' + m, (NOMS[m] || 'Niveau ' + m) + FAC(m) + ' →'); b.type = 'button';
                        b.onclick = function () {
                            b.remove();
                            if (!acces.querySelector('button')) acces.remove();
                            ouvrir(ordre.indexOf(m), 1);
                        };
                        acces.appendChild(b);
                    });
                    zone.insertBefore(acces, bilan);
                }

                function ouvrir(k, essai) {
                    var n = ordre[k], unParUn = UN_PAR_UN && n !== 1;
                    var bloc = el('section', 'palier p' + n);
                    var titre = el('h2', 'palier-titre');
                    titre.appendChild(el('span', 'q-niveau n' + n, '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n)));
                    titre.appendChild(document.createTextNode(' ' + (NOMS[n] || 'Niveau ' + n) + FAC(n) + (essai > 1 ? ' · essai ' + essai : '')));
                    bloc.appendChild(titre);
                    if (unParUn) bloc.appendChild(el('p', 'palier-consigne',
                        'Valide chaque question quand tu es prêt(e). Une fois corrigée, tu peux la refaire avec d\'autres nombres (bouton ↻), autant de fois que tu veux.'));
                    var ol = el('ol', 'questions');
                    var lis = indices[n].map(function (i) { var li = question(def.generer(i), i, essai, unParUn); ol.appendChild(li); return li; });
                    var essais = lis.map(function () { return essai; });
                    bloc.appendChild(ol);
                    var b = unParUn ? null : el('button', 'valider-palier', def.parQuestion ? 'Valider toutes mes réponses' : 'Valider mes réponses');
                    if (b) b.type = 'button';
                    var msg = el('p', 'palier-msg'), t0 = Date.now(), fini = false, etat = null;
                    var actions = el('div', 'palier-actions');
                    // parQuestion / un par un : la série se termine (score, enregistrement) quand sa dernière question est validée
                    if (def.parQuestion || unParUn) lis.forEach(brancher);
                    function brancher(li) {
                        li.apresValidation = function () {
                            if (unParUn) boutonRefaire(li);
                            if (lis.every(function (x) { return x.fait; })) finir();
                        };
                    }
                    // un par un : la question est remplacée sur place par une autre du même type (même numéro)
                    function boutonRefaire(li) {
                        var r = el('button', 'secondaire q-refaire', '↻ Refaire cette question avec d\'autres nombres'); r.type = 'button';
                        r.onclick = function () {
                            var j = lis.indexOf(li), i = indices[n][j];
                            essais[j]++;
                            var nv = question(def.generer(i), i, essais[j], true);
                            brancher(nv);
                            ol.replaceChild(nv, li); lis[j] = nv;
                            var c = nv.querySelector('input, .q-option'); if (c) c.focus();
                        };
                        li.appendChild(r);
                    }
                    if (b) b.onclick = function () {
                        var restantes = lis.filter(function (li) { return !li.fait; });
                        var reponses = restantes.map(function (li) { return li.controler(); });
                        if (reponses.some(function (r) { return !r; })) {
                            msg.textContent = 'Réponds à toutes les questions de la série (voir les messages en orange).';
                            return;
                        }
                        restantes.forEach(function (li, j) { li.appliquer(reponses[j]); });
                        if (!fini) finir();
                    };
                    // appelée à la fin de la série, puis (un par un) après chaque question refaite :
                    // enregistrée la première fois, ensuite seulement si le score de la couleur s'améliore
                    function finir() {
                        var premiere = !fini;
                        fini = true;
                        if (b) b.remove();
                        var bons = lis.filter(function (li) { return li.classList.contains('juste'); }).length;
                        msg.textContent = (NOMS[n] || 'Niveau ' + n) + ' : ' + bons + ' / ' + lis.length +
                            (bons === lis.length ? (futur() ? ' — 88 miles à l\'heure !' : halloween() ? ' — ensorcelant !' : ' — bravo !') : '');
                        var mieux = !(n in meilleurs) || bons > meilleurs[n];
                        meilleurs[n] = Math.max(meilleurs[n] || 0, bons);
                        var total = Object.keys(meilleurs).reduce(function (s, c) { return s + meilleurs[c]; }, 0);
                        conv.allumer(n, bons === lis.length, total);
                        var aides = lis.filter(function (li) { return li.d && li.d.aide; }).length;
                        var pouces = lis.filter(function (li) { return li.d && li.d.pouce; }).length;
                        var demandes = [];
                        if (aides) demandes.push(aides > 1 ? aides + ' rappels' : 'un rappel');
                        if (pouces) demandes.push(pouces > 1 ? pouces + ' coups de pouce' : 'un coup de pouce');
                        if (demandes.length) msg.appendChild(el('span', 'palier-aide', ' Tu as demandé ' + demandes.join(' et ') +
                            ' : refais la ' + (NOMS[n] || 'série').toLowerCase() + ' sans aide pour vérifier que tu sais faire seul(e).'));
                        if (!etat) { etat = el('p', 'palier-etat'); bloc.appendChild(etat); }
                        if (premiere || mieux)
                            sauver({ exercice: def.id, score: bons, total: lis.length, details: lis.map(function (li) { return li.d; }),
                                     duree: Math.round((Date.now() - t0) / 1000) }, etat);
                        else etat.textContent = 'Ton meilleur score sur cette série (' + meilleurs[n] + ' / ' + lis.length + ') reste enregistré.';
                        if (premiere) {
                            if (!unParUn) {
                                var refaire = el('button', 'secondaire', '↻ Refaire cette série avec d\'autres nombres'); refaire.type = 'button';
                                refaire.onclick = function () { actions.remove(); ouvrir(k, essai + 1); };
                                actions.appendChild(refaire);
                            }
                            if (UN_PAR_UN && n === 1) {
                                msg.appendChild(el('span', 'palier-fait',
                                    ' Ta série obligatoire est faite et enregistrée : tu peux t\'arrêter là, ou aller plus loin avec les questions bleues et rouges, facultatives. ' +
                                    'Elles se valident une par une, et chacune peut être refaite avec d\'autres nombres.'));
                                debloquer();
                            } else if (!UN_PAR_UN && ordre[k + 1]) {
                                var m = ordre[k + 1];
                                var suite = el('button', 'suite n' + m, (NOMS[m] || 'Niveau ' + m) + FAC(m) + ' →'); suite.type = 'button';
                                suite.onclick = function () { actions.remove(); ouvrir(k + 1, 1); };
                                actions.appendChild(suite);
                            }
                            if (actions.hasChildNodes()) bloc.appendChild(actions);
                        }
                        if (Object.keys(meilleurs).length === ordre.length) terminer(total);
                    }
                    if (b) bloc.appendChild(b);
                    bloc.appendChild(msg);
                    zone.insertBefore(bloc, bilan);
                    if (k > 0 || essai > 1) bloc.scrollIntoView({ behavior: 'smooth' });
                }
            }

            /* Mode chronométré (def.chrono(i) = secondes accordées à la question i) : une question à la fois,
               sans correction ni retour en arrière. « Valider » (ou Entrée) passe à la suivante ; à la fin du temps,
               la réponse saisie est prise si elle est lisible, sinon la question compte faux. À la fin, toutes les
               questions sont corrigées d'un coup et le résultat est enregistré (une ligne par bilan). */
            function chrono() {
                if (def.chronoTotal) return chronoGlobal();
                var lis = [], reponses = [], k = -1, fin = 0, minuteur = null;
                for (var i = 0; i < def.nb; i++) {
                    var li = question(def.generer(i), i);
                    li.hidden = true; lis.push(li); liste.appendChild(li);
                }
                liste.remove();
                var secondes = lis.map(function (li, j) { return def.chrono(j); });
                var total = secondes.reduce(function (s, t) { return s + t; }, 0);

                var accueil = el('div', 'chrono-accueil');
                accueil.innerHTML = '<p><strong>' + def.nb + ' questions chronométrées</strong>, de ' +
                    Math.min.apply(null, secondes) + ' à ' + Math.max.apply(null, secondes) + ' secondes chacune (' + duree(total) + ' au maximum).</p>' +
                    '<p>Les questions arrivent une par une. Quand tu as répondu, clique sur « Valider » (ou appuie sur Entrée) : tu passes à la suivante. ' +
                    'Quand le temps est écoulé, on passe tout seul à la suivante ; une réponse vide compte faux. Pas de retour en arrière.</p>' +
                    '<p>La correction s\'affiche à la fin. Prépare un brouillon !</p>';
                var go = el('button', 'chrono-go', 'Commencer ⏱'); go.type = 'button';
                accueil.appendChild(go);
                zone.insertBefore(accueil, bilan);

                var barre = el('div', 'chrono-barre');
                var pos = el('span', 'chrono-pos'), reste = el('span', 'chrono-reste');
                var jauge = el('div', 'chrono-jauge'), remplie = el('div');
                jauge.appendChild(remplie);
                barre.appendChild(pos); barre.appendChild(reste); barre.appendChild(jauge);
                var actions = el('div', 'chrono-actions');
                var valider = el('button', null, 'Valider →'); valider.type = 'button';
                var passer = el('button', 'secondaire', 'Je passe'); passer.type = 'button';
                var msg = el('p', 'chrono-msg');
                actions.appendChild(valider); actions.appendChild(passer); actions.appendChild(msg);
                valider.onclick = function () { suivante(false); };
                passer.onclick = function () { suivante(true); };

                go.onclick = function () {
                    accueil.remove();
                    zone.insertBefore(barre, bilan);
                    zone.insertBefore(liste, bilan);
                    zone.insertBefore(actions, bilan);
                    debut = Date.now();
                    montrer(0);
                };

                function duree(s) { return Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0'); }

                function montrer(j) {
                    k = j;
                    lis[j].hidden = false;
                    lis[j].entree = function () { suivante(false); };
                    pos.textContent = 'Question ' + (j + 1) + ' / ' + def.nb;
                    msg.textContent = '';
                    fin = Date.now() + secondes[j] * 1000;
                    clearInterval(minuteur);
                    minuteur = setInterval(tic, 200);
                    tic();
                    var c = lis[j].querySelector('input');
                    if (c) c.focus();
                    barre.scrollIntoView({ block: 'nearest' });
                }

                function tic() {
                    var ms = Math.max(0, fin - Date.now()), s = Math.ceil(ms / 1000);
                    reste.textContent = '⏱ ' + s + ' s';
                    remplie.style.width = (100 * ms / (secondes[k] * 1000)) + '%';
                    barre.classList.toggle('urgent', s <= 5);
                    if (ms <= 0) suivante(true, true);
                }

                // vide : « Je passe » ou fin du temps (la réponse saisie compte si elle est lisible)
                function suivante(vide, tempsEcoule) {
                    var li = lis[k], res = vide && !tempsEcoule ? null : li.controler();
                    if (!res) {
                        if (!vide) { msg.textContent = 'Réponds, ou clique sur « Je passe ».'; return; }
                        res = { ok: false, r: tempsEcoule ? '(temps écoulé)' : '(passée)' };
                        li.vide = tempsEcoule ? 'temps' : 'passe';
                    }
                    reponses[k] = res;
                    li.hidden = true; li.entree = null;
                    if (k + 1 < def.nb) montrer(k + 1);
                    else terminerChrono();
                }

                function terminerChrono() {
                    clearInterval(minuteur);
                    barre.remove(); actions.remove();
                    zone.appendChild(liste);             // la correction sous le score
                    lis.forEach(function (li, j) {
                        li.hidden = false;
                        li.appliquer(reponses[j]);
                        if (li.vide) li.querySelector('.q-retour').textContent = li.vide === 'temps' ? '⏱ Temps écoulé. Correction :' : '✗ Question passée. Correction :';
                    });
                }
            }

            /* J4 facultatif (def.chronoTotal = secondes pour TOUT le bilan, 720 = 12 min) : une question à la fois,
               « Valider » / « Je passe » mènent à la suivante pas encore validée ; après la dernière, on reprend
               à la première question passée (dans l'ordre). Le bandeau des numéros mène à la question de son choix
               tant qu'il reste du temps. « Terminer » ou 0:00 : les réponses saisies sont relevées et corrigées d'un coup,
               le résultat n'est enregistré qu'à ce moment (bilan complet). Les champs restent modifiables jusque-là.
               def.antiTriche : mode surveillé (anti-triche.js) — sortie de la page = bilan bloqué ; l'élève demande
               le déblocage, la professeure l'accorde dans l'onglet Messages (3 fois au plus, maj-deblocages.sql). */
            function chronoGlobal() {
                var lis = [], faites = [], k = -1, fin = 0, minuteur = null, total = def.chronoTotal, fini = false;
                var fiche = (window.INTERACTIF_CATALOGUE || []).filter(function (ex) { return ex.id === def.id; })[0] || {};
                var etoiles = fiche.etoiles;
                for (var i = 0; i < def.nb; i++) {
                    var li = question(def.generer(i), i);
                    li.hidden = true; li.entree = function () { valider(); };
                    lis.push(li); liste.appendChild(li);
                }
                liste.remove();

                var deroule = el('div', 'chrono-deroule');
                var barre = el('div', 'chrono-barre');
                var pos = el('span', 'chrono-pos'), reste = el('span', 'chrono-reste');
                var jauge = el('div', 'chrono-jauge'), remplie = el('div');
                jauge.appendChild(remplie);
                barre.appendChild(pos); barre.appendChild(reste); barre.appendChild(jauge);
                var nav = el('nav', 'chrono-nav'); nav.setAttribute('aria-label', 'Aller à la question');
                var nums = lis.map(function (li, j) {
                    var b = el('button', 'chrono-num', String(j + 1)); b.type = 'button';
                    b.onclick = function () { if (!fini) montrer(j); };
                    nav.appendChild(b); return b;
                });
                barre.appendChild(nav);
                var actions = el('div', 'chrono-actions');
                var bValider = el('button', null, 'Valider →'); bValider.type = 'button';
                var bPasser = el('button', 'secondaire', 'Je passe'); bPasser.type = 'button';
                var bFin = el('button', 'secondaire', 'Terminer'); bFin.type = 'button';
                var msg = el('p', 'chrono-msg');
                actions.appendChild(bValider); actions.appendChild(bPasser); actions.appendChild(bFin); actions.appendChild(msg);
                bValider.onclick = valider;
                bPasser.onclick = function () { aller(prochaine(k)); };
                bFin.onclick = function () {
                    var r = faites.filter(function (f) { return !f; }).length;
                    if (r && !confirmer('Il reste ' + r + ' question' + (r > 1 ? 's' : '') + ' sans réponse validée. Terminer quand même ?')) return;
                    finir();
                };
                deroule.appendChild(barre); deroule.appendChild(liste); deroule.appendChild(actions);
                zone.insertBefore(deroule, bilan);

                function duree(t) { return Math.floor(t / 60) + ' min' + (t % 60 ? ' ' + String(t % 60).padStart(2, '0') : ''); }
                var intro = '<h3>⏱ ' + def.nb + ' questions en ' + duree(total) + '</h3><ul>' +
                    '<li>Les questions arrivent une par une. « Valider » (ou Entrée) garde ta réponse et passe à la suivante ; « Je passe » la laisse pour plus tard.</li>' +
                    '<li>Après la dernière question, tu reviens aux questions passées, dans l\'ordre. Les numéros en haut mènent aussi à la question de ton choix, tant qu\'il reste du temps : tu peux encore changer une réponse.</li>' +
                    '<li>Clique sur « Terminer » quand tu as fini. Si le temps est écoulé, tes réponses sont relevées telles qu\'elles sont. La correction s\'affiche à la fin.</li>' +
                    (def.antiTriche ? '<li>Mode surveillé : le bilan s\'affiche en plein écran. Si tu quittes la page (autre onglet, autre application, sortie du plein écran, rechargement…), <b>le bilan se bloque</b> : il faudra demander à ta professeure de le débloquer (3 fois au plus).</li>' : '') +
                    (etoiles ? '<li>⭐ <b>' + etoiles.seuil + ' / ' + def.nb + ' ou plus : ' + etoiles.n + ' étoiles.</b> Tu peux le refaire autant de fois que tu veux, avec d\'autres nombres : c\'est ton meilleur score qui compte.</li>' : '') +
                    '</ul><p>Prépare un brouillon !</p>';

                var garde = null;
                if (def.antiTriche && window.AntiTriche) garde = AntiTriche.proteger({
                    id: def.id, carte: zone, formulaire: deroule, actif: true, nom: 'bilan', intro: intro,
                    enLigne: { titre: fiche.court ? fiche.court.replace(/^S(\d+)/, 'Série $1') + ' facultatif' : def.id },   // déblocage demandé à la prof (messagerie), pas de code
                    surCommencer: demarrer,
                    surSortie: function () { fini = true; clearInterval(minuteur); lancer(); }   // essai abandonné, non enregistré
                });
                if (!garde || !garde.actif) {
                    deroule.hidden = true;
                    var accueil = el('div', 'chrono-accueil'); accueil.innerHTML = intro;
                    var go = el('button', 'chrono-go', 'Commencer ⏱'); go.type = 'button';
                    go.onclick = function () { accueil.remove(); deroule.hidden = false; demarrer(); };
                    accueil.appendChild(go);
                    zone.insertBefore(accueil, deroule);
                }
                function confirmer(m) { return garde && garde.actif ? garde.confirmer(m) : confirm(m); }

                function demarrer() {
                    debut = Date.now(); fin = debut + total * 1000;
                    minuteur = setInterval(tic, 250); tic();
                    montrer(0);
                }
                function tic() {
                    if (fini) return;
                    var ms = Math.max(0, fin - Date.now()), t = Math.ceil(ms / 1000);
                    reste.textContent = '⏱ ' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
                    remplie.style.width = (100 * ms / (total * 1000)) + '%';
                    barre.classList.toggle('urgent', t <= 60);
                    if (ms <= 0) finir();
                }
                function peindreNav() {
                    nums.forEach(function (b, j) {
                        b.className = 'chrono-num' + (faites[j] ? ' fait' : '') + (j === k ? ' actuelle' : '');
                        b.setAttribute('aria-label', 'Question ' + (j + 1) + (faites[j] ? ', réponse validée' : ', sans réponse validée'));
                        if (j === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
                    });
                }
                function montrer(j) {
                    if (k >= 0) lis[k].hidden = true;
                    k = j; msg.textContent = '';
                    bValider.hidden = bPasser.hidden = false;
                    lis[j].hidden = false;
                    pos.textContent = 'Question ' + (j + 1) + ' / ' + def.nb;
                    peindreNav();
                    var c = lis[j].querySelector('input:not([disabled]), .q-option:not([disabled])');
                    if (c) try { c.focus({ preventScroll: true }); } catch (x) {}
                    barre.scrollIntoView({ block: 'nearest' });
                }
                // suivante pas encore validée après j ; sinon on repart du début (première question passée)
                function prochaine(j) {
                    for (var a = 1; a <= def.nb; a++) { var n = (j + a) % def.nb; if (!faites[n]) return n; }
                    return -1;
                }
                function aller(n) {
                    if (n < 0) return toutFait();
                    if (n === k) { msg.textContent = 'C\'est la dernière question sans réponse : réponds, ou clique sur « Terminer ».'; return; }
                    montrer(n);
                }
                function valider() {
                    if (fini || k < 0) return;
                    if (!lis[k].controler()) { msg.textContent = 'Réponds (ou corrige ta saisie), ou clique sur « Je passe ».'; return; }
                    faites[k] = true;
                    aller(prochaine(k));
                }
                function toutFait() {
                    if (k >= 0) lis[k].hidden = true;
                    k = -1; peindreNav();
                    pos.textContent = 'Toutes les réponses sont validées';
                    bValider.hidden = bPasser.hidden = true;
                    msg.textContent = 'Tu peux revoir une question en cliquant sur son numéro, ou cliquer sur « Terminer ».';
                    bFin.focus();
                }
                function finir() {
                    if (fini) return;
                    fini = true; clearInterval(minuteur);
                    if (garde && garde.actif) garde.terminer();
                    deroule.remove();
                    zone.insertBefore(liste, bilan.nextSibling);   // la correction sous le score
                    lis.forEach(function (li) {
                        li.hidden = false;
                        var res = li.controler();
                        if (!res) { res = { ok: false, r: '(sans réponse)' }; li.vide = true; }
                        li.appliquer(res);
                        if (li.vide) li.querySelector('.q-retour').textContent = '✗ Pas de réponse. Correction :';
                    });
                }
            }

            // score = meilleur essai de chaque couleur (mode par niveau) ; rappelé après chaque reprise
            function terminer(score) {
                var premiere = !bilan.hasChildNodes();
                bilan.innerHTML = '';
                bilan.appendChild(el('p', 'bilan-score', (def.parNiveau ? 'Score (meilleur essai de chaque série) : ' : 'Score : ') + score + ' / ' + def.nb));
                if (conv) conv.terminer(score);
                var fe = def.chronoTotal && ((window.INTERACTIF_CATALOGUE || []).filter(function (ex) { return ex.id === def.id; })[0] || {}).etoiles;
                if (fe) bilan.appendChild(el('p', 'bilan-etoiles', score >= fe.seuil
                    ? '⭐ ' + score + ' / ' + def.nb + ' : tu gagnes ' + fe.n + ' étoiles (une seule fois par série, c\'est ton meilleur score qui compte).'
                    : 'Encore ' + (fe.seuil - score) + ' point' + (fe.seuil - score > 1 ? 's' : '') + ' pour les ' + fe.n + ' étoiles (' + fe.seuil + ' / ' + def.nb + '). Tu peux recommencer autant de fois que tu veux.'));
                var etat = el('p', 'bilan-etat');
                bilan.appendChild(etat);
                enregistre = true;
                if (def.parNiveau) etat.textContent = session() ? 'Chaque série est enregistrée dès que tu la valides.' : '';
                else sauver({ exercice: def.id, score: score, total: def.nb, details: details.concat(reprises.slice(-24)), duree: Math.round((Date.now() - debut) / 1000) }, etat);
                var encore = el('button', null, 'Nouvelle série'); encore.type = 'button';
                encore.onclick = function () { lancer(); window.scrollTo(0, 0); };
                bilan.appendChild(encore);
                if (premiere) bilan.scrollIntoView({ behavior: 'smooth' });
            }
        }
        lancer();
        if (def.pleinEcran !== false && !def.antiTriche) pleinEcran(zone, !!def.chrono);
    }

    /* ---------- Plein écran (comme les feuilles en ligne, cours-gc.js) ----------
       Rond ⛶ dans le bandeau du site : vrai plein écran du navigateur, UNE question à la fois
       (avec le titre de la série de couleur), flèches ← / → dessous, petit ✕ dans le coin (ou Échap).
       Les vrais éléments sont gardés (classes CSS) : saisie, clavier, validation et enregistrement inchangés.
       Sur la dernière question d'une série : « Valider mes réponses », score, suites (bleue / rouge, bilan). */
    /* Outils communs aux deux pleins écrans (séries et évaluations) : rond ⛶ du bandeau, vrai plein écran du navigateur */
    function rondPleinEcran(titre, auClic) {
        function poser() {
            var logo = document.querySelector('.navbar .logo');
            if (!logo || logo.querySelector('.int-plein-rond')) return;
            var b = el('button', 'int-plein-rond'); b.type = 'button';
            /* 4 coins « plein écran » + loupe au centre (même icône que les feuilles en ligne) */
            b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/>' +
                '<circle cx="11" cy="11" r="3.3"/><path d="M13.4 13.4L16.2 16.2"/></svg>';
            b.title = titre; b.setAttribute('aria-label', titre);
            b.onclick = auClic;
            logo.appendChild(b);
        }
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poser); else poser();
    }
    function ecranEntier() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
    function demanderEcranEntier() {   // true si on l'a demandé (à refermer en sortant)
        var d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen;
        if (!f || ecranEntier()) return false;
        try { var pr = f.call(d); if (pr && pr.catch) pr.catch(function () {}); return true; } catch (x) { return false; }
    }
    function quitterEcranEntier() {
        if (!ecranEntier()) return;
        var s = document.exitFullscreen || document.webkitExitFullscreen;
        try { var pr = s.call(document); if (pr && pr.catch) pr.catch(function () {}); } catch (x) {}
    }
    function boutonQuitter() {
        var b = el('button', 'int-focus-quitter', '✕'); b.type = 'button';
        b.title = 'Quitter le plein écran'; b.setAttribute('aria-label', b.title); b.hidden = true;
        document.body.appendChild(b);
        return b;
    }
    function navFleches() {
        var barre = el('div', 'int-focus-nav');
        var prec = el('button', 'int-focus-fleche', '←'); prec.type = 'button';
        var info = el('span', 'int-focus-info');
        var suiv = el('button', 'int-focus-fleche suivant', '→'); suiv.type = 'button';
        barre.appendChild(prec); barre.appendChild(info); barre.appendChild(suiv);
        return { barre: barre, prec: prec, info: info, suiv: suiv };
    }
    function surSortie(ecranTotal, quitter) {   // sortie par Échap / geste du navigateur
        ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
            document.addEventListener(ev, function () { if (!ecranEntier() && ecranTotal()) quitter(); });
        });
        document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !ev.defaultPrevented) quitter(); });
    }

    // chrono (bilans, évaluation chronométrée) : déjà une question à la fois et pas de retour en arrière,
    // donc tout le déroulé (accueil, minuteur, question, Valider / Je passe, puis correction) en plein écran, sans flèches.
    function pleinEcran(zone, chrono) {
        var actuel = null, olActuel = null, rangActuel = 0, ecranTotal = false;
        var bQuitter = boutonQuitter(), nav = navFleches();
        var barre = nav.barre, bPrec = nav.prec, info = nav.info, bSuiv = nav.suiv;
        rondPleinEcran(chrono ? 'Plein écran' : 'Plein écran : une question à la fois', function () {
            if (chrono) { ecranTotal = demanderEcranEntier(); actuel = zone; zone.classList.add('int-focus-zone', 'int-focus-tout');
                          bQuitter.hidden = false; document.body.classList.add('int-focus'); return; }
            var li = depart(); if (li) entrer(li);
        });

        function questions() {
            return Array.prototype.filter.call(zone.querySelectorAll('li.q'), function (li) { return !li.closest('[hidden]'); });
        }
        function bloc(li) { return li.closest('section.palier') || li.parentNode; }
        function niveau(li) { var m = /\bp(\d)\b/.exec(bloc(li).className); return m ? m[1] : ''; }
        // question de départ : celle où se trouve le curseur, sinon celle au milieu de l'écran
        function depart() {
            var qs = questions(), a = document.activeElement && document.activeElement.closest && document.activeElement.closest('li.q');
            if (a && qs.indexOf(a) >= 0) return a;
            var mil = window.innerHeight / 2, mieux = Infinity, choix = qs[0];
            qs.forEach(function (li) {
                var r = li.getBoundingClientRect(); if (!r.height) return;
                var d = r.top <= mil && r.bottom >= mil ? 0 : Math.min(Math.abs(r.top - mil), Math.abs(r.bottom - mil));
                if (d < mieux) { mieux = d; choix = li; }
            });
            return choix;
        }
        function fleche(b, li, sens) {
            b.style.visibility = li ? '' : 'hidden';
            if (!li) return;
            var autre = bloc(li) !== bloc(actuel);
            b.title = sens < 0 ? (autre ? 'Série précédente' : 'Question précédente') : (autre ? 'Série suivante' : 'Question suivante');
            b.setAttribute('aria-label', b.title);
            b.onclick = function () { montrer(li); };
        }
        function nettoyer() {
            zone.querySelectorAll('.int-focus-bloc').forEach(function (x) { x.classList.remove('int-focus-bloc'); });
            zone.querySelectorAll('.int-focus-q').forEach(function (x) { x.classList.remove('int-focus-q'); });
            zone.classList.remove('int-focus-dernier');
        }
        function montrer(li) {
            if (!li) return;
            nettoyer();
            var qs = questions(), j = qs.indexOf(li), b = bloc(li);
            var duBloc = qs.filter(function (x) { return bloc(x) === b; }), r = duBloc.indexOf(li);
            actuel = li; olActuel = li.parentNode; rangActuel = Array.prototype.indexOf.call(olActuel.children, li);
            zone.classList.add('int-focus-zone');
            b.classList.add('int-focus-bloc');
            li.classList.add('int-focus-q');
            if (r === duBloc.length - 1) zone.classList.add('int-focus-dernier');
            info.textContent = (r + 1) + ' / ' + duBloc.length;
            barre.setAttribute('data-n', niveau(li));
            fleche(bPrec, qs[j - 1], -1); fleche(bSuiv, qs[j + 1], 1);
            if (barre.parentNode !== zone || zone.lastChild !== barre) zone.appendChild(barre);
            bQuitter.hidden = false;
            document.body.classList.add('int-focus');
            zone.scrollTop = 0;
            var c = li.querySelector('input:not([disabled]), .q-option:not([disabled])');
            if (c && !TACTILE) try { c.focus({ preventScroll: true }); } catch (x) {}   // pas sur tablette : le clavier de l'écran surgirait
        }
        function entrer(li) { ecranTotal = demanderEcranEntier(); montrer(li); }
        function quitter() {
            if (!actuel) return;
            var li = actuel;
            nettoyer();
            zone.classList.remove('int-focus-zone', 'int-focus-tout');
            actuel = null;
            if (barre.parentNode) barre.parentNode.removeChild(barre);
            bQuitter.hidden = true;
            document.body.classList.remove('int-focus');
            if (ecranTotal) quitterEcranEntier();
            ecranTotal = false;
            if (li !== zone && zone.contains(li)) li.scrollIntoView({ block: 'center' });
        }
        bQuitter.onclick = quitter;
        surSortie(function () { return ecranTotal; }, quitter);
        if (chrono) return;

        // « Valider mes réponses » avec une question sans réponse : on y retourne (son message orange est caché sinon)
        zone.addEventListener('click', function (ev) {
            if (!actuel || !ev.target.closest('button.valider-palier')) return;
            var b = bloc(actuel);
            setTimeout(function () {
                var manque = b.querySelector('li.q .q-retour.attention');
                if (manque && actuel) montrer(manque.closest('li.q'));
            }, 0);
        });

        // la page change pendant le plein écran : question refaite (remplacée sur place), série suivante ouverte, nouvelle série
        new MutationObserver(function (muts) {
            if (!actuel) return;
            var nouveau = null;
            muts.forEach(function (m) {
                Array.prototype.forEach.call(m.addedNodes, function (n) {
                    if (n.nodeType === 1 && n.matches('section.palier')) nouveau = n;
                });
            });
            if (nouveau) { var p = nouveau.querySelector('li.q'); if (p) { montrer(p); return; } }
            if (zone.contains(actuel)) return;
            var rempl = zone.contains(olActuel) && olActuel.children[rangActuel];
            if (rempl && rempl.matches('li.q')) montrer(rempl);
            else { var qs = questions(); if (qs.length) montrer(qs[0]); else quitter(); }
        }).observe(zone, { childList: true, subtree: true });
    }

    /* Plein écran « une carte à la fois » pour les pages faites à la main (évaluations en ligne…) :
       opts.etapes() -> éléments à montrer un par un (dans l'ordre), opts.info(el) -> texte sous la carte (« Q3 ★ · 3 / 21 »),
       opts.couleur(el) -> 1, 2 ou 3 (couleur des flèches). La carte affichée passe en position fixe, plein écran. */
    function pleinEcranCartes(opts) {
        var actuel = null, ecranTotal = false;
        var bQuitter = boutonQuitter(), nav = navFleches();
        function etapes() { return opts.etapes().filter(function (x) { return x && !x.hidden && !x.closest('[hidden]'); }); }
        function depart() {
            var es = etapes(), a = document.activeElement;
            for (var j = 0; j < es.length; j++) if (a && es[j].contains(a)) return es[j];
            var mil = window.innerHeight / 2, mieux = Infinity, choix = es[0];
            es.forEach(function (e) {
                var r = e.getBoundingClientRect(); if (!r.height) return;
                var d = r.top <= mil && r.bottom >= mil ? 0 : Math.min(Math.abs(r.top - mil), Math.abs(r.bottom - mil));
                if (d < mieux) { mieux = d; choix = e; }
            });
            return choix;
        }
        function fleche(b, e, sens) {
            b.style.visibility = e ? '' : 'hidden';
            if (!e) return;
            b.title = sens < 0 ? 'Précédent' : 'Suivant'; b.setAttribute('aria-label', b.title);
            b.onclick = function () { montrer(e); };
        }
        function montrer(e) {
            if (!e) return;
            if (actuel) actuel.classList.remove('int-focus-etape');
            var es = etapes(), j = es.indexOf(e);
            actuel = e;
            e.classList.add('int-focus-etape');
            nav.info.textContent = opts.info ? opts.info(e, j, es.length) : (j + 1) + ' / ' + es.length;
            nav.barre.setAttribute('data-n', opts.couleur ? opts.couleur(e) || '' : '');
            fleche(nav.prec, es[j - 1], -1); fleche(nav.suiv, es[j + 1], 1);
            e.appendChild(nav.barre);
            bQuitter.hidden = false;
            document.body.classList.add('int-focus');
            e.scrollTop = 0;
        }
        function quitter() {
            if (!actuel) return;
            var e = actuel;
            e.classList.remove('int-focus-etape');
            actuel = null;
            if (nav.barre.parentNode) nav.barre.parentNode.removeChild(nav.barre);
            bQuitter.hidden = true;
            document.body.classList.remove('int-focus');
            if (ecranTotal) quitterEcranEntier();
            ecranTotal = false;
            e.scrollIntoView({ block: 'center' });
        }
        bQuitter.onclick = quitter;
        surSortie(function () { return ecranTotal; }, quitter);
        rondPleinEcran(opts.titre || 'Plein écran : une question à la fois', function () {
            var e = depart(); if (!e) return;
            ecranTotal = demanderEcranEntier(); montrer(e);
        });
        return { montrer: montrer, quitter: quitter, actif: function () { return actuel; } };
    }

    /* ---------- Mode Retour vers le futur (3e rond du logo) ----------
       Séries par niveau : un convecteur temporel dont les branches s'allument à chaque série validée
       (verte, bleue, rouge) ; la puissance monte avec le score : 1,21 gigowatt pour un sans-faute.
       Le bloc existe toujours mais n'est visible qu'en mode futur (le mode peut changer en cours de route). */
    function futur() { return document.documentElement.classList.contains('futur'); }
    function halloween() { return document.documentElement.classList.contains('halloween'); }   // 4e rond du logo

    function gw(x) { return x.toFixed(2).replace('.', ','); }

    /* Vumètre rétro (mode BTTF, 07/12/2026) : cadran crème rétroéclairé, zone rouge, aiguille qui oscille.
       frac entre 0 et 1 ; o.titre (sous l'aiguille), o.graduations (textes répartis sur l'arc), o.rouge (début de la zone rouge, 0-1).
       Renvoie le HTML ; le cadran n'est affiché qu'en mode futur (interactif.css, .vu-metre). */
    function vumetre(frac, o) {
        o = o || {};
        frac = Math.max(0, Math.min(1, Number(frac) || 0));
        var cx = 75, cy = 96, R = 66, A = 50, rouge = o.rouge == null ? 0.75 : o.rouge;
        var pt = function (f, r) { var a = (-A + 2 * A * f) * Math.PI / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
        var arc = function (f1, f2, r) { var p = pt(f1, r), q = pt(f2, r); return 'M' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ' A' + r + ',' + r + ' 0 0 1 ' + q[0].toFixed(1) + ',' + q[1].toFixed(1); };
        var gr = o.graduations || [], h = '';
        for (var i = 0; i <= 20; i++) {
            var f = i / 20, grand = i % 5 === 0, a = pt(f, R), b = pt(f, R + (grand ? 8 : 4));
            h += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" class="vu-trait' + (f > rouge ? ' r' : '') + '"/>';
        }
        gr.forEach(function (t, k) {
            var f = gr.length > 1 ? k / (gr.length - 1) : 0.5, p = pt(f, R + 15);
            h += '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 3).toFixed(1) + '" class="vu-grad' + (f > rouge ? ' r' : '') + '">' + String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>';
        });
        var angle = (-A + 2 * A * frac).toFixed(1);
        return '<span class="vu-metre" role="img" aria-label="' + (o.aria || '') + '"><svg viewBox="0 0 150 84" aria-hidden="true">' +
            '<defs><radialGradient id="vu-lueur" cx="50%" cy="85%" r="80%"><stop offset="0" stop-color="#fff6cf"/><stop offset="0.6" stop-color="#f6d77e"/><stop offset="1" stop-color="#c99a3a"/></radialGradient>' +
            '<clipPath id="vu-cadre"><rect x="3" y="3" width="144" height="78" rx="5"/></clipPath></defs>' +
            '<rect x="0.5" y="0.5" width="149" height="83" rx="7" class="vu-boitier"/>' +
            '<g clip-path="url(#vu-cadre)"><rect x="3" y="3" width="144" height="78" fill="url(#vu-lueur)"/>' +
            '<path d="' + arc(0, rouge, R) + '" class="vu-arc"/><path d="' + arc(rouge, 1, R) + '" class="vu-arc r"/>' + h +
            '<text x="75" y="58" class="vu-titre">' + String(o.titre || 'VU').replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>' +
            '<g class="vu-aiguille" style="--a:' + angle + 'deg"><line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - R - 6) + '"/></g>' +
            '<ellipse cx="' + cx + '" cy="' + (cy - 4) + '" rx="22" ry="12" class="vu-pivot"/>' +
            '<rect x="3" y="3" width="144" height="26" fill="#fff" opacity="0.13"/></g></svg></span>';
    }

    function convecteur(nb) {
        var bloc = el('div', 'convecteur');
        bloc.setAttribute('aria-hidden', 'true');
        var branches = [[1, 24, 24], [2, 96, 24], [3, 60, 112]].map(function (b) {
            return '<line class="tube" x1="' + b[1] + '" y1="' + b[2] + '" x2="60" y2="64"/>' +
                '<line class="flux n' + b[0] + '" x1="' + b[1] + '" y1="' + b[2] + '" x2="60" y2="64"/>' +
                '<circle class="borne" cx="' + b[1] + '" cy="' + b[2] + '" r="6"/>';
        }).join('');
        bloc.innerHTML =
            '<svg viewBox="0 0 120 128" class="conv-schema">' +
            '<rect x="4" y="6" width="112" height="118" rx="8" class="boitier"/>' + branches +
            '<circle cx="60" cy="64" r="9" class="coeur"/></svg>' +
            '<div class="conv-infos"><span class="conv-nom">Convecteur temporel</span>' +
            '<span class="conv-gw">0,00</span><span class="conv-unite">gigowatt</span>' +
            '<p class="conv-msg">Valide la série verte pour allumer la première branche.</p></div>';
        var aff = bloc.querySelector('.conv-gw'), msg = bloc.querySelector('.conv-msg');

        function puissance(score) {
            var cible = 1.21 * score / nb, depart = parseFloat(aff.textContent.replace(',', '.')) || 0, t0 = performance.now();
            (function monter(now) {
                var t = Math.min(1, (now - t0) / 900);
                aff.textContent = gw(depart + (cible - depart) * t);
                if (t < 1) requestAnimationFrame(monter);
            })(t0);
        }
        return {
            bloc: bloc,
            // branche n allumée ; « pleine » si la série est sans faute ; score = total des meilleurs essais
            allumer: function (n, parfait, score) {
                var f = bloc.querySelector('.flux.n' + n);
                f.classList.add('on');
                if (parfait) f.classList.add('plein');
                puissance(score);
                if (n < 3) msg.textContent = 'Branche ' + ['verte', 'bleue'][n - 1] + ' allumée ! Passe à la série suivante.';
            },
            terminer: function (score) {
                puissance(score);
                if (score === nb) {
                    msg.textContent = '1,21 gigowatt ! Le convecteur est chargé : en route vers le futur !';
                    if (bloc.classList.contains('charge')) return;
                    bloc.classList.add('charge');
                    if (futur() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                        var e = el('div', 'conv-eclair');
                        document.body.appendChild(e);
                        setTimeout(function () { e.remove(); }, 1200);
                    }
                } else {
                    msg.textContent = gw(1.21 * score / nb) + ' gigowatt : il manquait ' + gw(1.21 * (nb - score) / nb) +
                        ' gigowatt pour voyager dans le temps. Refais une série pour faire monter la puissance !';
                }
            }
        };
    }

    /* Scores par couleur d'un résultat : {1: {ok, tot}, 2: …, 3: …} ou null */
    function couleurs(r) {
        var c = {}, det = (r && r.details) || [];
        // anciennes séries complètes : les reprises (d.e) sont jointes au détail, hors score ;
        // une ligne d'une seule couleur ne contient qu'un essai (premier ou reprise) : elle compte
        var reprise = det.length && det.every(function (d) { return !d || d.e; });
        det.forEach(function (d, k) {
            if (!d || (d.e && !reprise)) return;
            var n = d.n || (/serie\d+-j/.test(r.exercice) && r.total === 9 ? Math.floor(k / 3) + 1 : 0);
            if (!n) return;
            c[n] = c[n] || { ok: 0, tot: 0 };
            c[n].tot++; if (d.ok) c[n].ok++;
        });
        return Object.keys(c).length ? c : null;
    }

    /* Plusieurs résultats d'un même élève pour un même exercice : meilleur essai de chaque couleur
       {1: {ok, tot}, …} (null si l'exercice n'a pas de couleurs), nombre de séries faites
       (= séries vertes commencées) et meilleur résultat pour les exercices sans couleurs. */
    function bilanCouleurs(liste) {
        var c = {}, series = 0, meilleur = null;
        liste.forEach(function (r) {
            if (!meilleur || r.score / r.total > meilleur.score / meilleur.total) meilleur = r;
            var cr = couleurs(r);
            if (!cr) { series++; return; }
            if (cr[1] && !(r.details || []).every(function (d) { return !d || d.e; })) series++;
            Object.keys(cr).forEach(function (n) {
                if (!c[n] || cr[n].ok / cr[n].tot > c[n].ok / c[n].tot) c[n] = cr[n];
            });
        });
        return { couleurs: Object.keys(c).length ? c : null, series: series, meilleur: meilleur };
    }

    /* Pastilles colorées « 3/3 2/3 1/3 » dans un élément ;
       avec nonFaites, les couleurs pas encore faites (sur les 3) affichent « N.E. » (non évalué) */
    function pastilles(cible, c, nonFaites) {
        var NOMS = { 1: 'verte', 2: 'bleue', 3: 'rouge' };
        var niveaux = nonFaites ? ['1', '2', '3'] : Object.keys(c);
        niveaux.forEach(function (n) {
            var p = c[n] ? el('span', 'pastille n' + n, c[n].ok + '/' + c[n].tot) : el('span', 'pastille n' + n, 'N.E.');
            p.title = 'Série ' + (NOMS[n] || n) + (c[n] ? '' : ' : non évaluée');
            cible.appendChild(p);
        });
    }

    /* 2B -> seconde, 1TC -> premiere, TST2S -> terminale ; autre (TEST…) -> null = tout voir */
    function niveauClasse(classe) {
        var c = String(classe || '').toUpperCase();
        if (/^2/.test(c)) return 'seconde';
        if (/^1/.test(c)) return 'premiere';
        if (/^T(?!EST)/.test(c)) return 'terminale';
        return null;
    }

    /* Ouverture automatique d'une série (« ouverture: 'auto' » dans le catalogue, horaires dans OUVERTURE_SERIES) :
       date d'ouverture pour une classe, comptée à partir du lundi de « semaine du 23 au 27 novembre ». */
    var MOIS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    var DECALAGE_JOUR = { lundi: 0, dimanche: -1, samedi: -2, vendredi: -3, jeudi: -4, mercredi: -5, mardi: -6 };
    function lundiGroupe(groupe) {
        var m = /semaine du (\d+)(?:er)?(?: ([a-zéû]+))? au (\d+)(?:er)? ([a-zéû]+)/i.exec(groupe || '');
        if (!m) return null;
        var mois = MOIS_FR.indexOf((m[2] || m[4]).toLowerCase());
        if (mois < 0) return null;
        var auj = new Date(), debut = auj.getMonth() >= 7 ? auj.getFullYear() : auj.getFullYear() - 1;
        var d = new Date(mois >= 7 ? debut : debut + 1, mois, +m[1]);
        return d.getDay() === 1 ? d : null;
    }
    // bilan facultatif (« Facultatif · Série 10 en temps limité ⏱ », sans « semaine du ») : il s'ouvre avec sa série
    function groupeDeLaSerie(ex) {
        var m = /^Facultatif · Série (\d+)\b/.exec(ex.groupe || ''), g = null;
        if (!m) return null;
        (window.INTERACTIF_CATALOGUE || []).some(function (e) {
            if (e.niveau === ex.niveau && e.groupe.indexOf('Série ' + m[1] + ' · semaine du') === 0) { g = e.groupe; return true; }
            return false;
        });
        return g;
    }
    function ouvertureSerie(ex, classe) {
        if (!ex || ex.ouverture !== 'auto') return null;
        var lundi = lundiGroupe(ex.groupe) || lundiGroupe(groupeDeLaSerie(ex)), regles = (window.OUVERTURE_SERIES || {})[ex.niveau] || {};
        if (!lundi) return null;
        var c = String(classe || '').toUpperCase(), noms = regles[c] ? [c] : Object.keys(regles), mieux = null;
        // classe sans horaire (comptes de test, vue prof) : la plus tôt des classes
        noms.forEach(function (n) {
            var r = regles[n], h = String(r.heure || '00:00').split(':');
            var d = new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + (DECALAGE_JOUR[r.jour] || 0), +h[0], +(h[1] || 0));
            if (!mieux || d < mieux) mieux = d;
        });
        return mieux || lundi;
    }
    /* Exercice visible pour cette session : pas archivé ; « comptes » = accès anticipé (tests) ;
       « ouverture: 'auto' » = visible de la classe à partir de son horaire d'ouverture */
    function visible(ex, s) {
        if (ex.archive) return false;
        var code = s ? String(s.code || '').toUpperCase() : '';
        if (ex.comptes && ex.comptes.indexOf(code) >= 0) return true;
        if (ex.ouverture === 'auto') { var d = ouvertureSerie(ex, classeSession(s)); return !!d && d <= new Date(); }
        return !ex.comptes;
    }
    /* Publiée pour au moins une classe (page prof) */
    function publie(ex) {
        if (ex.ouverture === 'auto') { var d = ouvertureSerie(ex, ''); return !!d && d <= new Date(); }
        return !ex.comptes;
    }

    /* Classe de la session (à défaut : début du code élève, ex. 2H-TARTAGLIA -> 2H) */
    function classeSession(s) {
        if (!s) return '';
        return String(s.classe || '').toUpperCase() || String(s.code || '').toUpperCase().split('-')[0];
    }
    /* TP clos pour la classe de l'élève (« fermeClasses » dans config.js),
       ou pour tous à partir de « fermeLe » (date et heure de Paris, ex. '2026-11-27T13:30:00+01:00') */
    function tpFerme(ex, s) {
        if (ex && ex.fermeLe && new Date(ex.fermeLe).getTime() <= Date.now()) return true;
        return fermeClasse(ex, s);
    }
    /* Fermeture définitive pour la classe (fermeClasses) : même le code temporaire ne rouvre pas.
       Après « fermeLe », le code temporaire (codeAccesTemporaire) sert de code de déblocage à durée limitée. */
    function fermeClasse(ex, s) {
        return !!(ex && ex.fermeClasses && s && ex.fermeClasses.indexOf(classeSession(s)) >= 0);
    }
    /* TP terminé, rouvert en révision pour la classe de l'élève (« noteFigeeClasses » dans config.js) :
       accès sans code, rien n'est plus enregistré, la note reste celle du jour de la clôture */
    function tpNoteFigee(ex, s) {
        return !!(ex && ex.noteFigeeClasses && s && ex.noteFigeeClasses.indexOf(classeSession(s)) >= 0);
    }
    /* Note d'un TP d'après les résultats de l'élève et INTERACTIF_BAREMES : même calcul que l'onglet « Suivi TP »
       de prof.html (fonction resultat) — à modifier aux deux endroits.
       Renvoie { globale, note, quiz, quizSur } ou null (pas de résultat, TP non noté). */
    function noteTP(liste, id) {
        var bareme = (window.INTERACTIF_BAREMES || {})[id] || {};
        if (!liste || !liste.length || bareme.nonNote) return null;
        var r = liste.slice().sort(function (a, b) { return b.score - a.score || new Date(b.fait_le) - new Date(a.fait_le); })[0];
        var bonus = bareme.bonus || [], quizE = bareme.quiz || [];
        var total = r.total, comptees = total - bonus.concat(quizE).filter(function (k) { return k <= total; }).length;
        var points = 0, quiz = null;
        function valide(d) { return d && d.qmax && !d.p && d.ok !== false; }
        if (quizE.length) {   // quiz : la PREMIÈRE tentative où il a été validé
            var rq = liste.filter(function (x) { return quizE.some(function (n) { return valide((x.details || [])[n - 1]); }); })
                .sort(function (a, b) { return new Date(a.fait_le) - new Date(b.fait_le); })[0] || r;
            quizE.forEach(function (n) {
                var d = (rq.details || [])[n - 1];
                if (valide(d)) quiz = (quiz || 0) + (bareme.quizSur || 5) * (d.q || 0) / d.qmax / quizE.length;
                else if (d && quiz === null) quiz = 0;
            });
        }
        (r.details || []).forEach(function (d, k) {
            if (!d || quizE.indexOf(k + 1) >= 0 || d.p || d.ok === false) return;
            points += bareme.points ? bareme.points[k] || 0 : comptees > 0 ? 20 / comptees : 0;
        });
        var note = Math.min(20, points), quizSur = quizE.length ? bareme.quizSur || 5 : 0;
        var globale = quizSur ? 0.75 * note + 0.25 * (quiz || 0) * 20 / quizSur : note;
        function arr(x) { return x === null ? null : Math.round(x * 10) / 10; }
        return { globale: arr(globale), note: arr(note), quiz: arr(quiz), quizSur: quizSur };
    }
    /* Empreinte du code d'accès d'un TP pour la session : codeAccesClasses[classe] s'il existe, sinon codeAcces ;
       TP clos pour la classe : « ferme », qu'aucune empreinte ne peut égaler */
    function codeAccesTP(ex, s) {
        if (!ex) return null;
        if (tpFerme(ex, s)) return 'ferme';
        if (!ex.codeAcces) return null;
        var m = ex.codeAccesClasses, c = classeSession(s);
        return (m && c && m[c]) || ex.codeAcces;
    }

    /* Code d'accès temporaire d'un TP (« codeAccesTemporaire: { h: empreinte, min: 60, groupe: id } » dans config.js) :
       ouvre le TP pendant « min » minutes, une seule fois par élève (compte connecté obligatoire).
       La première saisie est enregistrée en base comme un résultat « <groupe>#acces-temp » : l'heure de départ
       est celle du serveur et l'usage unique vaut sur tous les appareils de l'élève ; le décompte suit l'heure d'internet. */
    function cleTemp(ex) { return 'tp-acces-temp:' + ((ex.codeAccesTemporaire && ex.codeAccesTemporaire.groupe) || ex.id); }

    /* Heure d'internet : l'en-tête « Date » renvoyé par le serveur du site (même origine, donc lisible),
       puis le chronomètre interne du navigateur (performance.now), que changer l'heure de l'ordinateur ne modifie pas.
       Sans réseau : heure de l'appareil. */
    var heureSite = null;
    function heureServeur() {
        if (heureSite) return heureSite;
        var t0 = performance.now();
        heureSite = fetch(location.pathname + '?heure=' + Date.now(), { method: 'HEAD', cache: 'no-store' }).then(function (r) {
            var d = Date.parse(r.headers.get('Date') || ''), t1 = performance.now();
            if (isNaN(d)) throw new Error('pas d’en-tête Date');
            var ref = d + 500 - (t1 + t0) / 2;   // l'en-tête est à la seconde près
            return function () { return ref + performance.now(); };
        }).catch(function () { return function () { return Date.now(); }; });
        return heureSite;
    }

    // fin de l'accès (ms) s'il est en cours sur cet appareil, -1 s'il est terminé, 0 sinon
    // (contrôle rapide à l'ouverture ; minuteurAcces revérifie aussitôt avec l'heure d'internet)
    function accesTemporaire(ex, s) {
        if (!ex || !ex.codeAccesTemporaire || !s || fermeClasse(ex, s)) return 0;
        var t = lireLocal(cleTemp(ex));
        if (!t || t.code !== s.code) return 0;
        return !t.fini && t.fin > Date.now() ? t.fin : -1;
    }
    function ouvrirTemporaire(ex) {
        var T = ex.codeAccesTemporaire, s = session();
        if (!s) return Promise.reject(new Error('Connecte-toi d’abord à ton compte : ce code ne sert qu’une fois par élève.'));
        if (fermeClasse(ex, s)) return Promise.reject(new Error('Ce TP est fermé pour ta classe.'));
        var id = (T.groupe || ex.id) + '#acces-temp', duree = (T.min || 60) * 60000;
        function debut() {
            return rpc('mes_resultats', { p_jeton: s.jeton }).then(function (l) {
                var d = (l || []).filter(function (r) { return r.exercice === id; })
                                 .map(function (r) { return new Date(r.fait_le).getTime(); }).sort()[0];
                return d || 0;
            });
        }
        return debut().then(function (d) {
            if (d) return d;
            return rpc('enregistrer', { p_jeton: s.jeton, p_exercice: id, p_score: 0, p_total: 1,
                                        p_details: { acces: 'temporaire', minutes: T.min || 60 }, p_duree: 0 }).then(debut);
        }).then(function (d) {
            if (!d) throw new Error('Impossible d’enregistrer l’accès, réessaie.');
            return heureServeur().then(function (maintenant) {
                var fin = d + duree, fini = fin <= maintenant();
                ecrireLocal(cleTemp(ex), { code: s.code, fin: fin, fini: fini });
                if (fini) throw new Error('Tu as déjà utilisé ce code : ton heure d’accès est terminée.');
                return fin;
            });
        });
    }
    /* Reprise automatique d'un accès temporaire en cours, sans retaper le code : après une déconnexion puis une
       reconnexion, sur un autre appareil ou un navigateur vidé. Cherche en base le départ « <groupe>#acces-temp »
       de l'élève connecté (dans « resultats » s'il est fourni, sinon via mes_resultats) et, s'il reste du temps,
       le mémorise sur l'appareil. Renvoie une promesse : l'heure de fin (ms) si l'accès est rouvert, 0 sinon. */
    function reprendreTemporaire(ex, resultats) {
        var s = session();
        if (!ex || !ex.codeAccesTemporaire || !s || fermeClasse(ex, s) || accesTemporaire(ex, s) !== 0) return Promise.resolve(0);
        var T = ex.codeAccesTemporaire, id = (T.groupe || ex.id) + '#acces-temp', duree = (T.min || 60) * 60000;
        var liste = resultats ? Promise.resolve(resultats) : rpc('mes_resultats', { p_jeton: s.jeton });
        return liste.then(function (l) {
            var d = (l || []).filter(function (r) { return r.exercice === id; })
                             .map(function (r) { return new Date(r.fait_le).getTime(); }).sort()[0];
            if (!d) return 0;
            return heureServeur().then(function (maintenant) {
                var fin = d + duree, fini = fin <= maintenant();
                ecrireLocal(cleTemp(ex), { code: s.code, fin: fin, fini: fini });
                return fini ? 0 : fin;
            });
        }).catch(function () { return 0; });
    }
    // bandeau « il reste … min » pendant l'accès temporaire, décompté à l'heure d'internet ;
    // à la fin, l'accès est marqué terminé sur l'appareil et la page se recharge (TP refermé)
    function minuteurAcces(fin, ex) {
        var b = el('div', null);
        b.setAttribute('role', 'status');
        b.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:50;padding:6px 12px;border-radius:999px;' +
            'background:#fff6df;border:1.5px solid #c9a227;color:#3a2f00;font:600 0.9rem system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.15)';
        b.textContent = '⏱ Accès temporaire';
        document.body.appendChild(b);
        heureServeur().then(function (maintenant) {
            (function maj() {
                var r = fin - maintenant();
                if (r <= 0) {
                    if (ex) { var t = lireLocal(cleTemp(ex)); if (t) { t.fini = true; ecrireLocal(cleTemp(ex), t); } }
                    location.reload(); return;
                }
                var m = Math.ceil(r / 60000);
                b.textContent = '⏱ Accès temporaire : ' + (m > 1 ? 'il reste ' + m + ' min' : 'moins d’une minute');
                setTimeout(maj, Math.min(r, 20000));
            })();
        });
    }

    /* Script à exécuter sans le modifier (TP : après une prévision fausse, vérification d'un tableau) :
       éditeur en lecture seule ; si l'élève clique ou tape dedans, une fenêtre lui rappelle de cliquer sur ▶ Exécuter. */
    function fenetreScriptFige() {
        if (document.querySelector('.fige-fond')) return;
        var fond = document.createElement('div'); fond.className = 'fige-fond';
        var boite = document.createElement('div'); boite.className = 'fige-boite';
        boite.setAttribute('role', 'alertdialog'); boite.setAttribute('aria-modal', 'true'); boite.setAttribute('aria-labelledby', 'fige-texte');
        var p = document.createElement('p'); p.id = 'fige-texte';
        p.innerHTML = 'On ne te demande pas de modifier le script, mais juste de l’<b>exécuter</b> : clique sur <b>▶ Exécuter</b>.';
        var b = document.createElement('button'); b.type = 'button'; b.textContent = 'OK, j’ai compris';
        function fermer() { fond.remove(); document.removeEventListener('keydown', echap, true); }
        function echap(e) { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); fermer(); } }
        b.onclick = fermer;
        fond.onclick = function (e) { if (e.target === fond) fermer(); };
        document.addEventListener('keydown', echap, true);
        boite.appendChild(p); boite.appendChild(b); fond.appendChild(boite); document.body.appendChild(fond);
        b.focus();
    }
    function scriptFige(cm) {
        cm.setOption('readOnly', 'nocursor');
        var w = cm.getWrapperElement();
        w.classList.add('script-fige');
        w.title = 'Script à exécuter sans le modifier';
        // un tap sur téléphone produit aussi « mousedown » (pas un glissement pour faire défiler la page) ; barres de défilement permises
        w.addEventListener('mousedown', function (e) {
            if (e.target.closest && e.target.closest('.CodeMirror-hscrollbar, .CodeMirror-vscrollbar')) return;
            e.preventDefault(); fenetreScriptFige();
        });
        if (!document.getElementById('style-script-fige')) {
            var st = document.createElement('style'); st.id = 'style-script-fige';
            st.textContent = '.CodeMirror.script-fige { cursor: not-allowed; }' +
                '.CodeMirror.script-fige .CodeMirror-lines { cursor: not-allowed; }' +
                '.fige-fond { position: fixed; inset: 0; z-index: 3000; background: rgba(0,0,0,.45); display: flex; align-items: center; justify-content: center; padding: 16px; }' +
                '.fige-boite { max-width: 420px; background: var(--surface, #fff); color: var(--text, #222); border-radius: 12px; padding: 20px 22px; box-shadow: 0 10px 30px rgba(0,0,0,.3); text-align: center; }' +
                '.fige-boite p { margin: 0 0 16px; font-size: 1.05rem; line-height: 1.5; }' +
                '.fige-boite button { font: inherit; font-weight: 600; padding: 8px 18px; border-radius: 8px; border: none; background: var(--c-seconde, #1c7ed6); color: #fff; cursor: pointer; }';
            document.head.appendChild(st);
        }
        return cm;
    }

    window.Interactif = {
        scriptFige: scriptFige,
        rpc: rpc, session: session, connecter: connecter, deconnecter: deconnecter,
        bandeau: bandeau, exercice: exercice, pleinEcranCartes: pleinEcranCartes, alea: alea, poly: poly, par: par, maths: maths, mixte: mixte, niveauClasse: niveauClasse, visible: visible, publie: publie, ouvertureSerie: ouvertureSerie, classeSession: classeSession, codeAccesTP: codeAccesTP, tpFerme: tpFerme, tpNoteFigee: tpNoteFigee, noteTP: noteTP, accesTemporaire: accesTemporaire, ouvrirTemporaire: ouvrirTemporaire, reprendreTemporaire: reprendreTemporaire, minuteurAcces: minuteurAcces, couleurs: couleurs, bilanCouleurs: bilanCouleurs, pastilles: pastilles, vumetre: vumetre
    };
})();
