// ====== NIVEAU 3 : TRI, LES BONS CHOIX — le contenu du niveau ======
// Ici, seulement du texte : pour changer ce que dit le jeu, c'est ce fichier qu'on modifie.
// Rappel : une apostrophe dans une phrase s'écrit \'  (exemple : 'l\'atelier').

// ---- Les familles de sorties (les bandeaux de couleur du tableau) ----
const FAMILLES = {
  'reemploi':  { nom: 'RÉEMPLOI : il repart pour une 2e vie',   couleur: 0x80cc29 },
  'recyclage': { nom: 'RECYCLAGE : les filières',               couleur: 0xf46a26 },
  'fin':       { nom: 'SANS SOLUTION',                          couleur: 0x6b7680 },
};

// ---- Les sorties du tableau ----
// image : le petit dessin ou le logo de la carte (assets/pictogrammes/sorties, sans .png) ; '' = un symbole écrit à la place
// question : ce que dit le bénévole quand il propose cette sortie
const SORTIES = {
  'boutique':            { nom: 'La boutique',            detail: 'remis en vente',               famille: 'reemploi',  image: 'sortie-boutique',            question: 'Je le mets pour la boutique ?' },
  'objets-particuliers': { nom: 'Objets particuliers',    detail: 'la référente l\'analyse',      famille: 'reemploi',  image: 'sortie-objets-particuliers', question: 'Je le pose aux objets particuliers ?' },
  'atelier-velo':        { nom: 'L\'atelier vélo',         detail: 'testé et réparé',              famille: 'reemploi',  image: 'sortie-atelier-velos',       question: 'Je l\'apporte à l\'atelier vélo ?' },
  'ecrouvis':            { nom: 'L\'Écrouvis',             detail: 'une autre ressourcerie',       famille: 'reemploi',  image: '',                           question: 'On l\'envoie à L\'Écrouvis ?' },
  'ferrailleur':         { nom: 'Le ferrailleur',         detail: 'métaux pesés au kilo',         famille: 'recyclage', image: 'sortie-cuivre',              question: 'Je le mets pour le ferrailleur ?' },
  'ecologic':            { nom: 'Ecologic',               detail: 'DEEE et ASL · ENVIE 35',         famille: 'recyclage', image: 'sortie-logo-ecologic',       question: 'Ça part chez Ecologic ?' },
  'decheterie':          { nom: 'La déchèterie',          detail: 'piles, ampoules…',             famille: 'recyclage', image: 'sortie-piles',               question: 'Je le garde pour la déchèterie ?' },
  'refashion':           { nom: 'Refashion',              detail: 'les textiles invendus',        famille: 'recyclage', image: 'sortie-logo-refashion',     question: 'Je le mets avec le textile pour Refashion ?' },
  'ecomaison':           { nom: 'Ecomaison',              detail: 'meubles non réemployés',       famille: 'recyclage', image: 'sortie-logo-ecomaison',      question: 'Ça part dans la benne Ecomaison ?' },
  'derichebourg':        { nom: 'Derichebourg',           detail: 'papier, livres abîmés',        famille: 'recyclage', image: 'sortie-logo-derichebourg',   question: 'Je le mets pour Derichebourg ?' },
  'non-valorisable':     { nom: 'Non valorisable',        detail: 'la benne tout-venant',         famille: 'fin',       image: 'sortie-tout-venant',         question: 'Je le mets au Non valorisable ?' },
  'refus':               { nom: 'Refusé à l\'accueil',     detail: 'on ne le prend pas',           famille: 'fin',       image: '',                           question: 'On aurait dû le refuser, non ?' },
};

// ---- Les objets du niveau 3 ----
// Cette liste est fabriquée automatiquement à partir du tableau liste-objets-a-remplir.xlsx
// (les lignes « niveau 3 ») par outils/genere_niveau3.py. Mieux vaut corriger le tableau puis relancer l'outil.
const DONS = [
  {"fichier": "assiette-etain", "nom": "Assiette en étain", "sortie": "objets-particuliers", "pourquoi": "Cette assiette en étain plaira certainement à un brocanteur. Si elle n’est pas vendue, elle ira vers la filière métaux : le prix de l’étain au kilo peut varier de 6,00 € à 20,00 €.", "piege": true},
  {"fichier": "batterie-perceuse", "nom": "Batterie de perceuse", "sortie": "decheterie", "pourquoi": "Une batterie qui arrive seule en don peut être dangereuse.", "piege": true},
  {"fichier": "buffet-bois2", "nom": "Buffet en bois", "sortie": "boutique", "pourquoi": "Buffet en bois : direction le gros chariot bleu et noir : le valoriste le pèse et l’emmène à l’entrepôt."},
  {"fichier": "cafetiere-italienne-cassee", "nom": "Cafetière italienne cassée", "sortie": "ferrailleur", "pourquoi": "Cafetière italienne cassée : direction le ferrailleur, qui récupère les métaux."},
  {"fichier": "casserole-percee", "nom": "Casserole percée", "sortie": "ferrailleur", "pourquoi": "Casserole percée : direction le ferrailleur, qui récupère les métaux."},
  {"fichier": "cd-abimes", "nom": "Bac de CD abîmés", "sortie": "non-valorisable", "pourquoi": "Il n’existe pas aujourd’hui de filière nationale dédiée au recyclage des CD et DVD : abîmés, ils partent en Non valorisable.", "piege": true},
  {"fichier": "chaine-rouillee", "nom": "Chaîne rouillée", "sortie": "ferrailleur", "pourquoi": "Chaîne rouillée : direction le ferrailleur, qui récupère les métaux."},
  {"fichier": "coussin-marocain", "nom": "Coussin marocain", "sortie": "boutique", "pourquoi": "Un coussin de décoration n’est pas un textile : c’est un élément d’ameublement (DEA). Au dépôt, il est pesé et rangé avec les meubles.", "piege": true},
  {"fichier": "couverts-tordus", "nom": "Couverts tordus", "sortie": "ferrailleur", "pourquoi": "Couverts tordus : direction le ferrailleur, qui récupère les métaux."},
  {"fichier": "etagere-pin1", "nom": "Étagère en pin", "sortie": "boutique", "pourquoi": "Étagère en pin : direction le gros chariot bleu et noir : le valoriste le pèse et l’emmène à l’entrepôt."},
  {"fichier": "evier-inox", "nom": "Évier inox", "sortie": "ecrouvis", "pourquoi": "Cet évier ne sera pas vendu à La Redonnerie : il peut être déposé à la ressourcerie L’Écrouvis."},
  {"fichier": "lave-linge", "nom": "Lave-linge", "sortie": "ecologic", "pourquoi": "Le gros électroménager n’est pas testé à La Redonnerie : ENVIE 35 l’enlève tel quel, pour la filière Ecologic."},
  {"fichier": "lot-cuivre", "nom": "Lot de fil de cuivre", "sortie": "ferrailleur", "pourquoi": "Lot de fil de cuivre : direction la caisse grise Cuivre."},
  {"fichier": "nappe-tachee", "nom": "Nappe tachée", "sortie": "refus", "pourquoi": "Cette nappe ne pourra pas resservir, et notre stock de textile à recycler explose : un textile taché ou déchiré se refuse dès l’accueil.", "piege": true},
  {"fichier": "piles-vrac", "nom": "Piles en vrac", "sortie": "decheterie", "pourquoi": "Piles en vrac : direction la déchèterie de Redon."},
  {"fichier": "plastiques-dechets", "nom": "Sacs plastiques", "sortie": "non-valorisable", "pourquoi": "Sacs plastiques : direction le bac Non valorisable : rien à réemployer, il partira dans la benne tout-venant."},
  {"fichier": "portable-casse", "nom": "Ordinateur portable cassé", "sortie": "ecologic", "pourquoi": "Ecologic le démontera pour séparer les composants et récupérer les métaux précieux.", "piege": true},
  {"fichier": "pull-moche-noel", "nom": "Pull de Noël", "sortie": "boutique", "pourquoi": "Ce pull sera mis de côté pour la vente spéciale Noël."},
  {"fichier": "raquette-cassee", "nom": "Raquette cassée", "sortie": "ecologic", "pourquoi": "Même cassés, les articles de sport et de loisirs partent dans la filière ASL d’Ecologic, pas au Non valorisable.", "piege": true},
  {"fichier": "robinetterie-cuivre", "nom": "Robinetterie en cuivre", "sortie": "ferrailleur", "pourquoi": "Les objets en cuivre sont plus intéressants financièrement quand ils sont vendus au kilo."},
  {"fichier": "roue-voilee", "nom": "Roue de vélo voilée", "sortie": "ferrailleur", "pourquoi": "L'atelier vélo a déjà un stock de roues en bon état pour réparer les vélos : une roue voilée part au ferrailleur.", "piege": true},
  {"fichier": "seau-casse", "nom": "Seau cassé", "sortie": "ferrailleur", "pourquoi": "Ce seau cassé est en métal : il part chez le ferrailleur."},
  {"fichier": "seau-quincaillerie-rouille", "nom": "Seau de quincaillerie rouillée", "sortie": "ferrailleur", "pourquoi": "Seau de quincaillerie rouillée : direction le ferrailleur, qui récupère les métaux."},
  {"fichier": "sommier-lattes1", "nom": "Sommier à lattes", "sortie": "boutique", "pourquoi": "Sommier à lattes : direction le gros chariot bleu et noir : le valoriste le pèse et l’emmène à l’entrepôt."},
  {"fichier": "velo-enfant", "nom": "Vélo enfant", "sortie": "atelier-velo", "pourquoi": "Il sera testé et réparé à l’atelier vélo, puis vendu avec les autres vélos devant la boutique."},
  {"fichier": "vhs", "nom": "Cassettes VHS", "sortie": "non-valorisable", "pourquoi": "Les VHS n’ont aujourd’hui pas de filière de recyclage : elles partent en Non valorisable.", "piege": true},
];

// ---- Ce que propose le bénévole pour chaque objet ----
// Parfois il a raison, parfois il se trompe : c'est au joueur de trancher.
// (le nom de gauche = le fichier de l'objet ; à droite = la sortie proposée)
const PROPOSITIONS = {
  'assiette-etain':             'ferrailleur',
  'batterie-perceuse':          'ecologic',
  'buffet-bois1':               'boutique',
  'buffet-bois2':               'ecomaison',
  'cafetiere-italienne-cassee': 'boutique',
  'casserole-percee':           'non-valorisable',
  'cd-abimes':                  'ecologic',
  'chaine-rouillee':            'ferrailleur',
  'coussin-marocain':           'refashion',
  'couverts-tordus':            'boutique',
  'etagere-pin1':               'boutique',
  'evier-inox':                 'ferrailleur',
  'lave-linge':                 'ecologic',
  'lot-cuivre':                 'ferrailleur',
  'nappe-tachee':               'refashion',
  'piles-vrac':                 'decheterie',
  'plastiques-dechets':         'non-valorisable',
  'portable-casse':             'non-valorisable',
  'pull-moche-noel':            'refashion',
  'raquette-cassee':            'non-valorisable',
  'robinetterie-cuivre':        'boutique',
  'roue-voilee':                'atelier-velo',
  'seau-casse':                 'non-valorisable',
  'seau-quincaillerie-rouille': 'ferrailleur',
  'sommier-lattes1':            'ecomaison',
  'velo-enfant':                'atelier-velo',
  'vhs':                        'decheterie',
};

// ---- Ce que disent les bénévoles ----
const HESITATIONS = ['Dis, j\'hésite…', 'Petite question !', 'Je ne suis pas sûr…', 'Tu peux m\'aider ?', 'Celui-là, je ne sais pas…'];
const MERCI_BENEVOLE = ['Merci, je file !', 'Ok, c\'est noté !', 'Super, merci !', 'Je retiens !'];
const PHRASES_IMPATIENT = ['Euh… je le pose où, alors ?', 'J\'ai encore tout un chariot qui attend !', 'Je repasse plus tard ?'];
const BRAVOS = ['Bon choix !', 'Exactement !', 'Un vrai valoriste !', 'Parfait !', 'Bien vu !'];
const OUPS = ['Oups, pas cette sortie-là !', 'Raté… ça arrive aux meilleurs !', 'Presque !'];

// ---- Le bandeau « flash info » du niveau 3 ----
// De vraies infos sur les partenaires de La Redonnerie (questionnaire d'Yvan) et de vrais chiffres
// (source entre parenthèses), mélangés à des fausses alertes pour rire.
const FLASH_NIVEAU3 = [
  'Le ferrailleur passe une fois par mois : il pèse les métaux et envoie un chèque',
  'ALERTE : une cassette VHS cherche désespérément un magnétoscope',
  'ENVIE 35 vient chercher les bacs DEEE et ASL pour Ecologic',
  'INSOLITE : une roue voilée demande à faire un tour de grande roue',
  'Piles, ampoules, cartouches : La Redonnerie les apporte à la déchèterie de Redon',
  'Dans les ressourceries du réseau national, seulement 6,5 % de ce qui est collecté n\'est pas valorisé (2022)',
  'DERNIÈRE MINUTE : le pull de Noël du dépôt élu star de la vente de fin d\'année',
  'La benne tout-venant de Redon Agglomération arrive le lendemain de la commande',
  'URGENT : une chaîne rouillée refuse de se laisser enchaîner',
  '16 % des déchets ménagers sont encore enfouis en France (INSEE, 2021)',
];
