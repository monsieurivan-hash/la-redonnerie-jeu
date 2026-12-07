// ====== NIVEAU 2 : LES ODI · LES ODP — le contenu du niveau ======
// Ici, seulement du texte : pour changer ce que dit le jeu, c'est ce fichier qu'on modifie.
// Rappel : une apostrophe dans une phrase s'écrit \'  (exemple : 'l\'atelier').

// ---- Les 13 caisses grises de la grande roue ----
// fichier : l'image dans assets/caisses (sans .png) · nom : ce qui est écrit sur la caisse dans le jeu
// L'ordre ici = l'ordre des nacelles sur la roue.
const CAISSES = {
  'mercerie':            { nom: 'Mercerie',            fichier: 'caisse-mercerie' },
  'petits-deee':         { nom: 'Petits DEEE',         fichier: 'caisse-petits-deee' },
  'objets-particuliers': { nom: 'Objets particuliers', fichier: 'caisse-objets-particuliers' },
  'scolaire':            { nom: 'Scolaire',            fichier: 'caisse-scolaire' },
  'bijoux':              { nom: 'Bijoux',              fichier: 'caisse-bijoux' },
  'ventes-speciales':    { nom: 'Ventes spéciales',    fichier: 'caisse-ventes-speciales' },
  'ampoules':            { nom: 'Ampoules',            fichier: 'caisse-ampoules' },
  'loisirs-creatifs':    { nom: 'Loisirs créatifs',    fichier: 'caisse-loisirs-creatifs' },
  'lunettes':            { nom: 'Lunettes',            fichier: 'caisse-lunettes' },
  'cd-dvd-vinyles':      { nom: 'CD / DVD / vinyles',  fichier: 'caisse-cd-dvd-vinyles' },
  'montres':             { nom: 'Montres',             fichier: 'caisse-montres' },
  'fils-electriques':    { nom: 'Fils électriques',    fichier: 'caisse-fils-electriques' },
  'photo':               { nom: 'Appareils photo',     fichier: 'caisse-photo' },
};

// ---- Les objets du niveau 2 ----
// Cette liste est fabriquée automatiquement à partir du tableau liste-objets-a-remplir.xlsx
// (les lignes « niveau 2 » dont la destination est une caisse) par outils/genere_niveau2.py.
// Pour changer un objet, mieux vaut corriger le tableau puis relancer l'outil.
const DONS = [
  {"fichier": "ampoule-classique", "nom": "Ampoule classique", "caisse": "ampoules", "pourquoi": "Ampoule classique : direction la caisse grise Ampoules."},
  {"fichier": "bobines-fil", "nom": "Bobines de fil", "caisse": "mercerie", "pourquoi": "La vente spéciale Mercerie : toujours un grand succès à La Redonnerie."},
  {"fichier": "boite-aquarelle", "nom": "Boîte d’aquarelle", "caisse": "loisirs-creatifs", "pourquoi": "Cette boîte d’aquarelle a déjà été utilisée : elle sera vendue à un tout petit prix."},
  {"fichier": "boite-bijoux", "nom": "Boîte à bijoux", "caisse": "bijoux", "pourquoi": "On en retrouve souvent dans le bac Sacs · Bagagerie… mais une boîte à bijoux va dans la caisse grise Bijoux.", "piege": true},
  {"fichier": "boule-neige", "nom": "Boule à neige", "caisse": "ventes-speciales", "pourquoi": "Cette boule à neige est un objet de décoration : elle sera mise de côté pour la vente spéciale Noël.", "piege": true},
  {"fichier": "boutons-mercerie", "nom": "Carton de boutons", "caisse": "mercerie", "pourquoi": "La vente spéciale Mercerie : toujours un grand succès à La Redonnerie."},
  {"fichier": "cables2", "nom": "Câbles emmêlés", "caisse": "fils-electriques", "pourquoi": "Les fils seront dénudés : le cuivre récupéré sera vendu au kilo, et le plastique partira dans le bac « Non valorisable »."},
  {"fichier": "camion-jouet-vintage", "nom": "Camion jouet vintage", "caisse": "objets-particuliers", "pourquoi": "Les jouets vintage, même abîmés et patinés par le temps, font craquer les nostalgiques et les collectionneurs.", "piege": true},
  {"fichier": "cd-propres", "nom": "CD en bon état", "caisse": "cd-dvd-vinyles", "pourquoi": "CD en bon état : direction la caisse grise CD / DVD / vinyles."},
  {"fichier": "chargeur-telephone", "nom": "Chargeur de téléphone", "caisse": "petits-deee", "pourquoi": "Le chargeur va être testé à l’atelier DEEE avant d’être mis en boutique ou de partir en recyclage."},
  {"fichier": "chope-etain", "nom": "Chope en étain", "caisse": "objets-particuliers", "pourquoi": "Cette chope en étain plaira certainement à un brocanteur. Si elle n’est pas vendue, elle ira vers la filière métaux : le prix de l’étain au kilo peut varier de 6,00 € à 20,00 €.", "piege": true},
  {"fichier": "clavier-souris", "nom": "Clavier et souris", "caisse": "petits-deee", "pourquoi": "Après un test, les objets informatiques partiront en boutique ou vers leur filière de recyclage."},
  {"fichier": "collier-luxe", "nom": "Collier dans son écrin", "caisse": "bijoux", "pourquoi": "Les bijoux de luxe sont mis de côté en attendant une expertise."},
  {"fichier": "deguisement", "nom": "Déguisement de sorcière", "caisse": "ventes-speciales", "pourquoi": "Ce costume sera mis en attente dans les stocks de l’atelier textile pour la vente Halloween.", "piege": true},
  {"fichier": "lot-vinyles-collectors", "nom": "Caisse de vinyles", "caisse": "cd-dvd-vinyles", "pourquoi": "Caisse de vinyles : direction la caisse grise CD / DVD / vinyles."},
  {"fichier": "montre-bracelet", "nom": "Montre bracelet", "caisse": "montres", "pourquoi": "Montre bracelet : direction la caisse grise Montres."},
  {"fichier": "pelotes-aiguilles", "nom": "Pelotes et aiguilles", "caisse": "mercerie", "pourquoi": "Pelotes et aiguilles : direction la caisse grise Mercerie."},
  {"fichier": "perles-loisirs-crea", "nom": "Tubes de perles", "caisse": "loisirs-creatifs", "pourquoi": "Tubes de perles : direction la caisse grise Loisirs créatifs."},
  {"fichier": "suspension-opaline", "nom": "Suspension en opaline", "caisse": "objets-particuliers", "pourquoi": "L'opaline est recherchée : direction les Objets particuliers.", "piege": true},
  {"fichier": "tableau-cadre-sculpte", "nom": "Tableau au cadre sculpté", "caisse": "objets-particuliers", "pourquoi": "Tableau au cadre sculpté : direction la caisse grise Objets particuliers."},
  {"fichier": "telephone-vintage", "nom": "Téléphone vintage", "caisse": "objets-particuliers", "pourquoi": "Les téléphones à cadran vintage ne sont pas testés : ils servent souvent d'objets de décoration aujourd'hui.", "piege": true},
  {"fichier": "toiles-vierges", "nom": "Toiles vierges et tubes de peinture", "caisse": "loisirs-creatifs", "pourquoi": "Toiles vierges et tubes de peinture : direction la caisse grise Loisirs créatifs."},
  {"fichier": "trousse", "nom": "Trousse et crayons", "caisse": "scolaire", "pourquoi": "Trousse et crayons : direction la caisse grise Scolaire."},
  {"fichier": "tube-neon", "nom": "Tubes néon", "caisse": "ampoules", "pourquoi": "Des néons en bon état dans leur emballage seraient vendus en boutique ; sinon ils partent avec les ampoules.", "piege": true},
];

// ---- Le sous-titre du bandeau, à côté de « NIVEAU 2 · LES ODI · LES ODP » ----
const SOUS_TITRE_NIVEAU2 = 'objets donnés identifiés · objets donnés particuliers';

// ---- Ce que dit Brina ----
const BONJOUR_BRINA = 'Salut ! Les caisses tournent : à toi de jouer !';
const PHRASES_IMPATIENT = ['Hop hop hop, ça s\'empile !', 'La roue tourne… et l\'objet attend !', 'On ne va pas y passer la nuit !'];
const BRAVOS = ['Bien vu !', 'Dans le mille !', 'Un vrai valoriste !', 'Parfait !', 'Bravo !'];
const OUPS = ['Oups, pas cette caisse-là !', 'Raté… ça arrive aux meilleurs !', 'Presque !'];

// ---- Le bandeau « flash info » du niveau 2 ----
// Des fausses alertes pour rire, mélangées à de vraies infos de La Redonnerie (questionnaire d'Yvan)
// et à un vrai chiffre (avec sa source entre parenthèses).
const FLASH_NIVEAU2 = [
  'La vente spéciale Mercerie : toujours un grand succès à La Redonnerie',
  'INSOLITE : un téléphone à cadran attend toujours un appel depuis 1978',
  'À La Redonnerie, l\'or et l\'argent trouvés dans les dons sont revendus',
  'URGENT : la caisse Mercerie a perdu le fil',
  'Les œuvres d\'art données sont analysées par un commissaire-priseur',
  'ALERTE : une boule à neige refuse de fondre avant Noël',
  'Instruments de musique, objets vintage, tableaux signés : direction les objets particuliers',
  'MODE : un déguisement de sorcière réserve déjà sa place pour Halloween',
  'Dans les ressourceries du réseau national, 44 % de ce qui est collecté est réemployé (2022)',
  'DERNIÈRE MINUTE : une chope en étain demande à être servie bien fraîche',
];
