/* Connexion à la base Supabase (Project Settings > API).
   La clé « publishable » (ou « anon ») est faite pour être publique :
   elle ne permet que d'appeler les fonctions prévues dans schema.sql. */
window.INTERACTIF_CONFIG = {
    url: 'https://cxpupcwsafrfxdlgytwh.supabase.co',
    cle: 'sb_publishable_ryT5LKm_TWnjc9u1fxqShA_s-jmtT34'
};

/* Notifications push (« Série N disponible », « Série d'automatismes non finie »).
   comptes : seuls ces comptes voient le bouton d'activation (null = tous les élèves).
   cle : clé publique VAPID (la clé privée est dans le fichier local cles-notifications-push.txt). */
window.NOTIF_CONFIG = {
    comptes: null,   // ouvert à tous les élèves le 23/12/2026 (essai PROF-2NDE terminé)
    cle: 'BFIKG36b9xdoHXRqkVH6JkwC7Iw8ayZt1g9LDL7unT7wYYMZNhFHQxdJzyh-OGjwsb8Aeixkd16f0APFZt6sOA8'
};

/* Liste des exercices : regroupés par semaine (groupe), dans l'ordre d'affichage.
   « niveau » (seconde, premiere, terminale) : un élève ne voit que ceux de sa classe.
   « court » sert d'en-tête de colonne sur la page prof.
   « codeAcces » : empreinte SHA-256 du code d'accès d'un TP, à taper EXACTEMENT (majuscules et tiret compris) ;
     sans le code, le TP reste fermé (sauf TEST-01 et vue professeure).
   « codeAccesClasses: { '2F': empreinte } » : code propre à une classe (remplace codeAcces pour elle ;
     l'ancien accès mémorisé ne vaut plus, la classe est donc bloquée jusqu'au nouveau code) ;
     Empreinte d'un nouveau code : python3 -c "import hashlib;print(hashlib.sha256(b'ABC-234').hexdigest())" ;
   « codeAccesTemporaire: { h: empreinte, min: 60, groupe: id } » : code supplémentaire qui ouvre le TP pendant « min » minutes,
     une seule fois par élève (connecté) ; « groupe » : TP qui partagent la même heure (ex. TP2 et sa version hybride) ;
   « fermeClasses: ['2B'] » : TP clos pour ces classes (plus aucun code ne l'ouvre, progression gardée, vue prof inchangée) ;
   « fermeLe: '2026-11-27T13:30:00+01:00' » : TP clos pour tous à partir de cette heure (comme fermeClasses ; une page restée ouverte se verrouille à l'heure dite ;
     avec « codeAccesTemporaire », ce code sert alors de code de déblocage à durée limitée, une fois par élève) ;
   « noteFigeeClasses: ['2B'] » : TP terminé mais rouvert en révision pour ces classes (sans code, rien n'est enregistré, note arrêtée et affichée à l'élève) ;
   « vueProf: true » : la page sait s'ouvrir telle que l'élève l'a laissée (bouton dans Suivi TP) ;
   « tp: true » : TP en plusieurs étapes (score = étapes réussies, une ligne enregistrée par étape : pas de compteur de séries).
   « comptes: ['TEST-01'] » : visible seulement de ces comptes (séries préparées à l'avance, pour les tester) ;
   « antiTriche: true » : quiz final en mode surveillé (plein écran, blocage à la sortie, code de déblocage ci-dessous) ;
   « archive: true » : retiré du site (invisible pour les élèves et dans le suivi prof) ;
   les résultats restent dans la base. */
/* Code de déblocage du quiz surveillé (« antiTriche: true » sur un TP, voir anti-triche.js) : empreinte SHA-256.
   Le quiz se bloque dès que l'élève quitte la page ; la professeure tape ce code sur l'appareil de l'élève.
   Nouveau code : python3 -c "import hashlib;print(hashlib.sha256(b'QUIZ-1234').hexdigest())" */
window.INTERACTIF_CODE_DEBLOCAGE = '81fea9c97d311bb5192cf2554509b7f790d43628be32a19ef19e633154cacbc6';

/* Corrigé de l'évaluation (Jour 4 sur papier) de chaque série, par numéro de série.
   Le lien « 🧾 Corrigé de la série évaluée » apparaît sous la série dès qu'elle passe dans « Anciennes séries »
   (pour chaque classe, à l'ouverture de la série suivante). Pas de corrigé pour une série absente d'ici.
   De préférence le lien de partage Nextcloud de « SérieN-J4 - Corrigé.pdf » (Automatismes Hebdo) : toujours à jour après recompilation
   (garder le même nom de fichier) ; sinon une copie du PDF dans automatismes-seconde/. */
window.CORRIGES_SERIES = {
    seconde: {
        6: 'https://nuage02.apps.education.fr/index.php/s/9ozZkqz9prBiALt',
        7: 'https://nuage02.apps.education.fr/index.php/s/sizzX7ykBcx5XcD',
        8: 'https://nuage02.apps.education.fr/index.php/s/QS9cKdgqfAiYcZi',
        9: 'https://nuage02.apps.education.fr/index.php/s/RCGkGKP9S9ppLe8',
        10: 'https://nuage02.apps.education.fr/index.php/s/xH8g3pjFQA9moqR',
        11: 'https://nuage02.apps.education.fr/index.php/s/orJZGTCPDYacSwF',
        12: 'https://nuage02.apps.education.fr/index.php/s/KzQKKznDtdKrRrE',
        13: 'https://nuage02.apps.education.fr/index.php/s/tcHbnGwascs9eWH'
    }
};

/* Ouverture automatique des séries d'automatismes : sur les lignes du catalogue marquées « ouverture: 'auto' »,
   chaque classe voit la série à partir de « jour » (avant le lundi de la « semaine du … » du groupe) à « heure ».
   Les comptes de « comptes » la voient avant (tests). Une classe absente d'ici (compte de test) : la plus tôt.
   Quand la série s'ouvre pour une classe, la précédente (et son bilan) passe d'elle-même en « Anciennes séries » pour cette classe ;
   on peut ensuite le noter dans INTERACTIF_GROUPES comme d'habitude. Heure lue sur l'appareil de l'élève. */
window.OUVERTURE_SERIES = {
    seconde: {
        '2F': { jour: 'jeudi', heure: '18:00' },
        '2B': { jour: 'vendredi', heure: '17:00' },
        '2H': { jour: 'vendredi', heure: '17:00' }
    },
    // 1TC : la série s'ouvre le vendredi à 16h, avant la semaine où elle est à rendre (vendredi suivant)
    premiere: {
        '1TC': { jour: 'vendredi', heure: '16:00' }
    }
};

/* Strikes (strikes.js, onglet « Strikes » de l'espace prof) : série pas faite en entier à la date limite.
   niveaux : élèves qui voient leur compteur ; comptes : comptes de test qui le voient en plus (et seuls cochés d'avance
   dans les classes hors « niveaux ») ; limite : jour et heure de la semaine de la série ; seuil : strikes avant la colle.
   Ouvert à toutes les classes le 06/12/2026 (essai PROF-TST2S du 22/11 terminé).
   depuis : lundi de la première semaine qui compte (les séries plus anciennes ne donnent pas de strike).
   remiseAZero : à cette date, les strikes repartent à zéro (les étoiles, elles, sont gardées) ; les séries plus
   anciennes ne sont plus proposées dans l'onglet Strikes. Les strikes déjà donnés sont effacés par
   « Site - Coulisses/Base de données/Évolutions/2026-12-18 remise-a-zero-strikes.sql », à lancer dans Supabase ce jour-là. */
window.STRIKES_CONFIG = {
    niveaux: ['seconde', 'premiere', 'terminale'],
    comptes: [],
    depuis: '2026-11-23',   // seules les deux dernières semaines comptent (semaines du 23/11 et du 30/11)
    remiseAZero: '2026-12-18',   // strikes remis à zéro le 18/12/2026 (avancé, prévu au 1er janvier : décision du 12/12/2026)
    limite: { jour: 'vendredi', heure: '23:59' },
    seuil: 3
};

// Troc d'étoiles (troc-etoiles.js, maj-troc-etoiles.sql) : étoiles → points de devoir / d'interro, ou strikes effacés.
// Prix et plafonds : identiques dans maj-troc-etoiles.sql (_troc_points, _troc_plafond, _troc_strikes).
// Les élèves GARDENT leurs étoiles (décision du 12/12/2026) : depuis: null = tout compte depuis la rentrée.
// (Une date « depuis » ne ferait compter que les étoiles publiées ou gagnées à partir de cette date.)
// Au 1er janvier, ce sont les STRIKES qui repartent à zéro (STRIKES_CONFIG.remiseAZero), pas les étoiles.
// Ouvrir aux élèves en janvier : niveaux: ['seconde'] (ou plus).
window.TROC_ETOILES = {
    niveaux: [],
    comptes: ['PROF-2NDE'],
    depuis: null,
    devoir:  { paquet: 25, points: 0.25, plafond: 1 },   // devoir /20 coef 4
    interro: { paquet: 25, points: 0.5,  plafond: 2 },   // interro /10 coef 2 : même effet sur la moyenne
    strikes: { 1: 25, 2: 40 }                             // strikes effacés : prix en étoiles ; à 3 strikes, colle (pas de rachat)
};

window.INTERACTIF_CATALOGUE = [
    { niveau: 'seconde', id: 'seconde/serie9-j1', groupe: 'Série 9 · semaine du 16 au 20 novembre', titre: 'Jour 1', court: 'S9 · J1', url: 'seconde/serie9.html?j=1' },
    { niveau: 'seconde', id: 'seconde/serie9-j2', groupe: 'Série 9 · semaine du 16 au 20 novembre', titre: 'Jour 2', court: 'S9 · J2', url: 'seconde/serie9.html?j=2' },
    { niveau: 'seconde', id: 'seconde/serie9-j3', groupe: 'Série 9 · semaine du 16 au 20 novembre', titre: 'Jour 3', court: 'S9 · J3', url: 'seconde/serie9.html?j=3' },
    { niveau: 'seconde', id: 'seconde/serie9-bilan', groupe: 'Facultatif · Série 9 en temps limité ⏱', titre: 'Bilan Série 9 (10 questions chronométrées)', court: 'S9 · Bilan', url: 'seconde/serie9-bilan.html' },
    // Série 10 publiée pour tous le 20/11. Séries 11 à 13 : ouverture automatique (2F le jeudi 18h, 2B et 2H le vendredi 17h, voir OUVERTURE_SERIES) ; TEST-01 et JIMMY les voient avant
    { niveau: 'seconde', id: 'seconde/serie10-j1', groupe: 'Série 10 · semaine du 23 au 27 novembre', titre: 'Jour 1', court: 'S10 · J1', url: 'seconde/serie10.html?j=1' },
    { niveau: 'seconde', id: 'seconde/serie10-j2', groupe: 'Série 10 · semaine du 23 au 27 novembre', titre: 'Jour 2', court: 'S10 · J2', url: 'seconde/serie10.html?j=2' },
    { niveau: 'seconde', id: 'seconde/serie10-j3', groupe: 'Série 10 · semaine du 23 au 27 novembre', titre: 'Jour 3', court: 'S10 · J3', url: 'seconde/serie10.html?j=3' },
    { niveau: 'seconde', id: 'seconde/serie10-bilan', groupe: 'Facultatif · Série 10 en temps limité ⏱', titre: 'Bilan Série 10 (10 questions chronométrées)', court: 'S10 · Bilan', url: 'seconde/serie10-bilan.html' },
    { niveau: 'seconde', id: 'seconde/serie11-j1', groupe: 'Série 11 · semaine du 30 novembre au 4 décembre', titre: 'Jour 1', court: 'S11 · J1', url: 'seconde/serie11.html?j=1', comptes: ['TEST-01', 'JIMMY'], ouverture: 'auto' },
    { niveau: 'seconde', id: 'seconde/serie11-j2', groupe: 'Série 11 · semaine du 30 novembre au 4 décembre', titre: 'Jour 2', court: 'S11 · J2', url: 'seconde/serie11.html?j=2', comptes: ['TEST-01', 'JIMMY'], ouverture: 'auto' },
    { niveau: 'seconde', id: 'seconde/serie11-j3', groupe: 'Série 11 · semaine du 30 novembre au 4 décembre', titre: 'Jour 3', court: 'S11 · J3', url: 'seconde/serie11.html?j=3', comptes: ['TEST-01', 'JIMMY'], ouverture: 'auto' },
    { niveau: 'seconde', id: 'seconde/serie11-j4', groupe: 'Série 11 · semaine du 30 novembre au 4 décembre', titre: 'Jour 4 · bilan (à la maison)', court: 'S11 · J4', url: 'seconde/serie11.html?j=4', comptes: ['TEST-01', 'JIMMY'], ouverture: 'auto' },
    { niveau: 'seconde', id: 'seconde/serie12-j1', groupe: 'Série 12 · semaine du 7 au 11 décembre', titre: 'Jour 1', court: 'S12 · J1', url: 'seconde/serie12.html?j=1', comptes: ['TEST-01', 'JIMMY'], ouverture: 'auto' },
    { niveau: 'seconde', id: 'seconde/serie12-j2', groupe: 'Série 12 · semaine du 7 au 11 décembre', titre: 'Jour 2', court: 'S12 · J2', url: 'seconde/serie12.html?j=2', comptes: ['TEST-01', 'JIMMY'], ouverture: 'auto' },
    { niveau: 'seconde', id: 'seconde/serie12-j3', groupe: 'Série 12 · semaine du 7 au 11 décembre', titre: 'Jour 3', court: 'S12 · J3', url: 'seconde/serie12.html?j=3', comptes: ['TEST-01', 'JIMMY'], ouverture: 'auto' },
    { niveau: 'seconde', id: 'seconde/serie12-bilan', groupe: 'Facultatif · Série 12 en temps limité ⏱', titre: 'J4 facultatif · 10 questions en 12 min (5 ★ dès 8/10)', court: 'S12 · J4', etoiles: { n: 5, seuil: 8 }, url: 'seconde/serie12-bilan.html', comptes: ['TEST-01', 'JIMMY'], ouverture: 'auto' },
    { niveau: 'seconde', id: 'seconde/serie13-j1', groupe: 'Série 13 · semaine du 14 au 18 décembre', titre: 'Jour 1', court: 'S13 · J1', url: 'seconde/serie13.html?j=1', comptes: ['TEST-01', 'JIMMY'], ouverture: 'auto' },
    { niveau: 'seconde', id: 'seconde/serie13-j2', groupe: 'Série 13 · semaine du 14 au 18 décembre', titre: 'Jour 2', court: 'S13 · J2', url: 'seconde/serie13.html?j=2', comptes: ['TEST-01', 'JIMMY'], ouverture: 'auto' },
    { niveau: 'seconde', id: 'seconde/serie13-j3', groupe: 'Série 13 · semaine du 14 au 18 décembre', titre: 'Jour 3', court: 'S13 · J3', url: 'seconde/serie13.html?j=3', comptes: ['TEST-01', 'JIMMY'], ouverture: 'auto' },
    { niveau: 'seconde', id: 'seconde/serie13-bilan', groupe: 'Facultatif · Série 13 en temps limité ⏱', titre: 'J4 facultatif · 10 questions en 12 min (5 ★ dès 8/10)', court: 'S13 · J4', etoiles: { n: 5, seuil: 8 }, url: 'seconde/serie13-bilan.html', comptes: ['TEST-01', 'JIMMY'], ouverture: 'auto' },
    // Série 14 « remise en route » (bilan / remédiation : DS 3, évaluations S8 et S11) : publiée pour tous le 18/12/2026, à faire pendant les vacances (date limite des strikes : vendredi 8 janvier)
    { niveau: 'seconde', id: 'seconde/serie14-j1', groupe: 'Série 14 · semaine du 4 au 8 janvier', titre: 'Jour 1', court: 'S14 · J1', url: 'seconde/serie14.html?j=1' },
    { niveau: 'seconde', id: 'seconde/serie14-j2', groupe: 'Série 14 · semaine du 4 au 8 janvier', titre: 'Jour 2', court: 'S14 · J2', url: 'seconde/serie14.html?j=2' },
    { niveau: 'seconde', id: 'seconde/serie14-j3', groupe: 'Série 14 · semaine du 4 au 8 janvier', titre: 'Jour 3', court: 'S14 · J3', url: 'seconde/serie14.html?j=3' },
    { niveau: 'seconde', id: 'seconde/serie14-bilan', groupe: 'Facultatif · Série 14 en temps limité ⏱', titre: 'J4 facultatif · 10 questions en 12 min (5 ★ dès 8/10)', court: 'S14 · J4', etoiles: { n: 5, seuil: 8 }, url: 'seconde/serie14-bilan.html' },
    // DL 1 (devoir libre « Écriture décimale », exercice 3) : sans code d'accès, ouvert à tous les élèves de seconde
    { niveau: 'seconde', id: 'seconde/dl1-division', groupe: 'Devoir libre · DL 1 · Écriture décimale', titre: 'Division en Python (6 étapes)', court: 'DL1 Division', url: 'seconde/dl1-division.html', tp: true, vueProf: true },
    { niveau: 'seconde', id: 'seconde/tp-photo', groupe: 'TP Python · Photographie numérique', titre: 'Créer et modifier une image (10 étapes)', court: 'TP Photo', url: 'seconde/tp-photo.html', tp: true,
      codeAcces: '2a04e66a8ad28d6c60b6cd57d4d4b45e894397c1baeb56b20bbe306c107ee99d' },   // empreinte SHA-256 du code d'accès (le code lui-même n'est pas dans le site)
    // TP1 Premiers pas (version interactive du TP Capytale) : en préparation (PROF-2NDE et 2H-TARTAGLIA seulement ; retirer « comptes » pour publier)
    { niveau: 'seconde', id: 'seconde/tp-premiers-pas', groupe: 'TP Python · Premiers pas : affectation et fonctions', titre: 'Variables, affectation, fonctions (20 étapes)', court: 'TP Premiers pas', url: 'seconde/tp-premiers-pas.html', tp: true, vueProf: true, comptes: ['PROF-2NDE', '2H-TARTAGLIA'], antiTriche: true },   // sans code d'accès
    // TP3 Boucles : publié le 10/11/2026 ; sans code d'accès ni quiz surveillé depuis le 09/12/2026
    // (ancien code BOUCLE-327 : codeAcces: 'f6e6d5215e50d0a94a9c4b3278f315616612eca19e6ccf2e48e2576f9485f8d8', antiTriche: true)
    { niveau: 'seconde', id: 'seconde/tp-boucles', groupe: 'TP Python · Les boucles', titre: 'for, while, range (15 étapes, 3 quiz)', court: 'TP Boucles', url: 'seconde/tp-boucles.html', tp: true, vueProf: true,
      antiTriche: false },
    // TP3 hybride (PDF grands caractères à lire + questions en ligne, mêmes noms d'étapes A1…D3) : 2H-TARTAGLIA seulement dans la liste
    // (PROF-2NDE y accède par la case « Version hybride » du TP3) ; comme le TP3 : sans code d'accès ni quiz surveillé depuis le 09/12/2026
    { niveau: 'seconde', id: 'seconde/tp-boucles-hybride', groupe: 'TP Python · Les boucles', titre: 'for, while, range · questions en ligne (15 étapes, 3 quiz)', court: 'TP Boucles hyb.', url: 'seconde/tp-boucles-hybride.html', tp: true, vueProf: true, comptes: ['2H-TARTAGLIA'],
      antiTriche: false },
    // Test « La boucle for » : retour sur le TP3 avant l'Execubot (5 questions, non noté) ; sans code d'accès ni surveillance depuis le 08/12/2026
    // (ancien code FOR-418 : codeAcces: 'bfa138d71fbd2c314f967d6df6e2e62943bd8f0e704af6199d454578724acd8c')
    { niveau: 'seconde', id: 'seconde/test-boucle-for', groupe: 'TP Python · Les boucles', titre: '5 questions sur la boucle for', court: 'Test for', url: 'seconde/test-boucle-for.html', tp: true,
      antiTriche: false },   // pas de quiz surveillé : instantané de ce qu'ils savent faire, fiche « L'essentiel » autorisée
    // Execubot boucle for (seconde/execubot/, après le test) : progression niveau par niveau (erreurs, temps, mauvais déplacements) envoyée par moteur.js
    { niveau: 'seconde', id: 'seconde/execubot-for', groupe: 'TP Python · Les boucles', titre: 'Execubot (10 niveaux)', court: 'Execubot', url: 'seconde/execubot/game.html?levels=1+5+7+12+9+26+33+34+35+36', tp: true },
    // TP5 Pixels et TP6 Filtres : en préparation (PROF-2NDE seulement ; retirer « comptes » pour publier)
    { niveau: 'seconde', id: 'seconde/tp-pixels', groupe: 'TP Python · Créer une image pixel par pixel', titre: 'Pixels, couleurs, double boucle (9 étapes)', court: 'TP Pixels', url: 'seconde/tp-pixels.html', tp: true, vueProf: true, comptes: ['PROF-2NDE'],
      codeAcces: '0e9a00530e9b3e7bb719421ed987bc824b42e1415efed2b85a4cefabec7162bc', antiTriche: true },
    { niveau: 'seconde', id: 'seconde/tp-filtres', groupe: 'TP Python · Retoucher une photo : les filtres', titre: 'getpixel, filtres, contours (9 étapes)', court: 'TP Filtres', url: 'seconde/tp-filtres.html', tp: true, vueProf: true, comptes: ['PROF-2NDE', 'JIMMY'],
      codeAcces: '37add347a24e9e04cf1a91317563727261e1122f32b4ec611c81fb60a5c575ff', antiTriche: true },
    // TP2 hybride (PDF grands caractères à lire + questions en ligne, mêmes numéros) : 2H-TARTAGLIA seulement dans la liste (PROF-2NDE y accède par la case « Version hybride » du TP2), même code d'accès que le TP2
    { niveau: 'seconde', id: 'seconde/tp-conditions-hybride', groupe: 'TP Python · Les structures conditionnelles', titre: 'Si… sinon, elif · questions en ligne (13 questions)', court: 'TP Cond. hyb.', url: 'seconde/tp-conditions-hybride.html', tp: true, vueProf: true, comptes: ['2H-TARTAGLIA'],
      codeAcces: '7bceb7c3c796d4df2b37ee3dbeaf01030c22455f16ffb3f942d3a83c96b01460',   // mêmes codes d'accès que le TP2 habituel
      codeAccesClasses: { '2F': 'e6a96a2b74d96829918f25d0f14c93c9171cfed689c8abf25745f2e2b0f2b056' },
      codeAccesTemporaire: { h: '35cd4d76c4f2abe3900a27a961fb77e1098e23421e2d9f5f21fc17a8eefe7cc3', min: 60, groupe: 'seconde/tp-conditions-v2' },
      noteFigeeClasses: ['2B', '2F', '2H'] },   // TP2 clos le 13/11/2026, rouvert en révision le 24/11/2026 : sans code, rien n'est enregistré, note arrêtée (affichée dans l'onglet TP Python)
    // TP Conditions V1 (20 étapes) : archivé, la page reste dans seconde/tp-conditions-v1.html
    { niveau: 'seconde', id: 'seconde/tp-conditions', groupe: 'TP Python · Les structures conditionnelles', titre: 'Si… sinon, elif (20 étapes)', court: 'TP Cond.', url: 'seconde/tp-conditions-v1.html', tp: true, vueProf: true, archive: true,
      codeAcces: 'd7c6ed760ed5b07f0c2766b06a63c0d5ddcec26f17c19db9e3d2a541645aca9c' },   // empreinte SHA-256 du code d'accès (le code lui-même n'est pas dans le site)
    { niveau: 'seconde', id: 'seconde/tp-conditions-v2', groupe: 'TP Python · Les structures conditionnelles', titre: 'Si… sinon, elif (13 étapes)', court: 'TP Cond.', url: 'seconde/tp-conditions.html', tp: true, vueProf: true,
      codeAcces: '7bceb7c3c796d4df2b37ee3dbeaf01030c22455f16ffb3f942d3a83c96b01460',   // empreinte SHA-256 du code d'accès (le code lui-même n'est pas dans le site)
      codeAccesClasses: { '2F': 'e6a96a2b74d96829918f25d0f14c93c9171cfed689c8abf25745f2e2b0f2b056' },   // 2F : code à part depuis le 08/11/2026
      codeAccesTemporaire: { h: '35cd4d76c4f2abe3900a27a961fb77e1098e23421e2d9f5f21fc17a8eefe7cc3', min: 60, groupe: 'seconde/tp-conditions-v2' },
      noteFigeeClasses: ['2B', '2F', '2H'] },   // TP2 clos le 13/11/2026, rouvert en révision le 24/11/2026 : sans code, rien n'est enregistré, note arrêtée (affichée dans l'onglet TP Python)
    { niveau: 'seconde', id: 'seconde/serie8-j1', groupe: 'Série 8 · semaine du 9 au 13 novembre', titre: 'Jour 1', court: 'S8 · J1', url: 'seconde/serie8.html?j=1' },
    { niveau: 'seconde', id: 'seconde/serie8-j2', groupe: 'Série 8 · semaine du 9 au 13 novembre', titre: 'Jour 2', court: 'S8 · J2', url: 'seconde/serie8.html?j=2' },
    { niveau: 'seconde', id: 'seconde/serie8-j3', groupe: 'Série 8 · semaine du 9 au 13 novembre', titre: 'Jour 3', court: 'S8 · J3', url: 'seconde/serie8.html?j=3' },
    { niveau: 'seconde', id: 'seconde/serie8-bilan', groupe: 'Facultatif · Série 8 en temps limité ⏱', titre: 'Bilan Série 8 (10 questions chronométrées)', court: 'S8 · Bilan', url: 'seconde/serie8-bilan.html' },
    { niveau: 'seconde', id: 'seconde/serie7-j1', groupe: 'Série 7 · semaine du 2 au 6 novembre', titre: 'Jour 1', court: 'S7 · J1', url: 'seconde/serie7.html?j=1' },
    { niveau: 'seconde', id: 'seconde/serie7-j2', groupe: 'Série 7 · semaine du 2 au 6 novembre', titre: 'Jour 2', court: 'S7 · J2', url: 'seconde/serie7.html?j=2' },
    { niveau: 'seconde', id: 'seconde/serie7-j3', groupe: 'Série 7 · semaine du 2 au 6 novembre', titre: 'Jour 3', court: 'S7 · J3', url: 'seconde/serie7.html?j=3' },
    { niveau: 'seconde', id: 'seconde/serie7-bilan', groupe: 'Facultatif · Série 7 en temps limité ⏱', titre: 'Bilan Série 7 (10 questions chronométrées)', court: 'S7 · Bilan', url: 'seconde/serie7-bilan.html' },
    { niveau: 'seconde', id: 'seconde/serie6-j1', groupe: 'Série 6 · semaine du 12 au 16 octobre', titre: 'Jour 1', court: 'S6 · J1', url: 'seconde/serie6.html?j=1' },
    { niveau: 'seconde', id: 'seconde/serie6-j2', groupe: 'Série 6 · semaine du 12 au 16 octobre', titre: 'Jour 2', court: 'S6 · J2', url: 'seconde/serie6.html?j=2' },
    { niveau: 'seconde', id: 'seconde/serie6-j3', groupe: 'Série 6 · semaine du 12 au 16 octobre', titre: 'Jour 3', court: 'S6 · J3', url: 'seconde/serie6.html?j=3' },
    { niveau: 'seconde', id: 'seconde/serie6-evaluation', groupe: 'Facultatif · Série 6 en temps limité ⏱', titre: 'Évaluation Série 6 (7 questions chronométrées)', court: 'S6 · Éval', url: 'seconde/serie6-evaluation.html' },
    { niveau: 'seconde', id: 'seconde/serie5-j1', groupe: 'Série 5 · semaine du 5 au 9 octobre', titre: 'Jour 1', court: 'S5 · J1', url: 'seconde/serie5.html?j=1' },
    { niveau: 'seconde', id: 'seconde/serie5-j2', groupe: 'Série 5 · semaine du 5 au 9 octobre', titre: 'Jour 2', court: 'S5 · J2', url: 'seconde/serie5.html?j=2' },
    { niveau: 'seconde', id: 'seconde/serie5-j3', groupe: 'Série 5 · semaine du 5 au 9 octobre', titre: 'Jour 3', court: 'S5 · J3', url: 'seconde/serie5.html?j=3' },
    { niveau: 'seconde', id: 'seconde/serie5-j4', groupe: 'Série 5 · semaine du 5 au 9 octobre', titre: 'Jour 4', court: 'S5 · J4', url: 'seconde/serie5.html?j=4' },
    { niveau: 'seconde', id: 'seconde/serie4-j1', groupe: 'Série 4 · semaine du 28 septembre au 2 octobre', titre: 'Jour 1', court: 'S4 · J1', url: 'seconde/serie4.html?j=1' },
    { niveau: 'seconde', id: 'seconde/serie4-j2', groupe: 'Série 4 · semaine du 28 septembre au 2 octobre', titre: 'Jour 2', court: 'S4 · J2', url: 'seconde/serie4.html?j=2' },
    { niveau: 'seconde', id: 'seconde/serie4-j3', groupe: 'Série 4 · semaine du 28 septembre au 2 octobre', titre: 'Jour 3', court: 'S4 · J3', url: 'seconde/serie4.html?j=3' },
    { niveau: 'seconde', id: 'seconde/serie3-j1', groupe: 'Série 3 · semaine du 21 au 25 septembre', titre: 'Jour 1', court: 'S3 · J1', url: 'seconde/serie3.html?j=1' },
    { niveau: 'seconde', id: 'seconde/serie3-j2', groupe: 'Série 3 · semaine du 21 au 25 septembre', titre: 'Jour 2', court: 'S3 · J2', url: 'seconde/serie3.html?j=2' },
    { niveau: 'seconde', id: 'seconde/serie3-j3', groupe: 'Série 3 · semaine du 21 au 25 septembre', titre: 'Jour 3', court: 'S3 · J3', url: 'seconde/serie3.html?j=3' },
    { niveau: 'seconde', id: 'seconde/serie3-j4', groupe: 'Série 3 · semaine du 21 au 25 septembre', titre: 'Jour 4', court: 'S3 · J4', url: 'seconde/serie3.html?j=4' },
    { niveau: 'seconde', id: 'seconde/serie2-j1', groupe: 'Série 2 · semaine du 14 au 18 septembre', titre: 'Jour 1', court: 'S2 · J1', url: 'seconde/serie2.html?j=1' },
    { niveau: 'seconde', id: 'seconde/serie2-j2', groupe: 'Série 2 · semaine du 14 au 18 septembre', titre: 'Jour 2', court: 'S2 · J2', url: 'seconde/serie2.html?j=2' },
    { niveau: 'seconde', id: 'seconde/serie2-j3', groupe: 'Série 2 · semaine du 14 au 18 septembre', titre: 'Jour 3', court: 'S2 · J3', url: 'seconde/serie2.html?j=3' },
    { niveau: 'seconde', id: 'seconde/serie2-j4', groupe: 'Série 2 · semaine du 14 au 18 septembre', titre: 'Jour 4', court: 'S2 · J4', url: 'seconde/serie2.html?j=4' },
    { niveau: 'seconde', id: 'seconde/serie1-j1', groupe: 'Série 1 · semaine du 7 au 11 septembre', titre: 'Jour 1', court: 'S1 · J1', url: 'seconde/serie1.html?j=1' },
    { niveau: 'seconde', id: 'seconde/serie1-j2', groupe: 'Série 1 · semaine du 7 au 11 septembre', titre: 'Jour 2', court: 'S1 · J2', url: 'seconde/serie1.html?j=2' },
    { niveau: 'seconde', id: 'seconde/serie1-j3', groupe: 'Série 1 · semaine du 7 au 11 septembre', titre: 'Jour 3', court: 'S1 · J3', url: 'seconde/serie1.html?j=3' },
    { niveau: 'seconde', id: 'seconde/serie1-j4', groupe: 'Série 1 · semaine du 7 au 11 septembre', titre: 'Jour 4', court: 'S1 · J4', url: 'seconde/serie1.html?j=4' },
    // Terminale ST2S
    { niveau: 'terminale', id: 'terminale/serie6-j1', groupe: 'Série 6 · semaine du 9 au 13 novembre', titre: 'Jour 1', court: 'T · S6 · J1', url: 'terminale/serie6.html?j=1' },
    { niveau: 'terminale', id: 'terminale/serie6-j2', groupe: 'Série 6 · semaine du 9 au 13 novembre', titre: 'Jour 2', court: 'T · S6 · J2', url: 'terminale/serie6.html?j=2' },
    { niveau: 'terminale', id: 'terminale/serie6-j3', groupe: 'Série 6 · semaine du 9 au 13 novembre', titre: 'Jour 3', court: 'T · S6 · J3', url: 'terminale/serie6.html?j=3' },
    { niveau: 'terminale', id: 'terminale/serie6-bilan', groupe: 'Facultatif · Série 6 TST2S en temps limité ⏱', titre: 'Bilan Série 6 (10 questions chronométrées)', court: 'T · S6 · Bilan', url: 'terminale/serie6-bilan.html' },
    { niveau: 'terminale', id: 'terminale/serie7-j1', groupe: 'Série 7 · semaine du 16 au 20 novembre', titre: 'Jour 1', court: 'T · S7 · J1', url: 'terminale/serie7.html?j=1' },
    { niveau: 'terminale', id: 'terminale/serie7-j2', groupe: 'Série 7 · semaine du 16 au 20 novembre', titre: 'Jour 2', court: 'T · S7 · J2', url: 'terminale/serie7.html?j=2' },
    { niveau: 'terminale', id: 'terminale/serie7-j3', groupe: 'Série 7 · semaine du 16 au 20 novembre', titre: 'Jour 3', court: 'T · S7 · J3', url: 'terminale/serie7.html?j=3' },
    { niveau: 'terminale', id: 'terminale/serie7-bilan', groupe: 'Facultatif · Série 7 TST2S en temps limité ⏱', titre: 'Bilan Série 7 (10 questions chronométrées)', court: 'T · S7 · Bilan', url: 'terminale/serie7-bilan.html' },
    { niveau: 'terminale', id: 'terminale/serie8-j1', groupe: 'Série 8 · semaine du 23 au 27 novembre', titre: 'Jour 1', court: 'T · S8 · J1', url: 'terminale/serie8.html?j=1' },
    { niveau: 'terminale', id: 'terminale/serie8-j2', groupe: 'Série 8 · semaine du 23 au 27 novembre', titre: 'Jour 2', court: 'T · S8 · J2', url: 'terminale/serie8.html?j=2' },
    { niveau: 'terminale', id: 'terminale/serie8-j3', groupe: 'Série 8 · semaine du 23 au 27 novembre', titre: 'Jour 3', court: 'T · S8 · J3', url: 'terminale/serie8.html?j=3' },
    { niveau: 'terminale', id: 'terminale/serie8-bilan', groupe: 'Facultatif · Série 8 TST2S en temps limité ⏱', titre: 'Bilan Série 8 (10 questions chronométrées)', court: 'T · S8 · Bilan', url: 'terminale/serie8-bilan.html' },
    // Séries 9 à 11 TST2S : ouverture automatique le lundi de leur semaine (pas d'horaire « terminale » dans OUVERTURE_SERIES) ; PROF-TST2S les voit avant
    { niveau: 'terminale', id: 'terminale/serie9-j1', groupe: 'Série 9 · semaine du 30 novembre au 4 décembre', titre: 'Jour 1', court: 'T · S9 · J1', url: 'terminale/serie9.html?j=1', comptes: ['PROF-TST2S'], ouverture: 'auto' },
    { niveau: 'terminale', id: 'terminale/serie9-j2', groupe: 'Série 9 · semaine du 30 novembre au 4 décembre', titre: 'Jour 2', court: 'T · S9 · J2', url: 'terminale/serie9.html?j=2', comptes: ['PROF-TST2S'], ouverture: 'auto' },
    { niveau: 'terminale', id: 'terminale/serie9-j3', groupe: 'Série 9 · semaine du 30 novembre au 4 décembre', titre: 'Jour 3', court: 'T · S9 · J3', url: 'terminale/serie9.html?j=3', comptes: ['PROF-TST2S'], ouverture: 'auto' },
    { niveau: 'terminale', id: 'terminale/serie9-bilan', groupe: 'Facultatif · Série 9 TST2S en temps limité ⏱', titre: 'Bilan Série 9 (10 questions chronométrées)', court: 'T · S9 · Bilan', url: 'terminale/serie9-bilan.html', comptes: ['PROF-TST2S'], ouverture: 'auto' },
    { niveau: 'terminale', id: 'terminale/serie10-j1', groupe: 'Série 10 · semaine du 7 au 11 décembre', titre: 'Jour 1', court: 'T · S10 · J1', url: 'terminale/serie10.html?j=1', comptes: ['PROF-TST2S'], ouverture: 'auto' },
    { niveau: 'terminale', id: 'terminale/serie10-j2', groupe: 'Série 10 · semaine du 7 au 11 décembre', titre: 'Jour 2', court: 'T · S10 · J2', url: 'terminale/serie10.html?j=2', comptes: ['PROF-TST2S'], ouverture: 'auto' },
    { niveau: 'terminale', id: 'terminale/serie10-j3', groupe: 'Série 10 · semaine du 7 au 11 décembre', titre: 'Jour 3', court: 'T · S10 · J3', url: 'terminale/serie10.html?j=3', comptes: ['PROF-TST2S'], ouverture: 'auto' },
    { niveau: 'terminale', id: 'terminale/serie10-bilan', groupe: 'Facultatif · Série 10 TST2S en temps limité ⏱', titre: 'Bilan Série 10 (10 questions chronométrées)', court: 'T · S10 · Bilan', url: 'terminale/serie10-bilan.html', comptes: ['PROF-TST2S'], ouverture: 'auto' },
    { niveau: 'terminale', id: 'terminale/serie11-j1', groupe: 'Série 11 · semaine du 14 au 18 décembre', titre: 'Jour 1', court: 'T · S11 · J1', url: 'terminale/serie11.html?j=1', comptes: ['PROF-TST2S'], ouverture: 'auto' },
    { niveau: 'terminale', id: 'terminale/serie11-j2', groupe: 'Série 11 · semaine du 14 au 18 décembre', titre: 'Jour 2', court: 'T · S11 · J2', url: 'terminale/serie11.html?j=2', comptes: ['PROF-TST2S'], ouverture: 'auto' },
    { niveau: 'terminale', id: 'terminale/serie11-j3', groupe: 'Série 11 · semaine du 14 au 18 décembre', titre: 'Jour 3', court: 'T · S11 · J3', url: 'terminale/serie11.html?j=3', comptes: ['PROF-TST2S'], ouverture: 'auto' },
    { niveau: 'terminale', id: 'terminale/serie11-bilan', groupe: 'Facultatif · Série 11 TST2S en temps limité ⏱', titre: 'Bilan Série 11 (10 questions chronométrées)', court: 'T · S11 · Bilan', url: 'terminale/serie11-bilan.html', comptes: ['PROF-TST2S'], ouverture: 'auto' },
    // Première (1TC) : une série par semaine, à faire à la maison pour le vendredi suivant (10 questions par couleur, validation question par question)
    { niveau: 'premiere', id: 'premiere/serie1', groupe: 'Série 1 · à faire pour le vendredi 13 novembre', titre: '30 questions (10 vertes, 10 bleues, 10 rouges)', court: '1 · S1', url: 'premiere/serie1.html' },
    // Séries 2 à 7 : ouverture automatique le vendredi 16h (OUVERTURE_SERIES.premiere) ; la précédente passe d'elle-même dans « Anciennes séries » ; PROF-1TC les voit avant
    { niveau: 'premiere', id: 'premiere/serie2', groupe: 'Série 2 · semaine du 16 au 20 novembre · à faire pour le vendredi 20 novembre', titre: '30 questions (10 vertes, 10 bleues, 10 rouges)', court: '1 · S2', url: 'premiere/serie2.html', comptes: ['PROF-1TC'], ouverture: 'auto' },
    { niveau: 'premiere', id: 'premiere/serie3', groupe: 'Série 3 · semaine du 23 au 27 novembre · à faire pour le vendredi 27 novembre', titre: '30 questions (10 vertes, 10 bleues, 10 rouges)', court: '1 · S3', url: 'premiere/serie3.html', comptes: ['PROF-1TC'], ouverture: 'auto' },
    { niveau: 'premiere', id: 'premiere/serie4', groupe: 'Série 4 · semaine du 30 novembre au 4 décembre · à faire pour le vendredi 4 décembre', titre: '30 questions (10 vertes, 10 bleues, 10 rouges)', court: '1 · S4', url: 'premiere/serie4.html', comptes: ['PROF-1TC'], ouverture: 'auto' },
    { niveau: 'premiere', id: 'premiere/serie5', groupe: 'Série 5 · semaine du 7 au 11 décembre · à faire pour le vendredi 11 décembre', titre: '30 questions (10 vertes, 10 bleues, 10 rouges)', court: '1 · S5', url: 'premiere/serie5.html', comptes: ['PROF-1TC'], ouverture: 'auto' },
    { niveau: 'premiere', id: 'premiere/serie6', groupe: 'Série 6 · semaine du 14 au 18 décembre · à faire pour le vendredi 18 décembre', titre: '30 questions (10 vertes, 10 bleues, 10 rouges)', court: '1 · S6', url: 'premiere/serie6.html', comptes: ['PROF-1TC'], ouverture: 'auto' },
    { niveau: 'premiere', id: 'premiere/serie7', groupe: 'Série 7 · semaine du 21 décembre au 8 janvier · vacances de Noël, à faire pour le vendredi 8 janvier', titre: '30 questions (10 vertes, 10 bleues, 10 rouges)', court: '1 · S7', url: 'premiere/serie7.html', comptes: ['PROF-1TC'], ouverture: 'auto' },
    // Première (1TC) : activité d'introduction aux probabilités conditionnelles (onglet « Activités » de l'espace élève), sans code d'accès
    // (ancien code DOPAGE-517 : pour le remettre, ajouter codeAcces: '4faa0e5775e86206c01c5b9f5bbbdb08889dd89af0911746d84b05024a4033a3')
    { niveau: 'premiere', id: 'premiere/activite-probas', groupe: 'Activité · Probabilités conditionnelles', titre: 'Contrôlé positif… donc dopé ?', court: '1 · Act. Probas', url: 'premiere/activite-probas.html', tp: true, vueProf: true,
      fermeLe: '2026-11-27T13:30:00+01:00',   // accès et modification bloqués à partir du vendredi 27/11/2026 13h30 (progression gardée, vue prof inchangée)
      codeAccesTemporaire: { h: '272f5731bc4c07560e43ef5383fb83fbfecc90e972d5b0e8f818db982278e3ea', min: 90, groupe: 'premiere/activite-probas' } },   // code de déblocage après la fermeture : 90 min, une seule fois par élève (déconnexion et reconnexion possibles pendant ces 90 min)
];

/* Description de chaque groupe (même libellé que « groupe » ci-dessus), affichée sous son titre sur la page élève :
   themes = automatismes travaillés (pour mémoire, plus affichés) ; texte = explication ;
   section = 'Anciennes séries' (absente pour la série en cours) ; serie = entrée du menu déroulant des anciennes séries.
   Quand une nouvelle série arrive, mettre la précédente ET son bilan facultatif en section: 'Anciennes séries', avec le même serie: 'Série N'.
   Chaque libellé ne doit figurer qu'une fois : une clé répétée plus bas écrase la première (le bilan resterait affiché). */
window.INTERACTIF_GROUPES = {
    'Facultatif · Série 9 en temps limité ⏱': {
        section: 'Anciennes séries', serie: 'Série 9'
    },
    'Série 9 · semaine du 16 au 20 novembre': {
        section: 'Anciennes séries', serie: 'Série 9'
    },
    'Facultatif · Série 10 en temps limité ⏱': {},
    'Série 10 · semaine du 23 au 27 novembre': {},
    'Série 11 · semaine du 30 novembre au 4 décembre': {},
    'Série 12 · semaine du 7 au 11 décembre': {},
    'Facultatif · Série 12 en temps limité ⏱': {},
    'Série 13 · semaine du 14 au 18 décembre': {},
    'Facultatif · Série 13 en temps limité ⏱': {},
    'Série 14 · semaine du 4 au 8 janvier': {
        texte: 'Série de <b>remise en route</b> : un mélange des points les moins réussis au DS 3 et aux évaluations d\'automatismes (équations, ensembles de nombres, inégalités, mise en équation, proportions…). À faire pendant les vacances, pour le vendredi 8 janvier.'
    },
    'Facultatif · Série 14 en temps limité ⏱': {},
    'Série 8 · semaine du 9 au 13 novembre': {
        section: 'Anciennes séries', serie: 'Série 8'
    },
    'Facultatif · Série 8 en temps limité ⏱': {
        section: 'Anciennes séries', serie: 'Série 8'
    },
    'Série 7 · semaine du 2 au 6 novembre': {
        section: 'Anciennes séries', serie: 'Série 7',
        themes: ['A1 · Comparer deux nombres', 'A3 · Puissances', 'A4 · Écritures d\'un nombre', 'A5 · Encadrer, ordre de grandeur',
                 'A10 · Équations', 'A13 · Proportions', 'A16 · Images et antécédents', 'A20 · Repère orthogonal']
    },
    'Facultatif · Série 7 en temps limité ⏱': {
        section: 'Anciennes séries', serie: 'Série 7'
    },
    'Série 6 · semaine du 12 au 16 octobre': {
        section: 'Anciennes séries', serie: 'Série 6',
        themes: ['A1 · Comparer deux nombres', 'A4 · Écritures d\'un nombre', 'A5 · Encadrer, ordre de grandeur',
                 'A9 · Développer', 'A10 · Équations', 'A13 · Proportions']
    },
    'Facultatif · Série 6 en temps limité ⏱': {
        section: 'Anciennes séries', serie: 'Série 6'
    },
    'Série 5 · semaine du 5 au 9 octobre': {
        section: 'Anciennes séries', serie: 'Série 5',
        themes: ['A10 · Équations', 'A13 · Proportions', 'Algo · Variables et affectations', 'Algo · Structures conditionnelles']
    },
    'Série 4 · semaine du 28 septembre au 2 octobre': {
        section: 'Anciennes séries', serie: 'Série 4',
        themes: ['A10 · Équations', 'A21 · Périmètres, aires', 'Algo · Structures conditionnelles', 'Algo · Variables et affectations']
    },
    'Série 3 · semaine du 21 au 25 septembre': {
        section: 'Anciennes séries', serie: 'Série 3',
        themes: ['A8 · Calcul littéral élémentaire', 'A9 · Développer, factoriser', 'Vecteurs', 'Algo · Fonctions']
    },
    'Série 2 · semaine du 14 au 18 septembre': {
        section: 'Anciennes séries', serie: 'Série 2',
        themes: ['A3 · Puissances', 'A4 · Écritures d\'un nombre', 'Vecteurs · Translations', 'Calcul littéral · Distributivité', 'Algo · Lire un programme']
    },
    'Série 1 · semaine du 7 au 11 septembre': {
        section: 'Anciennes séries', serie: 'Série 1',
        themes: ['A1 · Comparer deux nombres', 'A2 · Fractions', 'A3 · Puissances', 'A4 · Écritures d\'un nombre', 'A22 · Pythagore', 'Algo', 'Translations']
    },
    'Devoir libre · DL 1 · Écriture décimale': {},
    'TP Python · Photographie numérique': {},
    'TP Python · Les structures conditionnelles': {},
    // Terminale ST2S : « serie » distinct des séries de Seconde (sinon la page prof mélange les colonnes des deux Séries 6)
    'Série 6 · semaine du 9 au 13 novembre': { section: 'Anciennes séries', serie: 'TST2S · Série 6',
        themes: ['Proportions', 'Coefficient multiplicateur', 'Équations du premier degré', 'Suites par récurrence', 'Images et antécédents',
                 'Évolutions successives', 'Résolution graphique', 'Équation de droite', 'Fonction inverse'] },
    'Facultatif · Série 6 TST2S en temps limité ⏱': { section: 'Anciennes séries', serie: 'TST2S · Série 6' },
    'Série 7 · semaine du 16 au 20 novembre': { section: 'Anciennes séries', serie: 'TST2S · Série 7',
        themes: ['Taux d\'évolution, indices', 'Inéquations', 'Suites : terme général, modélisation', 'Dérivée de k/x, variations',
                 'Proportion de proportion', 'Signe', 'Dérivée d\'un polynôme', 'Résolution graphique', 'Évolutions successives'] },
    'Facultatif · Série 7 TST2S en temps limité ⏱': { section: 'Anciennes séries', serie: 'TST2S · Série 7' },
    'Série 8 · semaine du 23 au 27 novembre': { serie: 'TST2S · Série 8',
        themes: ['Fractions', 'Appliquer un taux d\'évolution', 'Point sur une courbe', 'Lire un nombre dérivé'] },
    'Facultatif · Série 8 TST2S en temps limité ⏱': { serie: 'TST2S · Série 8' },
    'Série 9 · semaine du 30 novembre au 4 décembre': { serie: 'TST2S · Série 9',
        themes: ['Écritures d\'un nombre', 'Proportion de proportion', 'Droite par deux points', 'Fonction inverse'] },
    'Facultatif · Série 9 TST2S en temps limité ⏱': { serie: 'TST2S · Série 9' },
    'Série 10 · semaine du 7 au 11 décembre': { serie: 'TST2S · Série 10',
        themes: ['Développer, factoriser', 'Indice de base 100', 'Signe et variations (graphique)', 'Suites arithmétiques'] },
    'Facultatif · Série 10 TST2S en temps limité ⏱': { serie: 'TST2S · Série 10' },
    'Série 11 · semaine du 14 au 18 décembre': { serie: 'TST2S · Série 11',
        themes: ['Équations, inéquations, x² = a', 'Évolutions successives', 'Résolution graphique', 'Suites géométriques'] },
    'Facultatif · Série 11 TST2S en temps limité ⏱': { serie: 'TST2S · Série 11' },
    // Première (1TC) : « serie » distinct des séries de Seconde et de TST2S
    'Série 1 · à faire pour le vendredi 13 novembre': { section: 'Anciennes séries', serie: '1TC · Série 1',
        themes: ['Proportions', 'Appliquer un taux d\'évolution', 'Fractions', 'Équations du premier degré', 'Lire un diagramme'] },
    'Série 2 · semaine du 16 au 20 novembre · à faire pour le vendredi 20 novembre': { serie: '1TC · Série 2',
        themes: ['Calculer un taux d\'évolution', 'Puissances', 'Développer, réduire', 'Images et antécédents par le calcul', 'Indicateurs statistiques'] },
    'Série 3 · semaine du 23 au 27 novembre · à faire pour le vendredi 27 novembre': { serie: '1TC · Série 3',
        themes: ['Proportion de proportion', 'Écritures d\'un nombre', 'Calcul littéral élémentaire', 'Coefficient directeur', 'Probabilités'] },
    'Série 4 · semaine du 30 novembre au 4 décembre · à faire pour le vendredi 4 décembre': { serie: '1TC · Série 4',
        themes: ['Taux d\'évolution global', 'Comparer, encadrer, ranger', 'Factoriser', 'Point sur une courbe', 'Repérage'] },
    'Série 5 · semaine du 7 au 11 décembre · à faire pour le vendredi 11 décembre': { serie: '1TC · Série 5',
        themes: ['Taux d\'évolution réciproque', 'Ordre de grandeur', 'Isoler une variable', 'Équation réduite d\'une droite', 'Graphique et données'] },
    'Série 6 · semaine du 14 au 18 décembre · à faire pour le vendredi 18 décembre': { serie: '1TC · Série 6',
        themes: ['Appliquer un taux d\'évolution', 'Conversions d\'unités', 'Inéquations', 'Résolution graphique', 'Tableau croisé, probabilités conditionnelles'] },
    'Série 7 · semaine du 21 décembre au 8 janvier · vacances de Noël, à faire pour le vendredi 8 janvier': { serie: '1TC · Série 7',
        themes: ['Bilan : taux d\'évolution', 'Fractions', 'Équations du premier degré', 'Coefficient directeur', 'Probabilités'] }
};

/* Onglet « TP Python » de la page élève : les TP dans l'ordre d'affichage.
   id = TP interactif du catalogue (ligne affichée seulement si l'élève y a accès, voir « comptes ») ;
   pdf / corrige = TP sur papier ou Capytale (liens vers les PDF) ; aVenir: true = annoncé, pas encore ouvert.
   comptes = ligne réservée à ces comptes (TP préparés, pas encore publiés).
   Compte PROF-2NDE : chaque ligne montre la version interactive, la version papier (pdf / corrige) et « Revenir à zéro ».
   Un TP interactif absent de cette liste s'affiche à la fin. */
window.INTERACTIF_TP_ORDRE = [
    // « resume » : fiche « L'essentiel » du TP (colonne « Résumé » de l'onglet TP Python)
    // TP1 : version interactive réservée à PROF-2NDE et 2H-TARTAGLIA pour l'instant ; les élèves voient la fiche PDF (Capytale) de la même ligne
    { niveau: 'seconde', nom: 'TP1 · Affectations et fonctions', id: 'seconde/tp-premiers-pas', texte: 'Premiers pas en Python avec Capytale', pdf: 'seconde/tp/tp1-sujet.pdf', corrige: 'seconde/tp/tp1-corrige.pdf', resume: 'seconde/tp/tp1-essentiel.pdf' },
    // TP2 : version hybride pour les comptes qui la voient (2H-TARTAGLIA), sinon le TP2 habituel
    { niveau: 'seconde', nom: 'TP2 · Les structures conditionnelles', id: 'seconde/tp-conditions-hybride', sinon: 'seconde/tp-conditions-v2', pdf: 'seconde/tp/tp2-sujet.pdf', resume: 'seconde/tp/tp2-essentiel.pdf' },
    // id = TP interactif ; tant qu'il est réservé à PROF-2NDE, les élèves voient « sinon » (ancien TP) ou la fiche PDF
    // TP3 : version hybride pour les comptes qui la voient (2H-TARTAGLIA), sinon le TP3 habituel
    { niveau: 'seconde', nom: 'TP3 · Les boucles en Python', id: 'seconde/tp-boucles-hybride', sinon: 'seconde/tp-boucles', texte: 'for, range, while', pdf: 'seconde/tp/tp3-sujet.pdf', corrige: 'seconde/tp/corrige-a-venir.html', resume: 'seconde/tp/tp3-essentiel.pdf' },
    { niveau: 'seconde', nom: 'Test · La boucle for', id: 'seconde/test-boucle-for', texte: 'Retour sur le TP3 : 5 questions', resume: 'seconde/tp/tp3-essentiel.pdf' },
    // Execubot : ligne à part, ouverte une fois le test fait ; fin des 10 niveaux enregistrée sous « seconde/execubot-for » (mêmes niveaux que EXECUBOT dans test-boucle-for.html)
    { niveau: 'seconde', nom: 'Execubot · La boucle for', id: 'seconde/execubot-for', execubot: 'seconde/execubot/game.html?levels=1+5+7+12+9+26+33+34+35+36', texte: '10 niveaux ou 5 minutes de jeu' },
    // TP4 : séance papier SNT (sans ordinateur), sujet seul en ligne (corrigé hors ligne)
    { niveau: 'seconde', nom: 'TP4 · La photographie numérique', texte: 'Capteur, définition, résolution, codage RVB', pdf: 'seconde/tp/tp4-sujet.pdf' },
    { niveau: 'seconde', nom: 'TP5 · Créer une image pixel par pixel', id: 'seconde/tp-pixels', sinon: 'seconde/tp-photo' },
    { niveau: 'seconde', nom: 'TP6 · Retoucher une photo : les filtres', id: 'seconde/tp-filtres' },
    // DL 1 : partie Python du devoir libre « Écriture décimale » (sujet PDF : seconde/tp/dl1-sujet.pdf ; corrigé hors ligne, dépôt public)
    { niveau: 'seconde', nom: 'DL 1 · Division en Python', id: 'seconde/dl1-division', texte: 'Concaténer, str, écriture décimale d’un quotient', pdf: 'seconde/tp/dl1-sujet.pdf' },
    // TP7 à TP12 : préparés (sujets PDF), version interactive à venir ; PROF-2NDE seulement (retirer « comptes » pour publier)
    // Les corrigés restent hors ligne (dépôt public) : les ajouter avec « corrige » au moment de les donner.
    { niveau: 'seconde', nom: 'TP7 · Les listes en Python', texte: 'Indices, ajout, parcours d’une liste', pdf: 'seconde/tp/tp7-sujet.pdf', comptes: ['PROF-2NDE', 'JIMMY'] },
    { niveau: 'seconde', nom: 'TP8 · Balayage et dichotomie', texte: 'Valeurs approchées de √2', pdf: 'seconde/tp/tp8-sujet.pdf', comptes: ['PROF-2NDE', 'JIMMY'] },
    { niveau: 'seconde', nom: 'TP9 · Simulation et loi des grands nombres', texte: 'Simuler une expérience aléatoire', pdf: 'seconde/tp/tp9-sujet.pdf', comptes: ['PROF-2NDE', 'JIMMY'] },
    { niveau: 'seconde', nom: 'TP10 · Géométrie repérée', texte: 'Milieu, distance, alignement', pdf: 'seconde/tp/tp10-sujet.pdf', comptes: ['PROF-2NDE', 'JIMMY'] },
    { niveau: 'seconde', nom: 'TP11 · Extremums et longueur de courbe', texte: 'Approcher un extremum, une longueur', pdf: 'seconde/tp/tp11-sujet.pdf', comptes: ['PROF-2NDE', 'JIMMY'] },
    { niveau: 'seconde', nom: 'TP12 · Statistiques et tableaux croisés', texte: 'Indicateurs, filtrer et croiser', pdf: 'seconde/tp/tp12-sujet.pdf', comptes: ['PROF-2NDE', 'JIMMY'] },
    // Première (1TC) : activités interactives en plusieurs étapes (onglet « Activités »)
    { niveau: 'premiere', nom: 'Probabilités conditionnelles · Contrôlé positif… donc dopé ?', id: 'premiere/activite-probas' }
];

/* Barème automatique des TP (onglet « Suivi TP » de l'espace professeure).
   « points » : points de chaque étape, dans l'ordre (étape 1 en premier) ; note du TP = somme des points
   des étapes réussies, plafonnée à 20. Une étape passée (bouton « Passer ») ne rapporte rien.
   « bonus » : numéros des étapes en bonus (affichées à part ; leurs points rattrapent une étape manquée).
   « quiz » : numéros des étapes de quiz, notées à part sur « quizSur » points (au prorata des bonnes réponses).
   Sans « points » : note = 20 × étapes réussies / étapes comptées (hors bonus et quiz).
   TP Conditions : cumul 4 après le cours, 8 après l'Ex. 1, 9,5 après l'Ex. 2, 14 après l'Ex. 3, 15 après l'Ex. 4,
   17 après l'Ex. 5, 20 après l'Ex. 6 ; quiz final noté sur 5 (1 point par bonne réponse). */
window.INTERACTIF_BAREMES = {
    'seconde/tp-conditions': {   // V1 archivée
        //       cours        Ex. 1        Ex. 2  Ex. 3              Ex. 4  Ex. 5     Ex. 6     quiz  bonus
        points: [1.5, 1, 1.5, 1, 1.5, 1.5, 1.5,   1, 1, 1.5, 1,      1,     1.5, 0.5, 1, 1, 1,  0,    0.5, 0.5],
        bonus: [19, 20],
        quiz: [18], quizSur: 5
    },
    'seconde/tp-premiers-pas': { nonNote: true },   // TP1 : rappels (Capytale déjà fait en classe), non noté
    'seconde/tp-boucles': { nonNote: true },   // TP3 : entraînement, non noté
    'seconde/test-boucle-for': { nonNote: true, quiz: [1], quizSur: 5 },
    'seconde/execubot-for': { nonNote: true },   // Execubot : non noté, erreurs par niveau dans le détail   // test boucle for : non noté, score sur 5 dans la colonne Quiz
    'seconde/tp-boucles-hybride': { nonNote: true },   // TP3 hybride : entraînement, non noté (comme le TP3)
    'premiere/activite-probas': { nonNote: true, bonus: [10, 11, 12, 13], quiz: [9], quizSur: 5 },   // 1TC : activité d'introduction, non notée ; quiz (étape 9) suivi à part ; « Pour aller plus loin » (étapes 10 à 13 : arbre, chemins, formule, défi) en bonus
    'seconde/tp-pixels': {
        // TP5 · A : lire et prévoir (6,5) · B : modifier (8) · C : créer (5,5) · quiz à part
        //       A               B                C         quiz
        points: [2, 2, 2.5,      2.5, 2.5, 3,     2.5, 3,   0],
        quiz: [9], quizSur: 5
    },
    'seconde/tp-filtres': {
        // TP6 · A : lire et prévoir (4) · B : modifier (6) · C : créer (6) · quiz à part · D : défi (4) · bonus contours (1) ; « ta photo » = extra hors barème
        //       A        B        C        quiz  D   bonus
        points: [2, 2,    3, 3,    3, 3,    0,    4,  1],
        bonus: [9],
        quiz: [7], quizSur: 5
    },
    'seconde/tp-conditions-v2': {
        // A : lire et prévoir (6) · B : modifier (7) · C : créer (7) = 20 · quiz à part
        // D : défis 1 et 2 en bonus (2,5 chacun, rattrapent une étape manquée ; note plafonnée à 20)
        //       A          B                  C      quiz  D (bonus)
        points: [2, 2, 2,   2, 2, 1, 1, 1,     3, 4,  0,    2.5, 2.5],
        bonus: [12, 13],
        quiz: [11], quizSur: 5
    },
    'seconde/tp-conditions-hybride': {   // TP2 hybride : même barème que le TP2 en ligne (mêmes étapes, même ordre)
        points: [2, 2, 2,   2, 2, 1, 1, 1,     3, 4,  0,    2.5, 2.5],
        bonus: [12, 13],
        quiz: [11], quizSur: 5
    }
};

/* Exercices retirés qui ne sont plus au catalogue : masqués dans le suivi prof
   (leurs résultats restent dans la base). */
window.INTERACTIF_MASQUES_PROF = ['seconde/s3-developper'];
