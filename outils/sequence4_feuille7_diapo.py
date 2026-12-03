"""Partie commune des diaporamas de correction Feuille 7 (Séquence 4) : en-tête, styles, moteur de
diapos (repris du diaporama modèle ex33-84), générateurs « Autre énoncé » et briques HTML (blocs, schémas…)."""
import os


def page(src, out, exos, genjs, script, slides):
    """exos : « exercices 5, 7 et 8 » ; genjs : fichier des générateurs (dans outils/) ; slides : liste de <section>."""
    model = open(src, encoding='utf-8').read()
    head = model[:model.index('<body>')]
    tail = model[model.index('  <div class="controls">'):]

    head = head.replace('<title>Information chiffrée – Corrigé ex 33 (Q1 à Q3) et 84</title>',
                        '<title>Information chiffrée – Corrigé Feuille 7, ' + exos + '</title>')
    head = head.replace('/* Diaporama de correction (vidéoprojection) : contenu repris de « Séquence 4 - Exercices manuel - commun.tex / corrigés.tex » (ex 33 Q1 à Q3 et 84, objectif 8). Thème clair fixe. */',
                        '/* Diaporama de correction (vidéoprojection) : Feuille d\'exercices 7 (Séquence 4), ' + exos + ' ; corrigés repris de « Séquence 4 - Feuille d\'exercices 7 - commun.tex ». Une diapo par question, terminée par un « Autre énoncé » et sa réponse. Thème clair fixe. Généré par outils/' + script + '. */')
    assert exos in head
    extra_css = """.consigne li.autreq, .consigne p.autreq { color: #ADB5BD; }
.consigne li.cur { font-weight: 600; }
.consigne li.cur::marker { color: var(--calc); }
.consigne .autreq, .consigne .autreq td { color: #ADB5BD; }
.consigne table.t td { min-width: 3.2em; }
table.t td { padding: .35em .8em; }
.blk.autre { background: #E7F5FF; border-color: #1C7ED6; margin-top: .7em; } .blk.autre .blk-t { color: #1864AB; }
.blk.autre-rep { background: #fff; border-color: #74C0FC; border-left-style: dashed; } .blk.autre-rep .blk-t { color: #1864AB; }
.blk.autre { position: relative; }
.blk.autre .de { position: absolute; top: .35em; right: .5em; font: inherit; font-size: .6em; font-weight: 600; color: #1864AB; background: #fff; border: 1px solid #74C0FC; border-radius: 999px; padding: .2em .8em; cursor: pointer; }
.blk.autre .de:hover { background: #D0EBFF; }
.blk.autre .blk-t { min-height: 1.9em; }
.blk.autre-rep .gen-rep { line-height: 1.9; }
.fig.schcm svg { width: 16em; max-width: 100%; }
.fig.schch svg { width: 22em; max-width: 100%; }
.tables2 { display: flex; gap: 1.5em; flex-wrap: wrap; justify-content: center; }
</style>"""
    head = head.replace('</style>', extra_css, 1)

    tail = tail.replace("b.textContent = sl.querySelector('.pill').textContent.replace(/^Ex /, 'Ex ').replace(/ p (\\d+)/, ' p. $1');",
                        "b.textContent = sl.getAttribute('data-dot');")
    assert "data-dot" in tail
    tail = tail.replace("// Étapes de chaque diapo : chaque bloc (On repère, Formule, Calculs, Conclusion) et chaque question sans blocs.",
                        "// Étapes de chaque diapo : chaque bloc (On repère, Formule, Calculs, Conclusion, Autre énoncé, Réponse).")
    # Coefficient multiplicateur : \CM écrit en sans-serif, comme dans le cours.
    old_mj = "packages: { '[+]': ['color'] } }"
    assert old_mj in tail
    tail = tail.replace(old_mj, "packages: { '[+]': ['color'] }, macros: { CM: '\\\\textsf{CM}' } }", 1)

    GENJS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), genjs), encoding='utf-8').read()
    tail = tail.replace("  // « …diaporama.html#3 » ouvre directement la 3e diapositive.",
        "  // Nouvel énoncé tiré : on recache sa réponse.\n"
        "  window.diapoCacherReponse = function (blk) { var k = data[cur].steps.indexOf(blk); if (k >= 0 && step > k + 1) { step = k + 1; render(); } };\n"
        "  // « …diaporama.html#3 » ouvre directement la 3e diapositive.")
    assert 'diapoCacherReponse' in tail
    tail = tail.replace('<script>\nwindow.MathJax', '<script>\n' + GENJS + '</script>\n<script>\nwindow.MathJax', 1)
    assert 'window.GEN_F7' in tail
    html = head + '<body>\n<div class="stage">\n' + ''.join(slides) + tail
    open(out, 'w', encoding='utf-8').write(html)
    print('ok', len(html))


VIOLET, INK = '#6741D9', '#1D2733'


def schema(uid, a, b, haut, bas=None):
    """Schéma v1 → v2 (flèche « ×CM » au-dessus) ; bas : flèche retour « ÷CM » en dessous. '?' = inconnue."""
    def txt(x, v):
        col = VIOLET if v == '?' else INK
        return '<text x="%d" y="62" text-anchor="middle" font-size="19" fill="%s">%s</text>' % (x, col, v)
    mk = 'url(#fl-' + uid + ')'
    h = 150 if bas else 100
    s = ('<span class="fig schcm"><svg viewBox="0 0 330 %d" width="330" height="%d" font-family="Source Sans 3, sans-serif" role="img" aria-label="Schéma de l\'évolution">' % (h, h) +
         '<defs><marker id="fl-' + uid + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + INK + '"/></marker></defs>'
         '<rect x="6" y="36" width="92" height="40" rx="6" fill="#fff" stroke="' + INK + '" stroke-width="1.4"/>'
         '<rect x="232" y="36" width="92" height="40" rx="6" fill="#fff" stroke="' + INK + '" stroke-width="1.4"/>'
         '<text x="52" y="26" text-anchor="middle" font-size="14" fill="#5B6878">v₁</text>'
         '<text x="278" y="26" text-anchor="middle" font-size="14" fill="#5B6878">v₂</text>'
         + txt(52, a) + txt(278, b) +
         '<path d="M100,46 Q165,10 230,46" fill="none" stroke="' + INK + '" stroke-width="1.5" marker-end="' + mk + '"/>'
         '<text x="165" y="20" text-anchor="middle" font-size="17" fill="' + (VIOLET if '?' in haut else '#1C7ED6') + '">' + haut + '</text>')
    if bas:
        s += ('<path d="M230,80 Q165,124 100,80" fill="none" stroke="#E8590C" stroke-width="1.5" stroke-dasharray="5 3" marker-end="' + mk + '"/>'
              '<text x="165" y="134" text-anchor="middle" font-size="17" fill="#E8590C">' + bas + '</text>')
    return s + '</svg></span>'


def gen(key):
    return ('<div class="blk autre" data-gen="' + key + '"><div class="blk-t">Autre énoncé</div>'
            '<button type="button" class="de" title="Nouvel énoncé (touche N)">🎲 Nouvel énoncé</button>'
            '<div class="blk-c gen-enonce"></div></div>\n'
            '<div class="blk autre-rep"><div class="blk-t">Réponse</div><div class="blk-c gen-rep"></div></div>\n')


def blk(cls, title, content):
    return '<div class="blk ' + cls + '"><div class="blk-t">' + title + '</div><div class="blk-c">' + content + '</div></div>\n'


def entete(num, stars, temps, obj, comp, q=None):
    st = {'vert': '<span class="stars" style="color:var(--star-green)">★<span style="color:#CED4DA">★★</span></span>',
          'bleu': '<span class="stars" style="color:var(--star-blue)">★★<span style="color:#CED4DA">★</span></span>'}[stars]
    return ('<div class="exo-h"><span class="pill">Exercice ' + str(num) + '</span>' + st +
            '<span class="temps">⏱ ' + temps + '</span>' + ('<span class="qq-n">' + q + '</span>' if q else '') +
            '<span class="comp"><span class="objn">Objectif ' + str(obj) + '</span> · ' + comp + '</span></div>\n')


def consigne(intro, items=None, cur=None):
    s = '<div class="consigne">' + intro
    if items:
        s += '<ol>' + ''.join('<li class="' + ('cur' if i == cur else 'autreq') + '">' + it + '</li>' for i, it in enumerate(items, 1)) + '</ol>'
    return s + '</div>\n'


def slide(sid, dot, hdr, cons, corps, figs=None):
    s = '<section class="slide" id="' + sid + '" data-dot="' + dot + '" hidden>\n' + hdr + cons + '<div class="corr-b">'
    s += ('<div class="avec"><div>\n' + corps + '</div><div class="figs">' + figs + '</div></div>') if figs else corps
    return s + '</div>\n</section>\n'


def table(lignes, entetes, cls=''):
    h = '<table class="t' + cls + '"><tr>' + ''.join('<td class="hd">' + e + '</td>' for e in entetes) + '</tr>'
    for l in lignes:
        h += '<tr>' + ''.join('<td' + (' style="text-align:left"' if j == 0 and l[0] and not l[0].startswith('\\(') else '') + '>' + c + '</td>' for j, c in enumerate(l)) + '</tr>'
    return h + '</table>'
