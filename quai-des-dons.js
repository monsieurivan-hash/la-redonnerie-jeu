// ====== LE QUAI DES DONS : le choix du niveau (d'après le croquis « Tableau 2 » d'Yvan, 9 octobre) ======
// ====== RÉGLAGES (à modifier ici) ======
const LARGEUR = 1376;
const HAUTEUR = 768;

const TITRE = 'Qui dit dons, dit tri !';
const INTRO = 'La partie va commencer : sélectionne 1 des 4 niveaux pour débuter le jeu.';
// Quand des niveaux ont déjà été joués (dans le jeu complet, lancé par les-coulisses-du-tri.html)
const INTRO_EN_COURS = '{qui} déjà {points} points : choisis un autre niveau !';
const INTRO_FINIE = 'Bravo{prenom} : tous les niveaux sont joués !';
const PAGE_CERTIFICAT = 'certificat.html';
const TON_ROLE = 'Aider et accompagner les valoristes et les bénévoles afin de placer les objets dans les bons bacs de tri, dans les bonnes directions (boutique, recyclage, non valorisable).';

// Les 4 niveaux. page = la page qui s'ouvre au clic ('' = niveau en chantier)
const NIVEAUX = [
  { titre: 'Les incontournables', sousTitre: 'Les grands bacs', image: 'bac', page: 'niveau1.html' },
  { titre: 'Les ODI\nLes ODP', sousTitre: 'Les petites caisses grises', image: 'caisse', page: 'niveau2.html',
    note: 'ODI : objets donnés identifiés\nODP : objets donnés particuliers' },
  { titre: 'Tri : les bons choix', sousTitre: 'Bénévoles et valoristes en action', image: 'chariot', page: 'niveau3.html' },
  { titre: 'Le quiz', sousTitre: 'De La Redonnerie', image: 'quiz', page: 'quiz.html' },
];

// Le personnage en bas à droite
const PERSONNAGE = 'jeannine-face';   // Jeannine (anciennement « fille3 »)
const TAILLE_PERSONNAGE = 400;   // hauteur en pixels

// Le bandeau « flash info » : les chiffres qui défilent (avec leur source)
const FLASH_INFO = [
  'En France, chaque habitant produit 559 kg de déchets ménagers par an (ADEME, 2023)',
  'Objectif de la loi AGEC : descendre à 502 kg par habitant en 2030',
  '16 % des déchets ménagers sont encore enfouis (INSEE, 2021)',
  'En Ille-et-Vilaine : 480 kg de déchets par habitant, l\'un des chiffres les plus bas de Bretagne (INSEE, 2021)',
  'Dans les ressourceries du réseau national, 44 % de ce qui est collecté est réemployé (2022)',
  'Et 50 % est recyclé ou confié aux filières des éco-organismes (2022)',
  'À La Redonnerie, un bac de livres plein dépasse souvent 250 kilos !',
];
const VITESSE_FLASH = 90;        // pixels par seconde
const HAUTEUR_FLASH = 40;

// Le papillon
const TAILLE_PAPILLON = 0.3;
const VITESSE_PAPILLON = 110;
const BATTEMENT = 160;

const VERT = 0x80cc29, JAUNE = 0xf9aa25, TURQUOISE = 0x00939d, ORANGE = 0xf46a26, ROUGE = 0xe53935;
const COULEURS_NIVEAUX = [TURQUOISE, JAUNE, VERT, ORANGE];
const web = (c) => '#' + c.toString(16).padStart(6, '0');

// Le nom d'un niveau dans la partie : sa page sans « .html » (ex. 'niveau1')
const idNiveau = (n) => n.page.replace('.html', '');

class QuaiDesDons extends Phaser.Scene {
  constructor() { super('QuaiDesDons'); }

  preload() {
    this.load.image('fond', 'assets/decors/quai-fond.jpg');
    this.load.image('papillon', 'assets/charte/papillon.png');
    this.load.image('perso', 'assets/personnages/' + PERSONNAGE + '.png');
    this.load.image('bac', 'assets/bacs/bac-jouets.png');
    this.load.image('caisse', 'assets/caisses/caisse-objets-particuliers.png');
    this.load.image('chariot', 'assets/chariots/chariot-petit-34.png');
  }

  async create() {
    try {
      await document.fonts.load('600 40px Atma');
      await document.fonts.load('30px "Barlow Semi Condensed"');
    } catch (e) { /* police de secours */ }

    this.cameras.main.fadeIn(500, 255, 255, 255);
    // La partie en cours (gardée par la page-cadre) ; null si la page est ouverte seule
    this.cadre = (window.parent !== window && window.parent.partie) ? window.parent : null;
    this.partie = this.cadre ? this.cadre.partie : null;
    const jouables = NIVEAUX.filter(n => n.page);
    this.toutFini = !!this.partie && jouables.every(n => this.partie.fait(idNiveau(n)));

    // 1. Le décor flouté
    this.add.image(LARGEUR / 2, HAUTEUR / 2, 'fond').setDisplaySize(LARGEUR, HAUTEUR);

    // 2. Le titre dans son cartouche
    const titre = this.add.text(LARGEUR / 2 - 60, 62, TITRE, { fontFamily: 'Atma', fontStyle: '600', fontSize: '58px', color: web(TURQUOISE) }).setOrigin(0.5).setDepth(3);
    const g = this.add.graphics().setDepth(2);
    const lt = titre.width + 80, ht = 92;
    g.fillStyle(0x000000, 0.2).fillRoundedRect(titre.x - lt / 2 + 4, titre.y - ht / 2 + 6, lt, ht, 46);
    g.fillStyle(0xffffff, 0.95).fillRoundedRect(titre.x - lt / 2, titre.y - ht / 2, lt, ht, 46);
    g.lineStyle(6, ORANGE, 1).strokeRoundedRect(titre.x - lt / 2, titre.y - ht / 2, lt, ht, 46);

    // 3. Les boutons du haut : retour à l'accueil, et le son
    this.creerPetitBouton(78, 62, '◀ Accueil', () => this.allerA('accueil-proposition.html'));
    this.creerBoutonSon(LARGEUR - 70, 62, 36);

    // 4. Le texte d'introduction, avec « Ton rôle »
    this.creerIntro();

    // 5. Les 4 niveaux
    NIVEAUX.forEach((n, i) => this.creerCarte(n, i));

    // 6. Le personnage en bas à droite
    this.creerPersonnage();

    // 7. Le bandeau flash info, et le papillon
    this.creerFlashInfo();
    this.creerPapillon();

    // 8. Au premier passage : on demande le prénom (il sera écrit sur le certificat)
    if (this.partie && !this.partie.prenomDemande) this.cadre.demanderPrenom(() => this.scene.restart());
  }

  // ----- Le texte d'introduction -----
  creerIntro() {
    const x = 70, y = 128, l = 1030;
    // Le texte change quand des niveaux ont déjà été joués
    let texte = INTRO;
    const p = this.partie;
    if (p && this.toutFini) texte = INTRO_FINIE.replace('{prenom}', p.prenom ? ' ' + p.prenom : '');
    else if (p && Object.keys(p.niveaux).length) texte = INTRO_EN_COURS.replace('{qui}', p.prenom ? p.prenom + ', tu as' : 'Tu as').replace('{points}', p.total());
    const intro = this.add.text(x + 24, y + 16, texte, { fontFamily: 'Atma', fontStyle: '600', fontSize: '25px', color: '#222222' }).setDepth(3);
    if (this.toutFini) {
      const b = this.creerPetitBouton(x + l - 170, y + 30, 'Voir mon certificat  ▶', () => this.allerA(PAGE_CERTIFICAT), ORANGE, 26);
      this.tweens.add({ targets: b, scale: 1.08, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    const pastille = this.add.text(x + 24, y + 62, 'TON RÔLE', { fontFamily: 'Atma', fontStyle: '600', fontSize: '22px', color: '#ffffff', backgroundColor: web(ORANGE), padding: { x: 12, y: 4 } }).setDepth(3);
    const role = this.add.text(x + 24 + pastille.width + 14, y + 62, TON_ROLE, { fontFamily: 'Atma', fontSize: '22px', color: '#333333', wordWrap: { width: l - pastille.width - 70 }, lineSpacing: 2 }).setDepth(3);
    const h = role.y + role.height - y + 16;
    const g = this.add.graphics().setDepth(2);
    g.fillStyle(0xffffff, 0.9).fillRoundedRect(x, y, l, h, 18);
    this.basIntro = y + h;
  }

  // ----- Une carte de niveau -----
  creerCarte(niveau, i) {
    const l = 505, h = 200, ecart = 20;
    const x0 = 70 + (i % 2) * (l + ecart);
    const y0 = this.basIntro + 22 + Math.floor(i / 2) * (h + ecart);
    const couleur = COULEURS_NIVEAUX[i];
    const carte = this.add.container(x0 + l / 2, y0 + h / 2).setDepth(4);

    const fond = this.add.graphics();
    fond.fillStyle(0x000000, 0.22).fillRoundedRect(-l / 2 + 5, -h / 2 + 7, l, h, 22);
    fond.fillStyle(0xffffff, 0.96).fillRoundedRect(-l / 2, -h / 2, l, h, 22);
    fond.lineStyle(6, couleur, 1).strokeRoundedRect(-l / 2, -h / 2, l, h, 22);
    carte.add(fond);

    // Le numéro dans une pastille
    const rond = this.add.circle(-l / 2 + 46, -h / 2 + 46, 28, couleur);
    const num = this.add.text(rond.x, rond.y, String(i + 1), { fontFamily: 'Atma', fontStyle: '600', fontSize: '36px', color: '#ffffff' }).setOrigin(0.5);
    carte.add([rond, num]);

    // Le titre et le sous-titre
    const tTitre = this.add.text(-l / 2 + 88, -h / 2 + 22, niveau.titre, { fontFamily: 'Atma', fontStyle: '600', fontSize: '34px', color: '#1f2d3d', wordWrap: { width: 270 } });
    const tSous = this.add.text(-l / 2 + 88, tTitre.y + tTitre.height + 4, niveau.sousTitre, { fontFamily: 'Atma', fontStyle: '600', fontSize: '24px', color: web(i === 1 ? 0xd98a00 : couleur), wordWrap: { width: 270 } });
    carte.add([tTitre, tSous]);
    if (niveau.note) {
      carte.add(this.add.text(-l / 2 + 24, h / 2 - 14, niveau.note, { fontFamily: 'Barlow Semi Condensed', fontSize: '17px', color: '#666666' }).setOrigin(0, 1));
    }

    // L'illustration, à droite
    const xImg = l / 2 - 85;
    if (niveau.image === 'quiz') {
      const bulle = this.add.circle(xImg, 6, 62, couleur);
      const q = this.add.text(xImg, 6, '?', { fontFamily: 'Atma', fontStyle: '600', fontSize: '96px', color: '#ffffff' }).setOrigin(0.5);
      carte.add([bulle, q]);
      this.tweens.add({ targets: q, angle: { from: -10, to: 10 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else {
      const img = this.add.image(xImg, 8, niveau.image);
      img.setScale(Math.min(150 / img.width, 150 / img.height));
      carte.add(img);
    }

    // « En chantier » pour les niveaux pas encore prêts
    if (!niveau.page) {
      const ruban = this.add.text(l / 2 - 12, -h / 2 - 12, '🚧 En chantier', { fontFamily: 'Atma', fontStyle: '600', fontSize: '19px', color: '#1f1f1f', backgroundColor: '#f9d71c', padding: { x: 10, y: 3 } }).setOrigin(1, 0).setAngle(4);
      carte.add(ruban);
    }

    // Un niveau déjà joué : la carte pâlit, un tampon vert donne le score, et on ne peut plus le choisir
    const fait = this.partie && niveau.page && this.partie.fait(idNiveau(niveau));
    if (fait) {
      const r = this.partie.niveaux[idNiveau(niveau)];
      const voile = this.add.graphics();
      voile.fillStyle(0xffffff, 0.6).fillRoundedRect(-l / 2, -h / 2, l, h, 22);
      const tampon = this.add.text(30, 4, '✔ Joué · ' + r.score + ' / ' + r.max + ' pts', { fontFamily: 'Atma', fontStyle: '600', fontSize: '30px', color: '#ffffff', backgroundColor: web(VERT), padding: { x: 16, y: 6 } }).setOrigin(0.5).setAngle(-6);
      carte.add([voile, tampon]);
    }

    // Le clic
    carte.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-l / 2, -h / 2, l, h), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: !fait });
    carte.on('pointerover', () => { if (!fait) this.tweens.add({ targets: carte, scale: 1.04, duration: 120 }); });
    carte.on('pointerout', () => this.tweens.add({ targets: carte, scale: 1, duration: 120 }));
    carte.on('pointerdown', () => {
      if (this.panneauOuvert) return;
      if (fait) { this.dire(this.toutFini ? 'Ton certificat t\'attend !' : 'Celui-là, tu l\'as déjà joué : choisis-en un autre !'); return; }
      if (niveau.page) this.allerA(niveau.page);
      else this.enChantier(i + 1, niveau);
    });
  }

  // ----- La page « en construction » -----
  enChantier(numero, niveau) {
    this.panneauOuvert = true;
    const voile = this.add.rectangle(LARGEUR / 2, HAUTEUR / 2, LARGEUR, HAUTEUR, 0x000000, 0.55).setDepth(40).setInteractive();
    const l = 720, h = 330, x = LARGEUR / 2, y = HAUTEUR / 2 - 20;
    const g = this.add.graphics().setDepth(41);
    g.fillStyle(0xffffff, 1).fillRoundedRect(x - l / 2, y - h / 2, l, h, 24);
    // La bande de chantier jaune et noire (des bandes noires penchées sur fond jaune)
    const gauche = x - l / 2 + 24, droite = x + l / 2 - 24, haut = y - h / 2 + 24, bas = haut + 40;
    g.fillStyle(0xf9d71c, 1).fillRect(gauche, haut, droite - gauche, 40);
    g.fillStyle(0x1f1f1f, 1);
    for (let bx = gauche + 10; bx + 40 <= droite; bx += 44) {
      g.fillPoints([{ x: bx, y: bas }, { x: bx + 18, y: bas }, { x: bx + 40, y: haut }, { x: bx + 22, y: haut }], true);
    }
    const textes = [
      this.add.text(x, y - h / 2 + 108, 'En chantier !', { fontFamily: 'Atma', fontStyle: '600', fontSize: '46px', color: web(ORANGE) }).setOrigin(0.5),
      this.add.text(x, y + 20, 'Le niveau ' + numero + ' « ' + niveau.titre.replace('\n', ' · ') + ' » est en cours de fabrication.\nLes valoristes y travaillent : reviens bientôt !', { fontFamily: 'Atma', fontSize: '25px', color: '#333333', align: 'center', lineSpacing: 6 }).setOrigin(0.5),
    ];
    textes.forEach(t => t.setDepth(42));
    const bouton = this.creerPetitBouton(x, y + h / 2 - 50, '◀ Retour au Quai des Dons', () => {
      [voile, g, bouton, ...textes].forEach(o => o.destroy());
      this.panneauOuvert = false;
    }, TURQUOISE, 26).setDepth(43);
  }

  // ----- Le personnage en bas à droite, qui respire et encourage -----
  creerPersonnage() {
    const perso = this.add.image(LARGEUR - 145, HAUTEUR - HAUTEUR_FLASH - 6, 'perso').setOrigin(0.5, 1).setDepth(5);
    const echelle = TAILLE_PERSONNAGE / perso.height;
    perso.setScale(echelle);
    this.tweens.add({ targets: perso, scaleY: echelle * 1.015, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const p = this.partie;
    const prenom = p && p.prenom ? ', ' + p.prenom : '';
    let phrases = ['À toi de jouer' + prenom + ' !', 'Choisis un niveau !', 'On commence par les grands bacs ?'];
    if (p && this.toutFini) phrases = ['Bravo' + prenom + ' !', 'Ton certificat t\'attend !'];
    else if (p && Object.keys(p.niveaux).length) phrases = ['Bien joué' + prenom + ' !', 'Choisis un autre niveau !'];
    this.perso = perso;
    let k = 0;
    const parler = (texteImpose) => {
      if (this.laBulle) this.laBulle.destroy();
      const t = this.add.text(0, 0, typeof texteImpose === 'string' ? texteImpose : phrases[k++ % phrases.length], { fontFamily: 'Atma', fontStyle: '600', fontSize: '22px', color: '#222222', align: 'center', wordWrap: { width: 190 } }).setOrigin(0.5);
      const lb = t.width + 26, hb = t.height + 18;
      const b = this.add.graphics();
      b.fillStyle(0xffffff, 0.97).lineStyle(3, 0x333333, 1);
      b.fillRoundedRect(-lb / 2, -hb / 2, lb, hb, 14).strokeRoundedRect(-lb / 2, -hb / 2, lb, hb, 14);
      b.fillTriangle(-8, hb / 2 - 2, 14, hb / 2 - 2, 10, hb / 2 + 16).lineBetween(-8, hb / 2, 10, hb / 2 + 16).lineBetween(14, hb / 2, 10, hb / 2 + 16);
      const bulle = this.add.container(perso.x - 30, perso.y - TAILLE_PERSONNAGE - hb / 2 - 4, [b, t]).setDepth(6).setScale(0.6);
      this.laBulle = bulle;
      this.tweens.add({ targets: bulle, scale: 1, duration: 180, ease: 'Back.easeOut' });
      this.time.delayedCall(3200, () => { if (bulle.active) this.tweens.add({ targets: bulle, alpha: 0, duration: 300, onComplete: () => bulle.destroy() }); });
    };
    this.dire = parler;
    this.time.delayedCall(1200, parler);
    this.time.addEvent({ delay: 7000, loop: true, callback: parler });
  }

  // ----- Le bandeau façon chaîne d'info -----
  creerFlashInfo() {
    const y = HAUTEUR - HAUTEUR_FLASH / 2;
    this.add.rectangle(LARGEUR / 2, y, LARGEUR, HAUTEUR_FLASH, 0x1f2d3d, 0.95).setDepth(20);
    const style = { fontFamily: 'Barlow Semi Condensed', fontSize: '23px', color: '#ffffff', fontStyle: 'bold' };
    const motif = FLASH_INFO.join('     ▪     ') + '     ▪     ';
    const copies = [this.add.text(0, y, motif, style).setOrigin(0, 0.5).setDepth(21)];
    const lm = copies[0].width;
    for (let i = 1; i < Math.ceil(LARGEUR / lm) + 1; i++) copies.push(this.add.text(i * lm, y, motif, style).setOrigin(0, 0.5).setDepth(21));
    this.tweens.addCounter({
      from: 0, to: lm, ease: 'Linear', repeat: -1, duration: lm / VITESSE_FLASH * 1000,
      onUpdate: (tw) => { const a = tw.getValue(); copies.forEach((c, i) => { c.x = i * lm - a + 190; }); },
    });
    // L'étiquette rouge « FLASH INFO » par-dessus, à gauche
    this.add.rectangle(95, y, 190, HAUTEUR_FLASH, ROUGE).setDepth(22);
    this.add.text(95, y, 'FLASH INFO', { fontFamily: 'Atma', fontStyle: '600', fontSize: '25px', color: '#ffffff' }).setOrigin(0.5).setDepth(23);
  }

  // ----- Petits outils -----
  creerPetitBouton(x, y, texte, action, couleur = 0x1f2d3d, taille = 22) {
    const t = this.add.text(0, 0, texte, { fontFamily: 'Atma', fontStyle: '600', fontSize: taille + 'px', color: '#ffffff' }).setOrigin(0.5);
    const l = t.width + 32, h = t.height + 14;
    const f = this.add.graphics();
    f.fillStyle(couleur, 0.9).fillRoundedRect(-l / 2, -h / 2, l, h, h / 2);
    const b = this.add.container(x, y, [f, t]).setDepth(10);
    b.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-l / 2, -h / 2, l, h), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    b.on('pointerover', () => b.setScale(1.06));
    b.on('pointerout', () => b.setScale(1));
    b.on('pointerdown', action);
    return b;
  }

  creerBoutonSon(x, y, rayon) {
    const rond = this.add.circle(x, y, rayon, 0xffffff).setStrokeStyle(5, TURQUOISE).setDepth(10);
    const d = this.add.graphics({ x: x - rayon * 0.08, y: y }).setDepth(11);
    d.setScale(rayon / 75);
    d.fillStyle(TURQUOISE, 1);
    d.fillRect(-30, -12, 16, 24);
    d.fillTriangle(-14, -12, 8, -30, 8, 30);
    d.fillTriangle(-14, -12, -14, 12, 8, 30);
    d.lineStyle(6, ORANGE, 1);
    d.beginPath(); d.arc(10, 0, 14, -0.9, 0.9); d.strokePath();
    d.beginPath(); d.arc(10, 0, 28, -0.9, 0.9); d.strokePath();
    // Le bouton marche : il coupe ou remet les sons du jeu.
    // La musique vit dans la page-cadre (les-coulisses-du-tri.html) ; si la page est ouverte seule, il n'y a pas de musique.
    const barre = this.add.graphics().setDepth(12);
    barre.lineStyle(rayon * 0.16, 0xe53935, 1).lineBetween(x - rayon * 0.62, y + rayon * 0.62, x + rayon * 0.62, y - rayon * 0.62);
    const cadre = (window.parent !== window && window.parent.musique) ? window.parent : null;
    barre.setVisible(!cadre || cadre.musique.coupee);
    rond.setInteractive({ useHandCursor: true });
    rond.on('pointerdown', () => { if (cadre) barre.setVisible(cadre.musique.basculer()); });
  }

  allerA(page) {
    this.cameras.main.fadeOut(400, 255, 255, 255);
    this.time.delayedCall(450, () => { window.location.href = page; });
  }

  creerPapillon() {
    const p = this.add.image(LARGEUR * 0.8, HAUTEUR * 0.3, 'papillon').setScale(TAILLE_PAPILLON).setDepth(30);
    this.papillon = p;
    this.tweens.add({ targets: p, scaleX: TAILLE_PAPILLON * 0.3, duration: BATTEMENT, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.volerAilleurs();
  }

  volerAilleurs() {
    const p = this.papillon;
    const x = Phaser.Math.Between(60, LARGEUR - 60), y = Phaser.Math.Between(60, HAUTEUR - 80);
    const cap = Phaser.Math.Angle.Between(p.x, p.y, x, y) + Math.PI / 2;
    this.tweens.add({ targets: p, rotation: Phaser.Math.Angle.RotateTo(p.rotation, cap, 10), duration: 300 });
    this.tweens.add({ targets: p, x, y, ease: 'Sine.easeInOut', duration: Phaser.Math.Distance.Between(p.x, p.y, x, y) / VITESSE_PAPILLON * 1000, onComplete: () => this.volerAilleurs() });
  }
}

window.JEU = new Phaser.Game({
  type: location.search.includes('canvas') ? Phaser.CANVAS : Phaser.AUTO,
  parent: 'jeu',
  width: LARGEUR,
  height: HAUTEUR,
  backgroundColor: '#ffffff',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: QuaiDesDons,
});
