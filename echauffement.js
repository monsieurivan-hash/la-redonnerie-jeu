// ====== LA PAGE D'ÉCHAUFFEMENT (le « téléchargement » du début, d'après les notes d'Yvan du 12 octobre) ======
// Sylvain et Goudroune s'échauffent debout sur le gros chariot bleu, tiré par Rémi.
// Le chariot traverse l'écran jusqu'à la flèche « Accueil des dons », puis la première page s'ouvre.
// Pendant ce temps, le jeu télécharge pour de vrai les grandes images des pages suivantes.
// ====== LA PROTECTION ======
// Ouverte seule (sans la page-cadre), cette page renvoie vers la page-cadre : c'est elle qui garde
// la mémoire de la partie (le prénom, les points). Pour la tester seule quand même : echauffement.html?seule
const PAGE_CADRE = 'les-coulisses-du-tri.html';
if (window.parent === window && !location.search.includes('seule')) location.replace(PAGE_CADRE);

// ====== RÉGLAGES (à modifier ici) ======
const LARGEUR = 1376;
const HAUTEUR = 768;
const FOND = 'entrepot-vide-flou';     // le décor (assets/decors, sans .jpg) : l'entrepôt vide, légèrement flouté (choix d'Yvan, 12 oct.)
const PAGE_SUIVANTE = 'accueil-proposition.html';   // la première page (adoptée le 12 octobre)

// Les personnages
const TIREUR = 'remi';                 // celui qui tire le chariot (remi, marthe, goudroune ou sylvain)
const SUR_LE_CHARIOT = ['sylvain', 'goudroune'];   // ceux qui s'échauffent sur le plateau
const TAILLE_TIREUR = 300;             // hauteur des personnages (pixels)
const TAILLE_PLATEAU = 270;
const DUREE_PAS = 150;                 // la marche de Rémi : temps de chaque image (millisecondes)
const TEMPO = 520;                     // l'échauffement : temps entre deux mouvements (millisecondes)
// Les mouvements de l'échauffement, l'un après l'autre (« saut » = bras en l'air et petit bond)
const MOUVEMENTS = {
  sylvain:   ['saut', 'face', 'genou', 'face', 'propose', 'face', 'saut', 'saut'],
  goudroune: ['genou', 'face', 'saut', 'face', 'saut', 'montre', 'face', 'genou'],
};

// Le trajet : le chariot entre, s'arrête au milieu pour l'échauffement, puis repart vers la flèche
const ECHELLE_CHARIOT = 0.52;
const SOL = 738;
const VITESSE_ENTREE = 150;            // la vitesse de l'entrée, jusqu'au milieu (pixels par seconde) : plus doux (Yvan, 12 oct.)
const VITESSE = 210;                   // la vitesse de la sortie, vers la flèche (pixels par seconde)
const X_ARRET = 330;                   // où s'arrête l'arrière du chariot, au milieu de l'écran
const DUREE_ARRET = 2600;              // la pause échauffement au milieu (millisecondes)

// Les textes du haut, qui alternent
const TEXTES = ['Échauffement…', 'Téléchargement…'];
const DUREE_TEXTE = 1500;              // millisecondes avant de passer au texte suivant
const TEXTE_FIN = 'La partie va commencer !';
// Les bulles
const BULLE_TIREUR = 'En route pour l\'accueil des dons !';
const BULLE_PLATEAU = 'Et un, et deux !';

// Les images que le jeu télécharge pendant l'échauffement (pour que les pages suivantes s'ouvrent plus vite)
const A_TELECHARGER = [
  'decors/accueil-fond.jpg', 'decors/quai-fond.jpg', 'decors/niveau1-fond.jpg', 'decors/niveau2-fond.jpg',
  'decors/niveau3-fond.jpg', 'decors/entrepot-stockage.jpg', 'charte/logo.png', 'charte/papillon.png',
];

const VERT = 0x80cc29, JAUNE = 0xf9aa25, TURQUOISE = 0x00939d, ORANGE = 0xf46a26;
const POLICE = 'Atma, sans-serif';
const POSES = ['face', 'marche1', 'marche2', 'marche3', 'marche4', 'marche5', 'bravo', 'genou', 'propose', 'montre'];

class Echauffement extends Phaser.Scene {
  constructor() { super('Echauffement'); }

  preload() {
    this.load.image('fond', 'assets/decors/' + FOND + '.jpg');
    this.load.image('chariot', 'assets/chariots/gros-chariot-profil.png');
    this.load.image('logo', 'assets/charte/logo.png');
    this.load.image('papillon', 'assets/charte/papillon.png');
    for (const p of [TIREUR, ...SUR_LE_CHARIOT]) for (const pose of POSES) this.load.image(p + '-' + pose, 'assets/personnages/' + p + '-' + pose + '.png');
  }

  async create() {
    try { await document.fonts.load('600 40px Atma'); } catch (e) { /* police de secours */ }
    this.cameras.main.fadeIn(500, 255, 255, 255);
    this.add.image(LARGEUR / 2, HAUTEUR / 2, 'fond').setDisplaySize(LARGEUR, HAUTEUR);
    this.add.image(92, 86, 'logo').setDisplaySize(130, 130).setDepth(5);

    this.charge = 0;          // la part téléchargée (de 0 à 1)
    this.arrive = false;      // le chariot est sorti de l'écran
    this.fini = false;

    this.creerFleche();
    this.creerBandeauHaut();
    this.creerConvoi();
    this.creerBoutonPasser();
    this.telecharger();
    this.depart();
  }

  // ---------- La flèche « Accueil des dons », tout à droite ----------
  creerFleche() {
    const x = 1236, g = this.add.graphics().setDepth(2);
    g.fillStyle(0x000000, 0.18).fillEllipse(x, SOL - 2, 70, 14);          // l'ombre du pied
    g.fillStyle(0x8a949e, 1).fillRect(x - 7, 330, 14, SOL - 330);         // le poteau
    g.fillStyle(0x6b747d, 1).fillRect(x - 7, 330, 4, SOL - 330);
    // Le panneau en forme de flèche
    const l = 236, h = 112, xg = x - 150, yh = 214;
    const pointe = [xg, yh, xg + l, yh, xg + l + 56, yh + h / 2, xg + l, yh + h, xg, yh + h];
    const pts = []; for (let i = 0; i < pointe.length; i += 2) pts.push(new Phaser.Math.Vector2(pointe[i], pointe[i + 1]));
    g.fillStyle(0x000000, 0.22).fillPoints(pts.map(p => new Phaser.Math.Vector2(p.x + 5, p.y + 6)), true);
    g.fillStyle(TURQUOISE, 1).fillPoints(pts, true);
    g.lineStyle(6, 0xffffff, 1).strokePoints(pts, true, true);
    this.add.text(xg + l / 2 + 18, yh + h / 2, 'ACCUEIL\nDES DONS', { fontFamily: POLICE, fontSize: '32px', fontStyle: 'bold', color: '#ffffff', align: 'center', lineSpacing: -4, resolution: 2 }).setOrigin(0.5).setDepth(3);
    this.fleche = { x: xg + l + 56 };
  }

  // ---------- Le haut : « Échauffement… / Téléchargement… » et la barre ----------
  creerBandeauHaut() {
    const x = LARGEUR / 2 + 30, y = 70, l = 560, h = 92;
    const g = this.add.graphics().setDepth(6);
    g.fillStyle(0x000000, 0.2).fillRoundedRect(x - l / 2 + 4, y - h / 2 + 6, l, h, 46);
    g.fillStyle(0xffffff, 0.96).fillRoundedRect(x - l / 2, y - h / 2, l, h, 46);
    g.lineStyle(6, ORANGE, 1).strokeRoundedRect(x - l / 2, y - h / 2, l, h, 46);
    this.texteHaut = this.add.text(x, y, TEXTES[0], { fontFamily: POLICE, fontStyle: '600', fontSize: '54px', color: '#f46a26', resolution: 2 }).setOrigin(0.5).setDepth(7);
    let n = 0;
    this.horlogeTexte = this.time.addEvent({
      delay: DUREE_TEXTE, loop: true, callback: () => {
        if (this.fini) return;
        n = (n + 1) % TEXTES.length;
        // Le texte bascule comme une pancarte qu'on retourne
        this.tweens.add({ targets: this.texteHaut, scaleY: 0, duration: 120, ease: 'Quad.easeIn', onComplete: () => {
          this.texteHaut.setText(TEXTES[n]).setColor(n % 2 ? '#00939d' : '#f46a26');
          this.tweens.add({ targets: this.texteHaut, scaleY: 1, duration: 140, ease: 'Quad.easeOut' });
        } });
      },
    });
    // La barre de téléchargement, avec le papillon qui avance au bout
    this.barre = { x: x - 250, y: 150, l: 500, h: 22 };
    this.gBarre = this.add.graphics().setDepth(6);
    this.papillon = this.add.image(this.barre.x, this.barre.y - 4, 'papillon').setScale(0.13).setDepth(8);
    this.tweens.add({ targets: this.papillon, scaleX: 0.04, duration: 150, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.textePourcent = this.add.text(this.barre.x + this.barre.l + 22, this.barre.y, '0 %', { fontFamily: POLICE, fontStyle: '600', fontSize: '26px', color: '#1f2d3d', stroke: '#ffffff', strokeThickness: 6, resolution: 2 }).setOrigin(0, 0.5).setDepth(7);
    this.dessinerBarre(0);
  }

  dessinerBarre(part) {
    const { x, y, l, h } = this.barre;
    const g = this.gBarre.clear();
    g.fillStyle(0x000000, 0.25).fillRoundedRect(x - 4, y - h / 2 - 4 + 3, l + 8, h + 8, (h + 8) / 2);
    g.fillStyle(0xffffff, 1).fillRoundedRect(x - 4, y - h / 2 - 4, l + 8, h + 8, (h + 8) / 2);
    if (part > 0) {
      // les couleurs de la charte, l'une après l'autre
      const couleurs = [TURQUOISE, JAUNE, VERT, ORANGE], lp = Math.max(h, l * part);
      g.fillStyle(TURQUOISE, 1).fillRoundedRect(x, y - h / 2, lp, h, h / 2);
      for (let i = 0; i < 4; i++) {
        const a = l * i / 4, b = Math.min(lp, l * (i + 1) / 4);
        if (b > a + 4) g.fillStyle(couleurs[i], 1).fillRect(x + Math.max(a, i ? 0 : h / 2), y - h / 2, b - Math.max(a, i ? 0 : h / 2) - (b >= lp ? h / 2 : 0), h);
      }
      g.fillStyle(couleurs[Math.min(3, Math.floor(part * 4 - 0.0001))], 1).fillCircle(x + lp - h / 2, y, h / 2);
    }
    this.papillon.x = x + l * part;
    this.textePourcent.setText(Math.round(part * 100) + ' %');
  }

  // ---------- Le téléchargement (pour de vrai) ----------
  telecharger() {
    for (const f of A_TELECHARGER) this.load.image('dl-' + f, 'assets/' + f);
    this.load.on('progress', (v) => { this.charge = v; });
    this.load.on('complete', () => { this.charge = 1; });
    this.load.start();
    // La barre montre le moins avancé des deux : le téléchargement ou le trajet du chariot (aller, pause, sortie)
    const t1 = Math.abs(X_ARRET - this.xDepart) / VITESSE_ENTREE * 1000, t3 = Math.abs(this.xSortie - X_ARRET) / VITESSE * 1000;
    const total = t1 + DUREE_ARRET + t3;
    this.events.on('update', () => {
      if (this.fini) return;
      const avance = this.roule ? this.roule.progress : 0;
      let fait = 0;
      if (this.etape === 1) fait = avance * t1;
      else if (this.etape === 2) fait = t1 + Math.min(1, (this.time.now - this.debutPause) / DUREE_ARRET) * DUREE_ARRET;
      else if (this.etape === 3) fait = t1 + DUREE_ARRET + avance * t3;
      const trajet = this.arrive ? 1 : Phaser.Math.Clamp(fait / total, 0, 1);
      const part = Math.min(this.charge, trajet);
      this.dessinerBarre(part);
      if (this.arrive && this.charge >= 1) this.terminer();
    });
  }

  // ---------- Le convoi : le chariot, Rémi qui tire, Sylvain et Goudroune sur le plateau ----------
  creerConvoi() {
    const s = ECHELLE_CHARIOT;
    const c = this.add.container(0, SOL).setDepth(10);
    this.convoi = c;
    const ombre = this.add.ellipse(320, 0, 680, 26, 0x000000, 0.2);
    const chariot = this.add.image(0, 0, 'chariot').setOrigin(0, 1).setScale(s);
    const plateau = -(chariot.height - 278) * s;          // le dessus du plateau (lu sur l'image du chariot)
    const poignee = { x: 1190 * s, y: -(chariot.height - 15) * s };
    c.add([ombre]);
    // Sylvain et Goudroune, debout sur le plateau (derrière le bord du plateau pour les pieds)
    this.plateau = SUR_LE_CHARIOT.map((nom, i) => {
      const p = this.add.image(110 + i * 170, plateau + 22, nom + '-face').setOrigin(0.5, 1);
      p.nom = nom; p.taille = TAILLE_PLATEAU; p.y0 = p.y;
      this.poser(p, 'face');
      return p;
    });
    c.add(this.plateau);
    c.add(chariot);
    // Rémi devant, avec la corde
    const t = this.add.image(poignee.x + 190, 0, TIREUR + '-marche1').setOrigin(0.5, 1);
    t.nom = TIREUR; t.taille = TAILLE_TIREUR;
    this.tireur = t;
    this.poser(t, 'face');
    const corde = this.add.graphics();
    this.dessinerCorde = () => {
      const mx = t.x - 52, my = -TAILLE_TIREUR * 0.47;     // la main de Rémi, derrière lui
      const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(poignee.x, poignee.y), new Phaser.Math.Vector2((poignee.x + mx) / 2, (poignee.y + my) / 2 + 26), new Phaser.Math.Vector2(mx, my));
      corde.clear().lineStyle(5, 0xc8a165, 1);
      curve.draw(corde, 24);
    };
    this.dessinerCorde();
    c.add([corde, t]);
    // Le convoi part de la gauche, hors de l'écran
    this.longueur = t.x + 110;
    this.xDepart = -this.longueur - 20;
    this.xSortie = LARGEUR + 40;
    c.x = this.xDepart;
  }

  depart() {
    this.marche(true);
    this.echauffement(true);
    this.time.delayedCall(700, () => this.bulle(this.tireur, BULLE_TIREUR, 2600));
    // 1. jusqu'au milieu
    this.etape = 1;
    this.rouler(X_ARRET, 'Linear', VITESSE_ENTREE, () => {
      this.etape = 2; this.debutPause = this.time.now;
      // 2. la pause : Rémi s'arrête et montre la flèche, ceux du plateau sautent de plus belle
      this.marche(false);
      this.poser(this.tireur, 'montre');
      this.bulle(this.plateau[0], BULLE_PLATEAU, 2000);
      this.time.delayedCall(DUREE_ARRET, () => {
        this.etape = 3;
        this.marche(true);
        // 3. jusqu'à la sortie, en passant la flèche
        this.rouler(this.xSortie, 'Sine.easeIn', VITESSE, () => { this.arrive = true; this.marche(false); });
      });
    });
  }

  rouler(x, ease, vitesse, ensuite) {
    const c = this.convoi;
    // de petites secousses, comme sur le sol de l'entrepôt
    const secousse = this.tweens.add({ targets: c, y: SOL - 2, duration: 180, yoyo: true, repeat: -1 });
    this.roule = this.tweens.add({
      targets: c, x, duration: Math.abs(x - c.x) / vitesse * 1000, ease,
      onComplete: () => { secousse.stop(); c.y = SOL; if (ensuite) ensuite(); },
    });
  }

  // La marche de Rémi : marche1, marche2… en boucle
  marche(oui) {
    if (this.horlogeMarche) { this.horlogeMarche.remove(); this.horlogeMarche = null; }
    if (!oui) { this.poser(this.tireur, 'face'); return; }
    let n = 0, nb = 0; while (this.textures.exists(TIREUR + '-marche' + (nb + 1))) nb++;
    this.poser(this.tireur, 'marche1');
    this.horlogeMarche = this.time.addEvent({ delay: DUREE_PAS, loop: true, callback: () => { n = (n + 1) % nb; this.poser(this.tireur, 'marche' + (n + 1)); } });
  }

  // L'échauffement sur le plateau, chacun son tour de mouvements
  echauffement() {
    let pas = 0;
    this.time.addEvent({
      delay: TEMPO, loop: true, callback: () => {
        pas++;
        this.plateau.forEach((p) => {
          const liste = MOUVEMENTS[p.nom] || ['face', 'saut'];
          const m = liste[pas % liste.length];
          if (m === 'saut') {
            this.poser(p, 'bravo');
            this.tweens.add({ targets: p, y: p.y0 - 22, duration: TEMPO * 0.4, yoyo: true, ease: 'Quad.easeOut' });
          } else this.poser(p, m);
        });
      },
    });
  }

  // ---------- La fin ----------
  terminer() {
    if (this.fini) return;
    this.fini = true;
    this.dessinerBarre(1);
    this.horlogeTexte.remove();
    this.texteHaut.setText(TEXTE_FIN).setColor('#5a9e12').setFontSize(46);
    this.tweens.add({ targets: this.texteHaut, scale: 1.12, duration: 260, yoyo: true, repeat: 1, ease: 'Quad.easeOut' });
    this.time.delayedCall(1500, () => this.allerA(PAGE_SUIVANTE));
  }

  creerBoutonPasser() {
    const b = this.add.text(LARGEUR - 24, HAUTEUR - 22, 'Passer  ▶', { fontFamily: POLICE, fontStyle: '600', fontSize: '22px', color: '#ffffff', backgroundColor: '#1f2d3dcc', padding: { x: 14, y: 6 }, resolution: 2 }).setOrigin(1, 1).setDepth(30);
    b.setInteractive({ useHandCursor: true });
    b.on('pointerover', () => b.setScale(1.06));
    b.on('pointerout', () => b.setScale(1));
    b.on('pointerdown', () => this.allerA(PAGE_SUIVANTE));
    this.input.keyboard.on('keydown-ENTER', () => this.allerA(PAGE_SUIVANTE));
  }

  // ---------- Les petits outils ----------
  // Toutes les poses de profil sont à l'échelle de la marche (comme dans les niveaux)
  poser(p, pose) {
    let cle = p.nom + '-' + pose;
    if (!this.textures.exists(cle)) cle = p.nom + '-face';
    p.setTexture(cle);
    const ref = cle.endsWith('-face') ? p.height : this.textures.get(p.nom + '-marche1').getSourceImage().height;
    p.setScale(p.taille / ref);
  }

  bulle(perso, texte, duree) {
    const t = this.add.text(0, 0, texte, { fontFamily: POLICE, fontSize: '22px', color: '#222222', align: 'center', wordWrap: { width: 260 }, resolution: 2 }).setOrigin(0.5);
    const l = t.width + 30, h = t.height + 20;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.97).lineStyle(3, 0x333333, 1);
    g.fillRoundedRect(-l / 2, -h / 2, l, h, 14).strokeRoundedRect(-l / 2, -h / 2, l, h, 14);
    g.fillTriangle(-12, h / 2 - 2, 12, h / 2 - 2, -4, h / 2 + 14).lineBetween(-12, h / 2, -4, h / 2 + 14).lineBetween(12, h / 2, -4, h / 2 + 14);
    // La bulle suit le convoi : elle est posée dans le même conteneur
    const b = this.add.container(perso.x + 20, perso.y - perso.taille - h / 2 - 12, [g, t]);
    this.convoi.add(b);
    b.setScale(0.6); this.tweens.add({ targets: b, scale: 1, duration: 160, ease: 'Back.easeOut' });
    this.time.delayedCall(duree, () => { if (b.active) this.tweens.add({ targets: b, alpha: 0, duration: 250, onComplete: () => b.destroy() }); });
  }

  allerA(page) {
    if (this.partiEnFin) return;
    this.partiEnFin = true;
    this.cameras.main.fadeOut(500, 255, 255, 255);
    this.time.delayedCall(550, () => { window.location.href = page; });
  }
}

window.JEU = new Phaser.Game({
  type: location.search.includes('canvas') ? Phaser.CANVAS : Phaser.AUTO,   // ?canvas = mode de secours sans WebGL
  parent: 'jeu',
  width: LARGEUR,
  height: HAUTEUR,
  backgroundColor: '#ffffff',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: Echauffement,
});
