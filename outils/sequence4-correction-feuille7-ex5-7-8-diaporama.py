"""Diaporama de correction Feuille 7 (Séquence 4), exercices 5, 7 et 8 — même présentation que
sequence4-correction-feuille7-diaporama.py (ex 1, 2, 4).
Usage : python3 sequence4-correction-feuille7-ex5-7-8-diaporama.py <diaporama modèle ex33-84> <sortie>"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sequence4_feuille7_diapo import *   # page(), blk(), gen(), entete(), consigne(), slide(), table(), schema()
from sequence4_feuille7_diapo import _fr

out = []

# ================= Exercice 5 (objectif 4) =================
L5 = [['Abonnés d\'une chaîne', '\\(12\\,500\\)', '\\(15\\,000\\)'],
      ['Ticket de bus (€)', '\\(1{,}60\\)', '\\(1{,}80\\)'],
      ['Habitants d\'un village', '\\(840\\)', '\\(798\\)'],
      ['Note d\'Inès (sur 20)', '\\(12\\)', '\\(13\\)']]
H5 = ['', '\\(v_1\\)', '\\(v_2\\)', 'Variation absolue', 'Taux d\'évolution']
R5 = [['\\(+2\\,500\\)', '\\(\\dfrac{15\\,000-12\\,500}{12\\,500}=+20\\,\\%\\)'],
      ['\\(+0{,}20\\)&nbsp;€', '\\(\\dfrac{1{,}80-1{,}60}{1{,}60}=+12{,}5\\,\\%\\)'],
      ['\\(-42\\)', '\\(\\dfrac{798-840}{840}=-5\\,\\%\\)'],
      ['\\(+1\\)', '\\(\\dfrac{13-12}{12}\\approx+8{,}33\\,\\%\\)']]
cons5 = consigne('Compléter le tableau. Arrondir les taux au centième si besoin.'
                 '<div class="tw">' + table([l + ['', ''] for l in L5], H5) + '</div>')
corps = (blk('form', 'Formules utilisées',
             '<ul><li>Variation absolue&nbsp;: \\(v_2-v_1\\).</li>'
             '<li>Taux d\'évolution&nbsp;: \\(t=\\dfrac{v_2-v_1}{v_1}\\), écrit en pourcentage.</li></ul>')
         + blk('calc', 'Calculs',
               'Abonnés&nbsp;: \\(15\\,000-12\\,500=2\\,500\\)&emsp;et&emsp;\\(t=\\dfrac{15\\,000-12\\,500}{12\\,500}=\\dfrac{2\\,500}{12\\,500}=0{,}2=20\\,\\%\\)<br>'
               'Ticket&nbsp;: \\(1{,}80-1{,}60=0{,}20\\)&nbsp;€&emsp;et&emsp;\\(t=\\dfrac{1{,}80-1{,}60}{1{,}60}=\\dfrac{0{,}20}{1{,}60}=0{,}125=12{,}5\\,\\%\\)<br>'
               'Village&nbsp;: \\(798-840=-42\\)&emsp;et&emsp;\\(t=\\dfrac{798-840}{840}=\\dfrac{-42}{840}=-0{,}05=-5\\,\\%\\)<br>'
               'Note&nbsp;: \\(13-12=1\\)&emsp;et&emsp;\\(t=\\dfrac{13-12}{12}=\\dfrac{1}{12}\\approx0{,}0833\\approx8{,}33\\,\\%\\) (arrondi au centième)')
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

# ================= Synthèse (vue par défaut) : énoncé + tableau réponse cliquable =================
NB = lambda x: '<span style="white-space:nowrap">' + x + '</span>'
sy = []

# --- Ex 5 ---
X5 = [  # (clé, libellé, v2, v1, variation, résultat exact, taux)
    ('a', 'Abonnés', '15\\,000', '12\\,500', '2\\,500', '=0{,}2=20\\,\\%', '\\(+20\\,\\%\\)'),
    ('b', 'Ticket de bus', '1{,}80', '1{,}60', '0{,}20', '=0{,}125=12{,}5\\,\\%', '\\(+12{,}5\\,\\%\\)'),
    ('c', 'Habitants', '798', '840', '-42', '=-0{,}05=-5\\,\\%', '\\(-5\\,\\%\\)'),
    ('d', 'Note d\'Inès', '13', '12', '1', '\\approx0{,}0833\\approx8{,}33\\,\\%', '\\(\\approx+8{,}33\\,\\%\\)'),
]
lig5, xp5 = [], []
for (k, lab, v2, v1, va, res, tx), l in zip(X5, L5):
    vac = '\\(' + ('+' if not va.startswith('-') else '') + va + '\\)' + ('&nbsp;€' if k == 'b' else '')
    lig5.append(l + [rp('e5' + k + 'v', vac), rp('e5' + k + 't', tx)])
    xp5.append(xp('e5' + k + 'v', lab + ' · variation absolue', NB('\\(v_2-v_1=' + v2 + '-' + v1 + '=' + va + '\\)')))
    xp5.append(xp('e5' + k + 't', lab + ' · taux d\'évolution',
                  NB('\\(t=\\dfrac{v_2-v_1}{v_1}=\\dfrac{' + v2 + '-' + v1 + '}{' + v1 + '}' + res + '\\)')))
sy.append(synth_ex(entete(5, 'vert', '8 min', 4, 'Calculer'),
                   'Compléter le tableau. Arrondir les taux au centième si besoin.<div class="tw">' + table([l + ['', ''] for l in L5], H5) + '</div>',
                   stable(H5, lig5), xp5, None, 0, 'e5'))

# --- Ex 7 ---
CMa = [('1{,}07', '+', '7'), ('0{,}82', '-', '18'), ('2{,}2', '+', '120'), ('0{,}975', '-', '2{,}5')]
EVb = [('hausse de \\(35\\,\\%\\)', '1{,}35', '35'), ('baisse de \\(40\\,\\%\\)', '0{,}6', '-40'),
       ('hausse de \\(100\\,\\%\\)', '2', '100'), ('baisse de \\(0{,}5\\,\\%\\)', '0{,}995', '-0{,}5')]
la, lb, xp7 = [], [], []
for i, (e, (c, sg, t)) in enumerate(zip(EV7, CMa), 1):
    la.append([e, rp('e7a%d' % i, '\\(' + c + '\\)')])
    xp7.append(xp('e7a%d' % i, e, NB('\\(\\CM=1' + sg + '\\dfrac{t}{100}=1' + sg + '\\dfrac{' + t + '}{100}=' + c + '\\)')))
# CM -> taux : trois méthodes (barre de l'activité, formule, retour à la définition 1 ± t/100)
EVb3 = [  # (évolution, CM, t, CM en nombre, écart décimal, t sans signe)
    ('hausse de \\(35\\,\\%\\)', '1{,}35', '35', 1.35, '0{,}35', '35'),
    ('baisse de \\(40\\,\\%\\)', '0{,}6', '-40', 0.6, '0{,}4', '40'),
    ('hausse de \\(100\\,\\%\\)', '2', '100', 2, '1', '100'),
    ('baisse de \\(0{,}5\\,\\%\\)', '0{,}995', '-0{,}5', 0.995, '0{,}005', '0{,}5')]
def trois_methodes(ev, c, t, cv, ec, ta):
    """CM -> taux : barre de l'activité, formule, retour à la définition (1 ± t/100)."""
    h = cv > 1
    P = _fr(cv * 100).replace(',', '{,}')
    m1 = ('<div><div class="mt">Avec la barre</div>' + barre_cm(cv) +
          NB('\\(' + c + '=' + P + '\\,\\%\\)') + ' de la valeur de départ&nbsp;: '
          + (NB('\\(' + P + '\\,\\%-100\\,\\%=' + ta + '\\,\\%\\)') + ' en plus.' if h else
             NB('\\(100\\,\\%-' + P + '\\,\\%=' + ta + '\\,\\%\\)') + ' en moins.') + '</div>')
    m2 = ('<div><div class="mt">Avec la formule</div>'
          + NB('\\(t=(\\CM-1)\\times100\\)') + '<br>' + NB('\\(t=(' + c + '-1)\\times100=' + t + '\\)') + '<br>'
          + NB('\\(t' + ('>' if h else '<') + '0\\)') + '&nbsp;: ' + ev + '.</div>')
    m3 = ('<div><div class="mt">Retour à la définition</div>'
          + NB('\\(' + c + ('>' if h else '<') + '1\\)') + '&nbsp;: c\'est une ' + ('hausse' if h else 'baisse')
          + ',<br>' + NB('on l\'écrit \\(1' + ('+' if h else '-') + '\\dots\\)') + '&nbsp;:<br>'
          + NB('\\(' + c + '=1' + ('+' if h else '-') + ec + '=1' + ('+' if h else '-') + '\\dfrac{' + ta + '}{100}\\)') + '<br>'
          + 'donc une ' + ev + '.</div>')
    return '<div class="meth3">' + m1 + m2 + m3 + '</div>'


for i, (ev, c, t, cv, ec, ta) in enumerate(EVb3, 1):
    lb.append([rp('e7b%d' % i, ev), '\\(' + c + '\\)'])
    xp7.append(xp('e7b%d' % i, '\\(\\CM=' + c + '\\)&nbsp;: trois façons de trouver l\'évolution',
                  trois_methodes(ev, c, t, cv, ec, ta)))
sy.append(synth_ex(entete(7, 'vert', '6 min', 6, 'Calculer'),
                   'Compléter les tableaux.<div class="tw tables2">' + table([[e, ''] for e in EV7], H7) + table([['', c] for c in CM7], H7) + '</div>',
                   '<div class="tables2">' + stable(H7, la) + stable(H7, lb) + '</div>', xp7, None, 1, 'e7'))

# --- Ex 8 ---
R8 = [['1. Nouveau prix du vélo', rp('e8q1', '\\(1\\,276\\)&nbsp;€')],
      ['2. Prix avant la hausse', rp('e8q2', '\\(35\\)&nbsp;€')],
      ['3. Coefficient multiplicateur', rp('e8q3a', '\\(1{,}04\\)')],
      ['3. Taux d\'évolution du loyer', rp('e8q3b', 'hausse de \\(4\\,\\%\\)')]]
ex8 = lambda txt, fig: '<div class="ex8"><div>' + txt + '</div>' + fig + '</div>'
xp8 = [xp('e8q1', 'Question 1 · on cherche \\(v_2\\)', ex8(
           NB('\\(\\CM=1-\\dfrac{12}{100}=0{,}88\\)') + '<br>' + NB('\\(v_2=v_1\\times\\CM=1\\,450\\times0{,}88=1\\,276\\)'),
           schema_cours('q1', '1 450', '0,88', '?'))),
       xp('e8q2', 'Question 2 · on cherche \\(v_1\\)', ex8(
           NB('\\(\\CM=1+\\dfrac{8}{100}=1{,}08\\)') + '<br>' + NB('\\(v_2=v_1\\times\\CM\\)') + '&nbsp;donc&nbsp;'
           + NB('\\(v_1=\\dfrac{v_2}{\\CM}=\\dfrac{37{,}80}{1{,}08}=35\\)'),
           schema_cours('q2', '?', '1,08', '37,80'))),
       xp('e8q3a', 'Question 3 · on cherche le coefficient', ex8(
           NB('\\(\\CM=\\dfrac{v_2}{v_1}=\\dfrac{676}{650}=1{,}04\\)'),
           schema_cours('q3a', '650', '?', '676'))),
       xp('e8q3b', 'Question 3 · \\(\\CM=1{,}04\\)&nbsp;: trois façons de trouver le taux',
          trois_methodes('hausse de \\(4\\,\\%\\)', '1{,}04', '4', 1.04, '0{,}04', '4'))]
sy.append(synth_ex(entete(8, 'bleu', '10 min', 6, 'Calculer'),
                   '<ol>' + ''.join('<li>' + q + '</li>' for q in E8) + '</ol>',
                   stable(['', 'Réponse'], R8), xp8, None, 3, 'e8'))

page_synth(sys.argv[1], sys.argv[2], 'exercices 5, 7 et 8', 'sequence4-correction-feuille7-ex5-7-8-generateurs.js',
           os.path.basename(__file__), out, 'Corrigé Feuille 7', ['Exercice 5', 'Exercice 7', 'Exercice 8'], sy,
           'sequence4-correction-feuille7-ex5-7-8-synthese.js')
