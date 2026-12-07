// ====== LE BAC À QUIZ : LE CONTENU (niveau 4) ======
// LA BANQUE DE QUESTIONS s'écrit dans l'onglet « Quiz » de liste-objets-a-remplir.xlsx,
// puis on la recopie ici avec :  python3 outils/genere_quiz.py liste-objets-a-remplir.xlsx quiz-donnees.js
// (ne modifie pas la liste QUESTIONS_QUIZ à la main : l'outil la réécrit à chaque fois).
// Les 24 premières questions viennent du document assets/references/quiz-bac-a-quiz-24-questions-v2.docx,
// relu et corrigé par Yvan le 11 octobre 2026.
//   bonne       = la bonne réponse
//   pieges      = les deux mauvaises réponses (dans le jeu, les trois réponses sont mélangées)
//   explication = le texte affiché après la réponse, qu'elle soit juste ou fausse
//   source      = d'où vient la bonne réponse (n'est pas affiché dans le jeu)

// Les cartes : l'image (assets/pictogrammes/quiz) et le nom écrit sous l'image
// famille : picto (les bons gestes au dépôt), redonnerie, eco (les éco-organismes), papillon (le sujet est caché)
const CARTES_QUIZ = {
  'jouets':              { image: 'carte-jouets',              nom: 'Jouets',              famille: 'picto' },
  'deee':                { image: 'carte-deee',                nom: 'DEEE',                famille: 'picto' },
  'bricolage':           { image: 'carte-bricolage',           nom: 'Bricolage',           famille: 'picto' },
  'objets-particuliers': { image: 'carte-objets-particuliers', nom: 'Objets particuliers', famille: 'picto' },
  'livres':              { image: 'carte-livres',              nom: 'Livres',              famille: 'picto' },
  'asl':                 { image: 'carte-asl',                 nom: 'ASL · Plein air',     famille: 'picto' },
  'bijoux':              { image: 'carte-bijoux',              nom: 'Bijoux',              famille: 'picto' },
  'lunettes':            { image: 'carte-lunettes',            nom: 'Lunettes',            famille: 'picto' },
  'redonnerie':          { image: 'carte-redonnerie',          nom: 'La Redonnerie',       famille: 'redonnerie' },
  'ecomaison':           { image: 'carte-ecomaison',           nom: 'Ecomaison',           famille: 'eco' },
  'ecologic':            { image: 'carte-ecologic',            nom: 'Ecologic',            famille: 'eco' },
  'refashion':           { image: 'carte-refashion',           nom: 'Refashion',           famille: 'eco' },
  'papillon':            { image: 'carte-papillon',            nom: 'Question papillon',   famille: 'papillon' },
};

// Le tirage : combien de questions on pioche pour chaque carte, à chaque partie (24 en tout pour la grille 6 × 4)
// Si la banque a plus de questions que ce nombre, elles changent d'une partie à l'autre.
const QUESTIONS_PAR_CARTE = {
  'jouets': 1,
  'deee': 1,
  'bricolage': 1,
  'objets-particuliers': 1,
  'livres': 1,
  'asl': 1,
  'bijoux': 1,
  'lunettes': 1,
  'redonnerie': 3,
  'ecomaison': 3,
  'ecologic': 3,
  'refashion': 2,
  'papillon': 5,
};

// Les familles de cartes : la couleur du bord, les points d'une bonne réponse, et la ligne du panneau « C'est quoi ? »
const FAMILLES_QUIZ = {
  picto:      { couleur: 0x00939d, points: 10, legende: 'Un picto du jeu : les bons gestes au dépôt' },
  redonnerie: { couleur: 0xf9aa25, points: 10, legende: 'Le logo de La Redonnerie : le projet et le métier' },
  eco:        { couleur: 0x80cc29, points: 10, legende: 'Un éco-organisme : où partent les objets' },
  papillon:   { couleur: 0xf46a26, points: 20, legende: 'Le papillon : sujet surprise, 20 points !' },
};

const QUESTIONS_QUIZ = [
  {"carte": "jouets", "question": "Pour être revendu en boutique, un jouet doit porter…", "bonne": "le marquage CE ou une marque reconnaissable.", "pieges": ["son emballage d’origine.", "une étiquette avec son prix neuf."], "explication": "Sans marquage CE ni marque, un jouet part au recyclage. Astuce : la marque Playmobil est sous les pieds des figurines, celle de Lego sur chaque picot.", "source": "Guide du réemploi des jouets, Ecomaison et Jeu Change, 2024."},
  {"carte": "deee", "question": "Un grille-pain fonctionne, mais son câble est abîmé. Où le mets-tu au dépôt ?", "bonne": "Dans le bac DEEE : c’est l’atelier DEEE qui décidera.", "pieges": ["Au Non valorisable, il est dangereux.", "Directement en boutique, puisqu’il marche."], "explication": "Au dépôt, un appareil électrique va toujours dans le bac DEEE, même abîmé. C’est l’atelier DEEE qui décide s’il est réparé ou recyclé.", "source": "Yvan, questionnaire du 7 octobre."},
  {"carte": "bricolage", "question": "Une batterie de perceuse arrive seule, sans la perceuse. Où va-t-elle ?", "bonne": "Dans la caisse Piles, pour la déchèterie.", "pieges": ["Dans le bac Bricolage, avec les outils.", "Dans le bac Non valorisable."], "explication": "Une batterie qui arrive seule peut être dangereuse : elle part avec les piles vers la déchèterie de Redon.", "source": "Tableau d’objets d’Yvan (batterie de perceuse : caisse Piles, filière déchèterie)."},
  {"carte": "objets-particuliers", "question": "Un tableau signé arrive au dépôt. Que fais-tu ?", "bonne": "Je le pose aux objets particuliers : la référente l’analysera.", "pieges": ["Je le mets dans le bac Cadres, avec les autres tableaux.", "Je le mets de côté pour moi, il me plaît bien."], "explication": "Les œuvres d’art sont analysées par un commissaire-priseur. Et vouloir tout garder, c’est l’erreur classique du débutant !", "source": "Yvan, questionnaire du 7 octobre."},
  {"carte": "livres", "question": "Que deviennent les livres trop abîmés pour la boutique ?", "bonne": "Ils partent dans la benne papier de Derichebourg.", "pieges": ["Ils vont dans la benne tout-venant.", "Ils sont vendus à 10 centimes en boutique."], "explication": "Derichebourg vient en général quand 20 bacs sont pleins, et achète le papier à la tonne. Un bac de livres plein dépasse souvent 250 kilos !", "source": "Yvan, questionnaire du 7 octobre."},
  {"carte": "asl", "question": "Une trottinette arrive au dépôt. Dans quel bac va-t-elle ?", "bonne": "Le bac ASL / Plein air.", "pieges": ["Le bac Jeux · Jouets.", "Le bac Bricolage · Jardinage."], "explication": "ASL veut dire articles de sport et de loisirs : vélos, trottinettes, raquettes, ballons…", "source": "Yvan, décision du 9 octobre."},
  {"carte": "bijoux", "question": "Une boîte à bijoux arrive au dépôt. Où va-t-elle ?", "bonne": "Dans la caisse grise Bijoux.", "pieges": ["Dans le bac Sacs · Bagagerie.", "Dans le bac Décoration."], "explication": "On en retrouve souvent dans le bac Sacs · Bagagerie… mais sa place est dans la caisse Bijoux. Et l’or et l’argent trouvés dans les dons sont revendus.", "source": "Yvan, 10 octobre et questionnaire du 7 octobre."},
  {"carte": "lunettes", "question": "Une paire de lunettes de vue arrive au dépôt. Où la ranges-tu ?", "bonne": "Dans la caisse grise Lunettes.", "pieges": ["Dans la caisse Bijoux.", "Au Non valorisable : personne n’a la même vue."], "explication": "Les lunettes ont leur propre caisse grise au dépôt. Aujourd’hui, seules les lunettes de soleil sont revendues en boutique ; les lunettes de vue seront données chez un opticien.", "source": "Liste des caisses grises ; Yvan, 11 octobre."},
  {"carte": "redonnerie", "question": "Au tri, quelle question se pose-t-on pour savoir si un objet peut aller en boutique ?", "bonne": "« Pourriez-vous offrir cet objet à un ou une amie ? »", "pieges": ["« Est-ce qu’il a moins de deux ans ? »", "« Est-ce qu’il rentre dans un bac ? »"], "explication": "C’est le mot d’ordre de La Redonnerie au tri : la réponse vient toute seule.", "source": "Yvan, questionnaire du 7 octobre."},
  {"carte": "redonnerie", "question": "Pour chaque objet, que cherche-t-on en premier à La Redonnerie ?", "bonne": "Le réemploi : lui redonner une 2e vie tel quel.", "pieges": ["Le recyclage : récupérer sa matière.", "La déchèterie la plus proche."], "explication": "D’abord le réemploi, puis le recyclage. Réemployer, c’est garder l’objet ; recycler, c’est récupérer sa matière pour fabriquer autre chose.", "source": "Site de La Redonnerie."},
  {"carte": "redonnerie", "question": "Pourquoi pèse-t-on chaque bac plein au dépôt ?", "bonne": "Pour transmettre aux éco-organismes nos taux de réemploi.", "pieges": ["Pour vendre les objets au kilo en boutique.", "Pour savoir quand changer le transpalette."], "explication": "Les subventions dépendent du respect d’une feuille de route : plus on réemploie, mieux c’est. Toutes les pesées sont saisies dans le logiciel TF SHOP.", "source": "Yvan, questionnaire du 7 octobre."},
  {"carte": "ecomaison", "question": "Un jouet de plus de 80 cm, trop abîmé pour être réemployé : où part-il ?", "bonne": "Dans la benne Ecomaison.", "pieges": ["Dans une caisse-palette Ecomaison.", "Dans la benne tout-venant."], "explication": "La règle des 80 cm : un jouet plus grand part dans la benne ; plus petit, dans les caisses-palettes. La benne est triée à la pelle, les petits objets s’y perdraient.", "source": "Ecomaison, consignes de tri Jouets / ABJ, juillet 2024 ; Yvan, 11 octobre."},
  {"carte": "ecomaison", "question": "Un coussin de décoration arrive au dépôt. Qu’est-ce que c’est ?", "bonne": "Un élément d’ameublement : il est pesé et rangé avec les meubles.", "pieges": ["Un textile : direction le bac Textile · Linge de maison.", "Un objet non valorisable."], "explication": "Couettes, oreillers, coussins, rideaux : ce ne sont pas des textiles pour Refashion, mais des éléments d’ameublement (DEA). Même au dépôt, on se trompe souvent !", "source": "Yvan, 11 octobre ; FAQ Refashion ; consignes Ecomaison 2024."},
  {"carte": "ecomaison", "question": "Pourquoi un jouet à piles ne va-t-il jamais dans les contenants Ecomaison ?", "bonne": "Ses piles ou sa batterie peuvent prendre feu.", "pieges": ["Il est trop lourd pour les caisses-palettes.", "Ecomaison ne s’occupe pas des jouets."], "explication": "Les jouets électriques, à piles ou à batterie partent dans la filière des appareils électriques (DEEE) : les batteries au lithium écrasées peuvent prendre feu.", "source": "Ecomaison, consignes 2024 ; Yvan, 9 octobre."},
  {"carte": "ecologic", "question": "Un ordinateur portable cassé : que va-t-il devenir ?", "bonne": "Ecologic le démonte pour séparer les composants et récupérer les métaux précieux.", "pieges": ["Il part au Non valorisable, puisqu’il ne marche plus.", "Le ferrailleur le prend avec la ferraille."], "explication": "Même cassé, un appareil électrique a de la valeur : ses composants et ses métaux sont récupérés.", "source": "Tableau d’objets d’Yvan."},
  {"carte": "ecologic", "question": "Qui vient chercher le gros électroménager (lave-linge, frigo) à La Redonnerie ?", "bonne": "ENVIE 35, pour Ecologic.", "pieges": ["Le ferrailleur, une fois par mois.", "Redon Agglomération, avec la benne tout-venant."], "explication": "Le gros électroménager n’est pas testé à La Redonnerie : ENVIE 35 l’enlève tel quel, en même temps que les bacs Ecologic.", "source": "Yvan, questionnaire du 7 octobre."},
  {"carte": "ecologic", "question": "Une raquette de tennis cassée : où va-t-elle ?", "bonne": "Dans la filière ASL d’Ecologic (sport et loisirs).", "pieges": ["Au Non valorisable, puisqu’elle est cassée.", "Chez Refashion, avec les tenues de sport."], "explication": "Même cassés, les articles de sport et de loisirs partent dans la filière ASL d’Ecologic, pas au Non valorisable.", "source": "Tableau d’objets d’Yvan (raquette cassée, objet piège)."},
  {"carte": "refashion", "question": "De quoi s’occupe l’éco-organisme Refashion ?", "bonne": "Des vêtements, du linge de maison et des chaussures.", "pieges": ["Des meubles et de la literie.", "Des appareils électriques."], "explication": "Refashion s’occupe de la 2e vie des textiles d’habillement, du linge de maison et des chaussures. Les déguisements, les rideaux ou les couettes, eux, n’en font pas partie.", "source": "FAQ Refashion (lue le 11 octobre)."},
  {"carte": "refashion", "question": "Une nappe tachée arrive dans un sac de dons. Que fais-tu ?", "bonne": "On la refuse dès l’accueil : elle ne pourra pas resservir.", "pieges": ["Au bac Textile : l’atelier la lavera.", "En boutique, à tout petit prix."], "explication": "Notre stock de textile à recycler explose : un textile taché ou déchiré se refuse dès l’accueil.", "source": "Yvan, 10 octobre."},
  {"carte": "papillon", "question": "Que veut dire le sigle « REP », qu’on entend souvent en recyclerie ?", "bonne": "Responsabilité élargie du producteur.", "pieges": ["Réemploi, entretien, partage.", "Recyclage en point de proximité."], "explication": "Celui qui fabrique ou vend un produit doit financer sa gestion quand il devient un déchet : c’est le principe « pollueur-payeur ».", "source": "INEC, « La REP et la loi AGEC »."},
  {"carte": "papillon", "question": "Qui finance les éco-organismes, avec l’éco-contribution ?", "bonne": "Les fabricants, et elle se retrouve dans le prix payé pour chaque produit neuf.", "pieges": ["Les recycleries, sur chaque objet vendu.", "Les mairies, avec les impôts locaux."], "explication": "L’éco-contribution est payée sur les produits neufs. Pour un smartphone, ce ne sont que quelques centimes.", "source": "INEC, « La REP et la loi AGEC »."},
  {"carte": "papillon", "question": "Que veut dire « ESS » ?", "bonne": "Économie sociale et solidaire.", "pieges": ["Entreprise de services et de stockage.", "Écologie, solidarité, santé."], "explication": "Une façon d’entreprendre qui place l’humain et l’environnement avant le profit. La Redonnerie en fait partie.", "source": "Texte d’Yvan sur l’ESS (questionnaire du 7 octobre)."},
  {"carte": "papillon", "question": "Combien de déchets ménagers produit un habitant en France, chaque année ?", "bonne": "Environ 559 kilos.", "pieges": ["Environ 59 kilos.", "Environ 5 tonnes."], "explication": "559 kg par habitant en 2023, soit à peu près une demi-tonne. L’objectif de la loi AGEC est de descendre à 502 kg en 2030.", "source": "ADEME, indicateurs clés 2023."},
  {"carte": "papillon", "question": "Dans les ressourceries et recycleries du réseau national, quelle part de ce qui est collecté est réemployée ?", "bonne": "44 %.", "pieges": ["4 %.", "94 %."], "explication": "44 % sont réemployés et 50 % recyclés ou confiés aux filières : plus de 9 kilos sur 10 échappent à l’enfouissement.", "source": "Observatoire national des ressourceries et recycleries, données 2022 (chiffre validé par Yvan le 11 octobre)."},
];

// Ce que dit Goudroune (des phrases de jeu, à changer librement)
const GOUDROUNE_INTRO = 'Choisis une carte, n’importe laquelle !';
const GOUDROUNE_BRAVO = ['Bien joué !', 'Exactement !', 'Tu connais la maison !', 'Bravo, c’est ça !', 'Tu deviens un vrai valoriste !'];
const GOUDROUNE_OUPS = ['Pas tout à fait…', 'Presque ! Lis l’explication.', 'Celle-là est piégeuse !', 'Pas grave, maintenant tu sais.'];
const GOUDROUNE_RELANCE = ['Une autre carte ?', 'À la suivante !', 'Tu en retournes une autre ?'];
