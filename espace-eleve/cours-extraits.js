/* Extraits du cours (version complétée), ouverts en fenêtre depuis le dos des cartes mémoire
   (bouton « Voir dans le cours » de cartes.js).

   AJOUTER UN EXTRAIT : un bloc 'id': { … } dans EXTRAITS.
     type  : 'Définition', 'Propriété', 'Exemple', 'Méthode' (couleur du cadre)
     num   : numéro dans le cours (absent pour une méthode non numérotée)
     titre : titre de l'élément (ou résumé de la consigne pour un exemple)
     cours : nom du cours ; page : page de la version complétée
     html  : contenu ; maths entre $…$ (KaTeX), réponses complétées dans <span class="rep">…</span>,
             questions d'un exemple en <li data-q="1">… (une carte peut viser « s4-ex9:3 » : la question 3 est surlignée)
   Dans une carte (cartes.js) : cours: ['s4-def3', 's4-ex9:1'].
   Attention : html est écrit avec String.raw`…` (antislash simple), donc jamais « ${ » dedans.
   Si le cours est renuméroté, mettre à jour num et page ici. */
window.COURS_EXTRAITS = (function () {
    'use strict';
    var S4 = 'Cours Séquence 4 · Information chiffrée';

    var EXTRAITS = {
        /* ---------- Séquence 4 · Partie 2 : Évolutions (pages 5 et 6) ---------- */
        's4-def3': { type: 'Définition', num: 3, titre: 'Variation absolue, taux d\'évolution', cours: S4, page: 5, html: String.raw`
            <p>Une quantité passe d'une <b>valeur initiale</b> $v_1$ à une <b>valeur finale</b> $v_2$ (deux nombres strictement positifs).</p>
            <ul>
                <li>la <b>variation absolue</b> de la quantité est le nombre $v_2-v_1$ ; elle a la <b>même unité</b> que la quantité étudiée ;</li>
                <li>la <b>variation relative</b>, ou <b>taux d'évolution</b>, de $v_2$ par rapport à $v_1$ est le nombre $t=\dfrac{v_2-v_1}{v_1}$.<br>Elle n'a <b>pas d'unité</b> et s'exprime souvent en pourcentage.</li>
            </ul>
            <p class="extrait-encadre"><b>Autrement dit :</b> $t=\dfrac{\text{finale}-\text{initiale}}{\text{initiale}}$</p>
            <p>C'est la proportion que représente le changement par rapport à la valeur <b>initiale</b>.</p>` },

        's4-prop3': { type: 'Propriété', num: 3, titre: 'Signe d\'une variation', cours: S4, page: 5, html: String.raw`
            <p>La variation absolue et la variation relative d'une quantité sont <b>positives</b> si et seulement si la quantité <b>augmente</b>, et <b>négatives</b> si et seulement si elle <b>diminue</b>.</p>` },

        's4-ex6': { type: 'Exemple', num: 6, titre: 'variation absolue et taux d\'évolution', cours: S4, page: 5, html: String.raw`
            <ol>
                <li data-q="1">Le prix d'un smartphone passe de $560$ € à $590$ €.<br>
                    Variation absolue : <span class="rep">$590-560=30$ €.</span><br>
                    Taux d'évolution : <span class="rep">$t=\dfrac{30}{560}\approx0{,}054$, soit une hausse d'environ $5{,}4\,\%$.</span></li>
                <li data-q="2">La population d'une ville passe de $25\,000$ à $23\,500$ habitants.<br>
                    Variation absolue : <span class="rep">$23\,500-25\,000=-1\,500$ habitants.</span><br>
                    Taux d'évolution : <span class="rep">$t=\dfrac{-1\,500}{25\,000}=-0{,}06$, soit une baisse de $6\,\%$.</span></li>
            </ol>` },

        's4-ex7': { type: 'Exemple', num: 7, titre: 'proportion ou évolution ?', cours: S4, page: 5, html: String.raw`
            <p>Se demander : « pourcentage <b>de quoi</b> ? » et « entre <b>deux moments</b> ? »</p>
            <table class="extrait-table">
                <tr><td>« $40\,\%$ des élèves de la classe sont externes. »</td><td class="rep">proportion</td></tr>
                <tr><td>« Le prix du ticket de bus a augmenté de $3\,\%$. »</td><td class="rep">évolution (hausse)</td></tr>
                <tr><td>« Soldes : $-30\,\%$ sur tous les manteaux. »</td><td class="rep">évolution (baisse)</td></tr>
                <tr><td>« $31\,\%$ de la surface de la France est boisée. »</td><td class="rep">proportion</td></tr>
                <tr><td>« Les ventes ont baissé de $12\,\%$ en un an. »</td><td class="rep">évolution (baisse)</td></tr>
                <tr><td>« $52\,\%$ des votants ont choisi la candidate A. »</td><td class="rep">proportion</td></tr>
            </table>` },

        's4-def4': { type: 'Définition', num: 4, titre: 'Coefficient multiplicateur', cours: S4, page: 5, html: String.raw`
            <p>Soit $t$ le taux d'évolution permettant de passer de $v_1$ à $v_2$. Le nombre $\textsf{CM}=\dfrac{v_2}{v_1}$ est appelé <b>coefficient multiplicateur</b> : c'est le nombre par lequel on multiplie $v_1$ pour obtenir $v_2$.</p>
            <p class="extrait-schema">$v_1\ \xrightarrow{\ \times\,\textsf{CM}\ }\ v_2$</p>` },

        's4-prop4': { type: 'Propriété', num: 4, titre: 'Lien entre taux et coefficient multiplicateur', cours: S4, page: 6, html: String.raw`
            <p>$v_2=(1+t)\times v_1$, donc $\textsf{CM}=1+t$ et $t=\textsf{CM}-1$. Ainsi :</p>
            <div class="extrait-deux">
                <p class="extrait-encadre"><b>augmenter</b> de $t\,\%$, c'est multiplier par $1+\dfrac{t}{100}$<br><small>(on garde $100\,\%$ et on ajoute $t\,\%$)</small></p>
                <p class="extrait-encadre"><b>diminuer</b> de $t\,\%$, c'est multiplier par $1-\dfrac{t}{100}$<br><small>(il reste $100\,\%-t\,\%$)</small></p>
            </div>
            <p>$\textsf{CM}>1$ si et seulement si la quantité <b>augmente</b> ; $\textsf{CM}<1$ si et seulement si elle <b>diminue</b>.</p>` },

        's4-ex8': { type: 'Exemple', num: 8, titre: 'compléter le tableau', cours: S4, page: 6, html: String.raw`
            <div class="extrait-defile"><table class="extrait-table centre">
                <tr><th>Évolution</th><td>$+5\,\%$</td><td>$-5\,\%$</td><td>$+150\,\%$</td><td>$-30\,\%$</td><td class="rep">$+12\,\%$</td><td class="rep">$-20\,\%$</td><td class="rep">$+200\,\%$</td></tr>
                <tr><th>$\textsf{CM}$</th><td class="rep">$1{,}05$</td><td class="rep">$0{,}95$</td><td class="rep">$2{,}5$</td><td class="rep">$0{,}7$</td><td>$1{,}12$</td><td>$0{,}8$</td><td>$3$</td></tr>
            </table></div>` },

        's4-methode-3q': { type: 'Méthode', titre: 'Les trois questions types', cours: S4, page: 6, html: String.raw`
            <p>On écrit toujours $v_2=v_1\times\textsf{CM}$ et on repère l'inconnue.</p>
            <ul>
                <li>on cherche la valeur <b>finale</b> : on <b>multiplie</b> $v_1$ par $\textsf{CM}$ ;</li>
                <li>on cherche le <b>taux</b> : on calcule $\textsf{CM}=\dfrac{v_2}{v_1}$, puis $t=\textsf{CM}-1$ ;</li>
                <li>on cherche la valeur <b>initiale</b> : on <b>divise</b> $v_2$ par $\textsf{CM}$.</li>
            </ul>
            <p class="extrait-schema">$v_1\ \xrightarrow{\ \times\,\textsf{CM}\ }\ v_2$</p>` },

        's4-ex9': { type: 'Exemple', num: 9, titre: 'les trois questions types', cours: S4, page: 6, html: String.raw`
            <ol>
                <li data-q="1">Un article coûte $400$ €. Son prix baisse de $6\,\%$. Quel est le nouveau prix ?<br>
                    <span class="rep">On cherche la valeur finale $v_2$, on utilise donc la relation $v_2=v_1\times\textsf{CM}$.</span><br>
                    <span class="rep">$\textsf{CM}=1-\dfrac{6}{100}=0{,}94$, donc $v_2=v_1\times\textsf{CM}=400\times0{,}94=376$ €.</span></li>
                <li data-q="2">Un loyer passe de $80$ € à $92$ € par semaine. Quel est le pourcentage d'évolution ?<br>
                    <span class="rep">On cherche le taux $t$, on utilise donc la relation $\textsf{CM}=\dfrac{v_2}{v_1}$, puis $t=\textsf{CM}-1$.</span><br>
                    <span class="rep">$\textsf{CM}=\dfrac{92}{80}=1{,}15$, donc $t=\textsf{CM}-1=0{,}15$ : c'est une hausse de $15\,\%$.</span></li>
                <li data-q="3">Après une hausse de $8\,\%$, un livre coûte $54$ €. Quel était son prix avant la hausse ?<br>
                    <span class="rep">On cherche la valeur initiale $v_1$, on utilise donc la relation $v_2=v_1\times\textsf{CM}$.</span><br>
                    <span class="rep">$v_1\times1{,}08=54$, donc $v_1=\dfrac{54}{1{,}08}=50$ €. (Et non $54\times0{,}92$ !)</span></li>
            </ol>` },

        /* ---------- Séquence 4 · Partie 3 : Enchaîner des évolutions (pages 7 et 8) ---------- */
        's4-prop5': { type: 'Propriété', num: 5, titre: 'Évolutions successives', cours: S4, page: 7, html: String.raw`
            <p>Une grandeur passe d'une valeur initiale $v_1$ à une valeur intermédiaire $v_2$ (coefficient $\textsf{CM}_1$), puis à une valeur finale $v_3$ (coefficient $\textsf{CM}_2$).</p>
            <p>Le coefficient multiplicateur global $\textsf{CM}_g$ est le <b>produit</b> des coefficients multiplicateurs successifs :</p>
            <p class="extrait-encadre centre">$\textsf{CM}_g=\textsf{CM}_1\times\textsf{CM}_2$</p>
            <p>Ce procédé se généralise à plus de deux évolutions. Le taux d'évolution global est alors $t=\textsf{CM}_g-1$.</p>
            <p class="extrait-attention"><b>Attention :</b> les taux d'évolution successifs <b>ne s'additionnent pas</b> : ce sont les coefficients multiplicateurs qui se <b>multiplient</b>.</p>` },

        's4-ex10': { type: 'Exemple', num: 10, titre: 'évolutions successives', cours: S4, page: 7, html: String.raw`
            <ol>
                <li data-q="1">Un prix augmente de $20\,\%$ puis baisse de $10\,\%$. Quelle est l'évolution globale ?<br>
                    <span class="rep">$\textsf{CM}_g=1{,}2\times0{,}9=1{,}08=1+0{,}08$ : hausse globale de $8\,\%$ (et non de $10\,\%$).</span></li>
                <li data-q="2">Un prix augmente deux fois de suite de $10\,\%$. Quelle est l'évolution globale ?<br>
                    <span class="rep">$\textsf{CM}_g=1{,}1\times1{,}1=1{,}21$ : hausse globale de $21\,\%$ (et non de $20\,\%$).</span></li>
                <li data-q="3">Une action baisse de $5\,\%$ trois jours de suite. Quelle est l'évolution globale ?<br>
                    <span class="rep">$\textsf{CM}_g=0{,}95^3=0{,}857\,375\approx1-0{,}143$ : baisse globale d'environ $14{,}3\,\%$.</span></li>
            </ol>` },

        's4-def5': { type: 'Définition', num: 5, titre: 'Taux réciproque', cours: S4, page: 8, html: String.raw`
            <p>Une quantité passe de $v_1$ à $v_2$ avec un coefficient multiplicateur $\textsf{CM}$.<br>
            On appelle <b>taux réciproque</b> le taux d'évolution qu'il faut appliquer à la valeur finale $v_2$ pour retrouver la valeur initiale $v_1$.</p>` },

        's4-prop6': { type: 'Propriété', num: 6, titre: 'Évolution réciproque', cours: S4, page: 8, html: String.raw`
            <p>On enchaîne $\times\textsf{CM}$ (de $v_1$ à $v_2$) puis $\times\textsf{CM}_{\text{rec}}$ (de $v_2$ à $v_1$) : on revient au départ, donc $\textsf{CM}\times\textsf{CM}_{\text{rec}}=1$. Ainsi :</p>
            <p class="extrait-encadre centre">$\textsf{CM}_{\text{rec}}=\dfrac{1}{\textsf{CM}}$</p>
            <p>Dans la situation « Pour commencer », on voulait le taux réciproque d'une hausse de $25\,\%$. On a $\textsf{CM}=1{,}25$ et $\textsf{CM}_{\text{rec}}=\dfrac{1}{1{,}25}=0{,}8$, soit une baisse de $20\,\%$.</p>` },

        's4-ex11': { type: 'Exemple', num: 11, titre: 'évolution réciproque', cours: S4, page: 8, html: String.raw`
            <ol>
                <li data-q="1">Le prix d'un article augmente de $10\,\%$. Quelle évolution le ramène à son prix initial ?<br>
                    <span class="rep">Hausse de $10\,\%$ : $\textsf{CM}=1+\dfrac{10}{100}=1{,}1$.</span><br>
                    <span class="rep">$\textsf{CM}_{\text{rec}}=\dfrac{1}{1{,}1}\approx0{,}909\,1\approx1-0{,}090\,9$ : il faut une baisse d'environ $9{,}09\,\%$.</span></li>
                <li data-q="2">Un abonnement baisse de $20\,\%$. Quelle évolution le ramène à son prix initial ?<br>
                    <span class="rep">Baisse de $20\,\%$ : $\textsf{CM}=1-\dfrac{20}{100}=0{,}8$.</span><br>
                    <span class="rep">$\textsf{CM}_{\text{rec}}=\dfrac{1}{0{,}8}=1{,}25=1+0{,}25$ : il faut une hausse de $25\,\%$.</span></li>
            </ol>` }
    };

    /* ref : 's4-ex9' ou 's4-ex9:3' (question 3 surlignée) */
    function lire(ref) {
        var p = String(ref).split(':'), e = EXTRAITS[p[0]];
        return e ? { id: p[0], q: p[1] || '', e: e } : null;
    }
    function nom(e) { return e.type + (e.num ? ' ' + e.num : ''); }
    function libelle(ref) {
        var x = lire(ref);
        return x ? nom(x.e) + (x.q ? ' (question ' + x.q + ')' : '') : '';
    }

    /* maths $…$ dans les nœuds texte d'un élément HTML */
    function rendreMaths(racine) {
        if (!window.MathsTexte) return;
        var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null), l = [], n;
        while ((n = w.nextNode())) if (n.nodeValue.indexOf('$') >= 0) l.push(n);
        l.forEach(function (t) { var s = document.createElement('span'); MathsTexte.rendu(s, t.nodeValue); t.parentNode.replaceChild(s, t); });
    }

    var dlg = null;
    function fenetre() {
        if (dlg) return dlg;
        dlg = document.createElement('dialog');
        dlg.className = 'extrait-dialog';
        dlg.setAttribute('aria-labelledby', 'extrait-titre');
        dlg.innerHTML = '<div class="extrait-tete"><div><p class="extrait-source" id="extrait-source"></p><h2 id="extrait-titre"></h2></div>' +
            '<button type="button" class="secondaire extrait-fermer">Fermer</button></div><div class="extrait-corps" id="extrait-corps"></div>';
        dlg.querySelector('.extrait-fermer').onclick = function () { dlg.close(); };
        dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });   // clic à côté : ferme
        (document.querySelector('.interactif') || document.body).appendChild(dlg);
        return dlg;
    }
    /* fenêtre générique : o = { type, source, titre, remplir(corps) } (sert aussi au triangle magique de cartes.js) */
    function montrer(o) {
        var d = fenetre();
        d.dataset.type = o.type || '';
        d.querySelector('#extrait-source').textContent = o.source || '';
        d.querySelector('#extrait-titre').textContent = o.titre || '';
        var corps = d.querySelector('#extrait-corps');
        corps.textContent = '';
        o.remplir(corps);
        if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
        corps.scrollTop = 0;
        var vise = corps.querySelector('.extrait-vise');
        if (vise && vise.scrollIntoView) vise.scrollIntoView({ block: 'nearest' });
        d.querySelector('.extrait-fermer').focus();
    }
    function ouvrir(ref) {
        var x = lire(ref);
        if (!x) return;
        var e = x.e;
        montrer({ type: e.type, source: e.cours + ' · page ' + e.page, titre: nom(e) + ' · ' + e.titre, remplir: function (corps) {
            corps.innerHTML = e.html;
            rendreMaths(corps);
            if (x.q) { var li = corps.querySelector('li[data-q="' + x.q + '"]'); if (li) li.classList.add('extrait-vise'); }
        } });
    }

    return { extraits: EXTRAITS, existe: function (ref) { return !!lire(ref); }, libelle: libelle, ouvrir: ouvrir, montrer: montrer, rendreMaths: rendreMaths };
})();
