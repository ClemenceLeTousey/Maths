"""Diaporama de correction Feuille 7 (Séquence 4), exercices 9 et 10 — même présentation que les
diaporamas ex 1, 2, 4 et ex 5, 7, 8 (partie commune : sequence4_feuille7_diapo.py).
Usage : python3 sequence4-correction-feuille7-ex9-10-diaporama.py <diaporama modèle ex33-84> <sortie>"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sequence4_feuille7_diapo import *   # page(), blk(), gen(), entete(), consigne(), slide(), schema(), VIOLET, INK


def chaine(uid, valeurs, fleches, globale):
    """Évolutions successives : v1 → v2 → v3 (→ v4), flèches « ×CM » au-dessus, flèche globale « ×CM_g » en dessous."""
    n = len(valeurs)
    W, G = 84, 62
    xs = [6 + i * (W + G) for i in range(n)]
    larg = xs[-1] + W + 6
    mk = 'url(#fl-' + uid + ')'
    s = ('<span class="fig schch"><svg viewBox="0 0 %d 160" width="%d" height="160" font-family="Source Sans 3, sans-serif" role="img" aria-label="Schéma des évolutions successives">' % (larg, larg) +
         '<defs><marker id="fl-' + uid + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + INK + '"/></marker></defs>')
    for i, (x, v) in enumerate(zip(xs, valeurs)):
        s += ('<rect x="%d" y="44" width="%d" height="40" rx="6" fill="#fff" stroke="%s" stroke-width="1.4"/>' % (x, W, INK) +
              '<text x="%d" y="34" text-anchor="middle" font-size="14" fill="#5B6878">v%s</text>' % (x + W // 2, '₁₂₃₄'[i]) +
              '<text x="%d" y="70" text-anchor="middle" font-size="18" fill="%s">%s</text>' % (x + W // 2, VIOLET if v == '?' else INK, v))
    for i, f in enumerate(fleches):
        x1, x2 = xs[i] + W + 2, xs[i + 1] - 2
        s += ('<line x1="%d" y1="64" x2="%d" y2="64" stroke="%s" stroke-width="1.4" marker-end="%s"/>' % (x1, x2, INK, mk) +
              '<text x="%d" y="22" text-anchor="middle" font-size="16" fill="#1C7ED6">%s</text>' % ((x1 + x2) // 2, f))
    xa, xb = xs[0] + W // 2, xs[-1] + W // 2
    s += ('<path d="M%d,88 Q%d,150 %d,88" fill="none" stroke="#339AF0" stroke-width="2.2" marker-end="%s"/>' % (xa, (xa + xb) // 2, xb, mk) +
          '<text x="%d" y="152" text-anchor="middle" font-size="16" fill="#1C7ED6" font-weight="600">%s</text>' % ((xa + xb) // 2, globale))
    return s + '</svg></span>'


out = []

# ================= Exercice 9 (objectif 7) =================
E9 = ['Le prix d\'une console augmente de \\(15\\,\\%\\), puis baisse de \\(20\\,\\%\\). Calculer le coefficient multiplicateur global et en déduire l\'évolution globale du prix.',
      'La console coûtait \\(400\\)&nbsp;€ au départ. Combien coûte-t-elle après les deux évolutions&nbsp;?',
      'Le résultat change-t-il si la baisse a lieu avant la hausse&nbsp;? Justifier.',
      'La population d\'une ville augmente de \\(5\\,\\%\\) par an pendant trois ans. Calculer le taux d\'évolution global, arrondi au centième de pourcent. Est-ce \\(15\\,\\%\\)&nbsp;?']
hdr = lambda q: entete(9, 'bleu', '10 min', 7, 'Raisonner', 'Question ' + str(q))

corps = (blk('rep', 'On repère',
             '<ul><li>Première évolution&nbsp;: hausse de \\(15\\,\\%\\).</li><li>Deuxième évolution&nbsp;: baisse de \\(20\\,\\%\\).</li>'
             '<li>On cherche le coefficient multiplicateur global \\(\\CM_g\\), puis le taux global \\(t\\).</li></ul>')
         + blk('form', 'Formules utilisées', '\\(\\CM_g=\\CM_1\\times\\CM_2\\)&emsp;puis&emsp;\\(t=(\\CM_g-1)\\times100\\)')
         + blk('calc', 'Calculs', '\\(\\CM_1=1+\\dfrac{15}{100}=1{,}15\\)&emsp;et&emsp;\\(\\CM_2=1-\\dfrac{20}{100}=0{,}8\\)<br>'
               '\\(\\CM_g=1{,}15\\times0{,}8=0{,}92\\)<br>\\(t=(0{,}92-1)\\times100=-8\\)')
         + blk('conc', 'Conclusion', 'Le prix baisse globalement de \\(8\\,\\%\\).')
         + blk('pg', 'Piège', 'Ce n\'est pas \\(+15\\,\\%-20\\,\\%=-5\\,\\%\\)&nbsp;: les taux successifs ne s\'additionnent pas, on multiplie les coefficients.')
         + gen('e9q1'))
out.append(slide('ex9-q1', 'Ex 9 · Q1', hdr(1), consigne('', E9, 1), corps,
                 chaine('q1', ['', '', ''], ['×1,15', '×0,8'], '×0,92')))

corps = (blk('rep', 'On repère',
             '<ul><li>Valeur de départ&nbsp;: \\(v_1=400\\)&nbsp;€.</li><li>Coefficient global (question 1)&nbsp;: \\(\\CM_g=0{,}92\\).</li>'
             '<li>On cherche la valeur finale \\(v_3\\).</li></ul>')
         + blk('form', 'Formule utilisée', '\\(v_3=v_1\\times\\CM_g\\)')
         + blk('calc', 'Calculs', '\\(v_3=400\\times0{,}92=368\\)<br>'
               '<span style="color:var(--muted)">Autre méthode, étape par étape&nbsp;: \\(400\\times1{,}15=460\\), puis \\(460\\times0{,}8=368\\).</span>')
         + blk('conc', 'Conclusion', 'La console coûte \\(368\\)&nbsp;€.')
         + gen('e9q2'))
out.append(slide('ex9-q2', 'Ex 9 · Q2', hdr(2), consigne('', E9, 2), corps,
                 chaine('q2', ['400', '460', '?'], ['×1,15', '×0,8'], '×0,92')))

corps = (blk('rep', 'On repère',
             '<ul><li>Baisse d\'abord&nbsp;: \\(\\CM_1=0{,}8\\)&nbsp;; hausse ensuite&nbsp;: \\(\\CM_2=1{,}15\\).</li></ul>')
         + blk('form', 'Propriété utilisée', '\\(\\CM_g=\\CM_1\\times\\CM_2\\), et l\'ordre des facteurs d\'un produit ne change pas le résultat.')
         + blk('calc', 'Calculs', '\\(\\CM_g=0{,}8\\times1{,}15=0{,}92\\)&emsp;et&emsp;\\(1{,}15\\times0{,}8=0{,}92\\)')
         + blk('conc', 'Conclusion', 'Non&nbsp;: dans les deux cas, le prix baisse globalement de \\(8\\,\\%\\) (la console coûte toujours \\(368\\)&nbsp;€).')
         + gen('e9q3'))
out.append(slide('ex9-q3', 'Ex 9 · Q3', hdr(3), consigne('', E9, 3), corps,
                 chaine('q3', ['', '', ''], ['×0,8', '×1,15'], '×0,92')))

corps = (blk('rep', 'On repère',
             '<ul><li>Trois hausses successives de \\(5\\,\\%\\)&nbsp;: \\(\\CM=1+\\dfrac{5}{100}=1{,}05\\) chaque année.</li>'
             '<li>On cherche le taux global, arrondi au centième.</li></ul>')
         + blk('form', 'Formules utilisées', '\\(\\CM_g=1{,}05\\times1{,}05\\times1{,}05=1{,}05^3\\)&emsp;puis&emsp;\\(t=(\\CM_g-1)\\times100\\)')
         + blk('calc', 'Calculs', '\\(\\CM_g=1{,}05^3=1{,}157\\,625\\)<br>\\(t=(1{,}157\\,625-1)\\times100=15{,}762\\,5\\approx15{,}76\\)')
         + blk('conc', 'Conclusion', 'La population augmente globalement d\'environ \\(15{,}76\\,\\%\\), et non de \\(15\\,\\%\\).')
         + blk('pg', 'Piège', 'Les taux successifs ne s\'additionnent pas&nbsp;: chaque hausse porte sur une valeur déjà augmentée.')
         + gen('e9q4'))
out.append(slide('ex9-q4', 'Ex 9 · Q4', hdr(4), consigne('', E9, 4), corps,
                 chaine('q4', ['', '', '', ''], ['×1,05', '×1,05', '×1,05'], '×1,157 625')))

# ================= Exercice 10 (objectif 8) =================
E10 = ['Le prix d\'un article augmente de \\(25\\,\\%\\). Quelle évolution faut-il ensuite appliquer pour revenir au prix initial&nbsp;?',
       'Pendant les soldes, un manteau est vendu avec une remise de \\(40\\,\\%\\). De quel pourcentage faudrait-il augmenter le prix soldé pour retrouver le prix initial&nbsp;? Arrondir au centième.',
       'Tom affirme&nbsp;: «&nbsp;après une baisse de \\(10\\,\\%\\), il suffit d\'une hausse de \\(10\\,\\%\\) pour revenir au départ&nbsp;». A-t-il raison&nbsp;?']
hdr = lambda q: entete(10, 'bleu', '8 min', 8, 'Calculer', 'Question ' + str(q))
F_REC = '\\(\\CM_{\\text{rec}}=\\dfrac{1}{\\CM}\\)&emsp;puis&emsp;\\(t=(\\CM_{\\text{rec}}-1)\\times100\\)'

corps = (blk('rep', 'On repère',
             '<ul><li>Évolution de départ&nbsp;: hausse de \\(25\\,\\%\\).</li>'
             '<li>On cherche l\'évolution réciproque, qui ramène au prix initial.</li></ul>')
         + blk('form', 'Formules utilisées', F_REC)
         + blk('calc', 'Calculs', '\\(\\CM=1+\\dfrac{25}{100}=1{,}25\\)<br>\\(\\CM_{\\text{rec}}=\\dfrac{1}{1{,}25}=0{,}8\\)<br>\\(t=(0{,}8-1)\\times100=-20\\)')
         + blk('conc', 'Conclusion', 'Il faut une baisse de \\(20\\,\\%\\).')
         + blk('pg', 'Piège', 'Ce n\'est pas une baisse de \\(25\\,\\%\\)&nbsp;: \\(1{,}25\\times0{,}75=0{,}937\\,5\\neq1\\).')
         + gen('e10q1'))
out.append(slide('ex10-q1', 'Ex 10 · Q1', hdr(1), consigne('', E10, 1), corps, schema('r1', '', '', '×1,25', '×0,8')))

corps = (blk('rep', 'On repère',
             '<ul><li>Évolution de départ&nbsp;: baisse de \\(40\\,\\%\\) (la remise).</li>'
             '<li>On cherche la hausse qui ramène au prix initial, arrondie au centième.</li></ul>')
         + blk('form', 'Formules utilisées', F_REC)
         + blk('calc', 'Calculs', '\\(\\CM=1-\\dfrac{40}{100}=0{,}6\\)<br>\\(\\CM_{\\text{rec}}=\\dfrac{1}{0{,}6}\\approx1{,}666\\,7\\)<br>\\(t=(1{,}666\\,7-1)\\times100\\approx66{,}67\\)')
         + blk('conc', 'Conclusion', 'Il faut augmenter le prix soldé d\'environ \\(66{,}67\\,\\%\\).')
         + blk('pg', 'Piège', 'Ce n\'est pas \\(40\\,\\%\\)&nbsp;: la hausse porte sur le prix soldé, plus petit que le prix initial.')
         + gen('e10q2'))
out.append(slide('ex10-q2', 'Ex 10 · Q2', hdr(2), consigne('', E10, 2), corps, schema('r2', '', '', '×0,6', '×1,666 7')))

corps = (blk('rep', 'On repère',
             '<ul><li>Baisse de \\(10\\,\\%\\)&nbsp;: \\(\\CM_1=0{,}9\\)&nbsp;; hausse de \\(10\\,\\%\\)&nbsp;: \\(\\CM_2=1{,}1\\).</li>'
             '<li>On revient au départ si et seulement si \\(\\CM_g=1\\).</li></ul>')
         + blk('form', 'Formules utilisées', '\\(\\CM_g=\\CM_1\\times\\CM_2\\)&emsp;;&emsp;' + F_REC)
         + blk('calc', 'Calculs', '\\(\\CM_g=0{,}9\\times1{,}1=0{,}99\\neq1\\) (il manque \\(1\\,\\%\\)).<br>'
               '\\(\\CM_{\\text{rec}}=\\dfrac{1}{0{,}9}\\approx1{,}111\\,1\\)&emsp;et&emsp;\\(t=(1{,}111\\,1-1)\\times100\\approx11{,}11\\)')
         + blk('conc', 'Conclusion', 'Tom a tort&nbsp;: il faut une hausse d\'environ \\(11{,}11\\,\\%\\).')
         + gen('e10q3'))
out.append(slide('ex10-q3', 'Ex 10 · Q3', hdr(3), consigne('', E10, 3), corps, schema('r3', '', '', '×0,9', '×1,111 1')))

page(sys.argv[1], sys.argv[2], 'exercices 9 et 10', 'sequence4-correction-feuille7-ex9-10-generateurs.js',
     os.path.basename(__file__), out)

# ================= Synthèse (vue par défaut) : énoncé + corrigé + détail au clic =================
# Contenu construit par sequence4-correction-feuille7-ex9-10-synthese.js (énoncé de la feuille et « Nouvel énoncé »).
sy = [synth_ex(entete(9, 'bleu', '10 min', 7, 'Raisonner'), '', '', [], None, 0, 'e9', True),
      synth_ex(entete(10, 'bleu', '8 min', 8, 'Calculer'), '', '', [], None, 4, 'e10', True)]
ajouter_synthese(sys.argv[2], 'Corrigé Feuille 7', ['Exercice 9', 'Exercice 10'], sy, 'sequence4-correction-feuille7-ex9-10-synthese.js')
