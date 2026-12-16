/* ==========================================================================
   Espace professeure · En classe › « Participation » (09/12/2026)
   Un smiley par élève et par séance, façon iDoceo. Visible de la professeure seulement.
   - Saisie : toucher un élève fait défiler les smileys (puis rien) ; appui long, clic droit ou ✎ = commentaire.
   - Historique : élèves × séances, totaux, filtre par matière et par dates, export CSV.
   Séances : emploi du temps EDT (AccueilProf.coursDe), plus « Autre » pour une séance hors emploi du temps.
   Enregistrement automatique (codes élèves seulement) : chaque saisie est d'abord gardée sur l'appareil
   (CLE_ATTENTE), puis envoyée ; sans connexion ou sans le script « 2026-12-09 participation.sql »,
   elle attend et repart plus tard.
   Pour changer les smileys : NIVEAUX (garder les valeurs n déjà utilisées, elles sont dans la base).

   Vue « Activité de groupe » (15/12/2026) : une activité à part, ACT (Séquence 5, distance et
   valeur absolue). On y constitue les groupes (toucher un élève puis un groupe, rôle facultatif)
   et on y note la participation de chaque élève, groupe par groupe. Aucune nouvelle table :
     - smileys de l'activité = lignes de participation à la séance ACT.seance (jour choisi) :
       elles apparaissent dans l'Historique comme une séance à part ;
     - groupe et rôle = une ligne par élève à la séance ACT.groupes, jour fixe ACT.jourGroupes,
       niveau vide, commentaire « 3 » ou « 3;Rapporteur ». Ces lignes sont cachées partout ailleurs.
   ========================================================================== */
var Participation = (function () {
    // étapes 1 à 4, dans l'ordre où elles défilent
    var NIVEAUX = [
        { n: 1, ico: '😶', nom: 'Ne participe pas', coul: '#868e96' },
        { n: 2, ico: '🙂', nom: 'Répond si on l\'interroge', coul: '#e8a200' },
        { n: 3, ico: '😀', nom: 'Participe spontanément', coul: '#2f9e44' },
        { n: 4, ico: '🤩', nom: 'Échange aussi avec les autres élèves', coul: '#7a46c2' }
    ];
    var AUTRE = 'Autre', CLE_ATTENTE = 'prof-participation-attente';
    var ACT = {
        titre: 'Activité de groupe · Distance et valeur absolue',
        seance: 'Activité de groupe · Distance et valeur absolue',   // ≤ 60 caractères (base)
        groupes: 'Groupes · Distance et valeur absolue',
        jourGroupes: '2000-01-01',
        roles: ['Maître du temps', 'Secrétaire', 'Vérificateur', 'Rapporteur']
    };
    var $ = function (id) { return document.getElementById(id); };

    var base = {}, attente = {};          // { clé: ligne } ; attente = saisies pas encore dans la base
    var classe = '', jour = '', seance = '', vue = 'saisie';
    var lance = false, charge = false, envoi = false, minuteur = null, envois = 0, edite = null, ouvertLe = '';
    var actJour = '', choisi = null;      // vue Activité : jour de l'activité, élève sélectionné pour le placer

    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
    function mdp() { try { return sessionStorage.getItem('interactif-prof'); } catch (e) { return null; } }
    function noms() { return window.interactifNoms ? window.interactifNoms() : {}; }
    function donnees() { return window.interactifDonnees ? window.interactifDonnees() : null; }
    function etat(t) { $('pa-etat').textContent = t || ''; }
    function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    function dateDe(i) { var t = i.split('-').map(Number); return new Date(t[0], t[1] - 1, t[2]); }
    function niveau(n) { return NIVEAUX.filter(function (x) { return x.n === n; })[0] || null; }
    function cle(code, j, s) { return code + '|' + j + '|' + s; }
    function vide(l) { return !l || (l.niveau == null && !l.commentaire); }
    function ligne(code, j, s) { var k = cle(code, j, s); return attente[k] || base[k] || null; }

    // « DUPONT Camille » -> prénom et nom (mots en capitales = nom), comme l'onglet Groupes
    function decouper(code) {
        var n = noms()[code], nom = [], prenom = [];
        if (!n) return { prenom: code, nom: '' };
        n.split(/\s+/).forEach(function (m) { (/[a-zà-ÿ]/.test(m) ? prenom : nom).push(m); });
        return prenom.length ? { prenom: prenom.join(' '), nom: nom.join(' ') } : { prenom: n, nom: '' };
    }
    function eleves() {
        var d = donnees(), n = noms();
        return (d ? d.eleves : []).filter(function (e) { return e.classe === classe; }).map(function (e) { return e.code; }).sort(function (a, b) {
            if (!!n[a] !== !!n[b]) return n[a] ? -1 : 1;
            return (n[a] || a).localeCompare(n[b] || b, 'fr', { sensitivity: 'base', numeric: true });
        });
    }
    // toutes les lignes non vides de la classe, saisies en attente comprises
    function lignesClasse() {
        var codes = {}, tout = Object.assign({}, base, attente);
        eleves().forEach(function (c) { codes[c] = true; });
        return Object.keys(tout).map(function (k) { return tout[k]; }).filter(function (l) { return codes[l.code] && !vide(l) && l.seance !== ACT.groupes; });
    }

    /* ---------- Séances ---------- */
    function heure(s) { var m = /^(\d+)h(\d*)/.exec(s); return m ? +m[1] + (+m[2] || 0) / 60 : 99; }
    function matiere(s) { return s.replace(/^\d+h\d*\s*/, ''); }
    function prevues(j) { return AccueilProf.coursDe(classe, dateDe(j)).map(function (c) { return c.debut + ' ' + c.matiere; }); }
    function seancesDu(j) {
        var l = prevues(j);
        lignesClasse().forEach(function (x) { if (x.jour === j && l.indexOf(x.seance) < 0) l.push(x.seance); });
        if (l.indexOf(AUTRE) < 0) l.push(AUTRE);
        return l.sort(function (a, b) { return heure(a) - heure(b); });
    }
    // aujourd'hui : le cours en cours (dès 10 min avant) ou le dernier passé ; un autre jour : le premier
    function seanceParDefaut(j) {
        var l = seancesDu(j), d = new Date(), h = d.getHours() + d.getMinutes() / 60 + 1 / 6;
        if (j !== iso(d)) return l[0];
        return l.filter(function (s) { return s !== AUTRE && heure(s) <= h; }).pop() || l[0];
    }
    // cours précédent ou suivant de la classe, d'après l'emploi du temps
    function decaler(sens) {
        var l = seancesDu(jour), k = l.indexOf(seance) + sens;
        if (l[k] && l[k] !== AUTRE) { seance = l[k]; peindre(); return; }
        var d = dateDe(jour);
        for (var i = 0; i < 60; i++) {
            d.setDate(d.getDate() + sens);
            var p = prevues(iso(d));
            if (p.length) { jour = iso(d); seance = sens > 0 ? p[0] : p[p.length - 1]; peindre(); return; }
        }
        etat('Pas d\'autre cours de la ' + classe + ' dans l\'emploi du temps.');
    }

    /* ---------- Enregistrement ---------- */
    function lireAttente() { try { return JSON.parse(localStorage.getItem(CLE_ATTENTE) || '{}') || {}; } catch (e) { return {}; } }
    function garder() { try { localStorage.setItem(CLE_ATTENTE, JSON.stringify(attente)); return true; } catch (e) { return false; } }
    function noter(code, j, s, niv, com) {
        attente[cle(code, j, s)] = { code: code, jour: j, seance: s, niveau: niv, commentaire: com };
        etat(garder() ? 'Enregistrement…' : 'Enregistrement… (ne pas fermer la page)');
        programmer(500);
    }
    function programmer(ms) { clearTimeout(minuteur); minuteur = setTimeout(envoyer, ms); }
    function messageErreur(x) {
        return /prof_participation/.test(x.message)
            ? 'Gardé sur cet appareil seulement : lancer « 2026-12-09 participation.sql » dans Supabase.'
            : 'Pas encore envoyé (' + x.message + ') : gardé sur cet appareil, nouvel essai automatique.';
    }
    // un seul envoi à la fois ; une saisie modifiée pendant l'envoi reste en attente et repart ensuite
    function envoyer() {
        var cles = Object.keys(attente), m = mdp();
        if (envoi || !cles.length || !m) return;
        var partis = cles.map(function (k) { return attente[k]; });
        envoi = true;
        Interactif.rpc('prof_participation_enregistrer', { p_mdp: m, p_lignes: partis }).then(function () {
            envoi = false; envois++;
            cles.forEach(function (k, i) {
                base[k] = partis[i];
                if (attente[k] === partis[i]) delete attente[k];
            });
            garder();
            if (Object.keys(attente).length) programmer(100); else etat('Enregistré ✓');
        }, function (x) {
            envoi = false;
            etat(messageErreur(x));
            if (!/prof_participation/.test(x.message)) programmer(15000);
        });
    }
    function charger() {
        var m = mdp(), avant = envois;
        if (!m) { etat('Reconnectez-vous à l\'espace professeure.'); return; }
        Interactif.rpc('prof_participation', { p_mdp: m }).then(function (l) {
            if (envois !== avant) { charger(); return; }   // des saisies sont parties entre-temps : relire
            base = {};
            (l || []).forEach(function (x) { base[cle(x.code, x.jour, x.seance)] = x; });
            charge = true;
            etat('');
            peindre();
            if (Object.keys(attente).length) programmer(0);
        }, function (x) {
            etat(/prof_participation/.test(x.message) ? messageErreur(x) : 'Historique pas chargé (' + x.message + ') : toucher « Actualiser ».');
        });
    }

    /* ---------- Saisie ---------- */
    // séance où l'on note : celle choisie (Saisie) ou celle de l'activité de groupe
    function ici() { return vue === 'activite' ? { j: actJour, s: ACT.seance } : { j: jour, s: seance }; }
    function contenuCarte(code) {
        var c = ici(), l = ligne(code, c.j, c.s), v = l && niveau(l.niveau), d = decouper(code);
        return '<button type="button" class="pa-eleve" aria-label="' + esc(d.prenom + ' ' + d.nom + ' : ' + (v ? v.nom : 'pas de smiley')) + '">' +
            '<span class="pa-ico" aria-hidden="true">' + (v ? v.ico : '') + '</span>' +
            '<span class="pa-qui"><b>' + esc(d.prenom) + '</b><small>' + esc(d.nom) + '</small></span></button>' +
            '<button type="button" class="pa-com' + (l && l.commentaire ? ' pa-com-plein' : '') + '" title="' + esc(l && l.commentaire || 'Commentaire') +
            '" aria-label="' + esc('Commentaire pour ' + d.prenom + ' ' + d.nom) + '">✎</button>' +
            (l && l.commentaire ? '<p class="pa-texte">' + esc(l.commentaire) + '</p>' : '');
    }
    function peindreCarte(code, focus) {
        var c = Array.prototype.filter.call($('pa-zone').querySelectorAll('.pa-carte'), function (x) { return x.dataset.code === code; })[0];
        if (!c) return;
        var h = ici(), l = ligne(code, h.j, h.s), v = l && niveau(l.niveau);
        c.style.setProperty('--pc', v ? v.coul : 'transparent');
        c.innerHTML = contenuCarte(code);
        if (focus) c.querySelector('.pa-eleve').focus({ preventScroll: true });
    }
    function peindreBilan() {
        var h = ici(), l = eleves().map(function (c) { return ligne(c, h.j, h.s); });
        $(vue === 'activite' ? 'ag-bilan' : 'pa-bilan').textContent = NIVEAUX.map(function (v) {
            return v.ico + ' ' + l.filter(function (x) { return x && x.niveau === v.n; }).length;
        }).join('   ') + '   sans smiley : ' + l.filter(function (x) { return !x || x.niveau == null; }).length;
    }
    function suivant(code) {
        var h = ici(), l = ligne(code, h.j, h.s), k = -1;
        NIVEAUX.forEach(function (v, i) { if (l && l.niveau === v.n) k = i; });
        var v = NIVEAUX[k + 1];
        noter(code, h.j, h.s, v ? v.n : null, l ? l.commentaire : '');
        peindreCarte(code, true);
        peindreBilan();
    }
    function commenter(code) {
        var h = ici(), l = ligne(code, h.j, h.s), d = decouper(code);
        edite = { code: code, jour: h.j, seance: h.s };
        $('pa-d-titre').textContent = d.prenom + ' ' + d.nom;
        $('pa-d-texte').value = l ? l.commentaire : '';
        if (!$('pa-dialogue').open) $('pa-dialogue').showModal();
        $('pa-d-texte').focus();
    }
    function validerCommentaire() {
        var e = edite, l = e && ligne(e.code, e.jour, e.seance);
        if (e) noter(e.code, e.jour, e.seance, l ? l.niveau : null, $('pa-d-texte').value.trim());
        $('pa-dialogue').close();
        if (e && vue !== 'histo') peindreCarte(e.code, true);
    }
    function peindreSaisie() {
        var l = seancesDu(jour);
        if (l.indexOf(seance) < 0) seance = seanceParDefaut(jour);
        $('pa-jour').value = jour;
        $('pa-seance').innerHTML = l.map(function (s) { return '<option' + (s === seance ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('');
        $('pa-date').textContent = dateDe(jour).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) +
            (prevues(jour).length ? '' : ' · pas de cours prévu ce jour-là');
        var e = eleves();
        $('pa-zone').innerHTML = e.length ? '<div class="pa-grille">' + e.map(function (c) { return '<div class="pa-carte" data-code="' + esc(c) + '"></div>'; }).join('') + '</div>'
            : '<p class="aide">Aucun élève dans cette classe.</p>';
        e.forEach(function (c) { peindreCarte(c); });
        peindreBilan();
    }

    /* ---------- Activité de groupe ---------- */
    // groupe et rôle d'un élève : { n: 3, role: 'Rapporteur' } ou null
    function groupeDe(code) {
        var l = ligne(code, ACT.jourGroupes, ACT.groupes), m = l && /^(\d+)(?:;(.*))?$/.exec(l.commentaire || '');
        return m ? { n: +m[1], role: m[2] || '' } : null;
    }
    function placer(code, n, role) {
        noter(code, ACT.jourGroupes, ACT.groupes, null, n ? n + (role ? ';' + role : '') : '');
    }
    function nbGroupes() {
        var e = eleves(), max = 0;
        e.forEach(function (c) { var g = groupeDe(c); if (g && g.n > max) max = g.n; });
        var k = +$('ag-nb').value || 0;
        if (!k) k = Math.max(1, Math.ceil(e.length / 4));
        return Math.max(k, max);
    }
    function hasard() {
        var k = nbGroupes(), e = eleves(), taille = {}, libres = [];
        for (var i = 1; i <= k; i++) taille[i] = 0;
        e.forEach(function (c) { var g = groupeDe(c); if (g) taille[g.n] = (taille[g.n] || 0) + 1; else libres.push(c); });
        if (!libres.length) { etat('Tous les élèves ont déjà un groupe.'); return; }
        for (var j = libres.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), t = libres[j]; libres[j] = libres[r]; libres[r] = t; }
        libres.forEach(function (c) {
            var n = Object.keys(taille).map(Number).sort(function (a, b) { return taille[a] - taille[b] || a - b; })[0];
            taille[n]++;
            placer(c, n, '');
        });
        choisi = null;
        peindre();
    }
    function vider() {
        if (!confirm('Retirer tous les élèves de la ' + classe + ' de leur groupe pour cette activité ?')) return;
        eleves().forEach(function (c) { if (groupeDe(c)) placer(c, 0, ''); });
        choisi = null;
        peindre();
    }
    function puce(code) {
        var d = decouper(code), g = groupeDe(code);
        return '<span class="ag-puce' + (choisi === code ? ' ag-choisi' : '') + '">' +
            '<button type="button" class="ag-eleve" data-code="' + esc(code) + '" aria-pressed="' + (choisi === code) + '">' +
            '<b>' + esc(d.prenom) + '</b> <small>' + esc(d.nom) + '</small></button>' +
            (g ? '<select class="ag-role" data-code="' + esc(code) + '" aria-label="' + esc('Rôle de ' + d.prenom + ' ' + d.nom) + '">' +
                '<option value="">Rôle…</option>' + ACT.roles.map(function (r) { return '<option' + (g.role === r ? ' selected' : '') + '>' + esc(r) + '</option>'; }).join('') +
                '</select>' : '') + '</span>';
    }
    function peindreActivite() {
        if (!actJour) actJour = iso(new Date());
        $('ag-jour').value = actJour;
        var e = eleves(), k = nbGroupes(), par = { 0: [] }, i;
        $('ag-nb').value = k;
        for (i = 1; i <= k; i++) par[i] = [];
        e.forEach(function (c) { var g = groupeDe(c); (par[g ? g.n : 0] = par[g ? g.n : 0] || []).push(c); });
        if (!e.length) { $('pa-zone').innerHTML = '<p class="aide">Aucun élève dans cette classe.</p>'; return; }

        var boite = function (n) {
            var l = par[n] || [];
            return '<div class="ag-groupe' + (n ? '' : ' ag-sans') + '" data-groupe="' + n + '">' +
                '<button type="button" class="ag-titre" data-groupe="' + n + '">' + (n ? 'Groupe ' + n : 'Sans groupe') +
                ' <small>(' + l.length + ')</small>' + (choisi ? ' <span class="ag-ici">← placer ici</span>' : '') + '</button>' +
                l.map(puce).join('') + '</div>';
        };
        var h = '<h3>1. Constituer les groupes</h3>' +
            '<p class="aide">Toucher un élève, puis le titre du groupe où le placer. Le rôle est facultatif.</p>' +
            '<div class="ag-groupes">' + boite(0);
        for (i = 1; i <= k; i++) h += boite(i);
        h += '</div><h3>2. Participation pendant l\'activité</h3>' +
            '<p class="aide">Toucher un élève pour faire défiler les smileys ; appui long ou ✎ : commentaire. Séance « ' + esc(ACT.seance) + ' » du ' +
            esc(dateDe(actJour).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })) + '.</p>' +
            '<p id="ag-bilan"></p>';
        for (i = 1; i <= k; i++) if (par[i].length) h += '<h4 class="ag-h4">Groupe ' + i + '</h4><div class="pa-grille">' +
            par[i].map(function (c) { return '<div class="pa-carte" data-code="' + esc(c) + '"></div>'; }).join('') + '</div>';
        if (par[0].length) h += '<h4 class="ag-h4">Sans groupe</h4><div class="pa-grille">' +
            par[0].map(function (c) { return '<div class="pa-carte" data-code="' + esc(c) + '"></div>'; }).join('') + '</div>';
        $('pa-zone').innerHTML = h;
        e.forEach(function (c) { peindreCarte(c); });
        peindreBilan();
    }

    /* ---------- Historique ---------- */
    function tableau() {
        var mat = $('pa-matiere').value, du = $('pa-du').value, au = $('pa-au').value, cols = {}, par = {};
        lignesClasse().forEach(function (l) {
            if ((mat && matiere(l.seance) !== mat) || (du && l.jour < du) || (au && l.jour > au)) return;
            cols[l.jour + '|' + l.seance] = { jour: l.jour, seance: l.seance };
            par[cle(l.code, l.jour, l.seance)] = l;
        });
        var c = Object.keys(cols).map(function (k) { return cols[k]; }).sort(function (a, b) {
            return a.jour < b.jour ? -1 : a.jour > b.jour ? 1 : heure(a.seance) - heure(b.seance);
        });
        return { cols: c, eleves: eleves().map(function (code) {
            var cases = c.map(function (x) { return par[cle(code, x.jour, x.seance)] || null; });
            return { code: code, cases: cases, totaux: NIVEAUX.map(function (v) { return cases.filter(function (x) { return x && x.niveau === v.n; }).length; }) };
        }) };
    }
    function peindreHistorique() {
        var mats = {}, s = $('pa-matiere'), choix = s.value;
        lignesClasse().forEach(function (l) { mats[matiere(l.seance)] = true; });
        s.innerHTML = '<option value="">Toutes</option>' + Object.keys(mats).sort().map(function (m) { return '<option>' + esc(m) + '</option>'; }).join('');
        s.value = mats[choix] ? choix : '';
        var t = tableau();
        $('pa-csv').disabled = !t.cols.length;
        if (!t.cols.length) { $('pa-zone').innerHTML = '<p class="aide">Aucun smiley pour la ' + esc(classe) + ' avec ces choix.</p>'; return; }
        $('pa-zone').innerHTML = '<div class="pa-defile" tabindex="0" role="region" aria-label="Historique de la participation"><table class="pa-table"><thead><tr><th scope="col">Élève</th>' +
            NIVEAUX.map(function (v) { return '<th scope="col" title="' + v.nom + '">' + v.ico + '</th>'; }).join('') +
            t.cols.map(function (c, i) {
                return '<th scope="col"><button type="button" class="lien" data-col="' + i + '" title="Ouvrir cette séance">' +
                    dateDe(c.jour).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + '<br><small>' + esc(c.seance) + '</small></button></th>';
            }).join('') + '</tr></thead><tbody>' +
            t.eleves.map(function (e) {
                return '<tr><th scope="row">' + esc(noms()[e.code] || e.code) + '</th>' +
                    e.totaux.map(function (n) { return '<td class="pa-total">' + (n || '') + '</td>'; }).join('') +
                    e.cases.map(function (l) {
                        var v = l && niveau(l.niveau);
                        return '<td' + (l && l.commentaire ? ' class="pa-avec" title="' + esc(l.commentaire) + '"' : '') + '>' + (v ? v.ico : '') + (l && l.commentaire ? '<sup>✎</sup>' : '') + '</td>';
                    }).join('') + '</tr>';
            }).join('') + '</tbody></table></div>';
        Array.prototype.forEach.call($('pa-zone').querySelectorAll('[data-col]'), function (b) {
            b.onclick = function () { var c = t.cols[b.dataset.col]; jour = c.jour; seance = c.seance; vue = 'saisie'; peindre(); };
        });
    }
    function texteCSV() {
        var t = tableau();
        var lignes = [['Élève'].concat(NIVEAUX.map(function (v) { return v.nom; }), t.cols.map(function (c) {
            return c.jour.split('-').reverse().join('/') + ' ' + c.seance;
        }))];
        t.eleves.forEach(function (e) {
            lignes.push([noms()[e.code] || e.code].concat(e.totaux, e.cases.map(function (l) {
                if (!l) return '';
                var v = niveau(l.niveau);
                return ((v ? v.nom : '') + (l.commentaire ? ' (' + l.commentaire + ')' : '')).trim();
            })));
        });
        return '﻿' + lignes.map(function (l) { return l.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n');
    }
    function exporter() {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([texteCSV()], { type: 'text/csv' }));
        a.download = 'participation-' + classe + '.csv';
        a.click();
    }

    /* ---------- Affichage ---------- */
    function remplirClasses() {
        var s = $('pa-classe'), d = donnees(), voulue = classe;
        if (!voulue) try { voulue = localStorage.getItem('prof-accueil-classe') || ''; } catch (e) {}
        var l = Array.from(new Set((d ? d.eleves : []).map(function (e) { return e.classe; }))).sort();
        s.innerHTML = l.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
        s.value = l.indexOf(voulue) >= 0 ? voulue : l[0] || '';
        classe = s.value;
    }
    function peindre() {
        $('pa-v-saisie').setAttribute('aria-pressed', vue === 'saisie');
        $('pa-v-histo').setAttribute('aria-pressed', vue === 'histo');
        $('pa-v-act').setAttribute('aria-pressed', vue === 'activite');
        $('pa-o-saisie').hidden = vue !== 'saisie';
        $('pa-o-histo').hidden = vue !== 'histo';
        $('pa-o-act').hidden = vue !== 'activite';
        $('pa-noms').hidden = Object.keys(noms()).length > 0;
        if (vue === 'saisie') peindreSaisie(); else if (vue === 'activite') peindreActivite(); else peindreHistorique();
    }
    function style() {
        var st = document.createElement('style');
        st.textContent =
            '#panneau-participation [hidden] { display: none !important; }' +
            '#panneau-participation .outils input { font: inherit; padding: 4px 8px; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); color: var(--text); width: auto; }' +
            '.interactif .pa-vues button { background: var(--surface); color: var(--text); border: 1.5px solid var(--line); }' +
            '.interactif .pa-vues button[aria-pressed="true"] { border-color: var(--r-cours); background: color-mix(in srgb, var(--r-cours) 22%, var(--surface)); font-weight: 600; }' +
            '#pa-date { font-weight: 600; } #pa-date::first-letter { text-transform: uppercase; }' +
            '#pa-bilan { white-space: pre-wrap; margin: 0 0 10px; }' +
            '#pa-etat { min-height: 1.5em; }' +
            '.pa-grille-dnl { margin: 0 0 14px; } .pa-grille-dnl summary { cursor: pointer; font-weight: 600; padding: 6px 0; }' +
            '.pa-grille-dnl table { border-collapse: collapse; table-layout: fixed; width: 100%; min-width: 680px; }' +
            '.pa-grille-dnl th, .pa-grille-dnl td { border: 1px solid var(--line); padding: 8px 10px; text-align: center; vertical-align: top; white-space: normal; background: var(--surface); color: var(--text); }' +
            '.pa-grille-dnl th { background: color-mix(in srgb, var(--r-cours) 18%, var(--surface)); } .pa-grille-dnl td p { margin: 0 0 8px; }' +
            '.pa-g-ico { display: block; font-size: 1.9rem; line-height: 1.3; }' +
            '.pa-grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(165px, 1fr)); gap: 10px; }' +
            '.pa-carte { position: relative; display: flex; flex-direction: column; border: 1.5px solid color-mix(in srgb, var(--pc) 70%, var(--line)); border-radius: 12px; background: color-mix(in srgb, var(--pc) 12%, var(--surface)); }' +
            '.interactif .pa-eleve { flex: 1; display: flex; align-items: center; gap: 10px; min-height: 64px; padding: 8px 34px 8px 10px; border: none; border-radius: 11px; background: none; color: var(--text); text-align: left; touch-action: manipulation; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }' +
            '.pa-ico { flex: none; width: 38px; height: 38px; display: grid; place-items: center; font-size: 2rem; line-height: 1; }' +
            '.pa-ico:empty { border: 2px dashed var(--line); border-radius: 50%; }' +
            '.pa-qui { min-width: 0; display: grid; line-height: 1.2; } .pa-qui b, .pa-qui small { overflow-wrap: anywhere; } .pa-qui small { color: var(--muted); }' +
            '.interactif .pa-com { position: absolute; top: 2px; right: 2px; width: 32px; height: 32px; padding: 0; border: none; background: none; color: var(--muted); }' +
            '.interactif .pa-com.pa-com-plein { color: var(--text); font-weight: 700; }' +
            '.pa-eleve:focus-visible, .pa-com:focus-visible { outline: 2px solid var(--r-cours); outline-offset: 1px; }' +
            '.pa-texte { margin: 0; padding: 0 10px 8px; font-size: 0.85rem; overflow-wrap: anywhere; }' +
            '#pa-dialogue { width: min(440px, 92vw); border: 1px solid var(--line); border-radius: 14px; padding: 18px; background: var(--surface); color: var(--text); }' +
            '#pa-dialogue::backdrop { background: rgba(0, 0, 0, .35); } #pa-dialogue h3 { margin: 0 0 10px; }' +
            '#pa-d-texte { box-sizing: border-box; width: 100%; font: inherit; padding: 8px; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); color: var(--text); }' +
            '.pa-d-boutons { display: flex; justify-content: flex-end; gap: 10px; margin-top: 12px; }' +
            '.ag-groupes { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 10px; margin-bottom: 18px; }' +
            '.ag-groupe { display: flex; flex-direction: column; gap: 6px; padding: 8px; border: 1.5px solid var(--line); border-radius: 12px; background: var(--surface); }' +
            '.ag-groupe.ag-sans { border-style: dashed; }' +
            '.interactif .ag-titre { text-align: left; font-weight: 700; padding: 6px 8px; border-radius: 8px; border: none; background: color-mix(in srgb, var(--r-cours) 16%, var(--surface)); color: var(--text); }' +
            '.ag-ici { font-weight: 400; font-size: 0.85rem; color: var(--muted); }' +
            '.ag-puce { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 2px 4px; border-radius: 8px; }' +
            '.ag-puce.ag-choisi { outline: 2px solid var(--r-cours); background: color-mix(in srgb, var(--r-cours) 12%, var(--surface)); }' +
            '.interactif .ag-eleve { flex: 1; min-width: 0; text-align: left; padding: 4px 6px; border: none; background: none; color: var(--text); }' +
            '.ag-eleve small { color: var(--muted); }' +
            '.ag-role { font: inherit; font-size: 0.85rem; padding: 2px 4px; border-radius: 6px; border: 1px solid var(--line); background: var(--surface); color: var(--text); }' +
            '.ag-h4 { margin: 14px 0 6px; } #ag-bilan { white-space: pre-wrap; margin: 0 0 6px; }' +
            '.pa-defile { overflow: auto; max-height: 72vh; border: 1px solid var(--line); border-radius: 10px; }' +
            '.pa-table { border-collapse: separate; border-spacing: 0; } .pa-table th, .pa-table td { padding: 5px 9px; border-bottom: 1px solid var(--line); text-align: center; white-space: nowrap; background: var(--surface); color: var(--text); }' +
            '.pa-table thead th { position: sticky; top: 0; z-index: 1; } .pa-table th:first-child { position: sticky; left: 0; z-index: 1; text-align: left; } .pa-table thead th:first-child { z-index: 2; }' +
            '.interactif .pa-table button.lien { color: var(--text); font-size: 0.85rem; line-height: 1.2; } .pa-total { font-weight: 600; font-variant-numeric: tabular-nums; } .pa-avec { cursor: help; }';
        document.head.appendChild(st);
    }
    function brancher() {
        $('pa-v-saisie').onclick = function () { vue = 'saisie'; peindre(); };
        $('pa-v-histo').onclick = function () { vue = 'histo'; peindre(); };
        $('pa-v-act').onclick = function () { vue = 'activite'; peindre(); };
        $('ag-jour').onchange = function () { if (this.value) actJour = this.value; peindre(); };
        $('ag-nb').onchange = function () { peindre(); };
        $('ag-hasard').onclick = hasard;
        $('ag-vider').onclick = vider;
        $('pa-classe').onchange = function () { classe = this.value; seance = ''; choisi = null; $('ag-nb').value = ''; peindre(); };
        $('pa-jour').onchange = function () { if (this.value) jour = this.value; seance = ''; peindre(); };
        $('pa-seance').onchange = function () { seance = this.value; peindre(); };
        $('pa-avant').onclick = function () { decaler(-1); };
        $('pa-apres').onclick = function () { decaler(1); };
        $('pa-auj').onclick = function () { jour = iso(new Date()); seance = ''; peindre(); };
        $('pa-actualiser').onclick = charger;
        ['pa-matiere', 'pa-du', 'pa-au'].forEach(function (id) { $(id).onchange = peindreHistorique; });
        $('pa-csv').onclick = exporter;
        $('pa-d-ok').onclick = validerCommentaire;
        $('pa-d-annuler').onclick = function () { $('pa-dialogue').close(); };
        window.addEventListener('online', function () { programmer(0); });
        document.addEventListener('visibilitychange', function () { if (!document.hidden && nouveauJour()) peindre(); });

        // appui long = commentaire ; le clic qui suit l'appui long ne change pas le smiley
        var z = $('pa-zone'), appui = null, long = false, x0 = 0, y0 = 0;
        var codeDe = function (ev) { var c = ev.target.closest('.pa-carte'); return c ? c.dataset.code : null; };
        var lacher = function () { clearTimeout(appui); appui = null; };
        z.addEventListener('pointerdown', function (ev) {
            long = false; lacher();
            if (ev.button || !ev.target.closest('.pa-eleve')) return;
            var code = codeDe(ev); x0 = ev.clientX; y0 = ev.clientY;
            appui = setTimeout(function () { long = true; commenter(code); }, 550);
        });
        z.addEventListener('pointermove', function (ev) { if (appui && Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) > 12) lacher(); });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { z.addEventListener(t, lacher); });
        z.addEventListener('contextmenu', function (ev) {
            var code = codeDe(ev);
            if (!code) return;
            ev.preventDefault(); lacher();
            if (!long) { long = true; commenter(code); }
        });
        // vue Activité : choisir un élève, puis le groupe où le placer ; rôle
        z.addEventListener('click', function (ev) {
            var b = ev.target.closest('.ag-eleve'), t = ev.target.closest('.ag-titre');
            if (b) { choisi = choisi === b.dataset.code ? null : b.dataset.code; peindre(); }
            else if (t && choisi) {
                var n = +t.dataset.groupe, g = groupeDe(choisi);
                placer(choisi, n, g && g.n === n ? g.role : '');
                choisi = null;
                peindre();
            }
        });
        z.addEventListener('change', function (ev) {
            var s = ev.target.closest('.ag-role');
            if (!s) return;
            var g = groupeDe(s.dataset.code);
            if (g) placer(s.dataset.code, g.n, s.value);
        });
        z.addEventListener('click', function (ev) {
            var code = codeDe(ev);
            if (!code) return;
            if (ev.target.closest('.pa-com')) { commenter(code); return; }
            if (!ev.target.closest('.pa-eleve')) return;
            if (long && ev.detail) { long = false; return; }   // ev.detail = 0 : clavier
            suivant(code);
        });
    }
    // onglet resté ouvert depuis la veille : revenir à aujourd'hui, pour ne pas noter à la mauvaise date
    function nouveauJour() {
        var a = iso(new Date());
        if (a === ouvertLe) return false;
        ouvertLe = jour = a; seance = '';
        return true;
    }
    function demarrer() {
        if (!lance) {
            lance = true;
            attente = lireAttente();
            style();
            brancher();
        }
        nouveauJour();
        $('pa-legende').textContent = NIVEAUX.map(function (v) { return v.ico + ' ' + v.nom; }).join('  ·  ');
        remplirClasses();
        peindre();
        if (!charge) etat('Chargement…');
        charger();
    }

    return { demarrer: demarrer, peindre: function () { if (lance) peindre(); } };
})();
