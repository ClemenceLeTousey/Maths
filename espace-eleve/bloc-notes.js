/* ==========================================================================
   Espace professeure · tuile « Bloc-notes » (08/12/2026), dans l'esprit de l'app Notes du Mac :
   liste des notes à gauche (épinglées, puis Aujourd'hui / Hier / 7 jours… ; recherche),
   note à droite (1re ligne = titre ; Aa : Titre, En-tête, Sous-titre, Corps, Monospace ;
   gras, italique, souligné, barré ; listes à puces, numérotées, à cocher ; épingle ; plein écran).
   Enregistrement automatique (table bloc_notes_prof, script « 2026-12-08 bloc-notes-prof.sql ») ;
   tant que le script n'est pas lancé, les notes restent sur cet ordinateur puis partent dans la base.
   Case ronde devant chaque note (ou bouton ✓ de la barre) : note « Terminée », rangée en bas (section repliable) ;
   le nombre de notes actives (pas terminées) s'affiche sous la liste et en pastille sur la tuile.
   Raccourcis : ⌥⌘N nouvelle note · ⇧⌘L liste à cocher · ⌘B ⌘I ⌘U · Échap quitte le plein écran.
   ========================================================================== */
var BlocNotes = (function () {
    var $ = function (id) { return document.getElementById(id); };
    var CLE_LOCAL = 'prof-bloc-notes-local', CLE_SEL = 'prof-bloc-notes-sel', CLE_FAITES = 'prof-bloc-notes-faites';
    var voirFaites = false, dernierCompte = null;
    try { voirFaites = localStorage.getItem(CLE_FAITES) === '1'; } catch (e) {}
    var notes = null, local = false, erreur = '', selK = null, recherche = '', lance = false, minuteur = null, essai = null, compteur = 0;
    var VIDE = '<div><br></div>';

    function mdp() { try { return sessionStorage.getItem('interactif-prof'); } catch (e) { return null; } }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
    function sansAccent(t) { return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
    function nouvelleCle() { return 'n' + Date.now() + '-' + (++compteur); }
    function courante() { return (notes || []).filter(function (n) { return n.k === selK; })[0] || null; }

    /* ---------- Texte d'une note (titre, aperçu, recherche) ---------- */
    var decodeur = document.createElement('textarea');
    function lignes(html) {
        decodeur.innerHTML = String(html || '').replace(/<(br|\/div|\/p|\/h[1-6]|\/li|\/pre)\b[^>]*>/gi, '\n').replace(/<[^>]*>/g, '');
        return decodeur.value.split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    }
    function titreDe(n) { return lignes(n.contenu)[0] || 'Nouvelle note'; }
    function apercuDe(n) { return lignes(n.contenu)[1] || 'Pas d’autre texte'; }
    function estVide(n) { return !lignes(n.contenu).length; }
    // HTML relu depuis la base : on retire ce qui pourrait s'exécuter
    function propre(html) {
        var t = document.createElement('template');
        t.innerHTML = html || '';
        Array.prototype.forEach.call(t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input,button,textarea,select'), function (x) { x.remove(); });
        Array.prototype.forEach.call(t.content.querySelectorAll('*'), function (el) {
            Array.prototype.slice.call(el.attributes).forEach(function (a) {
                if (/^on/i.test(a.name) || (/^(href|src|xlink:href)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) el.removeAttribute(a.name);
            });
        });
        return t.innerHTML;
    }

    /* ---------- Dates ---------- */
    function minuit(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
    function joursDepuis(iso) { return Math.round((minuit(new Date()) - minuit(new Date(iso))) / 864e5); }
    function heure(d) { return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
    function dateListe(iso) {
        var d = new Date(iso), j = joursDepuis(iso);
        if (j <= 0) return heure(d);
        if (j === 1) return 'Hier';
        if (j < 7) return d.toLocaleDateString('fr-FR', { weekday: 'long' });
        return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }
    function dateEntete(iso) {
        var d = new Date(iso);
        return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) + ' à ' + heure(d);
    }
    function rubrique(n) {
        if (n.fait) return 'Terminées';
        if (n.epingle) return 'Épinglées';
        var j = joursDepuis(n.modifie_le), d = new Date(n.modifie_le);
        if (j <= 0) return 'Aujourd’hui';
        if (j === 1) return 'Hier';
        if (j < 7) return '7 jours précédents';
        if (j < 30) return '30 jours précédents';
        if (d.getFullYear() === new Date().getFullYear()) { var m = d.toLocaleDateString('fr-FR', { month: 'long' }); return m.charAt(0).toUpperCase() + m.slice(1); }
        return String(d.getFullYear());
    }
    function trier() {
        notes.sort(function (a, b) { return (a.fait - b.fait) || (b.epingle - a.epingle) || (new Date(b.modifie_le) - new Date(a.modifie_le)); });
    }

    /* ---------- Rangement : base (prof_bloc_notes) ou cet ordinateur ---------- */
    function lireLocal() { try { return JSON.parse(localStorage.getItem(CLE_LOCAL) || '[]'); } catch (e) { return []; } }
    function ecrireLocal(l) {
        try { localStorage.setItem(CLE_LOCAL, JSON.stringify(l.filter(function (n) { return !estVide(n); }).map(function (n) {
            return { contenu: n.contenu, epingle: n.epingle, fait: !!n.fait, cree_le: n.cree_le, modifie_le: n.modifie_le };
        }))); } catch (e) { etat('Non enregistré : mémoire du navigateur pleine.'); }
    }
    function versNote(x) {
        return { k: x.id ? 'b' + x.id : nouvelleCle(), id: x.id || null, contenu: x.contenu || '', epingle: !!x.epingle, fait: !!x.fait,
            cree_le: x.cree_le || new Date().toISOString(), modifie_le: x.modifie_le || x.cree_le || new Date().toISOString() };
    }
    function enAttente() { return (notes || []).some(function (n) { return n.sale || n.enCours; }); }

    function charger() {
        var m = mdp();
        if (!m) return;
        Interactif.rpc('prof_bloc_notes', { p_mdp: m }).then(function (l) {
            var avant = courante();
            local = false; erreur = '';
            notes = (l || []).map(versNote);
            // notes écrites sur cet ordinateur avant le script SQL : envoyées une fois, puis oubliées
            var loc = lireLocal();
            if (loc.length) {
                Promise.all(loc.map(function (x) {
                    return Interactif.rpc('prof_bloc_note_enregistrer', { p_mdp: m, p_id: null, p_contenu: x.contenu, p_epingle: !!x.epingle, p_fait: !!x.fait });
                })).then(function () { try { localStorage.removeItem(CLE_LOCAL); } catch (e) {} charger(); },
                    function (x) { erreur = 'Notes de cet ordinateur pas encore envoyées : ' + x.message; peindre(); });
            }
            trier();
            if (avant && !avant.id && !estVide(avant)) notes.unshift(avant);
            choisirApresChargement(avant);
        }, function (x) {
            local = /prof_bloc_note/.test(x.message);
            erreur = local ? 'Notes enregistrées sur cet ordinateur seulement : lancer « 2026-12-08 bloc-notes-prof.sql » dans Supabase pour les retrouver partout.'
                : 'Bloc-notes indisponible (' + x.message + ').';
            notes = local ? lireLocal().map(versNote) : [];
            trier();
            choisirApresChargement(null);
        });
    }
    function choisirApresChargement(avant) {
        var memo = null;
        try { memo = localStorage.getItem(CLE_SEL); } catch (e) {}
        var n = (avant && notes.filter(function (x) { return x.k === avant.k || (avant.id && x.id === avant.id); })[0]) ||
            notes.filter(function (x) { return x.k === memo; })[0] || notes[0] || null;
        selK = n ? n.k : null;
        peindre(true);
    }

    function enregistrer(n) {
        if (!n || n.enCours) return;
        if (local) { n.sale = false; ecrireLocal(notes); etat('Enregistré sur cet ordinateur'); return; }
        if (!n.id && estVide(n)) { n.sale = false; return; }   // une note vide n'est pas créée
        n.sale = false;
        etat('Enregistrement…');
        n.enCours = true;
        Interactif.rpc('prof_bloc_note_enregistrer', { p_mdp: mdp(), p_id: n.id, p_contenu: n.contenu, p_epingle: n.epingle, p_fait: !!n.fait }).then(function (r) {
            n.enCours = false;
            if (r && r.id) n.id = r.id;
            if (n.supprimee) { supprimerEnBase(n); return; }
            if (n.sale) { enregistrer(n); return; }   // tapé pendant l'envoi
            if (!enAttente()) etat('Enregistré');
        }, function (x) {
            n.enCours = false; n.sale = true;
            etat(/prof_bloc_note_enregistrer/.test(x.message) ? 'Non enregistré : relancer « 2026-12-08 bloc-notes-prof.sql » dans Supabase (case « Terminée »).'
                : 'Non enregistré (' + x.message + ') : nouvel essai dans 10 s…', true);
            clearTimeout(essai); essai = setTimeout(enregistrerTout, 10000);
        });
    }
    function enregistrerTout() { clearTimeout(minuteur); (notes || []).filter(function (n) { return n.sale; }).forEach(enregistrer); }
    function supprimerEnBase(n) {
        if (local || !n.id) { if (local) ecrireLocal(notes); return; }
        Interactif.rpc('prof_bloc_note_supprimer', { p_mdp: mdp(), p_id: n.id }).then(function () { etat('Note supprimée'); },
            function (x) { etat('Non supprimée : ' + x.message, true); });
    }
    function retirer(n) {
        notes = notes.filter(function (x) { return x !== n; });
        n.supprimee = true;
        if (!n.enCours) supprimerEnBase(n);
    }

    /* ---------- Affichage ---------- */
    function etat(t, ko) { var e = $('bn-etat'); if (e) { e.textContent = t || ''; e.classList.toggle('bn-ko', !!ko); } }
    function filtrees() {
        var mots = sansAccent(recherche).split(/\s+/).filter(Boolean);
        if (!mots.length) return notes;
        return notes.filter(function (n) { var t = sansAccent(lignes(n.contenu).join(' ')); return mots.every(function (m) { return t.indexOf(m) >= 0; }); });
    }
    function actives() { return (notes || []).filter(function (n) { return !n.fait && !estVide(n); }).length; }
    // pastille de la tuile (accueil-prof.js) : repeinte seulement quand le nombre change
    function signalerCompte() {
        var c = actives();
        if (c === dernierCompte) return;
        dernierCompte = c;
        if (window.AccueilProf) AccueilProf.peindre();
    }
    var CASE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M8 12.2l2.8 2.8L16.2 9.5"/></svg>';
    function peindreListe() {
        var z = $('bn-liste');
        if (!notes) { z.innerHTML = '<p class="bn-rien">Chargement…</p>'; return; }
        var l = filtrees(), html = '', rub = null, cherche = !!recherche.trim();
        var nbFaites = l.filter(function (n) { return n.fait; }).length;
        l.forEach(function (n) {
            var r = rubrique(n);
            if (r !== rub) {
                if (rub !== null) html += '</div>';
                rub = r;
                html += '<div class="bn-groupe' + (r === 'Terminées' && !voirFaites && !cherche ? ' bn-replie' : '') + '" role="group" aria-label="' + esc(r) + '">' +
                    (r === 'Terminées'
                        ? '<h3 class="bn-rub"><button type="button" class="bn-rub-b" data-faites aria-expanded="' + (voirFaites || cherche) + '">Terminées (' + nbFaites + ') <span aria-hidden="true">›</span></button></h3>'
                        : '<h3 class="bn-rub">' + esc(r) + '</h3>');
            }
            html += '<div class="bn-ligne' + (n.k === selK ? ' bn-sel' : '') + (n.fait ? ' bn-faite' : '') + '">' +
                '<button type="button" class="bn-case" data-fait="' + esc(n.k) + '" aria-pressed="' + !!n.fait + '" title="' + (n.fait ? 'Remettre en cours' : 'Marquer comme terminée') + '" aria-label="' + (n.fait ? 'Remettre en cours' : 'Marquer comme terminée') + ' : ' + esc(titreDe(n)) + '">' + CASE + '</button>' +
                '<button type="button" class="bn-item" role="option" data-k="' + esc(n.k) + '" aria-selected="' + (n.k === selK) + '">' +
                '<span class="bn-item-t">' + (n.epingle && !n.fait ? '<span class="bn-pin" aria-label="épinglée">📌</span>' : '') + esc(titreDe(n)) + '</span>' +
                '<span class="bn-item-b"><span class="bn-item-d">' + esc(dateListe(n.modifie_le)) + '</span> ' + esc(apercuDe(n)) + '</span></button></div>';
        });
        if (rub !== null) html += '</div>';
        z.innerHTML = html || '<p class="bn-rien">' + (recherche ? 'Aucun résultat.' : 'Aucune note.') + '</p>';
        var a = actives(), f = notes.filter(function (n) { return n.fait; }).length;
        $('bn-compte').innerHTML = '<b>' + a + '</b> note' + (a > 1 ? 's' : '') + ' active' + (a > 1 ? 's' : '') + (f ? ' · ' + f + ' terminée' + (f > 1 ? 's' : '') : '');
        $('bn-erreur').textContent = erreur;
        $('bn-erreur').hidden = !erreur;
        signalerCompte();
    }
    // recharger = remplacer le contenu de l'éditeur (changement de note) ; sinon on ne touche pas au texte en cours de frappe
    function peindre(recharger) {
        if (!$('bn')) return;
        peindreListe();
        var n = courante(), ed = $('bn-editeur');
        $('bn-vide').hidden = !!n;
        ed.hidden = !n;
        $('bn-date').textContent = n ? dateEntete(n.modifie_le) : '';
        $('bn-epingler').setAttribute('aria-pressed', !!(n && n.epingle));
        $('bn-epingler').title = n && n.epingle ? 'Désépingler la note' : 'Épingler la note';
        $('bn-fait').setAttribute('aria-pressed', !!(n && n.fait));
        $('bn-fait').title = n && n.fait ? 'Remettre la note en cours' : 'Marquer la note comme terminée';
        $('bn-date').textContent = n ? (n.fait ? '✓ Terminée · ' : '') + dateEntete(n.modifie_le) : '';
        ['bn-fait', 'bn-epingler', 'bn-supprimer'].forEach(function (id) { $(id).disabled = !n; });
        if (recharger) ed.innerHTML = n ? (propre(n.contenu) || VIDE) : '';
    }

    /* ---------- Actions ---------- */
    function quitterNoteVide() {
        var n = courante();
        if (n && estVide(n)) retirer(n);
    }
    function choisir(k, focus) {
        enregistrerTout();
        if (k !== selK) quitterNoteVide();
        selK = k;
        try { localStorage.setItem(CLE_SEL, k); } catch (e) {}
        $('bn').classList.add('bn-ouverte');
        peindre(true);
        if (focus) placerCurseur(true);
    }
    function nouvelle() {
        if (!notes) return;
        recherche = ''; $('bn-cherche').value = '';
        var c = courante();
        if (c && estVide(c)) { $('bn').classList.add('bn-ouverte'); placerCurseur(true); return; }
        var maintenant = new Date().toISOString();
        var n = { k: nouvelleCle(), id: null, contenu: VIDE, epingle: false, fait: false, cree_le: maintenant, modifie_le: maintenant };
        notes.unshift(n); trier();
        choisir(n.k, true);
    }
    function placerCurseur(fin) {
        var ed = $('bn-editeur');
        ed.focus();
        if (!fin) return;
        var r = document.createRange(); r.selectNodeContents(ed); r.collapse(false);
        var s = getSelection(); s.removeAllRanges(); s.addRange(r);
    }
    function modifie() {
        var n = courante();
        if (!n) return;
        var ed = $('bn-editeur');
        if (!ed.innerHTML.trim() || ed.innerHTML === '<br>') ed.innerHTML = VIDE;   // éditeur vidé : on garde une ligne <div>
        n.contenu = ed.innerHTML;
        n.modifie_le = new Date().toISOString();
        n.sale = true;
        trier();
        etat('');
        peindre(false);
        clearTimeout(minuteur); minuteur = setTimeout(enregistrerTout, 700);
    }
    function epingler() {
        var n = courante(); if (!n) return;
        n.epingle = !n.epingle; n.sale = true;
        trier(); peindre(false); enregistrerTout();
    }
    function basculerFait(n) {
        if (!n || estVide(n)) return;
        n.fait = !n.fait; n.sale = true;
        n.modifie_le = new Date().toISOString();
        trier(); peindre(false); enregistrerTout();
        etat(n.fait ? '✓ « ' + titreDe(n) + ' » terminée' : '« ' + titreDe(n) + ' » remise en cours');
    }
    function supprimer() {
        var n = courante(); if (!n) return;
        if (!estVide(n) && !confirm('Supprimer la note « ' + titreDe(n) + ' » ?\nElle ne pourra pas être récupérée.')) return;
        var l = filtrees(), i = l.indexOf(n);
        retirer(n);
        var suivante = l[i + 1] || l[i - 1] || null;
        selK = suivante ? suivante.k : null;
        $('bn').classList.remove('bn-ouverte');
        peindre(true);
    }

    /* ---------- Mise en forme ---------- */
    function blocCourant() {
        var s = getSelection(), ed = $('bn-editeur');
        if (!s.rangeCount || !ed.contains(s.anchorNode)) return null;
        var x = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentNode;
        return x.closest('h1,h2,h3,pre,li,div:not(#bn-editeur),p');
    }
    function majOutils() {
        var b = blocCourant();
        if (!b) return;
        var t = b.tagName.toLowerCase();
        $('bn-style').value = t === 'h1' || t === 'h2' || t === 'h3' || t === 'pre' ? t : 'div';
        ['bold', 'italic', 'underline', 'strikeThrough'].forEach(function (c) {
            var bt = document.querySelector('#bn [data-cmd="' + c + '"]');
            if (bt) bt.setAttribute('aria-pressed', document.queryCommandState(c));
        });
        var ul = b.closest('ul,ol');
        [['bn-puces', ul && ul.tagName === 'UL' && !ul.classList.contains('bn-check')], ['bn-numeros', ul && ul.tagName === 'OL'],
            ['bn-cases', ul && ul.classList.contains('bn-check')]].forEach(function (x) { $(x[0]).setAttribute('aria-pressed', !!x[1]); });
    }
    function commande(c, v) {
        $('bn-editeur').focus();
        document.execCommand(c, false, v == null ? null : v);
        modifie(); majOutils();
    }
    function listeACocher() {
        var ed = $('bn-editeur'); ed.focus();
        var b = blocCourant(), ul = b && b.closest('ul,ol');
        if (ul && ul.classList.contains('bn-check')) { document.execCommand('insertUnorderedList'); }
        else if (ul && ul.tagName === 'UL') { ul.classList.add('bn-check'); }
        else {
            if (ul) document.execCommand('insertOrderedList');   // liste numérotée → retirée d'abord
            document.execCommand('insertUnorderedList');
            var n = blocCourant(), u = n && n.closest('ul');
            if (u) u.classList.add('bn-check');
        }
        modifie(); majOutils();
    }
    function pleinEcran(oui) {
        var z = $('bn');
        if (oui == null) oui = !z.classList.contains('bn-plein');
        z.classList.toggle('bn-plein', oui);
        $('bn-plein').setAttribute('aria-pressed', oui);
        $('bn-plein').title = oui ? 'Quitter le plein écran (Échap)' : 'Plein écran';
        document.documentElement.classList.toggle('bn-plein-ouvert', oui);
    }

    function brancher() {
        var ed = $('bn-editeur');
        try { document.execCommand('defaultParagraphSeparator', false, 'div'); } catch (e) {}
        $('bn-nouvelle').onclick = nouvelle;
        $('bn-vide-nouvelle').onclick = nouvelle;
        $('bn-epingler').onclick = epingler;
        $('bn-supprimer').onclick = supprimer;
        $('bn-plein').onclick = function () { pleinEcran(); };
        $('bn-retour').onclick = function () { quitterNoteVide(); $('bn').classList.remove('bn-ouverte'); peindre(false); };
        $('bn-fait').onclick = function () { basculerFait(courante()); };
        $('bn-liste').onclick = function (e) {
            var c = e.target.closest('[data-fait]');
            if (c) { basculerFait(notes.filter(function (n) { return n.k === c.dataset.fait; })[0]); return; }
            if (e.target.closest('[data-faites]')) {
                voirFaites = !voirFaites;
                try { localStorage.setItem(CLE_FAITES, voirFaites ? '1' : '0'); } catch (x) {}
                peindreListe(); return;
            }
            var b = e.target.closest('[data-k]'); if (b) choisir(b.dataset.k, false);
        };
        $('bn-cherche').oninput = function () { recherche = this.value; peindreListe(); };
        $('bn-style').onchange = function () { commande('formatBlock', '<' + this.value + '>'); };
        Array.prototype.forEach.call(document.querySelectorAll('#bn [data-cmd]'), function (b) {
            b.onmousedown = function (e) { e.preventDefault(); };   // la sélection reste dans la note
            b.onclick = function () { commande(b.dataset.cmd); };
        });
        $('bn-cases').onmousedown = function (e) { e.preventDefault(); };
        $('bn-cases').onclick = listeACocher;
        ed.addEventListener('input', modifie);
        // case à cocher : clic dans la marge gauche d'une ligne de liste à cocher
        ed.addEventListener('mousedown', function (e) {
            var li = e.target.closest && e.target.closest('ul.bn-check > li');
            if (!li || e.clientX - li.getBoundingClientRect().left > 4) return;
            e.preventDefault();
            if (li.getAttribute('data-fait') === '1') li.removeAttribute('data-fait'); else li.setAttribute('data-fait', '1');
            modifie();
        });
        ed.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && !e.shiftKey) setTimeout(function () {   // nouvelle ligne d'une liste à cocher : pas cochée
                var b = blocCourant(); if (b && b.tagName === 'LI' && !b.textContent.trim()) { b.removeAttribute('data-fait'); }
            }, 0);
            if (e.key === 'Tab') { e.preventDefault(); commande(e.shiftKey ? 'outdent' : 'indent'); }
        });
        // collé : texte seul (pas de couleurs ni de polices venues d'ailleurs)
        ed.addEventListener('paste', function (e) {
            var t = e.clipboardData && e.clipboardData.getData('text/plain');
            if (t == null) return;
            e.preventDefault();
            document.execCommand('insertText', false, t);
        });
        // lien : ⌘-clic l'ouvre
        ed.addEventListener('click', function (e) { var a = e.target.closest('a[href]'); if (a && (e.metaKey || e.ctrlKey)) window.open(a.href, '_blank', 'noopener'); });
        document.addEventListener('selectionchange', function () { if (document.activeElement === ed) majOutils(); });
        document.addEventListener('keydown', function (e) {
            var p = $('panneau-notes');
            if (!p || p.hidden) return;
            var cmd = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
            if (cmd && e.altKey && (k === 'n' || e.code === 'KeyN')) { e.preventDefault(); nouvelle(); }
            else if (cmd && e.shiftKey && (k === 'l' || e.code === 'KeyL')) { e.preventDefault(); listeACocher(); }
            else if (e.key === 'Escape' && $('bn').classList.contains('bn-plein')) pleinEcran(false);
        });
        window.addEventListener('beforeunload', function (e) {
            if (!enAttente()) return;
            enregistrerTout();
            e.preventDefault(); e.returnValue = '';
        });
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') enregistrerTout(); });
    }

    // à chaque ouverture de la tuile : notes relues dans la base (si rien n'est en attente), pour suivre un autre ordinateur
    function demarrer() {
        if (!$('bn')) return;
        if (!lance) { lance = true; brancher(); }
        if (!enAttente()) charger();
        peindre(false);
    }
    // en quittant la tuile : envoi immédiat, note vide oubliée
    // au chargement de l'espace prof : notes lues pour la pastille de la tuile
    function precharger() { if (!notes && !enAttente()) charger(); }
    function quitter() { if (!lance) return; enregistrerTout(); quitterNoteVide(); pleinEcran(false); }

    return { demarrer: demarrer, quitter: quitter, precharger: precharger, actives: function () { return notes ? actives() : 0; } };
})();
