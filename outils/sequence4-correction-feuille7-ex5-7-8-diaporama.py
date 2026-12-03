"""Diaporama de correction Feuille 7 (Séquence 4), exercices 5, 7 et 8 — même présentation que
sequence4-correction-feuille7-diaporama.py (ex 1, 2, 4).
Usage : python3 sequence4-correction-feuille7-ex5-7-8-diaporama.py <diaporama modèle ex33-84> <sortie>"""
import os, sys
SRC = sys.argv[1]   # cours/seconde/sequence4-correction-ex33-84-diaporama.html
OUT = sys.argv[2]
model = open(SRC, encoding='utf-8').read()
head = model[:model.index('<body>')]
tail = model[model.index('  <div class="controls">'):]

head = head.replace('<title>Information chiffrée – Corrigé ex 33 (Q1 à Q3) et 84</title>',
                    '<title>Information chiffrée – Corrigé Feuille 7, exercices 5, 7 et 8</title>')
head = head.replace('/* Diaporama de correction (vidéoprojection) : contenu repris de « Séquence 4 - Exercices manuel - commun.tex / corrigés.tex » (ex 33 Q1 à Q3 et 84, objectif 8). Thème clair fixe. */',
                    '/* Diaporama de correction (vidéoprojection) : Feuille d\'exercices 7 (Séquence 4), exercices 5, 7 et 8 ; corrigés repris de « Séquence 4 - Feuille d\'exercices 7 - commun.tex ». Une diapo par question, terminée par un « Autre énoncé » et sa réponse. Thème clair fixe. Généré par outils/sequence4-correction-feuille7-ex5-7-8-diaporama.py. */')
assert 'exercices 5, 7 et 8' in head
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

GENJS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sequence4-correction-feuille7-ex5-7-8-generateurs.js'), encoding='utf-8').read()
tail = tail.replace("  // « …diaporama.html#3 » ouvre directement la 3e diapositive.",
    "  // Nouvel énoncé tiré : on recache sa réponse.\n"
    "  window.diapoCacherReponse = function (blk) { var k = data[cur].steps.indexOf(blk); if (k >= 0 && step > k + 1) { step = k + 1; render(); } };\n"
    "  // « …diaporama.html#3 » ouvre directement la 3e diapositive.")
assert 'diapoCacherReponse' in tail
tail = tail.replace('<script>\nwindow.MathJax', '<script>\n' + GENJS + '</script>\n<script>\nwindow.MathJax', 1)
assert 'GEN.e8q3' in tail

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


out = []

# ================= Exercice 5 (objectif 4) =================
L5 = [['Abonnés d\'une chaîne', '\\(12\\,500\\)', '\\(15\\,000\\)'],
      ['Ticket de bus (€)', '\\(1{,}60\\)', '\\(1{,}80\\)'],
      ['Habitants d\'un village', '\\(840\\)', '\\(798\\)'],
      ['Note d\'Inès (sur 20)', '\\(12\\)', '\\(13\\)']]
H5 = ['', '\\(v_1\\)', '\\(v_2\\)', 'Variation absolue', 'Taux d\'évolution']
R5 = [['\\(+2\\,500\\)', '\\(\\dfrac{2\\,500}{12\\,500}=+20\\,\\%\\)'],
      ['\\(+0{,}20\\)&nbsp;€', '\\(\\dfrac{0{,}20}{1{,}60}=+12{,}5\\,\\%\\)'],
      ['\\(-42\\)', '\\(\\dfrac{-42}{840}=-5\\,\\%\\)'],
      ['\\(+1\\)', '\\(\\dfrac{1}{12}\\approx+8{,}33\\,\\%\\)']]
cons5 = consigne('Compléter le tableau. Arrondir les taux au centième si besoin.'
                 '<div class="tw">' + table([l + ['', ''] for l in L5], H5) + '</div>')
corps = (blk('form', 'Formules utilisées',
             '<ul><li>Variation absolue&nbsp;: \\(v_2-v_1\\).</li>'
             '<li>Taux d\'évolution&nbsp;: \\(t=\\dfrac{v_2-v_1}{v_1}\\), écrit en pourcentage.</li></ul>')
         + blk('calc', 'Calculs',
               'Abonnés&nbsp;: \\(15\\,000-12\\,500=2\\,500\\)&emsp;et&emsp;\\(t=\\dfrac{2\\,500}{12\\,500}=0{,}2=20\\,\\%\\)<br>'
               'Ticket&nbsp;: \\(1{,}80-1{,}60=0{,}20\\)&nbsp;€&emsp;et&emsp;\\(t=\\dfrac{0{,}20}{1{,}60}=0{,}125=12{,}5\\,\\%\\)<br>'
               'Village&nbsp;: \\(798-840=-42\\)&emsp;et&emsp;\\(t=\\dfrac{-42}{840}=-0{,}05=-5\\,\\%\\)<br>'
               'Note&nbsp;: \\(13-12=1\\)&emsp;et&emsp;\\(t=\\dfrac{1}{12}\\approx0{,}0833\\approx8{,}33\\,\\%\\) (arrondi au centième)')
         + blk('conc', 'Tableau complété', '<div class="tw">' + table([l + r for l, r in zip(L5, R5)], H5) + '</div>')
         + blk('pg', 'Piège', 'On divise toujours par la valeur initiale \\(v_1\\)&nbsp;: \\(\\dfrac{2\\,500}{15\\,000}\\approx16{,}67\\,\\%\\) est faux.<br>'
               'Une variation négative donne un taux négatif&nbsp;: c\'est une baisse.')
         + gen('e5'))
out.append(slide('ex5', 'Ex 5', entete(5, 'vert', '8 min', 4, 'Calculer'), cons5, corps))

# ================= Exercice 7 (objectif 6) =================
EV7 = ['hausse de \\(7\\,\\%\\)', 'baisse de \\(18\\,\\%\\)', 'hausse de \\(120\\,\\%\\)', 'baisse de \\(2{,}5\\,\\%\\)']
CM7 = ['\\(1{,}35\\)', '\\(0{,}6\\)', '\\(2\\)', '\\(0{,}995\\)']
H7 = ['Évolution', 'Coefficient multiplicateur']


def cons7(partie):
    t1 = table([[e, ''] for e in EV7], H7, '' if partie == 'a' else ' autreq')
    t2 = table([['', c] for c in CM7], H7, '' if partie == 'b' else ' autreq')
    return consigne('Compléter le tableau.<div class="tw tables2">' + t1 + t2 + '</div>')


corps = (blk('form', 'Formules utilisées',
             '<ul><li>Hausse de \\(t\\,\\%\\)&nbsp;: \\(\\CM=1+\\dfrac{t}{100}\\).</li>'
             '<li>Baisse de \\(t\\,\\%\\)&nbsp;: \\(\\CM=1-\\dfrac{t}{100}\\).</li></ul>')
         + blk('calc', 'Calculs',
               '<div class="grid2"><div>\\(\\CM=1+\\dfrac{7}{100}=1{,}07\\)<br>\\(\\CM=1-\\dfrac{18}{100}=0{,}82\\)</div>'
               '<div>\\(\\CM=1+\\dfrac{120}{100}=2{,}2\\)<br>\\(\\CM=1-\\dfrac{2{,}5}{100}=0{,}975\\)</div></div>')
         + blk('conc', 'Tableau complété', '<div class="tw">' + table([[e, c] for e, c in zip(EV7, ['\\(1{,}07\\)', '\\(0{,}82\\)', '\\(2{,}2\\)', '\\(0{,}975\\)'])], H7) + '</div>')
         + blk('pg', 'Piège', 'Baisse de \\(18\\,\\%\\)&nbsp;: \\(\\CM=0{,}82\\), et non \\(0{,}18\\).<br>'
               'Hausse de \\(120\\,\\%\\)&nbsp;: \\(\\CM=2{,}2\\), et non \\(1{,}2\\).')
         + gen('e7a'))
out.append(slide('ex7-a', 'Ex 7 · évolution → CM', entete(7, 'vert', '6 min', 6, 'Calculer', 'Lignes 1 à 4'), cons7('a'), corps))

corps = (blk('form', 'Formule utilisée',
             '\\(t=(\\CM-1)\\times100\\)<br>\\(\\CM>1\\)&nbsp;: hausse&emsp;;&emsp;\\(\\CM<1\\)&nbsp;: baisse.')
         + blk('calc', 'Calculs',
               '<div class="grid2"><div>\\((1{,}35-1)\\times100=35\\)<br>\\((0{,}6-1)\\times100=-40\\)</div>'
               '<div>\\((2-1)\\times100=100\\)<br>\\((0{,}995-1)\\times100=-0{,}5\\)</div></div>')
         + blk('conc', 'Tableau complété', '<div class="tw">' + table([[e, c] for e, c in zip(
             ['hausse de \\(35\\,\\%\\)', 'baisse de \\(40\\,\\%\\)', 'hausse de \\(100\\,\\%\\) (la valeur double)', 'baisse de \\(0{,}5\\,\\%\\)'], CM7)], H7) + '</div>')
         + blk('pg', 'Piège', '\\(\\CM=0{,}6\\)&nbsp;: baisse de \\(40\\,\\%\\), et non de \\(60\\,\\%\\).<br>'
               '\\(\\CM=2\\)&nbsp;: hausse de \\(100\\,\\%\\), et non de \\(200\\,\\%\\).')
         + gen('e7b'))
out.append(slide('ex7-b', 'Ex 7 · CM → évolution', entete(7, 'vert', '6 min', 6, 'Calculer', 'Lignes 5 à 8'), cons7('b'), corps))

# ================= Exercice 8 (objectif 6) =================
E8 = ['Un vélo électrique coûte \\(1\\,450\\)&nbsp;€. Son prix baisse de \\(12\\,\\%\\). Calculer son nouveau prix.',
      'Après une hausse de \\(8\\,\\%\\), un abonnement coûte \\(37{,}80\\)&nbsp;€. Quel était son prix avant la hausse&nbsp;?',
      'Un loyer passe de \\(650\\)&nbsp;€ à \\(676\\)&nbsp;€. Calculer le coefficient multiplicateur, puis en déduire le taux d\'évolution du loyer.']
hdr = lambda q: entete(8, 'bleu', '10 min', 6, 'Calculer', 'Question ' + str(q))

corps = (blk('rep', 'On repère',
             '<ul><li>Valeur initiale&nbsp;: \\(v_1=1\\,450\\)&nbsp;€.</li><li>Évolution&nbsp;: baisse de \\(12\\,\\%\\).</li>'
             '<li>On cherche la valeur finale \\(v_2\\).</li></ul>')
         + blk('form', 'Formules utilisées', '\\(\\CM=1-\\dfrac{t}{100}\\)&emsp;puis&emsp;\\(v_2=v_1\\times\\CM\\)')
         + blk('calc', 'Calculs', '\\(\\CM=1-\\dfrac{12}{100}=0{,}88\\)<br>\\(v_2=1\\,450\\times0{,}88=1\\,276\\)')
         + blk('conc', 'Conclusion', 'Le vélo coûte \\(1\\,276\\)&nbsp;€.')
         + gen('e8q1'))
out.append(slide('ex8-q1', 'Ex 8 · Q1', hdr(1), consigne('', E8, 1), corps, schema('q1', '1 450', '?', '×0,88')))

corps = (blk('rep', 'On repère',
             '<ul><li>Valeur finale (après la hausse)&nbsp;: \\(v_2=37{,}80\\)&nbsp;€.</li><li>Évolution&nbsp;: hausse de \\(8\\,\\%\\).</li>'
             '<li>On cherche la valeur initiale \\(v_1\\).</li></ul>')
         + blk('form', 'Formules utilisées', '\\(\\CM=1+\\dfrac{t}{100}\\)&emsp;puis&emsp;\\(v_1=\\dfrac{v_2}{\\CM}\\) (on remonte la flèche&nbsp;: on divise)')
         + blk('calc', 'Calculs', '\\(\\CM=1+\\dfrac{8}{100}=1{,}08\\)<br>\\(v_1=\\dfrac{37{,}80}{1{,}08}=35\\)<br>Vérification&nbsp;: \\(35\\times1{,}08=37{,}80\\).')
         + blk('conc', 'Conclusion', 'L\'abonnement coûtait \\(35\\)&nbsp;€.')
         + blk('pg', 'Piège', 'Ce n\'est pas \\(37{,}80\\times0{,}92\\approx34{,}78\\)&nbsp;: une baisse de \\(8\\,\\%\\) ne compense pas une hausse de \\(8\\,\\%\\) (elle ne porte pas sur la même valeur).')
         + gen('e8q2'))
out.append(slide('ex8-q2', 'Ex 8 · Q2', hdr(2), consigne('', E8, 2), corps, schema('q2', '?', '37,80', '×1,08', '÷1,08')))

corps = (blk('rep', 'On repère',
             '<ul><li>\\(v_1=650\\)&nbsp;€ et \\(v_2=676\\)&nbsp;€.</li>'
             '<li>On cherche le coefficient multiplicateur, puis le taux d\'évolution \\(t\\).</li></ul>')
         + blk('form', 'Formules utilisées', '\\(\\CM=\\dfrac{v_2}{v_1}\\)&emsp;puis&emsp;\\(t=(\\CM-1)\\times100\\)')
         + blk('calc', 'Calculs', '\\(\\CM=\\dfrac{676}{650}=1{,}04\\)<br>\\(t=(1{,}04-1)\\times100=4\\)')
         + blk('conc', 'Conclusion', '\\(\\CM=1{,}04>1\\)&nbsp;: le loyer a augmenté de \\(4\\,\\%\\).')
         + gen('e8q3'))
out.append(slide('ex8-q3', 'Ex 8 · Q3', hdr(3), consigne('', E8, 3), corps, schema('q3', '650', '676', '× ?')))

html = head + '<body>\n<div class="stage">\n' + ''.join(out) + tail
open(OUT, 'w', encoding='utf-8').write(html)
print('ok', len(html))
