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


# ===================== Mode « Synthèse » (énoncé + tableau réponse cliquable) =====================
# Page ouverte par défaut sur la synthèse : un onglet par exercice, l'énoncé, puis le tableau réponse dont
# chaque case en couleur affiche, au clic, comment on la trouve. « Version détaillée » = diaporama par étapes.

def rp(key, content):
    """Case réponse cliquable (clé de l'explication associée)."""
    return ('<td class="rpc"><button type="button" class="rp" data-x="' + key + '" aria-pressed="false">'
            + content + '</button></td>')


def stable(entetes, lignes, cls=''):
    """Tableau de synthèse : une cellule est soit du HTML, soit déjà un <td> (rp)."""
    h = '<table class="t sy' + cls + '"><tr>' + ''.join('<td class="hd">' + e + '</td>' for e in entetes) + '</tr>'
    for l in lignes:
        h += '<tr>' + ''.join(c if c.startswith('<td') else
                              '<td' + (' class="lab"' if j == 0 and c and not c.startswith('\\(') else '') + '>' + c + '</td>'
                              for j, c in enumerate(l)) + '</tr>'
    return h + '</table>'


def xp(key, titre, contenu):
    return '<div class="xp" data-x="' + key + '" hidden><div class="xp-t">' + titre + '</div>' + contenu + '</div>'


def synth_ex(hdr, enonce, corrige, expls, diapo, premiere=None, gen=None, init=False):
    """init : énoncé, corrigé et détails construits par le générateur JS (GEN[gen](true)) au chargement."""
    """premiere : diapo ouverte par « Version détaillée » quand il n'y a pas de lien (diapo=None)."""
    """hdr : entete(...) ; enonce, corrige : HTML ; expls : liste de xp(...) (formule + application numérique) ;
    diapo : indice (0…) de la première diapo détaillée de l'exercice."""
    btn = ('<span class="sy-btns"><button type="button" class="sy-orig" hidden>↺ Énoncé de la feuille</button>'
           '<button type="button" class="sy-new" title="Nouvel énoncé (touche N)">🎲 Nouvel énoncé</button></span>') if gen else ''
    return ('<section class="sy-ex" hidden' + (' data-sygen="' + gen + '"' if gen else '') + (' data-syinit' if init else '') + '>\n' + hdr +
            '<div class="consigne"><div class="sy-eh"><span class="sy-t">Énoncé</span>' + btn + '</div><div class="sy-en">' + enonce + '</div></div>\n'
            '<div class="sy-corr"><div class="sy-t">Corrigé</div><div class="tw sy-co">' + corrige + '</div>'
            '<div class="xp-zone"><div class="xp-vide">👆 Clique sur une case en couleur pour voir le détail du calcul.</div>'
            '<div class="sy-xps">' + ''.join(expls) + '</div></div></div>\n'
            + ('<div class="sy-det"><button type="button" class="lien" data-diapo="' + str(diapo) + '">'
               'Correction détaillée pas à pas (et autre énoncé) →</button></div>\n' if diapo is not None else
               '<span data-diapo="' + str(premiere) + '" hidden></span>') +
            '</section>\n')


SYNTH_CSS = """
/* ---- Mode Synthèse ---- */
body.mode-synth .stage { display: none; }
body.mode-detail #synth { display: none; }
#synth { flex: 1; min-height: 0; overflow-y: auto; width: 100%; max-width: 1400px; margin: 0 auto; padding: 14px 20px 10px; display: flex; flex-direction: column; gap: .6em; }
.sy-bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 16px; }
.sy-bar h1 { font-size: 18px; font-weight: 600; margin: 0 .5em 0 0; color: var(--muted); }
.sy-bar button, .controls #sy-retour, .controls #tout { font: inherit; font-weight: 600; border: 1px solid var(--line); background: var(--paper); color: var(--ink); border-radius: 8px; padding: .45em 1em; cursor: pointer; white-space: nowrap; }
.sy-bar button:hover { border-color: var(--sky); }
.sy-bar button:focus-visible, button.rp:focus-visible, button.lien:focus-visible { outline: 2px solid var(--calc); outline-offset: 2px; }
#sy-tabs { display: flex; gap: 6px; }
#sy-tabs button { border-radius: 999px; padding: .25em 1.1em; }
#sy-tabs button[aria-current="true"] { background: #E8A200; border-color: #E8A200; color: #1D2733; }
.sy-bar .droite { margin-left: auto; display: flex; gap: 10px; }
.sy-ex { display: flex; flex-direction: column; gap: .6em; }
.sy-ex .consigne ol { margin: .2em 0; }
table.t.sy td.lab { text-align: left; }
table.t.sy td.rpc { padding: 0; }
button.rp { font: inherit; display: block; width: 100%; min-width: 4.5em; border: 0; margin: 0; padding: .35em .8em; cursor: pointer; color: #1864AB; font-weight: 600; background: #E7F5FF; white-space: nowrap; }
button.rp:hover { background: #D0EBFF; }
button.rp[aria-pressed="true"] { background: #1C7ED6; color: #fff; }
button.rp.cache .rp-r { display: none; }
button.rp:not(.cache) .rp-q { display: none; }
button.rp .rp-q { display: inline-block; min-width: 1.6em; font-size: 1.15em; font-weight: 700; color: #1864AB; }
button.rp.cache { background: repeating-linear-gradient(135deg, #E7F5FF 0 10px, #DBEEFE 10px 20px); }
button.rp.cache:hover { background: #D0EBFF; }
button.rp:not(.cache) .rp-r { animation: appear .25s ease; display: inline-block; }
table.t.q8 { width: 100%; }
table.t.q8 td.lab { line-height: 1.5; }
.xp-zone { margin-top: .5em; }
.xp-vide { color: var(--muted); font-style: italic; font-size: .8em; text-align: center; }
.xp { background: #fff; border: 1px solid var(--line); border-left: 4px solid #1C7ED6; border-radius: 0 10px 10px 0; padding: .35em 1em .5em; line-height: 1.9; animation: appear .25s ease; }
.xp-t { font-weight: 600; font-size: .62em; text-transform: uppercase; letter-spacing: .04em; color: #1864AB; }
.xp mjx-container { display: inline-block; margin: .15em 0 !important; }
.xp .avec > div:first-child { flex: 1 1 16em; }
.sy-t { font-weight: 600; font-size: .62em; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); margin-bottom: .2em; }
.sy-corr { background: var(--paper); border: 1px solid var(--line); border-left: 4px solid #2F9E44; border-radius: 0 12px 12px 0; padding: .6em 1em; }
.sy-corr .sy-t { color: #2B8A3E; }
.sy-det { text-align: right; }
.meth3.m2 { grid-template-columns: 1fr 1fr; }
.xp .meth3 .ex8 { gap: .6em; flex-wrap: nowrap; }
.xp .meth3 .ex8 > div:first-child { flex: 1 1 auto; }
.xp .meth3 svg.sch-tri { width: 11.5em; flex: 0 0 11.5em; }
table.t.tpp { margin: .3em 0 .4em; }
table.t.tpp td { min-width: 4em; }
.inc { color: #6741D9; font-weight: 600; }
.meth3 svg.frac-fl { display: block; width: 15em; max-width: 100%; height: auto; margin: .2em 0; }
.xp svg.sch-su { display: block; max-width: 100%; height: auto; flex: 0 1 auto; }
.xp svg.sch-re { display: block; width: 19em; max-width: 100%; height: auto; flex: 0 0 19em; }
.meth3 > div { min-width: 0; overflow-x: auto; }
.xp .sy-l { margin-bottom: .4em; }
.sy-q { font-weight: 600; font-size: .7em; color: var(--muted); margin: .4em 0 0; }
.xp svg.sch-tri { display: block; width: 12em; max-width: 100%; height: auto; flex: 0 1 12em; }
.xp svg.sch-ch { display: block; width: 26em; max-width: 100%; height: auto; flex: 0 1 26em; }
.xp svg.barre-pt { display: block; width: 25em; max-width: 100%; height: auto; flex: 0 1 25em; }

.sy-eh { display: flex; align-items: center; gap: .6em; }
.sy-eh .sy-t { margin: 0; }
.sy-btns { margin-left: auto; display: flex; gap: .5em; }
.sy-btns button { font: inherit; font-size: .62em; font-weight: 600; color: #1864AB; background: #fff; border: 1px solid #74C0FC; border-radius: 999px; padding: .25em .9em; cursor: pointer; }
.sy-btns button:hover { background: #D0EBFF; }
.sy-btns button:focus-visible { outline: 2px solid var(--calc); outline-offset: 2px; }
.sy-ex.autre .consigne { background: #F3F9FF; border-color: #A5D8FF; }

.xp .ex8 { display: flex; gap: 1.5em; align-items: center; flex-wrap: wrap; }
.xp .ex8 > div:first-child { flex: 1 1 18em; }
.xp svg.sch-cours { display: block; width: 27em; max-width: 100%; height: auto; flex: 0 1 27em; }
.meth3 { display: grid; grid-template-columns: 1.25fr 1fr 1fr; gap: .7em; margin-top: .3em; }
.meth3 > div { border: 1px solid var(--line); border-radius: 10px; padding: .3em .7em .4em; background: #FAFBFC; }
.meth3 .mt { font-weight: 600; font-size: .62em; text-transform: uppercase; letter-spacing: .04em; color: #6741D9; }
.meth3 svg.barre2 { display: block; width: 100%; max-width: 20em; height: auto; margin: .1em auto; }
@media (max-width: 1000px) { .meth3 { grid-template-columns: 1fr; } }

button.lien { font: inherit; font-size: .8em; font-weight: 600; color: var(--calc); background: none; border: 0; cursor: pointer; padding: .2em 0; text-decoration: underline; text-underline-offset: 3px; }
.controls #sy-retour { font-size: 16px; }
"""

SYNTH_JS = """<script>
/* Mode Synthèse : onglets par exercice, cases réponse cliquables, passage à la version détaillée. */
(function () {
  var body = document.body, tabs = Array.prototype.slice.call(document.querySelectorAll('#sy-tabs button')),
      exs = Array.prototype.slice.call(document.querySelectorAll('.sy-ex')), ix = 0;
  function mode(m) { body.classList.toggle('mode-synth', m === 's'); body.classList.toggle('mode-detail', m !== 's'); }
  function fermer() {
    Array.prototype.forEach.call(document.querySelectorAll('button.rp[aria-pressed="true"]'), function (b) { b.setAttribute('aria-pressed', 'false'); });
    Array.prototype.forEach.call(document.querySelectorAll('.xp'), function (x) { x.hidden = true; });
    Array.prototype.forEach.call(document.querySelectorAll('.xp-vide'), function (x) { x.hidden = false; });
  }
  function montrer(i) {
    ix = i; fermer();
    exs.forEach(function (e, k) { e.hidden = (k !== i); });
    tabs.forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    document.getElementById('synth').scrollTop = 0;
    try { history.replaceState(null, '', '#synthese-' + (i + 1)); } catch (err) {}
  }
  tabs.forEach(function (b, k) { b.addEventListener('click', function () { montrer(k); }); });
  document.getElementById('synth').addEventListener('click', function (e) {
    var b = e.target.closest('button.rp');
    if (!b) return;
    var on = b.getAttribute('aria-pressed') === 'true', ex = b.closest('.sy-ex');
    fermer();
    if (on) return;
    b.setAttribute('aria-pressed', 'true');
    if (b.classList.contains('cache')) { b.classList.remove('cache'); b.removeAttribute('aria-label'); }
    var x = ex.querySelector('.xp[data-x="' + b.getAttribute('data-x') + '"]');
    x.hidden = false; ex.querySelector('.xp-vide').hidden = true;
    if (x.scrollIntoView) x.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  // Nouvel énoncé (valeurs tirées au hasard) / retour à l'énoncé de la feuille.
  var parties = ['.sy-en', '.sy-co', '.sy-xps'];
  exs.forEach(function (ex) {
    var g = ex.getAttribute('data-sygen');
    if (!g || !window.SYNTH_GEN) return;
    var orig = parties.map(function (q) { return ex.querySelector(q).innerHTML; }), bo = ex.querySelector('.sy-orig'), t = ex.querySelector('.sy-eh .sy-t');
    function poser(html, autre) {
      fermer();
      parties.forEach(function (q, k) { ex.querySelector(q).innerHTML = html[k]; });
      ex.classList.toggle('autre', autre); bo.hidden = !autre;
      t.textContent = autre ? 'Autre énoncé' : 'Énoncé';
      ex.querySelector('.xp-vide').textContent = autre ? '👆 Clique sur un « ? » pour voir la réponse, et en dessous le calcul qui permet de la trouver.'
                                                       : '👆 Clique sur une case en couleur pour voir le détail du calcul.';
      if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([ex]);
    }
    ex.nouveau = function () { var r = window.SYNTH_GEN[g](); poser([r.en, r.co, r.xps], true); };
    ex.querySelector('.sy-new').addEventListener('click', function () { ex.nouveau(); this.blur(); });
    bo.addEventListener('click', function () { poser(orig, false); this.blur(); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('button[data-diapo]'), function (b) {
    b.addEventListener('click', function () { mode('d'); window.diapoAller(+b.getAttribute('data-diapo')); });
  });
  document.getElementById('sy-detail').addEventListener('click', function () { mode('d'); window.diapoAller(+exs[ix].querySelector('[data-diapo]').getAttribute('data-diapo')); });
  document.getElementById('sy-retour').addEventListener('click', function (e) {
    e.stopPropagation(); mode('s');
    var d = window.diapoCourante ? window.diapoCourante() : 0, k = 0;
    exs.forEach(function (ex, j) { if (+ex.querySelector('[data-diapo]').getAttribute('data-diapo') <= d) k = j; });
    montrer(k);
  });
  document.getElementById('tout').addEventListener('click', function (e) { e.stopPropagation(); window.diapoToutAfficher(); this.blur(); });
  document.getElementById('sy-fs').addEventListener('click', function () {
    try { if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); } catch (e) {}
  });
  document.addEventListener('keydown', function (e) {
    if (!body.classList.contains('mode-synth')) return;
    if (e.key === 'ArrowRight' && ix < exs.length - 1) { e.preventDefault(); montrer(ix + 1); }
    else if (e.key === 'ArrowLeft' && ix > 0) { e.preventDefault(); montrer(ix - 1); }
    else if (e.key === 'Escape') fermer();
    else if ((e.key === 'n' || e.key === 'N') && exs[ix].nouveau) { e.preventDefault(); exs[ix].nouveau(); }
  });
  var m = /^#synthese-(\\d+)$/.exec(location.hash);
  if (body.classList.contains('mode-synth')) montrer(m && +m[1] >= 1 && +m[1] <= exs.length ? +m[1] - 1 : 0);
})();
</script>
"""


def page_synth(src, out, exos, genjs, script, slides, titre, onglets, sections, synthjs=None):
    """Comme page(), avec la synthèse ouverte par défaut (onglets = libellés, sections = synth_ex(...))."""
    import io, contextlib
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        page(src, out, exos, genjs, script, slides)
    ajouter_synthese(out, titre, onglets, sections, synthjs)


def ajouter_synthese(out, titre, onglets, sections, synthjs=None):
    """Ajoute le mode Synthèse (vue par défaut) à un diaporama de correction déjà écrit dans out."""
    html = open(out, encoding='utf-8').read()
    def rep(old, new):
        nonlocal html
        assert html.count(old) == 1, old
        html = html.replace(old, new)

    rep('</style>', SYNTH_CSS + '</style>')
    synth = ('<script>document.body.className = /^#detail-\\d+$/.test(location.hash) ? \'mode-detail\' : \'mode-synth\';</script>\n'
             '<main id="synth">\n<div class="sy-bar"><h1>' + titre + '</h1><div id="sy-tabs">'
             + ''.join('<button type="button">' + o + '</button>' for o in onglets) +
             '</div><div class="droite"><button type="button" id="sy-detail">Version détaillée</button>'
             '<button type="button" id="sy-fs">Plein écran</button></div></div>\n' + ''.join(sections) + '</main>\n')
    rep('<body>\n<div class="stage">', '<body>\n' + synth + '<div class="stage">')
    rep('<button id="prev" aria-label="Étape précédente">←</button>',
        '<button id="sy-retour">← Synthèse</button>\n    <button id="prev" aria-label="Étape précédente">←</button>')
    rep('<button id="fs">Plein écran</button>', '<button id="tout">Tout afficher</button>\n    <button id="fs">Plein écran</button>')
    # Le moteur des diapos ne réagit qu'en version détaillée ; l'adresse devient « #detail-N ».
    rep("try { history.replaceState(null, '', '#' + (cur + 1)); } catch (err) {}",
        "if (document.body.classList.contains('mode-detail')) try { history.replaceState(null, '', '#detail-' + (cur + 1)); } catch (err) {}")
    rep("  document.addEventListener('keydown', function (e) {\n    if (['ArrowRight'",
        "  document.addEventListener('keydown', function (e) {\n    if (!document.body.classList.contains('mode-detail')) return;\n    if (['ArrowRight'")
    rep("if (e.key !== 'n' && e.key !== 'N') return;",
        "if ((e.key !== 'n' && e.key !== 'N') || !document.body.classList.contains('mode-detail')) return;")
    rep("  var start = parseInt(location.hash.slice(1), 10);",
        "  window.diapoAller = function (i) { cur = i; step = 0; render(); };\n"
        "  window.diapoCourante = function () { return cur; };\n"
        "  window.diapoToutAfficher = function () { step = data[cur].steps.length; render(); };\n"
        "  var start = parseInt((/^#detail-(\\d+)$/.exec(location.hash) || [])[1], 10);")
    js = ''
    if synthjs:
        js = '<script>\n' + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), synthjs), encoding='utf-8').read() + '</script>\n'
    rep('<script>\nwindow.MathJax', js + SYNTH_JS + '<script>\nwindow.MathJax')
    open(out, 'w', encoding='utf-8').write(html)
    print('ok', len(html))


def _fr(x):
    x = round(x, 6)
    t = ('%d' % x) if x == int(x) else ('%g' % x)
    return t.replace('.', ',')


def _accolade(x1, x2, y, vers_haut, a=5):
    a = min(a, (x2 - x1) / 4)
    m, d = (x1 + x2) / 2, -1 if vers_haut else 1
    y1, y2 = y + d * a, y + 2 * d * a
    return ('<path d="M%.1f,%.1f Q%.1f,%.1f %.1f,%.1f L%.1f,%.1f Q%.1f,%.1f %.1f,%.1f Q%.1f,%.1f %.1f,%.1f L%.1f,%.1f Q%.1f,%.1f %.1f,%.1f" '
            'fill="none" stroke="#1D2733" stroke-width="1.2"/>'
            % (x1, y, x1, y1, x1 + a, y1, m - a, y1, m, y1, m, y2, m, y1, m + a, y1, x2 - a, y1, x2, y1, x2, y))


def barre_cm(cm):
    """Barre de l'activité (départ 100 %, part ajoutée en vert / retirée en rouge) pour un coefficient cm."""
    P = round(cm * 100, 6)
    hausse = P > 100
    ecart = abs(P - 100)
    vis = max(ecart, 12)                  # une petite part reste visible (pas à l'échelle)
    fin = 100 + vis if hausse else 100
    k = 290 / max(fin, 112)               # largeur totale fixe : textes de taille constante
    X = lambda v: 20 + v * k
    W = X(fin) + 20
    yb, hb = 62, 26
    t = lambda x, y, txt, col='#1D2733', sz=13: '<text x="%.1f" y="%.1f" text-anchor="middle" font-size="%d" fill="%s">%s</text>' % (x, y, sz, col, txt)
    s = '<svg class="barre2" viewBox="0 0 %.0f 152" font-family="Source Sans 3, sans-serif" role="img" aria-label="Barre des pourcentages">' % W
    if hausse:
        s += '<rect x="%.1f" y="%d" width="%.1f" height="%d" fill="#E3F4F7" stroke="#0B7285" stroke-width="1.5"/>' % (X(0), yb, 100 * k, hb)
        s += '<rect x="%.1f" y="%d" width="%.1f" height="%d" fill="#E6F9EE" stroke="#2F9E44" stroke-width="1.5"/>' % (X(100), yb, vis * k, hb)
        s += _accolade(X(0), X(100), yb - 4, True) + t(X(50), yb - 18, 'départ : 100 %')
        s += _accolade(X(100), X(fin), yb - 4, True) + t((X(100) + X(fin)) / 2, yb - 18, '+' + _fr(ecart) + ' %', '#2B8A3E', 14)
        s += _accolade(X(0), X(fin), yb + hb + 4, False) + t((X(0) + X(fin)) / 2, yb + hb + 30, 'arrivée : ' + _fr(cm) + ' = ' + _fr(P) + ' %')
    else:
        garde = 100 - vis
        s += '<rect x="%.1f" y="%d" width="%.1f" height="%d" fill="#E3F4F7" stroke="#0B7285" stroke-width="1.5"/>' % (X(0), yb, garde * k, hb)
        s += '<rect x="%.1f" y="%d" width="%.1f" height="%d" fill="#FFF0F0" stroke="#C2255C" stroke-width="1.5"/>' % (X(garde), yb, vis * k, hb)
        s += _accolade(X(0), X(100), yb - 30, True) + t(X(50), yb - 44, 'départ : 100 %')
        s += _accolade(X(garde), X(100), yb - 4, True) + t((X(garde) + X(100)) / 2, yb - 18, '−' + _fr(ecart) + ' %', '#C2255C', 14)
        s += _accolade(X(0), X(garde), yb + hb + 4, False) + t((X(0) + X(garde)) / 2, yb + hb + 30, 'arrivée : ' + _fr(cm) + ' = ' + _fr(P) + ' %')
    if ecart < 12:
        s += t(W / 2, 146, '(petite part agrandie : pas à l’échelle)', '#868E96', 11)
    return s + '</svg>'


def schema_cours(uid, a, cm, b):
    """Schéma du cours (SchemaEvolution) : v1 et v2 dans des ellipses, flèche droite « × CM ».
    '?' = inconnue (en violet)."""
    VI, INKc, BL = '#6741D9', '#1D2733', '#1C7ED6'
    def boite(cx, nom, val):
        col = VI if val == '?' else INKc
        return ('<ellipse cx="%d" cy="80" rx="82" ry="56" fill="#fff" stroke="%s" stroke-width="2"/>' % (cx, INKc) +
                '<text x="%d" y="64" text-anchor="middle" font-family="Times New Roman, serif" font-style="italic" font-size="26" fill="%s">v'
                '<tspan font-size="17" dy="6" font-style="normal">%s</tspan></text>' % (cx, INKc, nom) +
                '<text x="%d" y="108" text-anchor="middle" font-family="Latin Modern Roman, Times New Roman, serif" font-size="31" fill="%s">%s</text>' % (cx, col, val))
    colcm = VI if '?' in cm else BL
    return ('<svg class="sch-cours" viewBox="0 0 560 160" font-family="Source Sans 3, sans-serif" role="img" aria-label="Schéma v1 vers v2">'
            '<defs><marker id="fc-' + uid + '" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="9" markerHeight="9" orient="auto">'
            '<path d="M0,0 L12,6 L0,12 L3,6 z" fill="' + INKc + '"/></marker></defs>'
            + boite(90, '1', a) + boite(470, '2', b) +
            '<line x1="176" y1="80" x2="382" y2="80" stroke="' + INKc + '" stroke-width="2.2" marker-end="url(#fc-' + uid + ')"/>'
            '<text x="279" y="64" text-anchor="middle" font-family="Latin Modern Roman, Times New Roman, serif" font-size="30" fill="' + colcm + '">× ' + cm + '</text>'
            '</svg>')
