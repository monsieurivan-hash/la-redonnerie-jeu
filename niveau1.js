// ====== NIVEAU 1 : LES INCONTOURNABLES (version 2, d'après le croquis d'Yvan du 9 octobre) ======
// Les bacs défilent comme un petit train, sur deux rangées qui vont en sens inverse.
// Deux chariots, deux valoristes (Clara et Serge), des usagers qui arrivent de chaque côté.
// Le contenu (objets, bacs, phrases, flash info) est dans niveau1-donnees.js.
// ====== RÉGLAGES (à modifier ici) ======
const LARGEUR = 1376;
const HAUTEUR = 768;
const FOND = 'niveau1-fond';         // le décor flouté (assets/decors, sans .jpg)
const PAGE_RETOUR = 'quai-des-dons.html';
const ID_NIVEAU = 'niveau1';          // pour la partie : un niveau joué ne se rejoue pas
const NOM_NIVEAU = 'Les incontournables';

const NOMBRE_DE_DONS = 10;
const NOMBRE_DE_PIEGES = 3;
const POINTS_DU_PREMIER_COUP = 10;
const POINTS_APRES_ERREUR = 3;

// La pénalité d'attente : un objet qui reste trop longtemps sur le chariot fait perdre des points
const DELAI_AVANT_PENALITE = 8;      // secondes avant la première pénalité
const INTERVALLE_PENALITE = 4;       // puis une pénalité toutes les ... secondes
const POINTS_PENALITE = 1;           // points perdus à chaque fois
const PHRASES_IMPATIENT = ['Euh… je peux repartir ?', 'J\'ai garé ma voiture en double file…', 'Ça prend toujours autant de temps ?'];

// Le petit train de bacs
const SENS_RANGEE_HAUT = 1;          // 1 = vers la droite, -1 = vers la gauche
const SENS_RANGEE_BAS = -1;
const VITESSE_DEPART = 35;           // pixels par seconde au début
const ACCELERATION = 1.07;           // la vitesse est multipliée par ce chiffre à chaque don...
const DEBUT_ACCELERATION = 3;        // ... à partir de ce don
const VITESSE_MAX = 75;
const LARGEUR_BAC = 205;             // largeur d'un grand bac à l'écran
const ECART_BACS = 58;               // espace entre deux bacs
const Y_RANGEE_HAUT = 292;           // ligne du bas des bacs (pixels depuis le haut)
const Y_RANGEE_BAS = 512;

// Le rush : à partir de ce don, deux usagers peuvent arriver en même temps
const DEBUT_RUSH = 3;

// Les personnages
const VALORISTE_GAUCHE = 'clara';
const VALORISTE_DROITE = 'serge';
const USAGERS = ['anna', 'chantal', 'daniel', 'michel', 'sebastien', 'tristan'];
const QUI_GLISSE = ['sebastien', 'tristan'];
const SOL = 724;
const TAILLE_PERSO = 205;
const TAILLE_OBJET = 118;            // taille des objets sur le chariot (pixels)
const NOM_SOUS_OBJET = true;         // true = une étiquette avec le nom de l'objet sur le chariot ; false = pas d'étiquette
const HAUTEUR_CHARIOT = 165;
const VITESSE_MARCHE = 300;
const DUREE_POSE = 220;
// Les places : usager, chariot, valoriste (à gauche ; la droite est le miroir)
const X_USAGER = 68, X_CHARIOT = 182, X_VALORISTE = 300;

// Le bandeau flash info
const VITESSE_FLASH = 95;
const HAUTEUR_FLASH = 40;

const VERT = 0x80cc29, JAUNE = 0xf9aa25, TURQUOISE = 0x00939d, ORANGE = 0xf46a26, ROUGE = 0xe53935;
const POLICE = 'Atma, sans-serif';
// Les bruitages (assets/sons) : leur volume se règle dans cadre.js ; le bouton son ou la touche M les coupe
// Les sons choisis par Yvan (13 octobre) : le nom dans le jeu → le fichier dans assets/sons
const SONS = { reussite: 'bonne-reponse', erreur: 'mauvaise-reponse', bravo: 'niveau-complet' };

class Niveau1 extends Phaser.Scene {
  constructor() { super('Niveau1'); }

  preload() {
    for (const son in SONS) this.load.audio(son, ['assets/sons/' + SONS[son] + '.ogg', 'assets/sons/' + SONS[son] + '.mp3']);
    this.load.image('fond', 'assets/decors/' + FOND + '.jpg');
    this.load.image('chariot', 'assets/chariots/chariot-petit-34.png');
    for (const id in BACS) this.load.image('bac-' + id, 'assets/bacs/' + BACS[id].fichier + '.png');
    for (const don of DONS) this.load.image('obj-' + don.fichier, 'assets/objets/' + don.fichier + '.png');
    for (const v of [VALORISTE_GAUCHE, VALORISTE_DROITE]) for (const p of ['face', 'bravo', 'explique']) {
      this.load.image(v + '-' + p, 'assets/personnages/' + v + '-' + p + '.png');
    }
    for (const u of USAGERS) {
      const poses = QUI_GLISSE.includes(u) ? ['face', 'glisse'] : ['face', 'marche1', 'marche2'];
      for (const p of poses) this.load.image(u + '-' + p, 'assets/personnages/' + u + '-' + p + '.png');
    }
  }

  async create() {
    try { await document.fonts.load('600 24px Atma'); await document.fonts.load('22px "Barlow Semi Condensed"'); } catch (e) { /* police de secours */ }
    this.cameras.main.fadeIn(400, 255, 255, 255);

    this.add.image(LARGEUR / 2, HAUTEUR / 2, 'fond').setDisplaySize(LARGEUR, HAUTEUR);

    // Les deux rangées de bacs, posées sur leur rail
    this.vitesse = VITESSE_DEPART;
    this.rangees = [
      this.creerRangee(1, Y_RANGEE_HAUT, SENS_RANGEE_HAUT, 1),
      this.creerRangee(2, Y_RANGEE_BAS, SENS_RANGEE_BAS, 2),
    ];

    // Les deux postes : gauche et droite
    this.postes = [this.creerPoste(-1), this.creerPoste(1)];

    // Le bouton « Refuser le don », au milieu
    this.boutonRefus = this.creerBouton(LARGEUR / 2, 548, '✋  Refuser le don', ORANGE, () => this.choisir('refus'));
    this.boutonRefus.setVisible(false);

    this.creerBandeau();
    this.creerFlashInfo();
    // L'horloge de l'attente : toutes les secondes, on regarde les objets qui attendent sur les chariots
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.tictac() });
    this.preparerPartie();
    this.ecranIntro();
  }

  // ---------- Le petit train ----------

  creerRangee(rang, y, sens, profondeur) {
    // Le rail
    this.add.rectangle(LARGEUR / 2, y + 6, LARGEUR, 14, 0x4a5560, 0.9).setDepth(profondeur);
    this.add.rectangle(LARGEUR / 2, y + 1, LARGEUR, 3, 0xb8c2cc, 1).setDepth(profondeur);
    const bacs = [];
    let x = 30;
    for (const id in BACS) {
      if (BACS[id].rang !== rang) continue;
      const bac = this.add.image(0, y, 'bac-' + id).setOrigin(0.5, 1).setDepth(profondeur);
      const echelle = LARGEUR_BAC / 627;      // 627 = largeur d'un bac entier
      bac.setScale(echelle);
      bac.echelle = echelle;
      bac.idBac = id;
      bac.x = x + bac.displayWidth / 2;
      x += bac.displayWidth + ECART_BACS;
      bac.setInteractive({ useHandCursor: true });
      bac.on('pointerover', () => { if (this.enJeu()) bac.setScale(echelle * 1.06); });
      bac.on('pointerout', () => bac.setScale(echelle));
      bac.on('pointerdown', () => this.choisir(id));
      bacs.push(bac);
    }
    return { bacs, sens, longueur: x - 30 };
  }

  update(temps, delta) {
    if (!this.rangees || this.pause) return;
    const pas = this.vitesse * delta / 1000;
    for (const r of this.rangees) {
      for (const bac of r.bacs) {
        bac.x += r.sens * pas;
        const demi = bac.displayWidth / 2;
        if (r.sens > 0 && bac.x - demi > LARGEUR) bac.x -= r.longueur;
        if (r.sens < 0 && bac.x + demi < 0) bac.x += r.longueur;
      }
    }
  }

  // ---------- Les deux postes (chariot + valoriste) ----------

  creerPoste(cote) {
    // cote = -1 à gauche, 1 à droite ; la droite est le miroir de la gauche
    const xd = (x) => cote < 0 ? x : LARGEUR - x;
    const chariot = this.add.image(xd(X_CHARIOT), SOL - 4, 'chariot').setOrigin(0.5, 1).setDepth(3).setFlipX(cote > 0);
    chariot.setScale(HAUTEUR_CHARIOT / chariot.height);
    const nom = cote < 0 ? VALORISTE_GAUCHE : VALORISTE_DROITE;
    const valo = this.add.image(xd(X_VALORISTE), SOL, nom + '-face').setOrigin(0.5, 1).setDepth(5);
    valo.nom = nom;
    this.taille(valo);
    const jauge = this.add.graphics().setDepth(7);
    return { cote, xd, chariot, valo, jauge, don: null, objet: null, usager: null, libre: true, attente: 0 };
  }

  taille(perso) { perso.setScale(TAILLE_PERSO / perso.height); }

  poser(perso, pose) {
    let cle = perso.nom + '-' + pose;
    if (!this.textures.exists(cle)) cle = perso.nom + '-face';
    perso.setTexture(cle);
    this.taille(perso);
  }

  // ---------- La partie ----------

  preparerPartie() {
    const pieges = Phaser.Utils.Array.Shuffle(DONS.filter(d => d.piege)).slice(0, NOMBRE_DE_PIEGES);
    const autres = Phaser.Utils.Array.Shuffle(DONS.filter(d => !d.piege)).slice(0, NOMBRE_DE_DONS - pieges.length);
    this.dons = Phaser.Utils.Array.Shuffle(pieges.concat(autres));
    this.prochain = 0;        // le prochain don à faire arriver
    this.termines = 0;        // les dons rangés
    this.score = 0;
    this.erreurs = [];
    this.penalites = 0;
    this.selection = null;    // le poste dont l'objet est sélectionné
    this.majBandeau();
  }

  ecranIntro() {
    this.pause = true;
    const texte =
      'Les usagers arrivent au dépôt avec leurs dons.\n' +
      'Les bacs défilent : clique sur le bon bac au bon moment !\n' +
      'Attention : certains dons doivent être refusés…\n' +
      'et à partir du 3e don, ça s\'accélère !\n\n' +
      'Aujourd\'hui, tu fais équipe avec Clara et Serge.';
    this.panneau('Les incontournables', texte, TURQUOISE, 'C\'est parti !', () => {
      this.pause = false;
      this.remplirLesPostes();
    });
  }

  // Fait arriver des usagers tant qu'il y a de la place
  remplirLesPostes() {
    if (this.fini) return;
    const max = (this.prochain + 1 >= DEBUT_RUSH) ? 2 : 1;
    const occupes = this.postes.filter(p => !p.libre).length;
    if (occupes >= max || this.prochain >= this.dons.length) return;
    const libres = this.postes.filter(p => p.libre);
    const poste = Phaser.Utils.Array.GetRandom(libres);
    this.arriveeUsager(poste, this.dons[this.prochain++]);
    if (occupes + 1 < max) this.time.delayedCall(Phaser.Math.Between(1800, 3500), () => this.remplirLesPostes());
  }

  arriveeUsager(poste, don) {
    poste.libre = false;
    poste.don = don;
    poste.essais = 0;
    const nom = Phaser.Utils.Array.GetRandom(USAGERS);
    const usager = this.add.image(poste.xd(-120), SOL, nom + '-face').setOrigin(0.5, 1).setDepth(5);
    usager.nom = nom;
    usager.glisse = QUI_GLISSE.includes(nom);
    this.taille(usager);
    poste.usager = usager;

    const objet = this.add.image(0, 0, 'obj-' + don.fichier).setDepth(6);
    objet.setScale(TAILLE_OBJET / Math.max(objet.width, objet.height));
    objet.echelleDepart = objet.scale;
    poste.objet = objet;
    const suivre = () => { objet.x = usager.x - poste.cote * TAILLE_PERSO * 0.16; objet.y = SOL - TAILLE_PERSO * 0.45; };
    suivre();

    this.marcher(usager, poste.xd(X_USAGER), suivre, () => {
      // L'objet est posé sur le chariot
      this.tweens.add({
        targets: objet, x: poste.chariot.x, y: this.hautChariot(poste) - objet.displayHeight / 2 + 4, duration: 400, ease: 'Quad.easeOut',
        onComplete: () => {
          if (Math.random() < 0.6) this.bulle(usager, Phaser.Utils.Array.GetRandom(PHRASES_USAGERS), 2200);
          this.time.delayedCall(500, () => this.bulle(poste.valo, BONJOUR_VALORISTE, 2000, 70));
          objet.setInteractive({ useHandCursor: true });
          objet.on('pointerdown', () => this.selectionner(poste));
          this.montrerEtiquette(poste);
          poste.pret = true;
          poste.attente = 0;
          if (!this.selection || !this.selection.pret) this.selectionner(poste);
        },
      });
    });
  }

  // ---------- La pénalité d'attente ----------

  tictac() {
    if (this.pause || this.fini) return;
    for (const poste of this.postes) {
      if (!poste.pret) continue;
      poste.attente++;
      this.dessinerJauge(poste);
      const depasse = poste.attente - DELAI_AVANT_PENALITE;
      if (depasse >= 0 && depasse % INTERVALLE_PENALITE === 0) {
        const perdu = Math.min(POINTS_PENALITE, this.score);   // le score ne descend pas sous zéro
        this.score -= perdu;
        this.penalites += perdu;
        this.majBandeau();
        this.moinsUn(poste);
        if (depasse === 0) this.bulle(poste.usager, Phaser.Utils.Array.GetRandom(PHRASES_IMPATIENT), 2200);
      }
    }
  }

  // Une petite jauge au-dessus du chariot : verte, puis orange, puis rouge
  dessinerJauge(poste) {
    const g = poste.jauge;
    const l = 110, h = 12;
    const x = poste.chariot.x - l / 2, y = this.hautChariot(poste) + 44;
    const part = Math.min(1, poste.attente / DELAI_AVANT_PENALITE);
    const couleur = part < 0.5 ? VERT : (part < 1 ? JAUNE : ROUGE);
    g.clear();
    g.fillStyle(0x000000, 0.35).fillRoundedRect(x - 3, y - 3, l + 6, h + 6, 8);
    g.fillStyle(0xffffff, 0.9).fillRoundedRect(x, y, l, h, 6);
    g.fillStyle(couleur, 1).fillRoundedRect(x, y, Math.max(h, l * part), h, 6);
  }

  moinsUn(poste) {
    const t = this.add.text(poste.chariot.x, this.hautChariot(poste) - 60, '−' + POINTS_PENALITE, { fontFamily: POLICE, fontSize: '34px', color: '#e53935', fontStyle: 'bold', stroke: '#ffffff', strokeThickness: 6 }).setOrigin(0.5).setDepth(19);
    this.tweens.add({ targets: t, y: t.y - 50, alpha: 0, duration: 1100, ease: 'Quad.easeOut', onComplete: () => t.destroy() });
  }

  // L'étiquette avec le nom de l'objet, posée sur le chariot
  montrerEtiquette(poste) {
    this.cacherEtiquette(poste);
    if (!NOM_SOUS_OBJET) return;
    poste.etiquette = this.add.text(poste.chariot.x, this.hautChariot(poste) + 16, poste.don.nom, {
      fontFamily: POLICE, fontSize: '19px', color: '#1f2d3d', fontStyle: 'bold', align: 'center',
      backgroundColor: '#ffffff', padding: { x: 8, y: 3 }, wordWrap: { width: 190 },
    }).setOrigin(0.5).setDepth(7);
  }

  cacherEtiquette(poste) {
    if (poste.etiquette) { poste.etiquette.destroy(); poste.etiquette = null; }
  }

  hautChariot(poste) { return poste.chariot.y - poste.chariot.displayHeight * 0.72; }

  // Le joueur choisit l'objet sur lequel il travaille (utile quand il y en a deux)
  selectionner(poste) {
    if (!poste.pret || this.pause) return;
    this.selection = poste;
    if (this.halo) this.halo.destroy();
    this.halo = this.add.ellipse(poste.objet.x, poste.objet.y + 4, poste.objet.displayWidth + 40, poste.objet.displayHeight + 30, JAUNE, 0.55).setDepth(5.5);
    this.tweens.add({ targets: this.halo, alpha: 0.15, duration: 500, yoyo: true, repeat: -1 });
    this.boutonRefus.setVisible(true);
    this.texteConsigne.setText('« ' + poste.don.nom + ' » : dans quel bac ?');
  }

  enJeu() { return !this.pause && this.selection && this.selection.pret; }

  // Le joueur a cliqué sur un bac (ou sur « Refuser »)
  choisir(choix) {
    if (!this.enJeu()) return;
    const poste = this.selection;
    poste.pret = false;
    poste.jauge.clear();
    this.cacherEtiquette(poste);
    poste.essais++;
    this.selection = null;
    if (this.halo) { this.halo.destroy(); this.halo = null; }
    this.boutonRefus.setVisible(false);
    if (this.clignote) { this.clignote.stop(); this.clignote = null; this.boutonRefus.setScale(1); }
    const bon = (choix === poste.don.bac);

    if (choix === 'refus') {
      this.poser(poste.valo, 'explique');
      if (bon) {
        this.bulle(poste.valo, PHRASE_REFUS, 2600, 70);
        this.tweens.add({ targets: poste.objet, x: poste.usager.x - poste.cote * TAILLE_PERSO * 0.16, y: SOL - TAILLE_PERSO * 0.45, duration: 400 });
        this.reussite(poste);
      } else {
        this.erreur(poste, 'refus');
      }
      return;
    }

    // Le valoriste lance l'objet vers le bac choisi, qui continue d'avancer
    const bac = this.rangees.flatMap(r => r.bacs).find(b => b.idBac === choix);
    const objet = poste.objet;
    const x0 = objet.x, y0 = objet.y;
    this.poser(poste.valo, 'explique');
    this.tweens.addCounter({
      from: 0, to: 1, duration: 520, ease: 'Linear',
      onUpdate: (tw) => {
        const t = tw.getValue();
        const cible = { x: bac.x, y: bac.y - bac.displayHeight * 0.85 };
        objet.x = x0 + (cible.x - x0) * t;
        objet.y = y0 + (cible.y - y0) * t - Math.sin(t * Math.PI) * 120;
        objet.angle = t * 300;
      },
      onComplete: () => {
        objet.angle = 0;
        if (bon) {
          this.tweens.add({
            targets: objet, y: bac.y - bac.displayHeight * 0.4, scale: objet.scale * 0.4, alpha: 0, duration: 260,
            onUpdate: () => { objet.x = bac.x; },
            onComplete: () => { objet.destroy(); this.secouer(bac); this.reussite(poste); },
          });
        } else {
          // ça rebondit et ça revient sur le chariot
          this.tweens.add({
            targets: objet, x: poste.chariot.x, y: this.hautChariot(poste) - objet.displayHeight / 2 + 4, duration: 500, ease: 'Quad.easeOut',
            onComplete: () => this.erreur(poste, choix),
          });
        }
      },
    });
  }

  reussite(poste) {
    this.jouer('reussite');
    const don = poste.don;
    const points = poste.essais === 1 ? POINTS_DU_PREMIER_COUP : POINTS_APRES_ERREUR;
    this.score += points;
    this.termines++;
    this.poser(poste.valo, 'bravo');
    this.etoiles(poste.valo.x, SOL - TAILLE_PERSO - 10);
    this.carteInfo(Phaser.Utils.Array.GetRandom(BRAVOS) + '  +' + points, don.pourquoi, VERT);
    this.time.delayedCall(1200, () => this.poser(poste.valo, 'face'));
    if (this.termines >= DEBUT_ACCELERATION - 1) this.vitesse = Math.min(VITESSE_MAX, this.vitesse * ACCELERATION);
    this.majBandeau();
    this.depart(poste);
  }

  erreur(poste, choix) {
    this.jouer('erreur');
    const don = poste.don;
    if (poste.essais === 1) this.erreurs.push(don);
    const ou = (don.bac === 'refus') ? 'Ce don doit être refusé.' : 'Le bon bac : ' + BACS[don.bac].nom + '.';
    const pasRefus = (choix === 'refus') ? 'On ne refuse pas ce don ! ' : '';
    this.pause = true;
    this.tweens.pauseAll();
    this.time.paused = true;
    this.panneau(Phaser.Utils.Array.GetRandom(OUPS), pasRefus + ou + '\n' + don.pourquoi, ORANGE, 'J\'ai compris, je réessaie', () => {
      this.tweens.resumeAll();
      this.time.paused = false;
      this.pause = false;
      this.poser(poste.valo, 'face');
      poste.pret = true;
      poste.attente = 0;
      this.montrerEtiquette(poste);
      this.selectionner(poste);
      // Le bon choix clignote pour aider
      if (don.bac === 'refus') {
        this.clignote = this.tweens.add({ targets: this.boutonRefus, scale: 1.12, duration: 380, yoyo: true, repeat: -1 });
      } else {
        const bac = this.rangees.flatMap(r => r.bacs).find(b => b.idBac === don.bac);
        this.clignoterBac(bac);
      }
    });
  }

  clignoterBac(bac) {
    let n = 0;
    this.time.addEvent({ delay: 250, repeat: 11, callback: () => { bac.setTint((n++ % 2) ? 0xffffff : 0xfff3a0); if (n >= 12) bac.clearTint(); } });
  }

  // L'usager remercie et repart ; le poste se libère pour le suivant
  depart(poste) {
    const usager = poste.usager;
    const refuse = poste.don.bac === 'refus';
    const objet = refuse ? poste.objet : null;
    this.bulle(usager, Phaser.Utils.Array.GetRandom(MERCI_USAGER), 1400);
    this.time.delayedCall(600, () => {
      const suivre = objet ? () => { objet.x = usager.x + poste.cote * TAILLE_PERSO * 0.16; objet.y = SOL - TAILLE_PERSO * 0.45; } : null;
      this.marcher(usager, poste.xd(-150), suivre, () => { usager.destroy(); if (objet) objet.destroy(); });
      this.time.delayedCall(700, () => {
        poste.libre = true;
        poste.don = null;
        if (this.termines >= this.dons.length) { this.time.delayedCall(800, () => this.bilan()); return; }
        // Si un autre objet attend, il devient l'objet sélectionné
        const autre = this.postes.find(p => p.pret);
        if (autre) this.selectionner(autre);
        else this.texteConsigne.setText('Un usager arrive…');
        this.time.delayedCall(Phaser.Math.Between(600, 1400), () => this.remplirLesPostes());
      });
    });
  }

  // ---------- Le bilan ----------

  bilan() {
    this.jouer('bravo');
    this.fini = true;
    this.pause = true;
    this.texteConsigne.setText('Fin de la journée au dépôt !');
    const reussis = this.dons.length - this.erreurs.length;
    let titre = 'Tu as l\'œil d\'un valoriste !';
    if (reussis < 8) titre = 'Pas mal du tout !';
    if (reussis < 5) titre = 'Le dépôt, ça s\'apprend !';
    let texte = 'Score : ' + this.score + ' points' + (this.penalites ? '  (dont −' + this.penalites + ' pour l\'attente)' : '') + '\n' + reussis + ' dons sur ' + this.dons.length + ' bien rangés du premier coup.\n';
    if (this.erreurs.length > 0) {
      texte += '\nÀ revoir :\n';
      for (const d of this.erreurs) {
        const ou = d.bac === 'refus' ? 'refusé' : BACS[d.bac].nom;
        texte += '•  ' + d.nom.charAt(0).toUpperCase() + d.nom.slice(1) + '  →  ' + ou + '\n';
      }
    } else {
      texte += '\nAucune erreur : chapeau bas !';
    }
    this.postes.forEach(p => this.poser(p.valo, 'bravo'));
    // Dans le jeu complet (page-cadre) : on garde le score de la partie, et on retourne au Quai des Dons.
    // Ouvert seul (pour tester), le niveau garde ses deux boutons.
    const cadre = (window.parent !== window && window.parent.partie) ? window.parent : null;
    if (cadre) {
      cadre.partie.enregistrer(ID_NIVEAU, NOM_NIVEAU, this.score, this.dons.length * POINTS_DU_PREMIER_COUP);
      texte += '\nTotal de ta partie : ' + cadre.partie.total() + ' points';
      this.panneau(titre, texte, TURQUOISE, 'Retour au Quai des Dons', () => this.allerA(PAGE_RETOUR));
    } else {
      this.panneau(titre, texte, TURQUOISE, 'Rejouer', () => this.scene.restart(),
        'Choisir un autre niveau', () => this.allerA(PAGE_RETOUR));
    }
  }

  // ---------- L'affichage ----------

  creerBandeau() {
    const g = this.add.graphics().setDepth(15);
    g.fillStyle(0xffffff, 0.92).fillRoundedRect(14, 12, LARGEUR - 28, 56, 16);
    g.fillStyle(TURQUOISE, 1).fillRoundedRect(14, 12, 470, 56, 16);
    this.add.text(249, 40, 'NIVEAU 1 · LES INCONTOURNABLES', { fontFamily: POLICE, fontSize: '25px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5).setDepth(16);
    this.texteConsigne = this.add.text(506, 40, '', { fontFamily: POLICE, fontSize: '23px', color: '#333333' }).setOrigin(0, 0.5).setDepth(16);
    this.texteScore = this.add.text(LARGEUR - 36, 40, '', { fontFamily: POLICE, fontSize: '24px', color: '#333333', fontStyle: 'bold' }).setOrigin(1, 0.5).setDepth(16);
  }

  majBandeau() {
    this.texteScore.setText('Don ' + Math.min(this.termines + 1, this.dons.length) + ' / ' + this.dons.length + '   ·   Score : ' + this.score);
  }

  creerFlashInfo() {
    const y = HAUTEUR - HAUTEUR_FLASH / 2;
    this.add.rectangle(LARGEUR / 2, y, LARGEUR, HAUTEUR_FLASH, 0x1f2d3d, 0.95).setDepth(20);
    const style = { fontFamily: 'Barlow Semi Condensed', fontSize: '23px', color: '#ffffff', fontStyle: 'bold' };
    const motif = FLASH_NIVEAU1.join('     ▪     ') + '     ▪     ';
    const copies = [this.add.text(0, y, motif, style).setOrigin(0, 0.5).setDepth(21)];
    const lm = copies[0].width;
    for (let i = 1; i < Math.ceil(LARGEUR / lm) + 1; i++) copies.push(this.add.text(i * lm, y, motif, style).setOrigin(0, 0.5).setDepth(21));
    this.tweens.addCounter({
      from: 0, to: lm, ease: 'Linear', repeat: -1, duration: lm / VITESSE_FLASH * 1000,
      onUpdate: (tw) => { const a = tw.getValue(); copies.forEach((c, i) => { c.x = i * lm - a + 190; }); },
    });
    this.add.rectangle(95, y, 190, HAUTEUR_FLASH, ROUGE).setDepth(22);
    this.add.text(95, y, 'FLASH INFO', { fontFamily: POLICE, fontSize: '25px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5).setDepth(23);
  }

  // Une petite carte d'explication au milieu, en bas, qui s'efface toute seule (le jeu continue)
  carteInfo(titre, texte, couleur) {
    if (this.laCarte) this.laCarte.destroy();
    const L = 600;
    const tT = this.add.text(0, 12, titre, { fontFamily: POLICE, fontSize: '27px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5, 0);
    const tX = this.add.text(0, 62, texte, { fontFamily: POLICE, fontSize: '20px', color: '#222222', align: 'center', wordWrap: { width: L - 40 } }).setOrigin(0.5, 0);
    const H = 62 + tX.height + 16;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.2).fillRoundedRect(-L / 2 + 4, 5, L, H, 18);
    g.fillStyle(0xffffff, 0.97).fillRoundedRect(-L / 2, 0, L, H, 18);
    g.fillStyle(couleur, 1).fillRoundedRect(-L / 2, 0, L, 52, { tl: 18, tr: 18, bl: 0, br: 0 });
    const c = this.add.container(LARGEUR / 2, SOL - H - 4, [g, tT, tX]).setDepth(25).setAlpha(0);
    this.laCarte = c;
    this.tweens.add({ targets: c, alpha: 1, duration: 200 });
    this.time.delayedCall(4200, () => { if (c.active) this.tweens.add({ targets: c, alpha: 0, duration: 300, onComplete: () => c.destroy() }); });
  }

  creerBouton(x, y, texte, couleur, action) {
    const t = this.add.text(0, 0, texte, { fontFamily: POLICE, fontSize: '24px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
    const fond = this.add.graphics();
    const l = t.width + 44, h = t.height + 18;
    fond.fillStyle(0x000000, 0.25).fillRoundedRect(-l / 2 + 3, -h / 2 + 4, l, h, 14);
    fond.fillStyle(couleur, 1).fillRoundedRect(-l / 2, -h / 2, l, h, 14);
    const bouton = this.add.container(x, y, [fond, t]).setDepth(24);
    bouton.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-l / 2, -h / 2, l, h), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    bouton.on('pointerover', () => { if (!this.clignote) bouton.setScale(1.06); });
    bouton.on('pointerout', () => { if (!this.clignote) bouton.setScale(1); });
    bouton.on('pointerdown', action);
    return bouton;
  }

  // Le grand panneau (début, erreur, bilan) : le jeu est en pause pendant qu'il est ouvert
  panneau(titre, texte, couleur, libelle, action, libelle2, action2) {
    if (this.laCarte) { this.laCarte.destroy(); this.laCarte = null; }
    const L = 760;
    const tTitre = this.add.text(0, 10, titre, { fontFamily: POLICE, fontSize: '36px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5, 0);
    const tTexte = this.add.text(0, 84, texte, { fontFamily: POLICE, fontSize: '24px', color: '#222222', align: 'center', wordWrap: { width: L - 70 }, lineSpacing: 4 }).setOrigin(0.5, 0);
    const H = 70 + tTexte.height + 110;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.25).fillRoundedRect(-L / 2 + 5, 6, L, H, 22);
    g.fillStyle(0xffffff, 1).fillRoundedRect(-L / 2, 0, L, H, 22);
    g.fillStyle(couleur, 1).fillRoundedRect(-L / 2, 0, L, 64, { tl: 22, tr: 22, bl: 0, br: 0 });
    const y = Math.max(80, (HAUTEUR - H) / 2 - 30);
    const boite = this.add.container(LARGEUR / 2, y, [g, tTitre, tTexte]).setDepth(30);
    let bouton2 = null;
    const xb = libelle2 ? LARGEUR / 2 - 170 : LARGEUR / 2;
    const bouton = this.creerBouton(xb, y + H - 44, libelle, couleur, () => {
      boite.destroy(); bouton.destroy(); if (bouton2) bouton2.destroy(); action();
    }).setDepth(31);
    if (libelle2) bouton2 = this.creerBouton(LARGEUR / 2 + 170, y + H - 44, libelle2, 0x555555, action2).setDepth(31);
  }

  bulle(perso, texte, duree, monter = 0) {
    if (!perso.active) return;
    if (perso.laBulle) perso.laBulle.destroy();
    const t = this.add.text(0, 0, texte, { fontFamily: POLICE, fontSize: '19px', color: '#222222', align: 'center', wordWrap: { width: 240 } }).setOrigin(0.5);
    const l = t.width + 26, h = t.height + 18;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.97).lineStyle(3, 0x333333, 1);
    g.fillRoundedRect(-l / 2, -h / 2, l, h, 14).strokeRoundedRect(-l / 2, -h / 2, l, h, 14);
    g.fillTriangle(-12, h / 2 - 2, 12, h / 2 - 2, 0, h / 2 + 14).lineBetween(-12, h / 2, 0, h / 2 + 14).lineBetween(12, h / 2, 0, h / 2 + 14);
    const x = Phaser.Math.Clamp(perso.x, l / 2 + 10, LARGEUR - l / 2 - 10);
    const b = this.add.container(x, SOL - TAILLE_PERSO - h / 2 - 18 - monter, [g, t]).setDepth(18);
    perso.laBulle = b;
    b.setScale(0.6); this.tweens.add({ targets: b, scale: 1, duration: 160, ease: 'Back.easeOut' });
    this.time.delayedCall(duree, () => { if (b.active) this.tweens.add({ targets: b, alpha: 0, duration: 250, onComplete: () => b.destroy() }); });
  }

  // Fait marcher (ou glisser) un personnage jusqu'à x ; « suivre » déplace ce qu'il porte
  marcher(perso, x, suivre, ensuite) {
    perso.setFlipX(x < perso.x);
    let horloge = null;
    if (perso.glisse) this.poser(perso, 'glisse');
    else {
      let pose = 1;
      this.poser(perso, 'marche1');
      horloge = this.time.addEvent({ delay: DUREE_POSE, loop: true, callback: () => { pose = 3 - pose; this.poser(perso, 'marche' + pose); } });
    }
    this.tweens.add({
      targets: perso, x, duration: Math.abs(x - perso.x) / VITESSE_MARCHE * 1000, ease: 'Linear',
      onUpdate: () => { if (suivre) suivre(); },
      onComplete: () => {
        if (horloge) horloge.remove();
        perso.setFlipX(false);
        this.poser(perso, 'face');
        if (ensuite) ensuite();
      },
    });
  }

  etoiles(x, y) {
    for (let i = 0; i < 7; i++) {
      const e = this.add.text(x, y, '★', { fontFamily: 'sans-serif', fontSize: '32px', color: ['#f9aa25', '#80cc29', '#00939d', '#f46a26'][i % 4] }).setOrigin(0.5).setDepth(19);
      const a = Phaser.Math.DegToRad(-90 + (i - 3) * 28);
      this.tweens.add({ targets: e, x: x + Math.cos(a) * 100, y: y + Math.sin(a) * 80, alpha: 0, angle: 180, duration: 800, ease: 'Quad.easeOut', onComplete: () => e.destroy() });
    }
  }

  secouer(bac) {
    this.tweens.add({ targets: bac, scaleY: bac.echelle * 0.92, scaleX: bac.echelle * 1.05, duration: 90, yoyo: true });
  }

  // Joue un bruitage, sauf si le son est coupé (bouton son ou touche M)
  jouer(nom) {
    const sons = (window.parent !== window && window.parent.sons) ? window.parent.sons : null;
    if (sons && sons.coupes()) return;
    if (this.cache.audio.exists(nom)) this.sound.play(nom, { volume: sons ? sons.volume * (sons.parSon[nom] ?? 1) : 0.7 });   // général × réglage du son
  }

  allerA(page) {
    this.cameras.main.fadeOut(400, 255, 255, 255);
    this.time.delayedCall(450, () => { window.location.href = page; });
  }
}

window.JEU = new Phaser.Game({
  type: location.search.includes('canvas') ? Phaser.CANVAS : Phaser.AUTO,   // ?canvas = mode de secours sans WebGL
  parent: 'jeu',
  width: LARGEUR,
  height: HAUTEUR,
  backgroundColor: '#ffffff',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: Niveau1,
});
