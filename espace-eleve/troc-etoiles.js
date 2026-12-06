/* ==========================================================================
   Troc d'étoiles : l'élève échange ses étoiles d'automatismes contre
     · des points sur un devoir (DS) ou une interro, par paquets de 25 ★ ;
     · l'effacement de strikes en cours (1 = 25 ★, 2 = 40 ★) ; à 3 strikes, la colle ne se rachète pas.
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
            strikes: { 1: 25, 2: 40 } }, window.TROC_ETOILES || {});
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
            '.troc-table tr.attente td { background: rgba(255, 200, 0, 0.12); }' +
            '.troc-table tr.troc-grille > td { background: var(--surface); padding: 8px 12px; }' +
            '.troc-g table { margin: 6px 0; } .troc-g td, .troc-g th { text-align: left; }';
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
        var seuilColle = (window.STRIKES_CONFIG && window.STRIKES_CONFIG.seuil) || 3;
        if (!strikesEnCours) h += '<p class="troc-regle">Tu n\'as aucun strike en cours.</p>';
        else if (strikesEnCours >= seuilColle) h += '<p class="troc-regle"><b>Tu as ' + strikesEnCours + ' strikes : la colle ne peut pas être rachetée.</b></p>';
        else h += prixS.map(function (k) {
            return '<button type="button" data-strikes="' + k + '"' + (c.strikes[k] > solde ? ' disabled' : '') + '>Effacer ' + k + ' strike' + (k > 1 ? 's' : '') + ' : ' + c.strikes[k] + ' ★</button> ';
        }).join('');
        h += '<p class="troc-regle">' + Object.keys(c.strikes).map(function (k) { return k + ' strike' + (k > 1 ? 's' : '') + ' = ' + c.strikes[k] + ' ★'; }).join(' · ') +
            '. À ' + seuilColle + ' strikes, c\'est la colle : elle ne se rachète pas.</p></fieldset>';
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
            var note = '—';
            if (x.genre !== 'strikes' && x.note != null) {
                var sur = Number(x.sur), avant = Number(x.note), apres = Math.min(sur, avant + Number(x.points));
                note = fmt(avant) + ' / ' + fmt(sur) + ' → <b>' + fmt(apres) + ' / ' + fmt(sur) + '</b>' + (avant + Number(x.points) > sur ? ' <span class="n-tent">(plafonnée)</span>' : '') +
                    ' <button type="button" class="lien" data-grille="' + x.id + '" aria-expanded="false">grille</button>';
            } else if (x.genre !== 'strikes') note = '<span class="n-tent">note retirée</span>';
            return '<tr' + (x.statut === 'demande' ? ' class="attente"' : '') + '><td>' + dateCourte(x.demande_le) + '</td><td>' + esc(x.classe) + '</td><td>' + nomDe(x.code) +
                '</td><td>' + x.etoiles + ' ★</td><td>' + libelle(x) + '</td><td>' + note + '</td><td>' +
                (boutons ? '<button type="button" data-ok="' + x.id + '">Valider</button> <button type="button" class="lien" data-non="' + x.id + '">refuser</button>'
                         : STATUTS[x.statut] + (x.traite_le ? ' <span class="n-tent">le ' + dateCourte(x.traite_le) + '</span>' : '')) + '</td></tr>';
        };
        var tete = '<div class="tableau-defile"><table class="res troc-table"><tr><th>Demande</th><th>Classe</th><th>Élève</th><th>Étoiles</th><th>Échange</th><th>Note (avec le bonus)</th><th></th></tr>';
        var h = '<h3>En attente (' + attente.length + ')</h3>';
        h += attente.length ? tete + attente.map(function (x) { return ligne(x, true); }).join('') + '</table></div>' : '<p class="aide">Aucune demande en attente.</p>';
        h += '<h3>Déjà traitées</h3>';
        h += traites.length ? tete + traites.map(function (x) { return ligne(x, false); }).join('') + '</table></div>' : '<p class="aide">Rien pour l\'instant.</p>';
        h += tableauEtoiles(n, nomDe);
        if (!Object.keys(n).length) h += '<p class="aide">Pour voir les noms, chargez les fichiers comptes-*.csv dans l\'onglet Comptes.</p>';
        zone.innerHTML = h;
        var selEt = $('te-classe');
        if (selEt) selEt.onchange = function () { classeEt = this.value; peindreProf(); };
        // grille de l'évaluation, chargée à la demande sous la ligne
        Array.prototype.forEach.call(zone.querySelectorAll('[data-grille]'), function (b) {
            b.onclick = function () {
                var tr = b.closest('tr'), suiv = tr.nextElementSibling;
                if (suiv && suiv.classList.contains('troc-grille')) { suiv.remove(); b.setAttribute('aria-expanded', 'false'); b.textContent = 'grille'; return; }
                var x = echanges.filter(function (e) { return e.id === +b.dataset.grille; })[0];
                var ligneG = document.createElement('tr'); ligneG.className = 'troc-grille';
                var td = document.createElement('td'); td.colSpan = tr.children.length; td.innerHTML = '<p class="aide">Chargement de la grille…</p>';
                ligneG.appendChild(td); tr.parentNode.insertBefore(ligneG, tr.nextSibling);
                b.setAttribute('aria-expanded', 'true'); b.textContent = 'masquer la grille';
                Interactif.rpc('prof_note_eleve', { p_mdp: mdpProf(), p_code: x.code, p_evaluation: x.evaluation }).then(function (n) {
                    td.innerHTML = n ? grilleHTML(n, x) : '<p class="aide">Note introuvable (retirée ?).</p>';
                }, function (e) {
                    td.innerHTML = '<p class="aide">Grille indisponible (' + esc(e.message) + ')' + (/prof_note_eleve/.test(e.message) ? ' : relancer maj-troc-etoiles.sql dans Supabase.' : '.') + '</p>';
                });
            };
        });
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
    /* ---------- Étoiles de chaque élève (même calcul que l'onglet ★ de l'élève) ---------- */
    var etoilesNotes = null, erreurEt = '', classeEt = '';
    function dateFr(d) { return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er '); }
    function tableauEtoiles(n, nomDe) {
        var d = window.interactifDonnees ? window.interactifDonnees() : null;
        var h = '<h3>Étoiles des élèves</h3>';
        if (!d) return h + '<p class="aide">Chargement…</p>';
        if (etoilesNotes == null) return h + '<p class="aide">' + esc(erreurEt || 'Chargement…') + '</p>';
        var classes = Array.from(new Set(d.eleves.map(function (e) { return e.classe; }))).sort();
        if (!classeEt || classes.indexOf(classeEt) < 0) classeEt = classes.filter(function (c) { return /^2/.test(c); })[0] || classes[0] || '';
        // remise à zéro : tant que la date n'est pas arrivée, tout compte (aperçu de ce qu'ont les élèves)
        var d0 = conf().depuis ? new Date(conf().depuis + 'T00:00:00') : null;
        if (d0 && new Date() < d0) d0 = null;
        var apres = function (date) { return !d0 || (date && new Date(date) >= d0); };
        var j4 = (window.INTERACTIF_CATALOGUE || []).filter(function (ex) { return ex.etoiles; });
        h += '<p class="outils"><label>Classe <select id="te-classe">' + classes.map(function (c) {
            return '<option' + (c === classeEt ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label></p>';
        var lignes = d.eleves.filter(function (e) { return e.classe === classeEt; }).map(function (e) {
            var interros = etoilesNotes.filter(function (x) { return x.code === e.code && apres(x.publie_le); });
            var nI = interros.reduce(function (t, x) { return t + Number(x.etoiles); }, 0);
            var detJ4 = j4.map(function (ex) {
                var ok = d.resultats.filter(function (r) { return r.code === e.code && r.exercice === ex.id && (Number(r.score) || 0) >= ex.etoiles.seuil; })
                    .map(function (r) { return r.fait_le; }).sort()[0];
                return ok && apres(ok) ? { nom: ex.court || ex.id, n: ex.etoiles.n } : null;
            }).filter(Boolean);
            var nJ = detJ4.reduce(function (t, x) { return t + x.n; }, 0);
            var siens = (echanges || []).filter(function (x) { return x.code === e.code && apres(x.demande_le); });
            var ech = siens.filter(function (x) { return x.statut === 'valide'; }).reduce(function (t, x) { return t + x.etoiles; }, 0);
            var att = siens.filter(function (x) { return x.statut === 'demande'; }).reduce(function (t, x) { return t + x.etoiles; }, 0);
            return { e: e, nI: nI, nJ: nJ, ech: ech, att: att, solde: nI + nJ - ech - att,
                     titreI: interros.map(function (x) { return x.evaluation + ' : ' + fmt(Number(x.etoiles)) + ' ★'; }).join('\n'),
                     titreJ: detJ4.map(function (x) { return x.nom + ' : ' + x.n + ' ★'; }).join('\n') };
        }).sort(function (a, b) { return (n[a.e.code] || a.e.code).localeCompare(n[b.e.code] || b.e.code, 'fr'); });
        if (!lignes.length) return h + '<p class="aide">Aucun élève dans cette classe.</p>';
        h += '<div class="tableau-defile"><table class="res troc-table"><tr><th>Élève</th><th>Interros</th><th>J4 facultatifs</th><th>Gagnées</th><th>Échangées</th><th>En attente</th><th>Solde</th></tr>';
        lignes.forEach(function (l) {
            h += '<tr><td>' + nomDe(l.e.code) + '</td><td title="' + esc(l.titreI) + '">' + fmt(l.nI) + '</td><td title="' + esc(l.titreJ) + '">' + l.nJ + '</td><td>' + fmt(l.nI + l.nJ) +
                '</td><td>' + (l.ech || '—') + '</td><td>' + (l.att || '—') + '</td><td><b>' + fmt(l.solde) + ' ★</b></td></tr>';
        });
        h += '</table></div><p class="aide">' + (d0 ? 'Étoiles gagnées depuis le ' + dateFr(d0) + ' (remise à zéro).'
            : 'Toutes les étoiles gagnées depuis la rentrée' + (conf().depuis ? ' : remise à zéro le ' + dateFr(new Date(conf().depuis + 'T00:00:00')) + ', ce tableau ne comptera plus que les étoiles gagnées depuis.' : '.')) +
            ' Survoler un nombre pour le détail.</p>';
        return h;
    }
    // grille publiée (detail des notes) : exercices, questions, points, retraits, objectifs
    function grilleHTML(n, x) {
        var d = n.detail || {}, h = '<div class="troc-g"><p><b>' + esc(n.evaluation) + '</b> : ' + fmt(Number(n.total)) + ' / ' + fmt(Number(n.sur)) +
            (d.sujet ? ' · sujet ' + esc(d.sujet) : '') + (d.noteSur ? ' · copie notée sur ' + fmt(d.noteSur) : '') +
            ' · bonus demandé ' + pts(Number(x.points)) + '</p>';
        if (d.ex && d.ex.length) {
            h += '<table class="res"><tr><th>Question</th><th>Points</th><th>Barème</th></tr>';
            d.ex.forEach(function (e) {
                h += '<tr><th colspan="3" style="text-align:left">' + (e.n === 'bonus' ? 'Bonus' : 'Exercice ' + esc(e.n)) + (e.comp ? ' · ' + esc(e.comp) : '') + '</th></tr>';
                (e.qs || []).forEach(function (q) {
                    var v = q.abs ? 'absent(e)' : q.v == null ? '—' : fmt(q.v) + (q.nf ? ' (non fait)' : '');
                    h += '<tr><td>' + esc(q.l) + (q.lu ? '<br><span class="n-tent">Réponse : ' + esc(q.lu) + '</span>' : '') +
                        (q.typeErr ? '<br><span class="n-tent">Erreur : ' + esc(q.typeErr) + '</span>' : '') + '</td><td>' + v + '</td><td>' + (q.max != null ? fmt(q.max) : '') + '</td></tr>';
                });
            });
            (d.retraits || []).forEach(function (r) { h += '<tr><td>Retrait · ' + esc(r.l) + '</td><td>−' + fmt(r.v) + '</td><td></td></tr>'; });
            h += '</table>';
        } else h += '<p class="aide">Pas de détail par question pour cette évaluation.</p>';
        if (d.objs && d.objs.length) h += '<ul>' + d.objs.map(function (o) { return '<li>' + esc(o.c) + ' · ' + esc(o.t) + ' : <b>' + esc(o.niv) + '</b></li>'; }).join('') + '</ul>';
        if (typeof d.etoiles === 'number') h += '<p>Étoiles gagnées sur cette évaluation : ' + d.etoiles + ' ★</p>';
        return h + '</div>';
    }
    function charger() {
        var mdp = mdpProf();
        if (!mdp) { echanges = null; erreur = 'Reconnectez-vous à l\'espace professeure.'; peindreProf(); return; }
        Interactif.rpc('prof_etoiles', { p_mdp: mdp }).then(function (l) { etoilesNotes = l || []; erreurEt = ''; if (echanges) peindreProf(); }, function (x) {
            etoilesNotes = null;
            erreurEt = 'Étoiles indisponibles (' + x.message + ')' + (/prof_etoiles/.test(x.message) ? ' : lancer « 2026-12-06 prof-etoiles.sql » dans Supabase.' : '.');
            if (echanges) peindreProf();
        });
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
