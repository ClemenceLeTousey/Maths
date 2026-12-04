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
                '<details class="cr-zone" id="cr-zone" open><summary><strong>Anciens messages « Un souci ? Une idée ? »</strong> <span id="cr-compte"></span></summary>' +
                '<p class="aide"><label><input type="checkbox" id="cr-tous"> Afficher aussi les messages réglés</label></p><div id="cr-liste"></div></details>' +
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
            $('cp-actualiser').onclick = function () { dessins = null; cache = {}; charger(); chargerRetours(); };
            $('cr-tous').onchange = afficherRetours;
        }
        charger();
        chargerRetours();
    }

    /* ---------- Messages envoyés par le bouton « Un souci ? Une idée ? » (maj-cours-retours.sql) ---------- */
    var retours = [], erreurRetours = '';
    function chargerRetours() {
        Interactif.rpc('prof_cours_retours', { p_mdp: mdpProf() }).then(function (l) { retours = l || []; erreurRetours = ''; afficherRetours(); },
            function (x) { retours = []; erreurRetours = /function|schema cache/i.test(x.message) ? 'Coller d\'abord maj-cours-retours.sql dans Supabase.' : x.message; afficherRetours(); });
    }
    function appareil(ua) {
        ua = ua || '';
        return /iPad|Macintosh.*Mobile/.test(ua) ? 'iPad' : /iPhone/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' :
            /CrOS/.test(ua) ? 'Chromebook' : /Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : '?';
    }
    function titreCours(id) { var c = COURS_GC.cours.filter(function (x) { return x.id === id; })[0]; return c ? c.sequence + ' · ' + c.titre : id; }
    function majRetour(r, statut, reponse) {
        return Interactif.rpc('prof_cours_retour_maj', { p_mdp: mdpProf(), p_id: r.id, p_statut: statut, p_reponse: reponse })
            .then(chargerRetours, function (x) { alert('Erreur : ' + x.message); });
    }
    function afficherRetours() {
        var zone = $('cr-liste');
        if (!zone) return;
        // les nouveaux retours arrivent dans l'onglet « Messages » ; ce bloc ne sert plus qu'aux anciens (table cours_retours)
        $('cr-zone').hidden = !retours.length;
        var nouveaux = retours.filter(function (r) { return r.statut === 'nouveau'; }).length;
        $('cr-compte').textContent = erreurRetours ? '' : nouveaux ? '· ' + nouveaux + ' nouveau' + (nouveaux > 1 ? 'x' : '') : '· rien de nouveau';
        if (erreurRetours) { zone.innerHTML = '<p class="aide">' + esc(erreurRetours) + '</p>'; return; }
        var garde = retours.filter(function (r) { return $('cr-tous').checked || r.statut !== 'fait'; });
        if (!garde.length) { zone.innerHTML = '<p class="aide">Aucun message à traiter.</p>'; return; }
        zone.innerHTML = '';
        garde.forEach(function (r) {
            var c = r.contexte || {}, d = document.createElement('div');
            d.className = 'cr-item ' + r.statut;
            var ou = [c.partie ? 'partie ' + c.partie + (c.court ? ' (' + c.court + ')' : '') : '', c.cadre, c.trou ? 'case ' + c.trou : ''].filter(Boolean).join(' · ');
            d.innerHTML = '<div class="cr-tete"><strong>' + (r.genre === 'idee' ? '💡 Idée' : '⚠️ Souci') + '</strong><span>' + esc(nom(r.code)) + '</span>' +
                '<span>' + esc(titreCours(r.cours)) + '</span><span class="aide">' + new Date(r.cree).toLocaleString('fr-FR') + '</span>' +
                '<span class="cp-statut ' + (r.statut === 'fait' ? 'ok' : r.statut === 'vu' ? 'presque' : 'faux') + '">' + { nouveau: 'nouveau', vu: 'vu', fait: '✓ réglé' }[r.statut] + '</span></div>' +
                '<p class="cr-msg"></p>' +
                '<div class="cr-ctx">' + esc((ou ? ou + ' · ' : '') + appareil(c.appareil) + (c.largeur ? ', ' + c.largeur + ' px' : '') + (c.clavier ? ', clavier ' + c.clavier : '')) + '</div>' +
                '<div class="cr-actions"><textarea rows="1" placeholder="Réponse (visible par l\'élève)"></textarea>' +
                '<button type="button" data-a="repondre">Répondre</button>' +
                (r.statut === 'nouveau' ? '<button type="button" data-a="vu">Vu</button>' : '') +
                (r.statut !== 'fait' ? '<button type="button" data-a="fait">Réglé</button>' : '<button type="button" data-a="rouvrir">Rouvrir</button>') +
                '<button type="button" class="lien" data-a="suppr">Supprimer</button></div>';
            d.querySelector('.cr-msg').textContent = r.message;
            var ta = d.querySelector('textarea');
            ta.value = r.reponse || '';
            d.querySelectorAll('[data-a]').forEach(function (b) {
                b.onclick = function () {
                    var a = b.dataset.a;
                    if (a === 'repondre') majRetour(r, r.statut === 'nouveau' ? 'vu' : null, ta.value);
                    else if (a === 'vu') majRetour(r, 'vu', null);
                    else if (a === 'fait') majRetour(r, 'fait', ta.value);
                    else if (a === 'rouvrir') majRetour(r, 'vu', null);
                    else if (a === 'suppr' && confirm('Supprimer ce message ?'))
                        Interactif.rpc('prof_cours_retour_supprimer', { p_mdp: mdpProf(), p_id: r.id }).then(chargerRetours, function (x) { alert('Erreur : ' + x.message); });
                };
            });
            zone.appendChild(d);
        });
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
                (t.type === 'standard' ? '' : '<div class="cp-ligne"><span class="cp-lab">Attendu</span><span class="vert">' + (t.type === 'placer' ? 'abscisse ' + esc(t.rep) : t.type === 'colorier' ? COURS_GC.droiteColoriee(t, t.rep, 'vert') : COURS_GC.rendreMaths(t.rep)) + '</span></div>');
            if (v[t.id] != null && v[t.id] !== '') {
                var tape = t.type === 'placer' ? 'placé en ' + v[t.id] : t.type === 'colorier' ? COURS_GC.droiteColoriee(t, v[t.id], st[t.id] === 'ok' ? 'vert' : st[t.id] === 'faux' ? 'rouge' : 'bleu') : t.type === 'choix' || t.type === 'ensnb' ? esc(v[t.id]) : COURS_GC.ecritureHtml(v[t.id], t.type === 'texte');
                html += '<div class="cp-ligne"><span class="cp-lab">' + (t.type === 'colorier' ? 'Colorié' : 'Tapé') + '</span><span>' + tape + '</span></div>';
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
