// ====== NIVEAU 1 : LE CONTENU (ce que dit le jeu) ======
// Ce fichier ne contient QUE du texte et des listes : pas besoin de toucher au code pour changer le jeu.
// Les destinations et les explications viennent du tableau d'Yvan (liste-objets-a-remplir.xlsx).

// ---- Les bacs du dépôt ----
// nom    : le nom affiché dans les messages
// fichier: l'image dans assets/bacs (sans .png)
// rang   : 1 = rangée du fond, 2 = rangée de devant
const BACS = {
  'textile':         { nom: 'Textile · Linge de maison',              fichier: 'bac-textile',         rang: 1 },
  'chaussures':      { nom: 'Chaussures',                             fichier: 'bac-chaussures',      rang: 1 },
  'bagagerie':       { nom: 'Sacs · Bagagerie',                       fichier: 'bac-bagagerie',       rang: 1 },
  'plein-air':       { nom: 'ASL · Plein air',                        fichier: 'bac-plein-air',       rang: 1 },
  'deee':            { nom: 'DEEE',                                   fichier: 'bac-deee',            rang: 1 },
  'bricolage':       { nom: 'Bricolage · Jardinage · Animalerie',     fichier: 'bac-bricolage',       rang: 1 },
  'cadres':          { nom: 'Tableaux · Cadres · Miroirs',            fichier: 'bac-cadres',          rang: 1 },
  'jouets':          { nom: 'Jeux · Jouets',                          fichier: 'bac-jouets',          rang: 2 },
  'livres':          { nom: 'Livres',                                 fichier: 'bac-livres',          rang: 2 },
  'vaisselle':       { nom: 'Vaisselle',                              fichier: 'bac-vaisselle',       rang: 2 },
  'decoration':      { nom: 'Décoration · Bibelots',                  fichier: 'bac-decoration',      rang: 2 },
  'puericulture':    { nom: 'Puériculture',                           fichier: 'bac-puericulture',    rang: 2 },
  'non-valorisable': { nom: 'Non valorisable',                        fichier: 'bac-non-valorisable', rang: 2 },
  'luminaires':      { nom: 'Luminaires',                             fichier: 'bac-luminaires',      rang: 2 },
};

// ---- Les dons ----
// ⚠️ Cette liste est fabriquée automatiquement à partir du tableau liste-objets-a-remplir.xlsx
//    (objets du niveau 1 : grands bacs et dons refusés). Dernière mise à jour : 10 octobre 2026.
//    Pour changer un objet, le mieux est de corriger le tableau, puis de demander à Claude de refaire cette liste.
// fichier : l'image dans assets/objets (sans .png)
// nom     : ce qu'on lit dans le jeu
// bac     : le bon bac (un nom de la liste BACS), ou 'refus' si on refuse le don
// piege   : true = un objet où les nouveaux se trompent souvent
// pourquoi: l'explication affichée après la réponse
const DONS = [
  {"fichier": "affiche", "nom": "Affiche roulée", "bac": "cadres", "pourquoi": "Cette affiche semble abîmée mais elle pourra certainement intéresser un collectionneur lors de la Vente Spéciale Affiche."},
  {"fichier": "assiettes", "nom": "Pile d’assiettes", "bac": "vaisselle", "pourquoi": "Pile d’assiettes : direction le bac Vaisselle."},
  {"fichier": "baignoire-bebe", "nom": "Baignoire bébé", "bac": "puericulture", "pourquoi": "Baignoire bébé : direction le bac Puériculture, pour tout le matériel de bébé."},
  {"fichier": "ballon-foot", "nom": "Ballon de foot dégonflé", "bac": "plein-air", "pourquoi": "Ballon de foot dégonflé : direction le bac ASL · Plein air (articles de sport et de loisirs)."},
  {"fichier": "barbecue", "nom": "Barbecue", "bac": "plein-air", "pourquoi": "Dans la boutique, ce barbecue sera vendu dans l’espace bricolage et jardinage après avoir été testé.", "piege": true},
  {"fichier": "baskets-usees", "nom": "Baskets usées", "bac": "chaussures", "pourquoi": "Baskets usées : direction le bac Chaussures, séparé du textile."},
  {"fichier": "bassine-confiture", "nom": "Bassine à confiture", "bac": "vaisselle", "pourquoi": "Les anciens ustensiles en cuivre sont très recherchés.", "piege": true},
  {"fichier": "boite-outils", "nom": "Boîte à outils", "bac": "bricolage", "pourquoi": "Les bricoleurs et bricoleuses de Redon adorent notre espace outillage."},
  {"fichier": "bottes-caoutchouc", "nom": "Bottes en caoutchouc", "bac": "chaussures", "pourquoi": "Ce lot de bottes est dépareillée et sale, invendables en l’état."},
  {"fichier": "cafetiere-electrique", "nom": "Cafetière électrique", "bac": "deee", "pourquoi": "Un peu abîmée et sale, cette cafetière, après nettoyage et tests aura toute sa place dans la boutique."},
  {"fichier": "cartable-classique", "nom": "Cartable", "bac": "bagagerie", "pourquoi": "La maroquinerie de qualité trouve toujours preneur dans la boutique."},
  {"fichier": "casque-chantier", "nom": "Casque antibruit", "bac": "bricolage", "pourquoi": "Casque antibruit : direction le bac Bricolage · Jardinage · Animalerie."},
  {"fichier": "chaise-haute2", "nom": "Chaise haute", "bac": "puericulture", "pourquoi": "Chaise haute : direction le bac Puériculture, pour tout le matériel de bébé."},
  {"fichier": "chaise-jardin-cassee", "nom": "Chaise de jardin cassée", "bac": "plein-air", "pourquoi": "Chaise de jardin cassée : direction le bac ASL · Plein air (articles de sport et de loisirs)."},
  {"fichier": "chat-faience", "nom": "Chat en faïence", "bac": "decoration", "pourquoi": "Chat en faïence : direction le bac Décoration · Bibelots."},
  {"fichier": "cocotte-fonte", "nom": "Cocotte en fonte", "bac": "vaisselle", "pourquoi": "Cocotte en fonte : direction le bac Vaisselle."},
  {"fichier": "dinette", "nom": "Cuisine de dînette", "bac": "jouets", "pourquoi": "Cuisine de dînette : direction le bac Jeux · Jouets."},
  {"fichier": "draps-plies", "nom": "Draps pliés", "bac": "textile", "pourquoi": "Draps pliés : direction le bac Textile · Linge de maison."},
  {"fichier": "gamelle-laisse", "nom": "Gamelle et laisse", "bac": "bricolage", "pourquoi": "Gamelle et laisse : direction le bac Bricolage · Jardinage · Animalerie."},
  {"fichier": "glaciere-orange", "nom": "Glacière orange", "bac": "plein-air", "pourquoi": "Les glacères font partie des « Best sellers » lors de la vente plein air."},
  {"fichier": "globe-terrestre", "nom": "Globe terrestre", "bac": "decoration", "pourquoi": "Globe terrestre : direction le bac Décoration · Bibelots."},
  {"fichier": "grille-pain-vintage", "nom": "Grille-pain vintage", "bac": "deee", "pourquoi": "Après les tests habituels, ce grille pain ira rejoindre la vente spéciale Vintage."},
  {"fichier": "jeu-societe1", "nom": "Jeux de société", "bac": "jouets", "pourquoi": "Jeux de société : direction le bac Jeux · Jouets."},
  {"fichier": "jouets-casses", "nom": "Jouets cassés", "bac": "jouets", "pourquoi": "Jouets cassés : direction le bac Jeux · Jouets."},
  {"fichier": "lampe-bureau", "nom": "Lampe de bureau", "bac": "luminaires", "pourquoi": "Après les tests d’usage, cette lampe rejoindra l’espace Luminaires."},
  {"fichier": "lampe-chevet", "nom": "Lampe de chevet", "bac": "luminaires", "pourquoi": "Après les tests d’usage, cette lampe rejoindra l’espace Luminaires."},
  {"fichier": "livres-anciens", "nom": "Livres anciens", "bac": "livres", "pourquoi": "Livres anciens : direction le bac Livres."},
  {"fichier": "livres-poche", "nom": "Carton de livres de poche", "bac": "livres", "pourquoi": "Les livres sont d’abord triés en atelier, certains partent en boutique d’autres au recyclage papier, d’autres vers Recyc’livres"},
  {"fichier": "lot-jeans", "nom": "Lot de jeans", "bac": "textile", "pourquoi": "les vêtements sont d’abord triés en atelier et partent soit vers la boutique soit vers la filière de recyclage."},
  {"fichier": "marteau", "nom": "Marteau", "bac": "bricolage", "pourquoi": "Marteau : direction le bac Bricolage · Jardinage · Animalerie."},
  {"fichier": "micro-ondes3", "nom": "Micro-ondes (3)", "bac": "deee", "pourquoi": "Micro-ondes (3) : direction le bac DEEE : l’atelier DEEE le testera."},
  {"fichier": "miroir-ovale", "nom": "Miroir ovale", "bac": "cadres", "pourquoi": "Miroir ovale : direction le bac Tableaux · Cadres · Miroirs."},
  {"fichier": "ours-peluche1", "nom": "Ours en peluche", "bac": "jouets", "pourquoi": "Ours en peluche : direction le bac Jeux · Jouets."},
  {"fichier": "pantoufles-homme", "nom": "Pantoufles", "bac": "chaussures", "pourquoi": "Pantoufles : direction le bac Chaussures, séparé du textile."},
  {"fichier": "pot-terre", "nom": "Pot en terre cuite", "bac": "bricolage", "pourquoi": "Pot en terre cuite : direction le bac Bricolage · Jardinage · Animalerie."},
  {"fichier": "poubelle-pedale", "nom": "Poubelle à pédale", "bac": "bricolage", "pourquoi": "Poubelle à pédale : direction le bac Bricolage · Jardinage · Animalerie."},
  {"fichier": "rallonge-enrouleur", "nom": "Rallonge enrouleur", "bac": "deee", "pourquoi": "Rallonge enrouleur : direction le bac DEEE : l’atelier DEEE le testera."},
  {"fichier": "sac-main-classique", "nom": "Sac à main", "bac": "bagagerie", "pourquoi": "Sac à main : direction le bac Sacs · Bagagerie."},
  {"fichier": "sac-rando", "nom": "Sac de randonnée", "bac": "bagagerie", "pourquoi": "L'atelier TLC le mettra certainement de côté pour la vente plein air.", "piege": true},
  {"fichier": "seche-cheveux", "nom": "Sèche-cheveux", "bac": "deee", "pourquoi": "Sèche-cheveux : direction le bac DEEE : l’atelier DEEE le testera."},
  {"fichier": "serrure-cles", "nom": "Cadenas et clés", "bac": "bricolage", "pourquoi": "Cadenas et clés : direction le bac Bricolage · Jardinage · Animalerie."},
  {"fichier": "siege-auto", "nom": "Siège auto", "bac": "refus", "pourquoi": "Un siège auto a pu prendre un coup qui ne se voit pas : ce n'est pas sûr, on le refuse.", "piege": true},
  {"fichier": "theiere-fleurie", "nom": "Théière fleurie", "bac": "vaisselle", "pourquoi": "Théière fleurie : direction le bac Vaisselle."},
  {"fichier": "trottinette", "nom": "Trottinette", "bac": "plein-air", "pourquoi": "Trottinette : direction le bac ASL · Plein air (articles de sport et de loisirs).", "piege": true},
  {"fichier": "valise-roulettes", "nom": "Valise à roulettes", "bac": "bagagerie", "pourquoi": "Valise à roulettes : direction le bac Sacs · Bagagerie."},
];

// ---- Les phrases ----
const PHRASES_USAGERS = [
  'Bonjour ! Je fais du vide dans mon grenier.',
  'C\'était chez ma tante, ça peut encore servir !',
  'J\'ai pensé à vous plutôt qu\'à la poubelle !',
  'Ça encombrait mon garage depuis des années…',
  'Mes enfants sont grands, alors voilà !',
  'Je déménage, je vous laisse ça ?',
];
const BONJOUR_VALORISTE = 'Bonjour, merci d\'avoir pensé à La Redonnerie !';
const MERCI_USAGER = ['Merci, bonne journée !', 'À bientôt !', 'Merci à vous !'];
const PHRASE_REFUS = 'Désolé, nous ne pouvons pas le prendre. Voulez-vous les horaires de la déchèterie ?';

const BRAVOS = ['Bien vu !', 'Dans le mille !', 'Un vrai valoriste !', 'Parfait !', 'Bravo !'];
const OUPS = ['Oups, pas ce bac-là !', 'Raté… ça arrive aux meilleurs !', 'Presque !'];

// ---- Le bandeau « flash info » du niveau 1, pour déstabiliser le joueur ----
// Des fausses alertes pour rire, mélangées à de vrais chiffres (ceux-là ont leur source entre parenthèses).
const FLASH_NIVEAU1 = [
  'ALERTE : un ours en peluche réclame un avocat',
  'URGENT : le bac Livres a dépassé les 250 kilos, le transpalette demande une augmentation',
  'En France, chaque habitant produit 559 kg de déchets ménagers par an (ADEME, 2023)',
  'INSOLITE : une chaussette orpheline retrouve sa jumelle au dépôt après trois ans de recherches',
  'MÉTÉO DU DÉPÔT : fortes averses de dons attendues samedi après-midi',
  'Dans les ressourceries du réseau national, 44 % de ce qui est collecté est réemployé (2022)',
  'DERNIÈRE MINUTE : une théière fleurie se présente à l\'élection de Miss Vaisselle',
  'Un grille-pain des années 70 affirme pouvoir encore griller des tartines',
  '16 % des déchets ménagers sont encore enfouis en France (INSEE, 2021)',
];
