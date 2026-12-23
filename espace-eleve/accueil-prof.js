/* ==========================================================================
   Espace professeure (refonte du 06/12/2026, puis « A + recherche » le 07/12/2026).
   - Barre du haut : classe choisie une fois pour toutes les rubriques, « Aller à » (outil, classe, élève ; ⌘K).
   - Barre de tuiles à loupe (comme l'espace élève) : 9 rubriques (dont Bloc-notes, 08/12), une couleur chacune (--r-<id> dans prof.html),
     toujours visible ; les sous-onglets de la rubrique ouverte s'affichent dessous, à sa couleur.
   - Aujourd'hui (#tous, ouverture par défaut) : agenda du jour + À traiter dans toutes les classes ; Semaine (#agenda).
   - Mes classes (#accueil) : « À traiter » en pastilles, cartes des élèves avec filtres, fiche de l'élève à droite.
   Données : interactifDonnees / interactifNoms / interactifMessages / interactifInscriptions /
   interactifPasses (prof.html), Strikes.series / Strikes.etatSerie (strikes.js),
   RPC prof_strikes, prof_echanges, prof_etoiles (comme les onglets Strikes et Étoiles).
   Pour ajouter un outil : un onglet dans prof.html + son nom dans une rubrique de TUILES (jamais une tuile de plus sans raison).
   ========================================================================== */
var AccueilProf = (function () {
    var $ = function (id) { return document.getElementById(id); };
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
    function dateCourte(d) { return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); }

    // Rubriques de la barre de tuiles : une couleur chacune (--r-<id> dans prof.html), ouverture sur le premier onglet.
    // « accueil » = cartes élèves de la classe choisie ; « tous » = Aujourd'hui ; « agenda » = Semaine.
    var TUILES = [
        { id: 'jour', nom: 'Aujourd\'hui', desc: 'Agenda du jour · À traiter dans toutes les classes · Semaine', onglets: ['tous', 'agenda'],
          ico: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z' },
        { id: 'classes', nom: 'Mes classes', desc: 'Cartes élèves, filtres, fiche élève, Mes notes', onglets: ['accueil'],
          ico: 'M9 11a3 3 0 1 0 0-6a3 3 0 1 0 0 6zM3 19c0-3 3-5 6-5s6 2 6 5M16 5.5a3 3 0 0 1 0 5.5M18 14c2 .6 3 2.2 3 5' },
        { id: 'auto', nom: 'Automatismes', desc: 'Séries QF · Strikes · Étoiles · Logique', onglets: ['suivi', 'strikes', 'troc', 'logique'],
          ico: 'M13 3L5 14h6l-1 7l8-11h-6z' },
        { id: 'eval', nom: 'Évaluations', desc: 'Notes et grilles · Remédiation · Suivi des TP · Évals en ligne', onglets: ['suivi-eval', 'remediation', 'suivi-tp', 'evals-ligne'],
          ico: 'M6 3h8l4 4v14H6zM14 3v4h4M9 14l2 2l4-4' },
        { id: 'cours', nom: 'En classe', desc: 'En ligne · Participation · Groupes · Diapos des corrections · Soutien', onglets: ['en-ligne', 'participation', 'groupes', 'diapos', 'soutien'],
          ico: 'M3 5h18v11H3zM8 20h8M12 16v4' },
        { id: 'msg', nom: 'Messages', desc: 'Messages · Notifications · Sondages', onglets: ['messages', 'notifs', 'sondage'],
          ico: 'M4 5h16v11H9l-5 4z' },
        { id: 'prep', nom: 'Préparer', desc: 'Plan de travail · Cours · Conversion en interactif', onglets: ['plan', 'cours', 'conversion'],
          ico: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4' },
        { id: 'reg', nom: 'Réglages', desc: 'Comptes des élèves (noms) · Réunion parents-profs', onglets: ['comptes', 'reunion-pp'],
          ico: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1' },
        // demandée le 08/12/2026 : toujours à portée depuis la barre de tuiles (bloc-notes.js)
        { id: 'notes', nom: 'Bloc-notes', desc: 'Notes libres, façon Notes du Mac (⌥⌘N nouvelle note)', onglets: ['notes'],
          ico: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM5 8h14M8.5 12h7M8.5 16h4.5' }
    ];
    function couleur(id) { return 'var(--r-' + id + ')'; }
    var FILTRES = [
        ['tous', 'Tous'], ['surveiller', 'À surveiller'], ['retard', 'Série pas faite'],
        ['strikes', 'Strikes en cours'], ['messages', 'Messages non lus']
    ];
    var CLASSES_EN_TETE = (window.SITE_DEMO && SITE_DEMO.classes) || ['2B', '2F', '2H'];   // SITE_DEMO : mode démo (demo.js)
    var CLE_CLASSE = 'prof-accueil-classe';

    var classe = '', filtre = 'tous', sel = null, vue = 'tous', groupe = 'jour';
    var strikes = null, echanges = null, etoilesNotes = null, lance = false;
    // notes publiées élève par élève et « Mes notes » (2026-12-06 maj-accueil-prof.sql) ; null = script pas lancé
    var notesEleves = null, notesPerso = null, erreurNotesPerso = '';
    try { classe = localStorage.getItem(CLE_CLASSE) || ''; } catch (e) {}

    function donnees() { return window.interactifDonnees ? window.interactifDonnees() : null; }
    function noms() { return window.interactifNoms ? window.interactifNoms() : {}; }
    function messages() { return (window.interactifMessages && window.interactifMessages()) || []; }
    function inscriptions() { return (window.interactifInscriptions && window.interactifInscriptions()) || []; }
    function passes() { return (window.interactifPasses && window.interactifPasses()) || {}; }
    function mdp() { try { return sessionStorage.getItem('interactif-prof'); } catch (e) { return null; } }
    function confStrikes() { return Object.assign({ niveaux: ['seconde'], seuil: 3 }, window.STRIKES_CONFIG || {}); }
    function nomDe(code) { return noms()[code] || code; }
    function groupeDe(onglet) { var t = TUILES.filter(function (x) { return x.onglets.indexOf(onglet) >= 0; })[0]; return t ? t.id : null; }
    function tuile(id) { return TUILES.filter(function (x) { return x.id === id; })[0]; }

    function ordreClasses(a, b) {
        var ia = CLASSES_EN_TETE.indexOf(a), ib = CLASSES_EN_TETE.indexOf(b);
        if (ia < 0) ia = CLASSES_EN_TETE.length;
        if (ib < 0) ib = CLASSES_EN_TETE.length;
        return ia - ib || a.localeCompare(b, 'fr');
    }
    function classes() {
        var d = donnees();
        return d ? Array.from(new Set(d.eleves.map(function (e) { return e.classe; }))).sort(ordreClasses) : [];
    }
    function elevesDe(c) {
        var d = donnees(), n = noms();
        return d.eleves.filter(function (e) { return e.classe === c; }).sort(function (a, b) {
            var na = n[a.code] || '', nb = n[b.code] || '';
            if (na && !nb) return -1;
            if (nb && !na) return 1;
            return na.localeCompare(nb, 'fr', { sensitivity: 'base' }) || a.code.localeCompare(b.code, 'fr', { numeric: true });
        });
    }

    /* ---------- État d'un élève ---------- */
    function strikesOuverts(code) { return (strikes || []).filter(function (s) { return s.code === code && !s.solde_le; }); }
    // série en cours de la classe (la plus récente ouverte), jours J1-J3 : vert = fait, rouge = pas fait
    // après le « Cours passé » ou la date limite, gris = à faire
    function serieEnCours(c) { return window.Strikes ? Strikes.series(c)[0] || null : null; }
    function joursSerie(c, code, s) {
        if (!s) return [];
        var d = donnees(), p = passes(), maintenant = new Date();
        var st = Strikes.etatSerie(d.resultats, code, s);
        return st.jours.map(function (j, k) {
            var id = s.jours[k].id, cours = p[c + '|' + id];
            var siens = d.resultats.filter(function (r) { return r.code === code && r.exercice === id; });
            // « Cours passé » : rouge si rien n'était fait à ce moment-là (comme le Suivi QF)
            var apresCours = cours && !siens.some(function (r) { return new Date(r.fait_le) <= new Date(cours); });
            var etat = j.ok && !apresCours ? 'ok' : (s.limite < maintenant || cours) ? (siens.length ? 'retard' : 'ko') : 'afaire';
            return { nom: j.nom, etat: etat };
        });
    }
    // étoiles gagnées (notes publiées + J4 facultatifs), depuis la remise à zéro si elle est passée (comme l'onglet Étoiles)
    function etoiles(code) {
        if (etoilesNotes == null) return null;
        var d = donnees(), conf = window.TROC_ETOILES || {};
        var d0 = conf.depuis ? new Date(conf.depuis + 'T00:00:00') : null;
        if (d0 && new Date() < d0) d0 = null;
        var apres = function (date) { return !d0 || (date && new Date(date) >= d0); };
        var n = etoilesNotes.filter(function (x) { return x.code === code && apres(x.publie_le); })
            .reduce(function (t, x) { return t + Number(x.etoiles); }, 0);
        (window.INTERACTIF_CATALOGUE || []).filter(function (ex) { return ex.etoiles; }).forEach(function (ex) {
            var ok = d.resultats.filter(function (r) { return r.code === code && r.exercice === ex.id && (Number(r.score) || 0) >= ex.etoiles.seuil; })
                .map(function (r) { return r.fait_le; }).sort()[0];
            if (ok && apres(ok)) n += ex.etoiles.n;
        });
        return Math.round(n * 100) / 100;
    }
    // notes publiées de l'élève, de la plus ancienne à la plus récente
    function notesDe(code) { return (notesEleves || []).filter(function (x) { return x.code === code; }); }
    function fmtNote(x) {
        return x.total == null ? 'abs.' : String(Math.round(Number(x.total) * 100) / 100).replace('.', ',') + ' / ' + String(Number(x.sur)).replace('.', ',');
    }
    function nonLus(code) { return messages().filter(function (m) { return m.code === code && m.lu_prof === false; }); }

    function etatEleve(c, e, s) {
        var jours = joursSerie(c, e.code, s);
        var o = strikesOuverts(e.code).length;
        var retards = jours.filter(function (j) { return j.etat === 'ko' || j.etat === 'retard'; }).length;
        var ns = notesDe(e.code), der = ns[ns.length - 1] || null;
        return { e: e, jours: jours, strikes: o, retards: retards, etoiles: etoiles(e.code), messages: nonLus(e.code).length,
                 note: der, faible: !!der && der.total != null && Number(der.total) < Number(der.sur) / 2 };
    }
    function garde(x) {
        if (filtre === 'surveiller') return x.strikes >= 2 || x.retards >= 2 || x.faible;
        if (filtre === 'retard') return x.retards > 0;
        if (filtre === 'strikes') return x.strikes > 0;
        if (filtre === 'messages') return x.messages > 0;
        return true;
    }

    /* ---------- À traiter pour une classe ---------- */
    function aTraiter(c) {
        var d = donnees(), conf = confStrikes(), seuil = conf.seuil, maintenant = new Date(), liste = [];
        var eleves = elevesDe(c), codes = eleves.map(function (e) { return e.code; });
        if (strikes) {
            var colles = eleves.filter(function (e) { return strikesOuverts(e.code).length >= seuil; });
            if (colles.length) liste.push({ type: 'colle', cles: colles.map(function (e) {
                return e.code + '/' + strikesOuverts(e.code).map(function (x) { return x.donne_le; }).sort()[0];
            }), ton: 'ko', titre: colles.length + ' élève' + (colles.length > 1 ? 's' : '') + ' à ' + seuil + ' strikes : colle',
                detail: colles.map(function (e) { return nomDe(e.code); }).join(', '),
                act: colles.length === 1 ? { filtre: 'strikes', sel: colles[0].code } : { filtre: 'strikes' } });
            // série dont la date limite est passée et pour laquelle aucun strike n'a encore été donné dans la classe
            var niv = window.Interactif ? Interactif.niveauClasse(c) : null;
            var passee = window.Strikes && conf.niveaux.indexOf(niv) >= 0 ? Strikes.series(c).filter(function (s) { return s.limite < maintenant; })[0] : null;
            if (passee) {
                var incomplets = eleves.filter(function (e) { return !Strikes.etatSerie(d.resultats, e.code, passee).complet; });
                var donnes = strikes.filter(function (x) { return x.serie === passee.nom && codes.indexOf(x.code) >= 0; });
                if (incomplets.length && !donnes.length) liste.push({ type: 'strikes', cles: [passee.nom], ton: 'att', titre: 'Strikes de la ' + passee.nom + ' à valider',
                    detail: incomplets.length + ' élève' + (incomplets.length > 1 ? 's' : '') + ' n\'ont pas fini la série verte', act: { onglet: 'strikes' } });
            }
        }
        var s = serieEnCours(c);
        if (s && s.limite >= maintenant) {
            var p = passes(), enRetard = eleves.filter(function (e) {
                return joursSerie(c, e.code, s).some(function (j) { return j.etat === 'ko' || j.etat === 'retard'; });
            });
            if (enRetard.length && s.jours.some(function (j) { return p[c + '|' + j.id]; }))
                liste.push({ type: 'retard', cles: s.jours.filter(function (j) { return p[c + '|' + j.id]; }).map(function (j) { return j.id; }),
                    ton: 'att', titre: s.nom + ' : ' + enRetard.length + ' élève' + (enRetard.length > 1 ? 's' : '') + ' en retard',
                    detail: 'pas fait avant le cours', act: { filtre: 'retard' } });
        }
        var nl = messages().filter(function (m) { return m.lu_prof === false && codes.indexOf(m.code) >= 0; });
        if (nl.length) liste.push({ type: 'messages', cles: nl.map(function (m) { return m.id; }), ton: 'info', titre: nl.length + ' message' + (nl.length > 1 ? 's' : '') + ' non lu' + (nl.length > 1 ? 's' : ''),
            detail: 'de ' + Array.from(new Set(nl.map(function (m) { return nomDe(m.code); }))).join(', '), act: { onglet: 'messages' } });
        var ech = (echanges || []).filter(function (x) { return x.statut === 'demande' && codes.indexOf(x.code) >= 0; });
        if (ech.length) liste.push({ type: 'troc', cles: ech.map(function (x) { return x.id; }), ton: 'or', titre: ech.length + ' échange' + (ech.length > 1 ? 's' : '') + ' d\'étoiles à valider',
            detail: Array.from(new Set(ech.map(function (x) { return nomDe(x.code); }))).join(', '), act: { onglet: 'troc' } });
        if (window.SOUTIEN) {
            var ins = inscriptions().filter(function (i) { return i.classe === c && !SOUTIEN.passee(i.seance); });
            if (ins.length) liste.push({ type: 'soutien', cles: ins.map(function (i) { return i.code + '@' + i.seance; }), ton: 'vert', titre: ins.length + ' inscription' + (ins.length > 1 ? 's' : '') + ' au soutien',
                detail: 'séances à venir' + (function () {
                    var pj = prochainJour();
                    var n = ins.filter(function (i) { return String(i.seance).slice(0, 10) === pj.iso; }).length;
                    return n ? ' (dont ' + n + (pj.demain ? ' demain' : ' lundi') + ')' : '';
                })(), act: { onglet: 'soutien' } });
        }
        return liste;
    }

    /* ---------- « Fait » : lignes « À traiter » cochées ----------
       Rangées dans agenda_prof comme les autres ajouts : « §traite|2B|strikes|empreintes » (retrouvées sur tous les appareils).
       Chaque ligne a des clés (série, messages, inscriptions…) : elle revient dès qu'une clé nouvelle apparaît. */
    var faitsOuverts = false;
    function empreinte(t) {
        var h = 5381, i; t = String(t);
        for (i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) % 60466176;   // 36^5 : 5 caractères
        return ('0000' + h.toString(36)).slice(-5);
    }
    function lignesFaites(c, a) {   // lignes d'agenda_prof qui couvrent au moins une clé de a
        var debut = '§traite|' + c + '|' + a.type + '|', siennes = a.cles.map(empreinte);
        return perso.filter(function (x) {
            return x.texte.indexOf(debut) === 0 && x.texte.slice(debut.length).split(' ').some(function (k) { return siennes.indexOf(k) >= 0; });
        });
    }
    function estFait(c, a) {
        var vues = lignesFaites(c, a).map(function (x) { return x.texte.split('|')[3]; }).join(' ').split(' ');
        return a.cles.every(function (k) { return vues.indexOf(empreinte(k)) >= 0; });
    }
    function marquerFait(c, a, fait) {
        if (!fait) { lignesFaites(c, a).forEach(function (x) { supprimerPerso(String(x.id)); }); return; }
        var e = a.cles.map(empreinte);
        for (var i = 0; i < e.length; i += 40)   // texte limité à 300 caractères dans la base
            ajouterPerso(isoJ(new Date()), '', '§traite|' + c + '|' + a.type + '|' + e.slice(i, i + 40).join(' '));
    }

    /* ---------- Peinture ---------- */
    function peindreBarre(tous) {
        var cl = classes();
        if (cl.length && cl.indexOf(classe) < 0) classe = cl[0];
        $('ep-classes').innerHTML = cl.map(function (c) {
            return '<button type="button" data-c="' + esc(c) + '" aria-pressed="' + (c === classe) + '">' + esc(c) + '</button>';
        }).join('');
    }
    var angleSelecteur = null;   // dernier angle du sélecteur rotatif (mode BTTF), pour l'animer d'une rubrique à l'autre
    function peindreTuiles(tous) {
        var nl = messages().filter(function (m) { return m.lu_prof === false; }).length;
        var ech = (echanges || []).filter(function (x) { return x.statut === 'demande'; }).length;
        var n = tous.reduce(function (t, x) { return t + x.items.length; }, 0);
        var badges = { jour: n, msg: nl, auto: ech, notes: window.BlocNotes ? BlocNotes.actives() : 0 };
        // mode BTTF : sélecteur rotatif d'ampli (PHONO / TUNER / AUX…) ; les rubriques sont en arc autour du bouton,
        // qui tourne vers celle qui est ouverte (positions --x/--y, angles --a0 → --a ; ignorés hors mode futur)
        // étiquettes réparties sur une ellipse (225 × 118 px) ; le repère du bouton vise vraiment chaque étiquette
        var nT = TUILES.length, pos = function (i) { var r = (-120 + 240 * i / Math.max(1, nT - 1)) * Math.PI / 180; return [Math.round(225 * Math.sin(r)), Math.round(-118 * Math.cos(r))]; };
        var angle = function (i) { var p = pos(i); return Math.round(Math.atan2(p[0], -p[1]) * 180 / Math.PI); };
        var iAct = TUILES.map(function (t) { return t.id; }).indexOf(groupe), aAct = iAct < 0 ? 0 : angle(iAct);
        var bouton = '<span class="ep-selecteur" aria-hidden="true" style="--a0:' + (angleSelecteur == null ? aAct : angleSelecteur) + 'deg;--a:' + aAct + 'deg">' +
            '<span class="ep-sel-crans">' + TUILES.map(function (t, i) { return '<i style="--a:' + angle(i) + 'deg"></i>'; }).join('') + '</span>' +
            '<span class="ep-sel-bouton"><span class="ep-sel-repere"></span></span><span class="ep-sel-nom">INPUT SELECTOR</span></span>';
        angleSelecteur = aAct;
        $('ep-tuiles').innerHTML = bouton + TUILES.map(function (t, i) {
            var x = pos(i)[0], y = pos(i)[1];
            return '<button type="button" class="ep-tuile" data-t="' + t.id + '" aria-pressed="' + (t.id === groupe) + '" title="' + esc(t.desc) + '" style="--rc:' + couleur(t.id) + ';--x:' + x + 'px;--y:' + y + 'px">' +
                (badges[t.id] ? '<span class="ep-badge" aria-label="' + badges[t.id] + ' à voir">' + badges[t.id] + '</span>' : '') +
                '<span class="ep-tuile-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + t.ico + '"/></svg></span><span class="ep-tuile-nom">' + esc(t.nom) + '</span></button>';
        }).join('');
    }
    // rubrique où mène une ligne « À traiter » (sa couleur et son nom)
    function groupeAct(act) { return act.onglet ? groupeDe(act.onglet) : 'classes'; }
    function pastilles(items) {
        return items.map(function (a, k) {
            return '<button type="button" class="ep-alerte" data-k="' + k + '" style="--rc:' + couleur(groupeAct(a.act)) + '"><span class="ep-point ep-' + a.ton + '"></span><span><b>' + esc(a.titre) + '</b>' +
                (a.detail ? ' <span class="ep-detail">· ' + esc(a.detail) + '</span>' : '') + '</span></button>';
        }).join('');
    }
    function peindreAccueil(items) {
        var s = serieEnCours(classe), d = donnees();
        $('ep-a-traiter-t').textContent = 'À traiter · ' + classe;
        $('ep-a-traiter').innerHTML = items.length ? pastilles(items) : '<span class="ep-rien">Rien à traiter ✓</span>';
        $('ep-a-traiter').onclick = function (ev) { var b = ev.target.closest('[data-k]'); if (b) agir(classe, items[+b.dataset.k].act); };
        $('ep-filtres').innerHTML = FILTRES.map(function (f) {
            return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (f[0] === filtre) + '">' + esc(f[1]) + '</button>';
        }).join('');
        var tous = elevesDe(classe).map(function (e) { return etatEleve(classe, e, s); });
        var liste = tous.filter(garde);
        $('ep-legende').innerHTML = s ? 'Pastilles : ' + esc(s.nom) + ' (' + s.jours.map(function (j) { return esc(j.nom); }).join(', ') +
            ') · <span class="ep-j ep-j-ok"></span> fait <span class="ep-j ep-j-ko"></span> pas fait après le cours ou la date limite <span class="ep-j"></span> à faire' : 'Aucune série ouverte pour cette classe.';
        $('ep-notifier').textContent = 'Notifier ' + (liste.length === tous.length ? 'la classe' : 'ces ' + liste.length + ' élève' + (liste.length > 1 ? 's' : ''));
        // notifications : Secondes seulement (menu « Classes » de l'onglet Notifications)
        $('ep-notifier').disabled = !liste.length || !notifiable(classe);
        $('ep-notifier').title = notifiable(classe) ? '' : 'Les notifications ne sont prévues que pour les Secondes.';
        $('ep-notifier').onclick = function () { notifier(liste.map(function (x) { return x.e.code; })); };
        var n = noms();
        $('ep-cartes').innerHTML = liste.length ? liste.map(function (x) {
            var code = x.e.code, seuil = confStrikes().seuil;
            return '<button type="button" class="ep-carte" data-code="' + esc(code) + '" aria-pressed="' + (code === sel) + '">' +
                '<span class="ep-carte-t"><b>' + esc(n[code] || code) + '</b>' +
                (x.strikes ? '<span class="ep-etiq' + (x.strikes >= seuil ? ' ep-etiq-ko' : '') + '">' + x.strikes + ' strike' + (x.strikes > 1 ? 's' : '') + '</span>' : '') + '</span>' +
                '<span class="ep-jours">' + x.jours.map(function (j) {
                    return '<span class="ep-j' + (j.etat === 'ok' ? ' ep-j-ok' : j.etat === 'afaire' ? '' : ' ep-j-ko') + '" title="' + esc(j.nom) + ' : ' +
                        { ok: 'fait', ko: 'pas fait', retard: 'fait en retard', afaire: 'à faire' }[j.etat] + '"></span>';
                }).join('') + '</span>' +
                '<span class="ep-carte-b"><span' + (x.faible ? ' class="ep-faible"' : '') + ' title="Dernière note publiée">' +
                (x.note ? esc(x.note.evaluation) + ' ' + esc(fmtNote(x.note)) : '') + '</span><span>' +
                (x.messages ? '💬 ' + x.messages + ' · ' : '') + (x.etoiles == null ? '' : x.etoiles + ' ★') + '</span></span></button>';
        }).join('') : '<p class="aide">Aucun élève pour ce filtre.</p>';
        $('ep-noms').hidden = !!Object.keys(n).length;
        peindreFiche(tous);
    }
    function peindreFiche(tous) {
        var z = $('ep-fiche'), x = tous.filter(function (t) { return t.e.code === sel; })[0];
        if (!x) {
            var s = serieEnCours(classe), faits = s ? tous.filter(function (t) { return t.jours.length && t.jours.every(function (j) { return j.etat === 'ok'; }); }).length : 0;
            z.innerHTML = '<h2>Classe ' + esc(classe) + '</h2><p>' + tous.length + ' élèves. Choisir un élève pour voir sa fiche.</p>' +
                (s ? '<p class="aide">' + esc(s.nom) + ' : ' + faits + ' élève' + (faits > 1 ? 's' : '') + ' sur ' + tous.length + ' ont tout fait (série verte).</p>' : '');
            return;
        }
        var code = x.e.code, d = donnees(), n = noms(), seuil = confStrikes().seuil, h = '';
        h += '<h2>' + esc(n[code] || code) + '</h2><p class="ep-code">' + esc(code) + ' · ' + esc(classe) + '</p>';
        // automatismes : 4 dernières séries
        var series = window.Strikes ? Strikes.series(classe).slice(0, 4) : [];
        h += '<h3>Automatismes</h3>';
        if (series.length) h += '<table class="ep-mini">' + series.map(function (s) {
            return '<tr><th>' + esc(s.nom) + '</th>' + joursSerie(classe, code, s).map(function (j) {
                return '<td class="' + (j.etat === 'ok' ? 'ok' : j.etat === 'afaire' ? '' : 'ko') + '">' + esc(j.nom) + ' ' + (j.etat === 'ok' ? '✓' : j.etat === 'afaire' ? '·' : j.etat === 'retard' ? '⏰' : '✗') + '</td>';
            }).join('') + '</tr>';
        }).join('') + '</table>';
        var o = strikesOuverts(code);
        h += '<p>Strikes en cours : <b>' + o.length + ' / ' + seuil + '</b>' + (o.length ? ' (' + o.map(function (s) { return esc(s.serie); }).join(', ') + ')' : '') +
            (x.etoiles == null ? '' : ' · étoiles : <b>' + x.etoiles + ' ★</b>') + '</p>';
        // évaluations publiées
        var ns = notesDe(code);
        if (ns.length) h += '<h3>Évaluations</h3><ul class="ep-liste">' + ns.slice().reverse().map(function (x) {
            return '<li>' + esc(x.evaluation) + ' : <b' + (x.total != null && Number(x.total) < Number(x.sur) / 2 ? ' class="ep-faible"' : '') + '>' + esc(fmtNote(x)) + '</b></li>';
        }).join('') + '</ul>';
        // TP
        if (window.SuiviTPProf) {
            var tps = SuiviTPProf.tps(classe).map(function (tp) { var b = SuiviTPProf.resultat(code, tp.id); return b ? { tp: tp, b: b } : null; }).filter(Boolean);
            if (tps.length) h += '<h3>TP</h3><ul class="ep-liste">' + tps.slice(-4).map(function (t) {
                return '<li>' + esc(t.tp.titre.replace(/\s*\(.*\)$/, '')) + ' : ' + (t.b.globale == null ? t.b.reussies + ' / ' + t.b.comptees + ' étapes' : '<b>' + String(t.b.globale).replace('.', ',') + ' / 20</b>') + '</li>';
            }).join('') + '</ul>';
        }
        // messages
        var ms = messages().filter(function (m) { return m.code === code; }).slice(0, 3);
        if (ms.length) h += '<h3>Messages</h3><ul class="ep-liste">' + ms.map(function (m) {
            var t = String(m.texte || '');
            return '<li' + (m.lu_prof === false ? ' class="ep-nouveau"' : '') + '>' + esc(dateCourte(m.envoye_le)) + ' · ' + esc(t.length > 90 ? t.slice(0, 90) + '…' : t) + (m.reponse ? ' <span class="aide">(répondu)</span>' : '') + '</li>';
        }).join('') + '</ul>';
        // soutien
        if (window.SOUTIEN) {
            var ins = inscriptions().filter(function (i) { return i.code === code && !SOUTIEN.passee(i.seance); }).map(function (i) { return i.seance; });
            if (ins.length) {
                var textes = [];
                SOUTIEN.seances().forEach(function (sem) { sem.seances.forEach(function (se) { if (ins.indexOf(se.id) >= 0) textes.push(se.texte); }); });
                h += '<h3>Soutien</h3><p>Inscrit' + (textes.length > 1 ? ' aux séances' : ' à la séance') + ' : ' + esc(textes.join(' · ') || ins.length + ' séance(s)') + '</p>';
            }
        }
        // Mes notes : enregistrées dans la base en quittant le champ (lisibles par l'espace prof seulement)
        var perso = (notesPerso || {})[code];
        h += '<h3><label for="ep-perso">Mes notes</label></h3>' + (notesPerso == null
            ? '<p class="aide">' + esc(erreurNotesPerso || 'Chargement…') + '</p>'
            : '<textarea id="ep-perso" class="ep-perso" maxlength="4000" placeholder="Remarques sur l\'élève (visibles par toi seule)">' + esc(perso ? perso.texte : '') + '</textarea>' +
              '<p class="aide ep-perso-etat" id="ep-perso-etat">' + (perso ? 'Modifié le ' + esc(dateCourte(perso.modifie_le)) : 'Enregistré automatiquement en quittant le champ.') + '</p>');
        h += '<div class="ep-actions">' + (notifiable(classe) ? '<button type="button" data-act="notifier">Notifier</button>' : '') +
            '<button type="button" class="secondaire" data-act="suivi">Séries QF</button>' +
            '<button type="button" class="secondaire" data-act="strikes">Strikes</button>' +
            '<button type="button" class="secondaire" data-act="suivi-tp">TP</button>' +
            '<button type="button" class="lien" data-act="fermer">Fermer</button></div>';
        // repeinture pendant la frappe (données qui arrivent) : on garde le texte en cours et le curseur
        var act = document.activeElement, enCours = act && act.id === 'ep-perso' && z.dataset.code === code ? { v: act.value, d: act.selectionStart, f: act.selectionEnd } : null;
        z.innerHTML = h;
        z.dataset.code = code;
        var ta = $('ep-perso');
        if (ta && enCours) { ta.value = enCours.v; ta.focus(); ta.setSelectionRange(enCours.d, enCours.f); }
        if (ta) ta.onchange = function () { enregistrerPerso(code, ta.value); };
        z.onclick = function (ev) {
            var b = ev.target.closest('[data-act]');
            if (!b) return;
            var a = b.dataset.act;
            if (a === 'fermer') { sel = null; peindre(); }
            else if (a === 'notifier') notifier([code]);
            else {
                ouvrir(a);
                if (a === 'suivi-tp') setTimeout(function () { var s = $('tp-eleve'); if (s && s.querySelector('option[value="' + code + '"]')) { s.value = code; s.dispatchEvent(new Event('change')); } }, 300);
            }
        };
    }
    // prochain jour de cours après aujourd'hui (le vendredi et le week-end : lundi) ; demain = vrai si c'est le lendemain
    function prochainJour() {
        var d = new Date(), n = 0;
        do { d.setDate(d.getDate() + 1); n++; } while (d.getDay() === 0 || d.getDay() === 6);
        return { date: d, demain: n === 1,
                 iso: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
    }
    /* ---------- Agenda du jour (« À traiter dans toutes les classes ») ----------
       Cours de la professeure : emploi du temps annuel Pronote 2026-2027.
       jour : 0 = lundi … 4 = vendredi ; semaine : 'A' ou 'B' si une semaine sur deux.
       Pour ajouter une classe (1TC, TST2S…) : une ligne de plus. */
    var EDT = (window.SITE_DEMO && SITE_DEMO.edt) || [   // mode démo : emploi du temps fictif (demo.js)
        { jour: 0, debut: '8h', fin: '9h', classe: '2F', matiere: 'Maths', salle: 'A 203' },
        { jour: 0, debut: '9h', fin: '10h', classe: '2H', matiere: 'Maths', salle: 'A 203' },
        { jour: 0, debut: '13h', fin: '14h', classe: 'TST2S', matiere: 'Maths', salle: 'A 203' },
        { jour: 1, debut: '9h', fin: '10h', classe: '2H', matiere: 'SNT', salle: 'A 108', semaine: 'A' },
        { jour: 1, debut: '10h', fin: '11h', classe: '2B', matiere: 'SNT', salle: 'A 108', semaine: 'A' },
        { jour: 1, debut: '11h', fin: '12h', classe: '2F', matiere: 'Maths', salle: 'A 108' },
        { jour: 1, debut: '14h', fin: '15h', classe: '2H', matiere: 'Maths', salle: 'A 203' },
        { jour: 1, debut: '15h', fin: '16h', classe: '2B', matiere: 'Maths', salle: 'A 203' },
        { jour: 2, debut: '8h', fin: '9h', classe: '2B', matiere: 'Maths', salle: 'A 203' },
        { jour: 2, debut: '9h', fin: '10h', classe: 'TST2S', matiere: 'Maths', salle: 'A 203' },
        { jour: 2, debut: '10h', fin: '11h', classe: '2F', matiere: 'Maths', salle: 'A 109' },
        { jour: 2, debut: '11h', fin: '12h', classe: '2F', matiere: 'SNT', salle: 'A 205', semaine: 'A' },
        { jour: 3, debut: '14h', fin: '15h', classe: 'TST2S', matiere: 'Maths', salle: 'A 203' },
        { jour: 3, debut: '15h', fin: '16h', classe: '2H', matiere: 'Maths', salle: 'A 203' },
        { jour: 3, debut: '16h', fin: '17h', classe: '2B', matiere: 'Maths', salle: 'A 203' },
        { jour: 3, debut: '17h', fin: '18h', classe: '2F', matiere: 'Maths', salle: 'A 203' },
        { jour: 4, debut: '13h30', fin: '14h30', classe: '1TC', matiere: 'Maths spécifiques', salle: 'A 203' },
        { jour: 4, debut: '15h', fin: '16h', classe: '2B', matiere: 'Maths', salle: 'A 203' },
        { jour: 4, debut: '16h', fin: '17h', classe: '2H', matiere: 'Maths', salle: 'A 203' }
    ];
    // Type de semaine : lundi de référence en semaine A, puis alternance ; les semaines de vacances ne comptent pas.
    var SEMAINE_A_REF = '2026-11-09';
    var VACANCES = [['2026-12-19', '2027-01-03'], ['2027-02-20', '2027-03-07']];   // zone B (Normandie) ; ajouter le printemps pour garder l'alternance juste
    function isoJ(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    function enVacances(d) { var i = isoJ(d); return VACANCES.some(function (v) { return i >= v[0] && i <= v[1]; }); }
    function typeSemaine(d) {
        var l = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
        var t = SEMAINE_A_REF.split('-').map(Number), ref = new Date(t[0], t[1] - 1, t[2]), n = 0, x = new Date(ref), sens = l >= ref ? 1 : -1;
        while (isoJ(x) !== isoJ(l)) {
            x.setDate(x.getDate() + 7 * sens);
            var mer = new Date(x); mer.setDate(mer.getDate() + 2);
            if (!enVacances(mer)) n++;
            if (n > 60) break;
        }
        return n % 2 === 0 ? 'A' : 'B';
    }
    function heureNum(h) { var m = /^(\d+)h(\d*)/.exec(h); return m ? +m[1] + (+m[2] || 0) / 60 : 0; }
    // prochain jour de cours après aujourd'hui (le vendredi et le week-end : lundi) ; demain = vrai si c'est le lendemain
    function prochainJour() {
        var d = new Date(), n = 0;
        do { d.setDate(d.getDate() + 1); n++; } while (d.getDay() === 0 || d.getDay() === 6);
        return { date: d, demain: n === 1, iso: isoJ(d) };
    }
    // cours d'une classe un jour donné, d'après l'emploi du temps (onglet Participation)
    function coursDe(c, d) {
        if (enVacances(d)) return [];
        var jour = (d.getDay() + 6) % 7, sem = typeSemaine(d);
        return EDT.filter(function (x) { return x.classe === c && x.jour === jour && (!x.semaine || x.semaine === sem); });
    }
    function agendaDu(d) {
        var jour = (d.getDay() + 6) % 7, iso = isoJ(d), ev = [];
        if (jour > 4 || enVacances(d)) return ev;
        var sem = typeSemaine(d), cl = classes();
        EDT.forEach(function (c) {
            if (c.jour !== jour || (c.semaine && c.semaine !== sem)) return;
            ev.push({ t: heureNum(c.debut), type: 'cours', c: c });
        });
        if (window.SOUTIEN && window.interactifInscriptions && window.interactifInscriptions() != null) {
            var ins = inscriptions();
            SOUTIEN.seances().forEach(function (s) { s.seances.forEach(function (se) {
                if (se.id.slice(0, 10) !== iso) return;
                ev.push({ t: parseInt(se.id.slice(11), 10), type: 'soutien', se: se, qui: ins.filter(function (i) { return i.seance === se.id; }) });
            }); });
        }
        if (window.Strikes) cl.forEach(function (c) {
            Strikes.series(c).forEach(function (s) {
                if (s.limite && isoJ(s.limite) === iso) ev.push({ t: 23.99, type: 'limite', classe: c, s: s });
            });
        });
        return ev.sort(function (a, b) { return a.t - b.t; });
    }
    /* ---------- Ajouts perso dans l'agenda (table agenda_prof ; sur cet ordinateur tant que le script SQL n'est pas lancé) ---------- */
    var CLE_AGENDA = 'prof-agenda-local';
    var perso = [], persoLocal = false, persoErreur = '', formJour = null, formHeure = '', formTexte = '', formType = 'rdv', semaineDecal = 0, jourVise = null;   // jourVise : jour cherché (« agenda du 12 janvier »), entouré dans la vue Semaine
    /* Les ajouts sont des lignes de agenda_prof ; le début du texte dit leur sorte (pas de colonne en plus) :
       « §faire|… » chose à faire, « §fait|… » faite (cochée), « §snt|9h|B12 » cours de SNT en salle info (salle notée),
       « §traite|2B|strikes|… » ligne « À traiter » cochée « Fait » (jamais affichée dans l'agenda), sinon un RDV / une note. Cocher ou modifier = ajouter la nouvelle ligne puis supprimer l'ancienne. */
    function sorte(x) { var m = /^§(faire|fait|snt|raye|traite)\|/.exec(x.texte); return m ? m[1] : 'rdv'; }
    // cours rayés : bouton « Rayer » de l'agenda (« §raye|10h|motif » dans agenda_prof) ou liste ci-dessous.
    // Le site est public : pas de noms de personnes dans cette liste (les mettre avec le bouton « Rayer », rangé dans la base).
    var COURS_RAYES = [];   // ex. { jour: '2026-12-08', debut: '10h', classe: '2B', motif: '…' }
    function rayeDe(iso, c) {
        var x = perso.filter(function (y) { return y.jour === iso && y.texte.indexOf('§raye|' + c.debut + '|') === 0; })[0];
        if (x) return { motif: x.texte.split('|').slice(2).join('|'), id: x.id };
        var f = COURS_RAYES.filter(function (y) { return y.jour === iso && y.debut === c.debut && (!y.classe || y.classe === c.classe); })[0];
        return f ? { motif: f.motif, id: null } : null;
    }
    function texteDe(x) { return sorte(x) === 'rdv' ? x.texte : x.texte.replace(/^§[a-z]+\|/, ''); }
    function sntDe(iso, debut) { return perso.filter(function (x) { return x.jour === iso && x.texte.indexOf('§snt|' + debut + '|') === 0; })[0] || null; }
    function remplacerPerso(x, texte) { ajouterPerso(x.jour, x.heure || '', texte); supprimerPerso(String(x.id)); }
    function lireLocal() { try { return JSON.parse(localStorage.getItem(CLE_AGENDA) || '[]'); } catch (e) { return []; } }
    function ecrireLocal(l) { try { localStorage.setItem(CLE_AGENDA, JSON.stringify(l)); } catch (e) {} }
    // les ajouts changent aussi les lignes « À traiter » et la pastille Aujourd'hui
    function peindreAjouts() { if (donnees() && (vue === 'tous' || vue === 'agenda' || vue === 'accueil')) peindre(); else { peindreAgendas(); if (donnees() && $('ep-classes')) peindreTuiles(aTraiterPartout()); } }
    function chargerAgenda() {
        var m = mdp();
        if (!m) return;
        Interactif.rpc('prof_agenda', { p_mdp: m }).then(function (l) {
            perso = l || []; persoLocal = false; persoErreur = '';
            // ajouts faits sur cet ordinateur avant le script SQL : envoyés une fois, puis oubliés
            var loc = lireLocal();
            if (loc.length) Promise.all(loc.map(function (x) {
                return Interactif.rpc('prof_agenda_ajouter', { p_mdp: m, p_jour: x.jour, p_heure: x.heure || '', p_texte: x.texte });
            })).then(function () { ecrireLocal([]); chargerAgenda(); });
            peindreAjouts();
        }, function (x) {
            persoLocal = /prof_agenda/.test(x.message);
            persoErreur = persoLocal ? 'Ajouts enregistrés sur cet ordinateur seulement : lancer « 2026-12-07 agenda-prof.sql » dans Supabase pour les retrouver partout.' : 'Agenda indisponible (' + x.message + ').';
            perso = persoLocal ? lireLocal() : [];
            peindreAjouts();
        });
    }
    function ajouterPerso(jour, heure, texte) {
        if (persoLocal) {
            var l = lireLocal(); l.push({ id: 'l' + Date.now() + '-' + l.length, jour: jour, heure: heure, texte: texte }); ecrireLocal(l);
            perso = l; peindreAjouts(); return;
        }
        Interactif.rpc('prof_agenda_ajouter', { p_mdp: mdp(), p_jour: jour, p_heure: heure, p_texte: texte }).then(function (id) {
            perso.push({ id: id, jour: jour, heure: heure, texte: texte }); peindreAjouts();
        }, function (x) { persoErreur = 'Non enregistré : ' + x.message; peindreAjouts(); });
    }
    function supprimerPerso(id) {
        if (persoLocal) { perso = lireLocal().filter(function (x) { return String(x.id) !== id; }); ecrireLocal(perso); peindreAjouts(); return; }
        Interactif.rpc('prof_agenda_supprimer', { p_mdp: mdp(), p_id: +id }).then(function () {
            perso = perso.filter(function (x) { return String(x.id) !== id; }); peindreAjouts();
        }, function (x) { persoErreur = 'Non supprimé : ' + x.message; peindreAjouts(); });
    }

    /* Une carte « jour » : cours, soutien, fin de série et ajouts perso, dans l'ordre des heures */
    function carteJour(d, titre, estAuj) {
        var iso = isoJ(d), ev = agendaDu(d), jour = (d.getDay() + 6) % 7, cl = classes();
        var maintenant = new Date(), hNow = maintenant.getHours() + maintenant.getMinutes() / 60;
        perso.forEach(function (x) { if (x.jour === iso && sorte(x) !== 'snt' && sorte(x) !== 'raye' && sorte(x) !== 'traite') ev.push({ t: x.heure ? heureNum(x.heure.replace(':', 'h')) : -1, type: 'perso', x: x }); });
        ev.sort(function (a, b) { return a.t - b.t; });
        var sem = jour <= 4 && !enVacances(d) ? ' · semaine ' + typeSemaine(d) : '';
        var corps = ev.length ? '<ol class="ep-ag">' + ev.map(function (e) {
            var fini = estAuj && e.type !== 'limite' && e.t >= 0 && e.t + 1 <= hNow;
            if (e.type === 'perso') {
                var so = sorte(e.x), tx = texteDe(e.x);
                var quoi = so === 'rdv' ? '<span class="ep-ag-t"><span class="ep-point ep-perso"></span> ' + esc(tx) + '</span>'
                    : '<label class="ep-ag-t ep-ag-faire' + (so === 'fait' ? ' ep-ag-fait' : '') + '"><input type="checkbox" data-faire="' + esc(e.x.id) + '"' + (so === 'fait' ? ' checked' : '') + '> ' + esc(tx) + '</label>';
                return '<li class="ep-ag-perso"><span class="ep-ag-h">' + (e.x.heure ? esc(e.x.heure.replace(':', 'h')) : (so === 'rdv' ? 'Journée' : 'À faire')) + '</span>' + quoi +
                    '<button type="button" class="ep-ag-x" data-suppr="' + esc(e.x.id) + '" title="Supprimer" aria-label="Supprimer « ' + esc(tx) + ' »">×</button></li>';
            }
            if (e.type === 'cours') {
                var c = e.c, dedans = '<span class="ep-cl">' + esc(c.classe) + '</span> ' + esc(c.matiere) + ' <span class="ep-detail">· ' + esc(c.salle) + '</span>';
                // SNT : case « Salle info » ; cochée, un champ pour noter la salle
                var snt = '';
                var ry = rayeDe(iso, c);
                if (ry) return '<li class="ep-ag-cours ep-ag-raye"><span class="ep-ag-h">' + c.debut + ' – ' + c.fin + '</span>' +
                    '<span class="ep-ag-b"><s>' + dedans + '</s></span><span class="ep-raye-motif">' + esc(ry.motif || 'Cours rayé') + '</span>' +
                    (ry.id != null ? '<button type="button" class="ep-ag-mini" data-retablir="' + esc(ry.id) + '">Rétablir</button>' : '') + '</li>';
                var rayer = '<button type="button" class="ep-ag-mini" data-rayer="' + esc(iso + '|' + c.debut) + '" title="Rayer ce cours (sortie, intervention…)" aria-label="Rayer le cours de ' + esc(c.debut) + ' (' + esc(c.classe) + ')">Rayer</button>';
                if (/SNT/.test(c.matiere)) {
                    var sx = sntDe(iso, c.debut), cle = iso + '|' + c.debut, salle = sx ? sx.texte.split('|')[2] || '' : '';
                    snt = '<span class="ep-snt"><label><input type="checkbox" data-snt="' + esc(cle) + '"' + (sx ? ' checked' : '') + '> Salle info</label>' +
                        (sx ? '<input type="text" class="ep-snt-salle" data-snt-salle="' + esc(cle) + '" value="' + esc(salle) + '" maxlength="40" placeholder="Quelle salle ?" aria-label="Salle info du cours de SNT de ' + esc(c.debut) + '">' : '') + '</span>';
                }
                return '<li class="ep-ag-cours' + (fini ? ' ep-ag-fini' : '') + '"><span class="ep-ag-h">' + c.debut + ' – ' + c.fin + '</span>' +
                    (cl.indexOf(c.classe) >= 0 ? '<button type="button" class="ep-ag-b" data-c="' + esc(c.classe) + '">' + dedans + '</button>' : '<span class="ep-ag-b">' + dedans + '</span>') + snt + rayer + '</li>';
            }
            if (e.type === 'soutien') {
                var parClasse = {};
                e.qui.forEach(function (i) { (parClasse[i.classe] = parClasse[i.classe] || []).push(nomDe(i.code)); });
                var n = e.qui.length, h = e.se.texte.split(' — ')[1] || '';
                return '<li class="ep-ag-soutien' + (fini ? ' ep-ag-fini' : '') + '"><span class="ep-ag-h">' + esc(h) + '</span>' +
                    '<details' + (n ? '' : ' class="ep-ag-vide"') + '><summary><span class="ep-point ep-vert"></span> Soutien · <b>' + n + ' inscrit' + (n > 1 ? 's' : '') + '</b></summary>' +
                    (n ? Object.keys(parClasse).sort(ordreClasses).map(function (c) {
                        return '<p><span class="ep-cl">' + esc(c) + '</span> ' + esc(parClasse[c].sort(function (a, b) { return a.localeCompare(b, 'fr'); }).join(', ')) + '</p>';
                    }).join('') : '<p class="ep-detail">Personne pour l\'instant.</p>') +
                    '<p><button type="button" class="ep-ag-lien" data-c="' + esc(Object.keys(parClasse).sort(ordreClasses)[0] || classe) + '" data-o="soutien">Modifier les inscrits →</button></p></details></li>';
            }
            return '<li class="ep-ag-limite"><span class="ep-ag-h">23h59</span><button type="button" class="ep-ag-b" data-c="' + esc(e.classe) + '" data-o="strikes">' +
                '<span class="ep-cl">' + esc(e.classe) + '</span> Fin de la ' + esc(e.s.nom) + ' <span class="ep-detail">· date limite (strikes)</span></button></li>';
        }).join('') + '</ol>' : '<p class="ep-jr-vide">' + (jour > 4 ? 'Week-end' : enVacances(d) ? 'Vacances' : 'Rien de prévu') + '</p>';
        var form = formJour === iso ? formAjout(iso, '') : '';
        var jourLong = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
        // mode BTTF : vumètre de la journée (8h → 18h), visible seulement en mode futur
        var vu = '';
        if (estAuj && window.Interactif && Interactif.vumetre) {
            var mtn = new Date(), fr = (mtn.getHours() + mtn.getMinutes() / 60 - 8) / 10;
            vu = Interactif.vumetre(fr, { titre: 'JOURNÉE', graduations: ['8', '10', '12', '14', '16', '18'], rouge: 0.8,
                aria: 'Journée avancée à ' + Math.round(Math.max(0, Math.min(1, fr)) * 100) + ' %' });
        }
        return '<section class="ep-jr' + (estAuj ? ' ep-jr-auj' : '') + '"><h3><span class="ep-jr-titre">' + esc(titre) + ' <span>· ' +
            esc(d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })) + sem + '</span></span>' + vu +
            '<button type="button" class="ep-ag-plus" data-ajout="' + iso + '" title="Ajouter un RDV ou une chose à faire" aria-label="Ajouter un RDV ou une chose à faire le ' + esc(jourLong) + '">+</button></h3>' + corps + form + '</section>';
    }
    // formulaire d'ajout (RDV / à faire) pour le jour iso ; titre : texte devant (vue Semaine)
    function formAjout(iso, titre) {
        return '<form class="ep-ag-form" data-jour="' + iso + '">' + (titre ? '<b class="ep-ag-form-t">' + esc(titre) + '</b>' : '') +
              '<select name="type" aria-label="Sorte d\'ajout"><option value="rdv"' + (formType === 'rdv' ? ' selected' : '') + '>RDV</option><option value="faire"' + (formType === 'faire' ? ' selected' : '') + '>À faire</option></select>' +
              '<input type="time" name="heure" aria-label="Heure (facultatif)" value="' + esc(formHeure) + '">' +
              '<input type="text" name="texte" maxlength="290" placeholder="' + (formType === 'faire' ? 'Copies à rendre, photocopies…' : 'Réunion, parent d\'élève…') + '" aria-label="À ajouter le ' + esc(iso) + '" value="' + esc(formTexte) + '" required>' +
              '<button type="submit">Ajouter</button><button type="button" class="secondaire" data-annuler="1">Annuler</button></form>';
    }
    function brancherAgenda(z) {
        z.onclick = function (ev) {
            var t = ev.target, b;
            if ((b = t.closest('[data-ajout]'))) { formJour = formJour === b.dataset.ajout ? null : b.dataset.ajout; formHeure = formTexte = ''; peindreAgendas(); var i = document.querySelector('.ep-ag-form input[name="texte"]'); if (i) i.focus(); return; }
            if (t.closest('[data-annuler]')) { formJour = null; peindreAgendas(); return; }
            if ((b = t.closest('[data-rayer]'))) {
                var m = prompt('Pourquoi ce cours n\'a pas lieu ? (facultatif : intervention, salle, intervenant·e…)', '');
                if (m !== null) { var k = b.dataset.rayer.split('|'); ajouterPerso(k[0], '', '§raye|' + k[1] + '|' + m.trim().slice(0, 250)); }
                return;
            }
            if ((b = t.closest('[data-retablir]'))) { supprimerPerso(b.dataset.retablir); return; }
            if ((b = t.closest('[data-suppr]'))) { if (confirm('Supprimer cet ajout de l\'agenda ?')) supprimerPerso(b.dataset.suppr); return; }
            if ((b = t.closest('[data-sem]'))) { jourVise = null; semaineDecal = b.dataset.sem === '0' ? 0 : semaineDecal + +b.dataset.sem; peindreAgendas(); return; }
            if ((b = t.closest('button[data-c]'))) { agir(b.dataset.c, b.dataset.o ? { onglet: b.dataset.o } : {}); return; }
            // vue Semaine : clic dans un créneau vide → ajout à cette heure (à la demi-heure)
            if ((b = t.closest('[data-creneau]')) && !t.closest('.ep-ev')) {
                var r = b.getBoundingClientRect(), h0 = +b.dataset.h0, nh = +b.dataset.nh;
                var h = h0 + Math.floor((ev.clientY - r.top) / r.height * nh * 2) / 2;
                formJour = b.dataset.creneau; formType = 'rdv'; formTexte = '';
                formHeure = String(Math.floor(h)).padStart(2, '0') + ':' + (h % 1 ? '30' : '00');
                peindreAgendas();
                var i2 = document.querySelector('.ep-ag-form input[name="texte"]'); if (i2) i2.focus();
            }
        };
        z.oninput = function (ev) {
            if (ev.target.name === 'heure') formHeure = ev.target.value;
            if (ev.target.name === 'texte') formTexte = ev.target.value;
        };
        z.onchange = function (ev) {
            var t = ev.target, k, x;
            if (t.name === 'type') { formType = t.value; var f = t.form; if (f) f.texte.placeholder = formType === 'faire' ? 'Copies à rendre, photocopies…' : 'Réunion, parent d\'élève…'; return; }
            if (t.dataset.faire) {
                x = perso.filter(function (y) { return String(y.id) === t.dataset.faire; })[0];
                if (x) remplacerPerso(x, (t.checked ? '§fait|' : '§faire|') + texteDe(x));
                return;
            }
            if (t.dataset.snt) {
                k = t.dataset.snt.split('|'); x = sntDe(k[0], k[1]);
                if (t.checked && !x) ajouterPerso(k[0], '', '§snt|' + k[1] + '|');
                if (!t.checked && x) supprimerPerso(String(x.id));
                return;
            }
            if (t.dataset.sntSalle) {
                k = t.dataset.sntSalle.split('|'); x = sntDe(k[0], k[1]);
                var v = t.value.trim().replace(/\|/g, '/');
                if (x && x.texte !== '§snt|' + k[1] + '|' + v) { t.blur(); remplacerPerso(x, '§snt|' + k[1] + '|' + v); }
            }
        };
        z.onsubmit = function (ev) {
            ev.preventDefault();
            var f = ev.target, texte = f.texte.value.trim();
            if (!texte) return;
            formJour = null; formHeure = formTexte = '';
            ajouterPerso(f.dataset.jour, f.heure.value, (f.elements.type.value === 'faire' ? '§faire|' : '') + texte);
        };
    }
    // ne pas repeindre pendant la saisie (les données arrivent par vagues)
    function enSaisie(z) { var a = document.activeElement; return z && z.contains(a) && (/SELECT/.test(a.tagName) || (/INPUT/.test(a.tagName) && a.type !== 'checkbox')); }
    function peindreJours() {
        var z = $('ep-tous-jours');
        if (!z || enSaisie(z)) return;
        // même grille horaire que la vue Semaine, sur deux colonnes : aujourd'hui et le prochain jour de cours
        var pj = prochainJour(), auj = new Date(), form = '';
        var jours = [[auj, 'Aujourd\'hui', true], [pj.date, pj.demain ? 'Demain' : 'Lundi', false]].map(function (j) {
            var d = j[0], iso = isoJ(d), jour = (d.getDay() + 6) % 7, vu = '';
            if (formJour === iso) form = formAjout(iso, d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
            // mode BTTF : vumètre de la journée (8h → 18h), visible seulement en mode futur
            if (j[2] && window.Interactif && Interactif.vumetre) {
                var fr = (auj.getHours() + auj.getMinutes() / 60 - 8) / 10;
                vu = Interactif.vumetre(fr, { titre: 'JOURNÉE', graduations: ['8', '10', '12', '14', '16', '18'], rouge: 0.8,
                    aria: 'Journée avancée à ' + Math.round(Math.max(0, Math.min(1, fr)) * 100) + ' %' });
            }
            return { d: d, iso: iso, auj: j[2], ev: placerJour(d), vu: vu, long: true,
                     nom: j[1] + ' <small>· ' + esc(d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })) +
                          (jour <= 4 && !enVacances(d) ? ' · semaine ' + typeSemaine(d) : '') + '</small>' };
        });
        z.innerHTML = (persoErreur ? '<p class="aide ep-ag-alerte">' + esc(persoErreur) + '</p>' : '') + form + grilleSemaine(jours) + legendeGrille();
        brancherAgenda(z);
    }
    function peindreSemaine() {
        var z = $('ep-agenda-semaine');
        if (!z || enSaisie(z)) return;
        var auj = new Date(), l = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - ((auj.getDay() + 6) % 7) + 7 * semaineDecal);
        if (semaineDecal === 0 && !jourVise && auj.getDay() % 6 === 0) l.setDate(l.getDate() + 7);   // le week-end : semaine qui vient
        var ven = new Date(l); ven.setDate(ven.getDate() + 4);
        var noms = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'], jours = [], form = '';
        for (var k = 0; k < 5; k++) {
            var d = new Date(l); d.setDate(d.getDate() + k);
            jours.push({ d: d, nom: noms[k], iso: isoJ(d), auj: isoJ(d) === isoJ(auj), vise: isoJ(d) === jourVise, ev: placerJour(d) });
            if (formJour === isoJ(d)) form = formAjout(isoJ(d), d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
        }
        var semAB = enVacances(new Date(l.getFullYear(), l.getMonth(), l.getDate() + 2)) ? ' · vacances' : ' · semaine ' + typeSemaine(l);
        z.innerHTML = '<div class="ep-ag-nav"><button type="button" class="secondaire" data-sem="-1" aria-label="Semaine précédente">◀</button>' +
            '<button type="button" class="secondaire" data-sem="0">Cette semaine</button>' +
            '<button type="button" class="secondaire" data-sem="1" aria-label="Semaine suivante">▶</button>' +
            '<b>Semaine du ' + esc(l.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })) + ' au ' + esc(ven.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })) + '<span class="ep-detail">' + semAB + '</span></b></div>' +
            (persoErreur ? '<p class="aide ep-ag-alerte">' + esc(persoErreur) + '</p>' : '') + form +
            grilleSemaine(jours) + legendeGrille();
        brancherAgenda(z);
    }
    function legendeGrille() {
        return '<p class="ep-gr-legende"><span><i class="ep-gr-c-cours"></i> Cours (emploi du temps)</span><span><i class="ep-gr-c-rdv"></i> RDV</span>' +
            '<span><i class="ep-gr-c-faire"></i> À faire</span><span><i class="ep-gr-c-soutien"></i> Soutien</span><span><i class="ep-gr-c-limite"></i> Fin de série</span>' +
            '<span class="ep-detail">Cliquer dans un créneau vide pour y ajouter un RDV.</span></p>';
    }

    /* ---------- Vue Semaine en grille horaire, façon page d'agenda ----------
       Cours de l'emploi du temps en gris, tout le reste en couleur. Ce qui n'a pas d'heure (journée, à faire)
       s'affiche sous le nom du jour ; les fins de série (23h59) sont regroupées par série sur une ligne « 23h59 » en bas. Deux choses à la même heure se partagent la largeur. */
    function placerJour(d) {
        var iso = isoJ(d), ev = agendaDu(d), places = [], journee = [], fins = {};
        perso.forEach(function (x) { if (x.jour === iso && sorte(x) !== 'snt' && sorte(x) !== 'raye' && sorte(x) !== 'traite') ev.push({ t: x.heure ? heureNum(x.heure.replace(':', 'h')) : -1, type: 'perso', x: x }); });
        ev.forEach(function (e) {
            if (e.type === 'cours') places.push({ e: e, t0: e.t, t1: heureNum(e.c.fin) });
            else if (e.type === 'soutien') {
                var f = heureNum(((e.se.texte.split(' — ')[1] || '').split('–')[1] || '').trim());
                places.push({ e: e, t0: e.t, t1: f > e.t ? f : e.t + 1 });
            }
            else if (e.type === 'perso' && e.t >= 0) places.push({ e: e, t0: e.t, t1: e.t + 1 });   // pas d'heure de fin : 1 h
            else if (e.type === 'limite') (fins[e.s.nom] = fins[e.s.nom] || []).push(e.classe);   // regroupées par série
            else journee.push(e);
        });
        // chevauchements : couloirs côte à côte dans chaque paquet d'événements qui se touchent
        places.sort(function (a, b) { return a.t0 - b.t0 || b.t1 - a.t1; });
        var paquet = [], couloirs = [], finP = -1;
        function clore() { paquet.forEach(function (p) { p.n = couloirs.length; }); paquet = []; couloirs = []; }
        places.forEach(function (p) {
            if (p.t0 >= finP) clore();
            var k = 0; while (k < couloirs.length && couloirs[k] > p.t0) k++;
            couloirs[k] = p.t1; p.couloir = k; paquet.push(p); finP = Math.max(finP, p.t1);
        });
        clore();
        return { places: places, journee: journee, fins: Object.keys(fins).map(function (n) { return { nom: n, classes: fins[n].sort(ordreClasses) }; }) };
    }
    function hTexte(h) { var m = Math.round((h % 1) * 60); return Math.floor(h) + 'h' + (m ? String(m).padStart(2, '0') : ''); }
    function blocEv(p, iso, estAuj, cl, hNow, h0) {
        var e = p.e, fini = estAuj && p.t1 <= hNow ? ' ep-ev-fini' : '';
        var pos = ' style="--top:' + (p.t0 - h0) + ';--hh:' + (p.t1 - p.t0) + ';--couloir:' + p.couloir + ';--n:' + p.n + '"';
        if (e.type === 'cours') {
            var c = e.c, ry = rayeDe(iso, c), quoi = '<span class="ep-ev-t"><b>' + esc(c.classe) + '</b> ' + esc(c.matiere) + '</span>';
            var h = '<span class="ep-ev-h">' + esc(c.debut) + ' – ' + esc(c.fin) + ' · ' + esc(c.salle) + '</span>';
            if (ry) return '<div class="ep-ev ep-ev-cours ep-ev-raye"' + pos + ' title="' + esc(ry.motif || 'Cours rayé') + '">' + h + '<s class="ep-ev-t">' + esc(c.classe) + ' ' + esc(c.matiere) + '</s>' +
                '<span class="ep-ev-motif">' + esc(ry.motif || 'Cours rayé') + '</span>' +
                (ry.id != null ? '<button type="button" class="ep-ev-coin" data-retablir="' + esc(ry.id) + '">Rétablir</button>' : '') + '</div>';
            var snt = '';
            if (/SNT/.test(c.matiere)) {
                var sx = sntDe(iso, c.debut), cle = iso + '|' + c.debut, salle = sx ? sx.texte.split('|')[2] || '' : '';
                snt = '<span class="ep-ev-snt"><label><input type="checkbox" data-snt="' + esc(cle) + '"' + (sx ? ' checked' : '') + '> Salle info</label>' +
                    (sx ? '<input type="text" class="ep-snt-salle" data-snt-salle="' + esc(cle) + '" value="' + esc(salle) + '" maxlength="40" placeholder="Salle ?" aria-label="Salle info du cours de SNT de ' + esc(c.debut) + '">' : '') + '</span>';
            }
            var corps = h + quoi;
            return '<div class="ep-ev ep-ev-cours' + fini + '"' + pos + '>' +
                (cl.indexOf(c.classe) >= 0 ? '<button type="button" class="ep-ev-b" data-c="' + esc(c.classe) + '" title="Ouvrir la ' + esc(c.classe) + '">' + corps + '</button>' : '<span class="ep-ev-b">' + corps + '</span>') + snt +
                '<button type="button" class="ep-ev-coin" data-rayer="' + esc(iso + '|' + c.debut) + '" title="Rayer ce cours (sortie, intervention…)" aria-label="Rayer le cours de ' + esc(c.debut) + ' (' + esc(c.classe) + ')">Rayer</button></div>';
        }
        if (e.type === 'soutien') {
            var parClasse = {}, n = e.qui.length;
            e.qui.forEach(function (i) { (parClasse[i.classe] = parClasse[i.classe] || []).push(nomDe(i.code)); });
            var cls = Object.keys(parClasse).sort(ordreClasses);
            return '<div class="ep-ev ep-ev-soutien' + fini + '"' + pos + '><span class="ep-ev-h">' + hTexte(p.t0) + ' – ' + hTexte(p.t1) + '</span>' +
                '<details><summary class="ep-ev-t">Soutien · <b>' + n + ' inscrit' + (n > 1 ? 's' : '') + '</b></summary>' +
                (n ? cls.map(function (c) { return '<p><b>' + esc(c) + '</b> ' + esc(parClasse[c].sort(function (a, b) { return a.localeCompare(b, 'fr'); }).join(', ')) + '</p>'; }).join('') : '<p>Personne pour l\'instant.</p>') +
                '<p><button type="button" class="ep-ag-lien" data-c="' + esc(cls[0] || classe) + '" data-o="soutien">Modifier les inscrits →</button></p></details></div>';
        }
        // ajout perso avec une heure : RDV ou chose à faire
        var so = sorte(e.x), tx = texteDe(e.x), hh = '<span class="ep-ev-h">' + esc(e.x.heure.replace(':', 'h').replace(/h00$/, 'h')) + '</span>';
        var quoi2 = so === 'rdv' ? '<span class="ep-ev-t">' + esc(tx) + '</span>'
            : '<label class="ep-ev-t ep-ag-faire' + (so === 'fait' ? ' ep-ag-fait' : '') + '"><input type="checkbox" data-faire="' + esc(e.x.id) + '"' + (so === 'fait' ? ' checked' : '') + '> ' + esc(tx) + '</label>';
        return '<div class="ep-ev ep-ev-' + (so === 'rdv' ? 'rdv' : 'faire') + fini + '"' + pos + ' title="' + esc(tx) + '">' + hh + quoi2 +
            '<button type="button" class="ep-ev-x" data-suppr="' + esc(e.x.id) + '" title="Supprimer" aria-label="Supprimer « ' + esc(tx) + ' »">×</button></div>';
    }
    function puceJournee(e) {
        var so = sorte(e.x), tx = texteDe(e.x);
        var quoi = so === 'rdv' ? '<span class="ep-jn-t">' + esc(tx) + '</span>'
            : '<label class="ep-jn-t ep-ag-faire' + (so === 'fait' ? ' ep-ag-fait' : '') + '"><input type="checkbox" data-faire="' + esc(e.x.id) + '"' + (so === 'fait' ? ' checked' : '') + '> ' + esc(tx) + '</label>';
        return '<div class="ep-jn ep-jn-' + (so === 'rdv' ? 'rdv' : 'faire') + '" title="' + esc(tx) + '">' + quoi +
            '<button type="button" class="ep-ev-x" data-suppr="' + esc(e.x.id) + '" title="Supprimer" aria-label="Supprimer « ' + esc(tx) + ' »">×</button></div>';
    }
    // fin de série : une étiquette par série, avec les classes concernées (clic sur une classe → ses strikes)
    function puceFin(f) {
        return '<div class="ep-fin" title="Date limite des élèves (strikes) : 23h59"><span>Fin de la ' + esc(f.nom) + '</span>' +
            f.classes.map(function (c) { return '<button type="button" data-c="' + esc(c) + '" data-o="strikes" aria-label="Strikes de la ' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>';
    }
    function grilleSemaine(jours) {
        // plage horaire : 8h – 18h, élargie si quelque chose déborde
        var h0 = 8, h1 = 18, cl = classes(), mtn = new Date(), hNow = mtn.getHours() + mtn.getMinutes() / 60;
        jours.forEach(function (j) { j.ev.places.forEach(function (p) { h0 = Math.min(h0, Math.floor(p.t0)); h1 = Math.max(h1, Math.ceil(p.t1)); }); });
        var nh = h1 - h0, heures = '';
        for (var h = h0; h <= h1; h++) heures += '<span style="--top:' + (h - h0) + '">' + h + 'h</span>';
        var tete = '<div class="ep-gr-coin"></div>', corps = '<div class="ep-gr-heures">' + heures + '</div>';
        var aFins = jours.some(function (j) { return j.ev.fins.length; }), soir = aFins ? '<div class="ep-gr-soir-h">23h59</div>' : '';
        jours.forEach(function (j) {
            var jourLong = j.d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
            tete += '<div class="ep-gr-jour' + (j.auj ? ' ep-gr-auj' : '') + (j.vise ? ' ep-gr-vise' : '') + '"><span>' + j.nom + (j.long ? '' : ' <b>' + j.d.getDate() + '</b>') + '</span>' + (j.vu || '') +
                '<button type="button" class="ep-ag-plus" data-ajout="' + j.iso + '" title="Ajouter un RDV ou une chose à faire" aria-label="Ajouter un RDV ou une chose à faire le ' + esc(jourLong) + '">+</button>' +
                (j.ev.journee.length ? '<div class="ep-gr-sansh">' + j.ev.journee.map(puceJournee).join('') + '</div>' : '') + '</div>';
            if (aFins) soir += '<div class="ep-gr-soir' + (j.auj ? ' ep-gr-auj' : '') + '">' + j.ev.fins.map(puceFin).join('') + '</div>';
            var vide = j.ev.places.length ? '' : (j.d.getDay() % 6 === 0 ? '<span class="ep-gr-vac">Week-end</span>' : enVacances(j.d) ? '<span class="ep-gr-vac">Vacances</span>' : '');
            var now = j.auj && hNow > h0 && hNow < h1 ? '<div class="ep-gr-now" style="--top:' + (hNow - h0) + '" aria-hidden="true"></div>' : '';
            corps += '<div class="ep-gr-col' + (j.auj ? ' ep-gr-auj' : '') + '" data-creneau="' + j.iso + '" data-h0="' + h0 + '" data-nh="' + nh + '">' +
                vide + j.ev.places.map(function (p) { return blocEv(p, j.iso, j.auj, cl, hNow, h0); }).join('') + now + '</div>';
        });
        return '<div class="ep-gr-defil"><div class="ep-grille" style="--nh:' + nh + ';--nj:' + jours.length + '">' + tete + corps + soir + '</div></div>';
    }
    function peindreAgendas() { if (vue === 'tous') peindreJours(); if (vue === 'agenda') peindreSemaine(); }
    function peindreTous(tous) {
        peindreJours();
        var lignes = [], faits = [];
        tous.forEach(function (g) {
            g.items.forEach(function (a) { lignes.push({ c: g.c, a: a }); });
            g.faits.forEach(function (a) { faits.push({ c: g.c, a: a, fait: true }); });
        });
        var toutes = lignes.concat(faits);
        function ligne(l) {
            var g = groupeAct(l.a.act), i = toutes.indexOf(l);
            return '<div class="ep-ligne-r' + (l.fait ? ' ep-ligne-faite' : '') + '" style="--rc:' + couleur(g) + '"><button type="button" class="ep-ligne" data-i="' + i + '"><span class="ep-cl">' + esc(l.c) + '</span><span class="ep-point ep-' + l.a.ton + '"></span>' +
                '<span class="ep-ligne-t"><b>' + esc(l.a.titre) + '</b>' + (l.a.detail ? ' <span class="ep-detail">· ' + esc(l.a.detail) + '</span>' : '') + '</span>' +
                '<span class="ep-ouvrir">' + esc(tuile(g).nom) + ' →</span></button>' +
                '<label class="ep-ligne-ok"><input type="checkbox" data-fait="' + i + '"' + (l.fait ? ' checked' : '') + ' aria-label="Fait : ' + esc(l.c + ', ' + l.a.titre) + '"> Fait</label></div>';
        }
        var z = $('ep-tous-liste');
        z.innerHTML = (lignes.length ? lignes.map(ligne).join('') : '<p class="ep-rien">Rien à traiter dans aucune classe ✓</p>') +
            (faits.length ? '<details class="ep-faits"' + (faitsOuverts ? ' open' : '') + '><summary>Cochés « Fait » (' + faits.length + ')</summary>' + faits.map(ligne).join('') + '</details>' : '');
        var det = z.querySelector('.ep-faits');
        if (det) det.ontoggle = function () { faitsOuverts = det.open; };
        z.onclick = function (ev) { var b = ev.target.closest('[data-i]'); if (b) { var l = toutes[+b.dataset.i]; agir(l.c, l.a.act); } };
        z.onchange = function (ev) {
            var t = ev.target;
            if (!t.dataset.fait) return;
            var l = toutes[+t.dataset.fait];
            t.disabled = true;   // la ligne change de place une fois l'enregistrement confirmé
            marquerFait(l.c, l.a, t.checked);
        };
    }

    // pour chaque classe : ce qui reste à traiter (items) et ce qui est coché « Fait » (faits)
    function aTraiterPartout() {
        return classes().map(function (c) {
            var g = { c: c, items: [], faits: [] };
            aTraiter(c).forEach(function (a) { (estFait(c, a) ? g.faits : g.items).push(a); });
            return g;
        });
    }
    function peindre() {
        if (!donnees() || !$('ep-classes')) return;
        var tous = aTraiterPartout();
        peindreBarre(tous);
        peindreTuiles(tous);
        var o = document.querySelector('.onglets');
        if (o && groupe) o.style.setProperty('--rc', couleur(groupe));
        if (vue === 'accueil') peindreAccueil((tous.filter(function (g) { return g.c === classe; })[0] || { items: [] }).items);
        if (vue === 'tous') peindreTous(tous);
        if (vue === 'agenda') peindreSemaine();
    }

    /* ---------- Actions ---------- */
    function ouvrir(nom) { if (window.ouvrirOngletProf) ouvrirOngletProf(nom); }
    function agir(c, act) {
        choisirClasse(c, true);
        if (act.onglet) { ouvrir(act.onglet); return; }
        filtre = act.filtre || 'tous';
        if (act.sel) sel = act.sel;
        ouvrir('accueil');
    }
    function choisirClasse(c, silencieux) {
        if (c !== classe) sel = null;
        classe = c;
        try { localStorage.setItem(CLE_CLASSE, c); } catch (e) {}
        synchroClasse();
        if (!silencieux) { if (vue === 'tous' || vue === 'agenda') ouvrir('accueil'); else peindre(); }
    }
    // la classe choisie en haut est reportée dans les menus « Classe » des outils (et l'inverse : voir demarrer)
    var MENUS_CLASSE = ['classe', 'tp-classe', 'soutien-classe', 'rm-classe', 'se-classe', 'el-classe', 'sk-classe', 'te-classe', 'lg-classe', 'nt-classe', 'pa-classe'];
    function synchroClasse() {
        MENUS_CLASSE.forEach(function (id) {
            var s = $(id);
            if (!s || s.value === classe || !Array.prototype.some.call(s.options, function (o) { return o.value === classe; })) return;
            s.value = classe;
            s.dispatchEvent(new Event('change'));
        });
        var b = document.querySelector('#pt-filtre [data-f="' + classe + '"]');
        if (b && b.getAttribute('aria-pressed') !== 'true' && !b.classList.contains('actif')) b.click();
        var g = document.querySelector('#gr-classes [data-c="' + classe + '"]');
        if (g && g.getAttribute('aria-pressed') !== 'true') g.click();
    }
    // les menus des outils se remplissent après chargement : on reporte la classe plusieurs fois
    function synchroDifferee() { [0, 400, 1200, 2500].forEach(function (t) { setTimeout(synchroClasse, t); }); }

    function notifiable(c) { return /^2/.test(c); }
    // onglet Notifications avec ces élèves cochés (toute la classe : aucun coché, menu « Classes » sur la classe)
    function notifier(codes) {
        if (!notifiable(classe)) { alert('Les notifications ne sont prévues que pour les Secondes.'); return; }
        ouvrir('notifs');
        var essais = 0;
        (function attendre() {
            var s = $('nt-classe'), z = $('nt-eleves');
            if (!s || !s.options.length) { if (++essais < 40) setTimeout(attendre, 150); return; }
            var v = Array.prototype.some.call(s.options, function (o) { return o.value === classe; }) ? classe : '2%';
            if (s.value !== v) { s.value = v; s.dispatchEvent(new Event('change')); }
            var cases = z.querySelectorAll('input[type=checkbox]');
            if (!cases.length && ++essais < 40) { setTimeout(attendre, 150); return; }
            Array.prototype.forEach.call(cases, function (i) { i.checked = codes.length < elevesDe(classe).length && codes.indexOf(i.value) >= 0; });
            z.dispatchEvent(new Event('change'));
            var det = z.closest('details'); if (det && codes.length < elevesDe(classe).length) det.open = true;
            if ($('nt-titre')) $('nt-titre').focus();
        })();
    }

    /* ---------- Vue (appelée par l'ouverture d'un onglet dans prof.html) ---------- */
    function changerVue(v) {
        vue = v === 'tous' || v === 'agenda' || v === 'accueil' ? v : groupeDe(v) ? 'outil' : 'accueil';
        groupe = groupeDe(v) || 'classes';
        $('panneau-accueil').hidden = vue !== 'accueil';
        $('panneau-tous').hidden = vue !== 'tous';
        $('panneau-agenda').hidden = vue !== 'agenda';
        if (vue === 'outil') synchroDifferee();
        peindre();
    }

    /* ---------- « Aller à » : un outil (« strikes 2F »), une classe, un·e élève (nom ou code) ----------
       Les mots sont cherchés sans accents ; un nom de classe dans la recherche choisit aussi la classe. */
    var resultats = [], actif = 0;
    function sansAccent(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    function nomOnglet(o) { if (o === 'accueil') return 'Cartes élèves'; var b = $('onglet-' + o); return b ? b.textContent.trim() : o; }
    /* Une date dans la recherche (« agenda du 12 janvier », « 12/01 », « demain », « jeudi », « lundi prochain »,
       « semaine prochaine ») propose la vue Semaine sur cette semaine. Sans année : la date la plus proche d'aujourd'hui.
       Rend { d, mots restants } ou null. */
    var MOIS = ['janv', 'fev', 'mars', 'avr', 'mai', 'juin', 'juil', 'aout', 'sept', 'oct', 'nov', 'dec'];
    var JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
    var MOTS_AGENDA = ['agenda', 'edt', 'emploi', 'temps', 'planning', 'cours', 'du', 'de', 'le', 'la', 'au', 'pour', 'd\'', 'jour', 'journee'];
    function dateDans(mots) {
        var auj = new Date(), a0 = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate()), d = null, pris = [];
        function proche(j, m, an) {
            if (an) return new Date(an < 100 ? 2000 + an : an, m, j);
            var x = new Date(a0.getFullYear(), m, j), ecart = (x - a0) / 864e5;
            if (ecart > 183) x.setFullYear(x.getFullYear() - 1); else if (ecart < -183) x.setFullYear(x.getFullYear() + 1);
            return x;
        }
        function decale(n) { return new Date(a0.getFullYear(), a0.getMonth(), a0.getDate() + n); }
        for (var k = 0; k < mots.length && !d; k++) {
            var m = mots[k], s = mots[k + 1] || '', r;
            if ((r = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/.exec(m))) { d = proche(+r[1], +r[2] - 1, r[3] && +r[3]); pris = [k]; }
            else if ((r = /^(\d{1,2})(?:er)?$/.exec(m)) && s) {
                var im = MOIS.findIndex(function (x) { return s.indexOf(x) === 0 || (x.length > 3 && x.indexOf(s) === 0 && s.length >= 3); });
                if (im >= 0) { var an = /^\d{4}$/.test(mots[k + 2] || '') ? +mots[k + 2] : 0; d = proche(+r[1], im, an); pris = an ? [k, k + 1, k + 2] : [k, k + 1]; }
            }
            else if (m === 'demain') { d = decale(1); pris = [k]; }
            else if (m === 'apres-demain') { d = decale(2); pris = [k]; }
            else if (m === 'hier') { d = decale(-1); pris = [k]; }
            else if (m === 'semaine' && /^(prochaine|suivante|derniere|passee|precedente)$/.test(s)) { d = decale(/^(prochaine|suivante)$/.test(s) ? 7 : -7); pris = [k, k + 1]; }
            else if (JOURS.indexOf(m) >= 0) {
                // « jeudi » : le prochain jeudi (aujourd'hui compris) ; « jeudi prochain » : celui d'après aujourd'hui ; « jeudi dernier »
                var ij = JOURS.indexOf(m), ia = (a0.getDay() + 6) % 7, n = (ij - ia + 7) % 7;
                if (/^(prochain|suivant)$/.test(s)) { d = decale(n || 7); pris = [k, k + 1]; }
                else if (/^(dernier|passe)$/.test(s)) { d = decale(n - 7 || -7); pris = [k, k + 1]; }
                else if (!/^\d/.test(s)) { d = decale(n); pris = [k]; }
            }
        }
        if (!d || isNaN(d)) return null;
        return { d: d, reste: mots.filter(function (x, i) { return pris.indexOf(i) < 0 && MOTS_AGENDA.indexOf(x) < 0; }) };
    }
    function chercher(q) {
        var mots = sansAccent(q).replace(/\bd['’]/g, '').split(/\s+/).filter(Boolean), cl = classes(), res = [];
        if (!mots.length) return res;
        var dt = dateDans(mots);
        if (dt) {
            var dd = dt.d, we = dd.getDay() % 6 === 0;
            res.push({ t: 'Agenda · ' + dd.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: dd.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined }) +
                (we ? ' (week-end : semaine suivante)' : enVacances(dd) ? ' (vacances)' : ''), r: 'jour', o: 'agenda', date: dd });
            mots = dt.reste;
            if (!mots.length) return res;
        }
        var c = cl.filter(function (x) { return mots.indexOf(sansAccent(x)) >= 0; })[0] || null;
        var reste = mots.filter(function (m) { return !c || m !== sansAccent(c); });
        var tout = function (texte) { var t = sansAccent(texte); return reste.every(function (m) { return t.indexOf(m) >= 0; }); };
        if (c && !reste.length) res.push({ t: 'Classe ' + c, r: 'classes', c: c, o: 'accueil' });
        if (reste.length) TUILES.forEach(function (t) {
            t.onglets.forEach(function (o) {
                var n = nomOnglet(o);
                if (tout(n + ' ' + t.nom + (o === 'agenda' ? ' agenda edt emploi du temps planning' : ''))) res.push({ t: n + (c ? ' · ' + c : ''), r: t.id, c: c, o: o });
            });
        });
        if (reste.length) {
            var n = noms();
            donnees().eleves.filter(function (e) { return (!c || e.classe === c) && tout((n[e.code] || '') + ' ' + e.code); })
                .slice(0, 6).forEach(function (e) { res.push({ t: (n[e.code] ? n[e.code] + ' · ' : '') + e.code + ' (' + e.classe + ')', r: 'classes', c: e.classe, eleve: e.code }); });
        }
        return res.slice(0, 9);
    }
    function peindreResultats() {
        var z = $('ep-res'), i = $('ep-cherche'), q = i.value.trim();
        z.hidden = !q;
        i.setAttribute('aria-expanded', String(!!q));
        z.innerHTML = resultats.length ? resultats.map(function (r, k) {
            return '<li><button type="button" role="option" data-k="' + k + '" aria-selected="' + (k === actif) + '" style="--rc:' + couleur(r.r) + '" tabindex="-1">' +
                '<span class="ep-res-point"></span><span class="ep-res-t">' + esc(r.t) + '</span><span class="ep-res-r">' + esc(tuile(r.r).nom) + '</span></button></li>';
        }).join('') : '<li class="ep-res-vide">Rien trouvé : essayer « notes », « groupes 2B », « 12 janvier », un nom ou un code.</li>';
    }
    function allerA(r) {
        var i = $('ep-cherche');
        i.value = ''; resultats = []; peindreResultats(); i.blur();
        if (r.date) { allerAuJour(r.date); return; }
        if (r.eleve) { choisirClasse(r.c, true); filtre = 'tous'; sel = r.eleve; ouvrir('accueil'); return; }
        if (r.c) choisirClasse(r.c, true);
        ouvrir(r.o);
    }
    // vue Semaine sur la semaine de d (le week-end : la semaine suivante), jour d entouré
    function allerAuJour(d) {
        var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (d.getDay() === 6 ? 2 : d.getDay() === 0 ? 1 : 0));
        var auj = new Date(), l0 = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - ((auj.getDay() + 6) % 7));
        var l = new Date(x.getFullYear(), x.getMonth(), x.getDate() - ((x.getDay() + 6) % 7));
        semaineDecal = Math.round((l - l0) / (7 * 864e5));
        jourVise = isoJ(d.getDay() % 6 === 0 ? x : d);
        ouvrir('agenda');
        peindreAgendas();
    }
    function brancherRecherche() {
        var i = $('ep-cherche'), z = $('ep-res');
        if (!/Mac|iPhone|iPad/.test(navigator.platform || '')) $('ep-touche').textContent = 'Ctrl K';
        i.oninput = function () { resultats = chercher(i.value); actif = 0; peindreResultats(); };
        i.onkeydown = function (e) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                if (resultats.length) { actif = (actif + (e.key === 'ArrowDown' ? 1 : -1) + resultats.length) % resultats.length; peindreResultats(); }
            } else if (e.key === 'Enter') { e.preventDefault(); if (resultats[actif]) allerA(resultats[actif]); }
            else if (e.key === 'Escape') { i.value = ''; resultats = []; peindreResultats(); }
        };
        i.onblur = function () { setTimeout(function () { if (document.activeElement !== i) { z.hidden = true; i.setAttribute('aria-expanded', 'false'); } }, 150); };
        i.onfocus = function () { if (i.value.trim()) peindreResultats(); };
        // mousedown : avant que le champ perde le focus
        z.onmousedown = function (e) { var b = e.target.closest('[data-k]'); if (b) { e.preventDefault(); allerA(resultats[+b.dataset.k]); } };
        document.addEventListener('keydown', function (e) {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !$('vue').hidden) { e.preventDefault(); i.focus(); i.select(); }
        });
    }

    function enregistrerPerso(code, texte) {
        var etat = $('ep-perso-etat');
        if (etat) etat.textContent = 'Enregistrement…';
        Interactif.rpc('prof_note_perso_enregistrer', { p_mdp: mdp(), p_code: code, p_texte: texte }).then(function () {
            if (texte.trim()) notesPerso[code] = { code: code, texte: texte, modifie_le: new Date().toISOString() };
            else delete notesPerso[code];
            if (etat && $('ep-perso-etat') === etat) etat.textContent = 'Enregistré ✓';
        }, function (x) { if (etat) etat.textContent = 'Non enregistré : ' + x.message; });
    }

    /* ---------- Chargement ---------- */
    function charger() {
        var m = mdp();
        if (!m) return;
        Interactif.rpc('prof_strikes', { p_mdp: m }).then(function (l) { strikes = l || []; peindre(); }, function () { strikes = null; });
        Interactif.rpc('prof_echanges', { p_mdp: m }).then(function (l) { echanges = l || []; peindre(); }, function () { echanges = null; });
        Interactif.rpc('prof_etoiles', { p_mdp: m }).then(function (l) { etoilesNotes = l || []; peindre(); }, function () { etoilesNotes = null; });
        Interactif.rpc('prof_notes_eleves', { p_mdp: m }).then(function (l) { notesEleves = l || []; peindre(); }, function () { notesEleves = null; });
        chargerAgenda();
        if (window.BlocNotes) BlocNotes.precharger();
        Interactif.rpc('prof_notes_perso', { p_mdp: m }).then(function (l) {
            notesPerso = {}; (l || []).forEach(function (x) { notesPerso[x.code] = x; }); erreurNotesPerso = ''; peindre();
        }, function (x) {
            notesPerso = null;
            erreurNotesPerso = /prof_notes_perso/.test(x.message) ? 'Pour écrire des notes : lancer « 2026-12-06 maj-accueil-prof.sql » dans Supabase.' : 'Notes indisponibles (' + x.message + ').';
            peindre();
        });
    }
    function demarrer() {
        if (!lance) {
            lance = true;
            $('ep-classes').onclick = function (ev) { var b = ev.target.closest('[data-c]'); if (b) { choisirClasse(b.dataset.c); if (vue === 'outil') synchroDifferee(); } };
            $('ep-tuiles').onclick = function (ev) { var b = ev.target.closest('[data-t]'); if (b) ouvrir(tuile(b.dataset.t).onglets[0]); };
            // un menu « Classe » changé dans un outil : la classe du haut suit
            $('vue').addEventListener('change', function (ev) {
                var t = ev.target;
                if (MENUS_CLASSE.indexOf(t.id) < 0 || t.value === classe || classes().indexOf(t.value) < 0) return;
                classe = t.value; sel = null;
                try { localStorage.setItem(CLE_CLASSE, classe); } catch (e) {}
                peindreBarre([]);
            });
            $('ep-filtres').onclick = function (ev) { var b = ev.target.closest('[data-f]'); if (b) { filtre = b.dataset.f; peindre(); } };
            $('ep-cartes').onclick = function (ev) {
                var b = ev.target.closest('[data-code]');
                if (!b) return;
                sel = sel === b.dataset.code ? null : b.dataset.code;
                peindre();
                if (sel && window.matchMedia('(max-width: 900px)').matches) $('ep-fiche').scrollIntoView();
            };
            $('ep-actualiser').onclick = function () { $('actualiser').click(); };
            $('ep-deconnexion').onclick = function () { $('deconnexion').click(); };
            brancherRecherche();
        }
        charger();
        peindre();
        synchroDifferee();
    }

    return { demarrer: demarrer, peindre: peindre, changerVue: changerVue, groupeDe: groupeDe, coursDe: coursDe, titreOnglets: function () { return TUILES; } };
})();
