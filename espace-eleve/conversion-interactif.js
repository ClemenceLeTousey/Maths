/* ==========================================================================
   Espace professeure · onglet « Conversion en interactif »
   Transforme le PDF d'un cours à compléter en page « cours à compléter en ligne » (cours-gc.js).

   1. Lecture du PDF (pdf.js, chargé à la demande) : texte, positions, polices, liens.
      Les réponses sont repérées par leur COULEUR : dans la « Version complétée » (\Complet{…}),
      elles sont en vert #007d32 (couleur modifiable). Chaque page est rendue et les pixels
      sous chaque morceau de texte disent s'il est « réponse » ou « cours ».
      Sans réponses en couleur : les pointillés (……, ___) deviennent des trous vides.
   2. Reconstruction : parties (titres en cursive frcursive ou grands titres), cadres
      (Définition, Propriété, Exemple, Démo, À noter…), puces, liens vidéo, maths remises
      en $…$ à partir des polices CM (fractions, puissances, racines, vecteurs, ℕ ℤ ℚ ℝ…).
   3. Édition : tableau des trous (type de champ deviné, réponse affichée, réponse vérifiée),
      texte du cours avec des repères ⟦n⟧, aperçu avec le vrai moteur (clavier maths compris),
      téléchargement de la page à déposer dans <niveau>/cours/ et ligne à ajouter dans COURS
      (cours-gc.js). Le brouillon est gardé sur cet ordinateur (localStorage).
   ========================================================================== */
var ConversionInteractif = (function () {
    'use strict';
    var PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
    var CLE = 'conversion-interactif:brouillon';
    var CLE_SCAN = 'conversion-interactif:scan';   // images du scan de la version complétée, par cadre
    var scanCadres = {};
    var ECHELLE = 2.5;                 // rendu des pages pour lire les couleurs
    var demarre = false, pdfjsPret = null;
    var B = null;                      // brouillon : { meta, squelette, trous: {id: trou}, prochain }
    var pagesVues = [];                // miniatures (non gardées dans le brouillon)
    var $ = function (id) { return document.getElementById(id); };

    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
    function el(tag, classe, html) { var e = document.createElement(tag); if (classe) e.className = classe; if (html != null) e.innerHTML = html; return e; }
    function sauver() { try { localStorage.setItem(CLE, JSON.stringify(B)); } catch (e) { etat('⚠ Brouillon trop gros pour être gardé sur cet ordinateur.'); } }
    function lire() { try { return JSON.parse(localStorage.getItem(CLE)); } catch (e) { return null; } }
    function etat(t) { var e = $('cv-etat'); if (e) e.textContent = t || ''; }

    function chargerPdfjs() {
        if (pdfjsPret) return pdfjsPret;
        pdfjsPret = new Promise(function (ok, ko) {
            if (window.pdfjsLib) return ok(window.pdfjsLib);
            var s = document.createElement('script');
            s.src = PDFJS + 'pdf.min.js';
            s.onload = function () { pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; ok(pdfjsLib); };
            s.onerror = function () { pdfjsPret = null; ko(new Error('impossible de charger pdf.js (connexion ?)')); };
            document.head.appendChild(s);
        });
        return pdfjsPret;
    }

    /* =====================================================================
       1. LECTURE DU PDF
       ===================================================================== */
    function couleurRGB(hex) { var n = parseInt(String(hex).replace('#', ''), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }

    // classe les pixels sous un morceau de texte : true = couleur des réponses, false = autre encre, null = rien de lisible
    function classerCouleur(img, W, H, r, C) {
        var x0 = Math.max(0, Math.floor(r.x)), x1 = Math.min(W - 1, Math.ceil(r.x + r.w));
        var y0 = Math.max(0, Math.floor(r.y)), y1 = Math.min(H - 1, Math.ceil(r.y + r.h));
        if (x1 <= x0 || y1 <= y0) return null;
        // fond : le pixel le plus clair parmi quelques points du bord
        var bg = [255, 255, 255], lumBg = -1;
        [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [(x0 + x1) >> 1, y0], [(x0 + x1) >> 1, y1]].forEach(function (p) {
            var k = (p[1] * W + p[0]) * 4, l = img[k] * 0.299 + img[k + 1] * 0.587 + img[k + 2] * 0.114;
            if (l > lumBg) { lumBg = l; bg = [img[k], img[k + 1], img[k + 2]]; }
        });
        var e = [bg[0] - C[0], bg[1] - C[1], bg[2] - C[2]], ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
        if (ee < 900) return null;
        var rep = 0, encre = 0;
        for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
            var k = (y * W + x) * 4, p0 = img[k], p1 = img[k + 1], p2 = img[k + 2];
            var l = p0 * 0.299 + p1 * 0.587 + p2 * 0.114;
            if (l > lumBg - 70) continue;                       // pas assez d'encre (bord, anticrénelage)
            encre++;
            var d0 = bg[0] - p0, d1 = bg[1] - p1, d2 = bg[2] - p2;
            var a = (d0 * e[0] + d1 * e[1] + d2 * e[2]) / ee;
            if (a < 0.55 || a > 1.35) continue;
            var r0 = d0 - a * e[0], r1 = d1 - a * e[1], r2 = d2 - a * e[2];
            if (r0 * r0 + r1 * r1 + r2 * r2 < 400) rep++;
        }
        if (encre < 2) return null;
        return rep >= 0.5 * encre;
    }

    function nomPolice(page, id, styles) {
        try { var f = page.commonObjs.get(id); if (f && f.name) return f.name; } catch (e) {}
        return (styles[id] && styles[id].fontFamily) || '';
    }

    /* cadres vides (version à trous) : rectangles fermés (coins droits ou arrondis), tracés ou remplis,
       sans texte ni encre à l'intérieur. Renvoie des rectangles en points (repère de la page, y vers le bas). */
    function cadresVides(page, vp, img, W, H, items) {
        return page.getOperatorList().then(function (ol) {
            var OPS = pdfjsLib.OPS, U = pdfjsLib.Util, ctm = [1, 0, 0, 1, 0, 0], pile = [], cands = [];
            var PEINT = [OPS.stroke, OPS.closeStroke, OPS.fill, OPS.eoFill, OPS.fillStroke, OPS.eoFillStroke, OPS.closeFillStroke, OPS.closeEOFillStroke];
            function versToile(x, y) { var u = U.applyTransform([x, y], ctm); return U.applyTransform(u, vp.transform); }
            for (var i = 0; i < ol.fnArray.length; i++) {
                var fn = ol.fnArray[i], a = ol.argsArray[i];
                if (fn === OPS.save) pile.push(ctm.slice());
                else if (fn === OPS.restore) ctm = pile.pop() || [1, 0, 0, 1, 0, 0];
                else if (fn === OPS.transform) ctm = U.transform(ctm, a);
                else if (fn === OPS.paintFormXObjectBegin) { pile.push(ctm.slice()); if (a && a[0]) ctm = U.transform(ctm, a[0]); }
                else if (fn === OPS.paintFormXObjectEnd) ctm = pile.pop() || ctm;
                else if (fn === OPS.constructPath && PEINT.indexOf(ol.fnArray[i + 1]) >= 0) {
                    var ops = a[0], co = a[1], k = 0, sp = null, sous = [];
                    function fin() { if (sp) sous.push(sp); sp = null; }
                    ops.forEach(function (o) {
                        if (o === OPS.rectangle) {
                            fin();
                            var x = co[k], y = co[k + 1], w = co[k + 2], h = co[k + 3]; k += 4;
                            sous.push({ pts: [versToile(x, y), versToile(x + w, y), versToile(x + w, y + h), versToile(x, y + h)], rect: true });
                        } else if (o === OPS.moveTo) { fin(); sp = { pts: [versToile(co[k], co[k + 1])], lignes: 0, obliques: 0, courbes: 0 }; k += 2; }
                        else if (o === OPS.lineTo) {
                            var q = versToile(co[k], co[k + 1]); k += 2;
                            if (!sp) sp = { pts: [q], lignes: 0, obliques: 0, courbes: 0 };
                            var d = sp.pts[sp.pts.length - 1];
                            if (Math.abs(q[0] - d[0]) > 1.5 && Math.abs(q[1] - d[1]) > 1.5) sp.obliques++; else sp.lignes++;
                            sp.pts.push(q);
                        } else if (o === OPS.curveTo) { if (sp) { sp.courbes++; sp.pts.push(versToile(co[k + 4], co[k + 5])); } k += 6; }
                        else if (o === OPS.curveTo2 || o === OPS.curveTo3) { if (sp) { sp.courbes++; sp.pts.push(versToile(co[k + 2], co[k + 3])); } k += 4; }
                        else if (o === OPS.closePath) { if (sp) sp.ferme = true; }
                    });
                    fin();
                    sous.forEach(function (c) {
                        if (!c.rect) {
                            var p0 = c.pts[0], pn = c.pts[c.pts.length - 1];
                            var ferme = c.ferme || Math.abs(p0[0] - pn[0]) < 2 && Math.abs(p0[1] - pn[1]) < 2;
                            if (!ferme || c.obliques || c.lignes < 3 || c.lignes + c.courbes < 4) return;   // pas un rectangle (cercle, flèche, triangle…)
                        }
                        var xs = c.pts.map(function (p) { return p[0]; }), ys = c.pts.map(function (p) { return p[1]; });
                        cands.push({ x0: Math.min.apply(null, xs), x1: Math.max.apply(null, xs), y0: Math.min.apply(null, ys), y1: Math.max.apply(null, ys) });
                    });
                }
            }
            // taille plausible, intérieur vide
            var E = ECHELLE, garde = cands.filter(function (r) {
                var w = (r.x1 - r.x0) / E, h = (r.y1 - r.y0) / E;
                if (w < 14 || h < 9 || w > 0.95 * W / E || h > 0.5 * H / E) return false;
                if (items.some(function (it) { var cx = it.rect.x + it.rect.w / 2, cy = it.rect.y + it.rect.h / 2; return it.str.trim() && cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1; })) return false;
                var m = 4 + 0.06 * Math.min(r.x1 - r.x0, r.y1 - r.y0), encre = 0, total = 0;
                for (var y = Math.ceil(r.y0 + m); y < r.y1 - m; y += 2) for (var x = Math.ceil(r.x0 + m); x < r.x1 - m; x += 2) {
                    var k2 = (y * W + x) * 4; total++;
                    if (img[k2] * 0.299 + img[k2 + 1] * 0.587 + img[k2 + 2] * 0.114 < 200) encre++;
                }
                return total > 4 && encre <= 0.004 * total;
            });
            // doublons (bord + fond) et cadres imbriqués : on garde l'extérieur
            garde.sort(function (a, b) { return (b.x1 - b.x0) * (b.y1 - b.y0) - (a.x1 - a.x0) * (a.y1 - a.y0); });
            var res = [];
            garde.forEach(function (r) {
                if (res.some(function (o) { return r.x0 >= o.x0 - 3 && r.x1 <= o.x1 + 3 && r.y0 >= o.y0 - 3 && r.y1 <= o.y1 + 3; })) return;
                res.push(r);
            });
            return res.map(function (r) { return { x0: r.x0 / E, x1: r.x1 / E, y0: r.y0 / E, y1: r.y1 / E }; });
        }).catch(function () { return []; });
    }

    function lirePage(pdf, num, C, mode) {
        return pdf.getPage(num).then(function (page) {
            var vp = page.getViewport({ scale: ECHELLE });
            var cv = document.createElement('canvas');
            cv.width = Math.ceil(vp.width); cv.height = Math.ceil(vp.height);
            var ctx = cv.getContext('2d', { willReadFrequently: true });
            ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
            return page.render({ canvasContext: ctx, viewport: vp }).promise.then(function () {
                return Promise.all([page.getTextContent({ disableCombineTextItems: true, disableNormalization: true }), page.getAnnotations()]);
            }).then(function (r) {
                var tc = r[0], annots = r[1];
                var img = ctx.getImageData(0, 0, cv.width, cv.height).data;
                var hPt = vp.height / ECHELLE, lPt = vp.width / ECHELLE;
                var items = [];
                tc.items.forEach(function (it, rang) {
                    if (it.str == null) return;
                    var police = nomPolice(page, it.fontName, tc.styles).replace(/^[A-Z]{6}\+/, '');
                    if (it.str === '' && !/CMEX/i.test(police)) return;
                    var tx = pdfjsLib.Util.transform(vp.transform, it.transform);
                    var fh = Math.hypot(tx[2], tx[3]) || Math.hypot(tx[0], tx[1]);
                    if (!fh) return;
                    if (Math.abs(tx[1]) > 0.01 * fh) {            // texte tourné (étiquette « Démo » des cadres) : gardé comme repère
                        if (it.str.trim()) items.push({ page: num, rang: rang, str: it.str.trim(), police: police, x: tx[4] / ECHELLE, y: tx[5] / ECHELLE, s: fh / ECHELLE, w: 0, rep: false, tourne: true, rect: { x: tx[4], y: tx[5], w: 1, h: 1 } });
                        return;
                    }
                    var w = it.width * ECHELLE;
                    var str = it.str.replace(/\u00a0/g, ' ');
                    // pdf.js regroupe les mots d'une même police : un morceau par mot, pour lire la couleur de chacun
                    var mots = /\S\s+\S/.test(str) ? str.split(/(\s+)/).filter(Boolean) : [str], x = tx[4];
                    mots.forEach(function (m) {
                        var wm = mots.length > 1 ? w * m.length / str.length : w;
                        var rect = { x: x, y: tx[5] - 0.78 * fh, w: Math.max(wm, 1), h: fh };
                        items.push({
                            page: num, rang: rang, str: m, police: police,
                            x: x / ECHELLE, y: tx[5] / ECHELLE, s: fh / ECHELLE, w: wm / ECHELLE,
                            rep: /^\s+$/.test(m) ? null : classerCouleur(img, cv.width, cv.height, rect, C),
                            rect: rect
                        });
                        x += wm;
                    });
                });
                var liens = annots.filter(function (a) { return a.subtype === 'Link' && a.url; }).map(function (a) {
                    var p1 = vp.convertToViewportPoint(a.rect[0], a.rect[1]), p2 = vp.convertToViewportPoint(a.rect[2], a.rect[3]);
                    return { url: a.url, x0: Math.min(p1[0], p2[0]) / ECHELLE - 2, x1: Math.max(p1[0], p2[0]) / ECHELLE + 2,
                        y0: Math.min(p1[1], p2[1]) / ECHELLE - 2, y1: Math.max(p1[1], p2[1]) / ECHELLE + 2 };
                });
                // miniature (largeur 560 px) pour vérifier les trous repérés
                var mini = document.createElement('canvas'), k = 560 / cv.width;
                mini.width = 560; mini.height = Math.round(cv.height * k);
                mini.getContext('2d').drawImage(cv, 0, 0, mini.width, mini.height);
                var res = { num: num, h: hPt, l: lPt, items: items, liens: liens, mini: mini, k: k, cadres: [] };
                if (mode !== 'trous') { page.cleanup(); return res; }
                return cadresVides(page, vp, img, cv.width, cv.height, items).then(function (c) { res.cadres = c; page.cleanup(); return res; });
            });
        });
    }

    /* ---------- version élève + version prof : les réponses = les mots en plus dans la version prof ----------
       Comparaison mot à mot dans l'ordre du fichier (plus longue sous-suite commune) : insensible aux décalages
       de mise en page provoqués par les réponses. Marque it.rep sur les éléments du PDF prof. */
    function cleMot(t) { return String(t).normalize('NFC').replace(/\s+/g, '').replace(/[−–]/g, '-'); }
    function marquerDifferences(pagesEleve, pagesProf) {
        // long document : comparaison page à page (mémoire de la table)
        var nbE = 0, nbP = 0;
        pagesEleve.forEach(function (p) { nbE += p.items.length; }); pagesProf.forEach(function (p) { nbP += p.items.length; });
        if (nbE * nbP > 6e6 && pagesEleve.length > 1) {
            var tot = { communs: 0, ajouts: 0, eleve: 0 };
            pagesProf.forEach(function (p, k) {
                var r = marquerDifferences(pagesEleve[k] ? [pagesEleve[k]] : [], [p]);
                tot.communs += r.communs; tot.ajouts += r.ajouts; tot.eleve += r.eleve;
            });
            return tot;
        }
        var A = [], P = [];
        pagesEleve.forEach(function (p) { p.items.forEach(function (it) { if (it.str.trim() && !it.tourne) A.push(cleMot(it.str)); }); });
        pagesProf.forEach(function (p) { p.items.forEach(function (it) { if (it.str.trim() && !it.tourne) P.push(it); else if (!it.str.trim()) it.rep = null; else it.rep = false; }); });
        var n = A.length, m = P.length, cles = P.map(function (it) { return cleMot(it.str); });
        // Alignement : d'abord le plus de mots communs (1000 points chacun), puis le moins de BLOCS ajoutés
        // (-1 par bloc ouvert) et le moins de mots élève sautés (-1 chacun). Deux tables : M (le pas précédent
        // n'était pas un ajout) et G (on est dans un bloc ajouté : continuer ne coûte rien). Calcul depuis la fin.
        var W = m + 1, M = new Int32Array((n + 1) * W), G = new Int32Array((n + 1) * W), i, j, k;
        for (j = 0; j <= m; j++) { M[n * W + j] = j < m ? -1 : 0; G[n * W + j] = 0; }
        for (i = 0; i < n; i++) { M[i * W + m] = -(n - i); G[i * W + m] = -(n - i); }
        for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) {
            k = i * W + j;
            var eg = A[i] === cles[j] ? 1000 + M[k + W + 1] : -2147483647;
            var saut = M[k + W] - 1, ajout = G[k + 1];
            var base = eg > saut ? eg : saut;
            M[k] = base > ajout - 1 ? base : ajout - 1;
            G[k] = base > ajout ? base : ajout;
        }
        // parcours depuis (0, 0) dans l'état M
        i = 0; j = 0;
        var commun = 0, dansAjout = false;
        while (j < m) {
            k = i * W + j;
            var cible = dansAjout ? G[k] : M[k];
            if (i < n && A[i] === cles[j] && 1000 + M[k + W + 1] === cible) { P[j].rep = false; i++; j++; commun++; dansAjout = false; }
            else if (i < n && M[k + W] - 1 === cible) { i++; dansAjout = false; }
            else { P[j].rep = true; j++; dansAjout = true; }
        }
        return { communs: commun, ajouts: m - commun, eleve: n };
    }

    /* =====================================================================
       2. RECONSTRUCTION
       ===================================================================== */
    var POLICE_MATHS = /^(CMMI|CMSY|CMEX|CMR\d|CMBX\d|MSBM|MSAM|LMMathItalic|LMMathSymbols|LMMathExtension|rsfs|eufm|stmary|Asana|STIX|Cambria|LatinModernMath|TeXGyre.*Math|NewCMMath|Fira.*Math)/i;
    var POLICE_DECO = /^frc/i;                      // frcursive : titres de parties
    var POLICE_ICONES = /FontAwesome|bbding|pifont|dingbat|Wingding|ZapfDingbats|marvosym/i;
    var DECO_PARASITES = /[`´ˇ˚˘˙‹›“”¨¯˜˝¸˛‰ˆﬁﬂﬀﬃ]/g;
    var FIN_MOT = '(?![A-Za-zÀ-ÖØ-öø-ÿ])';
    var CADRES = [
        [new RegExp('^(Définitions?|Vocabulaire|Notations?)' + FIN_MOT, 'i'), 'dfn'],
        [new RegExp('^(Propriétés?|Théorèmes?|Corollaire|Lemme|Conséquence|Formules?)' + FIN_MOT, 'i'), 'prp'],
        [new RegExp('^(Exemples?|Application|Exercices?|Situation|Méthodes?|Activité)' + FIN_MOT, 'i'), 'exemple'],
        [new RegExp('^(Démo(nstration)?)' + FIN_MOT, 'i'), 'dem'],
        [new RegExp('^(À noter|A noter|Remarques?|Rappels?|Attention|Conseil|Astuce)' + FIN_MOT, 'i'), 'noter']
    ];
    var GRECS = { 'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'ε': 'varepsilon', 'θ': 'theta', 'λ': 'lambda', 'μ': 'mu', 'σ': 'sigma', 'φ': 'varphi', 'ω': 'omega', 'Δ': 'Delta', 'Ω': 'Omega' };
    var SYMB_TEX = [
        [/ℕ/g, '\\N '], [/ℤ/g, '\\Z '], [/ℚ/g, '\\Q '], [/ℝ/g, '\\R '], [/⟺/g, '\\Longleftrightarrow '], [/⟹/g, '\\Longrightarrow '], [/7\s*−→/g, '\\mapsto '], [/̸\s*=/g, '\\neq '], [/≠/g, '\\neq '], [/\/\s*∈/g, '\\notin '], [/∉/g, '\\notin '],
        [/⇐\s*⇒/g, '\\Longleftrightarrow '], [/=\s*⇒/g, '\\Longrightarrow '], [/⟺/g, '\\Longleftrightarrow '], [/⇔/g, '\\Leftrightarrow '], [/⇒|⟹/g, '\\Rightarrow '],
        [/−/g, '-'], [/×/g, '\\times '], [/÷/g, '\\div '], [/∈/g, '\\in '], [/⊂/g, '\\subset '], [/⊄/g, '\\not\\subset '],
        [/≤|⩽/g, '\\leqslant '], [/≥|⩾/g, '\\geqslant '], [/∞/g, '\\infty '], [/∪/g, '\\cup '], [/∩/g, '\\cap '], [/∅/g, '\\emptyset '],
        [/≈/g, '\\approx '], [/±/g, '\\pm '], [/·/g, '\\cdot '], [/∗/g, '*'], [/′/g, "'"], [/π/g, '\\pi '],
        [/\{/g, '\\{'], [/\}/g, '\\}'], [/%/g, '\\%'], [/(\.\s?){2}\./g, '\\dots '], [/…/g, '\\dots '],
        [/(\d),(?=\d)/g, '$1{,}'], [/[αβγδεθλμσφωΔΩ]/g, function (c) { return '\\' + GRECS[c] + ' '; }],
        [/⃗\s*ı/g, '\\vec\\imath '], [/⃗\s*ȷ/g, '\\vec\\jmath '], [/⃗\s*(\w)/g, '\\vec{$1}'], [/⃗/g, '\\vec\\jmath '], [/⦅/g, '('], [/⦆/g, ')'],
        [/\b(det|cos|sin|tan|ln|exp|max|min)\b/g, '\\$1 ']
    ];
    var SYMB_TEXTE = [[/7\s*−→/g, '↦'], [/̸\s*=/g, '≠'], [/⦅/g, '('], [/⦆/g, ')'], [/\/\s*∈/g, '∉'], [/⇐\s*⇒/g, '⟺'], [/=\s*⇒/g, '⟹'], [/⃗\s*(\w)/g, '$1'], [/(\.\s?){2}\./g, '…']];
    var DOUBLES = { N: 'ℕ', Z: 'ℤ', D: '𝔻', Q: 'ℚ', R: 'ℝ', C: 'ℂ' };

    // police CMEX (grands délimiteurs) : code TeX ou Unicode -> ⦅ ⦆ (parenthèses, vecteurs colonnes), [ ] \{ \} |
    var CMEX = '()[]⌊⌋⌈⌉{}⟨⟩|‖/\\' + '()()[]⌊⌋⌈⌉{}⟨⟩/\\' + '()[]⌊⌋⌈⌉{}⟨⟩/\\/\\' + '⎛⎞⎡⎤⎣⎦⎢⎥⎧⎫⎩⎭⎨⎬⎪⎪' + '⎝⎠⎜⎟';
    function delimiteur(str) {
        var c = String(str || '').replace(/\s+$/, '').charAt(0) || (str ? str.charAt(0) : '');
        if (!c) return '?';
        var k = c.charCodeAt(0);
        if (k < CMEX.length && !/[()\[\]{}|]/.test(c) || c === ' ' || c === '!') c = CMEX.charAt(k) || c;
        if (/[(⎛⎜⎝]/.test(c)) return '⦅';
        if (/[)⎞⎟⎠]/.test(c)) return '⦆';
        if (/[\[⎡⎢⎣]/.test(c)) return '[';
        if (/[\]⎤⎥⎦]/.test(c)) return ']';
        if (/[{⎧⎨⎩]/.test(c)) return '{';
        if (/[}⎫⎬⎭]/.test(c)) return '}';
        if (/[|‖]/.test(c)) return '|';
        if (/[⟨]/.test(c)) return '⟨';
        if (/[⟩]/.test(c)) return '⟩';
        if (/[⌊⌋⌈⌉/\\]/.test(c)) return c;
        return '';
    }
    // maths : polices CM/AMS ; en Grands Caractères (maths en Helvetica), une lettre seule en italique
    function estMaths(it) {
        if (!it.str) return false;
        if (/^[⦅⦆]$/.test(it.str)) return true;
        if (POLICE_MATHS.test(it.police)) return !/^\s*$/.test(it.str);
        return /Oblique|Italic|-It$/i.test(it.police) && /^\s*[a-zA-Z]\s*$/.test(it.str);
    }
    function estGras(it) { return /Bold|BX|Black|Heavy|Semibold|-B$/i.test(it.police) && !estMaths(it); }
    function estItalique(it) { return /Oblique|Italic|-It$/i.test(it.police) && !estMaths(it); }

    function texItem(it) {
        var t = it.str;
        if (/MSBM/i.test(it.police)) t = t.replace(/[NZDQRC]/g, function (c) { return '\\' + c + ' '; });
        SYMB_TEX.forEach(function (r) { t = t.replace(r[0], r[1]); });
        return t.replace(/\s+/g, ' ');
    }
    function texteItem(it) {
        var t = it.str;
        if (/MSBM/i.test(it.police)) t = t.replace(/[NZDQRC]/g, function (c) { return DOUBLES[c]; });
        SYMB_TEXTE.forEach(function (r) { t = t.replace(r[0], r[1]); });
        return t;
    }

    // une suite d'éléments mathématiques d'une même ligne -> { tex, brut }
    function convertirMaths(liste, base, taille) {
        var tex = '', brut = '', i = 0;
        liste = liste.slice();
        function rel(it) { return (it.y - base) / taille; }
        function petit(it) { return it.s < 0.85 * taille; }
        function morceau(its) {
            if (!its.length) return { tex: '', brut: '' };
            var t = Math.max.apply(null, its.map(function (x) { return x.s; }));
            return convertirMaths(its, baseMilieu(its, t), t);
        }
        while (i < liste.length) {
            var it = liste[i], d = rel(it);
            // grande parenthèse (CMEX) : coordonnées en colonne -> pmatrix
            if (it.str === '⦅') {
                var j = i + 1, dedans = [];
                while (j < liste.length && liste[j].str !== '⦆') dedans.push(liste[j++]);
                if (j < liste.length) {
                    var lignes = [];
                    dedans.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (x) {
                        var l = lignes.filter(function (L) { return Math.abs(L.y - x.y) < 0.4 * taille; })[0];
                        if (l) l.its.push(x); else lignes.push({ y: x.y, its: [x] });
                    });
                    var parts = lignes.map(function (L) { return morceau(L.its.sort(function (a, b) { return a.x - b.x; })); });
                    tex += lignes.length > 1 ? '\\begin{pmatrix}' + parts.map(function (p) { return p.tex; }).join('\\\\') + '\\end{pmatrix}' : '\\left(' + (parts[0] ? parts[0].tex : '') + '\\right)';
                    brut += '(' + parts.map(function (p) { return p.brut; }).join(';') + ')';
                    i = j + 1; continue;
                }
                i++; continue;
            }
            if (it.str === '⦆') { tex += ')'; brut += ')'; i++; continue; }
            // vecteur : flèche −→ au-dessus du nom
            if (/^\s*−→\s*$|^\s*→\s*$/.test(it.str) && liste[i + 1]) {
                var nom = liste[i + 1].str.trim().replace(/[).,;:]+$/, '');
                tex += '\\overrightarrow{' + nom + '}'; brut += nom; i += 2; continue;
            }
            // racine : √ puis le radicande
            if (/^\s*√\s*$/.test(it.str) && liste[i + 1]) {
                var suite = liste[i + 1], m = /^([\w,.]+)([\s\S]*)$/.exec(suite.str);
                if (m) {
                    var reste = { str: m[2], police: suite.police, y: suite.y, s: suite.s, x: suite.x };
                    tex += '\\sqrt{' + texItem({ str: m[1], police: suite.police }) + '}' + (m[2] ? texItem(reste) : '');
                    brut += '√' + m[1] + (m[2] ? texteItem(reste) : '');
                    i += 2; continue;
                }
            }
            // fraction : numérateur au-dessus, puis dénominateur au-dessous (qui chevauche en x)
            if (!petit(it) && d < -0.2) {
                var num = [], j2 = i;
                while (j2 < liste.length && rel(liste[j2]) < -0.2) num.push(liste[j2++]);
                var den = [], nx0 = num[0].x, nx1 = Math.max.apply(null, num.map(function (x) { return x.x + x.w; }));
                while (j2 < liste.length && rel(liste[j2]) > 0.2 && liste[j2].x < nx1 + 0.5 * taille && liste[j2].x + liste[j2].w > nx0 - 0.5 * taille) den.push(liste[j2++]);
                if (den.length) {
                    // « 3 = » : la fin du dernier morceau du dénominateur revient sur la ligne
                    var dd = den[den.length - 1], md = /^(\S+?)(\s+\S[\s\S]*)$/.exec(dd.str);
                    if (md) { den[den.length - 1] = copie(dd, md[1]); liste.splice(j2, 0, copie(dd, md[2])); liste[j2].y = base; liste[j2].x += dd.w / 2; }
                    var pn = morceau(num), pd = morceau(den);
                    var simple = /^-?[\w,.√π]+(\^[\w()-]+)?$/;
                    tex += '\\dfrac{' + pn.tex.trim() + '}{' + pd.tex.trim() + '}';
                    brut += (simple.test(pn.brut.trim()) ? pn.brut.trim() : '(' + pn.brut.trim() + ')') + '/' + (simple.test(pd.brut.trim()) ? pd.brut.trim() : '(' + pd.brut.trim() + ')');
                    i = j2; continue;
                }
            }
            // exposant / indice
            if (petit(it) && Math.abs(d) > 0.05) {
                var grp = [it], k = i + 1;
                while (k < liste.length && petit(liste[k]) && Math.sign(rel(liste[k])) === Math.sign(d) && Math.abs(rel(liste[k])) > 0.05) grp.push(liste[k++]);
                var t = grp.map(texItem).join('').trim(), b = grp.map(texteItem).join('').trim().replace(/−/g, '-');
                if (d < 0 && /^['′]+$/.test(t)) { tex += t.replace(/′/g, "'"); brut += "'"; }
                else if (d < 0) { tex += '^{' + t + '}'; brut += '^' + (b.length > 1 ? '(' + b + ')' : b); }
                else { tex += '_{' + t + '}'; brut += b; }
                i = k; continue;
            }
            tex += texItem(it);
            brut += texteItem(it);
            i++;
        }
        tex = tex.replace(/\/\s*\\in\b\s*/g, '\\notin ').replace(/⟨/g, '\\langle ').replace(/⟩/g, '\\rangle '); brut = brut.replace(/\/\s*∈/g, '∉').replace(/−/g, '-');
        return { tex: tex.replace(/̸\s*=/g, '\\neq ').replace(/̸/g, '\\not ').replace(/\s+/g, ' '), brut: brut.replace(/̸\s*=/g, '≠').replace(/̸/g, '').replace(/\s+/g, ' ') };
    }
    // ligne de base d'une suite de maths : la ligne du milieu (fraction = numérateur / ligne / dénominateur)
    function baseMilieu(its, taille) {
        var ys = its.filter(function (x) { return x.s >= 0.85 * taille && !/^[⦅⦆]$/.test(x.str); }).map(function (x) { return x.y; }).sort(function (a, b) { return a - b; });
        if (!ys.length) return its[0].y;
        var groupes = [];
        ys.forEach(function (y) { var g = groupes[groupes.length - 1]; if (g && y - g[g.length - 1] < 0.18 * taille) g.push(y); else groupes.push([y]); });
        var moy = groupes.map(function (g) { return g.reduce(function (a, b) { return a + b; }, 0) / g.length; });
        return moy.length % 2 ? moy[(moy.length - 1) / 2] : (moy[moy.length / 2 - 1] + moy[moy.length / 2]) / 2;
    }

    function nettoyerDeco(s) { return s.replace(/ﬄ/g, ' ').replace(DECO_PARASITES, '').replace(/\s+/g, ' ').replace(/\s+([’'])/g, '$1').trim(); }

    // regroupe les éléments (ordre du flux) en lignes ; les exposants, indices, fractions restent dans la ligne
    // l'un des deux éléments a son centre au-dessus / au-dessous de l'autre (espaces de tête ignorés)
    function bornes(it) { var n = it.str.length || 1, t = it.str.length - it.str.replace(/^\s+/, '').length; return [it.x + it.w * t / n, it.x + it.w]; }
    function centresAlignes(a, b) {
        var A = bornes(a), Bb = bornes(b), ca = (A[0] + A[1]) / 2, cb = (Bb[0] + Bb[1]) / 2;
        return ca > Bb[0] - 1 && ca < Bb[1] + 1 || cb > A[0] - 1 && cb < A[1] + 1;
    }
    function construireLignes(items) {
        var lignes = [], cur = null, basesTexte = {};
        items.forEach(function (it) { if (it.tardif && !estMaths(it) && it.str.trim()) (basesTexte[it.page] = basesTexte[it.page] || []).push(it.y); });
        items.forEach(function (it) {
            // page Pages/Word : une formule posée sur la ligne de base d'une ligne de texte commence (ou rejoint) cette ligne
            var surTexte = it.tardif && cur && cur.page === it.page && (basesTexte[it.page] || []).some(function (b) { return Math.abs(b - it.y) < 0.15 * it.s && Math.abs(b - cur.items[cur.items.length - 1].y) > 0.5 * it.s; });
            if (cur && cur.page === it.page && !it.tourne && !cur.tourne && !surTexte) {
                var der = cur.items[cur.items.length - 1];
                var ref = Math.max(cur.s, it.s), dy = it.y - der.y;
                var x1 = Math.max.apply(null, cur.items.map(function (x) { return x.x + x.w; }));
                var memeBase = Math.abs(dy) < 0.3 * ref && it.x > der.x - 2 * ref && it.x < der.x + der.w + (it.cadre || der.cadre ? 30 : 8) * ref;
                var decale = Math.abs(it.y - cur.y) < 1.7 * ref && it.x < x1 + 1.5 * ref
                    && (it.x > der.x - 1.5 * ref || cur.groupeX !== null && it.x > cur.groupeX - 1.5 * ref)
                    && (estMaths(it) || estMaths(der) || it.s < 0.85 * cur.s || der.s < 0.85 * cur.s);
                if (memeBase || decale) {
                    cur.items.push(it);
                    if (!/^[⦅⦆\s]*$/.test(it.str)) {
                        cur.x0 = Math.min(cur.x0, it.x);
                        // début du groupe décalé en cours (numérateur, ligne d'une colonne…)
                        if (Math.abs(it.y - cur.y) > 0.25 * ref) { if (cur.groupeX === null) cur.groupeX = it.x; } else cur.groupeX = null;
                    }
                    return;
                }
            }
            cur = { page: it.page, items: [it], y: it.y, s: it.s, x0: it.x, tourne: !!it.tourne, groupeX: null };
            lignes.push(cur);
        });
        lignes.forEach(statsLigne);
        lignes = rattacherOrphelines(lignes);
        lignes.forEach(statsLigne);
        return lignes;
    }

    /* PDF exportés par Pages / Word : les formules (et parfois l'en-tête) sont écrites à la FIN de la page.
       - une ligne qui tombe à la hauteur d'une ligne déjà lue, dans son étendue, y est réinsérée selon x ;
       - une ligne située au-dessus de tout ce qui a été lu sur la page remonte en tête de page. */
    function rattacherOrphelines(lignes) {
        var res = [];
        lignes.forEach(function (L) {
            if (L.tourne) { res.push(L); return; }
            var hote = null;
            for (var q = res.length - 1; q >= 0 && res[q].page === L.page; q--) {
                var M = res[q], ref = Math.max(M.s, L.s);
                if (M.tourne) continue;
                var dans = L.x0 >= M.x0 - 0.5 * ref && L.x0 <= M.x1 + 0.5 * ref || L.x1 <= M.x0 + ref && L.x1 >= M.x0 - 2 * ref;
                var court = M.texte.trim().length <= 3 && L.x0 > M.x0 && L.x0 < M.x1 + 4 * ref;      // puce « • » seule
                if (Math.abs(M.y - L.y) < 0.45 * ref && (dans || court)) { hote = M; break; }
            }
            if (!hote) { res.push(L); return; }
            // insertion par paquets (éléments qui se suivent), à leur place horizontale
            var paquets = [], cur = null, origine = hote.items.slice();
            L.items.filter(function (it) { return it.str.trim() || it.vide; }).forEach(function (it) {
                var d = cur && cur[cur.length - 1];
                var entre = d && origine.some(function (h) { return h.str.trim() && h.x > Math.min(d.x, it.x) + 0.5 && h.x < Math.max(d.x, it.x) - 0.5; });
                if (d && !entre && it.x >= d.x - 2 * it.s && it.x <= d.x + d.w + 1.5 * it.s) cur.push(it); else { cur = [it]; paquets.push(cur); }
            });
            paquets.forEach(function (pq) {
                var x = Math.min.apply(null, pq.map(function (it) { return it.x; }));
                var k = 0;
                while (k < hote.items.length && hote.items[k].x <= x + 0.01) k++;
                Array.prototype.splice.apply(hote.items, [k, 0].concat(pq));
            });
            statsLigne(hote);
        });
        // en-tête écrit en fin de page : remonte avant la première ligne de la page
        var sortie = [], vus = {};
        res.forEach(function (L) {
            var v = vus[L.page] || (vus[L.page] = { debut: sortie.length, n: 0, ymin: Infinity, ymax: -Infinity, places: 0 });
            // page Pages/Word : ligne arrivée en retard -> replacée à sa hauteur parmi les lignes déjà lues
            if (L.items.some(function (it) { return it.tardif; }) && v.n >= 1 && L.y < v.ymax - 3 * L.s && !L.tourne) {
                var k = v.debut;
                while (k < sortie.length && !(sortie[k].y > L.y + 0.3 * L.s)) k++;
                sortie.splice(k, 0, L); return;
            }
            v.ymax = Math.max(v.ymax, L.y);
            if (v.n >= 2 && L.y < v.ymin - L.s && !L.tourne) { sortie.splice(v.debut + v.places, 0, L); v.places++; return; }
            sortie.push(L); v.n++; v.ymin = Math.min(v.ymin, L.y);
        });
        return sortie;
    }

    function statsLigne(L) {
        (function () {
            // ligne de base : celle qui porte le plus de caractères
            var poids = {};
            L.items.forEach(function (it) { var c = Math.round(it.y * 2) / 2; poids[c] = (poids[c] || 0) + it.str.trim().length * it.s; });
            var best = null; Object.keys(poids).forEach(function (c) { if (best === null || poids[c] > poids[best]) best = c; });
            L.y = Number(best);
            // ligne faite seulement de maths (fraction seule…) : ligne du milieu
            var pleinsL = L.items.filter(function (it) { return it.str.trim() && !/^[⦅⦆]$/.test(it.str); });
            if (pleinsL.length >= 2 && pleinsL.every(estMaths)) L.y = baseMilieu(pleinsL, Math.max.apply(null, pleinsL.map(function (it) { return it.s; })));
            L.s = Math.max.apply(null, L.items.filter(function (it) { return Math.abs(it.y - L.y) < 0.3 * it.s; }).map(function (it) { return it.s; }).concat([L.items[0].s]));
            L.x0 = Math.min.apply(null, L.items.map(function (it) { return it.x; }));
            L.x1 = Math.max.apply(null, L.items.map(function (it) { return it.x + it.w; }));
            L.texte = L.items.map(function (it) { return it.str; }).join('');
            L.deco = L.items.some(function (it) { return POLICE_DECO.test(it.police); }) || (L.texte.match(DECO_PARASITES) || []).length >= 4;
        })();
    }

    function analyser(pages, meta) {
        // éléments du flux, sans les icônes ni le pied de page
        var tous = [];
        pages.forEach(function (p) {
            var precY = null, ouverts = 0;
            p.items.forEach(function (it, k) {
                if (POLICE_ICONES.test(it.police)) return;
                if (!POLICE_DECO.test(it.police)) it.str = it.str.replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/ﬀ/g, 'ff').replace(/ﬃ/g, 'ffi').replace(/ﬄ/g, 'ffl');
                if (/CMEX/i.test(it.police)) {
                    // grands délimiteurs : leur « ligne de base » est en haut du symbole
                    it.str = delimiteur(it.str);
                    if (it.str === '?') it.str = ouverts > 0 ? '⦆' : '⦅';        // glyphe illisible : on alterne
                    if (!it.str) return;
                    var der = tous[tous.length - 1];
                    if (der && der.page === p.num && /CMEX/i.test(der.police) && der.str === it.str && Math.abs(der.x - it.x) < 0.6 * it.s) return;   // morceaux d'un même délimiteur
                    if (it.str === '⦅') ouverts++; else if (it.str === '⦆') ouverts = Math.max(0, ouverts - 1);
                    // hauteur : celle de l'élément qui suit (contenu ou suite de la ligne), sinon du précédent
                    var suiv = null;
                    for (var q = k + 1; q < p.items.length; q++) if (p.items[q].str.trim() && !/CMEX/i.test(p.items[q].police)) { suiv = p.items[q]; break; }
                    if (suiv && Math.abs(suiv.x - it.x) < 3 * it.s && Math.abs(suiv.y - it.y) < 3 * it.s) it.y = suiv.y; else if (precY !== null) it.y = precY;
                }
                if (/^[\s-\u0000-\u001f]*$/.test(it.str) && !/^ +$/.test(it.str)) return;
                if (it.y > p.h * 0.935 && !it.tourne) return;          // pied de page
                it.pageH = p.h;
                if (!it.tourne && !/^\s*$/.test(it.str)) precY = it.y;
                tous.push(it);
            });
        });
        // pages exportées par Pages / Word : les formules arrivent après le texte situé plus bas qu'elles
        pages.forEach(function (p) {
            var ici = tous.filter(function (it) { return it.page === p.num && it.str.trim(); }), yMaxTexte = -Infinity, tard = 0, maths = 0;
            ici.forEach(function (it) {
                if (estMaths(it)) { maths++; if (yMaxTexte > it.y + 2 * it.s) tard++; }
                else yMaxTexte = Math.max(yMaxTexte, it.y);
            });
            if (maths >= 5 && tard >= 0.5 * maths) ici.forEach(function (it) { it.tardif = true; });
        });

        // taille du texte courant
        var tailles = []; tous.forEach(function (it) { for (var k = 0; k < Math.min(it.str.length, 40); k++) tailles.push(it.s); });
        tailles.sort(function (a, b) { return a - b; });
        var corps = tailles[Math.floor(tailles.length / 2)] || 10;

        // réponses : version complétée = en couleur ; version à trous = cadres vides, pointillés (sinon blancs)
        var mode = meta.mode || 'complete';
        var enCouleur = (mode === 'complete' || mode === 'deux') && tous.some(function (it) { return it.rep === true; });
        meta.reperage = enCouleur ? (mode === 'deux' ? 'difference' : 'couleur') : '';
        if (!enCouleur) {
            var nbPointilles = 0;
            tous.forEach(function (it) {
                if (/(\.\s?){4,}|…{2,}|_{3,}/.test(it.str)) { it.rep = true; it.vide = true; it.str = ''; nbPointilles++; } else if (it.rep !== null) it.rep = false;
            });
            var nbCadres = 0;
            if (mode === 'trous') { var r0 = ajouterCadres(tous, pages, corps); tous = r0.tous; nbCadres = r0.n; }
            meta.reperage = nbCadres ? 'cadres' : nbPointilles ? 'pointilles' : mode === 'trous' ? 'blancs' : 'rien';
            if (mode === 'trous' && !nbCadres && !nbPointilles) tous = ajouterBlancs(tous, pages, corps);
        }
        // éléments sans encre (espaces) : réponse si entourés de réponses
        tous.forEach(function (it, i) {
            if (it.rep !== null && it.rep !== undefined) return;
            var a = null, b = null, k;
            for (k = i - 1; k >= 0 && tous[k].page === it.page; k--) if (tous[k].rep !== null) { a = tous[k].rep; break; }
            for (k = i + 1; k < tous.length && tous[k].page === it.page; k++) if (tous[k].rep !== null) { b = tous[k].rep; break; }
            it.rep = a === true && b === true;
        });
        // liens (vidéos) : les éléments dans un lien sont retirés du texte et remplacés par le lien
        var liensVus = {};
        tous.forEach(function (it) {
            var p = pages[it.page - 1];
            var l = p.liens.filter(function (L) { var cx = it.x + it.w / 2, cy = it.y - it.s / 3; return cx > L.x0 && cx < L.x1 && cy > L.y0 && cy < L.y1; })[0];
            if (!l) return;
            it.lien = l;
            l.texte = ((l.texte || '') + ' ' + it.str).replace(/\s+/g, ' ');
            if (!liensVus[l.url + it.page]) { liensVus[l.url + it.page] = true; it.lienTete = true; }
        });

        // libellé d'un lien sur plusieurs lignes : la suite (même taille, juste dessous) va avec le lien
        tous.forEach(function (it, i) {
            var p = tous[i - 1];
            if (it.lien || !p || !p.lien || p.page !== it.page || !it.str.trim()) return;
            if (Math.abs(it.s - p.s) < 0.5 && it.y > p.y && it.y - p.y < 2 * it.s && it.x > p.lien.x0 - 40 && it.x < p.lien.x1 + 40 && it.s < 0.95 * corps) {
                it.lien = p.lien; p.lien.texte += ' ' + it.str;
            }
        });

        // zones de réponse (= trous) : éléments réponses consécutifs, coupés aux sauts de position
        var droitePage = {};
        tous.forEach(function (it) { if (!it.lien && !it.tourne && it.s >= 0.9 * corps) droitePage[it.page] = Math.max(droitePage[it.page] || 0, it.x + it.w); });
        var zone = 0, prec = null;
        tous.forEach(function (it) {
            if (it.lien) return;
            if (!it.rep) { prec = null; return; }
            if (prec && (/^\s*$/.test(it.str) || /^[⦅⦆]$/.test(it.str))) { it.zone = zone; return; }
            if (prec) {
                var ref = Math.max(prec.s, it.s), dy = it.y - prec.y;
                var suite = it.page === prec.page && (
                    (Math.abs(dy) < 1.7 * ref && it.x > prec.x - 3 * ref - prec.w && it.x < prec.x + prec.w + 2.2 * ref) ||
                    (dy > 0 && dy < 2.6 * ref && prec.x + prec.w > droitePage[it.page] - 8 * ref && it.x < prec.x));
                if (it.vide || prec.vide) suite = false;
                if (!suite) zone++;
            } else zone++;
            it.zone = zone;
            prec = it;
        });

        var lignes = construireLignes(tous.filter(function (it) { return !it.lien || it.lienTete; }));

        // titre et sous-titre : la plus grande écriture de la page 1 (au-dessus de la première partie)
        var p1 = lignes.filter(function (L) { return L.page === 1 && !L.deco; });
        var grand = p1.reduce(function (m, L) { return L.s > (m ? m.s : 1.4 * corps) && /[A-Za-zÀ-ÿ]{3}/.test(L.texte) ? L : m; }, null);
        if (grand) {
            var its = grand.items.filter(function (it) { return it.str.trim() && !(/^\d+$/.test(it.str.trim()) && it.s > 2 * corps); })
                .sort(function (a, b) { return Math.round((a.y - b.y) / (0.6 * corps)) || a.x - b.x; });
            var tt = '';
            its.forEach(function (it, k) { var p = its[k - 1]; tt += (p && (Math.abs(p.y - it.y) > 0.6 * corps || it.x - (p.x + p.w) > 0.15 * it.s) ? ' ' : '') + it.str.trim(); });
            meta.titre = meta.titre || tt.replace(/\s+/g, ' ').trim() || grand.texte.trim();
            var iG = lignes.indexOf(grand);
            grand.ignorer = true;
            var avant = lignes[iG - 1];
            if (avant && avant.page === 1 && avant.y < grand.y && grand.y - avant.y < 4 * corps) { meta.sousTitre = meta.sousTitre || avant.texte.trim(); avant.ignorer = true; }
            var apres = lignes[iG + 1];
            if (apres && apres.page === 1 && apres.s > 1.2 * corps && !apres.deco) { meta.titre += ' ' + apres.texte.trim(); apres.ignorer = true; }
        }
        var mSeq = /S[ée]quence\s*(\d+)/i.exec((meta.sousTitre || '') + ' ' + (meta.titre || ''));
        if (mSeq) { meta.sequence = meta.sequence || 'Séquence ' + mSeq[1]; meta.id = meta.id || 'seconde-s' + mSeq[1]; meta.fichier = meta.fichier || 'sequence' + mSeq[1] + '.html'; }

        var hauteurs = {}; pages.forEach(function (p) { hauteurs[p.num] = p.h; });
        return construireHtml(lignes, corps, enCouleur, hauteurs);
    }

    /* ---------- version non complétée : les blancs deviennent des trous à réponse vide ----------
       - grand espace au milieu d'une ligne (plus de 2,5 fois la taille du texte) ;
       - ligne(s) vide(s) avant la ligne suivante (écart de plus de 2,4 fois la taille), sauf avant un titre,
         un nouveau cadre ou une puce. Quelques faux trous sont possibles : bouton « Supprimer ». */
    // cadres vides -> éléments « trou » placés dans le fil du texte (après ce qui est à leur gauche, ou au-dessus)
    function ajouterCadres(tous, pages, corps) {
        var apres = new Map(), avantTout = new Map(), n = 0;
        pages.forEach(function (p) {
            var ici = tous.filter(function (it) { return it.page === p.num && it.str.trim() && !it.tourne && !it.lien; });
            (p.cadres || []).forEach(function (c) {
                var h = c.y1 - c.y0, cy = (c.y0 + c.y1) / 2;
                // ligne de base : texte qui chevauche le cadre en hauteur, sinon milieu du cadre
                var voisins = ici.filter(function (it) { return it.y - 0.7 * it.s < c.y1 && it.y > c.y0 && h < 2.6 * corps; });
                var y = voisins.length ? voisins.sort(function (a, b) { return Math.abs(a.y - cy) - Math.abs(b.y - cy); })[0].y : cy + 0.33 * corps;
                var t = { page: p.num, str: '', police: '', x: c.x0, y: y, s: corps, w: c.x1 - c.x0, rep: true, vide: true, cadre: true,
                    lignes: Math.max(1, Math.min(8, Math.round(h / (1.5 * corps)))),
                    rect: { x: c.x0 * ECHELLE, y: c.y0 * ECHELLE, w: (c.x1 - c.x0) * ECHELLE, h: h * ECHELLE } };
                var gauche = ici.filter(function (it) { return Math.abs(it.y - y) < 0.5 * it.s && it.x + it.w <= c.x0 + 2; });
                var ref = gauche.sort(function (a, b) { return (b.x + b.w) - (a.x + a.w); })[0];
                if (!ref) {
                    var dessus = ici.filter(function (it) { return it.y < c.y0 + 0.3 * corps; });
                    var ymax = Math.max.apply(null, dessus.map(function (it) { return it.y; }).concat([-1]));
                    ref = dessus.filter(function (it) { return Math.abs(it.y - ymax) < 0.3 * it.s; }).sort(function (a, b) { return (b.x + b.w) - (a.x + a.w); })[0];
                }
                var cle = ref || ici[0];
                if (!cle) return;
                if (ici.some(function (it) { return it.tardif; })) t.tardif = true;
                var m = ref ? apres : avantTout;
                if (!m.has(cle)) m.set(cle, []);
                m.get(cle).push(t);
                p.items.push(t); n++;
            });
        });
        var res = [];
        tous.forEach(function (it) {
            if (avantTout.has(it)) res = res.concat(avantTout.get(it).sort(function (a, b) { return a.y - b.y || a.x - b.x; }));
            res.push(it);
            if (apres.has(it)) res = res.concat(apres.get(it).sort(function (a, b) { return a.y - b.y || a.x - b.x; }));
        });
        return { tous: res, n: n };
    }

    function ajouterBlancs(tous, pages, corps) {
        var res = [], pleins = tous.filter(function (it) { return it.str.trim() && !it.tourne && !it.lien; });
        var droitePage = {};
        pleins.forEach(function (it) { if (it.s >= 0.9 * corps) droitePage[it.page] = Math.max(droitePage[it.page] || 0, it.x + it.w); });
        var apres = new Map();
        function debutBloc(k) {
            var b = pleins[k], t = '';
            for (var q = k; q < pleins.length && q < k + 6 && Math.abs(pleins[q].y - b.y) < 0.4 * b.s; q++) t += pleins[q].str + ' ';
            t = t.replace(/^[\s⋆•]+/, '');
            return POLICE_DECO.test(b.police) || b.s > 1.2 * corps || /^\s*[⋆•▶★–◦■□‣▸▪➢●○✓]/.test(b.str) || /^\d{1,2}\.?$/.test(b.str.trim()) ||
                CADRES.some(function (c) { return c[0].test(t); });
        }
        function blanc(a, x, w, lignes) {
            return { page: a.page, str: '', police: '', x: x, y: a.y, s: a.s, w: w, rep: true, vide: true, lignes: lignes,
                rect: { x: x * ECHELLE, y: (a.y - 0.78 * a.s) * ECHELLE, w: w * ECHELLE, h: a.s * ECHELLE } };
        }
        for (var k = 0; k + 1 < pleins.length; k++) {
            var a = pleins[k], b = pleins[k + 1];
            if (a.page !== b.page || a.vide || b.vide) continue;
            var s = Math.max(a.s, b.s), fin = a.x + a.w, nouveau = null;
            // début de la ligne de a : question numérotée ? fin de ligne en « ? », « : », « = » ?
            var d0 = k; while (d0 > 0 && pleins[d0 - 1].page === a.page && Math.abs(pleins[d0 - 1].y - a.y) < 0.4 * a.s) d0--;
            var question = /^\d{1,2}\.?$/.test(pleins[d0].str.trim()) && pleins[d0].s < 0.9 * a.s || /[?:=⟺⇔]\s*$/.test(a.str);
            var place = (droitePage[a.page] || fin) - fin;
            var avantBloc = debutBloc(k + 1), dy = b.y - a.y;
            if (Math.abs(dy) < 0.3 * s && b.x - fin > 2.5 * s) nouveau = blanc(a, fin + 0.4 * s, b.x - fin - 0.8 * s, 1);
            else if (dy > (avantBloc ? 4.5 : 2.4) * s)
                nouveau = blanc(a, fin + 0.4 * s, 6 * s, Math.max(1, Math.min(6, Math.round((dy - (avantBloc ? 2.5 * s : 0)) / (1.45 * s)) - 1)));
            else if (dy > 0.3 * s && question && place > 8 * s) nouveau = blanc(a, fin + 0.4 * s, place - 0.8 * s, 1);
            if (nouveau) { apres.set(a, nouveau); pages[a.page - 1].items.push(nouveau); }
        }
        tous.forEach(function (it) { res.push(it); if (apres.has(it)) res.push(apres.get(it)); });
        return res;
    }

    /* ---------- lignes -> HTML (parties, cadres, paragraphes, listes) ---------- */
    function construireHtml(lignes, corps, enCouleur, hauteurs) {
        var trous = {}, ordre = [], zones = {}, nbZones = 0;
        var sections = [], sec = null, cadre = null, bloc = null;     // bloc : paragraphe ou puce en cours

        function creerSection(titre) { sec = { titre: titre, contenu: [] }; sections.push(sec); }
        function nouvelleSection(titre) {
            if (sec || bloc || cadre) fermerCadre();
            if (sec && !sec.titre && !sec.contenu.length) sec.titre = titre; else creerSection(titre);
        }
        function cible() { if (!sec) creerSection(''); return cadre ? cadre.contenu : sec.contenu; }
        function fermerBloc() { if (bloc) { cible().push(bloc); bloc = null; } }
        function fermerCadre() { fermerBloc(); if (cadre) { var c = cadre; cadre = null; cible().push(c); } }

        // lignes lues pendant qu'un cadre est ouvert : sa zone sur la page (pour le scan de la version complétée)
        lignes.forEach(function (L, iL) { traiterLigne(L, iL); if (cadre && !L.ignorer) (cadre.lignes = cadre.lignes || []).push(iL); });
        function traiterLigne(L, iL) {
            if (L.ignorer) return;
            var tete = L.items.filter(function (it) { return it.lienTete; })[0];
            if (tete) {
                fermerBloc();
                var c = cible(), der = c[c.length - 1];
                var a = { url: tete.lien.url, texte: tete.lien.texte.trim() };
                if (der && der.videos) der.videos.push(a); else c.push({ videos: [a] });
                L.items = L.items.filter(function (it) { return !it.lien; });
                if (!L.items.length) return;
            }
            var texte = L.items.map(function (it) { return it.str; }).join('').trim();
            if (!texte && !L.items.some(function (it) { return it.vide; })) return;
            if (!texte) {          // ligne faite d'un seul cadre vide (réponse sur plusieurs lignes)
                fermerBloc(); bloc = { p: L.items.slice(), x0: L.x0, x1: L.x1, s: L.s, page: L.page, y: L.y, derLigne: { x1: L.x1, y: L.y, page: L.page } }; fermerBloc(); return;
            }
            // graduations d'un repère, étiquettes d'une figure : petits nombres très espacés
            var pleins = L.items.filter(function (it) { return it.str.trim(); });
            var trousEcarts = 0;
            for (var q = 1; q < pleins.length; q++) if (pleins[q].x - (pleins[q - 1].x + pleins[q - 1].w) > 1.2 * L.s) trousEcarts++;
            if (pleins.length >= 3 && trousEcarts >= 2 && pleins.every(function (it) { return estMaths(it) && it.str.trim().length <= 3 && !it.rep; })) {
                fermerBloc(); cible().push({ figure: true, p: pleins }); return;
            }
            if (L.tourne && !CADRES.some(function (c) { return c[0].test(texte); })) return;
            // titres de parties (cursive) : « 1 Titre » -> partie ; « a Titre » -> sous-titre
            if (L.deco || L.s > 1.25 * corps && !L.items.some(function (it) { return it.rep; })) {
                var t = nettoyerDeco(L.items.map(function (it) {
                    if (/MSBM/i.test(it.police)) return it.str.replace(/[NZDQRC]/g, function (c) { return '$\\' + c + '$'; });
                    return POLICE_DECO.test(it.police) ? it.str.replace(/ﬄ/g, ' ').replace(DECO_PARASITES, '') : it.str;
                }).join('')), m = /^(\d+)\s*(.+)$/.exec(t);
                var precL = lignes[iL - 1];
                if (!m && precL && precL.page === L.page && /^\d+$/.test(nettoyerDeco(precL.texte)) && precL.ignorerNum) m = [null, precL.texte.trim(), t];
                if (m) { nouvelleSection(m[2]); sec.num = Number(m[1]); return; }
                if (/^\d+$/.test(t)) { L.ignorerNum = true; return; }
                fermerCadre();
                cible().push({ h3: t.replace(/^[a-z]\s*(?=[A-ZÀ-Ý])/, '') });
                return;
            }
            // titres en gras numérotés (documents Word / Pages) : « I. … » = partie, « 1. … » / « a) … » = sous-titre
            var toutGrasL = L.items.every(function (it) { return !it.str.trim() || estGras(it); });
            var mNum = toutGrasL && texte.length < 90 && /^([IVX]+|\d{1,2}|[A-Za-z])[.)]\s+(\S.*)$/.exec(texte.replace(/\s+/g, ' '));
            if (mNum) {
                if (/^[IVX]+$/.test(mNum[1])) { nouvelleSection(mNum[2]); sec.num = mNum[1]; }
                else { fermerCadre(); cible().push({ h3: mNum[1] + (/\d/.test(mNum[1]) ? '. ' : ') ') + mNum[2] }); }
                return;
            }
            // début de cadre
            var mot = texte.replace(/^[\s⋆•]+/, '');
            var type = null;
            if (/^[A-ZÀ-Ý]/.test(mot)) CADRES.some(function (c) { if (c[0].test(mot)) { type = c[1]; return true; } return false; });
            var seul = type && /^\S+(\s+\d+)?\s*:?\s*$/.test(mot);
            if (type && L.items[0] && (estGras(L.items[0]) || /^(Démo|À noter|A noter)/i.test(mot) || L.items.length > 1 || seul)) {
                fermerCadre();
                cadre = { cadre: type, x0: L.tourne ? null : L.x0, droite: L.tourne ? 0 : L.x1, contenu: [], titre: '' };
                // titre : jusqu'au premier « : » (les éléments en gras ou en couleur du début)
                var titre = '', reste = [], fini = false;
                L.items.forEach(function (it) {
                    if (fini) { reste.push(it); return; }
                    var k = it.str.indexOf(':');
                    if (k >= 0 && !estMaths(it)) {
                        titre += it.str.slice(0, k);
                        fini = true;
                        var suite = it.str.slice(k + 1);
                        if (suite.trim()) reste.push(copie(it, suite));
                    } else titre += it.str;
                });
                var toutGras = L.items.every(function (it) { return !it.str.trim() || estGras(it); });
                if (!fini && (seul || toutGras && mot.split(/\s+/).length <= 6)) { fini = true; titre = mot.replace(/\s*:\s*$/, ''); reste = []; }
                if (!fini) { titre = ''; reste = L.items.slice(); var mm = /^(\S+(\s+\d+)?)\s*/.exec(mot); if (mm && !/^Démo/i.test(mot)) { titre = mm[1]; reste = retirerDebut(L.items, mm[0].length + (texte.length - texte.replace(/^\s+/, '').length)); } else if (/^Démo/i.test(mot)) { titre = ''; reste = retirerDebut(L.items, texte.indexOf(mot) + mot.match(/^Démo(nstration)?/i)[0].length); } }
                cadre.titre = titre.replace(/^[\s⋆•]+/, '').trim();
                if (type === 'dem' && /^Démo$/i.test(cadre.titre)) cadre.titre = '';
                if (reste.length && reste.map(function (x) { return x.str; }).join('').trim()) { bloc = { p: reste.slice(), x0: L.x0, x1: L.x1, s: L.s }; }
                return;
            }
            // sortie de cadre : ligne nettement à gauche du cadre
            if (cadre && cadre.x0 === null) cadre.x0 = L.x0;
            if (cadre && L.x0 < cadre.x0 - 1.2 * corps && !L.items.some(function (it) { return it.zone && bloc && bloc.p.some(function (x) { return x.zone === it.zone; }); })) fermerCadre();
            // puces
            var premier = L.items[0];
            var puce = /^\s*[⋆•▶★–◦■□‣▸▪➢●○✓]/.test(premier.str);
            var numero = !puce && L.items.length > 1 && /^\s*\d{1,2}\.?\s*$/.test(premier.str) && premier.s < 0.9 * L.s && estGras(premier);
            if (puce || numero) {
                fermerBloc();
                var its = L.items.slice();
                if (puce) { its[0] = copie(premier, premier.str.replace(/^\s*[⋆•▶★–◦■□‣▸▪➢●○✓]\s*/, '')); if (!its[0].str) its.shift(); }
                else its.shift();
                bloc = { li: numero ? 'ol' : 'ul', p: its, x0: L.x0, x1: L.x1, s: L.s };
                return;
            }
            // suite du paragraphe en cours ? (la ligne précédente allait jusqu'au bout)
            if (cadre) cadre.droite = Math.max(cadre.droite || 0, L.x1);
            if (bloc) {
                var droite = cadre ? cadre.droite : maxDroite(lignes, L.page);
                var prevL = bloc.derLigne || bloc;
                var coupe = prevL.page === L.page ? prevL.x1 : 1e9;
                var continuite = (L.x0 >= bloc.x0 - 1.5 * corps) && (coupe > droite - 4 * corps || L.items[0].zone && L.items[0].zone === bloc.p[bloc.p.length - 1].zone);
                if (continuite && L.y - (prevL.y || 0) < 3 * corps || (L.page !== prevL.page && continuite)) {
                    bloc.p.push({ saut: true });
                    bloc.p = bloc.p.concat(L.items);
                    bloc.derLigne = { x1: L.x1, y: L.y, page: L.page };
                    return;
                }
                fermerBloc();
            }
            bloc = { p: L.items.slice(), x0: L.x0, x1: L.x1, s: L.s, page: L.page, y: L.y, derLigne: { x1: L.x1, y: L.y, page: L.page } };
            // ligne courte, centrée, toute en maths : formule centrée
            if (L.items.every(function (it) { return estMaths(it) || /^\s*$/.test(it.str) || it.rep; }) && L.items.some(estMaths) && !L.items.some(function (it) { return it.rep; })) bloc.centre = true;
        }
        fermerCadre();

        /* zone d'un cadre sur chaque page : du haut de sa première ligne jusqu'au haut de la ligne qui le suit
           (ou au bas de la page), toute la largeur ; en points, mesurée depuis le haut de la page */
        function zoneCadre(idx) {
            var parPage = {};
            idx.forEach(function (i) { var L = lignes[i], z = parPage[L.page] = parPage[L.page] || { page: L.page, y0: Infinity, y1: -Infinity, der: i };
                z.y0 = Math.min(z.y0, L.y - 1.1 * L.s); z.y1 = Math.max(z.y1, L.y + 0.4 * L.s); z.der = Math.max(z.der, i); });
            return Object.keys(parPage).map(function (k) {
                var z = parPage[k], h = hauteurs && hauteurs[z.page] || z.y1 + 20, fin = 0.96 * h;
                for (var j = z.der + 1; j < lignes.length; j++) {
                    var S = lignes[j];
                    if (S.page !== z.page) break;
                    if (S.ignorer || S.y <= z.y1) continue;
                    fin = S.y - 1.1 * S.s - 2; break;
                }
                return { page: z.page, h: h, y0: Math.max(0, z.y0 - 0.8 * corps), y1: Math.max(z.y1 + 0.3 * corps, fin) };
            });
        }

        // ---------- rendu ----------
        var figuresVues = 0;
        function rendreContenu(liste, enCadre) {
            var html = '', ul = null;
            function fermerListe() { if (ul) { html += '</' + ul + '>\n'; ul = null; } }
            liste.forEach(function (b) {
                if (b.li) {
                    if (ul !== b.li) { fermerListe(); html += '<' + b.li + '>\n'; ul = b.li; }
                    html += '<li>' + rendreItems(b.p) + '</li>\n';
                    return;
                }
                fermerListe();
                if (b.videos) { html += '<div class="videos">' + b.videos.map(function (v) { return '<a href="' + esc(v.url) + '" target="_blank" rel="noopener">' + esc(v.texte || 'Vidéo') + '</a>'; }).join('\n') + '</div>\n'; return; }
                if (b.h3) { html += '<h3>' + esc(b.h3).replace(/\$\s*\$/g, ' ') + '</h3>\n'; return; }
                if (b.cadre) {
                    var nz = '';
                    if (b.lignes && b.lignes.length) { zones[++nbZones] = zoneCadre(b.lignes); nz = ' data-scan="' + nbZones + '"'; }
                    html += '\n<div class="cadre ' + b.cadre + '"' + nz + '>\n<p class="cadre-titre">' + esc(b.titre) + '</p>\n' + rendreContenu(b.contenu, true) + '</div>\n';
                    return;
                }
                // étiquettes isolées (figure) : courtes, en maths, pas des réponses
                var brut = b.p.map(function (x) { return x.str || ''; }).join('').trim();
                if (b.figure || brut.length <= 2 && b.p.every(function (x) { return x.saut || estMaths(x) || !x.str.trim(); }) && !b.p.some(function (x) { return x.rep; })) {
                    if (figuresVues !== b.p[0].page + ':' + Math.round(b.p[0].y / 120)) {
                        figuresVues = b.p[0].page + ':' + Math.round(b.p[0].y / 120);
                        html += '<p class="cv-figure">⚠ Figure du PDF (page ' + b.p[0].page + ') : à refaire ou à retirer.</p>\n';
                    }
                    return;
                }
                var r = rendreItems(b.p, b.centre);
                html += (b.centre ? '<p class="formule">' + r + '</p>' : '<p>' + r + '</p>') + '\n';
            });
            fermerListe();
            return html;
        }

        // une suite d'éléments -> HTML avec $…$ et repères ⟦n⟧ pour les trous
        function rendreItems(its, centre) {
            var morceaux = [];       // { zone, html, brut }
            var i = 0;
            // flèche de vecteur suivie d'un texte « AB sont… » : le nom seul passe sous la flèche
            its = its.slice();
            for (var v = 0; v < its.length - 1; v++) if (/^\s*−→\s*$/.test(its[v].str)) {
                var mv = /^(\s*[A-Za-z]{1,3}[0-9′']?)(?![A-Za-z0-9])([\s\S]+)$/.exec(its[v + 1].str);
                if (mv) { its.splice(v + 1, 1, copie(its[v + 1], mv[1]), copie(its[v + 1], mv[2])); its[v + 2].x += 0.01; }
            }
            while (i < its.length) {
                var it = its[i];
                if (it.saut) { morceaux.push({ zone: (its[i - 1] || {}).zone && (its[i + 1] || {}).zone === (its[i - 1] || {}).zone ? its[i - 1].zone : 0, html: ' ', brut: ' ' }); i++; continue; }
                var z = it.zone || 0;
                // suite de maths (même zone, même ligne) ; la flèche de vecteur emporte le nom qui suit
                if (estMaths(it) || /^\s*−→\s*$/.test(it.str)) {
                    var run = [it], j = i + 1;
                    while (j < its.length && !its[j].saut && (its[j].zone || 0) === z && !(its[j].str.trim() && grandEcart(its, j)) &&
                        (estMaths(its[j]) || /^\s*−→\s*$/.test(its[j - 1].str) || /^\s*$/.test(its[j].str) && j + 1 < its.length && estMaths(its[j + 1]) ||
                         /^\s*√\s*$/.test(its[j - 1].str) || /^[\s,.;:)]*$/.test(its[j].str) === false && its[j].s < 0.85 * it.s)) run.push(its[j++]);
                    // espaces en fin de suite : rendus hors des maths
                    var fin = '';
                    while (run.length > 1 && /^\s*$/.test(run[run.length - 1].str)) { run.pop(); j--; }
                    var taille = Math.max.apply(null, run.filter(function (x) { return !/^[⦅⦆]$/.test(x.str); }).map(function (x) { return x.s; }).concat([it.s]));
                    var cm = convertirMaths(run, baseMilieu(run, taille), taille);
                    var prev = i > 0 ? its[i - 1] : null;
                    if (prev && grandEcart(its, i) && morceaux.length) morceaux.push({ zone: 0, html: ' &emsp; ', brut: ' ' });
                    var espace = prev && !prev.saut && (ecart(prev, it) || /[\wÀ-ÿ:,]$/.test(prev.str)) ? ' ' : '';
                    // < > & échappés : sinon « $a<b$ » ouvrirait une balise HTML (rendreMaths les décode avant KaTeX)
                    var texSur = cm.tex.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                    if (texSur) morceaux.push({ zone: z, html: espace + (centre ? '$$' : '$') + texSur + (centre ? '$$' : '$') + fin, brut: espace + cm.brut, maths: true });
                    i = j; continue;
                }
                var t = esc(texteItem(it));
                if (POLICE_DECO.test(it.police)) t = esc(nettoyerDeco(it.str));
                if (estGras(it) && t.trim()) t = t.replace(/^(\s*)(.*?)(\s*)$/, '$1<strong>$2</strong>$3');
                else if (estItalique(it) && t.trim()) t = t.replace(/^(\s*)(.*?)(\s*)$/, '$1<em>$2</em>$3');
                var precM = morceaux[morceaux.length - 1];
                if (it.str.trim() && grandEcart(its, i) && precM) morceaux.push({ zone: 0, html: ' &emsp; ', brut: ' ' });
                var esp = i > 0 && !its[i - 1].saut && (ecart(its[i - 1], it) || precM && precM.maths && /^[\wÀ-ÿ]/.test(it.str)) && !/^\s/.test(it.str) && !/\s$/.test(its[i - 1].str || '') ? ' ' : '';
                morceaux.push({ zone: z, html: esp + t, brut: esp + texteItem(it) });
                i++;
            }
            // regroupement par zone
            var out = '';
            var k = 0;
            while (k < morceaux.length) {
                var z2 = morceaux[k].zone;
                if (!z2) { out += morceaux[k].html; k++; continue; }
                var h = '', b2 = '';
                while (k < morceaux.length && morceaux[k].zone === z2) { h += morceaux[k].html; b2 += morceaux[k].brut; k++; }
                h = fusionnerStyles(h).trim(); b2 = b2.replace(/\s+/g, ' ').trim();
                var lead = /^\s/.test(morceaux[k - 1] && h) ? ' ' : '';
                if (trous[z2]) { trous[z2].aff += ' ' + h; trous[z2].plain += ' ' + b2; continue; }
                var premier = its.filter(function (x) { return x.zone === z2; })[0];
                trous[z2] = { id: z2, aff: h, plain: b2, page: premier ? premier.page : 1, vide: !!(premier && premier.vide), lignes: premier && premier.lignes };
                ordre.push(z2);
                out += (/\S$/.test(out) && !/[(\[{'’«]$/.test(out) ? ' ' : '') + '⟦' + z2 + '⟧';
                if (k < morceaux.length && /^\S/.test(morceaux[k].html) && !/^[.,;:)\]}!?»]/.test(morceaux[k].html)) out += ' ';
            }
            return fusionnerStyles(out.replace(/\s+/g, ' ')).trim();
        }

        if (sections.length > 1 && !sections[0].titre && sections[0].contenu.every(function (b) {
            return !b.videos && !b.cadre && !b.li && b.p && !b.p.some(function (x) { return x.zone; }) && b.p.map(function (x) { return x.str || ''; }).join(' ').trim().split(/\s+/).length <= 8;
        })) sections.shift();
        if (sections.length > 1 && !sections[0].titre && sections[0].contenu.every(function (b) { return b.videos; })) {
            sections[1].contenu = sections[0].contenu.concat(sections[1].contenu); sections.shift();
        }
        var html = '';
        sections.forEach(function (s, i) {
            if (!s.contenu.length && !s.titre) return;
            var titre = s.titre || 'Introduction';
            html += '\n<!-- ============================================================ -->\n';
            html += '<section class="partie" data-court="' + esc(titre) + '">\n';
            html += '<h2>' + (s.num ? s.num + '. ' : '') + esc(titre) + '</h2>\n';
            html += rendreContenu(s.contenu);
            html += '</section>\n';
        });

        // trous : type deviné, réponse vérifiée (trous vides : d'après la consigne et les voisins)
        var liste = {};
        ordre.forEach(function (z) {
            var t = trous[z];
            if (t.vide) { t.aff = ''; t.plain = ''; }
            liste[z] = Object.assign({ id: z, page: t.page, aff: t.aff.trim(), boites: [] }, deviner(t.plain.trim(), t.aff.trim()));
            if (t.vide && t.lignes) liste[z].lignes = t.lignes;
            if (t.vide) Object.assign(liste[z], devinerContexte(html, z, t.lignes || 1));
        });
        return { html: html, trous: liste, zones: zones, enCouleur: enCouleur, prochain: (ordre.length ? Math.max.apply(null, ordre) : 0) + 1 };
    }

    function fusionnerStyles(h) { return h.replace(/<\/strong>(\s*)<strong>/g, '$1').replace(/<\/em>(\s*)<em>/g, '$1'); }
    function maxDroite(lignes, page) {
        if (!maxDroite.cache) maxDroite.cache = {};
        var c = maxDroite.cache[page];
        if (c === undefined) { c = 0; lignes.forEach(function (L) { if (L.page === page) c = Math.max(c, L.x1); }); maxDroite.cache[page] = c; }
        return c;
    }
    function modeBase(its) {
        var poids = {}; its.forEach(function (it) { var c = Math.round(it.y * 2) / 2; poids[c] = (poids[c] || 0) + Math.max(1, it.str.trim().length); });
        var best = null; Object.keys(poids).forEach(function (c) { if (best === null || poids[c] > poids[best]) best = c; });
        return Number(best);
    }
    // grand espace horizontal avant l'élément j (colonnes d'une grille), en ignorant les espaces
    function grandEcart(its, j) {
        var k = j - 1;
        while (k >= 0 && !its[k].saut && !its[k].str.trim()) k--;
        if (k < 0 || its[k].saut) return false;
        var a = its[k], b = its[j];
        return Math.abs(a.y - b.y) < 0.5 * b.s && b.x - (a.x + a.w) > 2.2 * Math.max(a.s, b.s);
    }
    function ecart(a, b) { return a && b && b.x - (a.x + a.w) > 0.18 * Math.max(a.s, b.s) && Math.abs(a.y - b.y) < 0.5 * b.s; }
    function copie(it, str) { var c = {}; for (var k in it) c[k] = it[k]; c.str = str; return c; }
    function retirerDebut(items, n) {
        var res = [], reste = n;
        items.forEach(function (it) {
            if (reste <= 0) { res.push(it); return; }
            if (it.str.length <= reste) { reste -= it.str.length; return; }
            res.push(copie(it, it.str.slice(reste))); reste = 0;
        });
        return res;
    }

    /* ---------- trou vide : type deviné d'après la consigne (cadre) et ce qui l'entoure ---------- */
    function enClair(h) {
        return h.replace(/<[^>]+>/g, ' ').replace(/\\notin\b/g, '∉').replace(/\\in\b/g, '∈').replace(/\\subset\b/g, '⊂')
            .replace(/\\(N|Z|D|Q|R)\b/g, function (t, c) { return DOUBLES[c]; }).replace(/\\leqslant|\\leq\b/g, '≤').replace(/\\geqslant|\\geq\b/g, '≥')
            .replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2').replace(/\\[a-zA-Z]+/g, ' ').replace(/[$&]|emsp;|nbsp;/g, ' ').replace(/\s+/g, ' ');
    }
    function devinerContexte(html, id, lignes) {
        var k = html.indexOf('⟦' + id + '⟧');
        if (k < 0) return {};
        var debCadre = html.lastIndexOf('<div class="cadre', k), debBloc = Math.max(html.lastIndexOf('<p', k), html.lastIndexOf('<li', k));
        var consigne = enClair(html.slice(Math.max(0, debCadre), k)).replace(/⟦\d+⟧/g, '').toLowerCase();
        // consigne : depuis le dernier « Exemple n : », « Exercice n : »… avant le trou
        var reC = /(exemples?|exercices?|application|question|méthode)\s*\d*\s*[:.(–-]/g, mC, dernier = -1;
        while ((mC = reC.exec(consigne))) dernier = mC.index;
        if (dernier > 0) consigne = consigne.slice(dernier);
        var avant = enClair(html.slice(Math.max(debBloc, k - 200), k)).replace(/⟦\d+⟧/g, '').trim();
        var finBloc = html.slice(k).search(/<\/(p|li|div)>/), apres = enClair(html.slice(k + ('⟦' + id + '⟧').length, finBloc > 0 ? k + finBloc : k + 120)).replace(/⟦\d+⟧/g, '').trim();
        var choix = function (o) { return { type: 'choix', options: o, rep: '' }; };
        if (/^[ℕℤ𝔻ℚℝ]/.test(apres) || /∈\s*ou\s*∉|∉\s*ou\s*∈|appartient/.test(consigne)) return choix('∈|∉');
        if (/⊂/.test(consigne) && /inclu/.test(consigne)) return choix('⊂|⊄');
        if (/vrai\s*ou\s*faux/.test(consigne)) return choix('vrai|faux');
        if (/oui\s*ou\s*non/.test(consigne)) return choix('oui|non');
        if (/[<>]\s*(,|ou)\s*[<>=]|comparer|ranger/.test(consigne) && lignes < 2 && /[\d)a-z]$/i.test(avant) && /^[-−\d(a-z√]/i.test(apres)) return choix('<|>|=');
        if (/plus petit ensemble|quel ensemble|ensemble de nombres/.test(consigne) && lignes < 2) return { type: 'ensnb', rep: '' };
        if (/justifi|expliqu|pourquoi|démontr|rédig|conclu|interpr|phrase/.test(consigne) || lignes >= 2) return { type: 'texte', rep: '', lignes: Math.max(2, lignes) };
        if (/intervalle/.test(consigne) || /[∈]\s*$/.test(avant)) return { type: 'intervalle', rep: '' };
        if (/inégalité|inéquation|encadr/.test(consigne)) return { type: 'inegalite', rep: '' };
        if (/développ|factoris|simplifi|réduire|exprim|équation/.test(consigne)) return { type: 'egalite', rep: '' };
        if (/=\s*$/.test(avant) || /calcul|valeur|arrondi|combien|nombre|taux|coefficient|prix|résultat/.test(consigne)) return { type: 'nombre', rep: '' };
        return { type: 'texte', rep: '', lignes: lignes };
    }

    /* ---------- type de champ deviné d'après la réponse ---------- */
    var TYPES = [
        ['texte', 'Texte rédigé (l\'élève compare)'], ['nombre', 'Nombre'], ['egalite', 'Égalité / expression'], ['choix', 'Choix (boutons)'],
        ['ensnb', 'Ensemble ℕ ℤ 𝔻 ℚ ℝ'], ['intervalle', 'Intervalle'], ['inegalite', 'Inégalité'], ['liste', 'Liste (a ; b ; c)'], ['regex', 'Expression régulière']
    ];
    var FAMILLES = [['∈', '∉'], ['⊂', '⊄'], ['<', '>', '='], ['≤', '≥'], ['oui', 'non'], ['vrai', 'faux'], ['pair', 'impair'], ['croissante', 'décroissante'], ['positif', 'négatif']];
    function deviner(brut, aff) {
        var b = brut.replace(/\s+/g, ' ').trim().replace(/\s*[.;:,]$/, ''), n = b.replace(/\s/g, '').replace(/−/g, '-');
        var mots = /[a-zà-ü]{3,}/i.test(b.replace(/\b(cos|sin|tan|ln|exp|det)\b/g, ''));
        var famille = FAMILLES.filter(function (f) { return f.indexOf(b.toLowerCase()) >= 0; })[0];
        if (famille) return { type: 'choix', rep: b.toLowerCase() === b ? b : b, options: famille.join('|') };
        if (/^[ℕℤ𝔻ℚℝ]$/.test(b)) return { type: 'ensnb', rep: { 'ℕ': 'N', 'ℤ': 'Z', '𝔻': 'D', 'ℚ': 'Q', 'ℝ': 'R' }[b] };
        if (/^[\[\]].*;.*[\[\]]$/.test(n) || /^∅$/.test(n)) return { type: 'intervalle', rep: n.replace(/∞/g, '∞') };
        if (/^[-+]?[\d,.]+(\/[\d,.^()]+)?$/.test(n) || /^[-+]?\(?[\d,.]+\)?\/\(?[\d^]+\)?$/.test(n) || /^[-+]?(\d+)?√\d+$/.test(n) || /^[-+]?[\d,.]*π$/.test(n) || /^[-+]?\d+\^[-\d()]+$/.test(n))
            return { type: 'nombre', rep: n };
        if (/[<>≤≥⩽⩾]/.test(n) && n.length < 30 && !mots) return { type: 'inegalite', rep: n.replace(/⩽/g, '≤').replace(/⩾/g, '≥') };
        if (/=/.test(n) && n.length < 40 && !mots) return { type: 'egalite', rep: n };
        if (/^[\w\d,√π\-]+(;[\w\d,√π\-]+)+$/.test(n)) return { type: 'liste', rep: n };
        return { type: 'texte', rep: '', lignes: Math.max(1, Math.min(4, Math.ceil(b.length / 55))) };
    }

    /* =====================================================================
       3. INTERFACE
       ===================================================================== */
    function demarrer() {
        if (demarre) return;
        demarre = true;
        var zone = $('conversion');
        zone.innerHTML =
            '<section class="cv-etape"><h3>1. Le PDF du cours</h3>' +
            '<fieldset class="cv-mode"><legend>Quel PDF ?</legend>' +
            '<label><input type="radio" name="cv-mode" value="complete" checked> <strong>Version complétée</strong> : les réponses en couleur (vert dans vos cours, <code>\\Complet{…}</code>) deviennent les trous, avec leurs réponses attendues.</label>' +
            '<label><input type="radio" name="cv-mode" value="trous"> <strong>Version à trous</strong> : les cadres vides (et les pointillés) deviennent les trous ; le type de champ est deviné d\'après la consigne, les réponses sont à taper ici.</label>' +
            '<label><input type="radio" name="cv-mode" value="deux"> <strong>Version élève + version prof</strong> (deux PDF) : ce qui est écrit en plus dans la version prof devient les trous et leurs réponses, même sans couleur.</label>' +
            '</fieldset>' +
            '<div class="outils"><label><span id="cv-lib-fichier">PDF</span> <input type="file" id="cv-fichier" accept="application/pdf"></label>' +
            '<label id="cv-bloc-prof" hidden>PDF version prof <input type="file" id="cv-fichier-prof" accept="application/pdf"></label>' +
            '<label>Couleur des réponses <input type="color" id="cv-couleur" value="#007d32"></label>' +
            '<label title="Le même cours, complété à la main puis scanné (PDF ou photos, une par page, dans l\'ordre des pages)">Scan de la version complétée (facultatif) <input type="file" id="cv-scan" accept="application/pdf,image/*" multiple></label>' +
            '<button type="button" id="cv-analyser" class="bouton">Analyser le PDF</button></div>' +
            '<p class="aide" id="cv-etat" aria-live="polite"></p><p class="aide" id="cv-etat-scan" aria-live="polite"></p></section>' +
            '<div id="cv-travail" hidden>' +
            '<section class="cv-etape"><h3>2. Informations sur la page</h3><div class="cv-meta">' +
            '<label>Titre <input type="text" id="cv-titre"></label>' +
            '<label>Sous-titre <input type="text" id="cv-sous-titre"></label>' +
            '<label>Niveau <select id="cv-niveau"><option value="seconde">seconde</option><option value="premiere">premiere</option><option value="terminale">terminale</option></select></label>' +
            '<label>Séquence <input type="text" id="cv-sequence" placeholder="Séquence 10"></label>' +
            '<label>Identifiant <input type="text" id="cv-id" placeholder="seconde-s10"></label>' +
            '<label>Fichier <input type="text" id="cv-fichier-nom" placeholder="sequence10.html"></label></div></section>' +
            '<details class="cv-etape cv-repli"><summary><h3>3. Les trous <span id="cv-compte" class="aide"></span></h3></summary>' +
            '<p class="aide">Pour chaque trou : le type de champ (deviné, à vérifier), la réponse affichée dans « Voir la version complétée » (maths entre $…$) et la réponse vérifiée (écriture du clavier maths : 3/4, √2, 10^2, [2;5[…). ' +
            '« Texte rédigé » : l\'élève écrit puis compare avec la réponse affichée.</p>' +
            '<details id="cv-pages"><summary>Voir les pages du PDF avec les trous repérés</summary><div id="cv-miniatures"></div></details>' +
            '<div id="cv-trous"></div></details>' +
            '<details class="cv-etape cv-repli"><summary><h3>4. Le texte du cours (code HTML)</h3></summary>' +
            '<p class="aide">Code HTML du cours ; chaque <code>⟦n⟧</code> est le trou n. Corrigez ici les maths mal lues, les titres, les figures signalées par ⚠ (à retirer ou à refaire). ' +
            'Sélectionnez un passage puis « Faire un trou » pour ajouter un trou oublié.</p>' +
            '<div class="outils"><button type="button" id="cv-trou-selection" class="bouton secondaire">Faire un trou de la sélection</button>' +
            '<button type="button" id="cv-figures" class="bouton secondaire">Retirer les ⚠ figures</button></div>' +
            '<textarea id="cv-squelette" spellcheck="false"></textarea></details>' +
            '<section class="cv-etape"><h3>5. Aperçu et publication</h3>' +
            '<div class="outils"><button type="button" id="cv-apercu" class="bouton">Aperçu (comme un élève)</button>' +
            '<button type="button" id="cv-telecharger" class="bouton">Télécharger la page HTML</button>' +
            '<button type="button" id="cv-copier" class="bouton secondaire">Copier la ligne du catalogue</button>' +
            '<button type="button" id="cv-effacer" class="bouton secondaire">Effacer le brouillon</button></div>' +
            '<p class="aide" id="cv-publier"></p>' +
            '<iframe id="cv-cadre" title="Aperçu du cours interactif" hidden></iframe></section></div>';

        $('cv-analyser').onclick = lancer;
        $('cv-scan').addEventListener('change', function () { if (B && B.zones) traiterScan(); else etatScan('Le scan sera découpé après l\'analyse du PDF.'); });
        function majMode() {
            var m = (document.querySelector('input[name="cv-mode"]:checked') || {}).value;
            $('cv-bloc-prof').hidden = m !== 'deux';
            $('cv-lib-fichier').textContent = m === 'deux' ? 'PDF version élève' : 'PDF';
            $('cv-couleur').parentNode.hidden = m !== 'complete';
        }
        document.querySelectorAll('input[name="cv-mode"]').forEach(function (r) { r.addEventListener('change', majMode); });
        majMode();
        ['titre', 'sous-titre', 'niveau', 'sequence', 'id', 'fichier-nom'].forEach(function (k) {
            $('cv-' + k).addEventListener('input', function () { lireMeta(); sauver(); majPublier(); });
        });
        $('cv-squelette').addEventListener('input', function () { B.squelette = $('cv-squelette').value; sauver(); clearTimeout(demarrer.t); demarrer.t = setTimeout(afficherTrous, 600); });
        $('cv-trou-selection').onclick = trouSelection;
        $('cv-figures').onclick = function () {
            B.squelette = B.squelette.replace(/<p class="cv-figure">[^<]*<\/p>\n?/g, '');
            $('cv-squelette').value = B.squelette; sauver();
        };
        $('cv-apercu').onclick = apercu;
        $('cv-telecharger').onclick = telecharger;
        $('cv-copier').onclick = function () {
            var l = ligneCatalogue();
            (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(function () { etatPublier('Ligne copiée : à coller dans COURS, en haut de cours-gc.js.'); }, function () { window.prompt('Ligne à coller dans COURS (cours-gc.js) :', l); });
        };
        $('cv-effacer').onclick = function () {
            if (!confirm('Effacer le brouillon de conversion (trous, texte, informations) ?')) return;
            try { localStorage.removeItem(CLE); localStorage.removeItem(CLE_SCAN); } catch (e) {}
            B = null; pagesVues = []; scanCadres = {}; etatScan(''); $('cv-travail').hidden = true; etat('Brouillon effacé.');
        };
        B = lire();
        try { scanCadres = JSON.parse(localStorage.getItem(CLE_SCAN)) || {}; } catch (e) { scanCadres = {}; }
        if (Object.keys(scanCadres).length) etatScan('Scan de la version complétée : ' + Object.keys(scanCadres).length + ' cadre(s) avec leur image (repris du brouillon).');
        if (B && B.squelette != null) { remplir(); etat('Brouillon repris' + (B.meta.source ? ' (' + B.meta.source + ')' : '') + '. Rechargez le PDF pour revoir les pages.'); }
    }

    function lancer() {
        var f = $('cv-fichier').files[0];
        if (!f) { etat('Choisissez d\'abord le PDF du cours.'); return; }
        if (B && B.squelette && !confirm('Remplacer le brouillon en cours par l\'analyse de « ' + f.name + ' » ?')) return;
        var C = couleurRGB($('cv-couleur').value);
        var mode = (document.querySelector('input[name="cv-mode"]:checked') || {}).value || 'complete';
        var fProf = $('cv-fichier-prof').files[0];
        if (mode === 'deux' && !fProf) { etat('Choisissez aussi le PDF de la version prof.'); return; }
        $('cv-analyser').disabled = true;
        etat('Chargement de pdf.js…');
        var comparaison = null;
        function lireTout(fichier, nom, modeLecture) {
            return fichier.arrayBuffer().then(function (buf) { return pdfjsLib.getDocument({ data: buf }).promise; }).then(function (pdf) {
                var pages = [], n = pdf.numPages, suite = Promise.resolve();
                for (var p = 1; p <= n; p++) (function (p) {
                    suite = suite.then(function () { etat('Lecture ' + nom + 'de la page ' + p + ' / ' + n + '…'); return lirePage(pdf, p, C, modeLecture); }).then(function (pg) { pages.push(pg); });
                })(p);
                return suite.then(function () { return pages; });
            });
        }
        chargerPdfjs().then(function () {
            if (mode !== 'deux') return lireTout(f, '', mode);
            // structure et réponses lues sur la version prof ; la version élève sert à la comparaison
            return lireTout(f, 'version élève : ', 'deux').then(function (pagesEleve) {
                return lireTout(fProf, 'version prof : ', 'deux').then(function (pagesProf) {
                    etat('Comparaison des deux versions…');
                    comparaison = marquerDifferences(pagesEleve, pagesProf);
                    return pagesProf;
                });
            });
        }).then(function (pages) {
            maxDroite.cache = {};
            var meta = { source: mode === 'deux' ? fProf.name + ' + ' + f.name : f.name, mode: mode };
            var r = analyser(pages, meta);
            B = { meta: meta, squelette: r.html, trous: r.trous, prochain: r.prochain, zones: r.zones };
            scanCadres = {}; try { localStorage.removeItem(CLE_SCAN); } catch (e) {}
            pagesVues = pages;
            // emplacements des trous sur les miniatures
            pages.forEach(function (p) {
                p.items.forEach(function (it) {
                    if (!it.zone || !B.trous[it.zone]) return;
                    var b = B.trous[it.zone].boites, r2 = it.rect;
                    b.push([p.num, r2.x * p.k, r2.y * p.k, r2.w * p.k, r2.h * p.k]);
                });
            });
            sauver(); remplir();
            if ($('cv-scan').files.length) traiterScan();
            var nb = Object.keys(B.trous).length;
            etat(nb + ' trou' + (nb > 1 ? 's' : '') + ' repéré' + (nb > 1 ? 's' : '') + ' sur ' + pages.length + ' page' + (pages.length > 1 ? 's' : '') +
                ({ couleur: ' (réponses en couleur).',
                   difference: ' (écrit en plus dans la version prof' + (comparaison ? ' : ' + comparaison.ajouts + ' mots sur ' + (comparaison.ajouts + comparaison.communs) : '') + ').', cadres: ' (cadres vides : réponses à taper ; supprimez les faux trous, par exemple des cases de figures).',
                   pointilles: ' (pointillés : réponses à taper).', blancs: ' (aucun cadre ni pointillé : les grands blancs ont été pris comme trous, à vérifier de près).',
                   rien: mode === 'deux' ? ' — aucune différence entre les deux PDF : vérifiez que ce sont bien la version élève et la version prof du même cours.'
                       : ' — aucune réponse en couleur : si c\'est une version à trous, choisissez « Version à trous » et relancez.' }[meta.reperage] || '.') + ' Vérifiez les types et les réponses, puis faites l\'aperçu.');
        }).catch(function (e) { etat('⚠ ' + (e && e.message || e)); console.error(e); }).then(function () { $('cv-analyser').disabled = false; });
    }

    function remplir() {
        $('cv-travail').hidden = false;
        var m = B.meta;
        $('cv-titre').value = m.titre || ''; $('cv-sous-titre').value = m.sousTitre || ''; $('cv-niveau').value = m.niveau || 'seconde';
        $('cv-sequence').value = m.sequence || ''; $('cv-id').value = m.id || ''; $('cv-fichier-nom').value = m.fichier || '';
        $('cv-squelette').value = B.squelette;
        afficherTrous();
        dessinerMiniatures();
        majPublier();
    }
    function lireMeta() {
        var m = B.meta;
        m.titre = $('cv-titre').value.trim(); m.sousTitre = $('cv-sous-titre').value.trim(); m.niveau = $('cv-niveau').value;
        m.sequence = $('cv-sequence').value.trim(); m.id = $('cv-id').value.trim(); m.fichier = $('cv-fichier-nom').value.trim();
    }

    function ordreTrous() {
        var vus = [], re = /⟦(\d+)⟧/g, m;
        while ((m = re.exec(B.squelette))) if (B.trous[m[1]] && vus.indexOf(m[1]) < 0) vus.push(m[1]);
        return vus;
    }

    // contexte d'un trou : le bloc (p, li, div) qui le contient, rendu en maths, le trou surligné
    function contexte(id) {
        var k = B.squelette.indexOf('⟦' + id + '⟧');
        if (k < 0) return '';
        var debut = Math.max(B.squelette.lastIndexOf('<p', k), B.squelette.lastIndexOf('<li', k), B.squelette.lastIndexOf('<div', k), B.squelette.lastIndexOf('</p>', k), B.squelette.lastIndexOf('</li>', k));
        var finA = B.squelette.indexOf('</', k), finB = B.squelette.indexOf('<p', k), fin = finB >= 0 && finB < finA ? finB : finA;
        var bout = B.squelette.slice(debut < 0 ? 0 : debut, fin < 0 ? undefined : fin).replace(/^<\/?(p|li|div)[^>]*>/, '');
        bout = bout.replace(/<\/?(ul|ol|li|div|section)[^>]*>/g, ' ');
        bout = bout.replace(/⟦(\d+)⟧/g, function (t, n) { return n === String(id) ? '⟬ICI⟭' : '▢'; });
        var h = window.COURS_GC ? COURS_GC.rendreMaths(bout) : esc(bout);
        return h.replace('⟬ICI⟭', '<mark class="cv-ici">▢ ' + numeroAffiche(id) + '</mark>');
    }
    var numeros = {};
    function numeroAffiche(id) { return numeros[id] || '?'; }

    function afficherTrous() {
        var zone = $('cv-trous');
        var ids = ordreTrous();
        numeros = {}; ids.forEach(function (id, i) { numeros[id] = i + 1; });
        $('cv-compte').textContent = '· ' + ids.length + ' trou' + (ids.length > 1 ? 's' : '');
        zone.innerHTML = '';
        if (!ids.length) { zone.innerHTML = '<p class="aide">Aucun trou : sélectionnez un passage dans le texte du cours (étape 4) puis « Faire un trou de la sélection ».</p>'; return; }
        ids.forEach(function (id, i) {
            var t = B.trous[id];
            var carte = el('div', 'cv-trou');
            carte.dataset.id = id;
            var opts = TYPES.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === t.type ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('');
            carte.innerHTML =
                '<div class="cv-trou-tete"><strong>Trou ' + (i + 1) + '</strong> <span class="aide">page ' + (t.page || '?') + '</span>' +
                '<span class="cv-boutons">' + (i ? '<button type="button" class="lien" data-a="fusion" title="Réunir avec le trou précédent (et le texte entre les deux)">⤒ Réunir avec le précédent</button>' : '') +
                '<button type="button" class="lien" data-a="texte" title="Ce n\'est pas un trou : la réponse redevient du texte du cours">↩ Pas un trou</button>' +
                '<button type="button" class="lien" data-a="suppr" title="Retirer le trou et sa réponse">✕ Supprimer</button></span></div>' +
                '<div class="cv-contexte">' + contexte(id) + '</div>' +
                '<div class="cv-champs">' +
                '<label>Type <select data-k="type">' + opts + '</select></label>' +
                '<label class="cv-large">Réponse affichée <input type="text" data-k="aff"></label>' +
                '<label data-pour="rep">Réponse vérifiée <input type="text" data-k="rep"></label>' +
                '<label data-pour="options">Options <input type="text" data-k="options" placeholder="∈|∉"></label>' +
                '<label data-pour="lignes">Lignes <input type="number" min="1" max="8" data-k="lignes"></label>' +
                '<label data-pour="regex">Regex <input type="text" data-k="regex"></label>' +
                '</div><div class="cv-rendu" aria-label="Rendu de la réponse affichée"></div>';
            carte.querySelectorAll('[data-k]').forEach(function (inp) {
                var k = inp.dataset.k;
                inp.value = t[k] != null ? t[k] : (k === 'lignes' ? 2 : '');
                inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', function () {
                    t[k] = k === 'lignes' ? Number(inp.value) || 1 : inp.value;
                    if (k === 'type' && t.type === 'choix' && !t.options) { t.options = (FAMILLES.filter(function (f) { return f.indexOf(t.rep) >= 0; })[0] || ['oui', 'non']).join('|'); carte.querySelector('[data-k="options"]').value = t.options; }
                    if (k === 'type' && t.type === 'ensnb' && !/^[NZDQR]$/.test(t.rep || '')) { t.rep = 'R'; carte.querySelector('[data-k="rep"]').value = 'R'; }
                    sauver(); visibilite(); rendu();
                });
            });
            function visibilite() {
                var ty = t.type;
                carte.querySelector('[data-pour="rep"]').hidden = ty === 'texte' || ty === 'regex';
                carte.querySelector('[data-pour="options"]').hidden = ty !== 'choix';
                carte.querySelector('[data-pour="lignes"]').hidden = ty !== 'texte';
                carte.querySelector('[data-pour="regex"]').hidden = ty !== 'regex';
                carte.classList.toggle('cv-a-voir', (ty !== 'texte' && ty !== 'regex' && !String(t.rep || '').trim()) || !String(t.aff || '').trim());
            }
            // la réponse affichée est du HTML (maths entre $…$, < écrit &lt;), comme dans la page finale
            function rendu() { carte.querySelector('.cv-rendu').innerHTML = t.aff ? (window.COURS_GC ? COURS_GC.rendreMaths(t.aff) : t.aff) : '<span class="aide">(réponse vide)</span>'; }
            visibilite(); rendu();
            carte.querySelector('.cv-boutons').addEventListener('click', function (e) {
                var a = e.target.dataset.a;
                if (!a) return;
                var marque = '⟦' + id + '⟧';
                if (a === 'texte') { B.squelette = B.squelette.replace(marque, t.aff); delete B.trous[id]; }
                if (a === 'suppr') { B.squelette = B.squelette.replace(new RegExp(' ?' + marque), ''); delete B.trous[id]; }
                if (a === 'fusion') {
                    var prec = ids[i - 1], mp = '⟦' + prec + '⟧', kp = B.squelette.indexOf(mp), kc = B.squelette.indexOf(marque);
                    var entre = B.squelette.slice(kp + mp.length, kc);
                    if (entre.length > 300 && !confirm('Il y a beaucoup de texte entre les deux trous. Tout réunir quand même ?')) return;
                    var tp = B.trous[prec];
                    tp.aff = (tp.aff + entre.replace(/<\/?(p|li|ul|ol)[^>]*>/g, ' ') + t.aff).replace(/\s+/g, ' ').trim();
                    if (tp.type !== 'texte') { var d = deviner(tp.aff.replace(/\$/g, ''), tp.aff); if (d.type === 'texte') { tp.type = 'texte'; tp.lignes = d.lignes; } }
                    B.squelette = B.squelette.slice(0, kp + mp.length) + B.squelette.slice(kc + marque.length);
                    delete B.trous[id];
                }
                $('cv-squelette').value = B.squelette;
                sauver(); afficherTrous(); dessinerMiniatures();
            });
            zone.appendChild(carte);
        });
    }

    function dessinerMiniatures() {
        var z = $('cv-miniatures');
        if (!z) return;
        z.innerHTML = '';
        if (!pagesVues.length) { z.innerHTML = '<p class="aide">Rechargez et analysez le PDF pour voir les pages.</p>'; return; }
        pagesVues.forEach(function (p) {
            var c = document.createElement('canvas');
            c.width = p.mini.width; c.height = p.mini.height;
            var ctx = c.getContext('2d');
            ctx.drawImage(p.mini, 0, 0);
            ctx.lineWidth = 2; ctx.font = 'bold 13px sans-serif';
            Object.keys(B.trous).forEach(function (id) {
                var bx = (B.trous[id].boites || []).filter(function (b) { return b[0] === p.num; });
                if (!bx.length) return;
                ctx.strokeStyle = 'rgba(214,51,108,.9)'; ctx.fillStyle = 'rgba(214,51,108,.12)';
                bx.forEach(function (b) { ctx.fillRect(b[1] - 1, b[2] - 1, b[3] + 2, b[4] + 2); ctx.strokeRect(b[1] - 1, b[2] - 1, b[3] + 2, b[4] + 2); });
                var n = String(numeroAffiche(id));
                ctx.fillStyle = 'rgb(214,51,108)'; ctx.fillRect(bx[0][1] - 18, bx[0][2] - 2, 17, 15);
                ctx.fillStyle = '#fff'; ctx.fillText(n, bx[0][1] - 17 + (n.length > 1 ? 0 : 4), bx[0][2] + 10);
            });
            var fig = el('figure', 'cv-page');
            fig.appendChild(c);
            fig.appendChild(el('figcaption', 'aide', 'Page ' + p.num));
            z.appendChild(fig);
        });
    }

    function trouSelection() {
        var ta = $('cv-squelette'), a = ta.selectionStart, b = ta.selectionEnd;
        var sel = ta.value.slice(a, b);
        if (!sel.trim()) { alert('Sélectionnez d\'abord, dans le texte du cours, la réponse qui doit devenir un trou.'); return; }
        if (/<|⟦/.test(sel)) { alert('La sélection ne doit contenir ni balise HTML ni autre trou.'); return; }
        var id = B.prochain++;
        var brut = sel.replace(/\$/g, '').replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2').replace(/\\sqrt\{([^}]*)\}/g, '√$1').replace(/\\(in|notin|times|leqslant|geqslant)\b\s*/g, function (t, c) { return { in: '∈', notin: '∉', times: '×', leqslant: '≤', geqslant: '≥' }[c]; });
        B.trous[id] = Object.assign({ id: id, page: null, aff: sel.trim(), boites: [] }, deviner(brut.trim(), sel.trim()));
        B.squelette = ta.value.slice(0, a) + (/\s$/.test(sel) ? '⟦' + id + '⟧ ' : '⟦' + id + '⟧') + ta.value.slice(b);
        ta.value = B.squelette;
        sauver(); afficherTrous();
        var carte = document.querySelector('.cv-trou[data-id="' + id + '"]');
        if (carte) { carte.closest('details').open = true; carte.scrollIntoView({ block: 'center' }); carte.classList.add('cv-nouveau'); }
    }

    /* ---------- page finale ---------- */
    function attr(v) { return esc(v).replace(/'/g, '&#39;'); }
    function span(t) {
        var a = ' data-type="' + t.type + '"';
        if (t.type === 'choix') a += ' data-options="' + attr(t.options || '') + '" data-rep="' + attr(t.rep || '') + '"';
        else if (t.type === 'texte') a += ' data-lignes="' + (t.lignes || 2) + '"';
        else if (t.type === 'regex') a += ' data-rep="' + attr(t.rep || t.aff.replace(/\$/g, '')) + '" data-regex="' + attr(t.regex || '') + '"';
        else a += ' data-rep="' + attr(t.rep || '') + '"';
        return '<span class="t"' + a + '>' + (t.aff || '') + '</span>';
    }
    /* ---------- scan de la version complétée (écrite à la main) ----------
       Chaque page du scan est mise à l'échelle de la page du PDF ; la zone de chaque cadre (B.zones) y est
       découpée (JPEG). Dans la page élève, « Voir la version complétée » montre ces images (data-scan).
       Les trous sans réponse attendue deviennent alors des « textes » (l'élève compare avec le scan). */
    function etatScan(t) { var e = $('cv-etat-scan'); if (e) e.textContent = t || ''; }
    function pagesScan(fichiers) {
        var LARG = 1500;
        function toile(src, w, h) { var k = Math.min(1, LARG / w), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
            var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0, c.width, c.height); return c; }
        var res = [], suite = Promise.resolve();
        fichiers.forEach(function (f) {
            suite = suite.then(function () {
                if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) {
                    return chargerPdfjs().then(function () { return f.arrayBuffer(); }).then(function (buf) { return pdfjsLib.getDocument({ data: buf }).promise; }).then(function (pdf) {
                        var s = Promise.resolve();
                        for (var p = 1; p <= pdf.numPages; p++) (function (p) {
                            s = s.then(function () { etatScan('Lecture du scan : page ' + p + ' / ' + pdf.numPages + '…'); return pdf.getPage(p); }).then(function (page) {
                                var vp0 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: LARG / vp0.width });
                                var c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
                                var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
                                return page.render({ canvasContext: x, viewport: vp }).promise.then(function () { res.push(c); page.cleanup(); });
                            });
                        })(p);
                        return s;
                    });
                }
                return new Promise(function (ok, ko) {
                    var img = new Image(), u = URL.createObjectURL(f);
                    img.onload = function () { res.push(toile(img, img.naturalWidth, img.naturalHeight)); URL.revokeObjectURL(u); ok(); };
                    img.onerror = function () { URL.revokeObjectURL(u); ko(new Error('image illisible : ' + f.name)); };
                    img.src = u;
                });
            });
        });
        return suite.then(function () { return res; });
    }
    function traiterScan() {
        var fichiers = Array.prototype.slice.call($('cv-scan').files).sort(function (a, b) { return a.name.localeCompare(b.name, 'fr', { numeric: true }); });
        if (!fichiers.length || !B || !B.zones) return;
        etatScan('Lecture du scan…');
        pagesScan(fichiers).then(function (pages) {
            var res = {}, nb = 0, manque = 0;
            Object.keys(B.zones).forEach(function (n) {
                var imgs = [];
                B.zones[n].forEach(function (z) {
                    var c = pages[z.page - 1];
                    if (!c) { manque++; return; }
                    var k = c.height / z.h, y0 = Math.max(0, Math.floor(z.y0 * k)), y1 = Math.min(c.height, Math.ceil(z.y1 * k));
                    if (y1 - y0 < 10) return;
                    var d = document.createElement('canvas'), r = Math.min(1, 1100 / c.width);
                    d.width = Math.round(c.width * r); d.height = Math.round((y1 - y0) * r);
                    d.getContext('2d').drawImage(c, 0, y0, c.width, y1 - y0, 0, 0, d.width, d.height);
                    imgs.push(d.toDataURL('image/jpeg', 0.75));
                });
                if (imgs.length) { res[n] = imgs; nb++; }
            });
            scanCadres = res;
            var garde = '';
            try { localStorage.setItem(CLE_SCAN, JSON.stringify(res)); } catch (e) { garde = ' (trop lourd pour être gardé dans le brouillon : à recharger si vous fermez la page)'; }
            etatScan('Scan de la version complétée : ' + nb + ' cadre' + (nb > 1 ? 's' : '') + ' avec leur image, ' + pages.length + ' page' + (pages.length > 1 ? 's' : '') + ' lue' + (pages.length > 1 ? 's' : '') +
                (manque ? ' ⚠ le scan a moins de pages que le PDF' : '') + garde + '. Vérifiez le découpage dans l\'aperçu (« Voir la version complétée »).');
        }).catch(function (e) { etatScan('⚠ Scan : ' + (e && e.message || e)); console.error(e); });
    }
    function scanActif() { return Object.keys(scanCadres).length > 0; }
    // trou sans réponse attendue (version à trous + scan) : réponse rédigée, comparée avec le scan
    function sansReponse(t) {
        if (t.type === 'texte') return false;
        if (t.type === 'regex') return !t.regex;
        return !t.rep;
    }
    function coursHtml() {
        var scan = scanActif();
        return B.squelette.replace(/⟦(\d+)⟧/g, function (m, n) {
            var t = B.trous[n];
            if (!t) return '';
            return span(scan && sansReponse(t) ? { type: 'texte', lignes: t.lignes || 1, aff: t.aff } : t);
        }).replace(/ data-scan="(\d+)"/g, function (m, n) {
            return scanCadres[n] ? ' data-scan="' + scanCadres[n].join('|') + '"' : '';
        });
    }
    function versionScripts() {
        function v(nom) { var s = document.querySelector('script[src*="' + nom + '"], link[href*="' + nom + '"]'); var m = s && /\?v=([\w]+)/.exec(s.getAttribute('src') || s.getAttribute('href')); return m ? '?v=' + m[1] : ''; }
        return { gcjs: v('cours-gc.js'), gccss: v('cours-gc.css'), icss: v('interactif.css'), moteur: v('moteur.js') };
    }
    function pageComplete(apercu) {
        lireMeta();
        var m = B.meta, v = versionScripts();
        var titre = m.titre || 'Cours à compléter';
        var sous = m.sousTitre ? m.sousTitre.replace(/\s+-\s+/g, ' · ') + ' · cours à compléter' : (m.sequence ? m.sequence + ' · cours à compléter' : 'Cours à compléter');
        var id = apercu ? 'apercu-conversion' : (m.id || 'cours');
        return '<!DOCTYPE html>\n<html lang="fr">\n<head>\n' +
            (apercu ? '    <base href="' + esc(new URL((m.niveau || 'seconde') + '/cours/', location.href).href) + '">\n' : '') +
            '    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
            '    <title>Cours · ' + esc((m.sequence ? m.sequence + ' · ' : '') + titre) + '</title>\n' +
            '    <link rel="icon" type="image/png" sizes="32x32" href="../../../img/favicon-32.png">\n' +
            '    <link rel="manifest" href="../../../manifest.json">\n' +
            '    <meta name="apple-mobile-web-app-title" content="Maths Lebrun">\n' +
            '    <link rel="stylesheet" href="../../../style.css">\n' +
            '    <link rel="stylesheet" href="../../interactif.css' + v.icss + '">\n' +
            '    <link rel="stylesheet" href="../../cours-gc.css' + v.gccss + '">\n' +
            '    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">\n' +
            '    <script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>\n' +
            (apercu ? '' : '    <script src="../../../site.js"></script>\n    <script src="../../config.js"></script>\n') +
            '    <script src="../../expr.js?v=20261026"></script>\n' +
            (apercu ? '' : '    <script src="../../moteur.js' + v.moteur + '"></script>\n') +
            '    <script src="../../cours-gc.js' + v.gcjs + '"></script>\n' +
            '</head>\n<body class="cours-page">\n' +
            '    <nav class="navbar">\n        <div class="logo"><a href="../../../index.html">Année 2026-2027 - Lycée Lebrun</a></div>\n' +
            '        <ul class="nav-links">\n            <li><a href="../../../index.html">Accueil</a></li>\n            <li><a href="../../index.html#cours">Mes cours</a></li>\n        </ul>\n    </nav>\n\n' +
            '    <header>\n        <h1>' + esc(titre) + '</h1>\n        <p>' + esc(sous) + '</p>\n    </header>\n\n' +
            '    <main class="interactif">\n        <div id="bandeau"></div>\n' +
            '        <div class="cg-avancement" id="avancement">\n            <span>Mon avancement</span>\n            <span class="cg-barre"><span></span></span>\n            <span class="cg-compte"></span>\n        </div>\n' +
            '        <p class="aide" id="etat-envoi" aria-live="polite"></p>\n' +
            '        <div class="cg-parties" id="parties" role="tablist" aria-label="Parties du cours"></div>\n\n' +
            '<div id="cours" class="cours">\n' + coursHtml() + '\n</div>\n    </main>\n\n' +
            '    <footer>\n        <p>&copy; 2026 Clémence Le Tousey · <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr" target="_blank" rel="license noopener">CC BY-NC-SA 4.0</a></p>\n    </footer>\n\n' +
            '    <script>\n' + (apercu ? '' : '        Interactif.bandeau(document.getElementById(\'bandeau\'), function () { location.reload(); });\n') +
            '        COURS_GC.page({ id: \'' + id.replace(/'/g, '') + '\' });\n    </script>\n</body>\n</html>\n';
    }
    function apercu() {
        var f = $('cv-cadre');
        try { localStorage.removeItem('cours-gc:ANONYME:apercu-conversion'); localStorage.removeItem('cours-gc:ANONYME:apercu-conversion:dessins'); } catch (e) {}
        f.hidden = false;
        f.srcdoc = pageComplete(true);
        f.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function telecharger() {
        lireMeta();
        var nom = B.meta.fichier || 'cours.html';
        var blob = new Blob([pageComplete(false)], { type: 'text/html' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = nom;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
        etatPublier('Page téléchargée : déposez-la dans espace-eleve/' + (B.meta.niveau || 'seconde') + '/cours/' + nom + ', puis ajoutez la ligne du catalogue dans COURS (cours-gc.js).');
    }
    function ligneCatalogue() {
        lireMeta();
        var m = B.meta;
        return "{ id: '" + (m.id || 'cours') + "', niveau: '" + (m.niveau || 'seconde') + "', sequence: '" + (m.sequence || '').replace(/'/g, "\\'") + "', titre: '" + (m.titre || '').replace(/'/g, "\\'") + "', url: '" + (m.niveau || 'seconde') + '/cours/' + (m.fichier || 'cours.html') + "' },";
    }
    function etatPublier(t) { $('cv-publier').textContent = t; }
    function majPublier() { if (B) etatPublier('Destination : espace-eleve/' + (B.meta.niveau || 'seconde') + '/cours/' + (B.meta.fichier || '…') + ' · catalogue : ' + ligneCatalogue()); }

    return { demarrer: demarrer, _analyser: analyser, _marquerDifferences: marquerDifferences, _lignes: construireLignes, _lirePage: lirePage, _chargerPdfjs: chargerPdfjs, _deviner: deviner, _etat: function () { return B; } };
})();
