// ====== ESSAI DE PAGE D'ACCUEIL (d'après le croquis d'Yvan du 7 octobre) ======
// ====== RÉGLAGES (à modifier ici) ======
const LARGEUR = 1376;
const HAUTEUR = 768;

// Les textes
const TITRE = 'Les coulisses du tri';                       // le grand titre
const SOUS_TITRE = 'Deviens valoriste le temps d\'une partie';   // l'accroche
const PARTS_ROUE = ['Tri', 'Dons', 'Réemploi', 'Quiz', 'Éco-organismes', 'Recyclage'];

// Les couleurs du logo de La Redonnerie
const VERT = 0x80cc29, JAUNE = 0xf9aa25, TURQUOISE = 0x00939d, ORANGE = 0xf46a26;
const COULEURS_ROUE = [TURQUOISE, JAUNE, VERT, ORANGE, TURQUOISE, JAUNE];

// La disposition du haut de l'écran : deux essais à comparer
//   'A' = logo en haut à gauche + bouton « son » en haut à droite (les deux coins se répondent)
//   'B' = logo collé au titre, au centre (les deux coins restent vides)
const DISPOSITION = 'A';

// Le logo (pour la disposition A)
const TAILLE_LOGO = 150;        // largeur du logo (pixels)
const LOGO_X = 140, LOGO_Y = 86; // position du centre du logo
const TAILLE_BOUTON_SON = 70;   // largeur du bouton « son », en haut à droite (pixels)

// Le bandeau du bas : des phrases qui défilent
const BANDEAU = true;           // true = on affiche le bandeau ; false = on l'enlève
const PHRASES = [
  'Recevoir',
  'Accueillir',
  'Sensibiliser',
  'Orienter',
  'Trier',
  'Identifier',
  'Nettoyer',
  'Réparer',
  'Classer',
  'Réemployer',
  'Recycler',
  'DONNER UNE SECONDE VIE',
  'VALORISER',
];
const VITESSE_BANDEAU = 70;     // vitesse du défilement (pixels par seconde)
const HAUTEUR_BANDEAU = 34;     // hauteur du bandeau (pixels)

// La roue
const RAYON_ROUE = 205;         // taille de la roue (pixels)
const DUREE_TOUR = 60;          // secondes pour un tour complet (plus grand = plus lent)
const CLIGNOTEMENT = 600;       // vitesse du clignotement du mot ENTRÉE (millisecondes)

// Les personnages : 4 vignettes à gauche, 4 à droite
const VALORISTES = ['alex', 'brina', 'clara', 'serge'];
const USAGERS = ['anna', 'michel', 'chantal', 'sebastien'];
const DUREE_POSE = 1400;        // temps entre deux changements de pose (millisecondes)
// Les poses disponibles pour chacun (noms des fichiers : prenom-pose.png)
const POSES = {
  alex: ['face', 'bravo', 'explique', 'repos'],
  brina: ['face', 'bravo', 'profil', 'marche2'],
  clara: ['face', 'bravo', 'explique', 'marche1'],
  serge: ['face', 'salue', 'explique', 'bravo'],
  anna: ['face', 'sourire', 'bras-croises', 'porte'],
  michel: ['face', 'bras-croises', 'marche1', 'marche2'],
  chantal: ['face', 'salue', 'marche1', 'dos'],
  daniel: ['face', 'bravo', 'marche1', 'marche2'],
  sebastien: ['face', 'bravo', 'glisse'],
  tristan: ['face', 'applaudit', 'glisse'],
};

// Le papillon
const TAILLE_PAPILLON = 0.34;   // taille du papillon
const VITESSE_PAPILLON = 110;   // pixels par seconde
const BATTEMENT = 160;          // durée d'un battement d'ailes (millisecondes)
const PAPILLON_DEVANT = true;   // true = il vole devant tout ; false = il passe derrière la roue et les vignettes

class Accueil extends Phaser.Scene {
  constructor() { super('Accueil'); }

  // 1. Chargement
  preload() {
    this.load.image('fond', 'assets/decors/accueil-fond.jpg');
    this.load.image('papillon', 'assets/charte/papillon.png');
    this.load.image('logo', 'assets/charte/logo.png');
    for (const prenom of [...VALORISTES, ...USAGERS]) {
      for (const pose of POSES[prenom]) {
        this.load.image(prenom + '-' + pose, 'assets/personnages/' + prenom + '-' + pose + '.png');
      }
    }
  }

  async create() {
    // 2. Le décor flouté
    this.add.image(LARGEUR / 2, HAUTEUR / 2, 'fond').setDisplaySize(LARGEUR, HAUTEUR);

    // 3. Le papillon du logo, qui se promène dans le décor
    this.creerPapillon();

    // 4. Les titres (on attend que les polices soient prêtes)
    try {
      await document.fonts.load('600 40px Atma');
      await document.fonts.load('30px "Barlow Semi Condensed"');
    } catch (erreur) {
      console.warn('Une police n\'a pas pu être chargée', erreur);   // le jeu continue quand même
    }
    const titre = this.add.text(LARGEUR / 2, 58, TITRE, {
      fontFamily: 'Atma', fontStyle: '600', fontSize: '64px',
      color: '#ffffff', stroke: '#00939d', strokeThickness: 10,
    }).setOrigin(0.5);
    const accroche = this.add.text(LARGEUR / 2, 124, SOUS_TITRE, {
      fontFamily: 'Atma', fontStyle: '600', fontSize: '32px',
      color: '#f46a26', stroke: '#ffffff', strokeThickness: 7,
    }).setOrigin(0.5);

    // 4 bis. Le logo, placé selon la disposition choisie
    if (DISPOSITION === 'A') {
      // A : le logo à gauche, et un bouton « son » de même taille à droite
      this.add.image(LOGO_X, LOGO_Y, 'logo').setDisplaySize(TAILLE_LOGO, TAILLE_LOGO);
      this.creerBoutonSon(LARGEUR - LOGO_X, LOGO_Y, TAILLE_BOUTON_SON / 2);
    } else {
      // B : le logo juste à gauche du titre ; on décale un peu les textes vers la droite
      titre.x += 70;
      accroche.x += 70;
      this.add.image(titre.x - titre.width / 2 - 85, 84, 'logo').setDisplaySize(150, 150);
    }

    // 4 ter. Le bandeau de phrases, tout en bas
    if (BANDEAU) this.creerBandeau();

    // 5. La roue, au centre
    this.creerRoue(LARGEUR / 2, 455);

    // 6. Les vignettes : 2 x 2 de chaque côté
    this.creerVignettes(VALORISTES, 40);
    this.creerVignettes(USAGERS, LARGEUR - 40 - 420);
  }

  // ----- La roue -----
  creerRoue(x, y) {
    // On peint la roue une seule fois sur une « toile », comme un décor peint,
    // puis on fait tourner cette image.
    const taille = RAYON_ROUE * 2 + 12, centre = taille / 2;
    const toile = document.createElement('canvas');
    toile.width = taille; toile.height = taille;
    const pinceau = toile.getContext('2d');
    const angleParPart = (Math.PI * 2) / PARTS_ROUE.length;
    const enCouleurWeb = (c) => '#' + c.toString(16).padStart(6, '0');

    PARTS_ROUE.forEach((mot, i) => {
      const debut = i * angleParPart, fin = debut + angleParPart;
      // Une part de la roue
      pinceau.beginPath();
      pinceau.moveTo(centre, centre);
      pinceau.arc(centre, centre, RAYON_ROUE, debut, fin);
      pinceau.closePath();
      pinceau.fillStyle = enCouleurWeb(COULEURS_ROUE[i]);
      pinceau.fill();
      pinceau.lineWidth = 5;
      pinceau.strokeStyle = '#ffffff';
      pinceau.stroke();
      // Le mot, écrit au milieu de la part et tourné comme elle
      const milieu = debut + angleParPart / 2;
      pinceau.save();
      pinceau.translate(centre + Math.cos(milieu) * RAYON_ROUE * 0.66, centre + Math.sin(milieu) * RAYON_ROUE * 0.66);
      pinceau.rotate(milieu + Math.PI / 2);
      pinceau.font = '600 ' + (mot.length > 10 ? 21 : 27) + 'px Atma';
      pinceau.textAlign = 'center';
      pinceau.textBaseline = 'middle';
      pinceau.fillStyle = '#ffffff';
      pinceau.fillText(mot, 0, 0);
      pinceau.restore();
    });
    // La toile devient une image du jeu, puis on la pose et on la fait tourner
    this.textures.once('addtexture-roue', () => {
      const roue = this.add.image(x, y, 'roue').setDepth(1);
      // La roue tourne lentement, sans jamais s'arrêter
      this.tweens.add({ targets: roue, angle: 360, duration: DUREE_TOUR * 1000, repeat: -1 });
    });
    this.textures.addBase64('roue', toile.toDataURL());

    // Le bouton ENTRÉE : un disque blanc qui ne tourne pas
    const bouton = this.add.circle(x, y, 78, 0xffffff).setStrokeStyle(6, ORANGE).setDepth(2);
    const entree = this.add.text(x, y, 'ENTRÉE', {
      fontFamily: 'Atma', fontStyle: '600', fontSize: '36px', color: '#e53935',
    }).setOrigin(0.5).setDepth(3);
    this.tweens.add({ targets: entree, alpha: 0.15, duration: CLIGNOTEMENT, yoyo: true, repeat: -1 });

    // Le clic sur le bouton : on entre sur le Quai des Dons
    bouton.setInteractive({ useHandCursor: true });
    bouton.on('pointerdown', () => {
      // Dans la page-cadre : la musique démarre et le jeu passe en plein écran
      const cadre = (window.parent !== window && window.parent.musique) ? window.parent : null;
      if (cadre) { cadre.musique.demarrer(); cadre.pleinEcran.entrer(); }
      this.cameras.main.fadeOut(500, 255, 255, 255);
      this.time.delayedCall(550, () => { window.location.href = 'quai-des-dons.html'; });
    });
  }

  // ----- Le bouton « son » : un clic coupe ou remet les sons du jeu -----
  creerBoutonSon(x, y, rayon) {
    const rond = this.add.circle(x, y, rayon, 0xffffff).setStrokeStyle(6, TURQUOISE);
    const dessin = this.add.graphics({ x: x - rayon * 0.08, y: y });
    dessin.setScale(rayon / 75);   // le dessin du haut-parleur grandit avec le bouton
    // Le haut-parleur
    dessin.fillStyle(TURQUOISE, 1);
    dessin.fillRect(-30, -12, 16, 24);
    dessin.fillTriangle(-14, -12, 8, -30, 8, 30);
    dessin.fillTriangle(-14, -12, -14, 12, 8, 30);
    // Les ondes
    dessin.lineStyle(6, ORANGE, 1);
    dessin.beginPath(); dessin.arc(10, 0, 14, -0.9, 0.9); dessin.strokePath();
    dessin.beginPath(); dessin.arc(10, 0, 28, -0.9, 0.9); dessin.strokePath();
    // Le bouton marche : il coupe ou remet les sons du jeu.
    // La musique vit dans la page-cadre (les-coulisses-du-tri.html) ; si la page est ouverte seule, il n'y a pas de musique.
    const barre = this.add.graphics().setDepth(12);
    barre.lineStyle(rayon * 0.16, 0xe53935, 1).lineBetween(x - rayon * 0.62, y + rayon * 0.62, x + rayon * 0.62, y - rayon * 0.62);
    const cadre = (window.parent !== window && window.parent.musique) ? window.parent : null;
    barre.setVisible(!cadre || cadre.musique.coupee);
    rond.setInteractive({ useHandCursor: true });
    rond.on('pointerdown', () => { if (cadre) barre.setVisible(cadre.musique.basculer()); });
  }

  // ----- Le bandeau qui défile, en boucle sans trou -----
  creerBandeau() {
    const y = HAUTEUR - HAUTEUR_BANDEAU / 2;
    // La bande de couleur, un peu transparente
    this.add.rectangle(LARGEUR / 2, y, LARGEUR, HAUTEUR_BANDEAU, TURQUOISE, 0.85).setDepth(20);

    // Le « motif » : tous les mots bout à bout, avec un point de séparation, y compris après le dernier
    const separateur = '     •     ';
    const motif = PHRASES.join(separateur) + separateur;
    const style = {
      fontFamily: 'Barlow Semi Condensed', fontSize: '23px', color: '#ffffff',
      fontStyle: 'bold',
    };

    // On pose plusieurs copies du motif à la queue leu leu : assez pour couvrir l'écran, plus une
    const copies = [];
    const premiere = this.add.text(0, y, motif, style).setOrigin(0, 0.5).setDepth(21);
    copies.push(premiere);
    const largeurMotif = premiere.width;
    const nombre = Math.ceil(LARGEUR / largeurMotif) + 1;
    for (let i = 1; i < nombre; i++) {
      copies.push(this.add.text(i * largeurMotif, y, motif, style).setOrigin(0, 0.5).setDepth(21));
    }

    // Tout le train avance d'une longueur de motif, puis revient d'un coup à sa place.
    // Comme les copies sont identiques, le retour ne se voit pas : c'est la boucle.
    this.tweens.addCounter({
      from: 0, to: largeurMotif, ease: 'Linear', repeat: -1,
      duration: (largeurMotif / VITESSE_BANDEAU) * 1000,
      onUpdate: (tween) => {
        const avance = tween.getValue();
        copies.forEach((copie, i) => { copie.x = i * largeurMotif - avance; });
      },
    });
  }

  // ----- Les vignettes de personnages -----
  creerVignettes(prenoms, xGauche) {
    const largeur = 200, hauteur = 268, ecart = 20, yHaut = 172;
    prenoms.forEach((prenom, i) => {
      const colonne = i % 2, ligne = Math.floor(i / 2);
      const x = xGauche + colonne * (largeur + ecart);
      const y = yHaut + ligne * (hauteur + ecart);

      // Le cadre
      const cadre = this.add.graphics();
      cadre.fillStyle(0xffffff, 0.88);
      cadre.fillRoundedRect(x, y, largeur, hauteur, 18);
      cadre.lineStyle(5, [VERT, JAUNE, ORANGE, TURQUOISE][i], 1);
      cadre.strokeRoundedRect(x, y, largeur, hauteur, 18);

      // Le personnage, posé par les pieds en bas du cadre
      const poses = POSES[prenom];
      const perso = this.add.image(x + largeur / 2, y + hauteur - 12, prenom + '-face').setOrigin(0.5, 1);
      const echelle = (hauteur - 30) / perso.height;
      perso.setScale(echelle);

      // Le changement de pose, décalé d'une vignette à l'autre
      let numero = 0;
      this.time.addEvent({
        delay: DUREE_POSE, loop: true, startAt: i * 350,
        callback: () => {
          numero = (numero + 1) % poses.length;
          perso.setTexture(prenom + '-' + poses[numero]);
          // On garde la même taille, et une pose trop large est un peu réduite
          perso.setScale(Math.min(echelle, (largeur - 14) / perso.width));
        },
      });
    });
  }

  // ----- Le papillon -----
  creerPapillon() {
    const papillon = this.add.image(LARGEUR * 0.3, HAUTEUR * 0.5, 'papillon').setScale(TAILLE_PAPILLON);
    this.papillon = papillon;
    if (PAPILLON_DEVANT) papillon.setDepth(10);
    // Les ailes battent : l'image s'écrase en largeur puis se rouvre
    this.tweens.add({
      targets: papillon, scaleX: TAILLE_PAPILLON * 0.3,
      duration: BATTEMENT, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
    this.volerAilleurs();
  }

  // Le papillon choisit un endroit au hasard, y vole, puis recommence
  volerAilleurs() {
    const papillon = this.papillon;
    const x = Phaser.Math.Between(60, LARGEUR - 60);
    const y = Phaser.Math.Between(60, HAUTEUR - 60);
    const distance = Phaser.Math.Distance.Between(papillon.x, papillon.y, x, y);
    // Il tourne la tête vers sa destination
    const cap = Phaser.Math.Angle.Between(papillon.x, papillon.y, x, y) + Math.PI / 2;
    this.tweens.add({ targets: papillon, rotation: Phaser.Math.Angle.RotateTo(papillon.rotation, cap, 10), duration: 300 });
    this.tweens.add({
      targets: papillon, x: x, y: y, ease: 'Sine.easeInOut',
      duration: (distance / VITESSE_PAPILLON) * 1000,
      onComplete: () => this.volerAilleurs(),
    });
  }
}

// Lancement
window.JEU = new Phaser.Game({
  type: location.search.includes('canvas') ? Phaser.CANVAS : Phaser.AUTO,   // ?canvas = mode de secours sans WebGL
  parent: 'jeu',
  width: LARGEUR,
  height: HAUTEUR,
  backgroundColor: '#000000',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: Accueil,
});
