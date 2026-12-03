import re, sys
SRC = sys.argv[1]   # diaporama modèle (ex33-84)
OUT = sys.argv[2]
model = open(SRC, encoding='utf-8').read()
head = model[:model.index('<body>')]
tail = model[model.index('  <div class="controls">'):]

head = head.replace('<title>Information chiffrée – Corrigé ex 33 (Q1 à Q3) et 84</title>',
                    '<title>Information chiffrée – Corrigé Feuille 7, exercices 1, 2 et 4</title>')
head = head.replace('/* Diaporama de correction (vidéoprojection) : contenu repris de « Séquence 4 - Exercices manuel - commun.tex / corrigés.tex » (ex 33 Q1 à Q3 et 84, objectif 8). Thème clair fixe. */',
                    '/* Diaporama de correction (vidéoprojection) : Feuille d\'exercices 7 (Séquence 4), exercices 1, 2 et 4 ; corrigés repris de « Séquence 4 - Feuille d\'exercices 7 - commun.tex ». Une diapo par question, terminée par un « Autre énoncé » et sa réponse. Thème clair fixe. */')
extra_css = """.consigne li.autreq, .consigne p.autreq { color: #ADB5BD; }
.consigne li.cur { font-weight: 600; }
.consigne li.cur::marker { color: var(--calc); }
.blk.autre { background: #E7F5FF; border-color: #1C7ED6; margin-top: .7em; } .blk.autre .blk-t { color: #1864AB; }
.blk.autre-rep { background: #fff; border-color: #74C0FC; border-left-style: dashed; } .blk.autre-rep .blk-t { color: #1864AB; }
.fig.sch2 svg { width: 24em; max-width: 100%; }
.blk.autre { position: relative; }
.blk.autre .de { position: absolute; top: .35em; right: .5em; font: inherit; font-size: .6em; font-weight: 600; color: #1864AB; background: #fff; border: 1px solid #74C0FC; border-radius: 999px; padding: .2em .8em; cursor: pointer; }
.blk.autre .de:hover { background: #D0EBFF; }
.blk.autre .blk-t { min-height: 1.9em; }
</style>"""
head = head.replace('</style>', extra_css, 1)

# Libellé des pastilles du bas : data-dot de la diapo.
tail = tail.replace("b.textContent = sl.querySelector('.pill').textContent.replace(/^Ex /, 'Ex ').replace(/ p (\\d+)/, ' p. $1');",
                    "b.textContent = sl.getAttribute('data-dot');")
assert "data-dot" in tail
tail = tail.replace("// Étapes de chaque diapo : chaque bloc (On repère, Formule, Calculs, Conclusion) et chaque question sans blocs.",
                    "// Étapes de chaque diapo : chaque bloc (On repère, Formule, Calculs, Conclusion, Autre énoncé, Réponse).")

def tri(uid, n, p, N, cache):
    """Triangle magique : n en haut, p à gauche, N à droite ; cache = 'n', 'p' ou 'N'."""
    form = {'n': 'n=p× N', 'p': 'p=n/N', 'N': 'N=n/p'}[cache]
    def v(x, key):
        return ('#6741D9', '?') if key == cache else ('#1D2733', x)
    cn, tn = v(n, 'n'); cp, tp = v(p, 'p'); cN, tN = v(N, 'N')
    return ('<span class="fig"><svg viewBox="0 0 160 158" width="160" height="158" font-family="Source Sans 3, sans-serif" role="img" aria-label="Triangle magique : on cache ' + cache + '">'
            '<path d="M10,110 L150,110 L80,8 z" fill="none" stroke="#6741D9" stroke-width="1.6"/><line x1="40" y1="64" x2="120" y2="64" stroke="#6741D9"/>'
            '<text x="80" y="97" text-anchor="middle" font-size="20" fill="#1D2733">×</text>'
            '<text x="80" y="38" text-anchor="middle" font-size="12" fill="#1D2733">n</text>'
            '<text x="80" y="56" text-anchor="middle" font-size="12" fill="' + cn + '">' + tn + '</text>'
            '<text x="55" y="82" text-anchor="middle" font-size="12" fill="#1D2733">p</text>'
            '<text x="55" y="100" text-anchor="middle" font-size="12" fill="' + cp + '">' + tp + '</text>'
            '<text x="105" y="82" text-anchor="middle" font-size="12" fill="#1D2733">N</text>'
            '<text x="105" y="100" text-anchor="middle" font-size="12" fill="' + cN + '">' + tN + '</text>'
            '<text x="80" y="128" text-anchor="middle" font-size="11" fill="#6741D9">on cache ' + cache + '</text>'
            '<text x="80" y="142" text-anchor="middle" font-size="11" fill="#6741D9">' + form + '</text></svg></span>')

def chaine(uid, a, b, c, m1, m2, mg):
    """Schéma proportion de proportion : A → B → C, flèche globale."""
    W, H, X = 136, 56, (6, 206, 406)
    def box(x, lines):
        s = '<rect x="%d" y="20" width="%d" height="%d" rx="6" fill="#fff" stroke="#1D2733" stroke-width="1.4"/>' % (x, W, H)
        if len(lines) == 1:
            s += '<text x="%d" y="54" text-anchor="middle" font-size="17" fill="#1D2733">%s</text>' % (x + W // 2, lines[0])
        else:
            s += ('<text x="%d" y="44" text-anchor="middle" font-size="16" fill="#1D2733">%s</text>'
                  '<text x="%d" y="64" text-anchor="middle" font-size="16" fill="#1D2733">%s</text>') % (x + W // 2, lines[0], x + W // 2, lines[1])
        return s
    mk = 'marker-end="url(#fl-' + uid + ')"'
    return ('<span class="fig sch2"><svg viewBox="0 0 548 150" width="548" height="150" font-family="Source Sans 3, sans-serif" role="img" aria-label="Schéma proportion de proportion">'
            '<defs><marker id="fl-' + uid + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1D2733"/></marker></defs>'
            + box(X[0], a) + box(X[1], b) + box(X[2], c) +
            '<line x1="144" y1="48" x2="204" y2="48" stroke="#1D2733" stroke-width="1.4" ' + mk + '/><text x="174" y="40" text-anchor="middle" font-size="15">' + m1 + '</text>'
            '<line x1="344" y1="48" x2="404" y2="48" stroke="#1D2733" stroke-width="1.4" ' + mk + '/><text x="374" y="40" text-anchor="middle" font-size="15">' + m2 + '</text>'
            '<path d="M74,78 Q274,150 474,78" fill="none" stroke="#339AF0" stroke-width="2.2" ' + mk + '/><text x="274" y="140" text-anchor="middle" font-size="16" fill="#1C7ED6" font-weight="600">' + mg + '</text></svg></span>')

def gen(key):
    """Autre énoncé tiré au hasard (générateurs JS) + sa réponse."""
    return ('<div class="blk autre" data-gen="' + key + '"><div class="blk-t">Autre énoncé</div>'
            '<button type="button" class="de" title="Nouvel énoncé (touche N)">🎲 Nouvel énoncé</button>'
            '<div class="blk-c gen-enonce"></div></div>\n'
            '<div class="blk autre-rep"><div class="blk-t">Réponse</div><div class="blk-c gen-rep"></div></div>\n')

def blk(cls, title, content):
    return '<div class="blk ' + cls + '"><div class="blk-t">' + title + '</div><div class="blk-c">' + content + '</div></div>\n'

def entete(num, stars, temps, obj, comp, q):
    st = {'vert': '<span class="stars" style="color:var(--star-green)">★<span style="color:#CED4DA">★★</span></span>',
          'bleu': '<span class="stars" style="color:var(--star-blue)">★★<span style="color:#CED4DA">★</span></span>'}[stars]
    return ('<div class="exo-h"><span class="pill">Exercice ' + str(num) + '</span>' + st +
            '<span class="temps">⏱ ' + temps + '</span><span class="qq-n">Question ' + str(q) + '</span>'
            '<span class="comp"><span class="objn">Objectif ' + str(obj) + '</span> · ' + comp + '</span></div>\n')

def consigne(intro, items, cur):
    s = '<div class="consigne">' + (intro if intro else '') + '<ol>'
    for i, it in enumerate(items, 1):
        s += '<li class="' + ('cur' if i == cur else 'autreq') + '">' + it + '</li>'
    return s + '</ol></div>\n'

def slide(sid, dot, hdr, cons, corps, figs=None):
    s = '<section class="slide" id="' + sid + '" data-dot="' + dot + '" hidden>\n' + hdr + cons + '<div class="corr-b">'
    if figs:
        s += '<div class="avec"><div>\n' + corps + '</div><div class="figs">' + figs + '</div></div>'
    else:
        s += corps
    return s + '</div>\n</section>\n'

out = []

# ================= Exercice 1 =================
E1 = ['Compléter le tableau (fractions irréductibles).' + '<div class="tw"><table class="t"><tr><td class="hd">Fraction</td><td>\\(\\dfrac34\\)</td><td></td><td></td><td>\\(\\dfrac{2}{25}\\)</td><td></td></tr><tr><td class="hd">Décimal</td><td></td><td>\\(0{,}35\\)</td><td></td><td></td><td></td></tr><tr><td class="hd">Pourcentage</td><td></td><td></td><td>\\(12{,}5\\,\\%\\)</td><td></td><td>\\(4\\,\\%\\)</td></tr></table></div>',
      'Un lycée compte \\(1\\,250\\) élèves, dont \\(375\\) en Seconde. Calculer la proportion d\'élèves de Seconde dans ce lycée. L\'écrire sous forme de fraction irréductible, de nombre décimal et de pourcentage.']
E1_short = ['Compléter le tableau (fractions irréductibles).', E1[1]]
hdr = lambda q: entete(1, 'vert', '6 min', 1, 'Représenter', q)

corps = (blk('form', 'Méthode',
             '<ul><li>Fraction → décimal&nbsp;: on divise le numérateur par le dénominateur.</li>'
             '<li>Décimal → pourcentage&nbsp;: on multiplie par \\(100\\).</li>'
             '<li>Pourcentage → décimal → fraction&nbsp;: on divise par \\(100\\), puis on simplifie la fraction décimale.</li></ul>')
         + blk('calc', 'Calculs',
               '<div class="grid2"><div>\\(\\dfrac34=3\\div4=0{,}75=75\\,\\%\\)<br>'
               '\\(0{,}35=\\dfrac{35}{100}=\\dfrac{7}{20}\\)&emsp;et&emsp;\\(0{,}35=35\\,\\%\\)<br>'
               '\\(12{,}5\\,\\%=0{,}125=\\dfrac{125}{1\\,000}=\\dfrac18\\)</div><div>'
               '\\(\\dfrac{2}{25}=2\\div25=0{,}08=8\\,\\%\\)<br>'
               '\\(4\\,\\%=0{,}04=\\dfrac{4}{100}=\\dfrac{1}{25}\\)</div></div>')
         + blk('conc', 'Tableau complété',
               '<div class="tw"><table class="t"><tr><td class="hd">Fraction</td><td>\\(\\dfrac34\\)</td><td>\\(\\dfrac{7}{20}\\)</td><td>\\(\\dfrac18\\)</td><td>\\(\\dfrac{2}{25}\\)</td><td>\\(\\dfrac{1}{25}\\)</td></tr><tr><td class="hd">Décimal</td><td>\\(0{,}75\\)</td><td>\\(0{,}35\\)</td><td>\\(0{,}125\\)</td><td>\\(0{,}08\\)</td><td>\\(0{,}04\\)</td></tr><tr><td class="hd">Pourcentage</td><td>\\(75\\,\\%\\)</td><td>\\(35\\,\\%\\)</td><td>\\(12{,}5\\,\\%\\)</td><td>\\(8\\,\\%\\)</td><td>\\(4\\,\\%\\)</td></tr></table></div>')
         + gen('e1q1'))
out.append(slide('ex1-q1', 'Ex 1 · Q1', hdr(1), consigne('', [E1[0], E1_short[1]], 1), corps))

corps = (blk('rep', 'On repère',
             '<ul><li>Le tout&nbsp;: les élèves du lycée, \\(N=1\\,250\\).</li><li>La partie&nbsp;: les élèves de Seconde, \\(n=375\\).</li>'
             '<li>On connaît la partie et le tout&nbsp;; on cherche la proportion \\(p\\).</li></ul>')
         + blk('form', 'Formule utilisée', '\\(p=\\dfrac{n}{N}\\)')
         + blk('calc', 'Calculs', '\\(p=\\dfrac{375}{1\\,250}=\\dfrac{3}{10}=0{,}3=30\\,\\%\\)<br>Vérification&nbsp;: \\(0\\leqslant p\\leqslant1\\).')
         + blk('conc', 'Conclusion', '\\(30\\,\\%\\) des élèves du lycée sont en Seconde.')
         + gen('e1q2'))
out.append(slide('ex1-q2', 'Ex 1 · Q2', hdr(2), consigne('', E1_short, 2), corps, tri('e1q2', '375', '?', '1 250', 'p')))

# ================= Exercice 2 =================
E2 = ['Le forfait mobile de Léa comprend \\(80\\)&nbsp;Go. Elle en a déjà utilisé \\(35\\,\\%\\). Combien de Go a-t-elle utilisés&nbsp;?',
      'Dans une commune, \\(18\\,\\%\\) des habitants ont moins de \\(15\\)&nbsp;ans, soit \\(1\\,350\\) personnes. Combien d\'habitants compte cette commune&nbsp;?',
      '\\(42\\,\\%\\) d\'un nombre est égal à \\(63\\). Quel est ce nombre&nbsp;?']
hdr = lambda q: entete(2, 'vert', '6 min', 2, 'Calculer', q)

corps = (blk('rep', 'On repère',
             '<ul><li>Le tout&nbsp;: le forfait, \\(N=80\\)&nbsp;Go.</li><li>La proportion&nbsp;: \\(p=35\\,\\%=0{,}35\\).</li>'
             '<li>La partie (inconnue)&nbsp;: les Go utilisés, \\(n\\).</li></ul>')
         + blk('form', 'Formule utilisée', 'On cherche la partie&nbsp;: \\(n=p\\times N\\).')
         + blk('calc', 'Calculs', '\\(n=0{,}35\\times80=28\\)')
         + blk('conc', 'Conclusion', 'Léa a utilisé \\(28\\)&nbsp;Go.')
         + gen('e2q1'))
out.append(slide('ex2-q1', 'Ex 2 · Q1', hdr(1), consigne('', E2, 1), corps, tri('e2q1', '?', '0,35', '80', 'n')))

corps = (blk('rep', 'On repère',
             '<ul><li>Le tout (inconnu)&nbsp;: les habitants de la commune, \\(N\\).</li><li>La proportion&nbsp;: \\(p=18\\,\\%=0{,}18\\).</li>'
             '<li>La partie&nbsp;: les moins de \\(15\\)&nbsp;ans, \\(n=1\\,350\\).</li></ul>')
         + blk('form', 'Formule utilisée', 'On cherche le tout&nbsp;: \\(N=\\dfrac{n}{p}\\).')
         + blk('calc', 'Calculs', '\\(N=\\dfrac{1\\,350}{0{,}18}=7\\,500\\)<br>Vérification&nbsp;: \\(1\\,350<7\\,500\\) (la partie est plus petite que le tout).')
         + blk('conc', 'Conclusion', 'La commune compte \\(7\\,500\\) habitants.')
         + gen('e2q2'))
out.append(slide('ex2-q2', 'Ex 2 · Q2', hdr(2), consigne('', E2, 2), corps, tri('e2q2', '1 350', '0,18', '?', 'N')))

corps = (blk('rep', 'On repère',
             '<ul><li>« \\(42\\,\\%\\) d\'un nombre »&nbsp;: le nombre cherché est le tout \\(N\\).</li>'
             '<li>La proportion&nbsp;: \\(p=0{,}42\\)&nbsp;; la partie&nbsp;: \\(n=63\\).</li></ul>')
         + blk('form', 'Formule utilisée', 'On cherche le tout&nbsp;: \\(N=\\dfrac{n}{p}\\).')
         + blk('calc', 'Calculs', '\\(N=\\dfrac{63}{0{,}42}=150\\)<br>Vérification&nbsp;: \\(0{,}42\\times150=63\\).')
         + blk('conc', 'Conclusion', 'Le nombre cherché est \\(150\\).')
         + gen('e2q3'))
out.append(slide('ex2-q3', 'Ex 2 · Q3', hdr(3), consigne('', E2, 3), corps, tri('e2q3', '63', '0,42', '?', 'N')))

# ================= Exercice 4 =================
I4 = 'Dans un lycée de \\(1\\,200\\) élèves, \\(45\\,\\%\\) des élèves sont des filles. Parmi les filles, \\(40\\,\\%\\) sont inscrites à l\'association sportive (AS).'
E4 = ['Quelle proportion des élèves du lycée sont des filles inscrites à l\'AS&nbsp;? Donner le résultat en pourcentage.',
      'Combien de filles sont inscrites à l\'AS&nbsp;?',
      'Parmi les garçons, \\(50\\,\\%\\) sont inscrits à l\'AS. Quelle proportion des élèves du lycée sont inscrits à l\'AS&nbsp;?']
A4 = 'Une entreprise compte \\(800\\) salariés. \\(60\\,\\%\\) des salariés travaillent à l\'atelier et, parmi eux, \\(25\\,\\%\\) travaillent de nuit.'
hdr = lambda q: entete(4, 'bleu', '8 min', 3, 'Modéliser', q)

corps = (blk('rep', 'On repère',
             '<ul><li>\\(p_1=0{,}45\\)&nbsp;: proportion de filles parmi les élèves.</li>'
             '<li>\\(p_2=0{,}40\\)&nbsp;: proportion d\'inscrites à l\'AS parmi les filles.</li></ul>')
         + blk('form', 'Formule utilisée', 'Proportion de proportion&nbsp;: \\(p=p_1\\times p_2\\).')
         + blk('calc', 'Calculs', '\\(p=0{,}45\\times0{,}40=0{,}18\\)')
         + blk('conc', 'Conclusion', '\\(18\\,\\%\\) des élèves du lycée sont des filles inscrites à l\'AS.')
         + gen('e4q1'))
out.append(slide('ex4-q1', 'Ex 4 · Q1', hdr(1), consigne(I4, E4, 1), corps,
                 chaine('e4q1', ['élèves'], ['filles'], ['filles', 'inscrites à l\'AS'], '×0,45', '×0,40', '×0,18')))

corps = (blk('rep', 'On repère',
             '<ul><li>Le tout&nbsp;: les élèves du lycée, \\(N=1\\,200\\).</li>'
             '<li>La proportion (question 1)&nbsp;: \\(p=0{,}18\\).</li><li>La partie (inconnue)&nbsp;: les filles inscrites à l\'AS, \\(n\\).</li></ul>')
         + blk('form', 'Formule utilisée', 'On cherche la partie&nbsp;: \\(n=p\\times N\\).')
         + blk('calc', 'Calculs', '\\(n=0{,}18\\times1\\,200=216\\)<br><span style="color:var(--muted)">Autre méthode&nbsp;: \\(0{,}45\\times1\\,200=540\\) filles, puis \\(0{,}40\\times540=216\\).</span>')
         + blk('conc', 'Conclusion', '\\(216\\) filles sont inscrites à l\'AS.')
         + gen('e4q2'))
out.append(slide('ex4-q2', 'Ex 4 · Q2', hdr(2), consigne(I4, E4, 2), corps, tri('e4q2', '?', '0,18', '1 200', 'n')))

corps = (blk('rep', 'On repère',
             '<ul><li>Les garçons représentent \\(100\\,\\%-45\\,\\%=55\\,\\%\\) des élèves&nbsp;: \\(p_1\'=0{,}55\\).</li>'
             '<li>\\(p_2\'=0{,}50\\)&nbsp;: proportion d\'inscrits à l\'AS parmi les garçons.</li></ul>')
         + blk('form', 'Formule utilisée', '\\(p=p_1\'\\times p_2\'\\), puis on additionne les deux proportions&nbsp;: même population (les élèves du lycée) et aucun élève à la fois fille et garçon.')
         + blk('calc', 'Calculs', 'Garçons inscrits&nbsp;: \\(0{,}55\\times0{,}50=0{,}275\\), soit \\(27{,}5\\,\\%\\) des élèves.<br>Total&nbsp;: \\(18\\,\\%+27{,}5\\,\\%=45{,}5\\,\\%\\).')
         + blk('conc', 'Conclusion', '\\(45{,}5\\,\\%\\) des élèves du lycée sont inscrits à l\'AS.')
         + blk('pg', 'Piège', 'Ce n\'est pas \\(40\\,\\%+50\\,\\%=90\\,\\%\\)&nbsp;: ces deux pourcentages ne portent pas sur la même population (les filles d\'un côté, les garçons de l\'autre).')
         + gen('e4q3'))
out.append(slide('ex4-q3', 'Ex 4 · Q3', hdr(3), consigne(I4, E4, 3), corps,
                 chaine('e4q3', ['élèves'], ['garçons'], ['garçons', 'inscrits à l\'AS'], '×0,55', '×0,50', '×0,275')))

import os
GENJS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sequence4-correction-feuille7-generateurs.js'), encoding='utf-8').read()
tail = tail.replace("  // « …diaporama.html#3 » ouvre directement la 3e diapositive.",
    "  // Nouvel énoncé tiré : on recache sa réponse.\n"
    "  window.diapoCacherReponse = function (blk) { var k = data[cur].steps.indexOf(blk); if (k >= 0 && step > k + 1) { step = k + 1; render(); } };\n"
    "  // « …diaporama.html#3 » ouvre directement la 3e diapositive.")
assert 'diapoCacherReponse' in tail
tail = tail.replace('<script>\nwindow.MathJax', '<script>\n' + GENJS + '</script>\n<script>\nwindow.MathJax', 1)
assert 'GEN.e4q3' in tail
html = head + '<body>\n<div class="stage">\n' + ''.join(out) + tail
open(OUT, 'w', encoding='utf-8').write(html)

# ================= Synthèse (vue par défaut) : énoncé + corrigé + détail au clic =================
# Contenu construit par sequence4-correction-feuille7-ex1-2-4-synthese.js (énoncé de la feuille et « Nouvel énoncé »).
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sequence4_feuille7_diapo as D
sy = [D.synth_ex(D.entete(1, 'vert', '6 min', 1, 'Représenter'), '', '', [], None, 0, 'e1', True),
      D.synth_ex(D.entete(2, 'vert', '6 min', 2, 'Calculer'), '', '', [], None, 2, 'e2', True),
      D.synth_ex(D.entete(4, 'bleu', '8 min', 3, 'Modéliser'), '', '', [], None, 5, 'e4', True)]
D.ajouter_synthese(OUT, 'Corrigé Feuille 7', ['Exercice 1', 'Exercice 2', 'Exercice 4'], sy,
                   'sequence4-correction-feuille7-ex1-2-4-synthese.js')
