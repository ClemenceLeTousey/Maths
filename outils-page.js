/* Outils communs à toutes les pages du site : petit rail de boutons ronds en bas à droite.
   - 💬 Signaler un problème : le message part dans la messagerie de l'espace élève (envoyer_message),
     avec la page, l'endroit sélectionné et l'appareil. Sans connexion, il attend sur l'appareil.
   - 🖍 Surligneur (jaune, vert, rose, gomme) : surlignages gardés dans ce navigateur, page par page.
   - ⌨ Clavier maths : seulement s'il y a des cases à remplir sur la page ; écrit dans la dernière case touchée.
   💬 est seul en bas à gauche ; les ronds évitent le clavier maths de la page (jamais chevauché).
   Chargé par barre.js et site.js. Une page qui a déjà son propre outil garde le sien :
   rail des TP (.tp-rail), cours / feuilles GC (surligneur, clavier et bulle propres), questions de l'espace élève (clavier). */
(function () {
    'use strict';
    if (window.OutilsPage || window.top !== window.self) return;
    if (/\/prof\.html$|diaporama/i.test(location.pathname)) return;
    window.OutilsPage = true;

    var script = document.currentScript;
    var base = script ? script.src.replace(/outils-page\.js(\?.*)?$/, '') : '';
    var URL_DEF = 'https://cxpupcwsafrfxdlgytwh.supabase.co', CLE_DEF = 'sb_publishable_ryT5LKm_TWnjc9u1fxqShA_s-jmtT34';
    var CLE_ATTENTE = 'outils-page:attente', CLE_SURL = 'outils-page:surl:' + location.pathname;

    function el(tag, classe, html) { var e = document.createElement(tag); if (classe) e.className = classe; if (html != null) e.innerHTML = html; return e; }
    function lire(c, d) { try { var v = JSON.parse(localStorage.getItem(c)); return v == null ? d : v; } catch (e) { return d; } }
    function ecrire(c, v) { try { if (v == null) localStorage.removeItem(c); else localStorage.setItem(c, JSON.stringify(v)); } catch (e) {} }
    function session() { var s = lire('interactif-session', null); return s && s.jeton ? s : null; }

    var CSS = [
        '.po-rail{position:fixed;right:var(--po-d,16px);bottom:var(--po-b,16px);z-index:950;display:flex;flex-direction:column-reverse;gap:10px;align-items:flex-end}',
        '.po-rail>button,.tp-rail>button.po-bulle{position:relative;width:46px;height:46px;border-radius:50%;font-size:1.3rem;line-height:1;padding:0;display:grid;place-items:center;',
        'border:1px solid var(--line,#d5dbe6);background:var(--surface,#fff);color:var(--text,#14213d);box-shadow:0 2px 10px rgba(0,0,0,.18);cursor:pointer;font-family:inherit}',
        /* 💬 à gauche, pour laisser le coin droit aux outils et au clavier maths de la page */
        '.po-rail.po-rail-g{right:auto;left:var(--po-g,16px);bottom:var(--po-gb,16px);align-items:flex-start}',
        '.po-rail-g button.po-outil .po-lib{right:auto;left:54px}',
        '.po-rail>button:focus-visible{outline:3px solid #2f6fdf;outline-offset:2px}',
        '.po-rail>button[aria-expanded="true"]{border:2px solid #2f6fdf}',
        '.po-rail>button.po-choix{border:3px dashed #2f6fdf}',
        '.po-rail>button.po-actif{border:3px solid #2f6fdf;box-shadow:0 0 0 3px rgba(47,111,223,.25),0 2px 10px rgba(0,0,0,.18)}',
        '.po-rail>button[hidden]{display:none}',
        /* texte qui se déplie au survol, à gauche du rond */
        'button.po-outil .po-lib{position:absolute;right:54px;top:50%;transform:translateY(-50%);white-space:nowrap;font:600 14px/1.2 Lexend,system-ui,sans-serif;',
        'background:var(--surface,#fff);color:var(--text,#14213d);border:1px solid var(--line,#d5dbe6);border-radius:999px;padding:6px 12px;box-shadow:0 2px 8px rgba(0,0,0,.15);',
        'opacity:0;pointer-events:none;transition:opacity .15s}',
        'button.po-outil:hover .po-lib,button.po-outil:focus-visible .po-lib{opacity:1}',
        '.po-pastille{position:absolute;top:-2px;right:-2px;width:12px;height:12px;border-radius:50%;background:#e8590c;border:2px solid var(--surface,#fff)}',
        '.po-pastille[hidden]{display:none}',
        '.po-panneau{position:fixed;right:calc(var(--po-d,16px) + 60px);bottom:var(--po-b,16px);z-index:951;width:min(380px,calc(100vw - 96px));max-height:calc(100vh - 120px);overflow:auto;box-sizing:border-box;',
        'background:var(--surface,#fff);color:var(--text,#14213d);border:1px solid var(--line,#d5dbe6);border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.25);padding:10px 14px 12px;',
        'font:16px/1.4 Lexend,system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}',
        '.po-panneau.po-gauche{right:auto;left:calc(var(--po-g,16px) + 60px);bottom:var(--po-gb,16px)}',
        '.po-panneau[hidden]{display:none}',
        '.po-panneau *{box-sizing:border-box}',
        '.po-tete{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;font-weight:700}',
        '.po-tete button{background:none;border:0;color:inherit;opacity:.6;font-size:1.05rem;cursor:pointer;padding:2px 6px}',
        '.po-genres{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}',
        '.po-genres button{flex:1 1 auto;border:1px solid var(--line,#d5dbe6);background:transparent;color:inherit;border-radius:999px;padding:6px 10px;font:inherit;font-size:.9rem;cursor:pointer}',
        '.po-genres button[aria-pressed="true"]{border:2px solid #2f6fdf;background:rgba(47,111,223,.1);font-weight:600}',
        '.po-apropos{display:flex;gap:6px;align-items:flex-start;font-size:.88rem;margin:0 0 6px;opacity:.9}',
        '.po-apropos[hidden]{display:none}',
        '.po-panneau textarea{display:block;width:100%;min-height:6.5em;resize:vertical;border:1px solid var(--line,#c9d1de);border-radius:8px;padding:8px;font:inherit;background:transparent;color:inherit}',
        '.po-bas{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:8px}',
        '.po-envoyer{background:#2f6fdf;color:#fff;border:0;border-radius:8px;padding:8px 16px;font:inherit;font-weight:600;cursor:pointer}',
        '.po-envoyer:disabled{opacity:.5;cursor:default}',
        '.po-etat{font-size:.88rem}',
        '.po-etat.ok{color:#1e7b34;font-weight:600}.po-etat.non{color:#b42318}',
        '.po-info{font-size:.85rem;opacity:.85;margin:6px 0 0}',
        '.po-info a{color:#2f6fdf}',
        /* surligneur */
        '.po-palette{position:fixed;right:calc(var(--po-d,16px) + 60px);z-index:951;display:flex;gap:8px;align-items:center;padding:8px 10px;background:var(--surface,#fff);',
        'border:1px solid var(--line,#d5dbe6);border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.18)}',
        '.po-palette[hidden]{display:none}',
        '.po-palette button{width:30px;height:30px;border-radius:50%;padding:0;border:1px solid rgba(0,0,0,.3);cursor:pointer;background:var(--surl,#fff);display:grid;place-items:center}',
        '.po-palette button[aria-pressed="true"]{box-shadow:0 0 0 2px var(--surface,#fff),0 0 0 4px var(--text,#14213d)}',
        'body.po-surl-mode{cursor:text}',
        'body.po-surl-gomme mark.po-surl{cursor:pointer}',
        'mark.po-surl{color:inherit;padding:0;border-radius:3px}',
        'mark.po-surl-j{background:rgba(255,212,59,.7)}mark.po-surl-v{background:rgba(105,219,124,.65)}mark.po-surl-r{background:rgba(247,131,172,.65)}',
        'html[data-theme="dark"] mark.po-surl,html[data-theme="sombre"] mark.po-surl{color:#111}',
        /* clavier maths */
        '.po-clavier{position:fixed;right:calc(var(--po-d,16px) + 60px);bottom:var(--po-b,16px);z-index:951;width:min(330px,calc(100vw - 96px));background:var(--surface,#fff);color:var(--text,#14213d);',
        'border:1px solid var(--line,#d5dbe6);border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.25);padding:8px 10px 10px;font:16px/1.3 Lexend,system-ui,sans-serif}',
        '.po-clavier[hidden]{display:none}',
        '.po-touches{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}',
        '.po-touches button{min-height:40px;border:1px solid var(--line,#c9d1de);border-radius:8px;background:var(--surface-2,#f4f6fa);color:inherit;',
        'font:600 18px/1 "Cambria Math","STIX Two Math","Latin Modern Math",serif;cursor:pointer;padding:0}',
        '.po-touches button:active{transform:translateY(1px)}',
        '.po-touches button.po-large{grid-column:span 2;font:600 15px/1 Lexend,system-ui,sans-serif}',
        '.po-cible{font-size:.82rem;opacity:.8;margin:0 0 6px}',
        '.po-icone-clavier{display:flex;flex-direction:column;align-items:center;gap:1px;font:700 14px/1 system-ui,sans-serif}',
        '.po-icone-clavier svg{display:block}',
        /* le clavier propre à la page s'ouvre avec le rond x² : son bouton flottant n'a plus lieu d'être */
        'html.po-relais-clavier button.cg-bouton-clavier{display:none!important}',
        '@media print{.po-rail,.po-panneau,.po-palette,.po-clavier{display:none!important}mark.po-surl{background:none!important}}'
    ].join('\n');

    var rail = null, panneaux = [];
    function fermerAutres(sauf) {
        panneaux.forEach(function (p) { if (p !== sauf && !p.el.hidden) p.fermer(); });
    }
    function rond(icone, libelle) {
        var b = el('button', null, icone + '<span class="po-lib" aria-hidden="true">' + libelle + '</span>');
        b.type = 'button'; b.setAttribute('aria-label', libelle);
        return b;
    }

    /* =================== 💬 Signaler un problème =================== */
    var GENRES = { souci: { icone: '⚠️', lib: 'Quelque chose ne marche pas', court: 'Problème signalé' },
                   idee: { icone: '💡', lib: 'J’ai une idée', court: 'Idée' } };
    function appareil() {
        var ua = navigator.userAgent;
        return /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPad' : /iPhone/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' :
            /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'Chromebook' : /Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'appareil inconnu';
    }
    function rpc(f, args) {
        var cfg = window.INTERACTIF_CONFIG || {}, url = cfg.url || URL_DEF, cle = cfg.cle || CLE_DEF;
        var h = { 'Content-Type': 'application/json', apikey: cle };
        if (!/^sb_/.test(cle)) h.Authorization = 'Bearer ' + cle;
        return fetch(url + '/rest/v1/rpc/' + f, { method: 'POST', headers: h, body: JSON.stringify(args) })
            .then(function (r) { return r.text().then(function (t) { var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {} if (!r.ok) throw new Error((d && d.message) || String(r.status)); return d; }); });
    }
    function envoyerAttente() {
        var s = session(), l = lire(CLE_ATTENTE, []);
        if (!s || !l.length) return Promise.resolve();
        var t = l[0];
        return rpc('envoyer_message', { p_jeton: s.jeton, p_texte: t, p_image: null }).then(function () {
            var r = lire(CLE_ATTENTE, []); r.shift(); ecrire(CLE_ATTENTE, r.length ? r : null);
            return envoyerAttente();
        }, function () {});
    }
    function texteSelection() {
        var sel = window.getSelection && window.getSelection();
        if (!sel || sel.isCollapsed || !sel.rangeCount) return '';
        var n = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentNode);
        if (n && n.closest && n.closest('.po-outil')) return '';
        return String(sel).replace(/\s+/g, ' ').trim().slice(0, 200);
    }
    // endroit de la page : titre de la section la plus proche du dernier clic
    var dernierClic = null;
    document.addEventListener('pointerdown', function (e) { if (!e.target.closest || !e.target.closest('.po-outil')) dernierClic = e.target; }, true);
    function endroit() {
        var n = dernierClic, t = '';
        while (n && n !== document.body && !t) {
            var p = n;
            while (p && !t) {
                if (/^H[1-4]$/.test(p.tagName) || (p.classList && (p.classList.contains('pill') || p.classList.contains('exo-h')))) t = p.textContent;
                p = p.previousElementSibling;
            }
            n = n.parentElement;
            if (n && !t) { var h = n.querySelector && n.querySelector(':scope > h2, :scope > h3, :scope > .exo-h, :scope > header h2'); if (h) t = h.textContent; }
        }
        return t.replace(/\s+/g, ' ').trim().slice(0, 100);
    }

    function bulle(cible) {
        var b = rond('💬', 'Signaler un problème');
        b.classList.add('po-bulle', 'po-outil');
        var pastille = el('span', 'po-pastille'); pastille.hidden = true; b.appendChild(pastille);
        var p = el('div', 'po-panneau po-outil' + (cible.classList.contains('po-rail-g') ? ' po-gauche' : ''));
        p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Signaler un problème');
        p.innerHTML = '<div class="po-tete"><span>💬 Signaler un problème</span><button type="button" aria-label="Fermer">✕</button></div>' +
            '<div class="po-genres" role="group" aria-label="Type de message"></div>' +
            '<label class="po-apropos"><input type="checkbox" checked> <span></span></label>' +
            '<textarea placeholder="Explique ce qui se passe : ce que tu as fait, ce qui ne marche pas…" aria-label="Ton message"></textarea>' +
            '<div class="po-bas"><span class="po-etat" role="status"></span><button type="button" class="po-envoyer">Envoyer</button></div>' +
            '<p class="po-info"></p>';
        var genre = 'souci', boutonsG = {}, zoneG = p.querySelector('.po-genres');
        Object.keys(GENRES).forEach(function (g) {
            var x = el('button', null, GENRES[g].icone + ' ' + GENRES[g].lib); x.type = 'button';
            x.onclick = function () { genre = g; maj(); }; boutonsG[g] = x; zoneG.appendChild(x);
        });
        var apropos = p.querySelector('.po-apropos'), caseA = apropos.querySelector('input'), libA = apropos.querySelector('span');
        var txt = p.querySelector('textarea'), etat = p.querySelector('.po-etat'), go = p.querySelector('.po-envoyer'), info = p.querySelector('.po-info');
        var contexte = { sel: '', lieu: '' };
        function maj() {
            Object.keys(boutonsG).forEach(function (g) { boutonsG[g].setAttribute('aria-pressed', g === genre ? 'true' : 'false'); });
            txt.placeholder = genre === 'idee' ? 'Ton idée pour améliorer cette page…' : 'Explique ce qui se passe : ce que tu as fait, ce qui ne marche pas…';
            var s = session();
            info.innerHTML = s ? 'Ta professeure lit ce message ; sa réponse arrive dans l’onglet <a href="' + base + 'espace-eleve/#echange">Messages</a> de ton espace élève.'
                : 'Tu n’es pas connecté à ton <a href="' + base + 'espace-eleve/">espace élève</a> : ton message attendra sur cet appareil et partira dès ta prochaine connexion.';
            pastille.hidden = !lire(CLE_ATTENTE, []).length;
        }
        function ouvrir() {
            fermerAutres(obj);
            contexte = { sel: texteSelection(), lieu: endroit() };
            var a = contexte.sel ? '« ' + contexte.sel + ' »' : contexte.lieu;
            apropos.hidden = !a; libA.textContent = 'À propos de : ' + a; caseA.checked = true;
            etat.textContent = ''; etat.className = 'po-etat';
            p.hidden = false; b.setAttribute('aria-expanded', 'true'); maj();
            setTimeout(function () { txt.focus(); }, 30);
        }
        function fermer() { p.hidden = true; b.setAttribute('aria-expanded', 'false'); }
        var obj = { el: p, fermer: fermer };
        panneaux.push(obj);
        // la sélection est lue au moment de l'appui (le clic peut la défaire)
        b.addEventListener('mousedown', function (e) { e.preventDefault(); });
        b.onclick = function () { if (p.hidden) ouvrir(); else fermer(); };
        p.querySelector('.po-tete button').onclick = function () { fermer(); b.focus(); };
        p.addEventListener('keydown', function (e) { if (e.key === 'Escape') { fermer(); b.focus(); } });
        go.onclick = function () {
            var m = txt.value.trim();
            if (!m) { etat.textContent = 'Écris d’abord ton message.'; etat.className = 'po-etat non'; txt.focus(); return; }
            var ou = !apropos.hidden && caseA.checked ? [contexte.lieu, contexte.sel ? '« ' + contexte.sel + ' »' : ''].filter(Boolean).join(' · ') : '';
            var page = location.pathname.replace(/^.*?\/Maths\//, '').replace(/^\//, '') + location.hash;
            var texte = GENRES[genre].icone + ' ' + GENRES[genre].court + ' · ' + (document.title || 'page du site') + '\n' + decodeURIComponent(page) +
                (ou ? '\n' + ou : '') + '\n\n' + m + '\n\n— ' + appareil() + ', ' + window.innerWidth + ' px';
            var l = lire(CLE_ATTENTE, []); l.push(texte); ecrire(CLE_ATTENTE, l);
            txt.value = '';
            if (!session()) { etat.textContent = 'Message gardé : il partira à ta prochaine connexion.'; etat.className = 'po-etat ok'; maj(); return; }
            go.disabled = true; etat.textContent = 'Envoi…'; etat.className = 'po-etat';
            envoyerAttente().then(function () {
                go.disabled = false;
                var reste = lire(CLE_ATTENTE, []).length;
                etat.textContent = reste ? 'Pas de réseau : le message partira plus tard.' : 'Message envoyé, merci !';
                etat.className = 'po-etat ok'; maj();
            });
        };
        maj();
        cible.appendChild(b); document.body.appendChild(p);
        window.addEventListener('interactif-session', function () { envoyerAttente().then(maj); });
    }

    /* =================== 🖍 Surligneur =================== */
    var COULEURS = { j: { nom: 'jaune', hex: '#ffd43b' }, v: { nom: 'vert', hex: '#69db7c' }, r: { nom: 'rose', hex: '#f783ac' } };
    var GOMME = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M15.5 3.5l5 5-10 10H6l-3-3 12.5-12z" fill="#f4a6b8" stroke="#555" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 10l5 5" stroke="#555" stroke-width="1.5"/><path d="M3 21h18" stroke="#888" stroke-width="1.5" stroke-linecap="round"/></svg>';
    function iconeSurl(hex) {
        return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M14.5 3.5l6 6-9 9H8.5l-3-3v-3z" fill="' + hex + '" stroke="#444" stroke-width="1.4" stroke-linejoin="round"/><path d="M5.5 15.5L3 21h5.5l1-2.5" fill="#fff" stroke="#444" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    }
    var EXCLUS = 'button, input, textarea, select, option, svg, canvas, script, style, noscript, nav, mjx-container, .MathJax, .katex, [contenteditable], .po-outil, .tp-outil, .barre-site, .navbar, .barre-licence, .barre-vocab';
    var surl = [], zoneS = null, occupe = false, dernierTexte = null;

    /* Textes surlignables de la page, dans l'ordre. Une formule KaTeX (même un simple « 2 ») compte comme un seul bloc
       (« atome » : { atome: élément .katex, data: source TeX, length }) : on la surligne en entier, en l'entourant d'un
       <mark>, sans jamais toucher à son intérieur (11/12/2026 ; avant, les formules ne pouvaient pas être surlignées). */
    function atome(k) {
        var an = k.querySelector('annotation'), d = (an ? an.textContent : k.textContent) || '∘';
        return { atome: k, data: d, length: d.length };
    }
    function textes() {
        var l = [];
        (function parcourir(n) {
            for (var c = n.firstChild; c; c = c.nextSibling) {
                if (c.nodeType === 3) { l.push(c); continue; }
                if (c.nodeType !== 1) continue;
                if (c.classList.contains('katex')) { l.push(atome(c)); continue; }
                if (c.matches(EXCLUS)) continue;
                parcourir(c);
            }
        })(zoneS);
        return l;
    }
    function effacerMarques() {
        document.querySelectorAll('mark.po-surl').forEach(function (m) {
            var p = m.parentNode; if (!p) return;
            while (m.firstChild) p.insertBefore(m.firstChild, m);
            p.removeChild(m); p.normalize();
        });
    }
    // position d'un passage dans le texte de la page : même texte, entourage le plus ressemblant
    function trouver(tout, r) {
        var meilleur = -1, score = -1, i = tout.indexOf(r.q);
        while (i >= 0) {
            var av = tout.slice(Math.max(0, i - r.p.length), i), ap = tout.slice(i + r.q.length, i + r.q.length + r.s.length), sc = 0, k;
            for (k = 1; k <= Math.min(av.length, r.p.length) && av[av.length - k] === r.p[r.p.length - k]; k++) sc++;
            for (k = 0; k < Math.min(ap.length, r.s.length) && ap[k] === r.s[k]; k++) sc++;
            if (sc > score) { score = sc; meilleur = i; }
            i = tout.indexOf(r.q, i + 1);
        }
        return meilleur;
    }
    function appliquer(force) {
        if (!zoneS) return;
        var nodes = textes(), tout = nodes.map(function (t) { return t.data; }).join('');
        if (!force && tout === dernierTexte && (!surl.length || document.querySelector('mark.po-surl'))) return;
        occupe = true;
        effacerMarques();
        if (surl.length) {
            surl.forEach(function (r, i) {
                nodes = textes(); tout = nodes.map(function (t) { return t.data; }).join('');
                var a = trouver(tout, r); if (a < 0) return;
                var b = a + r.q.length, pos = 0, segs = [];
                nodes.forEach(function (t) {
                    var x = Math.max(a, pos), y = Math.min(b, pos + t.length);
                    if (x < y) segs.push([t, x - pos, y - pos]);
                    pos += t.length;
                });
                segs.forEach(function (sg) {
                    var s = sg[0];
                    if (s.atome) {   // formule : surlignée en entier
                        var k = s.atome;
                        if (k.parentNode && !(k.parentNode.matches && k.parentNode.matches('mark.po-surl'))) {
                            var mf = el('mark', 'po-surl po-surl-' + r.c); mf.dataset.i = i;
                            k.parentNode.insertBefore(mf, k); mf.appendChild(k);
                        }
                        return;
                    }
                    if (sg[1] > 0) s = s.splitText(sg[1]);
                    if (sg[2] - sg[1] < s.length) s.splitText(sg[2] - sg[1]);
                    if (!s.data.trim()) return;
                    var mk = el('mark', 'po-surl po-surl-' + r.c); mk.dataset.i = i;
                    s.parentNode.insertBefore(mk, s); mk.appendChild(s);
                });
            });
        }
        dernierTexte = textes().map(function (t) { return t.data; }).join('');
        if (obs) obs.takeRecords();
        occupe = false;
    }
    var obs = null, minuterie = null;
    function surveiller() {
        if (obs || !zoneS) return;
        obs = new MutationObserver(function () {
            if (occupe || !surl.length) return;
            clearTimeout(minuterie); minuterie = setTimeout(function () { appliquer(false); }, 350);
        });
        obs.observe(zoneS, { childList: true, subtree: true, characterData: true });
    }
    function sauver() { ecrire(CLE_SURL, surl.length ? surl : null); }
    function plage(range) {
        var nodes = textes(), pos = 0, a = null, b = null, tout = '';
        nodes.forEach(function (t) {
            if (range.intersectsNode(t.atome || t)) {
                var s = t.atome ? 0 : t === range.startContainer ? range.startOffset : 0;
                var e = t.atome ? t.length : t === range.endContainer ? range.endOffset : t.length;
                if (e > s) { if (a === null) a = pos + s; b = pos + e; }
            }
            pos += t.length; tout += t.data;
        });
        return a === null ? null : { a: a, b: b, tout: tout };
    }
    // positions actuelles de chaque surlignage enregistré
    function positions(tout) { return surl.map(function (r) { var a = trouver(tout, r); return a < 0 ? null : [a, a + r.q.length]; }); }

    function surligneur(cible) {
        zoneS = document.body;
        surl = lire(CLE_SURL, []);
        var outil = 'j', etatR = 'off';
        var b = rond(iconeSurl(COULEURS.j.hex), 'Surligneur'); b.classList.add('po-outil');
        var pal = el('div', 'po-palette po-outil'); pal.hidden = true;
        pal.setAttribute('role', 'group'); pal.setAttribute('aria-label', 'Couleur du surligneur');
        var boutons = {};
        Object.keys(COULEURS).concat('gomme').forEach(function (k) {
            var x = el('button'); x.type = 'button';
            if (k === 'gomme') x.innerHTML = GOMME; else x.style.setProperty('--surl', COULEURS[k].hex);
            x.title = k === 'gomme' ? 'Gomme : clique sur un surlignage (ou sélectionne-le) pour l’effacer' : 'Surligneur ' + COULEURS[k].nom;
            x.setAttribute('aria-label', x.title);
            x.onclick = function () { outil = k; passer('actif'); };
            boutons[k] = x; pal.appendChild(x);
        });
        cible.appendChild(b); document.body.appendChild(pal);
        panneaux.push({ el: pal, fermer: function () { if (etatR === 'choix') passer('off'); } });
        function passer(e) {
            etatR = e;
            if (e === 'choix') fermerAutres(null);
            pal.hidden = e !== 'choix';
            if (!pal.hidden) { var r = b.getBoundingClientRect(); pal.style.bottom = (window.innerHeight - r.bottom + 4) + 'px'; }
            Object.keys(boutons).forEach(function (x) { boutons[x].setAttribute('aria-pressed', x === outil ? 'true' : 'false'); });
            document.body.classList.toggle('po-surl-mode', e === 'actif');
            document.body.classList.toggle('po-surl-gomme', e === 'actif' && outil === 'gomme');
            var lib = e === 'choix' ? 'Choisis la couleur ou la gomme' : e === 'actif' ? 'Éteindre le surligneur' : 'Surligneur';
            b.innerHTML = (outil === 'gomme' ? GOMME : iconeSurl(COULEURS[outil].hex)) + '<span class="po-lib" aria-hidden="true">' + lib + '</span>';
            b.className = 'po-outil' + (e === 'choix' ? ' po-choix' : e === 'actif' ? ' po-actif' : '');
            b.setAttribute('aria-pressed', e === 'actif' ? 'true' : 'false');
            b.setAttribute('aria-label', lib);
        }
        b.onclick = function () { passer(etatR === 'off' ? 'choix' : 'off'); };
        document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && etatR !== 'off') passer('off'); });
        passer('off');

        function fin(ev) {
            if (etatR !== 'actif') return;
            if (ev.target.closest && ev.target.closest('.po-outil')) return;
            var sel = window.getSelection();
            if (!sel || !sel.rangeCount || sel.isCollapsed) {
                var m = ev.target.closest && ev.target.closest('mark.po-surl');
                if (outil === 'gomme' && m) { surl.splice(+m.dataset.i, 1); sauver(); appliquer(true); }
                return;
            }
            var pl = plage(sel.getRangeAt(0));
            if (!pl || !pl.tout.slice(pl.a, pl.b).trim()) return;
            // on retire ce qui chevauche la sélection, puis on ajoute le nouveau passage
            var pos = positions(pl.tout), garde = [];
            surl.forEach(function (r, i) {
                var x = pos[i];
                if (!x || x[1] <= pl.a || x[0] >= pl.b) { garde.push(r); return; }
                if (x[0] < pl.a) garde.push(passage(pl.tout, x[0], pl.a, r.c));
                if (x[1] > pl.b) garde.push(passage(pl.tout, pl.b, x[1], r.c));
            });
            if (outil !== 'gomme') garde.push(passage(pl.tout, pl.a, pl.b, outil));
            surl = garde.filter(function (r) { return r.q.trim(); });
            sauver(); sel.removeAllRanges(); appliquer(true); surveiller();
        }
        function passage(tout, a, b2, c) { return { q: tout.slice(a, b2), p: tout.slice(Math.max(0, a - 30), a), s: tout.slice(b2, b2 + 30), c: c }; }
        document.addEventListener('mouseup', function (ev) { setTimeout(function () { fin(ev); }, 0); });
        document.addEventListener('touchend', function (ev) { setTimeout(function () { fin(ev); }, 300); });

        if (surl.length) { appliquer(true); surveiller(); setTimeout(function () { appliquer(false); }, 1500); }
    }

    /* =================== ⌨ Clavier maths =================== */
    var CHAMP = 'input:not([type]), input[type="text"], input[type="search"], textarea';
    function estChamp(n) {
        return n && n.matches && n.matches(CHAMP) && !n.readOnly && !n.disabled && !/username|email/.test(n.autocomplete || '') &&
            !n.closest('.po-outil, .tp-outil, .barre-vocab, .barre-site, .navbar');
    }
    var TOUCHES = ['²', '³', '√', 'π', '×', '÷',
                   '(', ')', '^', '/', '−', '±',
                   '<', '>', '≤', '≥', '≠', '≈',
                   '[', ']', ';', '∞', '∈', '∪'];
    // rond unique du clavier maths : « x² » au-dessus d'un petit clavier, partout pareil
    var ICONE_CLAVIER = '<span class="po-icone-clavier" aria-hidden="true"><span>x²</span>' +
        '<svg viewBox="0 0 24 14" width="22" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">' +
        '<rect x="1" y="1" width="22" height="12" rx="2.5"/><path d="M5 5h1M9 5h1M14 5h1M18 5h1M8 9.2h8"/></svg></span>';
    function clavier(cible, relaisSeul) {
        var b = rond(ICONE_CLAVIER, 'Clavier maths'); b.classList.add('po-outil', 'po-bouton-clavier');
        document.documentElement.classList.add('po-relais-clavier');
        b.hidden = true;
        var p = el('div', 'po-clavier po-outil'); p.hidden = true;
        p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Clavier maths');
        p.innerHTML = '<div class="po-tete"><span>Clavier maths</span><button type="button" aria-label="Fermer">✕</button></div>' +
            '<p class="po-cible"></p><div class="po-touches"></div>';
        var grille = p.querySelector('.po-touches'), info = p.querySelector('.po-cible');
        TOUCHES.forEach(function (t) {
            var x = el('button'); x.type = 'button'; x.textContent = t; x.dataset.t = t; x.setAttribute('aria-label', 'Écrire ' + t); grille.appendChild(x);
        });
        [['⌫ Effacer', 'eff'], ['← ', 'g'], [' →', 'd']].forEach(function (a) {
            var x = el('button', 'po-large'); x.type = 'button'; x.textContent = a[0].trim(); x.dataset.a = a[1];
            x.setAttribute('aria-label', a[1] === 'eff' ? 'Effacer le caractère avant le curseur' : a[1] === 'g' ? 'Curseur à gauche' : 'Curseur à droite');
            grille.appendChild(x);
        });
        var champ = null;
        document.addEventListener('focusin', function (e) { if (estChamp(e.target)) { champ = e.target; majInfo(); } });
        function majInfo() { info.textContent = champ && document.body.contains(champ) ? 'Les touches écrivent dans la dernière case où tu as cliqué.' : 'Clique d’abord dans une case réponse.'; }
        // le clic sur une touche ne doit pas faire perdre le curseur de la case
        p.addEventListener('mousedown', function (e) { if (e.target.closest('button') && !e.target.closest('.po-tete')) e.preventDefault(); });
        grille.addEventListener('click', function (e) {
            var x = e.target.closest('button'); if (!x) return;
            if (!champ || !document.body.contains(champ)) { majInfo(); return; }
            var v = champ.value, s = champ.selectionStart, f = champ.selectionEnd;
            if (s == null) { s = f = v.length; }
            if (x.dataset.t) { champ.value = v.slice(0, s) + x.dataset.t + v.slice(f); s = f = s + x.dataset.t.length; }
            else if (x.dataset.a === 'eff') { if (s === f && s > 0) s--; champ.value = v.slice(0, s) + v.slice(f); f = s; }
            else if (x.dataset.a === 'g') { s = f = Math.max(0, s - 1); }
            else { s = f = Math.min(v.length, f + 1); }
            champ.focus();
            try { champ.setSelectionRange(s, f); } catch (er) {}
            champ.dispatchEvent(new Event('input', { bubbles: true }));
        });
        function fermer() { p.hidden = true; b.setAttribute('aria-expanded', 'false'); }
        panneaux.push({ el: p, fermer: fermer });
        b.addEventListener('mousedown', function (e) { e.preventDefault(); });
        // la page a son propre clavier (cours / feuilles / évaluations GC, questions de l'espace élève) :
        // le rond l'ouvre ou le ferme, au lieu d'afficher un autre bouton ailleurs
        function clavierPage() {
            var gc = document.querySelector('button.cg-bouton-clavier');
            if (gc) return { ouvert: gc.getAttribute('aria-expanded') === 'true', ouvrir: function () { gc.click(); },
                fermer: function () { var x = document.querySelector('.cg-pave .cg-pave-croix'); if (x) x.click(); } };
            var q = null;
            for (var n = champ && document.body.contains(champ) ? champ.parentElement : null; n && n !== document.body && !q; n = n.parentElement) q = n.querySelector('button.q-clavier');
            q = q || document.querySelector('button.q-clavier');
            if (q) return { ouvert: q.getAttribute('aria-expanded') === 'true', ouvrir: function () { q.click(); }, fermer: function () { q.click(); } };
            return null;
        }
        b.onclick = function () {
            var cp = clavierPage();
            if (cp) { fermer(); if (cp.ouvert) cp.fermer(); else { fermerAutres(null); cp.ouvrir(); } setTimeout(synchro, 30); return; }
            if (p.hidden) { fermerAutres(null); p.hidden = false; b.setAttribute('aria-expanded', 'true'); majInfo(); } else fermer();
        };
        function synchro() { var cp = clavierPage(); if (cp) b.setAttribute('aria-expanded', String(cp.ouvert)); }
        synchroClavier = synchro;
        p.querySelector('.po-tete button').onclick = fermer;
        p.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); });
        cible.appendChild(b); document.body.appendChild(p);
        // le bouton n'apparaît que s'il y a des cases à remplir (et pas déjà un clavier propre à la page)
        function voir() {
            var propre = document.querySelector('button.q-clavier, button.cg-bouton-clavier');
            var oui = !!propre || (!relaisSeul && Array.prototype.some.call(document.querySelectorAll(CHAMP), estChamp));
            b.hidden = !oui; if (!oui) fermer();
            synchro();
        }
        voir();
        var att = null;
        new MutationObserver(function () { clearTimeout(att); att = setTimeout(voir, 400); }).observe(document.body, { childList: true, subtree: true });
    }

    /* =================== Ne jamais recouvrir les outils de la page =================== */
    /* Le clavier maths propre à la page (bouton ⌨ des cours/feuilles GC, pavé en bas ou en colonne à droite),
       son surligneur, sa navigation… restent toujours accessibles : nos ronds remontent au-dessus,
       ou se décalent à côté d'une colonne qui prend toute la hauteur. */
    var OBSTACLES = '.cg-bouton-clavier, .cg-pave, .cg-surl-rond, .cg-surl-palette, .cg-nav-flottante, .cg-retour-bouton, .tp-rail';
    var railG = null, synchroClavier = null;
    function visibleEl(e) {
        if (e.hidden || e.closest('[hidden]')) return null;
        var r = e.getBoundingClientRect();
        if (!r.width || !r.height) return null;
        var cs = getComputedStyle(e);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position !== 'fixed') return null;
        return r;
    }
    function placer(r, cote) {
        if (!r) return;
        var W = window.innerWidth, H = window.innerHeight, M = 16, L = 46, ecart = 10;
        var obs = [];
        document.querySelectorAll(OBSTACLES).forEach(function (e) { var b = visibleEl(e); if (b) obs.push(b); });
        // 1) colonnes hautes du même côté (clavier « à droite ») : on se met à côté
        var dec = M;
        function colonne(b) { return b.height >= H * 0.5 && b.width < W * 0.5; }
        obs.forEach(function (b) {
            if (!colonne(b)) return;
            if (cote === 'd' && b.left > W / 2) dec = Math.max(dec, W - b.left + ecart);
            if (cote === 'g' && b.right < W / 2) dec = Math.max(dec, b.right + ecart);
        });
        // 2) éléments bas sur la même verticale (bouton clavier, pavé en bas…) : on passe au-dessus
        var x1 = cote === 'd' ? W - dec - L : dec, x2 = x1 + L, bas = M;
        obs.forEach(function (b) {
            if (colonne(b) || b.right <= x1 || b.left >= x2 || b.bottom < H * 0.6) return;
            bas = Math.max(bas, H - b.top + ecart);
        });
        bas = Math.min(bas, Math.max(M, H - r.offsetHeight - 8));   // rester dans l'écran
        var st = document.documentElement.style;
        st.setProperty(cote === 'd' ? '--po-d' : '--po-g', Math.round(dec) + 'px');
        st.setProperty(cote === 'd' ? '--po-b' : '--po-gb', Math.round(bas) + 'px');
    }
    var attPlace = 0;
    function replacer() {
        if (attPlace) return;
        attPlace = requestAnimationFrame(function () { attPlace = 0; if (synchroClavier) synchroClavier(); placer(rail, 'd'); placer(railG, 'g'); });
    }
    function surveiller() {
        replacer();
        window.addEventListener('resize', replacer);
        document.addEventListener('fullscreenchange', replacer);
        document.addEventListener('webkitfullscreenchange', replacer);
        document.addEventListener('focusin', function () { setTimeout(replacer, 60); });
        new MutationObserver(replacer).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
    }

    /* =================== Installation =================== */
    function installer() {
        if (document.querySelector('.po-rail')) return;
        var st = el('style'); st.textContent = CSS; document.head.appendChild(st);
        var gc = !!(window.COURS_GC && document.querySelector('.cg-surl-palette, .cg-bouton-clavier, .cg-retour-bouton'));
        var tp = document.querySelector('.tp-rail');
        rail = el('div', 'po-rail po-outil');
        document.body.appendChild(rail);
        if (tp) {
            // TP : le rail du TP a déjà surligneur et calculatrice ; la bulle 💬 le rejoint
            bulle(tp);
            rail.remove(); rail = null;
            envoyerAttente();
            return;
        }
        if (!document.querySelector('.cg-retour-bouton')) {
            railG = el('div', 'po-rail po-rail-g po-outil');
            document.body.appendChild(railG);
            bulle(railG);
        }
        if (!gc) surligneur(rail);
        // un seul bouton de clavier maths, partout : le rond x² (il ouvre le clavier de la page s'il y en a un).
        // Accueil de l'espace élève : pas de clavier pour la connexion et la messagerie, seulement pour un cours ouvert.
        clavier(rail, /\/espace-eleve\/(index\.html)?$/.test(location.pathname));
        envoyerAttente();
        surveiller();
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermerAutres(null); });
    }
    function demarrer() { setTimeout(installer, 400); }
    if (document.readyState === 'complete') demarrer(); else window.addEventListener('load', demarrer);
})();
