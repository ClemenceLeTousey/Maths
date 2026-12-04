/* ==========================================================================
   Espace professeure · onglet « Cours »
   Cours à compléter en ligne (cours-gc.js) : pour un cours et un élève, avancement par partie,
   puis chaque trou avec son contexte, la réponse attendue, la réponse tapée (et son état)
   et l'écriture à la main au stylet.
   Données : table resultats (exercice « cours:<id> », dernier envoi) et table cours_dessins
   (script maj-cours-dessins.sql). Les trous sont relus dans la page du cours elle-même.
   ========================================================================== */
var CoursProf = (function () {
    var $ = function (id) { return document.getElementById(id); };
    var cache = {};          // id du cours -> liste des trous
    var dessins = null, coursId = null, code = null, filtre = 'main', erreur = '';

    function mdpProf() { try { return sessionStorage.getItem('interactif-prof'); } catch (e) { return null; } }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
    function noms() { return window.interactifNoms ? window.interactifNoms() : {}; }
    function nom(c) { return noms()[c] ? noms()[c] + ' (' + c + ')' : c; }
    function donnees() { return window.interactifDonnees ? window.interactifDonnees() : null; }
    function etat(t) { $('cp-etat').textContent = t || ''; }

    function dernier(c, id) {
        var d = donnees(), r = null;
        (d && d.resultats || []).forEach(function (x) { if (x.code === c && x.exercice === 'cours:' + id) r = x; });
        return r;
    }

    function trous(cours) {
        if (cache[cours.id]) return Promise.resolve(cache[cours.id]);
        return fetch(cours.url + '?v=' + Date.now()).then(function (r) {
            if (!r.ok) throw new Error('page du cours introuvable');
            return r.text();
        }).then(function (html) { cache[cours.id] = COURS_GC.lireTrous(html); return cache[cours.id]; });
    }

    function demarrer() {
        var zone = $('cours-prof');
        if (!zone || !window.COURS_GC) return;
        if (!zone.dataset.pret) {
            zone.dataset.pret = '1';
            zone.innerHTML =
                '<div class="cp-tete">' +
                '<label>Cours <select id="cp-cours"></select></label> ' +
                '<label>Élève <select id="cp-eleve"></select></label> ' +
                '<span class="cp-filtres" role="group" aria-label="Trous affichés">' +
                '<button type="button" data-f="main">Écrits à la main</button>' +
                '<button type="button" data-f="revoir">À revoir</button>' +
                '<button type="button" data-f="nonfaits">Pas faits</button>' +
                '<button type="button" data-f="tous">Tous</button></span> ' +
                '<button type="button" id="cp-actualiser" class="lien">Actualiser</button> <span id="cp-etat" class="aide"></span></div>' +
                '<div id="cp-resume"></div><div id="cp-liste"></div>';
            var sc = $('cp-cours');
            COURS_GC.cours.forEach(function (c) { var o = document.createElement('option'); o.value = c.id; o.textContent = c.sequence + ' · ' + c.titre; sc.appendChild(o); });
            sc.onchange = function () { dessins = null; charger(); };
            $('cp-eleve').onchange = function () { code = this.value; afficher(); };
            zone.querySelectorAll('.cp-filtres button').forEach(function (b) { b.onclick = function () { filtre = b.dataset.f; afficher(); }; });
            $('cp-actualiser').onclick = function () { dessins = null; cache = {}; charger(); };
        }
        charger();
    }

    function charger() {
        coursId = $('cp-cours').value;
        var cours = COURS_GC.cours.filter(function (c) { return c.id === coursId; })[0];
        etat('Chargement…'); erreur = '';
        var pD = Interactif.rpc('prof_cours_dessins', { p_mdp: mdpProf(), p_cours: coursId }).then(function (l) { dessins = l || []; },
            function (x) { dessins = []; erreur = /function|schema cache/i.test(x.message) ? 'Écritures à la main : coller d\'abord maj-cours-dessins.sql dans Supabase.' : x.message; });
        Promise.all([trous(cours), pD]).then(function () { etat(erreur); remplirEleves(); afficher(); },
            function (x) { etat('Erreur : ' + x.message); });
    }

    function remplirEleves() {
        var codes = {};
        COURS_GC.comptes.forEach(function (c) { codes[c] = true; });
        (dessins || []).forEach(function (d) { codes[d.code] = true; });
        var d = donnees();
        (d && d.resultats || []).forEach(function (r) { if (r.exercice === 'cours:' + coursId) codes[r.code] = true; });
        var sel = $('cp-eleve'), avant = code || sel.value;
        sel.innerHTML = '';
        Object.keys(codes).sort().forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = nom(c); sel.appendChild(o); });
        var premier = Object.keys(codes).filter(function (c) { return !/^PROF-/.test(c); })[0];
        sel.value = codes[avant] ? avant : (premier || sel.options[0] && sel.options[0].value);
        code = sel.value;
    }

    var LIBELLES = { ok: ['✓ juste', 'ok'], fait: ['✓ fait (comparé au cours)', 'ok'], presque: ['! presque', 'presque'], faux: ['✗ à revoir', 'faux'] };

    function afficher() {
        document.querySelectorAll('#cours-prof .cp-filtres button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === filtre ? 'true' : 'false'); });
        var liste = cache[coursId] || [];
        var r = dernier(code, coursId), det = r && r.details || {};
        var v = det.v || {}, st = det.s || {};
        var mains = {};
        (dessins || []).forEach(function (d) { if (d.code === code) mains[d.trou] = d; });

        // résumé par partie
        var parties = {};
        liste.forEach(function (t) {
            var p = parties[t.partie] || (parties[t.partie] = { court: t.court, faits: 0, total: 0, revoir: 0, main: 0 });
            if (t.type === 'standard') { if (mains[t.id]) p.main++; return; }   // écriture de l'« Affichage standard » : pas un trou
            p.total++;
            if (st[t.id] === 'ok' || st[t.id] === 'fait') p.faits++;
            if (st[t.id] === 'presque' || st[t.id] === 'faux') p.revoir++;
            if (mains[t.id]) p.main++;
        });
        var res = '<p class="aide">' + (r ? 'Dernier envoi : ' + new Date(r.fait_le).toLocaleString('fr-FR') + ' · ' + r.score + ' / ' + r.total + ' trous complétés.' : 'Aucun avancement enregistré en ligne pour cet élève.') + '</p><div class="cp-parties">';
        Object.keys(parties).forEach(function (n) {
            var p = parties[n];
            res += '<div class="cp-partie"><strong>' + n + '. ' + esc(p.court) + '</strong><span class="cg-barre"><span style="width:' + (p.total ? 100 * p.faits / p.total : 0) + '%"></span></span>' +
                '<span>' + p.faits + ' / ' + p.total + (p.revoir ? ' · ' + p.revoir + ' à revoir' : '') + (p.main ? ' · ✏️ ' + p.main : '') + '</span></div>';
        });
        $('cp-resume').innerHTML = res + '</div>';

        // trous
        var zone = $('cp-liste');
        zone.innerHTML = '';
        var garde = liste.filter(function (t) {
            if (filtre === 'main') return !!mains[t.id];
            if (filtre === 'revoir') return st[t.id] === 'presque' || st[t.id] === 'faux';
            if (t.type === 'standard') return !!mains[t.id];
            if (filtre === 'nonfaits') return !st[t.id];
            return true;
        });
        if (!garde.length) { zone.innerHTML = '<p class="aide">Aucun trou dans cette catégorie.</p>'; return; }
        var partieCourante = null;
        garde.forEach(function (t) {
            if (t.partie !== partieCourante) { partieCourante = t.partie; var h = document.createElement('h3'); h.textContent = t.partie + '. ' + t.court; zone.appendChild(h); }
            var carte = document.createElement('div');
            carte.className = 'cp-trou';
            var lib = t.type === 'standard' ? ['✏️ affichage standard', 'vide'] : LIBELLES[st[t.id]] || ['— pas fait', 'vide'];
            var html = '<div class="cp-trou-tete"><span class="cp-titre">' + COURS_GC.rendreMaths(esc(t.titre.trim() || '')) + '</span><span class="cp-statut ' + lib[1] + '">' + lib[0] + '</span></div>' +
                '<div class="cp-contexte">' + COURS_GC.rendreMaths(t.contexte) + '</div>' +
                (t.type === 'standard' ? '' : '<div class="cp-ligne"><span class="cp-lab">Attendu</span><span class="vert">' + (t.type === 'placer' ? 'abscisse ' + esc(t.rep) : COURS_GC.rendreMaths(t.rep)) + '</span></div>');
            if (v[t.id] != null && v[t.id] !== '') {
                var tape = t.type === 'placer' ? 'placé en ' + v[t.id] : t.type === 'choix' || t.type === 'ensnb' ? esc(v[t.id]) : COURS_GC.ecritureHtml(v[t.id], t.type === 'texte');
                html += '<div class="cp-ligne"><span class="cp-lab">Tapé</span><span>' + tape + '</span></div>';
            }
            carte.innerHTML = html;
            if (mains[t.id]) {
                var l = document.createElement('div'); l.className = 'cp-ligne';
                l.innerHTML = '<span class="cp-lab">À la main</span>';
                var feuille = document.createElement('div'); feuille.className = 'cp-feuille';
                var toile = document.createElement('canvas');
                feuille.appendChild(toile);
                var date = document.createElement('span'); date.className = 'aide';
                date.textContent = ' ' + new Date(mains[t.id].maj).toLocaleString('fr-FR');
                l.appendChild(feuille); l.appendChild(date);
                carte.appendChild(l);
                setTimeout(function () { COURS_GC.dessinerTraits(toile, mains[t.id].traits, Math.min(620, Math.max(280, zone.clientWidth - 160))); }, 0);
            }
            zone.appendChild(carte);
        });
    }

    return { demarrer: demarrer };
})();
