/* ==========================================================================
   Troc d'étoiles : l'élève échange ses étoiles d'automatismes contre
     · des points sur un devoir (DS) ou une interro, par paquets de 25 ★ ;
     · l'effacement de strikes en cours (1 = 25 ★, 2 = 40 ★, 3 = 50 ★).
   - Espace élève, onglet ★ : TrocEtoiles.eleve(session, { gains, notes })
       gains : [{ nom, n, date }] (étoiles des notes publiées et des J4 facultatifs)
       notes : toutes les notes publiées (pour choisir le devoir ou l'interro)
     → solde = étoiles gagnées depuis la remise à zéro − étoiles demandées ou échangées.
   - Espace professeure, onglet « Étoiles » : TrocEtoiles.demarrer() → valider / refuser.
   Réglages : TROC_ETOILES (config.js). Base : maj-troc-etoiles.sql.
   Les points validés sont à reporter à la main dans Pronote.
   ========================================================================== */
var TrocEtoiles = (function () {
    var $ = function (id) { return document.getElementById(id); };
    function conf() {
        return Object.assign({ niveaux: [], comptes: [], depuis: null,
            devoir: { paquet: 25, points: 0.25, plafond: 1 }, interro: { paquet: 25, points: 0.5, plafond: 2 },
            strikes: { 1: 25, 2: 40, 3: 50 } }, window.TROC_ETOILES || {});
    }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
    function fmt(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
    function pts(x) { return '+' + fmt(x) + ' pt' + (x > 1 ? 's' : ''); }
    function dateCourte(d) { return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); }
    function genreDe(evaluation) {
        if (/^DS\b|devoir/i.test(evaluation)) return 'devoir';
        if (/^interro/i.test(evaluation)) return 'interro';
        return null;
    }
    function estTest(s) { return conf().comptes.indexOf(String(s && s.code || '').toUpperCase()) >= 0; }
    function visible(s) {
        if (!s) return false;
        return estTest(s) || conf().niveaux.indexOf(Interactif.niveauClasse(s.classe)) >= 0;
    }
    // date de remise à zéro (null : tout compte) ; les comptes d'essai voient tout avant la date
    function debut(s) {
        var d = conf().depuis ? new Date(conf().depuis + 'T00:00:00') : null;
        if (d && estTest(s) && new Date() < d) return null;
        return d;
    }
    function libelle(x) {
        if (x.genre === 'strikes') return 'effacer ' + x.nb_strikes + ' strike' + (x.nb_strikes > 1 ? 's' : '');
        return pts(Number(x.points)) + ' sur ' + esc(x.evaluation);
    }
    var STATUTS = { demande: '⏳ en attente', valide: '✅ accepté', refuse: '✗ refusé', annule: 'retiré' };

    function styles() {
        if ($('troc-styles')) return;
        var st = document.createElement('style');
        st.id = 'troc-styles';
        st.textContent =
            '.troc { margin: 0 0 12px; padding: 12px 16px; border: 1px solid #e0b400; border-radius: 10px; background: var(--surface); }' +
            '.troc h2 { margin: 0 0 8px; font-size: 1.15rem; }' +
            '.troc .troc-solde { font-size: 1.1rem; }' +
            '.troc .troc-solde strong { color: #b07d00; font-size: 1.3rem; }' +
            '.troc .troc-choix { display: grid; gap: 10px; margin: 10px 0; }' +
            '.troc fieldset { border: 1px solid var(--line); border-radius: 8px; padding: 8px 12px; margin: 0; }' +
            '.troc legend { font-weight: 700; padding: 0 4px; }' +
            '.troc label { display: inline-flex; gap: 6px; align-items: center; margin: 4px 12px 4px 0; }' +
            '.troc select { max-width: 100%; }' +
            '.troc .troc-regle { color: var(--muted); font-size: 0.9rem; margin: 6px 0 0; }' +
            '.troc ul { margin: 6px 0 0; padding-left: 18px; }' +
            '.troc .troc-err { color: var(--ko, #c92a2a); font-weight: 600; }' +
            '.troc-table td { vertical-align: middle; }' +
            '.troc-table tr.attente td { background: rgba(255, 200, 0, 0.12); }';
        document.head.appendChild(st);
    }

    /* =================== Espace élève =================== */
    var donnees = null;
    function eleve(s, d) {
        var ancien = $('troc-etoiles'); if (ancien) ancien.remove();
        if (!visible(s) || !d) return;
        donnees = d;
        styles();
        Promise.all([
            Interactif.rpc('mes_echanges', { p_jeton: s.jeton }),
            Interactif.rpc('mes_strikes', { p_jeton: s.jeton }).catch(function () { return []; })
        ]).then(function (r) { peindreEleve(s, r[0] || [], r[1] || []); }, function () { /* maj-troc-etoiles.sql pas lancé : rien */ });
    }

    function peindreEleve(s, echanges, strikes) {
        var ancien = $('troc-etoiles'); if (ancien) ancien.remove();
        var c = conf(), d0 = debut(s);
        var apres = function (date) { return !d0 || (date && new Date(date) >= d0); };
        var gagnees = donnees.gains.filter(function (g) { return apres(g.date); }).reduce(function (t, g) { return t + g.n; }, 0);
        var engages = echanges.filter(function (x) { return (x.statut === 'demande' || x.statut === 'valide') && apres(x.demande_le); });
        var depensees = engages.reduce(function (t, x) { return t + x.etoiles; }, 0);
        var solde = gagnees - depensees;
        var strikesEnCours = strikes.filter(function (x) { return !x.solde_le; }).length;

        var bloc = document.createElement('section');
        bloc.className = 'troc'; bloc.id = 'troc-etoiles';
        var h = '<h2>🔁 Échanger mes étoiles</h2>' +
            '<p class="troc-solde">Étoiles disponibles : <strong>' + solde + ' ★</strong></p>' +
            '<p class="troc-regle">' + gagnees + ' ★ gagnée' + (gagnees > 1 ? 's' : '') + (d0 ? ' depuis le ' + d0.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '') +
            (depensees ? ', ' + depensees + ' ★ déjà échangée' + (depensees > 1 ? 's' : '') + ' ou en attente' : '') + '.</p>';

        // évaluations possibles : DS et interros publiés (depuis la remise à zéro), plafond pas atteint
        var evals = (donnees.notes || []).filter(function (n) { return genreDe(n.evaluation) && apres(n.publie_le); }).map(function (n) {
            var g = genreDe(n.evaluation), r = c[g];
            var deja = engages.filter(function (x) { return x.evaluation === n.evaluation; }).reduce(function (t, x) { return t + Number(x.points); }, 0);
            return { nom: n.evaluation, genre: g, r: r, reste: Math.max(0, r.plafond - deja) };
        }).filter(function (e) { return e.reste > 0.001; }).reverse();

        h += '<form class="troc-choix" id="troc-form">';
        // points
        h += '<fieldset><legend>Des points sur une note</legend>';
        if (!evals.length) h += '<p class="troc-regle">Aucun devoir ni interro disponible pour l\'instant.</p>';
        else {
            h += '<label>Évaluation <select id="troc-eval">' + evals.map(function (e, i) {
                return '<option value="' + i + '">' + esc(e.nom) + ' (encore ' + pts(e.reste) + ' possible' + (e.reste > 1 ? 's' : '') + ')</option>';
            }).join('') + '</select></label>';
            h += '<label>Étoiles <select id="troc-nb"></select></label>';
            h += '<button type="button" id="troc-points">Demander</button>';
        }
        h += '<p class="troc-regle">Devoir : ' + c.devoir.paquet + ' ★ = ' + pts(c.devoir.points) + ' (au plus ' + pts(c.devoir.plafond) + ' par devoir). ' +
            'Interro : ' + c.interro.paquet + ' ★ = ' + pts(c.interro.points) + ' (au plus ' + pts(c.interro.plafond) + ' par interro). ' +
            'Une interro compte deux fois moins qu\'un devoir dans la moyenne : les mêmes étoiles ont donc le même effet.</p></fieldset>';
        // strikes
        h += '<fieldset><legend>Effacer des strikes</legend>';
        var prixS = Object.keys(c.strikes).map(Number).filter(function (k) { return k <= strikesEnCours; });
        if (!strikesEnCours) h += '<p class="troc-regle">Tu n\'as aucun strike en cours.</p>';
        else h += prixS.map(function (k) {
            return '<button type="button" data-strikes="' + k + '"' + (c.strikes[k] > solde ? ' disabled' : '') + '>Effacer ' + k + ' strike' + (k > 1 ? 's' : '') + ' : ' + c.strikes[k] + ' ★</button> ';
        }).join('');
        h += '<p class="troc-regle">' + Object.keys(c.strikes).map(function (k) { return k + ' strike' + (k > 1 ? 's' : '') + ' = ' + c.strikes[k] + ' ★'; }).join(' · ') + '.</p></fieldset>';
        h += '<p id="troc-msg" class="troc-regle" role="status"></p></form>';

        // historique
        var hist = echanges.filter(function (x) { return x.statut !== 'annule'; }).slice().reverse();
        if (hist.length) {
            h += '<h3>Mes demandes</h3><ul>' + hist.map(function (x) {
                return '<li>' + dateCourte(x.demande_le) + ' · ' + x.etoiles + ' ★ → ' + libelle(x) + ' · <b>' + STATUTS[x.statut] + '</b>' +
                    (x.statut === 'demande' ? ' <button type="button" class="lien" data-retirer="' + x.id + '">retirer</button>' : '') + '</li>';
            }).join('') + '</ul>';
        }
        h += '<p class="troc-regle">Ta professeure valide chaque demande. Les points sont ajoutés à ta note sur Pronote.</p>';
        bloc.innerHTML = h;
        var mes = $('mes-etoiles'), panneau = $('panneau-etoiles');
        if (mes && mes.nextSibling) panneau.insertBefore(bloc, mes.nextSibling); else panneau.appendChild(bloc);

        var msg = $('troc-msg');
        function envoyer(genre, evaluation, etoiles, texte) {
            if (etoiles > solde) { msg.className = 'troc-err'; msg.textContent = 'Pas assez d\'étoiles.'; return; }
            if (!confirm('Échanger ' + etoiles + ' ★ pour ' + texte + ' ?')) return;
            msg.className = 'troc-regle'; msg.textContent = 'Envoi…';
            Interactif.rpc('demander_echange', { p_jeton: s.jeton, p_genre: genre, p_evaluation: evaluation, p_etoiles: etoiles }).then(function () {
                eleve(s, donnees);
            }, function (x) { msg.className = 'troc-err'; msg.textContent = x.message; });
        }
        var selE = $('troc-eval'), selN = $('troc-nb');
        if (selE) {
            var remplir = function () {
                var e = evals[+selE.value], opts = [];
                for (var k = 1; k * e.r.points <= e.reste + 0.001; k++) {
                    var n = k * e.r.paquet;
                    opts.push('<option value="' + n + '"' + (n > solde ? ' disabled' : '') + '>' + n + ' ★ → ' + pts(k * e.r.points) + '</option>');
                }
                selN.innerHTML = opts.join('');
                $('troc-points').disabled = !(e.r.paquet <= solde);
            };
            selE.onchange = remplir; remplir();
            $('troc-points').onclick = function () {
                var e = evals[+selE.value], n = +selN.value, k = n / e.r.paquet;
                envoyer(e.genre, e.nom, n, pts(k * e.r.points) + ' sur ' + e.nom);
            };
        }
        Array.prototype.forEach.call(bloc.querySelectorAll('[data-strikes]'), function (b) {
            b.onclick = function () { var k = +b.dataset.strikes; envoyer('strikes', '', c.strikes[k], 'effacer ' + k + ' strike' + (k > 1 ? 's' : '')); };
        });
        Array.prototype.forEach.call(bloc.querySelectorAll('[data-retirer]'), function (b) {
            b.onclick = function () {
                Interactif.rpc('annuler_echange', { p_jeton: s.jeton, p_id: +b.dataset.retirer }).then(function () { eleve(s, donnees); },
                    function (x) { msg.className = 'troc-err'; msg.textContent = x.message; });
            };
        });
    }

    /* =================== Espace professeure =================== */
    var echanges = null, erreur = '', lance = false;
    function mdpProf() { try { return sessionStorage.getItem('interactif-prof'); } catch (e) { return null; } }
    function noms() { return window.interactifNoms ? window.interactifNoms() : {}; }
    function etat(t) { $('te-etat').textContent = t || ''; }

    function peindreProf() {
        var zone = $('te-zone');
        if (echanges == null) { zone.innerHTML = '<p class="aide">' + esc(erreur || 'Chargement…') + '</p>'; return; }
        var n = noms(), nomDe = function (code) { return n[code] ? '<b>' + esc(n[code]) + '</b> <span class="n-tent">' + esc(code) + '</span>' : esc(code); };
        var attente = echanges.filter(function (x) { return x.statut === 'demande'; });
        var traites = echanges.filter(function (x) { return x.statut === 'valide' || x.statut === 'refuse'; });
        var ligne = function (x, boutons) {
            return '<tr' + (x.statut === 'demande' ? ' class="attente"' : '') + '><td>' + dateCourte(x.demande_le) + '</td><td>' + esc(x.classe) + '</td><td>' + nomDe(x.code) +
                '</td><td>' + x.etoiles + ' ★</td><td>' + libelle(x) + '</td><td>' +
                (boutons ? '<button type="button" data-ok="' + x.id + '">Valider</button> <button type="button" class="lien" data-non="' + x.id + '">refuser</button>'
                         : STATUTS[x.statut] + (x.traite_le ? ' <span class="n-tent">le ' + dateCourte(x.traite_le) + '</span>' : '')) + '</td></tr>';
        };
        var tete = '<div class="tableau-defile"><table class="res troc-table"><tr><th>Demande</th><th>Classe</th><th>Élève</th><th>Étoiles</th><th>Échange</th><th></th></tr>';
        var h = '<h3>En attente (' + attente.length + ')</h3>';
        h += attente.length ? tete + attente.map(function (x) { return ligne(x, true); }).join('') + '</table></div>' : '<p class="aide">Aucune demande en attente.</p>';
        h += '<h3>Déjà traitées</h3>';
        h += traites.length ? tete + traites.map(function (x) { return ligne(x, false); }).join('') + '</table></div>' : '<p class="aide">Rien pour l\'instant.</p>';
        if (!Object.keys(n).length) h += '<p class="aide">Pour voir les noms, chargez les fichiers comptes-*.csv dans l\'onglet Comptes.</p>';
        zone.innerHTML = h;
        Array.prototype.forEach.call(zone.querySelectorAll('[data-ok], [data-non]'), function (b) {
            b.onclick = function () {
                var id = +(b.dataset.ok || b.dataset.non), ok = !!b.dataset.ok, x = echanges.filter(function (e) { return e.id === id; })[0];
                var qui = n[x.code] || x.code;
                var q = ok ? (x.genre === 'strikes' ? 'Valider : ' + qui + ' efface ' + x.nb_strikes + ' strike(s) pour ' + x.etoiles + ' ★ ?'
                                                    : 'Valider : ' + libelle(x).replace(/<[^>]*>/g, '') + ' pour ' + qui + ' (' + x.etoiles + ' ★) ? Pensez à reporter le bonus dans Pronote.')
                           : 'Refuser la demande de ' + qui + ' ? Ses étoiles lui sont rendues.';
                if (!confirm(q)) return;
                etat('Enregistrement…');
                Interactif.rpc('prof_traiter_echange', { p_mdp: mdpProf(), p_id: id, p_statut: ok ? 'valide' : 'refuse' }).then(function () {
                    etat(ok ? 'Échange validé ✓' : 'Demande refusée ✓'); charger();
                    if (window.Strikes && x.genre === 'strikes') Strikes.peindre();
                }, function (e) { etat('Erreur : ' + e.message); });
            };
        });
    }
    function charger() {
        var mdp = mdpProf();
        if (!mdp) { echanges = null; erreur = 'Reconnectez-vous à l\'espace professeure.'; peindreProf(); return; }
        Interactif.rpc('prof_echanges', { p_mdp: mdp }).then(function (l) { echanges = l || []; erreur = ''; peindreProf(); }, function (x) {
            echanges = null;
            erreur = 'Échanges indisponibles (' + x.message + ')' + (/prof_echanges/.test(x.message) ? ' : lancer maj-troc-etoiles.sql dans Supabase.' : '.');
            peindreProf();
        });
    }
    function demarrer() {
        styles();
        if (!lance) { lance = true; $('te-actualiser').onclick = charger; }
        charger();
    }

    return { eleve: eleve, visible: visible, demarrer: demarrer, peindre: function () { if (echanges) peindreProf(); } };
})();
