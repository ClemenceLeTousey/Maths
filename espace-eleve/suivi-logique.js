/* Onglet prof « Logique » : suivi du jeu de logique (logique.js) par classe de Seconde.
   Lit les résultats déjà chargés par l'espace prof (prof_resultats, exercices « logique:<id niveau> ») :
   aucune requête ni migration SQL en plus. Une ligne par élève, une colonne par niveau (meilleures étoiles,
   nombre d'essais au survol), puis total d'étoiles, mondes finis et dernière partie. */
window.SuiviLogique = (function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
    function donnees() { return window.interactifDonnees ? window.interactifDonnees() : null; }
    function noms() { return window.interactifNoms ? window.interactifNoms() : {}; }
    function mondes() { return (window.LOGIQUE && LOGIQUE.mondes) || []; }
    function niveaux() { var t = []; mondes().forEach(function (m) { m.niveaux.forEach(function (n) { t.push({ monde: m, niveau: n }); }); }); return t; }
    // même barème que logique.js si l'étoile n'est pas enregistrée dans details
    function etoilesDe(r) {
        if (r.details && typeof r.details.etoiles === 'number') return r.details.etoiles;
        var e = r.total - r.score;
        return e === 0 ? 3 : e <= Math.max(1, Math.floor(r.total / 10)) ? 2 : e <= Math.max(2, Math.floor(r.total / 3)) ? 1 : 0;
    }
    function dateCourte(d) { return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); }
    function seconde(c) { return window.Interactif && Interactif.niveauClasse ? Interactif.niveauClasse(c) === 'seconde' : /^2/.test(c); }

    function remplirClasses() {
        var d = donnees(), sel = $('lg-classe'); if (!d || !sel) return;
        var avant = sel.value;
        var classes = Array.from(new Set(d.eleves.map(function (e) { return e.classe; }))).filter(seconde).sort();
        sel.innerHTML = '';
        classes.forEach(function (c) { var o = document.createElement('option'); o.textContent = c; sel.appendChild(o); });
        if (classes.indexOf(avant) >= 0) sel.value = avant;
    }

    // { code: { idNiveau: { et, essais, dernier } } }
    function parEleve(d) {
        var t = {};
        d.resultats.forEach(function (r) {
            var m = /^logique:(.+)$/.exec(r.exercice || ''); if (!m) return;
            var e = t[r.code] = t[r.code] || {}, c = e[m[1]] = e[m[1]] || { et: -1, essais: 0, dernier: null };
            c.et = Math.max(c.et, etoilesDe(r)); c.essais++;
            if (!c.dernier || new Date(r.fait_le) > c.dernier) c.dernier = new Date(r.fait_le);
        });
        return t;
    }

    function afficher() {
        var d = donnees(), table = $('lg-tableau'), resume = $('lg-resume');
        if (!d || !table) return;
        remplirClasses();
        var cl = $('lg-classe').value, nm = noms(), tous = niveaux(), res = parEleve(d);
        if (!tous.length) { resume.textContent = 'Jeu de logique introuvable (logique.js).'; table.innerHTML = ''; return; }
        var eleves = d.eleves.filter(function (e) { return e.classe === cl; }).sort(function (a, b) {
            var na = nm[a.code] || '', nb = nm[b.code] || '';
            if (na && !nb) return -1; if (nb && !na) return 1;
            return na.localeCompare(nb, 'fr', { sensitivity: 'base' }) || a.code.localeCompare(b.code, 'fr', { numeric: true });
        });
        var max = tous.length * 3, joueurs = 0;
        var h = '<thead><tr><th rowspan="2">Élève</th>';
        mondes().forEach(function (m) { h += '<th colspan="' + m.niveaux.length + '" title="' + esc(m.titre) + '">' + esc(m.icone + ' ' + m.titre) + '</th>'; });
        h += '<th rowspan="2">Total ★<br>/' + max + '</th><th rowspan="2">Mondes<br>finis</th><th rowspan="2">Dernière<br>partie</th></tr><tr>';
        tous.forEach(function (x, k) { h += '<th class="lg-niv" title="' + esc(x.niveau.titre) + '">' + (x.monde.niveaux.indexOf(x.niveau) + 1) + '</th>'; });
        h += '</tr></thead><tbody>';
        eleves.forEach(function (e) {
            var r = res[e.code] || {}, total = 0, dernier = null;
            if (Object.keys(r).length) joueurs++;
            h += '<tr><th scope="row">' + esc(nm[e.code] || e.code) + '</th>';
            tous.forEach(function (x) {
                var c = r[x.niveau.id];
                if (!c) { h += '<td class="lg-vide"></td>'; return; }
                total += c.et; if (!dernier || c.dernier > dernier) dernier = c.dernier;
                h += '<td class="lg-et lg-' + c.et + '" title="' + esc(x.niveau.titre) + ' : ' + c.et + ' ★ · ' + c.essais + ' essai' + (c.essais > 1 ? 's' : '') + ' · ' + dateCourte(c.dernier) + '">' +
                     (c.et ? '★'.repeat(c.et) : '✗') + '</td>';
            });
            var finis = mondes().filter(function (m) { return m.niveaux.every(function (n) { return r[n.id] && r[n.id].et >= (m.defi ? 2 : 1); }); }).length;
            h += '<td><b>' + total + '</b></td><td>' + finis + '/' + mondes().length + '</td><td>' + (dernier ? dateCourte(dernier) : '—') + '</td></tr>';
        });
        table.innerHTML = h + '</tbody>';
        resume.textContent = joueurs + ' élève' + (joueurs > 1 ? 's' : '') + ' sur ' + eleves.length + (joueurs > 1 ? ' ont' : ' a') + ' joué en ' + cl + '. Survoler une case : niveau, essais, date.';
    }

    function demarrer() {
        var sel = $('lg-classe');
        if (sel && !sel.onchange) sel.onchange = afficher;
        afficher();
    }
    return { demarrer: demarrer, afficher: afficher };
})();
