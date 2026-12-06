/* Outils des TP interactifs : rail de boutons ronds à droite (calculatrice, palette, surligneur)
   et notes sur les encadrés (comme les cours en ligne, cours-gc.js).

   TPOutils.init({ id, palette })   id = clé du TP (localStorage tp-notes:<id>, tp-surl:<id>) ;
                                    palette = HTML du panneau 🎨 (facultatif).
   TPOutils.zones(corps, n)         à appeler juste après avoir rempli la consigne de l'étape n : chaque enfant
                                    devient une zone surlignable (n-k) et chaque .encadre reçoit son bouton Notes.
   TPOutils.zone(el, cle)           une zone ajoutée plus tard (encadré « À retenir »…).
   Tout reste sur l'appareil (pas d'envoi au serveur). */
(function () {
    var ID = 'tp', notes = {}, surl = {}, lecture = false;
    var EXCLUS = 'button, input, textarea, select, svg, canvas, script, style, .tp-outil, .lu, .CodeMirror';
    var COULEURS = { j: { nom: 'jaune', hex: '#ffd43b' }, v: { nom: 'vert', hex: '#69db7c' }, r: { nom: 'rose', hex: '#f783ac' } };
    var GOMME = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M15.5 3.5l5 5-10 10H6l-3-3 12.5-12z" fill="#f4a6b8" stroke="#555" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 10l5 5" stroke="#555" stroke-width="1.5"/><path d="M3 21h18" stroke="#888" stroke-width="1.5" stroke-linecap="round"/></svg>';
    function icone(hex) {
        return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M14 3l7 7-8.5 8.5H6V12z" fill="' + hex + '" stroke="#444" stroke-width="1.4" stroke-linejoin="round"/><path d="M6 12l6.5 6.5M3 21h8" stroke="#444" stroke-width="1.4" stroke-linecap="round"/></svg>';
    }
    function el(tag, classe, html) { var e = document.createElement(tag); if (classe) e.className = classe; if (html != null) e.innerHTML = html; return e; }
    function lire(c) { try { return JSON.parse(localStorage.getItem(c)) || {}; } catch (e) { return {}; } }
    function ecrire(c, v) { if (lecture) return; try { localStorage.setItem(c, JSON.stringify(v)); } catch (e) {} }

    var CSS = [
        '.tp-rail { position: fixed; right: 16px; bottom: 16px; z-index: 950; display: flex; flex-direction: column-reverse; gap: 10px; }',
        '.tp-rail > button, .tp-rail .calc-bouton { position: static; width: 48px; height: 48px; border-radius: 50%; font-size: 1.4rem; padding: 0; display: grid; place-items: center;',
        '  border: 1px solid var(--line); background: var(--surface); color: var(--text); box-shadow: 0 2px 10px rgba(0,0,0,.18); cursor: pointer; }',
        '.tp-rail > button[aria-expanded="true"] { border: 2px solid var(--c-seconde); }',
        '.tp-rail > button.surl-choix { border: 3px dashed var(--c-seconde); }',
        '.tp-rail > button.surl-actif { border: 3px solid var(--c-seconde); box-shadow: 0 0 0 3px rgba(47,111,223,.25), 0 2px 10px rgba(0,0,0,.18); }',
        '.calc-panneau, .tp-panneau { right: 76px !important; bottom: 16px !important; }',
        '.tp-panneau { position: fixed; z-index: 950; width: min(400px, calc(100vw - 100px)); max-height: calc(100vh - 140px); overflow: auto; background: var(--surface);',
        '  border: 1px solid var(--line); border-radius: 14px; box-shadow: 0 6px 24px rgba(0,0,0,.25); padding: 10px 14px; outline: none; }',
        '.tp-panneau[hidden] { display: none; }',
        '.tp-panneau-tete { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }',
        '.tp-panneau-tete button { background: none; border: none; color: var(--muted); font-size: 1rem; cursor: pointer; padding: 2px 6px; }',
        '.tp-panneau p { margin: 6px 0; }',
        '.tp-surl-palette { position: fixed; right: 76px; z-index: 951; display: flex; gap: 8px; align-items: center; padding: 8px 10px; background: var(--surface);',
        '  border: 1px solid var(--line); border-radius: 999px; box-shadow: 0 2px 10px rgba(0,0,0,.18); }',
        '.tp-surl-palette[hidden] { display: none; }',
        '.tp-surl-palette button { width: 28px; height: 28px; border-radius: 50%; padding: 0; border: 1px solid rgba(0,0,0,.3); cursor: pointer; background: var(--surl, var(--surface)); display: grid; place-items: center; }',
        '.tp-surl-palette button[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--text); }',
        'body.tp-surl-mode .tp-zone { cursor: text; }',
        'body.tp-surl-gomme mark.tp-surl { cursor: pointer; }',
        'mark.tp-surl { color: inherit; padding: 0; border-radius: 3px; }',
        'mark.tp-surl-j { background: rgba(255, 212, 59, .7); } mark.tp-surl-v { background: rgba(105, 219, 124, .65); } mark.tp-surl-r { background: rgba(247, 131, 172, .65); }',
        'html[data-theme="sombre"] mark.tp-surl, body.sombre mark.tp-surl { color: #111; }',
        '.encadre.tp-avec-note { position: relative; }',
        '.encadre.tp-avec-note > b:first-child { padding-right: 40px; }',
        'button.tp-note-bouton { position: absolute; top: 4px; right: 6px; background: none; border: 0; padding: 0; cursor: pointer; line-height: 0; }',
        'button.tp-note-bouton svg { display: block; filter: drop-shadow(0 1px 2px rgba(0,0,0,.2)); transition: transform .12s; }',
        'button.tp-note-bouton:hover svg { transform: scale(1.08); }',
        'button.tp-note-bouton:focus-visible { outline: 3px solid #e0b800; outline-offset: 1px; }',
        'button.tp-note-bouton.rempli::after { content: ""; position: absolute; top: -2px; right: -2px; width: 11px; height: 11px; border-radius: 50%; background: #ff3b30; border: 2px solid var(--surface, #fff); }',
        '.tp-note { margin: 6px 0 10px; padding: 8px 10px 6px; background: #fff3a3; color: #3a3000; border-left: 4px solid #e0b800; border-radius: 2px 2px 10px 2px; box-shadow: 0 2px 6px rgba(0,0,0,.12); }',
        '.tp-note[hidden] { display: none; }',
        '.tp-note textarea { display: block; width: 100%; box-sizing: border-box; min-height: 2.6em; resize: none; overflow: hidden; border: 0; background: transparent; font: inherit; color: inherit; outline: none; }',
        '.tp-note textarea::placeholder { color: #8a7a3a; }',
        '.tp-note-barre { display: flex; justify-content: flex-end; align-items: center; gap: 10px; font-size: 0.85em; }',
        '.tp-note-etat { color: #1e7b34; font-weight: 600; }',
        '.tp-note-barre button { background: none; border: 0; cursor: pointer; font-size: 1.1em; color: #5a5000; border-radius: 50%; width: 1.8em; height: 1.8em; }',
        '.tp-note-barre button:hover { background: rgba(0,0,0,.08); }',
        '@media print { .tp-rail, .tp-panneau, .tp-surl-palette, button.tp-note-bouton { display: none !important; } }'
    ].join('\n');

    var rail = null, panneaux = [];
    function fermerAutres(sauf) { panneaux.forEach(function (p) { if (p !== sauf && !p.hidden) p.hidden = true; }); majRail(); }
    function majRail() {
        if (!rail) return;
        Array.prototype.forEach.call(rail.querySelectorAll('button[data-panneau]'), function (b) {
            b.setAttribute('aria-expanded', document.getElementById(b.dataset.panneau).hidden ? 'false' : 'true');
        });
    }

    function init(o) {
        o = o || {};
        ID = o.id || ID; lecture = !!o.lecture;
        notes = lire('tp-notes:' + ID); surl = lire('tp-surl:' + ID);
        var st = el('style'); st.textContent = CSS; document.head.appendChild(st);
        rail = el('div', 'tp-rail tp-outil');
        document.body.appendChild(rail);
        // calculatrice déjà créée par la page : son bouton rejoint le rail, son panneau s'ouvre à gauche
        var bc = document.querySelector('.calc-bouton'), pc = document.querySelector('.calc-panneau');
        if (bc) {
            rail.appendChild(bc);
            if (pc) {
                pc.id = pc.id || 'tp-panneau-calc'; bc.dataset.panneau = pc.id; panneaux.push(pc);
                bc.addEventListener('click', function () { if (!pc.hidden) fermerAutres(pc); majRail(); });
                new MutationObserver(majRail).observe(pc, { attributes: true, attributeFilter: ['hidden'] });
            }
        }
        if (o.palette) {
            var bp = el('button', null, '🎨'); bp.type = 'button'; bp.title = 'Les couleurs RGB'; bp.setAttribute('aria-label', 'Ouvrir l’aide sur les couleurs RGB');
            var pp = el('div', 'tp-panneau tp-outil'); pp.id = 'tp-panneau-palette'; pp.hidden = true; pp.tabIndex = -1;
            pp.setAttribute('role', 'dialog'); pp.setAttribute('aria-label', 'Les couleurs RGB');
            pp.innerHTML = '<div class="tp-panneau-tete"><b>🎨 Les couleurs RGB</b><button type="button" aria-label="Fermer">✕</button></div>' + o.palette;
            bp.dataset.panneau = pp.id; panneaux.push(pp);
            bp.onclick = function () { pp.hidden = !pp.hidden; if (!pp.hidden) { fermerAutres(pp); pp.focus(); } majRail(); };
            pp.querySelector('.tp-panneau-tete button').onclick = function () { pp.hidden = true; majRail(); bp.focus(); };
            pp.addEventListener('keydown', function (e) { if (e.key === 'Escape') { pp.hidden = true; majRail(); bp.focus(); } });
            rail.appendChild(bp); document.body.appendChild(pp);
        }
        surligneur();
        majRail();
    }

    /* ---------- Notes sur les encadrés ---------- */
    function note(cadre, cle) {
        if (cadre.querySelector(':scope > .tp-note-bouton')) return;
        var b = el('button', 'tp-note-bouton tp-outil'); b.type = 'button';
        b.title = 'Mes notes sur cet encadré'; b.setAttribute('aria-label', b.title);
        var idc = 'tp-notes-' + String(cle).replace(/\W/g, '_');
        b.innerHTML = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">'
            + '<defs><clipPath id="' + idc + '"><rect x="2" y="2" width="28" height="28" rx="7"/></clipPath></defs>'
            + '<g clip-path="url(#' + idc + ')"><rect x="2" y="2" width="28" height="28" fill="#fff"/>'
            + '<rect x="2" y="2" width="28" height="8.5" fill="#ffd60a"/><rect x="2" y="10.5" width="28" height="1" fill="#e6b800"/>'
            + '<path d="M7 16.5h18M7 21h18M7 25.5h12" stroke="#c7c7cc" stroke-width="1.3" stroke-linecap="round"/></g>'
            + '<rect x="2.5" y="2.5" width="27" height="27" rx="6.5" fill="none" stroke="rgba(0,0,0,.18)"/></svg>';
        var boite = el('div', 'tp-note tp-outil'); boite.hidden = true;
        var zone = el('textarea'); zone.rows = 2; zone.maxLength = 1500;
        zone.placeholder = 'Ma note sur cet encadré : une remarque, une question à poser, un point à revoir…';
        zone.setAttribute('aria-label', 'Ma note sur cet encadré');
        var barre = el('div', 'tp-note-barre'), etat = el('span', 'tp-note-etat');
        var bf = el('button', null, '✕'); bf.type = 'button'; bf.title = 'Fermer'; bf.setAttribute('aria-label', 'Fermer la note');
        barre.appendChild(etat); barre.appendChild(bf); boite.appendChild(zone); boite.appendChild(barre);
        function ajuster() { zone.style.height = 'auto'; zone.style.height = (zone.scrollHeight + 2) + 'px'; }
        function maj() { b.classList.toggle('rempli', !!(notes[cle] || '').trim()); b.setAttribute('aria-expanded', boite.hidden ? 'false' : 'true'); }
        b.onclick = function () { if (boite.hidden) { boite.hidden = false; ajuster(); zone.focus(); } else if (!zone.value.trim()) boite.hidden = true; else zone.focus(); maj(); };
        bf.onclick = function () { boite.hidden = true; maj(); b.focus(); };
        zone.addEventListener('input', function () {
            if (zone.value.trim()) notes[cle] = zone.value; else delete notes[cle];
            ecrire('tp-notes:' + ID, notes); etat.textContent = '✓ Enregistré'; ajuster(); maj();
        });
        zone.addEventListener('blur', function () { if (!zone.value.trim()) { boite.hidden = true; maj(); } });
        zone.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); bf.onclick(); } });
        cadre.classList.add('tp-avec-note');
        var titre = cadre.querySelector(':scope > b:first-child');
        cadre.insertBefore(b, titre ? titre.nextSibling : cadre.firstChild);
        cadre.insertBefore(boite, b.nextSibling);
        if (notes[cle]) { zone.value = notes[cle]; boite.hidden = false; requestAnimationFrame(ajuster); }
        maj();
    }

    /* ---------- Zones surlignables ---------- */
    function zone(e, cle) {
        if (!e || e.nodeType !== 1 || e.classList.contains('tp-zone')) return;
        e.classList.add('tp-zone'); e.dataset.surl = cle;
        var cadres = e.classList.contains('encadre') ? [e] : Array.prototype.slice.call(e.querySelectorAll('.encadre'));
        cadres.forEach(function (c, i) { note(c, cle + (cadres.length > 1 || c !== e ? '-' + i : '')); });
        appliquer(e);
    }
    function zones(corps, n) {
        Array.prototype.forEach.call(corps.children, function (c, k) { zone(c, n + '-' + k); });
    }

    function textes(z) {
        var w = document.createTreeWalker(z, NodeFilter.SHOW_TEXT, {
            acceptNode: function (t) { return t.parentNode.closest(EXCLUS) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
        }), l = [], t;
        while ((t = w.nextNode())) l.push(t);
        return l;
    }
    function effacer(z) {
        z.querySelectorAll('mark.tp-surl').forEach(function (m) {
            var p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); p.removeChild(m); p.normalize();
        });
    }
    function appliquer(z) {
        effacer(z);
        var l = surl[z.dataset.surl]; if (!l || !l.length) return;
        l.forEach(function (r, i) {
            // nœuds texte relus à chaque plage : les découpes précédentes ne changent pas le texte
            var pos = 0, segs = [];
            textes(z).forEach(function (t) {
                var a = Math.max(r[0], pos), b = Math.min(r[1], pos + t.length);
                if (a < b) segs.push([t, a - pos, b - pos]);
                pos += t.length;
            });
            segs.forEach(function (sg) {
                var s = sg[0];
                if (sg[1] > 0) s = s.splitText(sg[1]);
                if (sg[2] - sg[1] < s.length) s.splitText(sg[2] - sg[1]);
                if (!s.textContent.trim()) return;
                var mk = el('mark', 'tp-surl tp-surl-' + r[2]); mk.dataset.i = i;
                s.parentNode.insertBefore(mk, s); mk.appendChild(s);
            });
        });
    }
    // retire [a, b) des plages l
    function soustraire(l, a, b) {
        var r = [];
        l.forEach(function (x) {
            if (x[1] <= a || x[0] >= b) { r.push(x); return; }
            if (x[0] < a) r.push([x[0], a, x[2]]);
            if (x[1] > b) r.push([b, x[1], x[2]]);
        });
        return r;
    }
    function plageDans(z, range) {
        var pos = 0, a = null, b = null;
        textes(z).forEach(function (t) {
            if (range.intersectsNode(t)) {
                var s = t === range.startContainer ? range.startOffset : 0;
                var e = t === range.endContainer ? range.endOffset : t.length;
                if (e > s) { if (a === null) a = pos + s; b = pos + e; }
            }
            pos += t.length;
        });
        return a === null ? null : [a, b];
    }

    function surligneur() {
        var outil = 'j', etatR = 'off';
        var rond = el('button'); rond.type = 'button';
        var pal = el('div', 'tp-surl-palette tp-outil'); pal.hidden = true;
        pal.setAttribute('role', 'group'); pal.setAttribute('aria-label', 'Couleur du surligneur');
        var boutons = {};
        Object.keys(COULEURS).concat('gomme').forEach(function (k) {
            var b = el('button'); b.type = 'button';
            if (k === 'gomme') b.innerHTML = GOMME; else b.style.setProperty('--surl', COULEURS[k].hex);
            b.title = k === 'gomme' ? 'Gomme : sélectionne ou clique sur un surlignage pour l’effacer' : 'Surligneur ' + COULEURS[k].nom;
            b.setAttribute('aria-label', b.title);
            b.onclick = function () { outil = k; passer('actif'); };
            boutons[k] = b; pal.appendChild(b);
        });
        rail.appendChild(rond); document.body.appendChild(pal);
        function passer(e) {
            etatR = e;
            if (e === 'choix') fermerAutres(null);
            pal.hidden = e !== 'choix';
            if (!pal.hidden) { var r = rond.getBoundingClientRect(); pal.style.bottom = (window.innerHeight - r.bottom + 4) + 'px'; }
            Object.keys(boutons).forEach(function (x) { boutons[x].setAttribute('aria-pressed', x === outil ? 'true' : 'false'); });
            document.body.classList.toggle('tp-surl-mode', e === 'actif');
            document.body.classList.toggle('tp-surl-gomme', e === 'actif' && outil === 'gomme');
            rond.innerHTML = outil === 'gomme' ? GOMME : icone(COULEURS[outil].hex);
            rond.className = e === 'choix' ? 'surl-choix' : e === 'actif' ? 'surl-actif' : '';
            rond.setAttribute('aria-pressed', e === 'actif' ? 'true' : 'false');
            rond.title = e === 'choix' ? 'Choisis la couleur ou la gomme' : e === 'actif' ? 'Éteindre le surligneur' : 'Surligneur';
            rond.setAttribute('aria-label', rond.title);
        }
        rond.onclick = function () { passer(etatR === 'off' ? 'choix' : 'off'); };
        document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && etatR !== 'off') passer('off'); });
        passer('off');

        function fin(ev) {
            if (etatR !== 'actif') return;
            var sel = window.getSelection();
            if (!sel || !sel.rangeCount || sel.isCollapsed) {
                // gomme : un clic sur un surlignage l'enlève
                var m = ev.target.closest && ev.target.closest('mark.tp-surl');
                if (outil === 'gomme' && m) {
                    var z = m.closest('.tp-zone'), cle = z.dataset.surl;
                    surl[cle] = (surl[cle] || []).filter(function (x, i) { return String(i) !== m.dataset.i; });
                    if (!surl[cle].length) delete surl[cle];
                    ecrire('tp-surl:' + ID, surl); appliquer(z);
                }
                return;
            }
            var range = sel.getRangeAt(0), touche = false;
            document.querySelectorAll('.tp-zone').forEach(function (z) {
                if (!range.intersectsNode(z)) return;
                var p = plageDans(z, range); if (!p) return;
                var cle = z.dataset.surl, l = soustraire(surl[cle] || [], p[0], p[1]);
                if (outil !== 'gomme') l.push([p[0], p[1], outil]);
                l.sort(function (x, y) { return x[0] - y[0]; });
                if (l.length) surl[cle] = l; else delete surl[cle];
                appliquer(z); touche = true;
            });
            if (touche) { ecrire('tp-surl:' + ID, surl); sel.removeAllRanges(); }
        }
        document.addEventListener('mouseup', function (ev) { setTimeout(function () { fin(ev); }, 0); });
        document.addEventListener('touchend', function (ev) { setTimeout(function () { fin(ev); }, 300); });
    }

    window.TPOutils = { init: init, zones: zones, zone: zone };
})();
