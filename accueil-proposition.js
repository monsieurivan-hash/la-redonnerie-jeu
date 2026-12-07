// ====== PROPOSITION DE NOUVELLE PAGE D'ACCUEIL (12 octobre, d'après les notes d'Yvan) ======
// La même page que accueil-test.js (croquis d'Yvan du 7 octobre : le titre, la roue, ENTRÉE, le bandeau, le papillon),
// mais plus vivante, comme les autres écrans du jeu :
//   - un décor dessiné (les bacs multicolores), légèrement flouté pour que les personnages ressortent ;
//   - le titre dans un cartouche blanc bordé d'orange, comme au Quai des Dons ;
//   - les personnages debout devant les bacs, sans cadres : ils saluent, sautillent et parlent ;
//     ceux de derrière sont montés sur une petite caisse grise (idée d'Yvan, 12 octobre) ;
//   - une guirlande d'ampoules autour de la roue, et le bouton ENTRÉE qui « bat » comme un cœur.
// Adoptée par Yvan le 12 octobre : c'est maintenant la première page du jeu.
// L'ancienne page (accueil-test.html) est gardée telle quelle, au cas où.
// ====== RÉGLAGES (à modifier ici) ======
const LARGEUR = 1376;
const HAUTEUR = 768;

// Les textes
const TITRE = 'Les coulisses du tri';                       // le grand titre
const SOUS_TITRE = 'Deviens valoriste le temps d\'une partie';   // l'accroche
const FOND = 'bacs-multicolors2-flou';  // le décor (assets/decors, sans .jpg), légèrement flouté
const VOILE = 0.12;                     // un voile blanc sur le décor, pour que tout reste lisible (0 = aucun)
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

// La troupe : les valoristes à gauche, les bénévoles à droite, debout devant les bacs.
// [prénom, x, caisse] : caisse = la petite caisse grise sous ses pieds (assets/caisses/marchepied), '' = par terre
const TROUPE = [
  ['clara', 190, 'montres'], ['serge', 395, 'mercerie'], ['alex', 95, ''], ['brina', 290, ''],
  ['marthe', LARGEUR - 395, 'photo'], ['remi', LARGEUR - 190, 'scolaire'], ['sylvain', LARGEUR - 290, ''], ['goudroune', LARGEUR - 95, ''],
];
const SOL = 746;                        // où sont les pieds (le sol)
const TAILLE_PERSO = 290;               // la hauteur des personnages (pixels)
const LARGEUR_CAISSE = 135;             // la largeur des petites caisses (pixels)
const DUREE_POSE = 1300;                // temps entre deux gestes (millisecondes)
// Les gestes de chacun (noms des fichiers : prenom-geste.png) ; « saut » = bras en l'air et petit bond
const POSES = {
  alex: ['face', 'bravo', 'face', 'explique', 'repos'],
  brina: ['face', 'saut', 'face', 'profil'],
  clara: ['face', 'explique', 'face', 'bravo'],
  serge: ['face', 'salue', 'face', 'explique'],
  goudroune: ['face', 'saut', 'face', 'montre'],
  marthe: ['face', 'bravo', 'face', 'propose'],
  remi: ['face', 'montre', 'face', 'saut'],
  sylvain: ['face', 'genou', 'face', 'saut'],
};
// Ce qu'ils disent de temps en temps (des phrases de jeu, à changer librement)
const PHRASES_TROUPE = ['Bienvenue au dépôt !', 'Prêt à trier ?', 'On t\'attend !', 'Clique sur ENTRÉE !', 'Ça va être chouette !'];
const DELAI_PAROLE = 4200;              // millisecondes entre deux bulles

// La guirlande autour de la roue
const AMPOULES = 28;                    // nombre d'ampoules
const VITESSE_GUIRLANDE = 140;          // millisecondes entre deux pas de la vague de lumière

// Le papillon
const TAILLE_PAPILLON = 0.34;   // taille du papillon
const VITESSE_PAPILLON = 110;   // pixels par seconde
const BATTEMENT = 160;          // durée d'un battement d'ailes (millisecondes)
const PAPILLON_DEVANT = true;   // true = il vole devant tout ; false = il passe derrière la roue et les vignettes

class Accueil extends Phaser.Scene {
  constructor() { super('Accueil'); }

  // 1. Chargement
  preload() {
    this.load.image('fond', 'assets/decors/' + FOND + '.jpg');
    this.load.image('papillon', 'assets/charte/papillon.png');
    this.load.image('logo', 'assets/charte/logo.png');
    for (const [, , caisse] of TROUPE) if (caisse) this.load.image('caisse-' + caisse, 'assets/caisses/marchepied/caisse-' + caisse + '.png');
    for (const [prenom] of TROUPE) {
      for (const pose of new Set([...POSES[prenom], 'marche1', 'bravo'])) {
        if (pose !== 'saut') this.load.image(prenom + '-' + pose, 'assets/personnages/' + prenom + '-' + pose + '.png');
      }
    }
  }

  async create() {
    // 2. Le décor flouté
    this.add.image(LARGEUR / 2, HAUTEUR / 2, 'fond').setDisplaySize(LARGEUR, HAUTEUR);
    if (VOILE) this.add.rectangle(LARGEUR / 2, HAUTEUR / 2, LARGEUR, HAUTEUR, 0xffffff, VOILE);

    // 3. Le papillon du logo, qui se promène dans le décor
    this.creerPapillon();

    // 4. Les titres (on attend que les polices soient prêtes)
    try {
      await document.fonts.load('600 40px Atma');
      await document.fonts.load('30px "Barlow Semi Condensed"');
    } catch (erreur) {
      console.warn('Une police n\'a pas pu être chargée', erreur);   // le jeu continue quand même
    }
    // Le titre dans son cartouche blanc bordé d'orange (comme au Quai des Dons), l'accroche sur un ruban turquoise
    const titre = this.add.text(LARGEUR / 2, 62, TITRE, {
      fontFamily: 'Atma', fontStyle: '600', fontSize: '64px', color: '#00939d', resolution: 2,
    }).setOrigin(0.5).setDepth(5);
    const cartouche = this.add.graphics().setDepth(4);
    const lt = titre.width + 90, ht = 98;
    cartouche.fillStyle(0x000000, 0.2).fillRoundedRect(LARGEUR / 2 - lt / 2 + 4, 62 - ht / 2 + 6, lt, ht, 49);
    cartouche.fillStyle(0xffffff, 0.97).fillRoundedRect(LARGEUR / 2 - lt / 2, 62 - ht / 2, lt, ht, 49);
    cartouche.lineStyle(6, ORANGE, 1).strokeRoundedRect(LARGEUR / 2 - lt / 2, 62 - ht / 2, lt, ht, 49);
    const accroche = this.add.text(LARGEUR / 2, 136, SOUS_TITRE, {
      fontFamily: 'Atma', fontStyle: '600', fontSize: '28px', color: '#ffffff',
      backgroundColor: '#00939d', padding: { x: 22, y: 4 }, resolution: 2,
    }).setOrigin(0.5).setDepth(5);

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

    // 6. La troupe, debout devant les bacs
    this.creerTroupe();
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

    // La guirlande : un anneau blanc et ses ampoules, qui ne tournent pas
    const anneau = this.add.graphics().setDepth(0.5);
    anneau.fillStyle(0x000000, 0.18).fillCircle(x + 4, y + 7, RAYON_ROUE + 24);
    anneau.fillStyle(0xffffff, 1).fillCircle(x, y, RAYON_ROUE + 24);
    const couleursAmpoules = [TURQUOISE, JAUNE, VERT, ORANGE];
    const ampoules = [];
    for (let i = 0; i < AMPOULES; i++) {
      const a = i / AMPOULES * Math.PI * 2;
      ampoules.push(this.add.circle(x + Math.cos(a) * (RAYON_ROUE + 13), y + Math.sin(a) * (RAYON_ROUE + 13), 7, couleursAmpoules[i % 4]).setDepth(2));
    }
    let vague = 0;
    this.time.addEvent({ delay: VITESSE_GUIRLANDE, loop: true, callback: () => {
      vague++;
      ampoules.forEach((b, i) => { const allumee = (i + vague) % 7 < 3; b.setAlpha(allumee ? 1 : 0.3).setScale(allumee ? 1.2 : 0.9); });
    } });

    // Le bouton ENTRÉE : un disque blanc qui ne tourne pas
    const bouton = this.add.circle(x, y, 78, 0xffffff).setStrokeStyle(6, ORANGE).setDepth(2);
    const entree = this.add.text(x, y, 'ENTRÉE', {
      fontFamily: 'Atma', fontStyle: '600', fontSize: '36px', color: '#e53935',
    }).setOrigin(0.5).setDepth(3);
    // ENTRÉE « bat » comme un cœur : le disque et le mot grossissent un peu, puis reviennent
    this.tweens.add({ targets: [bouton, entree], scale: 1.08, duration: CLIGNOTEMENT, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    bouton.on('pointerover', () => bouton.setFillStyle(0xfff4e8));
    bouton.on('pointerout', () => bouton.setFillStyle(0xffffff));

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

  // ----- La troupe : chacun fait ses gestes, à son rythme -----
  creerTroupe() {
    this.troupe = TROUPE.map(([prenom, x, caisse], i) => {
      // Ceux qui sont derrière montent sur une petite caisse grise
      let y = SOL;
      if (caisse) {
        const c = this.add.image(x, SOL, 'caisse-' + caisse).setOrigin(0.5, 1).setDepth(4);
        c.setScale(LARGEUR_CAISSE / c.width);
        y = SOL - c.displayHeight * 0.9;    // les pieds un peu enfoncés dans le bord de la caisse
      }
      const p = this.add.image(x, Math.round(y), prenom + '-face').setOrigin(0.5, 1).setDepth(caisse ? 4.5 : 6);
      p.prenom = prenom; p.taille = TAILLE_PERSO; p.y0 = p.y;
      p.versLeCentre = x > LARGEUR / 2;   // ceux de droite regardent vers la roue
      this.geste(p, 'face');
      let n = 0;
      this.time.addEvent({ delay: DUREE_POSE, startAt: (i * 377) % DUREE_POSE, loop: true, callback: () => {
        n = (n + 1) % POSES[prenom].length;
        this.geste(p, POSES[prenom][n]);
      } });
      return p;
    });
    // De temps en temps, quelqu'un parle
    this.time.addEvent({ delay: DELAI_PAROLE, startAt: DELAI_PAROLE - 1200, loop: true, callback: () => {
      this.bulle(Phaser.Utils.Array.GetRandom(this.troupe), Phaser.Utils.Array.GetRandom(PHRASES_TROUPE));
    } });
  }

  // Un geste : de face, ou de profil (à l'échelle de la marche, comme dans les niveaux), ou un saut
  geste(p, pose) {
    let cle = p.prenom + '-' + (pose === 'saut' ? 'bravo' : pose);
    if (!this.textures.exists(cle)) cle = p.prenom + '-face';
    p.setTexture(cle);
    const ref = cle.endsWith('-face') || !this.textures.exists(p.prenom + '-marche1') ? p.height : this.textures.get(p.prenom + '-marche1').getSourceImage().height;
    p.setScale(p.taille / Math.max(ref, p.height * 0.9));
    p.setFlipX(p.versLeCentre && !cle.endsWith('-face'));
    if (pose === 'saut') this.tweens.add({ targets: p, y: p.y0 - 24, duration: 220, yoyo: true, ease: 'Quad.easeOut' });
  }

  bulle(p, texte) {
    if (this.laBulle) this.laBulle.destroy();
    const t = this.add.text(0, 0, texte, { fontFamily: 'Atma', fontStyle: '600', fontSize: '22px', color: '#222222', align: 'center', resolution: 2 }).setOrigin(0.5);
    const l = t.width + 30, h = t.height + 18;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.97).lineStyle(3, 0x333333, 1);
    g.fillRoundedRect(-l / 2, -h / 2, l, h, 14).strokeRoundedRect(-l / 2, -h / 2, l, h, 14);
    g.fillTriangle(-10, h / 2 - 2, 10, h / 2 - 2, 0, h / 2 + 13).lineBetween(-10, h / 2, 0, h / 2 + 13).lineBetween(10, h / 2, 0, h / 2 + 13);
    const x = Phaser.Math.Clamp(p.x, l / 2 + 8, LARGEUR - l / 2 - 8);
    const b = this.add.container(x, p.y0 - p.taille - h / 2 - 14, [g, t]).setDepth(15);
    this.laBulle = b;
    b.setScale(0.6); this.tweens.add({ targets: b, scale: 1, duration: 160, ease: 'Back.easeOut' });
    this.time.delayedCall(2400, () => { if (b.active) this.tweens.add({ targets: b, alpha: 0, duration: 250, onComplete: () => b.destroy() }); });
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
