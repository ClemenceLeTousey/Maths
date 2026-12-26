/* Barre du haut pour les pages qui n'utilisent pas style.css (séries d'automatismes, corrigés, activités).
   À inclure dans le <head> :  <script src="../../barre.js"></script>
   - liens Accueil et Automatismes ;
   - les quatre ronds du logo : bleu = site normal, vert = mode Matrix, violet = mode Retour vers le futur, orange = mode Halloween
     (ou, en décembre, boule = mode Noël) ;
   - bouton Sombre / Clair.
   Les choix sont partagés avec le reste du site (mêmes clés que site.js) et restent d'une page à l'autre. */
(function () {
    'use strict';
    var racine = document.documentElement;
    var script = document.currentScript;
    var base = script ? script.src.replace(/barre\.js(\?.*)?$/, '') : '';
    var CLE_THEME = 'site-maths-theme', CLE_MODE = 'site-maths-mode';
    var HALLOWEEN_EN_LIGNE = false;   // comme dans site.js : true pour remettre le mode Halloween (prévu le 31 octobre)
    // Mode Noël, comme dans site.js : 'auto' = du 28 novembre au 6 janvier ; true = toujours ; false = jamais (aperçu : ?noel dans l'adresse)
    // Coupé le 26/12/2026 : remettre 'auto' (ici et dans site.js) pour Noël 2027
    var NOEL_EN_LIGNE = false;
    var NOEL = !HALLOWEEN_EN_LIGNE && (function () {
        if (NOEL_EN_LIGNE === false) return false;
        try {
            var q = location.search.match(/[?&]noel(=([^&]*))?/);
            if (q) localStorage.setItem('site-maths-apercu-noel', q[2] === '0' ? '' : '1');
            if (localStorage.getItem('site-maths-apercu-noel')) return true;
        } catch (e) {}
        if (NOEL_EN_LIGNE !== 'auto') return NOEL_EN_LIGNE;
        var d = new Date();
        return (d.getMonth() === 10 && d.getDate() >= 28) || d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
    })();

    function lire(cle) { try { return localStorage.getItem(cle) || ''; } catch (e) { return ''; } }
    function ecrire(cle, v) { try { localStorage.setItem(cle, v); } catch (e) {} }

    // Page qui gère déjà elle-même le thème (séries d'automatismes : attribut data-theme + bouton #theme-toggle)
    function themeNatif() { return racine.hasAttribute('data-theme') && !racine.classList.contains('barre-inverse'); }

    // 4e rond : petite citrouille, allumée en mode Halloween (mêmes dessins que style.css)
    var CITROUILLE = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 28 26\'%3E%3Cpath d=\'M14 7Q13 3 16.5 1\' stroke=\'%233f8f2a\' stroke-width=\'2.6\' fill=\'none\' stroke-linecap=\'round\'/%3E%3Cellipse cx=\'9\' cy=\'16\' rx=\'8\' ry=\'9\' fill=\'%23d9560a\'/%3E%3Cellipse cx=\'19\' cy=\'16\' rx=\'8\' ry=\'9\' fill=\'%23d9560a\'/%3E%3Cellipse cx=\'14\' cy=\'16\' rx=\'7\' ry=\'9.6\' fill=\'%23ff7518\'/%3E%3Cpath d=\'M7.5 14.5L10 10.5L12.5 14.5ZM15.5 14.5L18 10.5L20.5 14.5ZM6.5 18Q14 26 21.5 18Q14 21.5 6.5 18Z\' fill=\'%236b2200\'/%3E%3C/svg%3E")';
    var CITROUILLE_ALLUMEE = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 28 26\'%3E%3Cdefs%3E%3CradialGradient id=\'f\' cx=\'.5\' cy=\'.55\' r=\'.6\'%3E%3Cstop offset=\'0\' stop-color=\'%23fff8c4\'/%3E%3Cstop offset=\'.5\' stop-color=\'%23ffd23a\'/%3E%3Cstop offset=\'1\' stop-color=\'%23ff8a00\'/%3E%3C/radialGradient%3E%3C/defs%3E%3Cpath d=\'M14 7Q13 3 16.5 1\' stroke=\'%233f8f2a\' stroke-width=\'2.6\' fill=\'none\' stroke-linecap=\'round\'/%3E%3Cellipse cx=\'9\' cy=\'16\' rx=\'8\' ry=\'9\' fill=\'%23d9560a\'/%3E%3Cellipse cx=\'19\' cy=\'16\' rx=\'8\' ry=\'9\' fill=\'%23d9560a\'/%3E%3Cellipse cx=\'14\' cy=\'16\' rx=\'7\' ry=\'9.6\' fill=\'%23ff7518\'/%3E%3Cpath d=\'M7.5 14.5L10 10.5L12.5 14.5ZM15.5 14.5L18 10.5L20.5 14.5ZM6.5 18Q14 26 21.5 18Q14 21.5 6.5 18Z\' fill=\'url(%23f)\'/%3E%3C/svg%3E")';

    // ou une boule de Noël, qui s'allume en mode Noël (mêmes dessins que style.css)
    var BOULE = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 27\'%3E%3Cpath d=\'M12 4Q11.6 .9 14.6 1.5\' stroke=\'%23c9961c\' stroke-width=\'1.4\' fill=\'none\' stroke-linecap=\'round\'/%3E%3Crect x=\'8.8\' y=\'3.4\' width=\'6.4\' height=\'3.8\' rx=\'1\' fill=\'%23d9a520\'/%3E%3Ccircle cx=\'12\' cy=\'16.6\' r=\'10\' fill=\'%23c4202b\'/%3E%3Cpath d=\'M2.4 17.4Q7.2 14.2 12 17.4T21.6 17.4\' stroke=\'%23ffd45a\' stroke-width=\'1.5\' fill=\'none\'/%3E%3Cellipse cx=\'8\' cy=\'12.4\' rx=\'2.6\' ry=\'1.6\' transform=\'rotate(-35 8 12.4)\' fill=\'%23fff\' opacity=\'.75\'/%3E%3C/svg%3E")';
    var BOULE_ALLUMEE = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 27\'%3E%3Cdefs%3E%3CradialGradient id=\'r\' cx=\'.38\' cy=\'.35\' r=\'.75\'%3E%3Cstop offset=\'0\' stop-color=\'%23ff8a7a\'/%3E%3Cstop offset=\'.45\' stop-color=\'%23ff2d3a\'/%3E%3Cstop offset=\'1\' stop-color=\'%239e0f1c\'/%3E%3C/radialGradient%3E%3C/defs%3E%3Cpath d=\'M12 4Q11.6 .9 14.6 1.5\' stroke=\'%23c9961c\' stroke-width=\'1.4\' fill=\'none\' stroke-linecap=\'round\'/%3E%3Crect x=\'8.8\' y=\'3.4\' width=\'6.4\' height=\'3.8\' rx=\'1\' fill=\'%23d9a520\'/%3E%3Ccircle cx=\'12\' cy=\'16.6\' r=\'10\' fill=\'url(%23r)\'/%3E%3Cpath d=\'M2.4 17.4Q7.2 14.2 12 17.4T21.6 17.4\' stroke=\'%23ffd45a\' stroke-width=\'1.5\' fill=\'none\'/%3E%3Cellipse cx=\'8\' cy=\'12.4\' rx=\'2.6\' ry=\'1.6\' transform=\'rotate(-35 8 12.4)\' fill=\'%23fff\' opacity=\'.75\'/%3E%3Cpath d=\'M19.5 5.5l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z\' fill=\'%23fff6c8\'/%3E%3C/svg%3E")';

    // ciel étoilé du mode Noël (couleur des étoiles écrite avant le filtre html.noel)
    var ETOILES = 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'1200\' height=\'900\' fill=\'%2300195E\'%3E%3Ccircle cx=\'789\' cy=\'864\' r=\'1.8\' opacity=\'.5\'/%3E%3Ccircle cx=\'452\' cy=\'176\' r=\'0.9\' opacity=\'.5\'/%3E%3Ccircle cx=\'192\' cy=\'727\' r=\'0.9\' opacity=\'.9\'/%3E%3Ccircle cx=\'585\' cy=\'746\' r=\'0.7\' opacity=\'.7\'/%3E%3Ccircle cx=\'962\' cy=\'891\' r=\'0.7\' opacity=\'.5\'/%3E%3Ccircle cx=\'1063\' cy=\'177\' r=\'1.4\' opacity=\'.9\'/%3E%3Ccircle cx=\'914\' cy=\'703\' r=\'1.1\' opacity=\'.7\'/%3E%3Ccircle cx=\'179\' cy=\'708\' r=\'1.1\' opacity=\'.9\'/%3E%3Ccircle cx=\'327\' cy=\'702\' r=\'1.1\' opacity=\'.7\'/%3E%3Ccircle cx=\'157\' cy=\'560\' r=\'1.1\' opacity=\'.9\'/%3E%3Ccircle cx=\'73\' cy=\'223\' r=\'1.1\' opacity=\'.7\'/%3E%3Ccircle cx=\'147\' cy=\'323\' r=\'0.7\' opacity=\'.5\'/%3E%3Ccircle cx=\'318\' cy=\'843\' r=\'1.4\' opacity=\'.7\'/%3E%3Ccircle cx=\'550\' cy=\'580\' r=\'1.1\' opacity=\'.5\'/%3E%3Ccircle cx=\'196\' cy=\'595\' r=\'1.4\' opacity=\'.5\'/%3E%3Ccircle cx=\'298\' cy=\'337\' r=\'1.4\' opacity=\'.5\'/%3E%3Ccircle cx=\'274\' cy=\'492\' r=\'1.8\' opacity=\'.7\'/%3E%3Ccircle cx=\'1047\' cy=\'788\' r=\'0.9\' opacity=\'.9\'/%3E%3Ccircle cx=\'501\' cy=\'91\' r=\'0.9\' opacity=\'.7\'/%3E%3Ccircle cx=\'646\' cy=\'664\' r=\'1.8\' opacity=\'.9\'/%3E%3Ccircle cx=\'476\' cy=\'405\' r=\'0.9\' opacity=\'.7\'/%3E%3Ccircle cx=\'831\' cy=\'73\' r=\'1.4\' opacity=\'.7\'/%3E%3Ccircle cx=\'672\' cy=\'261\' r=\'0.9\' opacity=\'.9\'/%3E%3Ccircle cx=\'1181\' cy=\'850\' r=\'1.4\' opacity=\'.7\'/%3E%3Ccircle cx=\'514\' cy=\'385\' r=\'0.7\' opacity=\'.5\'/%3E%3Ccircle cx=\'928\' cy=\'724\' r=\'1.1\' opacity=\'.7\'/%3E%3Ccircle cx=\'923\' cy=\'810\' r=\'0.7\' opacity=\'.5\'/%3E%3Ccircle cx=\'171\' cy=\'340\' r=\'1.4\' opacity=\'.7\'/%3E%3Ccircle cx=\'1108\' cy=\'514\' r=\'1.8\' opacity=\'.9\'/%3E%3Ccircle cx=\'843\' cy=\'875\' r=\'1.4\' opacity=\'.5\'/%3E%3Ccircle cx=\'581\' cy=\'315\' r=\'1.1\' opacity=\'.7\'/%3E%3Ccircle cx=\'303\' cy=\'349\' r=\'0.7\' opacity=\'.9\'/%3E%3Ccircle cx=\'40\' cy=\'273\' r=\'1.8\' opacity=\'.5\'/%3E%3Ccircle cx=\'863\' cy=\'414\' r=\'1.4\' opacity=\'.7\'/%3E%3Ccircle cx=\'552\' cy=\'466\' r=\'1.4\' opacity=\'.9\'/%3E%3Ccircle cx=\'765\' cy=\'331\' r=\'0.7\' opacity=\'.7\'/%3E%3Ccircle cx=\'44\' cy=\'497\' r=\'1.4\' opacity=\'.5\'/%3E%3Ccircle cx=\'350\' cy=\'808\' r=\'0.9\' opacity=\'.5\'/%3E%3Ccircle cx=\'1089\' cy=\'673\' r=\'1.8\' opacity=\'.5\'/%3E%3Ccircle cx=\'917\' cy=\'141\' r=\'0.9\' opacity=\'.5\'/%3E%3Ccircle cx=\'236\' cy=\'849\' r=\'0.7\' opacity=\'.5\'/%3E%3Ccircle cx=\'485\' cy=\'29\' r=\'1.8\' opacity=\'.9\'/%3E%3Ccircle cx=\'1006\' cy=\'55\' r=\'0.9\' opacity=\'.7\'/%3E%3Ccircle cx=\'637\' cy=\'111\' r=\'0.9\' opacity=\'.5\'/%3E%3Ccircle cx=\'293\' cy=\'802\' r=\'1.8\' opacity=\'.5\'/%3E%3Ccircle cx=\'1075\' cy=\'513\' r=\'1.8\' opacity=\'.9\'/%3E%3Ccircle cx=\'631\' cy=\'265\' r=\'1.4\' opacity=\'.7\'/%3E%3Ccircle cx=\'780\' cy=\'425\' r=\'0.9\' opacity=\'.7\'/%3E%3Ccircle cx=\'170\' cy=\'200\' r=\'1.8\' opacity=\'.5\'/%3E%3Ccircle cx=\'376\' cy=\'139\' r=\'1.4\' opacity=\'.7\'/%3E%3Ccircle cx=\'582\' cy=\'874\' r=\'0.9\' opacity=\'.9\'/%3E%3Ccircle cx=\'281\' cy=\'260\' r=\'0.7\' opacity=\'.7\'/%3E%3Ccircle cx=\'491\' cy=\'281\' r=\'1.4\' opacity=\'.5\'/%3E%3Ccircle cx=\'389\' cy=\'224\' r=\'1.4\' opacity=\'.9\'/%3E%3Ccircle cx=\'1159\' cy=\'830\' r=\'1.4\' opacity=\'.9\'/%3E%3Ccircle cx=\'703\' cy=\'782\' r=\'1.4\' opacity=\'.9\'/%3E%3Ccircle cx=\'323\' cy=\'888\' r=\'0.7\' opacity=\'.5\'/%3E%3Ccircle cx=\'350\' cy=\'841\' r=\'0.9\' opacity=\'.9\'/%3E%3Ccircle cx=\'468\' cy=\'17\' r=\'0.9\' opacity=\'.7\'/%3E%3Ccircle cx=\'634\' cy=\'492\' r=\'1.8\' opacity=\'.9\'/%3E%3Ccircle cx=\'1195\' cy=\'249\' r=\'1.1\' opacity=\'.7\'/%3E%3Ccircle cx=\'490\' cy=\'304\' r=\'1.4\' opacity=\'.9\'/%3E%3Ccircle cx=\'583\' cy=\'35\' r=\'0.9\' opacity=\'.7\'/%3E%3Ccircle cx=\'1169\' cy=\'305\' r=\'0.9\' opacity=\'.7\'/%3E%3Ccircle cx=\'472\' cy=\'819\' r=\'1.8\' opacity=\'.7\'/%3E%3Ccircle cx=\'686\' cy=\'81\' r=\'0.7\' opacity=\'.7\'/%3E%3Ccircle cx=\'914\' cy=\'867\' r=\'1.4\' opacity=\'.7\'/%3E%3Ccircle cx=\'923\' cy=\'487\' r=\'1.8\' opacity=\'.7\'/%3E%3Ccircle cx=\'492\' cy=\'39\' r=\'0.7\' opacity=\'.5\'/%3E%3Ccircle cx=\'1067\' cy=\'36\' r=\'1.1\' opacity=\'.9\'/%3E%3Ccircle cx=\'1113\' cy=\'856\' r=\'0.7\' opacity=\'.9\'/%3E%3Ccircle cx=\'741\' cy=\'205\' r=\'1.8\' opacity=\'.5\'/%3E%3Ccircle cx=\'736\' cy=\'149\' r=\'0.7\' opacity=\'.9\'/%3E%3Ccircle cx=\'1069\' cy=\'223\' r=\'1.8\' opacity=\'.7\'/%3E%3Ccircle cx=\'763\' cy=\'165\' r=\'1.1\' opacity=\'.9\'/%3E%3Ccircle cx=\'922\' cy=\'299\' r=\'0.9\' opacity=\'.7\'/%3E%3Ccircle cx=\'1191\' cy=\'150\' r=\'1.4\' opacity=\'.9\'/%3E%3Ccircle cx=\'38\' cy=\'870\' r=\'0.7\' opacity=\'.5\'/%3E%3Ccircle cx=\'995\' cy=\'9\' r=\'0.9\' opacity=\'.9\'/%3E%3Ccircle cx=\'999\' cy=\'789\' r=\'1.4\' opacity=\'.5\'/%3E%3Ccircle cx=\'1105\' cy=\'751\' r=\'0.9\' opacity=\'.9\'/%3E%3Ccircle cx=\'722\' cy=\'103\' r=\'1.8\' opacity=\'.9\'/%3E%3Ccircle cx=\'235\' cy=\'356\' r=\'0.9\' opacity=\'.9\'/%3E%3Ccircle cx=\'472\' cy=\'597\' r=\'0.9\' opacity=\'.7\'/%3E%3Ccircle cx=\'362\' cy=\'620\' r=\'1.4\' opacity=\'.5\'/%3E%3Ccircle cx=\'526\' cy=\'491\' r=\'1.4\' opacity=\'.9\'/%3E%3Ccircle cx=\'131\' cy=\'484\' r=\'1.8\' opacity=\'.7\'/%3E%3Ccircle cx=\'633\' cy=\'208\' r=\'1.4\' opacity=\'.9\'/%3E%3Ccircle cx=\'506\' cy=\'668\' r=\'0.9\' opacity=\'.9\'/%3E%3Ccircle cx=\'11\' cy=\'292\' r=\'0.9\' opacity=\'.9\'/%3E%3Ccircle cx=\'153\' cy=\'521\' r=\'1.8\' opacity=\'.9\'/%3E%3Ccircle cx=\'505\' cy=\'758\' r=\'1.4\' opacity=\'.9\'/%3E%3Ccircle cx=\'649\' cy=\'594\' r=\'0.9\' opacity=\'.5\'/%3E%3Ccircle cx=\'5\' cy=\'383\' r=\'1.8\' opacity=\'.7\'/%3E%3Ccircle cx=\'94\' cy=\'135\' r=\'0.9\' opacity=\'.7\'/%3E%3Ccircle cx=\'575\' cy=\'437\' r=\'0.9\' opacity=\'.9\'/%3E%3Ccircle cx=\'260\' cy=\'241\' r=\'1.4\' opacity=\'.9\'/%3E%3Ccircle cx=\'612\' cy=\'798\' r=\'0.9\' opacity=\'.7\'/%3E%3Ccircle cx=\'471\' cy=\'228\' r=\'1.1\' opacity=\'.7\'/%3E%3Ccircle cx=\'315\' cy=\'520\' r=\'1.8\' opacity=\'.9\'/%3E%3Ccircle cx=\'480\' cy=\'741\' r=\'1.8\' opacity=\'.5\'/%3E%3Ccircle cx=\'569\' cy=\'119\' r=\'0.7\' opacity=\'.5\'/%3E%3Ccircle cx=\'740\' cy=\'746\' r=\'1.8\' opacity=\'.7\'/%3E%3Ccircle cx=\'295\' cy=\'541\' r=\'0.7\' opacity=\'.7\'/%3E%3Ccircle cx=\'386\' cy=\'425\' r=\'1.8\' opacity=\'.7\'/%3E%3Ccircle cx=\'285\' cy=\'845\' r=\'1.1\' opacity=\'.5\'/%3E%3Ccircle cx=\'429\' cy=\'871\' r=\'0.7\' opacity=\'.7\'/%3E%3Ccircle cx=\'623\' cy=\'155\' r=\'1.8\' opacity=\'.7\'/%3E%3Ccircle cx=\'204\' cy=\'874\' r=\'0.9\' opacity=\'.7\'/%3E%3Ccircle cx=\'494\' cy=\'868\' r=\'0.9\' opacity=\'.9\'/%3E%3C/svg%3E';

    /* ---------- Styles (tous préfixés .barre-site / html.barre-…) ---------- */
    var css = [
        '.barre-site{all:initial;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 16px;',
        'padding:8px max(16px,calc((100% - 1100px)/2 + 20px));background:#fff;border-bottom:1px solid #e3e7ef;',
        'font:600 15px/1.4 Lexend,system-ui,-apple-system,"Segoe UI",sans-serif;color:#14213d;box-sizing:border-box;width:100%;position:relative;z-index:50}',
        '.barre-site *{box-sizing:border-box;font:inherit}',
        '.barre-site a{color:inherit;text-decoration:none}',
        '.barre-site .b-logo{display:flex;align-items:center;gap:10px}',
        '.barre-site .b-ligne{position:relative;display:inline-block;width:' + (HALLOWEEN_EN_LIGNE ? 61 : NOEL ? 59 : 42) + 'px;height:12px;flex-shrink:0}',
        '.barre-site .b-ligne:before{content:"";position:absolute;left:4px;right:4px;top:5px;height:2px;background:currentColor}',
        '.barre-site .b-ligne button{all:unset;position:absolute;top:0;width:12px;height:12px;border-radius:50%;cursor:pointer;box-sizing:border-box}',
        '.barre-site .b-ligne button:nth-child(1){left:0;background:#2f6fdf}',
        '.barre-site .b-ligne button:nth-child(2){left:15px;background:#0f9d76}',
        '.barre-site .b-ligne button:nth-child(3){left:30px;background:#fff;border:2.5px solid #e8740c}',
        '.barre-site .b-ligne button:nth-child(4){left:45px;top:-3px;width:16px;height:15px;border-radius:0;background:center/contain no-repeat ' + CITROUILLE + '}',
        'html.halloween .barre-site .b-ligne button:nth-child(4){background-image:' + CITROUILLE_ALLUMEE + ';filter:drop-shadow(0 0 3px #ffb020)}',
        '.barre-site .b-ligne button[data-m="noel"]{left:45px;top:-4px;width:14px;height:16px;background-image:' + BOULE + '}',
        'html.noel .barre-site .b-ligne button[data-m="noel"]{background-image:' + BOULE_ALLUMEE + ';filter:drop-shadow(0 0 3px #ff6a6a)}',
        '.barre-site ul{all:unset;display:flex;align-items:center;gap:4px 18px;flex-wrap:wrap}',
        '.barre-site li{all:unset}',
        '.barre-site ul a{color:#66708a;font-weight:500}',
        '.barre-site ul a:hover{color:#14213d}',
        '.barre-site .b-theme{all:unset;cursor:pointer;border:1px solid #e3e7ef;border-radius:999px;padding:3px 12px;color:#66708a;font-weight:500;font-size:14px}',
        // sombre natif (séries) ou inversé (autres pages)
        'html[data-theme="dark"] .barre-site{background:#171c26;color:#e6eaf2;border-color:#283042}',
        'html[data-theme="dark"] .barre-site ul a,html[data-theme="dark"] .barre-site .b-theme{color:#98a2b6;border-color:#283042}',
        'html.barre-inverse{filter:invert(1) hue-rotate(180deg);background:#fff}',
        'html.barre-inverse img,html.barre-inverse video,html.barre-inverse picture,html.barre-inverse iframe{filter:invert(1) hue-rotate(180deg)}',
        // modes
        'html.matrix{filter:invert(1) grayscale(1) sepia(1) hue-rotate(75deg) saturate(6) brightness(.9);background:#fff}',
        'html.futur:not([data-theme="dark"]){filter:invert(1) hue-rotate(180deg) sepia(.35) saturate(1.5);background:#fff}',
        'html.futur:not([data-theme="dark"]) img,html.futur:not([data-theme="dark"]) video,html.futur:not([data-theme="dark"]) iframe{filter:invert(1) hue-rotate(180deg)}',
        'html[data-theme="dark"].futur{filter:sepia(.35) saturate(1.5)}',
        // Halloween : page assombrie et teintée orange / violet, chauves-souris qui passent
        'html.halloween:not([data-theme="dark"]){filter:invert(1) hue-rotate(180deg) sepia(.6) saturate(2.2) hue-rotate(-25deg);background:#fff}',
        'html.halloween:not([data-theme="dark"]) img,html.halloween:not([data-theme="dark"]) video,html.halloween:not([data-theme="dark"]) iframe{filter:invert(1) hue-rotate(180deg)}',
        'html[data-theme="dark"].halloween{filter:sepia(.6) saturate(2.2) hue-rotate(-25deg)}',
        // Noël : page assombrie en bleu nuit, neige qui tombe
        'html.noel:not([data-theme="dark"]){filter:invert(1) hue-rotate(180deg) sepia(.25) hue-rotate(185deg) saturate(1.6);background:#fff}',
        'html.noel:not([data-theme="dark"]) img,html.noel:not([data-theme="dark"]) video,html.noel:not([data-theme="dark"]) iframe{filter:invert(1) hue-rotate(180deg)}',
        'html[data-theme="dark"].noel{filter:sepia(.25) hue-rotate(185deg) saturate(1.6)}',
        // … ciel bleu nuit étoilé comme style.css : étoiles derrière la page, et un voile qui teinte les fonds (blancs avant l'inversion, donc noirs à l'écran)
        // en bleu nuit sans toucher au texte. Couleurs écrites AVANT le filtre ci-dessus : à l'écran, #0a1a33 en haut et #1d3d66 en bas.
        // Une page qui a déjà son propre ciel (exercices-ds3.html) masque le voile : html.noel.noel.noel::before{display:none}
        '@media screen{html.noel:not([data-theme="dark"]){background:#fff url("' + ETOILES + '")}',
        'html[data-theme="dark"].noel{background:#0b0f18 url("' + ETOILES.replace(/%2300195E/g, '%23CEE7FF') + '")}',
        'html.noel body{background:transparent!important}',
        'html.noel::before{content:"";position:fixed;inset:0;z-index:9998;pointer-events:none;mix-blend-mode:multiply;background:linear-gradient(#F5E6D5,#E1C5AB)}',
        'html[data-theme="dark"].noel::before{mix-blend-mode:screen;background:linear-gradient(#241504,#4E3218)}}',
        'html[data-theme="dark"].matrix{filter:grayscale(1) sepia(1) hue-rotate(75deg) saturate(6) brightness(1.1);background:#000}',
        '.barre-effet{position:fixed;inset:0;pointer-events:none;z-index:9999}',
        '.barre-effet.feu{top:auto;height:4px;background:linear-gradient(90deg,transparent,#c41a00 20%,#ff6a00 60%,#fff1a0);box-shadow:0 0 12px #ff6a00}',
        '.barre-licence{all:initial;display:block;box-sizing:border-box;width:100%;max-width:1100px;margin:28px auto 12px;padding:0 16px;text-align:center;font:12.5px/1.5 Lexend,system-ui,sans-serif;color:#66708a}',
        '.barre-licence a{color:inherit;text-decoration:underline}',
        'html[data-theme="dark"] .barre-licence{color:#98a2b6}',
        '.barre-licence .lic-court{display:none}@media (max-width:600px){.barre-licence .lic-long{display:none}.barre-licence .lic-court{display:inline}}',
        '@media print{.barre-site,.barre-effet{display:none!important}html.barre-inverse,html.matrix,html.futur,html.halloween,html.noel{filter:none}}'
    ].join('');
    var style = document.createElement('style');
    style.textContent = css;
    (document.head || racine).appendChild(style);

    /* ---------- Thème ---------- */
    function sombre() { return lire(CLE_THEME) === 'dark'; }
    function appliquerTheme() {
        if (themeNatif()) return;                       // la page s'en charge
        racine.classList.toggle('barre-inverse', sombre() && !mode());
    }

    /* ---------- Modes Matrix / Retour vers le futur / Halloween ---------- */
    function mode() { var m = lire(CLE_MODE); return m === 'matrix' || m === 'futur' || (m === 'halloween' && HALLOWEEN_EN_LIGNE) || (m === 'noel' && NOEL) ? m : ''; }
    var pluie = null;
    function effets() {
        var m = mode();
        racine.classList.toggle('matrix', m === 'matrix');
        racine.classList.toggle('futur', m === 'futur');
        racine.classList.toggle('halloween', m === 'halloween');
        racine.classList.toggle('noel', m === 'noel');
        appliquerTheme();
        if (!document.body) return;
        document.querySelectorAll('.barre-effet').forEach(function (e) { e.remove(); });
        cancelAnimationFrame(pluie);
        if (m === 'futur') { var l = document.createElement('div'); l.className = 'barre-effet feu'; document.body.appendChild(l); }
        if (m === 'halloween' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // chauves-souris (blanches avant l'inversion du thème clair, noires en sombre natif)
            var cv = document.createElement('canvas'); cv.className = 'barre-effet'; cv.style.opacity = '.7';
            document.body.appendChild(cv);
            var cx = cv.getContext('2d'), vol, encre = themeNatif() && racine.getAttribute('data-theme') === 'dark' ? '#000' : '#fff';
            var nouvelle = function (partout) {
                var sens = Math.random() < .5 ? 1 : -1;
                return { x: partout ? Math.random() * innerWidth : (sens > 0 ? -30 : innerWidth + 30), y: Math.random() * innerHeight * .8,
                         s: 7 + Math.random() * 10, v: sens * (.6 + Math.random()), p: Math.random() * 6 };
            };
            var dimH = function () { cv.width = innerWidth; cv.height = innerHeight; vol = Array.from({ length: Math.max(3, Math.round(innerWidth / 220)) }, function () { return nouvelle(true); }); };
            dimH(); window.addEventListener('resize', dimH);
            (function image() {
                if (mode() !== 'halloween') return;
                pluie = requestAnimationFrame(image);
                cx.clearRect(0, 0, cv.width, cv.height); cx.fillStyle = encre;
                vol.forEach(function (b, i) {
                    b.x += b.v; b.p += .25;
                    if (b.x < -40 || b.x > innerWidth + 40) vol[i] = b = nouvelle(false);
                    var s = b.s, f = Math.sin(b.p) * s * .55;
                    cx.beginPath();
                    [1, -1].forEach(function (k) {
                        cx.moveTo(0 + b.x, b.y - s * .12);
                        cx.quadraticCurveTo(b.x + k * s * .5, b.y - s * .35 - f * .5, b.x + k * s, b.y - f);
                        cx.quadraticCurveTo(b.x + k * s * .6, b.y, b.x, b.y + s * .22);
                    });
                    cx.fill();
                });
            })();
        }
        if (m === 'noel' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // flocons (noirs avant l'inversion du thème clair, blancs en sombre natif)
            var cn = document.createElement('canvas'); cn.className = 'barre-effet'; cn.style.opacity = '.75';
            document.body.appendChild(cn);
            var cxn = cn.getContext('2d'), neige, blanc = themeNatif() && racine.getAttribute('data-theme') === 'dark' ? '#fff' : '#000';
            var flocon = function (partout) { return { x: Math.random() * innerWidth, y: partout ? Math.random() * innerHeight : -10, r: .8 + Math.random() * 2.2, v: .4 + Math.random(), o: Math.random() * 6 }; };
            var dimN = function () { cn.width = innerWidth; cn.height = innerHeight; neige = Array.from({ length: Math.min(160, Math.round(innerWidth * innerHeight / 9000)) }, function () { return flocon(true); }); };
            dimN(); window.addEventListener('resize', dimN);
            (function image(now) {
                if (mode() !== 'noel') return;
                pluie = requestAnimationFrame(image);
                cxn.clearRect(0, 0, cn.width, cn.height); cxn.fillStyle = blanc;
                neige.forEach(function (f, i) {
                    f.y += f.v; f.x += Math.sin((now || 0) / 1100 + f.o) * .3;
                    if (f.y > innerHeight + 5) neige[i] = f = flocon(false);
                    cxn.beginPath(); cxn.arc(f.x, f.y, f.r, 0, 6.283); cxn.fill();
                });
            })(0);
        }
        if (m === 'matrix' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            var c = document.createElement('canvas'); c.className = 'barre-effet'; c.style.opacity = '.35';
            document.body.appendChild(c);
            var ctx = c.getContext('2d'), t = 16, col, g, dernier = 0;
            var car = '0123456789+−×÷=≠≈<>≤≥±πΣ√∞∫Δθλφ∈ℝℕ%';
            var dim = function () { c.width = innerWidth; c.height = innerHeight; col = Math.ceil(innerWidth / t); g = Array.from({ length: col }, function () { return Math.random() * innerHeight / t; }); };
            dim(); window.addEventListener('resize', dim);
            (function image(now) {
                if (mode() !== 'matrix') return;
                pluie = requestAnimationFrame(image);
                if (now - dernier < 60) return; dernier = now;
                ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, 0, c.width, c.height);   // inversé par le filtre
                ctx.font = t + 'px monospace'; ctx.fillStyle = '#000';
                for (var i = 0; i < col; i++) {
                    ctx.fillText(car[Math.floor(Math.random() * car.length)], i * t, g[i] * t);
                    if (g[i] * t > c.height && Math.random() > .975) g[i] = 0;
                    g[i]++;
                }
            })(0);
        }
    }
    function basculer(m) { ecrire(CLE_MODE, mode() === m ? '' : m); effets(); }

    // tout de suite (avant l'affichage) pour éviter un flash
    effets();

    /* ---------- Barre ---------- */
    document.addEventListener('DOMContentLoaded', function () {
        var nav = document.createElement('nav');
        nav.className = 'barre-site';
        nav.setAttribute('aria-label', 'Navigation du site');
        nav.innerHTML =
            '<div class="b-logo"><span class="b-ligne">' +
            '<button type="button" data-m="" title="Site normal"></button>' +
            '<button type="button" data-m="matrix" title="Mode Matrix"></button>' +
            '<button type="button" data-m="futur" title="Mode BTTF (Back to the Future)"></button>' +
            (HALLOWEEN_EN_LIGNE ? '<button type="button" data-m="halloween" title="Mode Halloween"></button>' : '') +
            (NOEL ? '<button type="button" data-m="noel" title="Mode Noël"></button>' : '') + '</span>' +
            '<a href="' + base + 'index.html">Année 2026-2027 - Lycée Lebrun</a></div>' +
            '<ul><li><a href="' + base + 'index.html">Accueil</a></li>' +
            '<li><a href="' + base + 'espace-eleve/">Espace élève</a></li>' +
            '<li><button type="button" class="b-theme"></button></li></ul>';
        document.body.insertBefore(nav, document.body.firstChild);

        // mention de licence en bas de page (visible aussi à l'impression)
        if (!document.querySelector('footer')) {
            var lic = document.createElement('p');
            lic.className = 'barre-licence';
            lic.innerHTML = '<span class="lic-long">Hébergé avec GitHub Pages. </span>© 2026 Clémence Le Tousey<br><span class="lic-long">Documents sous licence </span><span class="lic-court">Licence </span><a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr" target="_blank" rel="license noopener">CC BY-NC-SA 4.0</a><span class="lic-long"> : réutilisation libre en citant l\'autrice et la source, sans usage commercial, et en partageant dans les mêmes conditions.</span>';
            document.body.appendChild(lic);
        }

        // pleine largeur et collée en haut, quelles que soient les marges de la page
        function caler() {
            nav.style.marginLeft = '0px'; nav.style.marginTop = '0px'; nav.style.marginBottom = '0px';
            nav.style.width = document.documentElement.clientWidth + 'px';
            var r = nav.getBoundingClientRect();
            nav.style.marginLeft = -r.left + 'px';
            nav.style.marginTop = -(r.top + window.scrollY) + 'px';
            nav.style.marginBottom = (r.top + window.scrollY) + 'px';   // rend l'espace pris sur la marge de la page
        }
        caler();
        window.addEventListener('resize', caler);

        nav.querySelectorAll('.b-ligne button').forEach(function (b) {
            b.onclick = function () { if (b.dataset.m) basculer(b.dataset.m); else { ecrire(CLE_MODE, ''); effets(); } };
        });
        var bt = nav.querySelector('.b-theme');
        function etiquette() {
            var s = themeNatif() ? racine.getAttribute('data-theme') === 'dark' : sombre();
            bt.textContent = s ? '☀ Clair' : '☾ Sombre';
        }
        bt.onclick = function () {
            var natif = document.getElementById('theme-toggle');
            if (themeNatif() && natif) natif.click();       // la page change et mémorise elle-même
            else {
                ecrire(CLE_THEME, sombre() ? 'light' : 'dark');
                appliquerTheme();
            }
            etiquette();
        };
        // le bouton propre à la page met aussi à jour l'étiquette
        var natif = document.getElementById('theme-toggle');
        if (natif) natif.addEventListener('click', function () { setTimeout(etiquette, 0); });
        etiquette();
        effets();
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mode()) { ecrire(CLE_MODE, ''); effets(); } });
    });


    /* ---------- Bouton « 📖 Vocabulaire » (vocabulaire.js, mots dans lexique.js) ---------- */
    var vocab = document.createElement('script');
    vocab.src = base + 'vocabulaire.js';
    (document.head || racine).appendChild(vocab);

    /* ---------- Outils communs (💬 signaler un problème, 🖍 surligneur, clavier maths) ---------- */
    if (!document.querySelector('script[src*="outils-page.js"]')) {
        var outils = document.createElement('script');
        outils.src = base + 'outils-page.js?v=20261212b';
        (document.head || racine).appendChild(outils);
    }
})();
