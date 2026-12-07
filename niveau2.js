// ====== NIVEAU 2 : LES ODI · LES ODP (d'après le croquis d'Yvan du 10 octobre) ======
// Devant La Redonnerie, une grande roue de fête foraine : ses nacelles sont les caisses grises.
// Les objets arrivent sur deux écrans, à gauche et à droite. Brina est au milieu de la roue.
// Le joueur clique sur l'objet (l'écran), puis sur la bonne caisse pendant qu'elle tourne.
// Le contenu (caisses, objets, phrases, flash info) est dans niveau2-donnees.js.
// ====== RÉGLAGES (à modifier ici) ======
const LARGEUR = 1376;
const HAUTEUR = 768;
const FOND = 'niveau2-fond';         // le décor (assets/decors, sans .jpg)
const PAGE_RETOUR = 'quai-des-dons.html';
const ID_NIVEAU = 'niveau2';          // pour la partie : un niveau joué ne se rejoue pas
const NOM_NIVEAU = 'Les ODI · Les ODP';

const NOMBRE_DE_DONS = 10;
const NOMBRE_DE_PIEGES = 3;
const POINTS_DU_PREMIER_COUP = 10;
const POINTS_APRES_ERREUR = 3;

// La pénalité d'attente (comme au niveau 1)
const DELAI_AVANT_PENALITE = 8;      // secondes avant la première pénalité
const INTERVALLE_PENALITE = 4;       // puis une pénalité toutes les ... secondes
const POINTS_PENALITE = 1;

// La grande roue
const CENTRE_ROUE_X = 688;
const CENTRE_ROUE_Y = 350;
const RAYON_ROUE = 262;
const VITESSE_DEPART = 7;            // degrés par seconde au début (un tour en 51 secondes)
const ACCELERATION = 1.07;           // la vitesse est multipliée par ce chiffre à chaque objet...
const DEBUT_ACCELERATION = 3;        // ... à partir de cet objet
const VITESSE_MAX = 15;              // degrés par seconde, au plus vite
const LARGEUR_CAISSE = 104;          // taille des caisses-nacelles à l'écran
const HAUTEUR_CAISSE = 78;
const TAILLE_NOM_CAISSE = 17;        // taille du nom écrit sur chaque caisse
const BALANCEMENT = 0;               // balancement des nacelles en degrés (0 = pas de balancement : les noms restent bien nets)

// Les deux écrans
const DEBUT_DEUX_ECRANS = 3;         // à partir de cet objet, les deux écrans peuvent s'allumer ensemble
const X_ECRAN = 182;                 // centre de l'écran de gauche (celui de droite est le miroir)
const Y_ECRAN = 330;
const LARGEUR_ECRAN = 300, HAUTEUR_ECRAN = 240;
const TAILLE_OBJET = 150;
const DUREE_EXPLICATION = 4500;      // l'explication reste sur l'écran pendant ... millisecondes

// Brina
const TAILLE_BRINA = 290;
const PIEDS_BRINA = 535;

// La guirlande
const ECART_AMPOULES = 34;
const VITESSE_VAGUE = 5;             // vitesse de la vague de lumière

// Le bandeau flash info
const VITESSE_FLASH = 95;
const HAUTEUR_FLASH = 40;

const VERT = 0x80cc29, JAUNE = 0xf9aa25, TURQUOISE = 0x00939d, ORANGE = 0xf46a26, ROUGE = 0xe53935;
const COULEURS_CHARTE = [VERT, JAUNE, TURQUOISE, ORANGE];
const POLICE = 'Atma, sans-serif';
// Les bruitages (assets/sons) : leur volume se règle dans cadre.js ; le bouton son ou la touche M les coupe
// Les sons choisis par Yvan (13 octobre) : le nom dans le jeu → le fichier dans assets/sons
const SONS = { reussite: 'bonne-reponse', erreur: 'mauvaise-reponse', bravo: 'niveau-complet' };

class Niveau2 extends Phaser.Scene {
  constructor() { super('Niveau2'); }

  preload() {
    for (const son in SONS) this.load.audio(son, ['assets/sons/' + SONS[son] + '.ogg', 'assets/sons/' + SONS[son] + '.mp3']);
    this.load.image('fond', 'assets/decors/' + FOND + '.jpg');
    for (const id in CAISSES) this.load.image('caisse-' + id, 'assets/caisses/roue/' + CAISSES[id].fichier + '.png');   // des caisses déjà réduites, plus nettes
    for (const don of DONS) this.load.image('obj-' + don.fichier, 'assets/objets/' + don.fichier + '.png');
    this.load.image('brina-face', 'assets/personnages/brina-face.png');
    this.load.image('brina-bravo', 'assets/personnages/brina-bravo.png');
  }

  async create() {
    try { await document.fonts.load('600 24px Atma'); await document.fonts.load('22px "Barlow Semi Condensed"'); } catch (e) { /* police de secours */ }
    this.cameras.main.fadeIn(400, 255, 255, 255);
    this.add.image(LARGEUR / 2, HAUTEUR / 2, 'fond').setDisplaySize(LARGEUR, HAUTEUR);

    this.creerGuirlande();
    this.creerRoue();
    this.creerBrina();
    this.postes = [this.creerEcran(-1), this.creerEcran(1)];
    this.creerBandeau();
    this.creerFlashInfo();
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.tictac() });
    this.preparerPartie();
    this.ecranIntro();
  }

  // ---------- La guirlande de fête foraine ----------

  creerGuirlande() {
    // Les points du tour de l'écran : en haut (sous le bandeau), à droite, en bas (au-dessus du flash info), à gauche
    const haut = 80, bas = HAUTEUR - HAUTEUR_FLASH - 10, gauche = 12, droite = LARGEUR - 12;
    const points = [];
    for (let x = gauche; x < droite; x += ECART_AMPOULES) points.push([x, haut]);
    for (let y = haut; y < bas; y += ECART_AMPOULES) points.push([droite, y]);
    for (let x = droite; x > gauche; x -= ECART_AMPOULES) points.push([x, bas]);
    for (let y = bas; y > haut; y -= ECART_AMPOULES) points.push([gauche, y]);
    const fil = this.add.graphics().setDepth(1);
    fil.lineStyle(3, 0x333333, 0.7).strokeRect(gauche, haut, droite - gauche, bas - haut);
    this.ampoules = points.map(([x, y], i) => {
      const couleur = COULEURS_CHARTE[i % 4];
      const halo = this.add.circle(x, y, 13, couleur, 0.35).setDepth(1);
      const ampoule = this.add.circle(x, y, 7, couleur, 1).setStrokeStyle(2, 0xffffff, 0.9).setDepth(1);
      return { ampoule, halo, i };
    });
  }

  animerGuirlande(temps) {
    const t = temps / 1000 * VITESSE_VAGUE;
    for (const a of this.ampoules) {
      const lum = Math.max(0, Math.sin(t - a.i * 0.45));
      a.ampoule.setAlpha(0.35 + 0.65 * lum);
      a.halo.setAlpha(0.45 * lum);
    }
  }

  // ---------- La grande roue ----------

  creerRoue() {
    const cx = CENTRE_ROUE_X, cy = CENTRE_ROUE_Y, R = RAYON_ROUE;
    // Les pieds (ils ne tournent pas)
    const pieds = this.add.graphics().setDepth(2);
    pieds.lineStyle(14, 0xffffff, 1);
    pieds.lineBetween(cx, cy, cx - 210, HAUTEUR - HAUTEUR_FLASH - 18).lineBetween(cx, cy, cx + 210, HAUTEUR - HAUTEUR_FLASH - 18);
    pieds.lineStyle(6, TURQUOISE, 1);
    pieds.lineBetween(cx, cy, cx - 210, HAUTEUR - HAUTEUR_FLASH - 18).lineBetween(cx, cy, cx + 210, HAUTEUR - HAUTEUR_FLASH - 18);
    pieds.lineStyle(5, TURQUOISE, 1).lineBetween(cx - 150, 560, cx + 150, 560);

    // La roue elle-même (elle tourne)
    const g = this.add.graphics();
    const n = Object.keys(CAISSES).length;
    g.lineStyle(4, 0xffffff, 0.95);
    for (let i = 0; i < n * 2; i++) {
      const a = i * Math.PI / n;
      g.lineBetween(0, 0, Math.cos(a) * R, Math.sin(a) * R);
    }
    g.lineStyle(12, 0xffffff, 1).strokeCircle(0, 0, R);
    g.lineStyle(6, TURQUOISE, 1).strokeCircle(0, 0, R);
    g.lineStyle(8, 0xffffff, 1).strokeCircle(0, 0, R * 0.62);
    g.lineStyle(4, ORANGE, 1).strokeCircle(0, 0, R * 0.62);
    // Des petites lampes sur la jante
    for (let i = 0; i < n * 2; i++) {
      const a = (i + 0.5) * Math.PI / n;
      g.fillStyle(COULEURS_CHARTE[i % 4], 1).fillCircle(Math.cos(a) * R, Math.sin(a) * R, 6);
    }
    this.roue = this.add.container(cx, cy, [g]).setDepth(3);
    const moyeu = this.add.graphics().setDepth(3.5);
    moyeu.fillStyle(0xffffff, 1).fillCircle(cx, cy, 30);
    moyeu.fillStyle(JAUNE, 1).fillCircle(cx, cy, 22);
    moyeu.fillStyle(ORANGE, 1).fillCircle(cx, cy, 9);

    // Les nacelles : une caisse grise accrochée à la roue, qui reste toujours à l'endroit
    this.angleRoue = -Math.PI / 2;
    this.vitesse = VITESSE_DEPART;
    this.nacelles = Object.keys(CAISSES).map((id, i) => {
      const crochet = this.add.graphics();
      crochet.lineStyle(4, 0x555555, 1).lineBetween(0, 0, 0, 10);
      crochet.fillStyle(0x555555, 1).fillCircle(0, 0, 5);
      const caisse = this.add.image(0, 10, 'caisse-' + id).setOrigin(0.5, 0);
      caisse.setScale(Math.min(LARGEUR_CAISSE / caisse.width, HAUTEUR_CAISSE / caisse.height));
      const h = caisse.displayHeight;
      // Notre étiquette est posée pile sur le nom imprimé de la caisse, pour le cacher
      // (il n'est pas à la même hauteur sur les grandes, moyennes et petites caisses)
      const forme = caisse.height / caisse.width;
      const hauteurNom = forme > 0.8 ? 0.78 : (forme > 0.65 ? 0.84 : 0.70);
      const nom = this.add.text(0, Math.round(10 + h * hauteurNom), CAISSES[id].nom, {
        fontFamily: POLICE, fontSize: TAILLE_NOM_CAISSE + 'px', color: '#1f2d3d', fontStyle: 'bold', align: 'center',
        backgroundColor: '#ffffff', padding: { x: 3, y: 1 }, fixedWidth: LARGEUR_CAISSE - 8, wordWrap: { width: LARGEUR_CAISSE - 14 },
        resolution: 2,
      }).setOrigin(0.5);
      const nacelle = this.add.container(0, 0, [crochet, caisse, nom]).setDepth(4);
      nacelle.idCaisse = id;
      nacelle.caisse = caisse;
      nacelle.hauteur = 10 + h;
      nacelle.decalage = i * 2 * Math.PI / Object.keys(CAISSES).length;
      const l = Math.max(LARGEUR_CAISSE, nom.width) + 8;
      nacelle.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-l / 2, 0, l, nacelle.hauteur + 6), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
      nacelle.on('pointerover', () => { if (this.enJeu()) nacelle.setScale(1.1); });
      nacelle.on('pointerout', () => nacelle.setScale(1));
      nacelle.on('pointerdown', () => this.choisir(id));
      return nacelle;
    });
    this.placerNacelles(0);
  }

  placerNacelles(temps) {
    for (const nac of this.nacelles) {
      const a = this.angleRoue + nac.decalage;
      // Math.round : des positions en pixels entiers, pour que les noms ne soient pas flous
      nac.x = Math.round(CENTRE_ROUE_X + Math.cos(a) * RAYON_ROUE);
      nac.y = Math.round(CENTRE_ROUE_Y + Math.sin(a) * RAYON_ROUE);
      nac.angle = BALANCEMENT ? Math.sin(temps / 700 + nac.decalage * 3) * BALANCEMENT : 0;
    }
    this.roue.rotation = this.angleRoue;
  }

  update(temps, delta) {
    if (this.ampoules) this.animerGuirlande(temps);
    if (!this.nacelles || this.pause) return;
    this.angleRoue += Phaser.Math.DegToRad(this.vitesse) * delta / 1000;   // dans le sens des aiguilles d'une montre
    this.placerNacelles(temps);
  }

  // Le centre d'une caisse sur l'écran, là où l'objet doit tomber
  centreCaisse(nac) { return { x: nac.x, y: nac.y + 10 + nac.caisse.displayHeight * 0.3 }; }

  // ---------- Brina ----------

  creerBrina() {
    const estrade = this.add.graphics().setDepth(4.5);
    estrade.fillStyle(0x000000, 0.25).fillEllipse(CENTRE_ROUE_X, PIEDS_BRINA + 4, 190, 30);
    estrade.fillStyle(TURQUOISE, 1).fillRoundedRect(CENTRE_ROUE_X - 90, PIEDS_BRINA - 6, 180, 22, 10);
    this.brina = this.add.image(CENTRE_ROUE_X, PIEDS_BRINA, 'brina-face').setOrigin(0.5, 1).setDepth(5);
    this.poserBrina('face');
    this.tweens.add({ targets: this.brina, scaleY: this.brina.scaleY * 1.012, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  poserBrina(pose) {
    this.brina.setTexture('brina-' + pose);
    this.brina.setScale(TAILLE_BRINA / this.brina.height);
  }

  // ---------- Les deux écrans ----------

  creerEcran(cote) {
    const x = cote < 0 ? X_ECRAN : LARGEUR - X_ECRAN;
    const y = Y_ECRAN, L = LARGEUR_ECRAN, H = HAUTEUR_ECRAN;
    const g = this.add.graphics().setDepth(6);
    // Le pied
    g.fillStyle(0x2b3440, 1).fillRect(x - 16, y + H / 2, 32, 46);
    g.fillRoundedRect(x - 70, y + H / 2 + 40, 140, 14, 7);
    // Le cadre et la vitre
    g.fillStyle(0x000000, 0.25).fillRoundedRect(x - L / 2 - 14 + 5, y - H / 2 - 14 + 7, L + 28, H + 28, 18);
    g.fillStyle(0x2b3440, 1).fillRoundedRect(x - L / 2 - 14, y - H / 2 - 14, L + 28, H + 28, 18);
    g.fillStyle(0xeef7f7, 1).fillRoundedRect(x - L / 2, y - H / 2, L, H, 8);
    g.fillStyle(VERT, 1).fillCircle(x + L / 2 + 2, y + H / 2 + 7, 3);
    const veille = this.add.text(x, y, '· · ·', { fontFamily: POLICE, fontSize: '40px', color: '#9fb5b8' }).setOrigin(0.5).setDepth(7);
    this.tweens.add({ targets: veille, alpha: 0.3, duration: 900, yoyo: true, repeat: -1 });
    const halo = this.add.graphics().setDepth(5.9).setVisible(false);
    halo.lineStyle(10, JAUNE, 1).strokeRoundedRect(x - L / 2 - 22, y - H / 2 - 22, L + 44, H + 44, 24);
    const jauge = this.add.graphics().setDepth(7);
    const zone = this.add.zone(x, y, L + 28, H + 28).setInteractive({ useHandCursor: true }).setDepth(8);
    const poste = { cote, x, y, veille, halo, jauge, zone, don: null, objet: null, pret: false, info: null, attente: 0 };
    zone.on('pointerdown', () => this.selectionner(poste));
    return poste;
  }

  // ---------- La partie ----------

  preparerPartie() {
    const pieges = Phaser.Utils.Array.Shuffle(DONS.filter(d => d.piege)).slice(0, NOMBRE_DE_PIEGES);
    const autres = Phaser.Utils.Array.Shuffle(DONS.filter(d => !d.piege)).slice(0, NOMBRE_DE_DONS - pieges.length);
    this.dons = Phaser.Utils.Array.Shuffle(pieges.concat(autres));
    this.prochain = 0;
    this.termines = 0;
    this.score = 0;
    this.erreurs = [];
    this.penalites = 0;
    this.selection = null;
    this.majBandeau();
  }

  ecranIntro() {
    this.pause = true;
    const texte =
      'Devant La Redonnerie, la grande roue tourne.\n' +
      'Ses nacelles sont les caisses grises des petits objets.\n' +
      'Clique sur l\'objet qui apparaît sur l\'écran,\n' +
      'puis sur la bonne caisse, au bon moment !\n' +
      'À partir du 3e objet, les deux écrans s\'allument…\n\n' +
      'Aujourd\'hui, tu fais équipe avec Brina.';
    this.panneau('Les ODI · Les ODP', texte, TURQUOISE, 'C\'est parti !', () => {
      this.pause = false;
      this.bulle(BONJOUR_BRINA, 2600);
      this.time.delayedCall(900, () => this.remplirLesEcrans());
    });
  }

  // Allume un écran avec un nouvel objet, s'il y a de la place
  remplirLesEcrans() {
    if (this.fini || this.prochain >= this.dons.length) return;
    const max = (this.prochain + 1 >= DEBUT_DEUX_ECRANS) ? 2 : 1;
    const occupes = this.postes.filter(p => p.don).length;
    const libres = this.postes.filter(p => !p.don && !p.info);
    if (occupes >= max || libres.length === 0) return;
    this.arriveeObjet(Phaser.Utils.Array.GetRandom(libres), this.dons[this.prochain++]);
    if (occupes + 1 < max) this.time.delayedCall(Phaser.Math.Between(1800, 3500), () => this.remplirLesEcrans());
  }

  arriveeObjet(poste, don) {
    poste.don = don;
    poste.essais = 0;
    poste.veille.setVisible(false);
    // Un petit grésillement d'écran, puis l'objet apparaît
    const flash = this.add.rectangle(poste.x, poste.y, LARGEUR_ECRAN, HAUTEUR_ECRAN, 0xffffff, 1).setDepth(7);
    this.tweens.add({ targets: flash, alpha: { from: 1, to: 0 }, duration: 350, onComplete: () => flash.destroy() });
    const objet = this.add.image(poste.x, poste.y - 18, 'obj-' + don.fichier).setDepth(7);
    const echelle = TAILLE_OBJET / Math.max(objet.width, objet.height);
    objet.setScale(0);
    poste.objet = objet;
    this.tweens.add({
      targets: objet, scale: echelle, duration: 380, ease: 'Back.easeOut',
      onComplete: () => {
        objet.echelleDepart = echelle;
        this.montrerEtiquette(poste);
        poste.pret = true;
        poste.attente = 0;
        if (!this.selection || !this.selection.pret) this.selectionner(poste);
      },
    });
  }

  montrerEtiquette(poste) {
    this.cacherEtiquette(poste);
    poste.etiquette = this.add.text(poste.x, poste.y + HAUTEUR_ECRAN / 2 - 26, poste.don.nom, {
      fontFamily: POLICE, fontSize: '20px', color: '#ffffff', fontStyle: 'bold', align: 'center',
      backgroundColor: '#00939d', padding: { x: 10, y: 3 }, wordWrap: { width: LARGEUR_ECRAN - 30 },
    }).setOrigin(0.5).setDepth(7.5);
  }

  cacherEtiquette(poste) {
    if (poste.etiquette) { poste.etiquette.destroy(); poste.etiquette = null; }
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
        const perdu = Math.min(POINTS_PENALITE, this.score);
        this.score -= perdu;
        this.penalites += perdu;
        this.majBandeau();
        this.moinsUn(poste);
        if (depasse === 0) this.bulle(Phaser.Utils.Array.GetRandom(PHRASES_IMPATIENT), 2200);
      }
    }
  }

  dessinerJauge(poste) {
    const g = poste.jauge;
    const l = 140, h = 14;
    const x = poste.x - l / 2, y = poste.y + HAUTEUR_ECRAN / 2 + 76;
    const part = Math.min(1, poste.attente / DELAI_AVANT_PENALITE);
    const couleur = part < 0.5 ? VERT : (part < 1 ? JAUNE : ROUGE);
    g.clear();
    g.fillStyle(0x000000, 0.35).fillRoundedRect(x - 3, y - 3, l + 6, h + 6, 9);
    g.fillStyle(0xffffff, 0.9).fillRoundedRect(x, y, l, h, 7);
    g.fillStyle(couleur, 1).fillRoundedRect(x, y, Math.max(h, l * part), h, 7);
  }

  moinsUn(poste) {
    const t = this.add.text(poste.x, poste.y - HAUTEUR_ECRAN / 2 - 10, '−' + POINTS_PENALITE, { fontFamily: POLICE, fontSize: '36px', color: '#e53935', fontStyle: 'bold', stroke: '#ffffff', strokeThickness: 6 }).setOrigin(0.5).setDepth(19);
    this.tweens.add({ targets: t, y: t.y - 50, alpha: 0, duration: 1100, ease: 'Quad.easeOut', onComplete: () => t.destroy() });
  }

  // ---------- Le joueur joue ----------

  selectionner(poste) {
    if (!poste.pret || this.pause) return;
    this.selection = poste;
    for (const p of this.postes) {
      p.halo.setVisible(p === poste);
      if (p.haloTween) { p.haloTween.stop(); p.haloTween = null; p.halo.setAlpha(1); }
    }
    poste.haloTween = this.tweens.add({ targets: poste.halo, alpha: 0.25, duration: 500, yoyo: true, repeat: -1 });
    this.consigne('« ' + poste.don.nom + ' » : dans quelle caisse ?');
  }

  enJeu() { return !this.pause && this.selection && this.selection.pret; }

  choisir(choix) {
    if (!this.enJeu()) return;
    const poste = this.selection;
    poste.pret = false;
    poste.jauge.clear();
    this.cacherEtiquette(poste);
    poste.essais++;
    this.selection = null;
    poste.halo.setVisible(false);
    if (poste.haloTween) { poste.haloTween.stop(); poste.haloTween = null; }
    if (this.clignote) { this.clignote.remove(); this.clignote = null; this.nacelles.forEach(n => n.caisse.clearTint()); }
    const bon = (choix === poste.don.caisse);
    const nac = this.nacelles.find(n => n.idCaisse === choix);
    const objet = poste.objet;
    objet.setDepth(12);
    const x0 = objet.x, y0 = objet.y;
    // L'objet s'envole de l'écran jusqu'à la nacelle, qui continue de tourner
    this.tweens.addCounter({
      from: 0, to: 1, duration: 650, ease: 'Linear',
      onUpdate: (tw) => {
        const t = tw.getValue();
        const cible = this.centreCaisse(nac);
        objet.x = x0 + (cible.x - x0) * t;
        objet.y = y0 + (cible.y - y0) * t - Math.sin(t * Math.PI) * 110;
        objet.setScale(objet.echelleDepart * (1 - 0.45 * t));
        objet.angle = t * 360;
      },
      onComplete: () => {
        objet.angle = 0;
        if (bon) {
          this.tweens.addCounter({
            from: 0, to: 1, duration: 280,
            onUpdate: (tw) => { const c = this.centreCaisse(nac); const t = tw.getValue(); objet.x = c.x; objet.y = c.y + 10 * t; objet.setScale(objet.echelleDepart * 0.55 * (1 - 0.7 * t)); objet.setAlpha(1 - t); },
            onComplete: () => { objet.destroy(); poste.objet = null; this.secouer(nac); this.reussite(poste); },
          });
        } else {
          // ça rebondit et ça revient sur l'écran
          this.tweens.add({
            targets: objet, x: poste.x, y: poste.y - 18, scale: objet.echelleDepart, duration: 550, ease: 'Quad.easeOut',
            onComplete: () => { objet.setDepth(7); this.erreur(poste, choix); },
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
    this.poserBrina('bravo');
    this.etoiles(CENTRE_ROUE_X, PIEDS_BRINA - TAILLE_BRINA - 5);
    this.time.delayedCall(1300, () => { if (!this.fini) this.poserBrina('face'); });
    if (this.termines >= DEBUT_ACCELERATION - 1) this.vitesse = Math.min(VITESSE_MAX, this.vitesse * ACCELERATION);
    this.majBandeau();
    // L'écran affiche l'explication, puis se libère pour l'objet suivant
    poste.don = null;
    this.explication(poste, Phaser.Utils.Array.GetRandom(BRAVOS) + '  +' + points, don.pourquoi);
    const autre = this.postes.find(p => p.pret);
    if (autre) this.selectionner(autre);
    else this.consigne(this.termines >= this.dons.length ? 'Toutes les caisses sont pleines !' : 'Un objet arrive…');
    if (this.termines >= this.dons.length) { this.time.delayedCall(2600, () => this.bilan()); return; }
    this.time.delayedCall(Phaser.Math.Between(900, 1500), () => this.remplirLesEcrans());
  }

  // L'explication s'affiche sur l'écran, avec un bandeau vert
  explication(poste, titre, texte) {
    const L = LARGEUR_ECRAN, H = HAUTEUR_ECRAN;
    const g = this.add.graphics();
    g.fillStyle(VERT, 1).fillRoundedRect(-L / 2, -H / 2, L, 46, { tl: 8, tr: 8, bl: 0, br: 0 });
    const tT = this.add.text(0, -H / 2 + 23, titre, { fontFamily: POLICE, fontSize: '25px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
    let taille = 19;
    const tX = this.add.text(0, -H / 2 + 56, texte, { fontFamily: POLICE, fontSize: taille + 'px', color: '#1f2d3d', align: 'center', wordWrap: { width: L - 28 } }).setOrigin(0.5, 0);
    while (tX.height > H - 66 && taille > 13) { taille--; tX.setFontSize(taille); }
    const c = this.add.container(poste.x, poste.y, [g, tT, tX]).setDepth(7.6).setAlpha(0);
    poste.info = c;
    this.tweens.add({ targets: c, alpha: 1, duration: 200 });
    this.time.delayedCall(DUREE_EXPLICATION, () => {
      this.tweens.add({
        targets: c, alpha: 0, duration: 300, onComplete: () => {
          c.destroy();
          poste.info = null;
          if (!poste.don) poste.veille.setVisible(true);
          this.remplirLesEcrans();
        },
      });
    });
  }

  erreur(poste, choix) {
    this.jouer('erreur');
    const don = poste.don;
    if (poste.essais === 1) this.erreurs.push(don);
    this.pause = true;
    this.tweens.pauseAll();
    this.time.paused = true;
    this.panneau(Phaser.Utils.Array.GetRandom(OUPS), 'La bonne caisse : ' + CAISSES[don.caisse].nom + '.\n' + don.pourquoi, ORANGE, 'J\'ai compris, je réessaie', () => {
      this.tweens.resumeAll();
      this.time.paused = false;
      this.pause = false;
      poste.pret = true;
      poste.attente = 0;
      this.montrerEtiquette(poste);
      this.selectionner(poste);
      this.clignoterCaisse(this.nacelles.find(n => n.idCaisse === don.caisse));
    });
  }

  // La bonne caisse clignote en jaune pour aider
  clignoterCaisse(nac) {
    let n = 0;
    this.clignote = this.time.addEvent({
      delay: 250, repeat: 19, callback: () => {
        n++;
        if (n % 2) nac.caisse.setTint(0xfff3a0); else nac.caisse.clearTint();
        if (n >= 20) { nac.caisse.clearTint(); this.clignote = null; }
      },
    });
  }

  // ---------- Le bilan ----------

  bilan() {
    this.jouer('bravo');
    this.fini = true;
    this.pause = true;
    this.consigne('La grande roue s\'arrête !');
    const reussis = this.dons.length - this.erreurs.length;
    let titre = 'Tu as l\'œil d\'un valoriste !';
    if (reussis < 8) titre = 'Pas mal du tout !';
    if (reussis < 5) titre = 'Les petits objets, ça s\'apprend !';
    let texte = 'Score : ' + this.score + ' points' + (this.penalites ? '  (dont −' + this.penalites + ' pour l\'attente)' : '') + '\n' + reussis + ' objets sur ' + this.dons.length + ' bien rangés du premier coup.\n';
    if (this.erreurs.length > 0) {
      texte += '\nÀ revoir :\n';
      for (const d of this.erreurs) texte += '•  ' + d.nom + '  →  ' + CAISSES[d.caisse].nom + '\n';
    } else {
      texte += '\nAucune erreur : chapeau bas !';
    }
    this.poserBrina('bravo');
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
    // Le titre, suivi sur la même ligne (en plus petit) de ce que veulent dire ODI et ODP
    const titre = this.add.text(32, 40, 'NIVEAU 2 · LES ODI · LES ODP', { fontFamily: POLICE, fontSize: '25px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0, 0.5).setDepth(16);
    const sens = this.add.text(titre.x + titre.width + 14, 42, SOUS_TITRE_NIVEAU2, { fontFamily: POLICE, fontSize: '16px', color: '#ffffff', resolution: 2 }).setOrigin(0, 0.5).setDepth(16);
    const finTitre = sens.x + sens.width + 18;
    g.fillStyle(TURQUOISE, 1).fillRoundedRect(14, 12, finTitre - 14, 56, 16);
    this.debutConsigne = finTitre + 18;
    this.texteConsigne = this.add.text(this.debutConsigne, 40, '', { fontFamily: POLICE, fontSize: '23px', color: '#333333' }).setOrigin(0, 0.5).setDepth(16);
    this.texteScore = this.add.text(LARGEUR - 36, 40, '', { fontFamily: POLICE, fontSize: '24px', color: '#333333', fontStyle: 'bold' }).setOrigin(1, 0.5).setDepth(16);
  }

  // La consigne du bandeau : si la phrase est trop longue pour la place qui reste, on la rapetisse un peu,
  // et si ça ne suffit pas, on garde l'essentiel
  consigne(texte) {
    const place = this.texteScore.x - this.texteScore.width - 30 - this.debutConsigne;
    let taille = 23;
    this.texteConsigne.setFontSize(taille).setText(texte);
    while (this.texteConsigne.width > place && taille > 17) this.texteConsigne.setFontSize(--taille);
    if (this.texteConsigne.width > place) this.texteConsigne.setFontSize(23).setText('Dans quelle caisse ?');   // le nom reste écrit sur l'écran
  }

  majBandeau() {
    this.texteScore.setText('Objet ' + Math.min(this.termines + 1, this.dons.length) + ' / ' + this.dons.length + '   ·   Score : ' + this.score);
  }

  creerFlashInfo() {
    const y = HAUTEUR - HAUTEUR_FLASH / 2;
    this.add.rectangle(LARGEUR / 2, y, LARGEUR, HAUTEUR_FLASH, 0x1f2d3d, 0.95).setDepth(20);
    const style = { fontFamily: 'Barlow Semi Condensed', fontSize: '23px', color: '#ffffff', fontStyle: 'bold' };
    const motif = FLASH_NIVEAU2.join('     ▪     ') + '     ▪     ';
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

  creerBouton(x, y, texte, couleur, action) {
    const t = this.add.text(0, 0, texte, { fontFamily: POLICE, fontSize: '24px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
    const fond = this.add.graphics();
    const l = t.width + 44, h = t.height + 18;
    fond.fillStyle(0x000000, 0.25).fillRoundedRect(-l / 2 + 3, -h / 2 + 4, l, h, 14);
    fond.fillStyle(couleur, 1).fillRoundedRect(-l / 2, -h / 2, l, h, 14);
    const bouton = this.add.container(x, y, [fond, t]).setDepth(24);
    bouton.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-l / 2, -h / 2, l, h), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    bouton.on('pointerover', () => bouton.setScale(1.06));
    bouton.on('pointerout', () => bouton.setScale(1));
    bouton.on('pointerdown', action);
    return bouton;
  }

  // Le grand panneau (début, erreur, bilan) : le jeu est en pause pendant qu'il est ouvert
  panneau(titre, texte, couleur, libelle, action, libelle2, action2) {
    const L = 760;
    const tTitre = this.add.text(0, 10, titre, { fontFamily: POLICE, fontSize: '36px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5, 0);
    const tTexte = this.add.text(0, 84, texte, { fontFamily: POLICE, fontSize: '24px', color: '#222222', align: 'center', wordWrap: { width: L - 70 }, lineSpacing: 4 }).setOrigin(0.5, 0);
    const H = 70 + tTexte.height + 110;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.25).fillRoundedRect(-L / 2 + 5, 6, L, H, 22);
    g.fillStyle(0xffffff, 1).fillRoundedRect(-L / 2, 0, L, H, 22);
    g.fillStyle(couleur, 1).fillRoundedRect(-L / 2, 0, L, 64, { tl: 22, tr: 22, bl: 0, br: 0 });
    const y = Math.max(80, (HAUTEUR - H) / 2 - 30);
    const voile = this.add.rectangle(LARGEUR / 2, HAUTEUR / 2, LARGEUR, HAUTEUR, 0x000000, 0.25).setDepth(29).setInteractive();
    const boite = this.add.container(LARGEUR / 2, y, [g, tTitre, tTexte]).setDepth(30);
    let bouton2 = null;
    const xb = libelle2 ? LARGEUR / 2 - 170 : LARGEUR / 2;
    const bouton = this.creerBouton(xb, y + H - 44, libelle, couleur, () => {
      voile.destroy(); boite.destroy(); bouton.destroy(); if (bouton2) bouton2.destroy(); action();
    }).setDepth(31);
    if (libelle2) bouton2 = this.creerBouton(LARGEUR / 2 + 170, y + H - 44, libelle2, 0x555555, action2).setDepth(31);
  }

  // Une bulle au-dessus de Brina
  bulle(texte, duree) {
    if (this.laBulle) this.laBulle.destroy();
    const t = this.add.text(0, 0, texte, { fontFamily: POLICE, fontSize: '19px', color: '#222222', align: 'center', wordWrap: { width: 260 } }).setOrigin(0.5);
    const l = t.width + 26, h = t.height + 18;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.97).lineStyle(3, 0x333333, 1);
    g.fillRoundedRect(-l / 2, -h / 2, l, h, 14).strokeRoundedRect(-l / 2, -h / 2, l, h, 14);
    g.fillTriangle(-12, h / 2 - 2, 12, h / 2 - 2, 0, h / 2 + 14).lineBetween(-12, h / 2, 0, h / 2 + 14).lineBetween(12, h / 2, 0, h / 2 + 14);
    const b = this.add.container(CENTRE_ROUE_X, PIEDS_BRINA - TAILLE_BRINA - h / 2 - 16, [g, t]).setDepth(18);
    this.laBulle = b;
    b.setScale(0.6); this.tweens.add({ targets: b, scale: 1, duration: 160, ease: 'Back.easeOut' });
    this.time.delayedCall(duree, () => { if (b.active) this.tweens.add({ targets: b, alpha: 0, duration: 250, onComplete: () => b.destroy() }); });
  }

  etoiles(x, y) {
    for (let i = 0; i < 7; i++) {
      const e = this.add.text(x, y, '★', { fontFamily: 'sans-serif', fontSize: '32px', color: ['#f9aa25', '#80cc29', '#00939d', '#f46a26'][i % 4] }).setOrigin(0.5).setDepth(19);
      const a = Phaser.Math.DegToRad(-90 + (i - 3) * 28);
      this.tweens.add({ targets: e, x: x + Math.cos(a) * 100, y: y + Math.sin(a) * 80, alpha: 0, angle: 180, duration: 800, ease: 'Quad.easeOut', onComplete: () => e.destroy() });
    }
  }

  secouer(nac) {
    this.tweens.add({ targets: nac, scaleY: 0.9, scaleX: 1.06, duration: 90, yoyo: true });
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
  scene: Niveau2,
});
