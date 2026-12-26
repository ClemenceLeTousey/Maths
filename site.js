/* Mode démonstration (23/12/2026) : compte prof fictif pour qu'un collègue teste le site (espace-eleve/demo.js).
   On y entre avec le mot de passe prof « Gibbs » (espace-eleve/prof.html) ou le compte élève 2A-GIBBS / Gibbs :
   ces identifiants ne partent jamais vers la base, ils basculent ce navigateur en mode démo et rechargent la page.
   En mode démo (localStorage « site-demo » = '1') :
     - le stockage du navigateur est séparé : toute clé est lue et écrite sous « demo:… » (sauf le thème),
       la vraie session et les données de la professeure restent intactes ;
     - aucun appel à Supabase : demo.js répond à la place de la base, avec des classes et des élèves fictifs.
   Ce bloc doit rester le PREMIER de site.js (avant toute lecture du stockage ou appel à la base). */
(function () {
    var MDP_PROF = 'Gibbs', ELEVE = '2A-GIBBS', MDP_ELEVE = 'Gibbs';
    var src = document.currentScript ? document.currentScript.src : '';
    var racine = src.replace(/site\.js(\?.*)?$/, '');
    var S = Storage.prototype, brut = { getItem: S.getItem, setItem: S.setItem, removeItem: S.removeItem };
    var demo = false;
    try { demo = brut.getItem.call(localStorage, 'site-demo') === '1'; } catch (e) {}
    var origine = window.fetch;
    if (!demo) {
        if (!origine) return;
        window.fetch = function (url, o) {
            try {
                var u = String(url && url.url || url);
                if (/\/rest\/v1\/rpc\//.test(u) && o && typeof o.body === 'string') {
                    var a = JSON.parse(o.body), nom = u.split('/rpc/')[1];
                    var prof = /^prof_/.test(nom) && a.p_mdp === MDP_PROF;
                    var eleve = nom === 'connexion' && String(a.p_code || '').trim().toUpperCase() === ELEVE && a.p_mdp === MDP_ELEVE;
                    if (prof || eleve) {
                        brut.setItem.call(localStorage, 'site-demo', '1');
                        if (prof) brut.setItem.call(sessionStorage, 'demo:interactif-prof', MDP_PROF);
                        else brut.setItem.call(localStorage, 'demo:interactif-session', JSON.stringify({ jeton: 'demo-eleve', code: ELEVE, classe: '2A', genre: null }));
                        location.reload();
                        return new Promise(function () {});
                    }
                }
            } catch (e) {}
            return origine.apply(this, arguments);
        };
        return;
    }
    // Mode démo : stockage séparé…
    var LIBRES = { 'site-demo': 1, 'site-maths-theme': 1 };
    function cle(k) { k = String(k); return LIBRES[k] || k.indexOf('demo:') === 0 ? k : 'demo:' + k; }
    S.getItem = function (k) { return brut.getItem.call(this, cle(k)); };
    S.setItem = function (k, v) { return brut.setItem.call(this, cle(k), v); };
    S.removeItem = function (k) { return brut.removeItem.call(this, cle(k)); };
    window.SITE_DEMO_STOCKAGE = brut;
    // … et aucun appel à Supabase : demo.js répond (chargé juste après ce script)
    window.fetch = function (url, o) {
        var u = String(url && url.url || url);
        if (!/supabase\.co\//.test(u)) return origine.apply(this, arguments);
        return new Promise(function (ok) {
            (function attendre() { if (window.SITE_DEMO_RPC) ok(window.SITE_DEMO_RPC(u, o)); else setTimeout(attendre, 20); })();
        });
    };
    if (racine) document.write('<script src="' + racine + 'espace-eleve/demo.js?v=20261223"><\/script>');
})();

/* Raccourci caché : Maj + clic sur l'étiquette « Cours » ouvre la version élève du cours
   (adresse dans l'attribut data-eleve). Le lien visible mène à la version complète. */
document.addEventListener('click', function (e) {
    var etiquette = e.target.closest && e.target.closest('.type-cours[data-eleve]');
    if (!etiquette || !e.shiftKey) return;
    e.preventDefault();
    window.open(etiquette.dataset.eleve, '_blank', 'noopener');
});

/* Lien de visite : ?visite=VISITE-XXX:motdepasse sur n'importe quelle page du site (accueil compris).
   Connecte tout seul un compte de visite (lien du portfolio DNL pour le jury : VISITE-DNL), comme le
   formulaire de l'espace élève (même session « interactif-session »), puis recharge la page sans le paramètre.
   Réservé aux codes VISITE-… ; ne déconnecte jamais un autre compte déjà connecté.
   Couper l'accès : changer le mot de passe du compte (Site - Coulisses/Comptes/…/compte-VISITE-DNL.sql). */
(function () {
    var m = /[?&]visite=([^&#]*)/.exec(location.search);
    if (!m) return;
    var p = decodeURIComponent(m[1]), i = p.indexOf(':');
    var code = p.slice(0, i).toUpperCase(), mdp = p.slice(i + 1);
    var recherche = location.search.replace(/([?&])visite=[^&#]*&?/, '$1').replace(/[?&]$/, '');
    var propre = location.pathname + recherche + location.hash;
    var s = null;
    try { s = JSON.parse(localStorage.getItem('interactif-session')); } catch (e) {}
    try { history.replaceState(null, '', propre); } catch (e) {}   // le mot de passe ne reste pas dans la barre d'adresse
    if (i < 1 || !/^VISITE-[A-Z0-9-]+$/.test(code) || (s && s.jeton)) return;
    var BASE = 'https://cxpupcwsafrfxdlgytwh.supabase.co', CLE = 'sb_publishable_ryT5LKm_TWnjc9u1fxqShA_s-jmtT34';
    fetch(BASE + '/rest/v1/rpc/connexion', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CLE },
        body: JSON.stringify({ p_code: code, p_mdp: mdp }) })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (x) {
            if (!x || !x.jeton) return;
            localStorage.setItem('interactif-session', JSON.stringify(x));
            localStorage.setItem('interactif-derniere-connexion', JSON.stringify(new Date().toISOString()));
            location.replace(propre);
        }).catch(function () {});
})();

/* Thème clair par défaut ; bouton « Sombre / Clair » sur ordinateur.
   Sur les écrans tactiles (téléphones, tablettes), c'est le réglage de l'appareil qui décide
   (voir style.css), donc pas de bouton. */
(function () {
    var tactile = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (tactile) return;

    var cle = 'site-maths-theme';
    var racine = document.documentElement;

    try {
        if (localStorage.getItem(cle) === 'dark') racine.dataset.theme = 'dark';
        else localStorage.setItem(cle, 'light');   // les pages des séries d'automatismes suivent ce choix
    } catch (e) {}

    document.addEventListener('DOMContentLoaded', function () {
        var menu = document.querySelector('.nav-links');
        if (!menu) return;

        var bouton = document.createElement('button');
        bouton.type = 'button';
        bouton.className = 'theme-toggle theme-icone';   // icône seule dans la barre (le mot reste pour les lecteurs d'écran et en vue épurée)
        var LUNE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
        var SOLEIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>';

        function afficher() {
            var sombre = racine.dataset.theme === 'dark';
            bouton.innerHTML = (sombre ? SOLEIL : LUNE) + '<span class="theme-mot">' + (sombre ? 'Thème clair' : 'Thème sombre') + '</span>';
            bouton.setAttribute('aria-pressed', sombre ? 'true' : 'false');
            bouton.title = sombre ? 'Passer en thème clair' : 'Passer en thème sombre';
        }

        bouton.addEventListener('click', function () {
            var sombre = racine.dataset.theme !== 'dark';
            if (sombre) racine.dataset.theme = 'dark';
            else delete racine.dataset.theme;
            try { localStorage.setItem(cle, sombre ? 'dark' : 'light'); } catch (e) {}
            afficher();
        });

        afficher();
        var li = document.createElement('li');
        li.appendChild(bouton);
        menu.appendChild(li);
    });
})();

/* Titre « au stylo » : capitales à l'encre bleu Bic (filtre SVG : léger tremblé et encre plus ou moins chargée),
   accent du É dessiné en vecteur, lettres qui s'écrivent l'une après l'autre au chargement. */
(function () {
    var NS = 'http://www.w3.org/2000/svg';

    function filtreStylo() {
        if (document.getElementById('stylo')) return;
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('width', '0');
        svg.setAttribute('height', '0');
        svg.setAttribute('aria-hidden', 'true');
        svg.style.position = 'absolute';
        svg.innerHTML =
            '<filter id="stylo" x="-5%" y="-30%" width="110%" height="160%">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="1" seed="3" result="tremble"/>' +
            '<feDisplacementMap in="SourceGraphic" in2="tremble" scale="0.8" xChannelSelector="R" yChannelSelector="G" result="trait"/>' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.05 0.11" numOctaves="2" seed="11" result="encre"/>' +
            '<feColorMatrix in="encre" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.1 0 0 0 0.3" result="charge"/>' +
            '<feComposite in="trait" in2="charge" operator="in"/>' +
            '</filter>';
        document.body.appendChild(svg);
    }

    function vecteur(lettre, h) {
        var cs = getComputedStyle(h);
        var fs = parseFloat(cs.fontSize);
        var ctx = document.createElement('canvas').getContext('2d');
        ctx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        var m = ctx.measureText('E');
        var W = lettre.offsetWidth, H = lettre.offsetHeight;
        var base = lettre.querySelector('.base').offsetTop;
        var L = -m.actualBoundingBoxLeft, R = m.actualBoundingBoxRight;
        var T = base - m.actualBoundingBoxAscent, w = R - L;
        var x1 = L + w * 0.05, y1 = T - fs * 0.05, x2 = L + w, y2 = T - fs * 0.3;
        var a = Math.atan2(y2 - y1, x2 - x1), t = fs * 0.15, ep = Math.max(1.2, fs * 0.03);
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('width', W);
        svg.setAttribute('height', H);
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        // un seul trait de stylo
        [[0, 0, 1]].forEach(function (v) {
            var dx = v[0], dy = v[1];
            var p1 = (x2 - t * Math.cos(a - 0.45) + dx) + ' ' + (y2 - t * Math.sin(a - 0.45) + dy);
            var p2 = (x2 - t * Math.cos(a + 0.45) + dx) + ' ' + (y2 - t * Math.sin(a + 0.45) + dy);
            var p = document.createElementNS(NS, 'path');
            p.setAttribute('d', 'M' + (x1 + dx) + ' ' + (y1 + dy) + ' L' + (x2 + dx) + ' ' + (y2 + dy) +
                ' M' + p1 + ' L' + (x2 + dx) + ' ' + (y2 + dy) + ' L' + p2);
            p.setAttribute('stroke-width', ep);
            p.setAttribute('opacity', v[2]);
            svg.appendChild(p);
        });
        lettre.appendChild(svg);
    }

    // en mode Matrix, le titre de l'accueil devient « Mathématrix »
    function texteTitre(h) {
        var t = h.dataset.titre || (h.dataset.titre = h.textContent.trim());
        return t === 'Mathématiques' && document.documentElement.classList.contains('matrix') ? 'Mathématrix' : t;
    }

    function crayonner(h) {
        var titre = texteTitre(h), texte = titre.toUpperCase();
        h.setAttribute('aria-label', titre);
        h.classList.add('titre-stylo', 'ecrit');
        h.textContent = '';
        var accents = [], rang = 0;
        texte.split(' ').forEach(function (mot, i) {
            if (i > 0) h.appendChild(document.createTextNode(' '));
            var m = document.createElement('span');
            m.style.whiteSpace = 'nowrap';
            m.setAttribute('aria-hidden', 'true');
            Array.from(mot).forEach(function (ch) {
                var l = document.createElement('span');
                l.className = 'l';
                l.style.animationDelay = (rang++ * 0.07) + 's';
                l.textContent = ch === 'É' ? 'E' : ch;
                l.dataset.min = ch.toLowerCase();          // mode Halloween : titre en minuscules (style.css)
                var b = document.createElement('i');
                b.className = 'base';
                l.appendChild(b);
                m.appendChild(l);
                if (ch === 'É') accents.push(l);
            });
            h.appendChild(m);
        });
        var fini = function () { accents.forEach(function (l) { vecteur(l, h); }); };
        if (document.fonts && document.fonts.load) {
            document.fonts.load('1em "Architects Daughter"').then(fini, fini);
        } else {
            fini();
        }
    }

    /* Titre « étiquette » (05/12/2026), en mode classique seulement (style.css, « TITRES ÉTIQUETTE ») :
       pas de bandeau ni de stylo ; le sous-titre devient une petite ligne en capitales au-dessus du titre
       et ses liens (Jour 1 · Jour 2…) passent sous le titre. Ici, on range seulement le sous-titre en morceaux
       (sans rien changer à son affichage dans les modes Matrix, BTTF, Halloween et Noël, qui gardent le bandeau) :
       <p><span.etiquette>texte</span><span.etiquette-sep> · </span><span.etiquette-liens>liens</span></p>,
       avec « semaine » dans <span.mot-semaine>, masqué en mode classique pour tenir sur téléphone. */
    var MODES_TITRE_STYLO = ['matrix', 'futur', 'halloween', 'noel'];
    function modeClassique() {
        var r = document.documentElement.classList;
        return !MODES_TITRE_STYLO.some(function (m) { return r.contains(m); });
    }
    function preparerEtiquette() {
        var header = document.querySelector('body > header');
        if (!header || document.body.classList.contains('sans-bandeau')) return;
        var chemin = decodeURIComponent(location.pathname).toLowerCase();
        var classe = /premiere/.test(chemin) ? 'premiere' : /terminale|tst2s/.test(chemin) ? 'tst2s' : /seconde/.test(chemin) ? 'seconde' : '';
        header.classList.add('titre-etiquette');
        if (classe) header.dataset.classe = classe;
        var p = header.querySelector(':scope > p');
        if (!p || p.querySelector('.etiquette')) return;
        var noeuds = Array.from(p.childNodes);
        var i = noeuds.findIndex(function (n) { return n.nodeType === 1 && (n.matches('a') || n.querySelector('a')); });
        var texte = document.createElement('span'), liens = null, sep = null;
        texte.className = 'etiquette';
        noeuds.slice(0, i < 0 ? noeuds.length : i).forEach(function (n) { texte.appendChild(n); });
        if (i >= 0) {
            liens = document.createElement('span');
            liens.className = 'etiquette-liens';
            noeuds.slice(i).forEach(function (n) { liens.appendChild(n); });
            var fin = texte.lastChild, m = fin && fin.nodeType === 3 && fin.data.match(/\s*·\s*$/);
            if (m) {
                fin.data = fin.data.slice(0, m.index);
                sep = document.createElement('span');
                sep.className = 'etiquette-sep';
                sep.textContent = m[0];
            }
        }
        Array.from(texte.childNodes).forEach(function (n) {
            var m = n.nodeType === 3 && n.data.match(/\bsemaine\s+/i);
            if (!m) return;
            var apres = n.splitText(m.index), reste = apres.splitText(m[0].length), mot = document.createElement('span');
            mot.className = 'mot-semaine';
            mot.textContent = apres.data;
            apres.replaceWith(mot);
            void reste;
        });
        if (!texte.textContent.trim()) texte.classList.add('vide');
        p.appendChild(texte);
        if (sep) p.appendChild(sep);
        if (liens) p.appendChild(liens);
    }

    document.addEventListener('DOMContentLoaded', function () {
        preparerEtiquette();
        var titres = document.querySelectorAll('header h1');
        if (!titres.length) return;
        filtreStylo();
        // titre étiquette en mode classique : texte normal ; dans les autres modes : titre au stylo, comme avant
        function appliquer() {
            titres.forEach(function (h) {
                var etiquette = h.closest('header.titre-etiquette') && modeClassique();
                if (etiquette && h.classList.contains('titre-stylo')) {
                    h.textContent = texteTitre(h);
                    h.classList.remove('titre-stylo', 'ecrit');
                    h.removeAttribute('aria-label');
                } else if (!etiquette && !h.classList.contains('titre-stylo')) {
                    crayonner(h);
                }
            });
        }
        appliquer();
        new MutationObserver(appliquer).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    });

    // appelé par le mode Matrix : réécrit le titre avec son nouveau nom
    window.recrayonnerTitres = function () {
        document.querySelectorAll('.titre-stylo').forEach(function (h) {
            if (texteTitre(h) !== h.getAttribute('aria-label')) crayonner(h);
        });
    };
})();

/* Effets cachés dans le logo (les quatre ronds de la ligne) :
   bleu = le titre se réécrit, vert = mode Matrix, violet = mode Retour vers le futur, orange = mode Halloween
   (en mode Halloween, cliquer sur un fantôme ouvre un Pac-Man : pacman.js) ou, en décembre, boule = mode Noël
   (cliquer sur un grand flocon de von Koch affiche une bulle ; cliquer sur le traîneau qui traverse le ciel
   ouvre le jeu « La tournée des nombres » : traineau.js). */
(function () {
    var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Mode Halloween (citrouille, Pac-Man…) : mettre true pour le remettre en ligne (prévu le 31 octobre).
       À false, la citrouille du logo disparaît et le mode ne peut pas s'activer ; tout le code reste en place. */
    var HALLOWEEN_EN_LIGNE = false;

    /* Mode Noël (boule de Noël à la place de la citrouille, quand le mode Halloween est hors ligne).
       NOEL_EN_LIGNE : 'auto' = en ligne tout seul du 28 novembre au 6 janvier ; true = toujours ; false = jamais.
       Coupé le 26/12/2026 : remettre 'auto' (ici et dans barre.js) pour Noël 2027 ; tout le code reste en place.
       Ce réglage commande aussi le lien et la page du calendrier de l'Avent.
       Aperçu avant la date (sauf si false) : ajouter ?noel à l'adresse d'une page (retenu sur cet appareil, ?noel=0 pour l'oublier).
       Même réglage dans barre.js. */
    var NOEL_EN_LIGNE = false;
    function noelEnLigne() {
        if (NOEL_EN_LIGNE === false) return false;
        try {
            var q = location.search.match(/[?&]noel(=([^&]*))?/);
            if (q) localStorage.setItem('site-maths-apercu-noel', q[2] === '0' ? '' : '1');
            if (localStorage.getItem('site-maths-apercu-noel')) return true;
        } catch (e) {}
        if (NOEL_EN_LIGNE !== 'auto') return NOEL_EN_LIGNE;
        var d = new Date();
        return (d.getMonth() === 10 && d.getDate() >= 28) || d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
    }
    var NOEL = !HALLOWEEN_EN_LIGNE && noelEnLigne();
    window.noelEnLigne = noelEnLigne();       // lu plus bas (lien du calendrier) et par calendrier-avent.html

    if (!HALLOWEEN_EN_LIGNE) {
        document.documentElement.classList.add(NOEL ? 'avec-noel' : 'sans-halloween');
        document.addEventListener('DOMContentLoaded', function () {
            document.querySelectorAll('.logo-ligne button[data-effet="halloween"]').forEach(function (b) {
                if (!NOEL) { b.remove(); return; }
                b.dataset.effet = 'noel';
                b.title = 'Mode Noël';
            });
        });
    }

    function reecrire() {
        document.querySelectorAll('.titre-stylo').forEach(function (h) {
            h.classList.remove('ecrit');
            void h.offsetWidth;              // relance l'animation
            h.classList.add('ecrit');
        });
    }

    /* Vert : mode Matrix — tout passe en vert terminal avec une pluie de chiffres et de symboles maths */
    var pluie = null;
    function matrix() {
        if (document.documentElement.classList.toggle('matrix')) demarrerPluie();
        else arreterPluie();
        if (window.recrayonnerTitres) window.recrayonnerTitres();
    }
    function demarrerPluie() {
        var racine = document.documentElement;
        {
            var c = document.createElement('canvas');
            c.className = 'effet-canvas effet-matrix';
            document.body.appendChild(c);
            var ctx = c.getContext('2d');
            var taille = 16, colonnes, gouttes;
            var car = '01234567890123456789+−×÷=≠≈<>≤≥±πΣ√∞∫Δ∂θλφ∈∀∃ℝℕ%';
            function dimension() {
                c.width = innerWidth; c.height = innerHeight;
                colonnes = Math.ceil(innerWidth / taille);
                gouttes = Array.from({ length: colonnes }, function () { return Math.random() * innerHeight / taille; });
                ctx.fillStyle = '#000'; ctx.fillRect(0, 0, c.width, c.height);
            }
            dimension();
            window.addEventListener('resize', dimension);
            var dernier = 0;
            function image(now) {
                if (!racine.classList.contains('matrix')) return;
                pluie = requestAnimationFrame(image);
                if (now - dernier < 50) return;
                dernier = now;
                ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
                ctx.fillRect(0, 0, c.width, c.height);
                ctx.font = taille + 'px "JetBrains Mono", monospace';
                for (var i = 0; i < colonnes; i++) {
                    var y = gouttes[i] * taille;
                    ctx.fillStyle = Math.random() < 0.06 ? '#d8ffe2' : '#1fe05a';
                    ctx.fillText(car[Math.floor(Math.random() * car.length)], i * taille, y);
                    if (y > c.height && Math.random() > 0.975) gouttes[i] = 0;
                    gouttes[i]++;
                }
            }
            if (!calme) pluie = requestAnimationFrame(image);
            c._quitter = function () { window.removeEventListener('resize', dimension); };
        }
    }
    function arreterPluie() {
        {
            cancelAnimationFrame(pluie);
            document.querySelectorAll('.effet-matrix').forEach(function (c) { if (c._quitter) c._quitter(); c.remove(); });
        }
    }

    /* Violet : mode Retour vers le futur — tableau de bord en inox.
       Sur l'accueil, au démarrage : seuls restent le titre, les « time circuits », le compteur qui monte à 88,
       l'éclair et les deux traînées de feu ; quand les flammes s'éteignent, les time circuits disparaissent
       et les trois menus (Seconde, Première, TST2S) apparaissent en fondu. */
    var MOIS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    var horloge = null;

    function date88(d) {
        var deux = function (n) { return (n < 10 ? '0' : '') + n; };
        return MOIS[d.getMonth()] + ' ' + deux(d.getDate()) + ' ' + d.getFullYear() + ' ' + deux(d.getHours()) + ':' + deux(d.getMinutes());
    }

    function accueil() {
        var ici = location.href.split(/[?#]/)[0];
        return ici === BASE || ici === BASE + 'index.html';
    }

    function futur() {
        var racine = document.documentElement;
        if (racine.classList.toggle('futur')) {
            racine.classList.toggle('futur-accueil', accueil());
            // pages sans bandeau : convecteur sur l'accueil, puis la voiture (pas de titre ni de time circuits)
            if (sansBandeau()) { installerConvecteur(); delorean(); return; }
            if (!calme) {
                if (accueil()) { racine.classList.add('futur-intro'); afficherCircuits(); }
                demarrer88();
            } else allumerFlammes(false);
        } else {
            clearInterval(horloge);
            eteindreFlammes();
            arreterDelorean();
            retirerConvecteur();
            racine.classList.remove('futur-accueil', 'futur-intro');
            document.querySelectorAll('.circuits, .effet-futur').forEach(function (e) { e.remove(); });
        }
    }

    // fin du feu : les time circuits s'effacent, puis les trois menus apparaissent en fondu
    function finIntro() {
        var racine = document.documentElement, bloc = document.querySelector('.circuits');
        clearInterval(horloge);
        if (!bloc) { racine.classList.remove('futur-intro'); return; }
        bloc.classList.add('part');
        setTimeout(function () {
            bloc.remove();
            foyers.forEach(function (f) { dimensionner(f); braises(f, f.w); });
            racine.classList.remove('futur-intro');
        }, 700);
    }

    /* Traînées de feu sous le titre et sous le sous-titre : de petites flammes (particules) montent d'une ligne
       de braises et partent vers l'arrière. progressif (après les 88 mph) : le feu court de gauche à droite,
       brûle quelques secondes puis s'éteint ; il ne reste que la ligne de braises. Sinon : braises seules. */
    var foyers = [], animFlammes = null;

    function dimensionner(f) {
        var r = document.createRange();
        r.selectNodeContents(f.elt);
        var texte = r.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
        f.w = Math.max(40, Math.ceil(texte.width) + 12);
        f.c.width = f.w * dpr; f.c.height = f.h * dpr;
        f.c.style.width = f.w + 'px'; f.c.style.height = f.h + 'px';
        f.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // aligné sur le début du texte, quelles que soient les marges du conteneur
        f.c.style.marginLeft = '0px';
        f.c.style.marginLeft = (texte.left - f.c.getBoundingClientRect().left) + 'px';
    }

    function braises(f, lim) {
        var ctx = f.ctx, base = f.h - 4;
        var g = ctx.createLinearGradient(0, 0, f.w, 0);
        g.addColorStop(0, 'rgba(160, 20, 0, 0)');
        g.addColorStop(0.15, '#c41a00');
        g.addColorStop(0.6, '#ff6a00');
        g.addColorStop(1, '#ffe066');
        ctx.globalCompositeOperation = 'source-over';
        ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 8;
        ctx.fillStyle = g;
        ctx.fillRect(0, base - 1, lim, 3);
        ctx.shadowBlur = 0;
    }

    /* Flammes : chaque particule est une petite tache de lumière floue (sprite pré-dessiné), étirée vers le haut,
       dont la couleur suit la température : blanc-jaune à la naissance, puis jaune, orange, rouge, et elle s'éteint. */
    var SPRITES = null;
    function sprites() {
        if (SPRITES) return SPRITES;
        var teintes = [[120, 14, 0], [200, 40, 0], [255, 90, 0], [255, 150, 20], [255, 210, 70], [255, 245, 200]];
        SPRITES = [];
        for (var k = 0; k < 24; k++) {
            var t = k / 23 * (teintes.length - 1), i = Math.min(teintes.length - 2, Math.floor(t)), u = t - i;
            var c = teintes[i].map(function (v, j) { return Math.round(v + (teintes[i + 1][j] - v) * u); });
            var sp = document.createElement('canvas'); sp.width = sp.height = 32;
            var x = sp.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
            g.addColorStop(0, 'rgba(' + c + ', 1)');
            g.addColorStop(0.4, 'rgba(' + c + ', 0.55)');
            g.addColorStop(1, 'rgba(' + c + ', 0)');
            x.fillStyle = g; x.fillRect(0, 0, 32, 32);
            SPRITES.push(sp);
        }
        return SPRITES;
    }

    // intensite : 1 pendant que le feu brûle, puis descend vers 0 (moins de flammes, plus petites)
    function bruler(f, intensite, now) {
        var ctx = f.ctx, lim = f.w * f.front, base = f.h - 4, echelle = f.h / 30, sp = sprites();
        ctx.clearRect(0, 0, f.w, f.h);
        braises(f, lim);
        // nouvelles flammes, plus hautes vers la droite et juste derrière le front (le feu le plus récent)
        var n = Math.round(lim / 22 * intensite);
        for (var i = 0; i < n && f.parts.length < 900; i++) {
            var x = Math.random() * lim, vif = (0.4 + 0.6 * x / f.w) * (0.45 + 0.55 * intensite);
            if (f.front < 1 && lim - x < 40) vif *= 1.4;
            f.parts.push({ x: x, y: base + Math.random() * 2, vx: -0.2 - Math.random() * 0.7, vy: -(0.6 + Math.random() * 1.1) * echelle * vif,
                           v: 1, d: 0.025 + Math.random() * 0.035, r: (2.5 + Math.random() * 3.5) * echelle * vif, ph: Math.random() * 6.3 });
        }
        // quelques étincelles qui s'envolent plus haut
        if (intensite > 0.2 && Math.random() < 0.35 * intensite) {
            f.parts.push({ x: Math.random() * lim, y: base - 2, vx: -0.5 - Math.random(), vy: -(1.5 + Math.random() * 1.5) * echelle,
                           v: 1, d: 0.02 + Math.random() * 0.02, r: 0, ph: 0, etincelle: true });
        }
        ctx.globalCompositeOperation = 'lighter';
        f.parts = f.parts.filter(function (p) {
            p.v -= p.d;
            if (p.v <= 0) return false;
            if (p.etincelle) {
                p.x += p.vx; p.y += p.vy; p.vy += 0.04;
                ctx.fillStyle = 'rgba(255, 220, 120, ' + p.v + ')';
                ctx.fillRect(p.x, p.y, 1.6, 1.6);
                return p.y < f.h;
            }
            // la flamme ondule (turbulence) et monte de moins en moins vite
            p.x += p.vx + Math.sin(now * 0.012 + p.ph) * 0.45 * echelle;
            p.y += p.vy; p.vy *= 0.975;
            var r = p.r * (0.45 + 0.75 * p.v);
            ctx.globalAlpha = Math.min(1, 1.3 * p.v);
            ctx.drawImage(sp[Math.min(23, Math.floor(p.v * 24))], p.x - r, p.y - r * 1.7, 2 * r, 3 * r);
            return true;
        });
        ctx.globalAlpha = 1;
        // l'étincelle qui court devant le feu
        if (f.front < 1) ctx.drawImage(sp[23], lim - 9 * echelle, base - 9 * echelle, 18 * echelle, 18 * echelle);
    }

    function allumerFlammes(progressif, apres) {
        eteindreFlammes();
        var header = document.querySelector('header');
        if (!header) return;
        [[header.querySelector('h1'), 46], [header.querySelector('p'), 30]].forEach(function (cible) {
            if (!cible[0]) return;
            var c = document.createElement('canvas');
            c.className = 'flammes';
            c.setAttribute('aria-hidden', 'true');
            (cible[0].parentNode.classList.contains('titre-retour') ? cible[0].parentNode : cible[0]).after(c);
            var f = { c: c, ctx: c.getContext('2d'), elt: cible[0], h: cible[1], parts: [], front: progressif ? 0 : 1 };
            dimensionner(f);
            foyers.push(f);
        });
        var fixe = function () { foyers.forEach(function (f) { dimensionner(f); braises(f, f.w); }); };
        if (document.fonts) document.fonts.ready.then(function () { if (!animFlammes) fixe(); });
        if (calme || !progressif) { fixe(); return; }
        var t0 = performance.now(), plein = t0 + 700 + 1800, extinction = plein + 1200;
        (function image(now) {
            if (!foyers.length) return;
            var intensite = now < plein ? 1 : Math.max(0, (extinction - now) / (extinction - plein));
            foyers.forEach(function (f) {
                if (f.front < 1) f.front = Math.min(1, (now - t0) / 700);
                bruler(f, intensite, now);
            });
            // plus de flammes : on s'arrête, la ligne de braises reste
            if (!intensite && foyers.every(function (f) { return !f.parts.length; })) {
                animFlammes = null; fixe();
                if (apres) apres();
                return;
            }
            animFlammes = requestAnimationFrame(image);
        })(t0);
    }

    function eteindreFlammes() {
        cancelAnimationFrame(animFlammes);
        animFlammes = null;
        foyers.forEach(function (f) { f.c.remove(); });
        foyers = [];
    }

    window.addEventListener('resize', function () {
        foyers.forEach(function (f) { dimensionner(f); if (!animFlammes) braises(f, f.w); });
    });

    /* ----------------------------------------------------------------------
       Pages sans bandeau (accueil, pages de classe, espace prof) — 05/12/2026.
       Accueil, écran large : un convecteur temporel au centre, une classe au bout de chaque branche du Y.
       Au clic sur le mode : la voiture roule (sur le haut des tuiles de l'accueil, sous la barre ailleurs),
       tremble puis clignote en approchant de 88 mph, la foudre tombe du ciel et elle disparaît ;
       les traces de feu s'allument là où elle aurait continué de rouler et allument les classes au passage
       (Seconde, Première, puis TST2S par le convecteur). Une seule fois : un clic sur le compteur rejoue.
       ---------------------------------------------------------------------- */
    function sansBandeau() { return document.body && document.body.classList.contains('sans-bandeau'); }

    /* La voiture (vue de profil, l'avant à droite) : coupé en inox brossé, portes papillon, persiennes sur la lunette,
       bas de caisse noir, roues à enjoliveurs à turbine, aérations et câbles de la machine à l'arrière.
       Repères utilisés par le code : 230 × 66, roues en x = 52 et 180, sol en y = 64. */
    var VOITURE = '<svg viewBox="0 0 230 66" aria-hidden="true"><defs>' +
        '<linearGradient id="dmc-inox" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e8ed"/><stop offset="0.2" stop-color="#fbfcfd"/><stop offset="0.48" stop-color="#bcc4cc"/><stop offset="0.74" stop-color="#8b949e"/><stop offset="1" stop-color="#666f79"/></linearGradient>' +
        '<linearGradient id="dmc-vitre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5d7184"/><stop offset="0.45" stop-color="#1c2631"/><stop offset="1" stop-color="#0b0f14"/></linearGradient>' +
        '<radialGradient id="dmc-jante" cx="40%" cy="35%"><stop offset="0" stop-color="#f2f4f6"/><stop offset="0.6" stop-color="#a3abb4"/><stop offset="1" stop-color="#5d656e"/></radialGradient>' +
        '<clipPath id="dmc-caisse"><path d="M4,46 L4,34 Q4,31 8,30 L46,27 L60,22 L92,11 L126,11 L158,28 L212,35 Q224,37 225,42 L224,49 Q223,52 219,52 L196,52 A16,16 0 0 0 164,52 L68,52 A16,16 0 0 0 36,52 L10,52 Q4,52 4,46 Z"/></clipPath></defs>' +
        '<ellipse cx="114" cy="63.5" rx="112" ry="2.6" fill="#000" opacity="0.6"/>' +
        '<path d="M4,46 L4,34 Q4,31 8,30 L46,27 L60,22 L92,11 L126,11 L158,28 L212,35 Q224,37 225,42 L224,49 Q223,52 219,52 L196,52 A16,16 0 0 0 164,52 L68,52 A16,16 0 0 0 36,52 L10,52 Q4,52 4,46 Z" fill="url(#dmc-inox)" stroke="#4e565f" stroke-width="0.8"/>' +
        '<g clip-path="url(#dmc-caisse)">' +
            // brossage de l'inox
            [17, 20, 23, 31, 34, 38, 41].map(function (y) { return '<path d="M0,' + y + ' H230" stroke="#fff" stroke-width="0.35" opacity="0.35"/>'; }).join('') +
            '<rect x="0" y="44.5" width="230" height="9" fill="#1d2024"/>' +
            '<path d="M0,44.5 H230" stroke="#4a5058" stroke-width="0.6"/>' +
        '</g>' +
        // ligne de caisse, persiennes, vitre, portes papillon
        '<path d="M8,35.5 L222,40.5" stroke="#7e8790" stroke-width="0.8"/><path d="M8,34.6 L222,39.6" stroke="#fff" stroke-width="0.5" opacity="0.5"/>' +
        '<path d="M60,23 L92,12 L97,15 L66,26.5 Z" fill="#15181b"/>' +
        [0, 1, 2, 3, 4, 5].map(function (i) { var x = 65 + i * 5, y = 24.6 - i * 1.75; return '<path d="M' + x + ',' + y + ' l3.8,2.4" stroke="#8d96a0" stroke-width="0.9"/>'; }).join('') +
        '<path d="M96,14.5 L124,14.5 L150,28 L84,28 Z" fill="url(#dmc-vitre)"/>' +
        '<path d="M108,14.5 L116,14.5 L104,28 L96,28 Z" fill="#fff" opacity="0.12"/>' +
        '<path d="M92,11 L126,11" stroke="#fff" stroke-width="1.1" opacity="0.8"/>' +
        '<path d="M84,28.5 L86,44.5 M151,29 L152.5,44.5" stroke="#5f6770" stroke-width="0.8" fill="none"/>' +
        '<rect x="96" y="31.5" width="7" height="1.6" rx="0.8" fill="#2b2f34"/>' +
        '<path d="M146,25.5 L155,23.8 L156.5,28 L148,28.6 Z" fill="#202326"/>' +
        // capot : ligne de coffre et rainure
        '<path d="M160,29.5 L211,36" stroke="#fff" stroke-width="0.5" opacity="0.6"/>' +
        // feux : arrière (rouge, avec grille), clignotant, phare
        '<rect x="3.5" y="30.5" width="4" height="10" rx="1" fill="#c8141b"/>' +
        '<path d="M3.5,33 H7.5 M3.5,35.5 H7.5 M3.5,38 H7.5" stroke="#3a0a0c" stroke-width="0.7"/>' +
        '<rect x="214" y="40.5" width="5" height="2" fill="#ff9d1c"/>' +
        '<rect x="220.5" y="38" width="4.2" height="2.6" rx="0.6" fill="#fff8d0"/>' +
        // la machine : aérations sur le capot arrière et câble le long du bas de caisse
        '<rect x="12" y="25.5" width="18" height="3.4" rx="1.5" fill="#3a3f45"/><circle cx="16" cy="27.2" r="1.1" fill="#111"/><circle cx="21" cy="27.2" r="1.1" fill="#111"/><circle cx="26" cy="27.2" r="1.1" fill="#111"/>' +
        '<path d="M12,48 Q24,46 34,47.5" stroke="#6a727b" stroke-width="2" fill="none"/><path d="M70,47.6 H160" stroke="#6a727b" stroke-width="1.6"/>' +
        '<path d="M70,47 H160" stroke="#c9d0d6" stroke-width="0.5" opacity="0.7"/>' +
        // roues
        [52, 180].map(function (x) {
            return '<circle cx="' + x + '" cy="52" r="15.5" fill="#0b0c0e"/>' +
                '<circle cx="' + x + '" cy="52" r="12.5" fill="#141517" stroke="#2c2f33" stroke-width="1.2"/>' +
                '<g class="roue"><circle cx="' + x + '" cy="52" r="7.6" fill="url(#dmc-jante)"/>' +
                [0, 60, 120, 180, 240, 300].map(function (a) { return '<path d="M' + x + ',52 L' + (x + 6.8 * Math.cos(a * Math.PI / 180)).toFixed(2) + ',' + (52 + 6.8 * Math.sin(a * Math.PI / 180)).toFixed(2) + '" stroke="#4a525b" stroke-width="1.3"/>'; }).join('') +
                '<circle cx="' + x + '" cy="52" r="2" fill="#2b3036"/></g>';
        }).join('') +
        '</svg>';

    // le boîtier du convecteur : vitre, trois tubes en Y et cœur (les câbles vers les classes sont dans .branches)
    // proportions du vrai : boîtier plus haut que large, fenêtre arrondie, trois tubes à électrodes en Y
    var CONVECTEUR = '<svg viewBox="0 0 148 200" aria-hidden="true">' +
        '<defs><radialGradient id="cv-coeur"><stop offset="0" stop-color="#fff"/><stop offset="0.35" stop-color="#fff3b0"/><stop offset="1" stop-color="#ffb320" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="cv-vitre" cx="50%" cy="55%"><stop offset="0" stop-color="#1f2a35"/><stop offset="1" stop-color="#06080b"/></radialGradient>' +
        '<linearGradient id="cv-acier" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b3bac2"/><stop offset="0.5" stop-color="#7a828b"/><stop offset="1" stop-color="#565d65"/></linearGradient>' +
        '<linearGradient id="cv-cuivre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4a1c"/><stop offset="0.5" stop-color="#e0a15a"/><stop offset="1" stop-color="#7a4a1c"/></linearGradient>' +
        '<filter id="cv-lueur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="f"/><feMerge><feMergeNode in="f"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
        '<clipPath id="cv-fenetre"><rect x="16" y="32" width="116" height="156" rx="12"/></clipPath></defs>' +
        '<rect x="1" y="1" width="146" height="198" rx="8" fill="url(#cv-acier)" stroke="#23272c" stroke-width="2.5"/>' +
        '<circle cx="10" cy="10" r="4" fill="#d6dbe0" stroke="#4a5058"/><circle cx="138" cy="10" r="4" fill="#d6dbe0" stroke="#4a5058"/>' +
        '<circle cx="10" cy="190" r="4" fill="#d6dbe0" stroke="#4a5058"/><circle cx="138" cy="190" r="4" fill="#d6dbe0" stroke="#4a5058"/>' +
        '<rect x="16" y="32" width="116" height="156" rx="12" fill="url(#cv-vitre)" stroke="#1b1e22" stroke-width="3"/>' +
        '<g clip-path="url(#cv-fenetre)">' +
        '<text x="74" y="44" text-anchor="middle" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" font-size="5" letter-spacing="0.3" fill="#d8261c">DISCONNECT CAPACITOR DRIVE</text>' +
        '<text x="74" y="50.5" text-anchor="middle" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" font-size="5" letter-spacing="0.3" fill="#d8261c">BEFORE OPENING</text>' +
        [['M38,64 L74,122', 38, 64], ['M110,64 L74,122', 110, 64], ['M74,174 L74,122', 74, 174]].map(function (t, i) {
            return '<path d="' + t[0] + '" stroke="#ffe9a0" stroke-width="9" stroke-linecap="round" opacity="0.25"/>' +
                '<path class="flux vite b' + (i + 1) + '" d="' + t[0] + '" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="7 9" filter="url(#cv-lueur)"/>' +
                '<circle cx="' + t[1] + '" cy="' + t[2] + '" r="6.5" fill="url(#cv-cuivre)" stroke="#3a2410" stroke-width="1"/>' +
                '<circle cx="' + t[1] + '" cy="' + t[2] + '" r="2.4" fill="#2a1a0c"/>';
        }).join('') +
        '<circle class="coeur" cx="74" cy="122" r="24" fill="url(#cv-coeur)"/>' +
        '<path d="M16,32 L84,32 L16,110 Z" fill="rgba(255,255,255,.07)"/></g>' +
        '<g transform="rotate(-1.5 74 16)"><rect x="22" y="7" width="104" height="17" rx="1.5" fill="#17191c"/>' +
        '<rect x="22" y="7" width="104" height="6" rx="1.5" fill="#fff" opacity="0.08"/>' +
        '<text x="74" y="19.6" text-anchor="middle" font-family="Arial Narrow, Helvetica Neue, Arial, sans-serif" font-weight="700" font-size="9" letter-spacing="1.6" fill="#f2f2f2" stroke="#000" stroke-width="0.3">CONVECTEUR</text></g></svg>';

    /* Mode BTTF en travaux (05/12/2026) : pour les élèves, le mode ne s'active pas ; le bouton affiche seulement
       un convecteur qui clignote et « Style ou mode en travaux » (clic ou Échap pour fermer).
       La version complète n'est jouée que dans le navigateur de la professeure : connexion à l'espace prof
       (ou ?bttf=1 ; ?bttf=0 pour voir comme les élèves). Fin des travaux : faire renvoyer true à bttfComplet().
       07/12/2026 : le style élève (Dymo, vumètre des strikes) est prêt dans interactif.css, mais le mode RESTE en travaux pour les élèves. */
    function bttfComplet() {
        try {
            var q = location.search.match(/[?&]bttf=([01])/);
            if (q) localStorage.setItem('site-maths-bttf-complet', q[1]);
            var v = localStorage.getItem('site-maths-bttf-complet');
            if (v === '0') return false;
            // mode professeure (espace prof connecté dans cet onglet) : version complète, même si un compte élève est resté connecté
            if (sessionStorage.getItem('interactif-prof')) return true;
            // élève connecté(e) (ELEVE-2NDE compris) : toujours « en travaux », même dans le navigateur de la professeure (06/12/2026)
            var s = null;
            try { s = JSON.parse(localStorage.getItem('interactif-session')); } catch (e) {}
            if (s && s.code && !q) return false;
            return v === '1' || !!sessionStorage.getItem('interactif-prof');
        } catch (e) { return false; }
    }
    function afficherTravaux() {
        if (document.querySelector('.travaux-mode')) return;
        var f = document.createElement('div');
        f.className = 'travaux-mode';
        f.setAttribute('role', 'dialog');
        f.setAttribute('aria-label', 'Style ou mode en travaux');
        // étiquette Dymo (lettres embossées un peu de travers) + clin d'œil au film
        var dymo = 'EN TRAVAUX'.split('').map(function (l, i) {
            return l === ' ' ? '<span class="espace"> </span>' : '<span style="--dy:' + [0, -0.6, 0.5, -0.3, 0.7, -0.5, 0.2, -0.7, 0.4][i % 9] + 'px">' + l + '</span>';
        }).join('');
        f.innerHTML = '<div class="convecteur-seul" aria-hidden="true">' + CONVECTEUR + '</div>' +
            '<span class="dymo-travaux" aria-hidden="true">' + dymo + '</span>' +
            '<p class="travaux-phrase">Ce mode n\'existe pas encore… à cette époque.</p>' +
            '<p class="travaux-futur">Revenez dans le futur</p>';
        function fermer() { f.remove(); document.removeEventListener('keydown', echap); }
        function echap(e) { if (e.key === 'Escape') fermer(); }
        f.addEventListener('click', fermer);
        document.addEventListener('keydown', echap);
        document.body.appendChild(f);
    }

    var conv = null;      // { grille, boite, svg, obs }

    function cartesAccueil() {
        var g = document.querySelector('.grid-classes');
        if (!g) return null;
        return { grille: g, seconde: g.querySelector('.classe-seconde'), premiere: g.querySelector('.classe-premiere'), tst2s: g.querySelector('.classe-tst2s') };
    }

    function installerConvecteur() {
        if (conv || !accueil() || !sansBandeau()) return;
        var c = cartesAccueil();
        if (!c || !c.seconde || !c.premiere || !c.tst2s) return;
        var boite = document.createElement('div');
        boite.className = 'convecteur';
        boite.innerHTML = CONVECTEUR;
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'branches');
        svg.setAttribute('aria-hidden', 'true');
        c.grille.appendChild(boite);
        c.grille.insertBefore(svg, c.grille.firstChild);
        // des tuiles réduites au bout des branches ; un clic déploie le menu de la classe sous le Y
        var menus = { seconde: c.seconde.closest('.class-column') || c.seconde, premiere: c.premiere, tst2s: c.tst2s };
        var tuiles = {};
        [['seconde', '2nde', 'Seconde'], ['premiere', '1re', 'Première'], ['tst2s', 'Tle', 'Terminale']].forEach(function (t) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'class-card tuile-classe tuile-' + t[0];
            b.style.setProperty('--c', 'var(--c-' + t[0] + ')');
            b.setAttribute('aria-expanded', 'false');
            // étiquette Dymo : chaque lettre embossée un peu de travers, comme à la pince
            var dymo = t[2].toUpperCase().split('').map(function (l, i) {
                return '<span style="--dy:' + [0, -0.6, 0.5, -0.3, 0.7, -0.5, 0.2, -0.7, 0.4][i % 9] + 'px">' + l + '</span>';
            }).join('');
            b.setAttribute('aria-label', t[2]);
            b.innerHTML = '<span class="dymo" aria-hidden="true">' + dymo + '</span><span class="tuile-fleche" aria-hidden="true">▾</span>';
            b.addEventListener('click', function () {
                var ouvrir = !menus[t[0]].classList.contains('deployee');
                Object.keys(menus).forEach(function (k) {
                    menus[k].classList.toggle('deployee', ouvrir && k === t[0]);
                    tuiles[k].setAttribute('aria-expanded', String(ouvrir && k === t[0]));
                });
            });
            tuiles[t[0]] = b;
            c.grille.appendChild(b);
        });
        conv = { grille: c.grille, boite: boite, svg: svg, c: tuiles, menus: menus };
        var obs = window.ResizeObserver ? new ResizeObserver(function () { tracerBranches(); redessinerScene(); }) : null;
        if (obs) { obs.observe(c.grille); [tuiles.seconde, tuiles.premiere, tuiles.tst2s].forEach(function (e) { obs.observe(e); }); }
        conv.obs = obs;
        window.addEventListener('resize', tracerBranches);
        tracerBranches();
    }

    function convecteurVisible() { return conv && conv.boite.offsetParent !== null && conv.boite.offsetWidth > 0; }

    // les trois câbles, du coin intérieur de chaque tuile jusqu'au cœur du convecteur
    function tracerBranches() {
        if (!conv) return;
        var g = conv.grille.getBoundingClientRect(), W = conv.grille.offsetWidth, H = conv.grille.offsetHeight;
        conv.svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        if (!convecteurVisible()) { conv.svg.innerHTML = ''; return; }
        var b = conv.boite.getBoundingClientRect(), s = b.width / 148;
        var cx = b.left - g.left + 74 * s, cy = b.top - g.top + 122 * s;
        var r1 = conv.c.seconde.getBoundingClientRect(), r2 = conv.c.premiere.getBoundingClientRect(), r3 = conv.c.tst2s.getBoundingClientRect();
        // chaque câble part du milieu de sa tuile (caché dessous) et rejoint le cœur
        var bouts = [
            [(r1.left + r1.right) / 2 - g.left, (r1.top + r1.bottom) / 2 - g.top, 'var(--c-seconde)', 'b1'],
            [(r2.left + r2.right) / 2 - g.left, (r2.top + r2.bottom) / 2 - g.top, 'var(--c-premiere)', 'b2'],
            [cx, (r3.top + r3.bottom) / 2 - g.top, 'var(--c-tst2s)', 'b3']
        ];
        conv.svg.innerHTML = bouts.map(function (p) {
            var d = 'M' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ' L' + cx.toFixed(1) + ',' + cy.toFixed(1);
            return '<path d="' + d + '" stroke="#16191c" stroke-width="20" stroke-linecap="round"/>' +
                '<path d="' + d + '" stroke="#3b4148" stroke-width="14" stroke-dasharray="3 4"/>' +
                '<path d="' + d + '" stroke="' + p[2] + '" stroke-width="5" opacity="0.45"/>' +
                '<path class="flux ' + p[3] + '" d="' + d + '" stroke="#fff6d8" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="5 15" style="filter: drop-shadow(0 0 3px #fff3b0)"/>';
        }).join('');
    }

    function retirerConvecteur() {
        if (!conv) return;
        if (conv.obs) conv.obs.disconnect();
        window.removeEventListener('resize', tracerBranches);
        conv.boite.remove(); conv.svg.remove();
        Object.keys(conv.c).forEach(function (k) { conv.c[k].remove(); conv.menus[k].classList.remove('deployee'); });
        conv = null;
    }

    /* La route : le haut des tuiles sur l'accueil, le haut du contenu ailleurs */
    var dmc = null;       // { scene, canvas, ctx, voiture, compteur, anim, ... }

    function route() {
        var g = accueil() && document.querySelector('.grid-classes');
        if (g) { var r = g.getBoundingClientRect(); return { y: r.top + scrollY, gauche: r.left + scrollX, droite: r.right + scrollX }; }
        // ailleurs : juste sous la barre ; le feu s'y éteint complètement, pour ne pas rester sur le texte
        var nav = document.querySelector('.navbar'), m = document.querySelector('main') || document.body, rm = m.getBoundingClientRect();
        return { y: (nav ? nav.getBoundingClientRect().bottom + scrollY : 0) + 52, gauche: rm.left + scrollX, droite: rm.right + scrollX };
    }

    function preparerScene() {
        if (dmc) return dmc;
        var scene = document.createElement('div');
        scene.className = 'delorean-scene';
        scene.setAttribute('aria-hidden', 'true');
        scene.innerHTML = '<canvas></canvas><div class="delorean">' + VOITURE + '</div>';
        document.body.appendChild(scene);
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'compteur-88';
        b.title = 'Rejouer le départ à 88 mph';
        b.setAttribute('aria-label', 'Rejouer le départ à 88 mph');
        b.innerHTML = '<span>88</span><small>MPH</small>';
        b.addEventListener('click', function () { delorean(); });
        var g = accueil() && document.querySelector('.grid-classes');
        (g || document.body).appendChild(b);
        dmc = { scene: scene, canvas: scene.querySelector('canvas'), voiture: scene.querySelector('.delorean'), compteur: b,
                vitesse: b.querySelector('span'), traces: [], gerbe: [] };
        dmc.ctx = dmc.canvas.getContext('2d');
        dimensionnerScene();
        window.addEventListener('resize', redessinerScene);
        return dmc;
    }

    function dimensionnerScene() {
        var R = route(), dpr = window.devicePixelRatio || 1, W = document.documentElement.clientWidth, H = Math.ceil(R.y + 30);
        dmc.R = R; dmc.W = W; dmc.H = H;
        dmc.scene.style.height = H + 'px';
        dmc.canvas.width = W * dpr; dmc.canvas.height = H * dpr;
        dmc.canvas.style.width = W + 'px'; dmc.canvas.style.height = H + 'px';
        dmc.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        dmc.voiture.style.top = (R.y - 44.6) + 'px';
        var c = accueil() && cartesAccueil(), L = R.droite - R.gauche;
        dmc.xv = R.gauche + Math.min(260, L * 0.22);
        dmc.fin = R.gauche + L * 0.6;
        if (convecteurVisible()) c = conv.c;   // accueil large : les tuiles au bout des branches
        if (c && c.seconde) {
            // la voiture disparaît au milieu, au-dessus de l'étiquette « Secondes » (Dymo sur la tuile, sinon la carte)
            var et = c.seconde.querySelector('.dymo') || c.seconde, rs = et.getBoundingClientRect();
            if (c.premiere && et !== c.seconde) { var rt = c.seconde.getBoundingClientRect(); rs = { left: rs.left, right: rs.right, rightTuile: rt.right }; }
            dmc.xv = (rs.left + rs.right) / 2 + scrollX - 80;
            // le feu s'arrête vers le premier tiers de Première (côte à côte) ; tuiles en colonne : un peu plus loin
            var rp = c.premiere && c.premiere.getBoundingClientRect();
            dmc.fin = rp && rp.left > (rs.rightTuile || rs.right) ? rp.left + rp.width / 3 + scrollX : R.gauche + L * 0.85;
        }
        dmc.debut = dmc.xv + 36;
        dmc.fin = Math.max(dmc.fin, dmc.debut + 120);
    }

    // après coup (ou en arrivant sur une page) : les classes qui rougeoient (les traits de braises se sont effacés)
    function etatFinal() {
        var d = preparerScene();
        cancelAnimationFrame(d.anim); d.anim = null;
        d.voiture.style.opacity = 0;
        d.vitesse.textContent = '88';
        d.ctx.clearRect(0, 0, d.W, d.H);
        var liste = cartesFeu().map(function (c) { return c.el; });
        if (convecteurVisible()) liste.push(conv.c.tst2s);
        liste.forEach(function (el) { el.classList.remove('feu-vif'); el.classList.add('feu-braise'); });
    }
    // les polices et les images arrivées, la route peut avoir bougé
    window.addEventListener('load', function () { redessinerScene(); tracerBranches(); });

    function redessinerScene() {
        if (!dmc) return;
        dimensionnerScene();
        if (!dmc.anim) etatFinal();
    }

    function braisesRoute(d, y, ep, lim, alpha) {
        if (lim <= d.debut || alpha === 0) return;
        var ctx = d.ctx, g = ctx.createLinearGradient(d.debut, 0, d.fin, 0);
        g.addColorStop(0, 'rgba(160, 20, 0, 0)'); g.addColorStop(0.12, '#c41a00'); g.addColorStop(0.6, '#ff6a00'); g.addColorStop(1, '#ffe066');
        ctx.globalCompositeOperation = 'source-over';
        ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 8; ctx.fillStyle = g;
        ctx.globalAlpha = alpha == null ? 1 : alpha;
        ctx.fillRect(d.debut, y - 1, lim - d.debut, ep);
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }

    // les classes que le feu allume en passant (sur l'accueil large, TST2S s'allume ensuite par le convecteur)
    function cartesFeu() {
        var c = accueil() && cartesAccueil();
        if (!c) return [];
        if (convecteurVisible()) c = conv.c;   // ce sont les tuiles qui s'allument
        var liste = [c.seconde, c.premiere];
        if (!convecteurVisible()) liste.push(c.tst2s);
        return liste.filter(Boolean).map(function (el) {
            var r = el.getBoundingClientRect();
            return { el: el, x: r.left + 40 + scrollX };       // le feu atteint la tuile
        });
    }

    // le moteur des traînées de feu du titre (bruler), le long de la route
    function brulerRoute(d, tr, lim, enCourse, intensite, now, fondu) {
        var ctx = d.ctx, e = tr.ech, larg = lim - d.debut, sp = sprites();
        braisesRoute(d, tr.base, e > 1 ? 3 : 2, lim, fondu);
        var n = Math.round(larg / 22 * intensite * e);
        for (var i = 0; i < n && tr.parts.length < 900; i++) {
            var px = d.debut + Math.random() * larg, vif = (0.4 + 0.6 * (px - d.debut) / (d.fin - d.debut)) * (0.45 + 0.55 * intensite);
            if (enCourse && lim - px < 60) vif *= 1.5;
            tr.parts.push({ x: px, y: tr.base + Math.random() * 2, vx: -0.2 - Math.random() * 0.7, vy: -(0.6 + Math.random() * 1.1) * e * vif * 1.5,
                v: 1, d: 0.025 + Math.random() * 0.035, r: (2.5 + Math.random() * 3.5) * e * vif * 1.5, ph: Math.random() * 6.3 });
        }
        if (intensite > 0.2 && Math.random() < 0.45 * intensite) {
            tr.parts.push({ x: d.debut + Math.random() * larg, y: tr.base - 2, vx: -0.5 - Math.random(), vy: -(1.5 + Math.random() * 1.5) * e * 1.4,
                v: 1, d: 0.02 + Math.random() * 0.02, r: 0, etincelle: true });
        }
        ctx.globalCompositeOperation = 'lighter';
        tr.parts = tr.parts.filter(function (p) {
            p.v -= p.d;
            if (p.v <= 0) return false;
            if (p.etincelle) {
                p.x += p.vx; p.y += p.vy; p.vy += 0.04;
                ctx.fillStyle = 'rgba(255, 220, 120, ' + p.v + ')'; ctx.fillRect(p.x, p.y, 1.6, 1.6);
                return p.y < d.H;
            }
            p.x += p.vx + Math.sin(now * 0.012 + p.ph) * 0.45 * e;
            p.y += p.vy; p.vy *= 0.975;
            var r = p.r * (0.45 + 0.75 * p.v);
            ctx.globalAlpha = Math.min(1, 1.3 * p.v);
            ctx.drawImage(sp[Math.min(23, Math.floor(p.v * 24))], p.x - r, p.y - r * 1.7, 2 * r, 3 * r);
            return true;
        });
        ctx.globalAlpha = 1;
        if (enCourse) ctx.drawImage(sp[23], lim - 12 * e, tr.base - 12 * e, 24 * e, 24 * e);
    }

    // la foudre : un tracé brisé qui tombe du haut de la page, avec des ramifications
    function traceEclair(x1, y1, x2, y2, ecart, prof, out) {
        if (prof === 0) { out.push([x2, y2]); return; }
        var mx = (x1 + x2) / 2 + (Math.random() - 0.5) * ecart, my = (y1 + y2) / 2 + (Math.random() - 0.5) * ecart * 0.25;
        traceEclair(x1, y1, mx, my, ecart / 2, prof - 1, out); traceEclair(mx, my, x2, y2, ecart / 2, prof - 1, out);
    }
    function nouvelEclair(cx, cy) {
        var haut = [cx - 60 + Math.random() * 120, -10], tronc = [haut];
        traceEclair(haut[0], haut[1], cx, cy - 8, Math.min(150, cy * 0.8), 7, tronc);
        var branches = [];
        for (var b = 0; b < 4; b++) {
            var o = tronc[12 + Math.floor(Math.random() * (tronc.length - 50))], br = [o];
            var dir = Math.random() < 0.5 ? -1 : 1, lg = 40 + Math.random() * 90;
            traceEclair(o[0], o[1], o[0] + dir * lg, o[1] + lg * (0.6 + Math.random() * 0.6), 50, 5, br);
            branches.push(br);
        }
        return { tronc: tronc, branches: branches };
    }
    function trait(ctx, pts, large, a) {
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(110, 170, 255, ' + 0.55 * a + ')'; ctx.lineWidth = large * 4; ctx.shadowColor = '#6fb6ff'; ctx.shadowBlur = 28; ctx.stroke();
        ctx.strokeStyle = 'rgba(200, 230, 255, ' + 0.9 * a + ')'; ctx.lineWidth = large * 1.8; ctx.shadowBlur = 10; ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, ' + a + ')'; ctx.lineWidth = large * 0.8; ctx.shadowBlur = 0; ctx.stroke();
    }

    function delorean() {
        var d = preparerScene();
        if (calme) { etatFinal(); return; }
        dimensionnerScene();
        cancelAnimationFrame(d.anim);
        var R = d.R, ctx = d.ctx;
        var DEPART = 200, ARRIVEE = 2500, X0 = R.gauche - 220, XV = d.xv;
        var vitesse = (XV - X0) * 1.9 / (ARRIVEE - DEPART);                    // px/ms au moment de la disparition
        var FEU = ARRIVEE + 50, COURSE = Math.max(900, Math.min(2600, (d.fin - d.debut) / vitesse)), PLEIN = COURSE + 900, EXTINCTION = 1100;
        var cartes = cartesFeu(), etats = cartes.map(function () { return 0; }), convDeclenche = false;
        var FONDU = 500, tFondu = 0, eclair = null, coup = false, blanc = document.createElement('div');
        blanc.className = 'flash-88';
        document.body.appendChild(blanc);
        d.traces = [{ base: R.y - 1, ech: 1.25, parts: [] }, { base: R.y - 9, ech: 0.9, parts: [] }];
        d.gerbe = [];
        cartes.forEach(function (c) { c.el.classList.remove('feu-vif', 'feu-braise'); });
        if (conv) conv.c.tst2s.classList.remove('feu-vif', 'feu-braise');
        d.voiture.style.opacity = 1;
        var t0 = performance.now();

        function image(now) {
            var t = now - t0;
            ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, d.W, d.H);

            // 1. la voiture accélère, tremble, clignote
            var q = Math.max(0, Math.min(1, (t - DEPART) / (ARRIVEE - DEPART)));
            var xv = X0 + (XV - X0) * Math.pow(q, 1.9), visible = t < ARRIVEE;
            var force = visible ? Math.max(0, (q - 0.55) / 0.45) : 0;
            var clignote = force > 0.7 && Math.random() < 0.35 * force;
            d.voiture.style.transform = 'translate(' + (xv + (Math.random() - 0.5) * 3 * force) + 'px, ' + ((Math.random() - 0.5) * 3.5 * force) + 'px) rotate(' + ((Math.random() - 0.5) * 1.6 * force) + 'deg)';
            d.voiture.style.opacity = !visible ? 0 : clignote ? 0.35 : 1;
            d.voiture.style.filter = clignote ? 'brightness(1.9) drop-shadow(0 0 8px #bfe0ff)' : '';
            var mph = Math.min(88, Math.round(88 * Math.pow(q, 0.75)));
            d.vitesse.textContent = (mph < 10 ? '0' : '') + mph;

            // 2. la foudre tombe du ciel sur la voiture, qui disparaît
            var cx = XV + 80, cy = R.y - 22, b = t - ARRIVEE;
            if (b >= -30 && b < 340) {
                if (!eclair) eclair = nouvelEclair(cx, cy);
                var a = Math.max(0, 1 - Math.max(0, b - 60) / 280);
                if (Math.random() < 0.18) a *= 0.4;
                ctx.globalCompositeOperation = 'lighter';
                eclair.branches.forEach(function (br) { trait(ctx, br, 1.1, a * 0.8); });
                trait(ctx, eclair.tronc, 2.6, a);
                var gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, 70);
                gl.addColorStop(0, 'rgba(255, 255, 255, ' + 0.9 * a + ')'); gl.addColorStop(1, 'rgba(120, 180, 255, 0)');
                ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, 70, 0, 7); ctx.fill();
                blanc.style.opacity = (0.42 * a).toFixed(3);
            } else blanc.style.opacity = 0;
            if (b >= 0 && !coup) {
                coup = true;
                for (var n = 0; n < 60; n++) {
                    var an = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 5;
                    d.gerbe.push({ x: cx, y: cy, vx: Math.cos(an) * v * 1.4, vy: Math.sin(an) * v - 2, v: 1, d: 0.015 + Math.random() * 0.025 });
                }
            }
            ctx.globalCompositeOperation = 'lighter';
            d.gerbe = d.gerbe.filter(function (p) {
                p.v -= p.d; if (p.v <= 0) return false;
                p.x += p.vx; p.y += p.vy; p.vy += 0.12;
                ctx.fillStyle = 'rgba(200, 230, 255, ' + p.v + ')'; ctx.fillRect(p.x, p.y, 2, 2);
                return true;
            });

            // 3. le feu part de là où elle a disparu et continue sa route, à sa vitesse
            if (t > FEU) {
                var f = Math.min(1, (t - FEU) / COURSE), lim = d.debut + (d.fin - d.debut) * f;
                var intensite = t < FEU + PLEIN ? 1 : Math.max(0, 1 - (t - FEU - PLEIN) / EXTINCTION);
                var fondu = tFondu ? Math.max(0, 1 - (t - tFondu) / FONDU) : 1;
                d.traces.forEach(function (tr) { brulerRoute(d, tr, lim, f < 1, intensite, now, fondu); });
                cartes.forEach(function (c, k) {
                    var voulu = lim >= Math.max(d.debut, c.x) ? (intensite > 0.35 ? 2 : 1) : 0;
                    if (voulu !== etats[k]) {
                        etats[k] = voulu;
                        c.el.classList.toggle('feu-vif', voulu === 2);
                        c.el.classList.toggle('feu-braise', voulu === 1);
                    }
                });
                // le feu a tout parcouru : le convecteur s'emballe et allume TST2S au bout de sa branche
                if (f >= 1 && !convDeclenche && convecteurVisible()) {
                    convDeclenche = true;
                    conv.grille.classList.add('convecteur-emballe');
                    setTimeout(function () { if (conv) conv.c.tst2s.classList.add('feu-vif'); }, 700);
                    setTimeout(function () {
                        if (!conv) return;
                        conv.grille.classList.remove('convecteur-emballe');
                        conv.c.tst2s.classList.remove('feu-vif'); conv.c.tst2s.classList.add('feu-braise');
                    }, 700 + Math.max(1200, FEU + PLEIN + EXTINCTION - t - 700));
                }
            }

            // les flammes éteintes, les deux traits de braises s'effacent à leur tour
            var eteint = t > FEU + PLEIN + EXTINCTION && !d.gerbe.length && d.traces.every(function (tr) { return !tr.parts.length; });
            if (eteint && !tFondu) tFondu = t;
            var fini = tFondu && t - tFondu >= FONDU;
            if (fini) { blanc.remove(); d.anim = null; etatFinal(); return; }
            d.anim = requestAnimationFrame(image);
        }
        d.anim = requestAnimationFrame(image);
    }

    function arreterDelorean() {
        if (!dmc) return;
        cancelAnimationFrame(dmc.anim);
        window.removeEventListener('resize', redessinerScene);
        dmc.scene.remove(); dmc.compteur.remove();
        dmc = null;
        document.querySelectorAll('.flash-88').forEach(function (e) { e.remove(); });
        document.querySelectorAll('.feu-vif, .feu-braise').forEach(function (e) { e.classList.remove('feu-vif', 'feu-braise'); });
        document.querySelectorAll('.convecteur-emballe').forEach(function (e) { e.classList.remove('convecteur-emballe'); });
    }

    // « Last time departed » = la dernière connexion aux Automatismes sur cet appareil (enregistrée par moteur.js)
    // « Last time departed » : le premier départ de Marty, au parking du Twin Pines Mall
    var DEPART_MARTY = new Date(1985, 9, 26, 1, 35);

    function afficherCircuits() {
        // les écrans ne s'affichent que sur la page d'accueil du site
        if (!accueil()) return;
        var header = document.querySelector('header');
        if (!header || header.querySelector('.circuits')) return;
        var maintenant = new Date();
        // destination : 30 ans plus tard, comme Marty (1985 → 2015)
        var destination = new Date(maintenant);
        destination.setFullYear(destination.getFullYear() + 30);
        var lignes = [
            ['destination', 'Destination time', date88(destination)],
            ['present', 'Present time', date88(maintenant)],
            ['depart', 'Last time departed', date88(DEPART_MARTY)]
        ];
        var bloc = document.createElement('div');
        bloc.className = 'circuits';
        bloc.setAttribute('aria-hidden', 'true');
        lignes.forEach(function (l) {
            var c = document.createElement('div');
            c.className = 'circuit ' + l[0];
            c.innerHTML = '<span class="ecran">' + l[2] + '</span><span class="plaque">' + l[1] + '</span>';
            bloc.appendChild(c);
        });
        header.appendChild(bloc);
        var present = bloc.querySelector('.present .ecran');
        clearInterval(horloge);
        horloge = setInterval(function () { present.textContent = date88(new Date()); }, 10000);
    }

    function demarrer88() {
        var e = document.createElement('div');
        e.className = 'effet-futur';
        e.innerHTML = '<div class="compteur"><span>00</span><small>MPH</small></div><div class="eclair"></div>';
        document.body.appendChild(e);
        // le compteur se place tout à droite de la page, à la hauteur du titre
        var titre = document.querySelector('header h1'), compteur = e.querySelector('.compteur');
        if (titre) {
            var r = document.createRange();
            r.selectNodeContents(titre);
            var t = r.getBoundingClientRect(), cr = compteur.getBoundingClientRect();
            if (t.bottom > 0 && t.top < innerHeight) {
                compteur.style.top = Math.max(8, t.top + (t.height - cr.height) / 2) + 'px';
                compteur.style.bottom = 'auto';
            }
        }
        var aff = e.querySelector('.compteur span'), debut = performance.now();
        (function monter(now) {
            var v = Math.min(88, Math.round(88 * Math.pow(Math.max(0, now - debut) / 1100, 1.6)));
            aff.textContent = (v < 10 ? '0' : '') + v;
            if (v < 88) { requestAnimationFrame(monter); return; }
            e.classList.add('boom');
            if (document.documentElement.classList.contains('futur')) allumerFlammes(true, finIntro);
            setTimeout(function () { e.classList.add('fin'); }, 3000);         // le compteur reste le temps du feu
            setTimeout(function () { e.remove(); }, 3600);
        })(debut);
    }

    /* Orange : mode Halloween — nuit violette et pleine lune, chauves-souris et fantômes qui passent derrière,
       une araignée qui descend de la barre. Au démarrage : coup de tonnerre et nuée de chauves-souris. */
    var nuit = null, lireFantomes = null;
    var SCRIPT = document.currentScript, BASE = SCRIPT ? SCRIPT.src.replace(/site\.js(\?.*)?$/, '') : '';

    // pacman.js : le jeu caché derrière les fantômes, et le plan du labyrinthe dessiné en fond
    function chargerPacman(suite) {
        if (window.pacmanHalloween) { suite(); return; }
        var s = document.querySelector('script[data-pacman]');
        if (!s) {
            s = document.createElement('script');
            s.src = BASE + 'pacman.js';
            s.dataset.pacman = '';
            document.head.appendChild(s);
        }
        s.addEventListener('load', suite);
    }

    function halloween() {
        if (document.documentElement.classList.toggle('halloween')) {
            demarrerNuit();
            if (!calme) nuee();
        } else arreterNuit();
    }

    // silhouette de chauve-souris centrée en (0, 0), envergure 2s ; battement entre -1 et 1
    function chauveSouris(ctx, x, y, s, battement) {
        var f = battement * s * 0.55;
        ctx.save();
        ctx.translate(x, y);
        ctx.beginPath();
        [1, -1].forEach(function (k) {
            ctx.moveTo(0, -s * 0.12);
            ctx.quadraticCurveTo(k * s * 0.5, -s * 0.35 - f * 0.5, k * s, -f);
            ctx.quadraticCurveTo(k * s * 0.82, -f * 0.4 + s * 0.06, k * s * 0.66, s * 0.12 - f * 0.3);
            ctx.quadraticCurveTo(k * s * 0.5, -f * 0.15, k * s * 0.33, s * 0.18 - f * 0.1);
            ctx.quadraticCurveTo(k * s * 0.2, s * 0.06, 0, s * 0.22);
        });
        ctx.ellipse(0, s * 0.02, s * 0.11, s * 0.22, 0, 0, Math.PI * 2);
        // oreilles
        ctx.moveTo(-s * 0.1, -s * 0.12); ctx.lineTo(-s * 0.07, -s * 0.3); ctx.lineTo(-s * 0.02, -s * 0.16);
        ctx.moveTo(s * 0.1, -s * 0.12); ctx.lineTo(s * 0.07, -s * 0.3); ctx.lineTo(s * 0.02, -s * 0.16);
        ctx.fill();
        ctx.restore();
    }

    // petit fantôme (largeur 2r) qui ondule
    function fantome(ctx, x, y, r, t, alpha) {
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#efe9ff';
        ctx.shadowColor = 'rgba(220, 200, 255, 0.8)';
        ctx.shadowBlur = r * 0.8;
        ctx.beginPath();
        ctx.arc(0, 0, r, Math.PI, 0);
        ctx.lineTo(r, r * 1.5);
        for (var i = 0; i < 4; i++) {
            var x1 = r - (i + 0.5) * r / 2, x2 = r - (i + 1) * r / 2;
            ctx.quadraticCurveTo(x1, r * (1.5 + 0.35 * Math.sin(t * 4 + i * 1.7)), x2, r * 1.5);
        }
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#1a0d2b';
        ctx.beginPath();
        ctx.ellipse(-r * 0.35, -r * 0.1, r * 0.14, r * 0.22, 0, 0, Math.PI * 2);
        ctx.ellipse(r * 0.35, -r * 0.1, r * 0.14, r * 0.22, 0, 0, Math.PI * 2);
        ctx.ellipse(0, r * 0.45, r * 0.12, r * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function demarrerNuit() {
        var racine = document.documentElement;
        var c = document.createElement('canvas');
        c.className = 'effet-canvas effet-halloween';
        document.body.appendChild(c);
        var ctx = c.getContext('2d'), w, h, chauves, fantomes, labyrinthe = null;
        function hasard(a, b) { return a + Math.random() * (b - a); }
        function nouvelleChauve(partout) {
            var sens = Math.random() < 0.5 ? 1 : -1;
            return { x: partout ? hasard(0, w) : (sens > 0 ? -40 : w + 40), y: hasard(h * 0.05, h * 0.75), s: hasard(9, 22),
                     v: sens * hasard(0.6, 1.6), p: hasard(0, 6), vp: hasard(0.18, 0.3), o: hasard(0, 6) };
        }
        function nouveauFantome(partout) {
            return { x: hasard(w * 0.05, w * 0.95), y: partout ? hasard(0, h) : h + 60, r: hasard(14, 26),
                     v: hasard(0.25, 0.6), o: hasard(0, 6), a: hasard(0.12, 0.28) };
        }
        function dimension() {
            var dpr = window.devicePixelRatio || 1;
            w = innerWidth; h = innerHeight;
            c.width = w * dpr; c.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var n = Math.max(4, Math.round(w / 160));
            chauves = Array.from({ length: n }, function () { return nouvelleChauve(true); });
            fantomes = Array.from({ length: Math.max(2, Math.round(w / 500)) }, function () { return nouveauFantome(true); });
            dessinerLabyrinthe();
            if (calme) image(0);
        }
        // les murs du labyrinthe de Pac-Man, en néon violet discret, couvrent tout l'écran
        function dessinerLabyrinthe() {
            if (!window.pacmanHalloween) return;
            var plan = window.pacmanHalloween.plan, L = plan[0].length, H = plan.length, dpr = window.devicePixelRatio || 1;
            var T = Math.max(w / L, h / H), x0 = (w - L * T) / 2, y0 = (h - H * T) / 2;
            labyrinthe = document.createElement('canvas');
            labyrinthe.width = w * dpr; labyrinthe.height = h * dpr;
            var m = labyrinthe.getContext('2d');
            m.setTransform(dpr, 0, 0, dpr, 0, 0);
            var mur = function (x, y) { return y < 0 || y >= H || x < 0 || x >= L || plan[y][x] === '#'; };
            m.fillStyle = 'rgba(40, 14, 70, 0.35)';
            m.beginPath();
            for (var y = 0; y < H; y++) for (var x = 0; x < L; x++) {
                if (plan[y][x] !== '#') continue;
                m.rect(x0 + x * T, y0 + y * T, T, T);
            }
            m.fill();
            m.strokeStyle = 'rgba(166, 107, 255, 0.3)';
            m.lineWidth = Math.max(1.5, T / 10);
            m.lineCap = 'round';
            m.shadowColor = 'rgba(166, 107, 255, 0.6)';
            m.shadowBlur = T / 4;
            m.beginPath();
            for (y = 0; y < H; y++) for (x = 0; x < L; x++) {
                if (plan[y][x] !== '#') continue;
                var gx = x0 + x * T, gy = y0 + y * T;
                if (!mur(x, y - 1)) { m.moveTo(gx, gy); m.lineTo(gx + T, gy); }
                if (!mur(x, y + 1)) { m.moveTo(gx, gy + T); m.lineTo(gx + T, gy + T); }
                if (!mur(x - 1, y)) { m.moveTo(gx, gy); m.lineTo(gx, gy + T); }
                if (!mur(x + 1, y)) { m.moveTo(gx + T, gy); m.lineTo(gx + T, gy + T); }
            }
            m.stroke();
        }
        function image(now) {
            var t = now / 1000;
            ctx.clearRect(0, 0, w, h);
            if (labyrinthe) ctx.drawImage(labyrinthe, 0, 0, w, h);
            fantomes.forEach(function (f, i) {
                if (!calme) { f.y -= f.v; if (f.y < -80) fantomes[i] = f = nouveauFantome(false); }
                f.px = f.x + Math.sin(t * 0.8 + f.o) * 24; f.py = f.y;
                fantome(ctx, f.px, f.py, f.r, t + f.o, f.survol ? 0.75 : f.a);
            });
            ctx.fillStyle = '#07030c';
            ctx.shadowColor = 'rgba(255, 120, 30, 0.45)';
            ctx.shadowBlur = 6;
            chauves.forEach(function (b, i) {
                if (!calme) {
                    b.x += b.v; b.p += b.vp;
                    if (b.x < -60 || b.x > w + 60) chauves[i] = b = nouvelleChauve(false);
                }
                chauveSouris(ctx, b.x, b.y + Math.sin(t * 1.5 + b.o) * 14, b.s, Math.sin(b.p));
            });
            ctx.shadowBlur = 0;
        }
        dimension();
        window.addEventListener('resize', dimension);
        lireFantomes = function () { return fantomes; };
        chargerPacman(function () {
            if (!c.isConnected) return;
            dessinerLabyrinthe();
            if (calme) image(0);
        });
        if (!calme) nuit = requestAnimationFrame(function boucle(now) {
            if (!racine.classList.contains('halloween')) return;
            image(now);
            nuit = requestAnimationFrame(boucle);
        });
        c._quitter = function () { window.removeEventListener('resize', dimension); };

        // l'araignée descend de la barre de navigation ; si on la survole, elle remonte se cacher
        var a = document.createElement('div');
        a.className = 'araignee';
        a.setAttribute('aria-hidden', 'true');
        a.innerHTML = '<svg viewBox="-20 -16 40 34" width="40" height="34"><g stroke="#0b0510" stroke-width="2" fill="none" stroke-linecap="round">' +
            '<path d="M-5-3l-8-7-4 6M-5 0l-10-3-5 6M-5 3l-9 3-3 7M-4 5l-6 6-1 6M5-3l8-7 4 6M5 0l10-3 5 6M5 3l9 3 3 7M4 5l6 6 1 6"/></g>' +
            '<ellipse cx="0" cy="3" rx="7" ry="8" fill="#0b0510"/><circle cy="-6" r="5" fill="#0b0510"/>' +
            '<circle cx="-2" cy="-7" r="1.4" fill="#ff4a1c"/><circle cx="2" cy="-7" r="1.4" fill="#ff4a1c"/></svg>';
        a.addEventListener('mouseenter', function () {
            a.classList.add('fuite');
            setTimeout(function () { a.classList.remove('fuite'); }, 4000);
        });
        document.body.appendChild(a);
    }

    function arreterNuit() {
        cancelAnimationFrame(nuit);
        lireFantomes = null;
        document.documentElement.classList.remove('sur-fantome');
        document.querySelectorAll('.effet-halloween').forEach(function (c) { if (c._quitter) c._quitter(); c.remove(); });
        document.querySelectorAll('.araignee, .effet-nuee').forEach(function (e) { e.remove(); });
    }

    // démarrage : éclair, puis une nuée de chauves-souris s'échappe du rond orange du logo
    function nuee() {
        var e = document.createElement('div');
        e.className = 'effet-nuee';
        e.innerHTML = '<div class="eclair"></div><canvas></canvas>';
        document.body.appendChild(e);
        var c = e.querySelector('canvas'), ctx = c.getContext('2d'), dpr = window.devicePixelRatio || 1;
        c.width = innerWidth * dpr; c.height = innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var rond = document.querySelector('.logo-ligne button:nth-child(4)');
        var r = rond ? rond.getBoundingClientRect() : { left: 40, top: 20, width: 0, height: 0 };
        var x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
        var vol = Array.from({ length: 28 }, function () {
            var angle = Math.random() * Math.PI * 0.7 - 0.15, vitesse = 4 + Math.random() * 7;
            return { x: x0, y: y0, vx: Math.cos(angle) * vitesse, vy: Math.sin(angle) * vitesse * 0.8,
                     s: 4 + Math.random() * 6, g: 1.012 + Math.random() * 0.012, p: Math.random() * 6 };
        });
        var debut = performance.now();
        (function image(now) {
            if (!e.isConnected) return;
            ctx.clearRect(0, 0, innerWidth, innerHeight);
            ctx.fillStyle = '#07030c';
            vol.forEach(function (b) {
                b.x += b.vx; b.y += b.vy + Math.sin(b.p) * 1.5; b.s *= b.g; b.p += 0.35;
                chauveSouris(ctx, b.x, b.y, b.s, Math.sin(b.p));
            });
            if (now - debut < 2600) requestAnimationFrame(image);
            else e.remove();
        })(debut);
        e.classList.add('boom');
    }

    /* Un clic sur un fantôme (là où rien d'autre n'est cliquable) ouvre le Pac-Man caché */
    function fantomeSous(e) {
        if (!lireFantomes || !document.documentElement.classList.contains('halloween')) return null;
        if (e.target.closest && e.target.closest('a, button, input, textarea, select, label, summary, .class-card, .navbar, .pacman-fond')) return null;
        var liste = lireFantomes();
        for (var i = 0; i < liste.length; i++) {
            var f = liste[i], dx = e.clientX - f.px, dy = e.clientY - (f.py + f.r * 0.3);
            if (f.px !== undefined && dx * dx + dy * dy < f.r * f.r * 1.8) return f;
        }
        return null;
    }
    document.addEventListener('mousemove', function (e) {
        if (!lireFantomes) return;
        var f = fantomeSous(e);
        lireFantomes().forEach(function (g) { g.survol = g === f; });
        document.documentElement.classList.toggle('sur-fantome', !!f);
    });
    document.addEventListener('click', function (e) {
        if (!fantomeSous(e)) return;
        chargerPacman(function () { window.pacmanHalloween.ouvrir(); });
    });


    /* Boule : mode Noël — nuit d'hiver, étoiles et étoiles filantes, collines enneigées et sapins,
       neige qui tombe (les grands flocons sont des flocons de von Koch), guirlande sous la barre.
       Au démarrage : la boule lâche un tourbillon de flocons. */
    var hiver = null, lireFlocons = null, lireAttelage = null;

    // traineau.js : le jeu caché derrière le traîneau, et le dessin de l'attelage qui passe dans le ciel
    function chargerTraineau(suite) {
        if (window.jeuTraineau) { suite(); return; }
        var s = document.querySelector('script[data-traineau]');
        if (!s) {
            s = document.createElement('script');
            s.src = BASE + 'traineau.js';
            s.dataset.traineau = '';
            document.head.appendChild(s);
        }
        s.addEventListener('load', suite);
    }

    // flocon de von Koch (ordre 3), points pour un rayon 1
    var KOCH = (function () {
        var pts = [0, 1, 2].map(function (k) { var a = -Math.PI / 2 + k * 2 * Math.PI / 3; return [Math.cos(a), Math.sin(a)]; });
        pts.push(pts[0]);
        for (var n = 0; n < 3; n++) {
            var suite = [pts[0]];
            for (var i = 0; i < pts.length - 1; i++) {
                var a = pts[i], b = pts[i + 1], dx = (b[0] - a[0]) / 3, dy = (b[1] - a[1]) / 3;
                var p = [a[0] + dx, a[1] + dy], q = [a[0] + 2 * dx, a[1] + 2 * dy];
                var c = Math.cos(-Math.PI / 3), sn = Math.sin(-Math.PI / 3);
                var pic = [p[0] + dx * c - dy * sn, p[1] + dx * sn + dy * c];
                suite.push(p, pic, q, b);
            }
            pts = suite;
        }
        return pts;
    })();

    function koch(ctx, x, y, r, angle) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.scale(r, r);
        ctx.beginPath();
        KOCH.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
        ctx.closePath();
        ctx.restore();
    }

    function noel() {
        if (document.documentElement.classList.toggle('noel')) {
            demarrerHiver();
            if (!calme) tourbillon();
        } else arreterHiver();
    }

    // guirlande : des festons accrochés sous la barre, une ampoule colorée tous les 40 px environ
    function guirlande() {
        var barre = document.querySelector('.navbar');
        if (!barre) return;
        var g = barre.querySelector('.guirlande');
        if (!g) {
            g = document.createElement('div');
            g.className = 'guirlande';
            g.setAttribute('aria-hidden', 'true');
            barre.appendChild(g);
        }
        var L = barre.clientWidth, n = Math.max(3, Math.round(L / 130)), pas = L / n;
        var couleurs = ['#ff4b55', '#ffd24a', '#3fd17f', '#5ab8ff'], fil = '', ampoules = '', k = 0;
        for (var i = 0; i < n; i++) {
            var x0 = i * pas, x1 = x0 + pas, cx = x0 + pas / 2, fy = 14;
            fil += 'M' + x0.toFixed(1) + ' 1Q' + cx.toFixed(1) + ' ' + (2 * fy) + ' ' + x1.toFixed(1) + ' 1';
            [0.2, 0.4, 0.6, 0.8].forEach(function (t) {
                var x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * cx + t * t * x1;
                var y = (1 - t) * (1 - t) + 2 * t * (1 - t) * 2 * fy + t * t;
                var pente = Math.atan2(2 * (1 - t) * (2 * fy - 1) + 2 * t * (1 - 2 * fy), 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx));
                var col = couleurs[k % 4];
                ampoules += '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (pente * 180 / Math.PI).toFixed(0) + ')">' +
                    '<rect x="-1.8" y="0" width="3.6" height="3" rx=".6" fill="#3a4a5e"/>' +
                    '<ellipse class="ampoule" style="--a:' + col + ';--d:' + (-(k % 4) * 0.6 - (k % 3) * 0.2).toFixed(1) + 's" cx="0" cy="7.2" rx="3" ry="4.6" fill="' + col + '"/></g>';
                k++;
            });
        }
        g.innerHTML = '<svg viewBox="0 0 ' + L + ' 26" preserveAspectRatio="none"><path d="' + fil + '" stroke="#24313f" stroke-width="1.4" fill="none"/>' + ampoules + '</svg>';
    }

    function demarrerHiver() {
        var racine = document.documentElement;
        var c = document.createElement('canvas');
        c.className = 'effet-canvas effet-noel';
        document.body.appendChild(c);
        var ctx = c.getContext('2d'), w, h, flocons, etoiles, paysage, filante = null;
        // le traîneau passe dans le ciel : la première fois peu après le démarrage, puis toutes les 20 à 40 s
        var attelage = null, prochainPassage = performance.now() + 3500;
        function nouvelAttelage() {
            var s = Math.max(18, Math.min(30, w / 50));
            return { x: -s * 4.5, y: hasard(h * 0.14, h * 0.32), s: s, v: hasard(1.3, 2) };
        }
        function hasard(a, b) { return a + Math.random() * (b - a); }
        // hauteur de la colline de devant (là où les flocons disparaissent)
        function sol(x) { var H = Math.min(110, h * 0.13); return h - H * (0.55 + 0.25 * Math.sin(x / w * 8.2 + 0.5) + 0.08 * Math.sin(x / 90)); }
        function nouveauFlocon(partout) {
            var grand = Math.random() < 0.09;
            return { x: hasard(0, w), y: partout ? hasard(0, h) : hasard(-60, -10), r: grand ? hasard(7, 13) : hasard(0.8, 2.6), grand: grand,
                     v: grand ? hasard(0.35, 0.6) : hasard(0.4, 1.3), o: hasard(0, 6), a: hasard(0, 6), va: hasard(-0.008, 0.008) };
        }
        function dimension() {
            var dpr = window.devicePixelRatio || 1;
            w = innerWidth; h = innerHeight;
            c.width = w * dpr; c.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            flocons = Array.from({ length: Math.min(220, Math.round(w * h / 8000)) }, function () { return nouveauFlocon(true); });
            etoiles = Array.from({ length: Math.round(w * h / 9000) }, function () {
                return { x: hasard(0, w), y: hasard(0, h * 0.7), r: hasard(0.4, 1.3), o: hasard(0, 6), v: hasard(1, 3) };
            });
            dessinerPaysage();
            if (calme) image(0);
            guirlande();
        }
        // collines enneigées et sapins, dessinés une fois pour toutes
        function dessinerPaysage() {
            var dpr = window.devicePixelRatio || 1, H = Math.min(110, h * 0.13);
            paysage = document.createElement('canvas');
            paysage.width = w * dpr; paysage.height = h * dpr;
            var m = paysage.getContext('2d');
            m.setTransform(dpr, 0, 0, dpr, 0, 0);
            function colline(f, couleur) {
                m.fillStyle = couleur;
                m.beginPath();
                m.moveTo(0, h);
                for (var x = 0; x <= w + 8; x += 8) m.lineTo(x, f(x));
                m.lineTo(w, h);
                m.fill();
            }
            function arriere(x) { return h - H * (1.05 + 0.3 * Math.sin(x / w * 5.1 + 2) + 0.1 * Math.sin(x / 130 + 1)); }
            colline(arriere, '#7f97b8');
            // sapins sur la colline de derrière
            var x = hasard(10, 60);
            while (x < w) {
                var t = hasard(H * 0.28, H * 0.55), base = arriere(x) + 4;
                m.fillStyle = '#123a2e';
                m.beginPath();
                for (var e = 0; e < 3; e++) {
                    var haut = base - t * (0.38 + e * 0.31), large = t * (0.36 - e * 0.08);
                    m.moveTo(x - large, base - t * e * 0.3);
                    m.lineTo(x, haut - t * 0.05);
                    m.lineTo(x + large, base - t * e * 0.3);
                }
                m.fill();
                m.fillStyle = 'rgba(230, 240, 255, 0.55)';      // neige sur les branches
                m.beginPath();
                m.moveTo(x, base - t * 0.98); m.lineTo(x - t * 0.07, base - t * 0.85); m.lineTo(x + t * 0.07, base - t * 0.85);
                m.fill();
                x += hasard(30, 140);
            }
            colline(sol, '#d4e1f1');
            var lueur = m.createLinearGradient(0, h - H, 0, h);
            lueur.addColorStop(0, 'rgba(255, 255, 255, 0)');
            lueur.addColorStop(1, 'rgba(160, 190, 230, 0.35)');
            m.fillStyle = lueur;
            m.fillRect(0, h - H, w, H);
        }
        function image(now) {
            var t = now / 1000, vent = Math.sin(t * 0.15) * 0.5;
            ctx.clearRect(0, 0, w, h);
            etoiles.forEach(function (s) {
                ctx.globalAlpha = calme ? 0.7 : 0.45 + 0.4 * Math.sin(t * s.v + s.o);
                ctx.fillStyle = '#fff8e0';
                ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
            });
            ctx.globalAlpha = 1;
            // de temps en temps, une étoile filante
            if (!calme && !filante && Math.random() < 0.002) {
                filante = { x: hasard(w * 0.1, w * 0.8), y: hasard(h * 0.03, h * 0.3), vx: hasard(7, 11), vy: hasard(2, 4), vie: 1 };
            }
            if (filante) {
                var f = filante, trait = ctx.createLinearGradient(f.x, f.y, f.x - f.vx * 12, f.y - f.vy * 12);
                trait.addColorStop(0, 'rgba(255, 248, 220, ' + f.vie + ')');
                trait.addColorStop(1, 'rgba(255, 248, 220, 0)');
                ctx.strokeStyle = trait; ctx.lineWidth = 2; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * 12, f.y - f.vy * 12); ctx.stroke();
                f.x += f.vx; f.y += f.vy; f.vie -= 0.018;
                if (f.vie <= 0 || f.x > w + 50) filante = null;
            }
            if (window.jeuTraineau) {
                if (calme) attelage = attelage || { x: w * 0.62, y: h * 0.2, s: Math.max(18, Math.min(30, w / 50)), v: 0 };
                else if (!attelage && now > prochainPassage) attelage = nouvelAttelage();
                if (attelage) {
                    var A = attelage;
                    A.x += A.v * (A.survol ? 0.25 : 1);
                    A.px = A.x; A.py = A.y + Math.sin(A.x / 90) * A.s * 0.5;
                    ctx.save();
                    ctx.shadowColor = A.survol ? '#fff2b0' : 'rgba(255, 214, 120, 0.7)';
                    ctx.shadowBlur = A.survol ? 16 : 8;
                    window.jeuTraineau.attelage(ctx, A.px, A.py, A.s, t * 9, A.survol ? '#fff4c8' : 'rgba(255, 228, 160, 0.82)');
                    ctx.restore();
                    if (A.x > w + A.s * 2) { attelage = null; prochainPassage = now + hasard(20000, 40000); }
                }
            }
            ctx.drawImage(paysage, 0, 0, w, h);
            flocons.forEach(function (fl, i) {
                if (!calme) {
                    fl.y += fl.v; fl.x += Math.sin(t * 0.9 + fl.o) * 0.35 + vent * (fl.grand ? 0.4 : 1); fl.a += fl.va;
                    if (fl.x < -20) fl.x = w + 20; else if (fl.x > w + 20) fl.x = -20;
                    if (fl.y > sol(fl.x) + fl.r) flocons[i] = fl = nouveauFlocon(false);
                }
                if (fl.grand) {
                    koch(ctx, fl.x, fl.y, fl.r, fl.a);
                    ctx.fillStyle = fl.survol ? 'rgba(255, 255, 255, 0.55)' : 'rgba(235, 245, 255, 0.18)';
                    ctx.strokeStyle = fl.survol ? '#fff' : 'rgba(240, 248, 255, 0.75)';
                    ctx.lineWidth = 0.9;
                    ctx.fill(); ctx.stroke();
                } else {
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                    ctx.beginPath(); ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2); ctx.fill();
                }
            });
        }
        dimension();
        window.addEventListener('resize', dimension);
        lireFlocons = function () { return flocons; };
        lireAttelage = function () { return attelage; };
        chargerTraineau(function () { if (calme && c.isConnected) image(0); });
        if (!calme) hiver = requestAnimationFrame(function boucle(now) {
            if (!racine.classList.contains('noel')) return;
            image(now);
            hiver = requestAnimationFrame(boucle);
        });
        c._quitter = function () { window.removeEventListener('resize', dimension); };
    }

    function arreterHiver() {
        cancelAnimationFrame(hiver);
        lireFlocons = null;
        lireAttelage = null;
        if (window.jeuTraineau) window.jeuTraineau.fermer();
        document.documentElement.classList.remove('sur-flocon');
        document.querySelectorAll('.effet-noel').forEach(function (c) { if (c._quitter) c._quitter(); c.remove(); });
        document.querySelectorAll('.guirlande, .effet-tourbillon, .bulle-koch').forEach(function (e) { e.remove(); });
    }

    // démarrage : un tourbillon de flocons et d'étoiles dorées s'échappe de la boule du logo
    function tourbillon() {
        var e = document.createElement('div');
        e.className = 'effet-tourbillon';
        e.innerHTML = '<canvas></canvas>';
        document.body.appendChild(e);
        var c = e.querySelector('canvas'), ctx = c.getContext('2d'), dpr = window.devicePixelRatio || 1;
        c.width = innerWidth * dpr; c.height = innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var boule = document.querySelector('.logo-ligne button:nth-child(4)');
        var r = boule ? boule.getBoundingClientRect() : { left: 40, top: 20, width: 0, height: 0 };
        var x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
        var vol = Array.from({ length: 70 }, function (_, i) {
            var angle = Math.random() * Math.PI * 0.9 - 0.2, vitesse = 3 + Math.random() * 9;
            return { x: x0, y: y0, vx: Math.cos(angle) * vitesse, vy: Math.sin(angle) * vitesse * 0.7, r: 1.5 + Math.random() * (i % 6 ? 3 : 8),
                     or: i % 5 === 0, koch: i % 6 === 0, a: Math.random() * 6 };
        });
        var debut = performance.now();
        (function image(now) {
            if (!e.isConnected) return;
            var age = (now - debut) / 2600;
            ctx.clearRect(0, 0, innerWidth, innerHeight);
            ctx.globalAlpha = Math.max(0, 1 - age * age);
            vol.forEach(function (p) {
                p.x += p.vx; p.y += p.vy; p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.06; p.a += 0.05;
                ctx.fillStyle = p.or ? '#ffd45a' : '#ffffff';
                ctx.shadowColor = p.or ? '#ffb020' : '#bcd6ff';
                ctx.shadowBlur = 6;
                if (p.koch) { koch(ctx, p.x, p.y, p.r, p.a); ctx.fill(); }
                else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.6, 0, Math.PI * 2); ctx.fill(); }
            });
            if (age < 1) requestAnimationFrame(image);
            else e.remove();
        })(debut);
    }

    /* Un clic sur un grand flocon (là où rien d'autre n'est cliquable) : bulle sur le flocon de von Koch */
    function floconSous(e) {
        if (!lireFlocons || !document.documentElement.classList.contains('noel')) return null;
        if (e.target.closest && e.target.closest('a, button, input, textarea, select, label, summary, .class-card, .navbar, .bulle-koch')) return null;
        var liste = lireFlocons();
        for (var i = 0; i < liste.length; i++) {
            var f = liste[i], dx = e.clientX - f.x, dy = e.clientY - f.y;
            if (f.grand && dx * dx + dy * dy < (f.r + 6) * (f.r + 6)) return f;
        }
        return null;
    }
    // l'attelage occupe un rectangle : du bout des patins à la tête du 2e renne
    function attelageSous(e) {
        if (!lireAttelage || !document.documentElement.classList.contains('noel')) return null;
        if (e.target.closest && e.target.closest('a, button, input, textarea, select, label, summary, .class-card, .navbar, .bulle-koch')) return null;
        var A = lireAttelage();
        if (!A || A.px === undefined) return null;
        var dx = e.clientX - A.px, dy = e.clientY - A.py;
        return dx > -A.s * 1.3 && dx < A.s * 4.2 && dy > -A.s * 1.6 && dy < A.s * 0.4 ? A : null;
    }
    document.addEventListener('mousemove', function (e) {
        if (!lireFlocons) return;
        var A = attelageSous(e), f = A ? null : floconSous(e);
        lireFlocons().forEach(function (g) { g.survol = g === f; });
        var a = lireAttelage && lireAttelage();
        if (a) a.survol = !!A;
        document.documentElement.classList.toggle('sur-flocon', !!(f || A));
    });
    document.addEventListener('click', function (e) {
        if (attelageSous(e)) { chargerTraineau(function () { window.jeuTraineau.ouvrir(); }); return; }
        if (!floconSous(e)) return;
        document.querySelectorAll('.bulle-koch').forEach(function (b) { b.remove(); });
        var b = document.createElement('div');
        b.className = 'bulle-koch';
        b.setAttribute('role', 'status');
        b.innerHTML = '<strong>Flocon de von Koch</strong>On part d’un triangle ; sur chaque côté, on remplace le tiers du milieu par une petite pointe, ' +
            'et on recommence à l’infini. À chaque étape, le périmètre est multiplié par 4/3 : il devient infini… alors que l’aire reste finie !';
        b.style.left = Math.min(e.clientX + 14, innerWidth - 300) + 'px';
        b.style.top = Math.min(e.clientY + 14, innerHeight - 170) + 'px';
        document.body.appendChild(b);
        setTimeout(function () { b.classList.add('fin'); }, 9000);
        setTimeout(function () { b.remove(); }, 9600);
    });

    var MODES = { matrix: matrix, futur: futur, halloween: halloween, noel: noel };
    if (!HALLOWEEN_EN_LIGNE) delete MODES.halloween;
    if (!NOEL) delete MODES.noel;
    function modeActif() {
        return Object.keys(MODES).filter(function (m) { return document.documentElement.classList.contains(m); })[0];
    }
    // active un mode (ou le coupe s'il est déjà actif) ; un seul mode à la fois
    function basculer(nom) {
        if (nom === 'futur' && !bttfComplet()) { afficherTravaux(); return; }
        var actif = modeActif();
        if (actif) MODES[actif]();
        if (nom && nom !== actif) MODES[nom]();
        try { localStorage.setItem(CLE_MODE, modeActif() || ''); } catch (e) {}
    }

    /* Le mode choisi reste actif d'une page à l'autre, jusqu'à ce qu'on le change */
    var CLE_MODE = 'site-maths-mode', memorise = '';
    try { memorise = localStorage.getItem(CLE_MODE) || ''; } catch (e) {}
    if (memorise === 'futur' && !bttfComplet()) memorise = '';     // BTTF en travaux : coupé pour les élèves
    if (MODES[memorise]) {
        document.documentElement.classList.add(memorise);          // tout de suite, sans animation
        if (memorise === 'matrix') document.addEventListener('DOMContentLoaded', demarrerPluie);
        // BTTF déjà actif : directement l'état final (braises et trois menus), sans time circuits
        if (memorise === 'futur') {
            document.documentElement.classList.toggle('futur-accueil', accueil());
            document.addEventListener('DOMContentLoaded', function () {
                // sans bandeau : directement l'état final (convecteur, braises, classes qui rougeoient) ; le compteur rejoue
                if (sansBandeau()) { installerConvecteur(); etatFinal(); }
                else allumerFlammes(false);
            });
        }
        if (memorise === 'halloween') document.addEventListener('DOMContentLoaded', demarrerNuit);
        if (memorise === 'noel') document.addEventListener('DOMContentLoaded', demarrerHiver);
    }
    // pour tester : #traineau dans l'adresse ouvre directement le jeu du mode Noël
    if (MODES.noel && location.hash === '#traineau') {
        document.addEventListener('DOMContentLoaded', function () {
            if (!document.documentElement.classList.contains('noel')) basculer('noel');
            chargerTraineau(function () { window.jeuTraineau.ouvrir(); });
        });
    }
    window.modesSite = { basculer: basculer, actif: modeActif };

    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('.logo-ligne button');
        if (!b) return;
        var effet = b.dataset.effet;
        if (MODES[effet]) { basculer(effet); return; }
        // le bleu ramène d'abord le site normal
        if (modeActif()) basculer(null);
        if (effet === 'ecrire') reecrire();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modeActif()) basculer(null);
    });
})();

/* Liens « Espace élève » (page espace-eleve/) et « Espace professeure » (espace-eleve/prof.html)
   dans la barre de navigation de toutes les pages (après « Accueil ») */
(function () {
    var script = document.currentScript;
    var base = script ? script.src.replace(/site\.js(\?.*)?$/, '') : '';
    // Site ouvert comme application installée (écran d'accueil) : pas de lien vers l'espace professeure, NumWorks ni le tuto d'installation
    var appli = (window.matchMedia && (matchMedia('(display-mode: standalone)').matches ||
                 matchMedia('(display-mode: fullscreen)').matches ||
                 matchMedia('(display-mode: minimal-ui)').matches)) || navigator.standalone === true;
    var LIENS = [
        { texte: 'Espace élève', href: 'espace-eleve/', actif: /\/espace-eleve\/(index\.html)?$/ }
    ];
    if (appli) {
        document.documentElement.classList.add('appli-installee');
        var css = document.createElement('style');
        css.textContent = '.appli-installee .espace-prof, .appli-installee .lien-espace-prof { display: none !important; }';
        (document.head || document.documentElement).appendChild(css);
    }
    // « Espace professeure » n'est plus un lien du menu : cadenas 🔒 à gauche de la cloche (voir plus bas)
    // Calendrier de l'Avent : lien affiché quand le mode Noël est en ligne (réglage NOEL_EN_LIGNE plus haut)
    if (window.noelEnLigne) {
        LIENS.splice(1, 0, { texte: 'Calendrier de l’Avent', href: 'calendrier-avent.html', actif: /calendrier-avent\.html$/, icone: iconeCalendrier });
    }
    // Icône du calendrier de l'Avent (06/12/2026) : au trait comme les autres icônes de la barre, bandeau rouge, nœud de Noël vert, jour du jour
    function iconeCalendrier() {
        return '<svg class="icone-calendrier" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<rect x="3.5" y="6" width="17" height="14.5" rx="3"/>' +
            '<path d="M3.5 10.6h17" stroke="#e5383b"/>' +
            '<text x="12" y="18.6" text-anchor="middle" font-family="Lexend,system-ui,sans-serif" font-size="7" font-weight="600" fill="currentColor" stroke="none">' + new Date().getDate() + '</text>' +
            // nœud : deux pans, deux boucles, un nœud central doré
            '<path d="M12 6 10.4 8.6M12 6 13.6 8.6" stroke="#178a48" stroke-width="1.4"/>' +
            '<path d="M12 6C10.1 3.4 7.2 3.1 7.1 4.9 7 6.6 9.9 6.6 12 6Z" fill="#1fa35a" stroke="#137a3e" stroke-width=".8"/>' +
            '<path d="M12 6C13.9 3.4 16.8 3.1 16.9 4.9 17 6.6 14.1 6.6 12 6Z" fill="#1fa35a" stroke="#137a3e" stroke-width=".8"/>' +
            '<circle cx="12" cy="6" r="1.3" fill="#f2b705" stroke="#b98600" stroke-width=".6"/>' +
            '</svg>';
    }
    var cssCal = document.createElement('style');
    cssCal.textContent =
        '.nav-links a.lien-icone { display: flex; align-items: center; padding: 10px; border-radius: 10px; color: var(--muted); }' +
        '.nav-links a.lien-icone:hover, .nav-links a.lien-icone:focus-visible, .nav-links a.lien-icone.active { color: var(--text); background: rgba(102,112,138,.13); outline: none; }' +
        '.nav-links a.lien-icone::after { content: none !important; }' +
        '.icone-calendrier { width: 20px; height: 20px; display: block; overflow: visible; transition: transform .15s; }' +
        '.nav-links a.lien-icone:hover .icone-calendrier, .nav-links a.lien-icone:focus-visible .icone-calendrier { transform: rotate(-6deg) scale(1.08); }' +
        ':root.accessibilite .nav-links a.lien-icone { gap: 10px; }' +
        ':root.accessibilite .nav-links a.lien-icone::after { content: attr(aria-label) !important; }';
    (document.head || document.documentElement).appendChild(cssCal);
    document.addEventListener('DOMContentLoaded', function () {
        if (appli) {   // liens masqués dans l'appli : Espace professeure, NumWorks, Installer l'appli
            document.querySelectorAll('.nav-links a').forEach(function (a) {
                if (a.textContent.trim() === 'Espace professeure' || /(numworks|installer)\.html$/i.test(a.getAttribute('href') || ''))
                    a.parentNode.classList.add('lien-espace-prof');
            });
        }
        var menu = document.querySelector('.nav-links');
        if (!menu || !base) return;
        // liens retirés du menu (05/12/2026) : Espace professeure (→ cadenas) et Numworks
        menu.querySelectorAll(':scope > li > a').forEach(function (a) {
            if (a.textContent.trim() === 'Espace professeure' || /(^|\/)numworks\.html$/i.test(a.getAttribute('href') || '')) a.parentNode.remove();
        });
        var liens = Array.from(menu.querySelectorAll(':scope > li > a'));
        var apres = menu.querySelector(':scope > li');
        LIENS.forEach(function (l) {
            // lien déjà écrit dans la page : on le garde et on place le suivant après lui
            var deja = liens.filter(function (a) { return a.textContent.trim() === l.texte; })[0];
            if (deja) { apres = deja.parentNode; return; }
            var li = document.createElement('li'), a = document.createElement('a');
            a.href = base + l.href;
            if (l.icone) {   // lien en icône seule : le texte reste en aria-label et en infobulle
                a.innerHTML = l.icone(); a.classList.add('lien-icone');
                a.setAttribute('aria-label', l.texte); a.title = l.texte;
            } else a.textContent = l.texte;
            if (l.actif.test(location.pathname)) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); }
            li.appendChild(a);
            menu.insertBefore(li, apres ? apres.nextSibling : menu.firstChild);
            apres = li;
        });
    });
})();

/* Cadenas 🔒 « Espace professeure » dans la barre, juste à gauche de la cloche des notifications
   (remplace le lien du menu depuis le 05/12/2026) : ouvre espace-eleve/prof.html, qui demande le mot de passe.
   Masqué dans l'appli installée (comme l'ancien lien). */
(function () {
    var script = document.currentScript;
    var base = script ? script.src.replace(/site\.js(\?.*)?$/, '') : '';
    var css = document.createElement('style');
    css.textContent =
        '.cadenas-prof { display: flex; align-items: center; }' +
        '.cadenas-prof > a { display: flex; align-items: center; padding: 10px; border-radius: 10px; color: var(--muted); border: 0; background: none; }' +
        '.cadenas-prof > a:hover, .cadenas-prof > a:focus-visible, .cadenas-prof > a.active { color: var(--text); background: rgba(102,112,138,.13); outline: none; }' +
        '.cadenas-prof > a::after { content: none !important; }' +
        '.cadenas-prof svg { width: 20px; height: 20px; }' +
        ':root.accessibilite .nav-links .cadenas-prof > a { width: 100%; gap: 10px; padding: 12px 18px; color: var(--text, #222); font-size: 0.9rem; }' +
        ':root.accessibilite .nav-links .cadenas-prof > a::after { content: "Espace professeure" !important; }' +
        ':root.accessibilite .nav-links .installer-appli > a::after { content: "Installer l’appli" !important; }' +
        '.appli-installee .cadenas-prof { display: none !important; }' +
        '@media print { .cadenas-prof { display: none !important; } }';
    (document.head || document.documentElement).appendChild(css);
    document.addEventListener('DOMContentLoaded', function () {
        // après les autres boutons de la barre (Sombre, Vue épurée…) installés au même moment
        setTimeout(function () {
            var menu = document.querySelector('.navbar .nav-links');
            if (!menu || !base || menu.querySelector('.cadenas-prof')) return;
            var li = document.createElement('li'), a = document.createElement('a');
            li.className = 'cadenas-prof';
            a.href = base + 'espace-eleve/prof.html';
            a.title = 'Espace professeure (mot de passe)';
            a.setAttribute('aria-label', 'Espace professeure');
            if (/\/espace-eleve\/prof\.html$/.test(location.pathname)) { a.className = 'active'; a.setAttribute('aria-current', 'page'); }
            a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
            li.appendChild(a);
            var cloche = menu.querySelector(':scope > .cloche');
            menu.insertBefore(li, cloche || null);
            // Téléphone 📱 « Installer l'appli » (06/12/2026, remplace le lien texte) : juste à gauche du cadenas,
            // sur toutes les pages (barre identique partout) ; masqué dans l'appli installée
            var chemin = location.pathname;
            if (!menu.querySelector('.installer-appli')) {
                var liT = document.createElement('li'), aT = document.createElement('a');
                liT.className = 'cadenas-prof installer-appli';
                aT.href = base + 'installer.html';
                aT.title = 'Installer l’appli sur son téléphone';
                aT.setAttribute('aria-label', 'Installer l’appli');
                if (/\/installer\.html$/.test(chemin)) { aT.className = 'active'; aT.setAttribute('aria-current', 'page'); }
                aT.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                    '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>';
                liT.appendChild(aT);
                menu.insertBefore(liT, li);
            }
        }, 0);
    });
})();

/* Rond « compte » 👤 (toque de diplômé ; couronne sur l'espace professeure ; bonnet de Noël pendant le mode Noël) en haut à droite de la barre, sur TOUTES les pages (06/12/2026),
   pour que la barre soit la même partout. Point vert = élève connecté·e. Menu : compte, « Mon espace élève »,
   « Se déconnecter » ou « Se connecter » (→ espace élève). Les pages qui chargent espace-eleve/moteur.js
   ont leur propre rond (même dessin, connexion sur place) : rien n'est ajouté ici. */
(function () {
    var script = document.currentScript;
    var base = script ? script.src.replace(/site\.js(\?.*)?$/, '') : '';
    var BASE = 'https://cxpupcwsafrfxdlgytwh.supabase.co', CLE = 'sb_publishable_ryT5LKm_TWnjc9u1fxqShA_s-jmtT34';
    if (!base) return;
    function lire() { try { var x = JSON.parse(localStorage.getItem('interactif-session')); return x && x.jeton ? x : null; } catch (e) { return null; } }
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    document.addEventListener('DOMContentLoaded', function () {
        // Espace professeure : moteur.js y est chargé mais ne pose pas de rond → rond « mode prof » (baguette magique ✨)
        var pageProf = /\/espace-eleve\/prof\.html$/.test(location.pathname);
        if (!pageProf && document.querySelector('script[src*="moteur.js"]')) return;
        var nav = document.querySelector('.navbar');
        if (!nav || nav.querySelector('.compte-nav')) return;
        var css = document.createElement('style');
        css.textContent =
            '.navbar.avec-compte > .nav-links { margin-left: auto; }' +
            '.compte-nav { position: relative; flex: none; order: 10; display: flex; align-items: center; }' +
            ':root.accessibilite .compte-nav { margin-left: auto; }' +
            '.compte-nav > button { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; padding: 0;' +
            ' border-radius: 10px; border: 0; background: none; color: var(--muted); cursor: pointer; }' +
            '.compte-nav > button:hover, .compte-nav > button:focus-visible, .compte-nav > button[aria-expanded="true"] { color: var(--text); background: rgba(102,112,138,.13); outline: none; }' +
            '.compte-nav > button svg { width: 20px; height: 20px; overflow: visible; }' +
            ':root:not(.accessibilite) .navbar.avec-compte:not(.deux-lignes) > .compte-nav { margin-left: -16px; }' +
            '.compte-nav .bonnet { display: none; }' +
            '.avec-noel .compte-nav .bonnet { display: inline; }' +
            '.avec-noel .compte-nav .chapeau { display: none; }' +
            '.compte-nav > button .baguette { position: absolute; right: 1px; bottom: 1px; width: 17px; height: 17px; border-radius: 50%; background: var(--surface); display: flex; align-items: center; justify-content: center; }' +
            '.compte-nav > button .baguette svg { width: 15px; height: 15px; }' +
            '.compte-nav > button .baguette .etincelle { transform-origin: 11.5px 4.5px; animation: baguette-scintille 2.4s ease-in-out infinite; }' +
            '@keyframes baguette-scintille { 0%, 100% { transform: scale(1) rotate(0); } 50% { transform: scale(1.25) rotate(20deg); } }' +
            '@media (prefers-reduced-motion: reduce) { .compte-nav > button .baguette .etincelle { animation: none; } }' +
            '.compte-menu p.mode-prof { color: var(--text); font-weight: 600; }' +
            '.compte-nav > button .point { position: absolute; right: 6px; bottom: 6px; width: 10px; height: 10px; border-radius: 50%; background: #2b8a3e; border: 2px solid var(--surface); }' +
            '.compte-menu { position: absolute; top: calc(100% + 8px); right: 0; z-index: 1100; min-width: 230px; max-width: calc(100vw - 24px);' +
            ' background: var(--surface); color: var(--text); border: 1px solid var(--line); border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,.18); padding: 6px 0; }' +
            '.compte-menu p { margin: 0; padding: 8px 16px; font-size: 0.85rem; color: var(--muted); }' +
            '.compte-menu p strong { display: block; color: var(--text); font-family: var(--f-mono); font-size: 1.05rem; }' +
            '.compte-menu button, .compte-menu a { display: block; width: 100%; text-align: left; font: inherit; font-size: 0.95rem; padding: 10px 16px; text-decoration: none;' +
            ' background: none; border: 0; border-top: 1px solid var(--line); border-radius: 0; color: var(--text); cursor: pointer; }' +
            '.compte-menu button:hover, .compte-menu button:focus-visible, .compte-menu a:hover, .compte-menu a:focus-visible { background: var(--bg); outline: none; }' +
            ':root:not(.accessibilite) .navbar.deux-lignes > .compte-nav { order: 1; margin-left: auto; }' +
            ':root:not(.accessibilite) .navbar.deux-lignes > .nav-links { order: 2; flex-basis: 100%; margin-left: -10px; }' +
            '@media print { .compte-nav { display: none !important; } }';
        document.head.appendChild(css);
        var boite = el('div', 'compte-nav'), bt = el('button'), menu = el('div', 'compte-menu');
        bt.type = 'button'; bt.setAttribute('aria-haspopup', 'true'); bt.setAttribute('aria-expanded', 'false');
        menu.hidden = true;
        boite.appendChild(bt); boite.appendChild(menu);
        nav.appendChild(boite); nav.classList.add('avec-compte');
        function ouvrir(oui) { menu.hidden = !oui; bt.setAttribute('aria-expanded', oui ? 'true' : 'false'); }
        bt.onclick = function (e) { e.stopPropagation(); ouvrir(menu.hidden); if (!menu.hidden) { var b = menu.querySelector('a, button'); if (b) b.focus(); } };
        menu.addEventListener('click', function (e) { e.stopPropagation(); });
        document.addEventListener('click', function () { if (!menu.hidden) ouvrir(false); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { ouvrir(false); bt.focus(); } });
        // deux lignes seulement si tout ne tient pas sur une (comme moteur.js)
        var liens = nav.querySelector('.nav-links'), logo = nav.querySelector('.logo');
        function ajuster() {
            if (!liens || !logo) return;
            nav.classList.remove('deux-lignes');
            var haut = logo.offsetTop, h = logo.offsetHeight;
            if (Math.abs(boite.offsetTop - haut) > h / 2 || Math.abs(liens.offsetTop - haut) > h / 2 || liens.offsetHeight > h * 1.5) nav.classList.add('deux-lignes');
        }
        ajuster();
        window.addEventListener('resize', ajuster);
        window.addEventListener('load', ajuster);
        if (window.ResizeObserver && liens) new ResizeObserver(ajuster).observe(liens);
        if (window.MutationObserver) new MutationObserver(ajuster).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

        function prof() { try { return !!sessionStorage.getItem('interactif-prof'); } catch (e) { return false; } }
        var BAGUETTE = '<span class="baguette" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M2.5 13.5L9.6 6.4" stroke="#5b4636" stroke-width="2.2" stroke-linecap="round"/>' +
            '<path d="M8.3 7.7L9.6 6.4" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>' +
            '<path class="etincelle" d="M11.5 .8l.9 2.8 2.8.9-2.8.9-.9 2.8-.9-2.8-2.8-.9 2.8-.9z" fill="#f4b400" stroke="#c98a00" stroke-width=".6" stroke-linejoin="round"/>' +
            '<circle cx="14.6" cy="9" r=".8" fill="#f4b400"/><circle cx="7.2" cy="2.2" r=".6" fill="#f4b400"/></svg></span>';
        function dessiner() {
            if (pageProf) return dessinerProf();
            var s = lire();
            ouvrir(false);
            bt.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6"/>' +
                '<g class="chapeau" stroke-width="1" stroke="#1d3f8f"><path d="M8.3 4.6V7C9.6 8.2 14.4 8.2 15.7 7V4.6Z" fill="#2f6fdf"/><path d="M12 .6 20 3.9 12 7.2 4 3.9Z" fill="#2f6fdf"/><path d="M12 3.9 18.6 4.6V8" fill="none" stroke="#f2b705" stroke-width="1.3"/><circle cx="18.6" cy="8.8" r="1.1" fill="#f2b705" stroke="#b98600" stroke-width=".6"/></g>' +
                '<g class="bonnet" stroke-width="1"><path d="M7.9 6.2C8 2.9 10 1.2 12.6 1.2 15.1 1.2 17.4 2.6 19.2 5.2L16.1 6.2Z" fill="#e5383b" stroke="#b3202a"/>' +
                '<rect x="7" y="5.4" width="10" height="2.5" rx="1.25" fill="#fff"/><circle cx="19.4" cy="5.9" r="1.5" fill="#fff"/></g></svg>' + (s ? '<span class="point" aria-hidden="true"></span>' : '');
            bt.title = s ? 'Compte : ' + s.code : 'Compte : non connecté(e)';
            bt.setAttribute('aria-label', bt.title);
            menu.innerHTML = '';
            var info = el('p', null, s ? 'Connecté(e) :' : 'Pas connecté(e)');
            if (s) info.appendChild(el('strong', null, s.code));
            menu.appendChild(info);
            var lien = el('a', null, s ? 'Mon espace élève' : 'Se connecter');
            lien.href = base + 'espace-eleve/';
            menu.appendChild(lien);
            if (s) {
                var deco = el('button', null, 'Se déconnecter');
                deco.type = 'button';
                deco.onclick = function () {
                    try { localStorage.removeItem('interactif-session'); } catch (e) {}
                    try { window.dispatchEvent(new Event('interactif-session')); } catch (e) {}   // retire la cloche
                    var fin = function () { return fetch(BASE + '/rest/v1/rpc/deconnexion', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CLE }, body: JSON.stringify({ p_jeton: s.jeton }) }); };
                    fetch(BASE + '/rest/v1/rpc/quitter_presence', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CLE }, body: JSON.stringify({ p_jeton: s.jeton }) }).then(fin, fin).catch(function () {});
                    dessiner(); bt.focus();
                };
                menu.appendChild(deco);
            }
        }
        function iconeCompte() {
            return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6"/>' +
                '<g class="chapeau" stroke-width="1" stroke="#b98600"><path d="M7.4 6.6 6.6 .9 9.6 3.4 12 .2 14.4 3.4 17.4 .9 16.6 6.6Z" fill="#f9c80e"/><circle cx="12" cy="4.6" r=".95" fill="#e5383b" stroke="none"/><circle cx="9.2" cy="5" r=".7" fill="#2f6fdf" stroke="none"/><circle cx="14.8" cy="5" r=".7" fill="#1fa35a" stroke="none"/></g>' +
                '<g class="bonnet" stroke-width="1"><path d="M7.9 6.2C8 2.9 10 1.2 12.6 1.2 15.1 1.2 17.4 2.6 19.2 5.2L16.1 6.2Z" fill="#e5383b" stroke="#b3202a"/>' +
                '<rect x="7" y="5.4" width="10" height="2.5" rx="1.25" fill="#fff"/><circle cx="19.4" cy="5.9" r="1.5" fill="#fff"/></g></svg>';
        }
        // page prof.html : connectée = mot de passe prof gardé pour la session (sessionStorage « interactif-prof »)
        function dessinerProf() {
            var p = prof();
            ouvrir(false);
            bt.innerHTML = iconeCompte() + (p ? BAGUETTE : '');
            bt.title = p ? 'Mode professeure' : 'Espace professeure : non connectée';
            bt.setAttribute('aria-label', bt.title);
            menu.innerHTML = '';
            if (p) {
                menu.appendChild(el('p', 'mode-prof', '✨ Mode professeure'));
                var vers = el('a', null, 'Voir l’espace élève');
                vers.href = base + 'espace-eleve/';
                menu.appendChild(vers);
                var deco = el('button', null, 'Se déconnecter');
                deco.type = 'button';
                deco.onclick = function () { var d = document.getElementById('deconnexion'); if (d) d.click(); else { try { sessionStorage.removeItem('interactif-prof'); } catch (e) {} location.reload(); } };
                menu.appendChild(deco);
            } else {
                menu.appendChild(el('p', null, 'Pas connectée : mot de passe professeure ci-dessous'));
                var acc = el('a', null, 'Espace élève');
                acc.href = base + 'espace-eleve/';
                menu.appendChild(acc);
            }
        }
        dessiner();
        window.addEventListener('interactif-prof', dessiner);
        window.addEventListener('interactif-session', dessiner);
        window.addEventListener('storage', function (e) { if (e.key === 'interactif-session') dessiner(); });   // autre onglet
    });
})();

/* Bouton « ← Espace élève » à droite du titre, sur toutes les pages ouvertes depuis un onglet
   de l'espace élève (cours, feuilles, séries, TP, corrigés…) : retour direct au bon onglet. */
(function () {
    var script = document.currentScript;
    var base = script ? script.src.replace(/site\.js(\?.*)?$/, '') : '';
    var chemin = location.pathname;
    var m = chemin.match(/\/espace-eleve\/(.+\.html)$/);
    if (!m || /^(index|prof)\.html$/.test(m[1])) return;
    var page = m[1];
    var onglet = /\/cours\//.test(page) ? 'cours'
        : /\/exercices\//.test(page) ? 'exercices'
        : /\/evaluations\//.test(page) ? 'evaluations'
        : /(\/tp\/|\/tp-|\/dl\d|\/activite-|\/test-|\/execubot\/)/.test(page) ? 'tp'
        : /\/(serie\d|s\d+-)/.test(page) ? 'automatismes' : '';
    var css = document.createElement('style');
    css.textContent =
        '.titre-retour { display: flex; align-items: center; justify-content: space-between; gap: 12px 20px; flex-wrap: wrap; max-width: 1100px; margin: 0 auto; padding: 0 20px; }' +
        '.titre-retour > h1 { margin: 0; padding: 0; flex: 1 1 auto; min-width: 0; }' +
        '.retour-espace { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 999px;' +
        ' border: 1px solid var(--line, #ccd); background: var(--surface, #fff); color: var(--text, #222); font-weight: 600; font-size: 0.95rem;' +
        ' text-decoration: none; white-space: nowrap; box-shadow: 0 1px 3px rgba(0,0,0,.08); }' +
        '.retours-espace { flex: 0 0 auto; display: inline-flex; gap: 8px; flex-wrap: wrap; }' +
        '.retour-espace:hover, .retour-espace:focus-visible { border-color: currentColor; text-decoration: none; }' +
        '@media print { .retour-espace, .retours-espace { display: none !important; } }';
    (document.head || document.documentElement).appendChild(css);
    document.addEventListener('DOMContentLoaded', function () {
        var h1 = document.querySelector('header > h1');
        if (!h1 || !base || document.querySelector('.retour-espace')) return;
        var ligne = document.createElement('div'); ligne.className = 'titre-retour';
        var a = document.createElement('a'); a.className = 'retour-espace';
        h1.parentNode.insertBefore(ligne, h1);
        ligne.appendChild(h1);
        // pages TP (TP, tests, Execubot…) : deux retours, « Espace TP » (onglet Python) et « Espace élève » (accueil)
        if (onglet === 'tp') {
            var boutons = document.createElement('div'); boutons.className = 'retours-espace';
            var t = document.createElement('a'); t.className = 'retour-espace';
            t.href = base + 'espace-eleve/#tp';
            t.innerHTML = '<span aria-hidden="true">←</span> Espace TP';
            t.title = 'Retour à la liste des TP';
            a.href = base + 'espace-eleve/';
            a.innerHTML = 'Espace élève';
            a.title = 'Retour à l’accueil de l’espace élève';
            boutons.appendChild(t); boutons.appendChild(a);
            ligne.appendChild(boutons);
            return;
        }
        a.href = base + 'espace-eleve/' + (onglet ? '#' + onglet : '');
        a.innerHTML = '<span aria-hidden="true">←</span> Espace élève';
        a.title = 'Retour à l’espace élève';
        ligne.appendChild(a);
    });
})();

/* Cloche 🔔 des notifications (barre de navigation de toutes les pages), pour un élève connecté.
   Liste des notifications reçues (base : mes_notifications), nombre de non lues ;
   l'ouvrir les marque comme lues et efface la pastille de l'icône de l'appli.
   CLOCHE_COMPTES : mêmes comptes que NOTIF_CONFIG.comptes dans espace-eleve/config.js (null = tous). */
(function () {
    var CLOCHE_COMPTES = null;   // ouverte à tous les élèves le 23/12/2026 (essai PROF-2NDE terminé)
    var BASE = 'https://cxpupcwsafrfxdlgytwh.supabase.co', CLE = 'sb_publishable_ryT5LKm_TWnjc9u1fxqShA_s-jmtT34';
    var script = document.currentScript;
    var racine = script ? script.src.replace(/site\.js(\?.*)?$/, '') : '';
    var s = null;
    // session de l'élève (relue à chaque connexion / déconnexion : événement « interactif-session » de moteur.js)
    function lireSession() {
        var x = null;
        try { x = JSON.parse(localStorage.getItem('interactif-session')); } catch (e) {}
        if (!x || !x.jeton || !racine) return null;
        if (CLOCHE_COMPTES && CLOCHE_COMPTES.indexOf(String(x.code).toUpperCase()) < 0) return null;
        return x;
    }
    if (!racine) return;

    function rpc(nom, args) {
        return fetch(BASE + '/rest/v1/rpc/' + nom, {
            method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CLE }, body: JSON.stringify(args)
        }).then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error(t); return t ? JSON.parse(t) : null; }); });
    }
    function pastille(n) {
        try {
            if (n > 0 && navigator.setAppBadge) navigator.setAppBadge(n).catch(function () {});
            else if (navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {});
        } catch (e) {}
    }
    // les notifications du téléphone ont été vues : elles sont dans la cloche, on les retire du centre de notifications
    function fermerNotifsSysteme() {
        if (!navigator.serviceWorker) return;
        navigator.serviceWorker.getRegistration(racine).then(function (reg) {
            if (reg && reg.getNotifications) reg.getNotifications().then(function (l) { l.forEach(function (n) { n.close(); }); });
        }).catch(function () {});
    }
    function quand(d) {
        var m = Math.round((Date.now() - new Date(d)) / 60000);
        if (m < 1) return 'à l\'instant';
        if (m < 60) return 'il y a ' + m + ' min';
        if (m < 24 * 60) return 'il y a ' + Math.round(m / 60) + ' h';
        return new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    }

    var css = document.createElement('style');
    css.textContent =
        '.cloche { display: flex; align-items: center; }' +
        '.cloche > button { position: relative; background: none; border: 0; border-radius: 10px; cursor: pointer; color: var(--muted); padding: 10px; display: flex; align-items: center; }' +
        '.cloche > button:hover, .cloche > button:focus-visible, .cloche > button[aria-expanded="true"] { color: var(--text); background: rgba(102,112,138,.13); outline: none; }' +
        '.cloche svg { width: 20px; height: 20px; }' +
        '.cloche .compte { position: absolute; top: 1px; right: 0; min-width: 17px; height: 17px; padding: 0 4px; border-radius: 9px; background: #e5383b; color: #fff; font: 700 11px/17px system-ui, sans-serif; text-align: center; }' +
        '.cloche-panneau { position: fixed; right: 12px; width: min(360px, calc(100vw - 24px)); max-height: 65vh; overflow-x: hidden; overflow-y: auto; overflow-wrap: anywhere; background: var(--surface); color: var(--text); border: 1px solid var(--line); border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,.18); z-index: 1100; }' +
        '.cloche-tete { display: flex; align-items: center; gap: 6px; padding: 8px 10px 8px 14px; border-bottom: 1px solid var(--line); position: sticky; top: 0; background: var(--surface); }' +
        '.cloche-tete h2 { font-size: 0.95rem; margin: 0; flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }' +
        '.cloche-tete button { background: none; border: 1px solid var(--line); border-radius: 8px; color: var(--muted); font: inherit; font-size: 0.8rem; padding: 4px 8px; cursor: pointer; flex: none; white-space: nowrap; }' +
        '.cloche-tete button:hover, .cloche-tete button:focus-visible { color: var(--text); border-color: var(--muted); outline: none; }' +
        '.cloche-reglages { display: grid; gap: 8px; padding: 4px 14px 6px; }' +
        '.cloche-reglages label { font-size: 0.9rem; display: flex; gap: 8px; align-items: center; }' +
        '.cloche-panneau ul { list-style: none; margin: 0; padding: 0; }' +
        '.cloche-panneau li { border-bottom: 1px solid var(--line); margin: 0; }' +
        '.cloche-panneau li:last-child { border-bottom: 0; }' +
        '.cloche-panneau a { display: block; padding: 10px 14px; color: inherit; text-decoration: none; }' +
        '.cloche-panneau a:hover, .cloche-panneau a:focus-visible { background: var(--bg); outline: none; }' +
        '.cloche-panneau .nouv { border-left: 3px solid #e5383b; }' +
        '.cloche-panneau a > b { display: block; font-size: 0.92rem; }' +
        '.cloche-panneau a > span { display: block; font-size: 0.88rem; color: var(--muted); }' +
        '.cloche-panneau small { display: block; font-size: 0.78rem; color: var(--muted); margin-top: 2px; }' +
        '.cloche-panneau .vide { padding: 14px; color: var(--muted); font-size: 0.9rem; margin: 0; }';
    (document.head || document.documentElement).appendChild(css);

    var retirer = null;   // retire la cloche installée (déconnexion)
    function monter() {
        var menu = document.querySelector('.nav-links');
        if (!menu) return;
        // maths $…$ dans les notifications : maths-texte.js (chargé ici s'il n'est pas déjà sur la page)
        if (!window.MathsTexte && !document.querySelector('script[src$="maths-texte.js"]')) {
            var mt = document.createElement('script'); mt.src = racine + 'maths-texte.js'; document.head.appendChild(mt);
        }
        var li = document.createElement('li'), bt = document.createElement('button'), compte = document.createElement('span');
        li.className = 'cloche';
        bt.type = 'button';
        bt.setAttribute('aria-expanded', 'false');
        bt.setAttribute('aria-label', 'Notifications');
        bt.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
        compte.className = 'compte'; compte.hidden = true;
        bt.appendChild(compte); li.appendChild(bt);
        var cadenas = menu.querySelector(':scope > .cadenas-prof');   // cloche juste à droite du cadenas 🔒
        menu.insertBefore(li, cadenas ? cadenas.nextSibling : null);

        var panneau = document.createElement('div');
        panneau.className = 'cloche-panneau'; panneau.hidden = true;
        panneau.setAttribute('role', 'dialog'); panneau.setAttribute('aria-label', 'Notifications');
        document.body.appendChild(panneau);

        var donnees = null;
        function montrerCompte(n) { compte.hidden = !n; compte.textContent = n > 9 ? '9+' : String(n); bt.setAttribute('aria-label', 'Notifications' + (n ? ' (' + n + ' non lue' + (n > 1 ? 's' : '') + ')' : '')); }
        function charger() {
            return rpc('mes_notifications', { p_jeton: s.jeton }).then(function (d) {
                donnees = d || { non_lues: 0, liste: [] };
                montrerCompte(donnees.non_lues); pastille(donnees.non_lues);
            }, function () { /* base pas prête ou session expirée : pas de cloche active */ });
        }
        // Catégories (mêmes que maj-push-categories.sql) ; « prof » ne peut pas être coupée
        // 📝 Nouvelle note, 📆 Évaluation à venir, 🤝 Rappel soutien : retirées pour l'instant (voir onglet Notif de l'espace prof)
        var CATEGORIES = [['serie', '📅 Nouvelle série disponible'], ['rappel', '⏰ Série d\'automatismes non finie'],
                          ['prof', '📣 Message de ta professeure']];
        var reglages = false;
        function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
        function entete(titre, boutons) {
            var h = el('div', 'cloche-tete'); h.appendChild(el('h2', null, titre));
            boutons.forEach(function (b) { var x = el('button', null, b[0]); x.type = 'button'; x.title = b[1]; x.setAttribute('aria-label', b[1]); x.onclick = b[2]; h.appendChild(x); });
            panneau.appendChild(h);
        }
        function remplirReglages() {
            panneau.innerHTML = '';
            entete('Sur ce téléphone', [['←', 'Retour aux notifications', function () { reglages = false; remplir(); }]]);
            var p = el('p', 'vide', 'Choisis les notifications que tu reçois sur ton téléphone. Elles restent toutes visibles ici, dans la cloche.');
            panneau.appendChild(p);
            var zone = el('div', 'cloche-reglages'), etat = el('p', 'vide', 'Chargement…');
            panneau.appendChild(zone); panneau.appendChild(etat);
            rpc('mes_preferences', { p_jeton: s.jeton }).then(function (coupees) {
                coupees = coupees || []; etat.textContent = '';
                CATEGORIES.forEach(function (c) {
                    var l = el('label'), cb = el('input');
                    cb.type = 'checkbox'; cb.value = c[0]; cb.checked = coupees.indexOf(c[0]) < 0;
                    if (c[0] === 'prof') { cb.disabled = true; cb.checked = true; }
                    l.appendChild(cb); l.appendChild(document.createTextNode(' ' + c[1] + (c[0] === 'prof' ? ' (toujours)' : '')));
                    zone.appendChild(l);
                });
                zone.onchange = function () {
                    var off = Array.prototype.filter.call(zone.querySelectorAll('input:not(:disabled)'), function (i) { return !i.checked; }).map(function (i) { return i.value; });
                    etat.textContent = 'Enregistrement…';
                    rpc('enregistrer_preferences', { p_jeton: s.jeton, p_coupees: off }).then(function () { etat.textContent = '✓ Enregistré.'; },
                        function () { etat.textContent = 'Non enregistré, réessaie plus tard.'; });
                };
            }, function () { etat.textContent = 'Réglages indisponibles pour l\'instant.'; });
        }
        function remplir() {
            if (reglages) return remplirReglages();
            panneau.innerHTML = '';
            var liste = (donnees && donnees.liste) || [];
            var boutons = [['⚙️', 'Choisir les notifications reçues sur le téléphone', function () { reglages = true; remplir(); }]];
            // ⚙️ en premier (juste après le titre) pour qu'elle soit toujours visible
            if (liste.length) boutons.push(['Tout effacer', 'Effacer toutes les notifications', function () {
                rpc('notifications_effacer', { p_jeton: s.jeton }).then(function () {
                    donnees = { non_lues: 0, liste: [] }; montrerCompte(0); pastille(0); remplir();
                }).catch(function () {});
            }]);
            entete('Notifications', boutons);
            if (!liste.length) { var p = document.createElement('p'); p.className = 'vide'; p.textContent = 'Aucune notification pour l\'instant.'; panneau.appendChild(p); return; }
            var ul = document.createElement('ul');
            liste.forEach(function (n) {
                var l = document.createElement('li'), a = document.createElement('a');
                a.href = racine + (n.url || 'espace-eleve/');
                if (!n.lu) a.className = 'nouv';
                [['b', n.titre, 1], ['span', n.texte, 1], ['small', quand(n.recu_le)]].forEach(function (x) {
                    var e = document.createElement(x[0]);
                    if (x[2] && window.MathsTexte) MathsTexte.rendu(e, x[1] || ''); else e.textContent = x[1];   // maths $…$ (maths-texte.js)
                    a.appendChild(e);
                });
                l.appendChild(a); ul.appendChild(l);
            });
            panneau.appendChild(ul);
        }
        function ouvrir(oui) {
            panneau.hidden = !oui; bt.setAttribute('aria-expanded', oui ? 'true' : 'false');
            if (!oui) return;
            panneau.style.top = (document.querySelector('.navbar').getBoundingClientRect().bottom + 6) + 'px';
            remplir();
            if (donnees && donnees.non_lues) {
                rpc('notifications_lues', { p_jeton: s.jeton }).then(function () {
                    donnees.non_lues = 0; donnees.liste.forEach(function (n) { n.lu = true; });
                    montrerCompte(0); pastille(0);
                }).catch(function () {});
            }
        }
        bt.onclick = function (e) { e.stopPropagation(); reglages = false; ouvrir(panneau.hidden); };
        panneau.addEventListener('click', function (e) { e.stopPropagation(); });   // le contenu est redessiné : ne pas fermer le panneau
        function auRetour() { if (!document.hidden) { charger(); fermerNotifsSysteme(); } }
        function clicDehors(e) { if (!panneau.hidden && !panneau.contains(e.target)) ouvrir(false); }
        function echap(e) { if (e.key === 'Escape' && !panneau.hidden) { ouvrir(false); bt.focus(); } }
        document.addEventListener('click', clicDehors);
        document.addEventListener('keydown', echap);
        // revenu dans l'appli (après une notification) : on met à jour
        document.addEventListener('visibilitychange', auRetour);
        retirer = function () {
            document.removeEventListener('click', clicDehors);
            document.removeEventListener('keydown', echap);
            document.removeEventListener('visibilitychange', auRetour);
            li.remove(); panneau.remove(); pastille(0); retirer = null;
        };

        fermerNotifsSysteme();
        charger();
    }

    // (ré)installe la cloche selon la session : au chargement, puis à chaque connexion / déconnexion, sans recharger la page
    function actualiser() {
        var x = lireSession();
        if (retirer && (!x || !s || x.jeton !== s.jeton)) retirer();
        s = x;
        if (s && !retirer) monter();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', actualiser); else actualiser();
    window.addEventListener('interactif-session', actualiser);
    window.addEventListener('storage', function (e) { if (e.key === 'interactif-session') actualiser(); });   // autre onglet
})();

/* Mode « accessibilité » (pensé pour une élève qui zoome la page à 200 %) : on libère un maximum d'écran.
   - la barre de navigation (Accueil, Espace élève, Calendrier, Espace professeure, Sombre, cloche…) devient
     un menu déroulant, ouvert par un rond « ≡ » placé juste à côté de « Année 2026-2027 - Lycée Lebrun » ;
   - plus de grand en-tête (titre + sous-titre) ; le compte (connexion / déconnexion) est dans le rond 👤 en haut à droite (moteur.js) ;
   - ronds flottants des cours / feuilles (cours-gc.js) : 📄 Feuilles et 🧑‍🎓 Espace élève passent dans le menu,
     la bulle 💬 et le clavier maths deviennent deux petits ronds dans les coins du bas.
   Indépendant des modes Matrix / BTTF / Noël (il peut se cumuler avec eux).
   Activation : ajouter ?accessibilite à l'adresse d'une page (retenu sur cet appareil) ; ?accessibilite=0 pour l'enlever,
   ou « Revenir à la vue classique » en bas du menu. */
(function () {
    var CLE = 'site-maths-accessibilite', racine = document.documentElement, actif = false;
    try {
        var q = location.search.match(/[?&]accessibilite(=([^&]*))?/);
        if (q) localStorage.setItem(CLE, q[2] === '0' ? '' : '1');
        actif = !!localStorage.getItem(CLE);
    } catch (e) {}
    if (!actif) {
        // mode normal : bouton « ⊞ Vue épurée » (nom affiché, choisi le 05/12/2026 : neutre, ne désigne pas l'élève) dans la barre (à côté de « Sombre »), qui active le mode
        document.addEventListener('DOMContentLoaded', function () {
            var menu = document.querySelector('.navbar .nav-links');
            if (!menu) return;
            var li = document.createElement('li'), b = document.createElement('button');
            b.type = 'button'; b.className = 'theme-toggle theme-icone bouton-accessibilite';
            // icône ⊞ seule (06/12/2026), comme la lune : le mot reste pour les lecteurs d'écran
            b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M12 3.5v17M3.5 12h17"/></svg><span class="theme-mot">Vue épurée</span>';
            b.title = 'Vue épurée : moins de choses à l\'écran, pratique quand on zoome beaucoup';
            b.onclick = function () { try { localStorage.setItem(CLE, '1'); } catch (e) {} location.reload(); };
            li.appendChild(b); menu.appendChild(li);
        });
        return;
    }
    racine.classList.add('accessibilite');        // tout de suite, avant l'affichage : pas de barre qui « saute »

    var A = ':root.accessibilite ', AA = ':root.accessibilite:not(.montrer-aides) ';
    var css = document.createElement('style');
    css.textContent =
        /* barre réduite au titre + rond du menu */
        A + '.navbar { flex-wrap: nowrap; justify-content: flex-start; padding: 0 12px; }' +
        A + '.logo { padding: 8px 0; min-width: 0; }' +
        A + '.logo > a { min-width: 0; }' +
        '.menu-rond { flex: none; display: inline-flex; flex-direction: column; justify-content: center; align-items: center; gap: 4px;' +
        ' width: 40px; height: 40px; padding: 0; border-radius: 50%; border: 1px solid var(--line, #ccd); background: var(--surface, #fff);' +
        ' color: var(--text, #222); cursor: pointer; box-shadow: 0 1px 3px rgba(0,0,0,.08); }' +
        '.menu-rond > i { display: block; width: 18px; height: 2px; border-radius: 1px; background: currentColor; transition: transform .2s, opacity .2s; }' +
        '.menu-rond:hover, .menu-rond:focus-visible { border-color: var(--text, #222); outline: none; }' +
        '.menu-rond[aria-expanded="true"] > i:nth-child(1) { transform: translateY(6px) rotate(45deg); }' +
        '.menu-rond[aria-expanded="true"] > i:nth-child(2) { opacity: 0; }' +
        '.menu-rond[aria-expanded="true"] > i:nth-child(3) { transform: translateY(-6px) rotate(-45deg); }' +
        /* le menu déroulant */
        A + '.nav-links { display: none; position: absolute; top: 100%; left: 12px; flex-direction: column; flex-wrap: nowrap;' +
        ' min-width: min(260px, calc(100vw - 24px)); max-width: calc(100vw - 24px); max-height: calc(100vh - 80px); overflow-y: auto;' +
        ' background: var(--surface, #fff); border: 1px solid var(--line, #ccd); border-radius: 0 0 12px 12px; box-shadow: 0 10px 24px rgba(20,33,61,.18); padding: 4px 0; }' +
        A + '.navbar.menu-ouvert .nav-links { display: flex; }' +
        A + '.nav-links > li { border-bottom: 1px solid var(--line, #ccd); }' +
        A + '.nav-links > li:last-child { border-bottom: 0; }' +
        A + '.nav-links a { padding: 12px 18px; color: var(--text, #222); }' +
        A + '.nav-links a:hover, ' + A + '.nav-links a:focus-visible { background: var(--bg, #f4f6fa); box-shadow: none; }' +
        A + '.nav-links a.active { box-shadow: inset 4px 0 0 var(--text, #222); font-weight: 700; }' +
        A + '.theme-toggle { margin: 10px 18px; }' +
        A + '.nav-links .cloche > button { width: 100%; gap: 10px; padding: 12px 18px; color: var(--text, #222); font: inherit; font-size: 0.9rem; }' +
        A + '.nav-links .cloche > button::after { content: "Notifications"; }' +
        A + '.nav-links .cloche .compte { position: static; order: 2; }' +
        '.menu-bouton { display: block; width: 100%; text-align: left; padding: 12px 18px; background: none; border: 0;' +
        ' color: var(--text, #222); font: inherit; font-size: 0.9rem; cursor: pointer; }' +
        '.menu-bouton.discret { color: var(--muted, #667); font-size: 0.85rem; }' +
        '.menu-bouton:hover, .menu-bouton:focus-visible { background: var(--bg, #f4f6fa); outline: none; }' +
        /* plus d'en-tête ni de ligne « Connecté(e) » */
        A + 'body > header { display: none; }' +
        A + '#bandeau .connecte { display: none; }' +
        /* ronds flottants : navigation dans le menu, 💬 et clavier en petits ronds dans les coins */
        A + '.cg-nav-flottante { display: none !important; }' +
        A + 'button.cg-retour-bouton { left: 8px; bottom: 8px; width: 44px; height: 44px; padding: 0; justify-content: center; border-width: 1.5px; box-shadow: 0 2px 6px rgba(0,0,0,.18); }' +
        A + 'button.cg-retour-bouton .cg-retour-icone { font-size: 1.25rem; }' +
        A + 'button.cg-retour-bouton .cg-retour-texte { display: none; }' +
        A + 'button.cg-bouton-clavier { right: 8px; bottom: 8px; width: 44px; height: 44px; padding: 0; font-size: 0 !important; line-height: 1; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,.18); }' +
        A + 'button.cg-bouton-clavier > span { font-size: 1.35rem; }' +
        A + 'body { padding-bottom: 60px; }' +
        /* fenêtre « Dis-moi ! » (💬) : au-dessus de la barre, compacte pour tenir à l'écran à 200 % */
        A + '.cg-retour-fond { z-index: 1200; padding: 6px; }' +
        A + '.cg-retour-boite { font-size: 1rem; padding: 12px 14px; max-height: calc(100vh - 12px); border-radius: 12px; }' +
        A + '.cg-retour-boite h2 { font-size: 1.2rem; margin: 0 0 8px; padding-right: 40px; }' +
        A + 'button.cg-retour-fermer { top: 8px; right: 8px; width: 34px; height: 34px; font-size: 1rem; }' +
        A + '.cg-retour-genres { gap: 6px; margin-bottom: 8px; }' +
        A + '.cg-retour-genres button { padding: 6px 10px; font-size: 1rem; border-radius: 10px; }' +
        A + '.cg-retour-boite textarea { font-size: 1rem; padding: 6px 10px; }' +
        A + '.cg-retour-lieu { margin-bottom: 8px; font-size: 1rem; }' +
        A + '.cg-retour-actions { margin: 8px 0 4px; }' +
        A + 'button.cg-retour-envoyer { padding: 8px 18px; font-size: 1rem; }' +
        /* cours / feuilles : grille de pastilles d'exercices -> une ligne « ◀ [menu des exercices] ▶ » ; plus d'avancement global */
        A + '#avancement, ' + A + '.nav-links > li:has(> a[href$="prof.html"]), ' + A + '.exo-objectif, ' + A + '.cg-carte-barre, ' + A + '.cg-carte-av { display: none !important; }' +
        /* feuilles d'exercices : avancement gardé, en texte seul « 3 sur 11 exercices terminés » (06/12/2026) */
        A + 'body.cg-mode-feuille #avancement { display: flex !important; font-size: 1.1rem; font-weight: 600; margin: 4px 0 10px; }' +
        A + 'body.cg-mode-feuille #avancement .cg-barre { display: none; }' +
        /* textes d'explication (p.aide, consignes de saisie .aide-champ) : masqués, réaffichés par le bouton « ? » ;
           on garde les messages d'état (id, aria-live) et les « Pas encore de… » (.groupe-vide) */
        AA + 'p.aide:not([id]):not([aria-live]):not(.groupe-vide), ' + AA + '.aide-champ { display: none !important; }' +
        '.aide-rond { flex: none; width: 40px; height: 40px; padding: 0; border-radius: 50%; border: 1px solid var(--line, #ccd); background: var(--surface, #fff);' +
        ' color: var(--text, #222); font: 700 1.2rem/1 system-ui, sans-serif; cursor: pointer; box-shadow: 0 1px 3px rgba(0,0,0,.08); }' +
        '.aide-rond:hover, .aide-rond:focus-visible { border-color: var(--text, #222); outline: none; }' +
        '.zoom-ronds { order: 1; flex: none; display: inline-flex; gap: 10px; }' +
        '.zoom-rond { display: inline-flex; align-items: center; justify-content: center; }' +
        '.zoom-rond svg { display: block; }' +
        '.zoom-rond:disabled { opacity: .35; cursor: default; border-color: var(--line, #ccd); }' +
        A + 'main { zoom: var(--zoom-epure, 1); }' +
        '@media print { .zoom-ronds { display: none !important; } ' + A + 'main { zoom: 1; } }' +
        '.aide-rond[aria-pressed="true"] { background: var(--c-seconde, #2979cc); border-color: var(--c-seconde, #2979cc); color: #fff; }' +
        A + '#parties.remplace-menu { display: none !important; }' +
        '.exo-menu { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 4px 0 14px; }' +
        '.exo-menu button { flex: none; width: 44px; height: 44px; border-radius: 50%; border: 2px solid var(--c-seconde, #2979cc);' +
        ' background: var(--surface, #fff); color: var(--c-seconde, #2979cc); font-size: 1.1rem; cursor: pointer; padding: 0; }' +
        '.exo-menu button:disabled { opacity: .3; cursor: default; }' +
        /* trois icônes à droite : 📓 affichage standard, 💻 en ligne, ✓ corrigé (inversées quand actives) */
        A + '.cg-affichage, ' + A + 'label.cg-seul { display: none !important; }' +
        '.exo-menu .exo-vues { display: flex; gap: 6px; margin-left: 6px; }' +
        '.exo-menu .exo-vues[hidden] { display: none; }' +
        '.exo-menu .exo-vues button svg { width: 24px; height: 24px; display: block; margin: auto; }' +
        '.exo-menu .exo-vues button[aria-pressed="true"] { background: var(--c-seconde, #2979cc); color: #fff; }' +
        '.exo-menu .exo-vues button.corrige { border-color: #2b8a3e; color: #2b8a3e; }' +
        '.exo-menu .exo-vues button.corrige[aria-pressed="true"] { background: #2b8a3e; color: #fff; }' +
        '.exo-menu button.exo-changer { flex: 1 1 auto; width: auto; min-width: 0; border-radius: 12px; padding: 6px 14px; font: inherit;' +
        ' font-size: 1.1rem; font-weight: 700; background: var(--c-seconde, #2979cc); color: #fff; }' +
        /* fenêtre « Changer d'exercice » : tuiles « Exercice n » dans la couleur du niveau */
        '.exo-tuiles-fond { position: fixed; inset: 0; z-index: 1200; background: rgba(0,0,0,.55); display: flex; align-items: center; justify-content: center; padding: 6px; }' +
        '.exo-tuiles-fond[hidden] { display: none; }' +
        '.exo-tuiles-boite { position: relative; background: var(--surface, #fff); color: var(--text, #222); border-radius: 14px; padding: 12px 14px 16px;' +
        ' width: min(46rem, 100%); max-height: calc(100vh - 12px); overflow-y: auto; box-sizing: border-box; box-shadow: 0 8px 30px rgba(0,0,0,.35); }' +
        '.exo-tuiles-boite h2 { font-size: 1.25rem; margin: 2px 48px 12px 0; }' +
        '.exo-tuiles-fermer { position: absolute; top: 8px; right: 8px; width: 40px; height: 40px; border-radius: 50%; border: 2px solid currentColor;' +
        ' background: transparent; color: inherit; font-size: 1.1rem; cursor: pointer; padding: 0; }' +
        '.exo-tuiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(6.5em, 1fr)); gap: 10px; }' +
        '.exo-tuile { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 4.6em; padding: 6px 4px;' +
        ' border-radius: 12px; border: 3px solid transparent; background: var(--c-seconde, #2979cc); color: #fff; font: inherit; cursor: pointer; line-height: 1.1; }' +
        '.exo-tuile { position: relative; }' +
        '.exo-tuile .fait { position: absolute; top: 4px; right: 6px; font-size: 1.1rem; font-weight: 800; line-height: 1; }' +
        '.exo-tuile .mot { font-size: .95rem; font-weight: 600; }' +
        '.exo-tuile .num { font-size: 1.9rem; font-weight: 800; }' +
        '.exo-tuile .etat { display: block; width: 1.5rem; height: 1.5rem; margin-top: 2px; }' +
        '.exo-tuile .etat svg { width: 100%; height: 100%; display: block; }' +
        '.exo-tuiles-bilan { margin: -4px 0 12px; font-size: 1.1rem; font-weight: 600; }' +
        /* cours : sommaire en bandes larges « 1  Titre de la partie » */
        '.exo-tuiles.sommaire { grid-template-columns: 1fr; }' +
        '.exo-tuiles.sommaire .exo-tuile { flex-direction: row; justify-content: flex-start; gap: 14px; min-height: 3em; padding: 8px 40px 8px 14px; text-align: left; }' +
        '.exo-tuiles.sommaire .exo-tuile .num { font-size: 1.5rem; }' +
        '.exo-tuiles.sommaire .exo-tuile .mot { font-size: 1.1rem; font-weight: 700; }' +
        '.exo-tuiles.sommaire .exo-tuile .fait { top: 50%; right: 12px; transform: translateY(-50%); font-size: 1.3rem; }' +
        '.exo-tuile.vert { background: #2b8a3e; } .exo-tuile.bleu { background: #1864ab; } .exo-tuile.rouge { background: #c92a2a; }' +
        '.exo-tuile[aria-current="true"] { border-color: var(--text, #222); box-shadow: 0 0 0 3px var(--surface, #fff) inset; }' +
        '.exo-tuile:focus-visible { outline: 3px solid var(--text, #222); outline-offset: 2px; }' +
        /* titre d'exercice allégé : « Exercice 3 ★ » (étoiles pleines seulement, dans la couleur du niveau) ;
           compétence et référence du manuel masquées */
        A + '.cadre.exo .exo-comp, ' + A + '.cadre.exo .exo-manuel { display: none; }' +
        A + '.cadre.exo .cadre-titre { align-items: center; gap: 4px 12px; }' +
        A + '.cadre.exo.niv-vert .cadre-titre::after { content: "★"; }' +
        A + '.cadre.exo.niv-bleu .cadre-titre::after { content: "★★"; }' +
        A + '.cadre.exo.niv-rouge .cadre-titre::after { content: "★★★"; font-size: 1em; }' +
        /* questions numérotées : numéro dans un cadre simple calé à gauche, grand espace, énoncés tous alignés */
        A + '.feuille ol { list-style: none; padding-left: 0; }' +
        A + '.feuille ol > li { position: relative; padding-left: 3.4em; min-height: 2em; }' +
        A + '.feuille ol > li::before { content: counter(list-item); position: absolute; left: 0; top: 0;' +
        ' min-width: 2em; height: 2em; padding: 0 4px; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center;' +
        ' border: 1.5px solid currentColor; border-radius: 6px; font-weight: 700; line-height: 1; }' +
        A + '.feuille ol[type="a"] > li::before { content: counter(list-item, lower-alpha); }';    // la fin de la page peut remonter au-dessus des deux ronds
    (document.head || racine).appendChild(css);

    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

    document.addEventListener('DOMContentLoaded', function () {
        var nav = document.querySelector('.navbar'), menu = nav && nav.querySelector('.nav-links'), logo = nav && nav.querySelector('.logo');
        if (!menu || !logo) return;
        if (!menu.id) menu.id = 'menu-site';

        var bt = el('button', 'menu-rond');
        bt.type = 'button';
        bt.setAttribute('aria-controls', menu.id);
        bt.innerHTML = '<i></i><i></i><i></i>';
        logo.appendChild(bt);                     // juste après « Année 2026-2027 - Lycée Lebrun »

        // bouton « ? » à droite du menu : affiche / masque les textes d'explication de la page (masqués à chaque arrivée)
        var aide = el('button', 'aide-rond', '?');
        aide.type = 'button';
        function majAides(oui) {
            racine.classList.toggle('montrer-aides', oui);
            aide.setAttribute('aria-pressed', oui ? 'true' : 'false');
            aide.title = oui ? 'Masquer les explications' : 'Afficher les explications';
            aide.setAttribute('aria-label', aide.title);
        }
        majAides(false);
        aide.onclick = function () { majAides(!racine.classList.contains('montrer-aides')); };
        logo.appendChild(aide);

        /* loupes + / − (06/12/2026) : à droite du rond ⛶ (CSS order : le ⛶ est posé plus tard par cours-gc.js / moteur.js).
           Zoom du contenu seulement (<main>, CSS zoom : le texte se réarrange, pas de défilement de côté) ;
           la barre, 💬 et le clavier gardent leur taille. Retenu sur l'appareil. */
        var CLE_ZOOM = 'site-maths-zoom-epure', PAS = [1, 1.25, 1.5, 1.75, 2, 2.5, 3], iz = 0;
        try { iz = Math.max(0, PAS.indexOf(+localStorage.getItem(CLE_ZOOM))); } catch (e) {}
        var groupe = el('span', 'zoom-ronds');
        function loupe(signe) {
            var b = el('button', 'aide-rond zoom-rond'); b.type = 'button';
            b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3L20.5 20.5"/><path d="M7.5 10.5h6' + (signe > 0 ? 'M10.5 7.5v6' : '') + '"/></svg>';
            b.onclick = function () { zoomer(iz + signe); };
            groupe.appendChild(b); return b;
        }
        var plus = loupe(1), moins = loupe(-1);
        groupe.insertBefore(moins, plus);
        function zoomer(i) {
            iz = Math.max(0, Math.min(PAS.length - 1, i));
            var z = PAS[iz], pc = Math.round(z * 100) + ' %';
            racine.style.setProperty('--zoom-epure', z);
            try { localStorage.setItem(CLE_ZOOM, z === 1 ? '' : String(z)); } catch (e) {}
            plus.disabled = iz === PAS.length - 1; moins.disabled = iz === 0;
            plus.title = 'Agrandir (' + pc + ')'; moins.title = 'Rétrécir (' + pc + ')';
            plus.setAttribute('aria-label', plus.title); moins.setAttribute('aria-label', moins.title);
            // ce qui se place en pixels (surlignages de cours-gc.js…) se recalcule comme après un redimensionnement
            try { window.dispatchEvent(new Event('resize')); } catch (e) {}
        }
        zoomer(iz);
        logo.appendChild(groupe);

        /* entrées propres à la page, recalculées à chaque ouverture (elles apparaissent après le chargement) :
           📄 / 🧑‍🎓 des ronds flottants, « Se déconnecter », puis « Quitter le mode accessibilité » tout en bas */
        function entreesPage() {
            menu.querySelectorAll('.menu-page').forEach(function (x) { x.remove(); });
            var ajouts = [];
            document.querySelectorAll('.cg-nav-flottante a').forEach(function (a) {
                var b = el('a', null, (a.querySelector('.cg-retour-icone') || {}).textContent + ' ' + (a.getAttribute('aria-label') || ''));
                b.href = a.href; ajouts.push(b);
            });
            var deco = document.querySelector('#bandeau .connecte button');
            if (deco) {
                var code = (document.querySelector('#bandeau .connecte strong') || {}).textContent || '';
                var d = el('button', 'menu-bouton', 'Se déconnecter' + (code ? ' (' + code + ')' : ''));
                d.type = 'button'; d.onclick = function () { ouvrir(false); deco.click(); };
                ajouts.push(d);
            }
            var quitter = el('button', 'menu-bouton discret', 'Revenir à la vue classique');
            quitter.type = 'button';
            quitter.onclick = function () { try { localStorage.setItem(CLE, ''); } catch (e) {} location.reload(); };
            ajouts.push(quitter);
            ajouts.forEach(function (x) { var li = el('li', 'menu-page'); li.appendChild(x); menu.appendChild(li); });
        }

        function ouvrir(oui) {
            if (oui) entreesPage();
            nav.classList.toggle('menu-ouvert', oui);
            bt.setAttribute('aria-expanded', oui ? 'true' : 'false');
            bt.setAttribute('aria-label', oui ? 'Fermer le menu' : 'Ouvrir le menu');
            bt.title = bt.getAttribute('aria-label');
        }
        ouvrir(false);
        bt.addEventListener('click', function (e) { e.stopPropagation(); ouvrir(!nav.classList.contains('menu-ouvert')); });
        // un clic dehors ferme le menu ; un clic sur un lien aussi (la cloche et « Sombre » le laissent ouvert)
        document.addEventListener('click', function (e) {
            if (!nav.classList.contains('menu-ouvert')) return;
            if (!menu.contains(e.target) || (e.target.closest && e.target.closest('.nav-links a'))) ouvrir(false);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && nav.classList.contains('menu-ouvert')) { ouvrir(false); bt.focus(); }
        });
    });

    /* Pastilles d'exercices (cours-gc.js, #parties) remplacées par « ◀ [Changer d'exercice] ▶ ». Le bouton du milieu ouvre
       une fenêtre de grosses tuiles « Exercice n » (couleur du niveau, rien d'autre). Les pastilles restent dans la page,
       masquées : les tuiles les « cliquent ». */
    document.addEventListener('DOMContentLoaded', function () {
        var grille = document.getElementById('parties');
        if (!grille) return;
        var barre = null, changer, prec, suiv, fond, tuiles, bilan = null, vues, boutonsVue = {}, actif = 0, dernier = {};
        var SVG = {
            standard: '<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z"/><path d="M6 3v18"/><path d="M4 7h4M4 12h4M4 17h4M10 8h6M10 12h6"/>',
            enligne: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
            corrige: '<path d="M7.5 12.5l3 3 6-6.5"/>'
        };
        function svg(nom) {
            return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SVG[nom] + '</svg>';
        }
        // les choix « Affichage » (cours-gc.js) de l'exercice ouvert
        function secActive() { return Array.prototype.filter.call(document.querySelectorAll('section.partie'), function (x) { return !x.hidden; })[0]; }
        function radiosActifs() {
            var sec = secActive();
            return sec ? Array.prototype.slice.call(sec.querySelectorAll('.cg-affichage input[type="radio"]')) : [];
        }
        // cours : cases « N'afficher que la version complétée » des cadres de la partie
        function casesActives() {
            var sec = secActive();
            return sec ? Array.prototype.filter.call(sec.querySelectorAll('label.cg-seul input[type="checkbox"]'), function (c) { return !c.parentNode.hidden; }) : [];
        }
        function modeActif() {
            var r = radiosActifs().filter(function (x) { return x.checked; })[0];
            if (r) return r.value;
            var cs = casesActives();
            if (!cs.length) return null;
            return cs.every(function (c) { return c.checked; }) ? 'corrige' : 'enligne';
        }
        function choisirMode(mode) {
            var rs = radiosActifs();
            if (rs.length) rs.forEach(function (r) { if (r.value === mode && !r.checked) r.click(); });
            else {
                casesActives().forEach(function (c) { if (c.checked !== (mode === 'corrige')) c.click(); });
                window.scrollTo({ top: barre.getBoundingClientRect().top + window.scrollY - 8, behavior: 'smooth' });
            }
            majVues();
        }
        function majVues() {
            if (!vues) return;
            var m = modeActif();
            vues.hidden = !m;
            if (m && m !== 'corrige') dernier[actif] = m;
            Object.keys(boutonsVue).forEach(function (k) { boutonsVue[k].setAttribute('aria-pressed', m === k ? 'true' : 'false'); });
        }
        function onglets() { return Array.prototype.slice.call(grille.querySelectorAll('.cg-onglet')); }
        function infos(b) {
            var num = (b.querySelector('.cg-onglet-num') || {}).textContent || '';
            var et = b.querySelector('.cg-onglet-etoiles');
            var niv = et ? (/\b(vert|bleu|rouge)\b/.exec(et.className) || [])[1] || '' : '';
            return { num: num, niv: niv, mot: /^Exercice/.test(b.title || '') ? 'Exercice' : 'Partie',
                     court: et ? '' : ((b.querySelector('.cg-onglet-titre') || {}).textContent || '') };
        }
        function fermer() { fond.hidden = true; changer.focus(); }
        function ouvrirTuiles() {
            var liste = onglets();
            tuiles.innerHTML = '';
            liste.forEach(function (b, i) {
                var x = infos(b), t = el('button', 'exo-tuile' + (x.niv ? ' ' + x.niv : ''));
                t.type = 'button';
                var fini = b.classList.contains('fini'), commence = b.classList.contains('commence');
                var etatTxt = fini ? ', terminé' : '';
                if (x.mot === 'Partie') {
                    t.appendChild(el('span', 'num', x.num)); t.appendChild(el('span', 'mot', x.court));
                    if (fini) { var f = el('span', 'fait', '✓'); f.setAttribute('aria-hidden', 'true'); t.appendChild(f); }
                } else {
                    // exercices (06/12/2026) : le numéro seul + l'état : ✓ terminé, ✓ en pointillé commencé, ✗ pas commencé
                    t.appendChild(el('span', 'num', x.num));
                    var e = el('span', 'etat'); e.setAttribute('aria-hidden', 'true');
                    e.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
                        (fini ? '<path stroke-width="3.2" d="M5 12.5l4.5 4.5L19 7"/>'
                              : commence ? '<path stroke-width="2.6" stroke-dasharray="2.2 3" d="M5 12.5l4.5 4.5L19 7"/>'
                              : '<path stroke-width="2.6" d="M7 7l10 10M17 7L7 17"/>') + '</svg>';
                    t.appendChild(e);
                    etatTxt = fini ? ', terminé' : commence ? ', commencé' : ', pas commencé';
                }
                t.setAttribute('aria-label', x.mot + ' ' + x.num + (x.court ? ' : ' + x.court : '') + ({ vert: ', facile', bleu: ', moyen', rouge: ', difficile' }[x.niv] || '') + etatTxt);
                if (i === actif) t.setAttribute('aria-current', 'true');
                t.onclick = function () { fond.hidden = true; b.click(); changer.focus(); };
                tuiles.appendChild(t);
            });
            if (bilan) {
                var nF = liste.filter(function (b) { return b.classList.contains('fini'); }).length;
                bilan.textContent = nF + ' sur ' + liste.length + ' exercice' + (liste.length > 1 ? 's' : '') + ' terminé' + (nF > 1 ? 's' : '');
            }
            fond.hidden = false;
            var c = tuiles.querySelector('[aria-current]') || tuiles.firstChild;
            if (c) c.focus();
        }
        function majMenu() {
            var liste = onglets();
            if (!liste.length) return;
            if (!barre) {
                var mot = infos(liste[0]).mot;
                barre = el('div', 'exo-menu');
                prec = el('button', null, '◀'); prec.type = 'button'; prec.setAttribute('aria-label', mot + ' précédent' + (mot === 'Partie' ? 'e' : ''));
                suiv = el('button', null, '▶'); suiv.type = 'button'; suiv.setAttribute('aria-label', mot + ' suivant' + (mot === 'Partie' ? 'e' : ''));
                changer = el('button', 'exo-changer', mot === 'Partie' ? 'Menu de la séquence' : 'Changer d\'exercice'); changer.type = 'button';
                changer.setAttribute('aria-haspopup', 'dialog');
                barre.appendChild(prec); barre.appendChild(changer); barre.appendChild(suiv);
                vues = el('div', 'exo-vues'); vues.setAttribute('role', 'group'); vues.setAttribute('aria-label', 'Affichage de l\'exercice');
                (mot === 'Partie'
                    ? [['enligne', 'Version à compléter (saisie ou clic)'], ['corrige', 'Version complétée']]
                    : [['standard', 'Affichage standard (comme sur la feuille)'], ['enligne', 'À compléter en ligne'], ['corrige', 'Voir le corrigé']]).forEach(function (o) {
                    var b = el('button', o[0]); b.type = 'button'; b.innerHTML = svg(o[0]);
                    b.title = o[1]; b.setAttribute('aria-label', o[1]);
                    b.onclick = function () {
                        // ✓ : un 2e appui revient à l'affichage d'avant
                        if (o[0] === 'corrige' && modeActif() === 'corrige') choisirMode(dernier[actif] || 'enligne');
                        else choisirMode(o[0]);
                    };
                    boutonsVue[o[0]] = b; vues.appendChild(b);
                });
                barre.appendChild(vues);
                grille.parentNode.insertBefore(barre, grille);
                grille.classList.add('remplace-menu');
                prec.onclick = function () { var b = onglets()[actif - 1]; if (b) b.click(); };
                suiv.onclick = function () { var b = onglets()[actif + 1]; if (b) b.click(); };
                fond = el('div', 'exo-tuiles-fond'); fond.hidden = true;
                var boite = el('div', 'exo-tuiles-boite');
                boite.setAttribute('role', 'dialog'); boite.setAttribute('aria-modal', 'true'); boite.setAttribute('aria-labelledby', 'exo-tuiles-titre');
                var h = el('h2', null, mot === 'Partie' ? 'Sommaire' : 'Choisis un exercice'); h.id = 'exo-tuiles-titre';
                var x = el('button', 'exo-tuiles-fermer', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Fermer');
                tuiles = el('div', 'exo-tuiles' + (mot === 'Partie' ? ' sommaire' : ''));
                boite.appendChild(x); boite.appendChild(h);
                if (mot !== 'Partie') { bilan = el('p', 'exo-tuiles-bilan'); boite.appendChild(bilan); }
                boite.appendChild(tuiles); fond.appendChild(boite);
                document.body.appendChild(fond);
                changer.onclick = ouvrirTuiles;
                x.onclick = fermer;
                fond.addEventListener('click', function (e) { if (e.target === fond) fermer(); });
                fond.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); });
            }
            actif = 0;
            liste.forEach(function (b, i) { if (b.getAttribute('aria-selected') === 'true') actif = i; });
            prec.disabled = actif === 0; suiv.disabled = actif === liste.length - 1;
            majVues();
        }
        var attente = null;
        new MutationObserver(function () { clearTimeout(attente); attente = setTimeout(majMenu, 30); })
            .observe(grille, { childList: true, subtree: true, attributes: true, characterData: true, attributeFilter: ['aria-selected', 'class'] });
        majMenu();
    });
})();

/* ---------- Outils communs (💬 signaler un problème, 🖍 surligneur, clavier maths) : outils-page.js ---------- */
(function () {
    var sc = document.currentScript;
    if (!sc || document.querySelector('script[src*="outils-page.js"]')) return;
    var s = document.createElement('script');
    s.src = sc.src.replace(/site\.js(\?.*)?$/, '') + 'outils-page.js?v=20261212b';
    document.head.appendChild(s);
})();
