// ====== NIVEAU 4 : LE BAC À QUIZ (d'après le croquis d'Yvan du 11 octobre 2026) ======
// 24 cartes posées dans l'entrepôt : un picto du jeu, un logo d'éco-organisme, le logo de La Redonnerie
// ou un papillon (la question papillon : sujet surprise, 20 points).
// Derrière chaque carte, une question et trois réponses au choix. 5 minutes pour en retourner le plus possible.
// Les questions sont dans quiz-donnees.js.
// ====== RÉGLAGES (à modifier ici) ======
const LARGEUR = 1376;
const HAUTEUR = 768;
const FOND = 'entrepot-stockage';     // le décor (assets/decors, sans .jpg)
const PAGE_RETOUR = 'quai-des-dons.html';
const ID_NIVEAU = 'quiz';             // pour la partie : un niveau joué ne se rejoue pas
const NOM_NIVEAU = 'Le bac à quiz';

const DUREE_QUIZ = 5 * 60;            // le compte à rebours, en secondes (5 minutes)
const CHRONO_PENDANT_EXPLICATION = false;   // false : le chrono s'arrête pendant qu'on lit l'explication
const ALERTE_CHRONO = 60;             // le chrono passe à l'orange (et Goudroune prévient) à 1 minute
const MELANGER_CARTES = true;         // true : les cartes changent de place à chaque partie
const POINTS_FAUX = 0;                // les points d'une mauvaise réponse (les bonnes : voir FAMILLES_QUIZ)

// La grille des cartes : 6 colonnes × 4 lignes
const COLONNES = 6, LIGNES = 4;
const X_GRILLE = 24, Y_GRILLE = 92;
const L_CARTE = 128, H_CARTE = 136, ECART = 12;

// Goudroune, à côté du panneau « C'est quoi ? »
const X_GOUDROUNE = 1225;
const SOL = 758;
const TAILLE_PERSO = 380;
const VITESSE_MARCHE = 340;
const DUREE_POSE = 170;
const POSES_GOUDROUNE = ['face', 'marche1', 'marche2', 'marche3', 'marche4', 'marche5', 'propose', 'bravo'];

// Le panneau « C'est quoi ? », en haut à droite
const X_PANNEAU = 880, Y_PANNEAU = 88, L_PANNEAU = 476;

const VERT = 0x80cc29, JAUNE = 0xf9aa25, TURQUOISE = 0x00939d, ORANGE = 0xf46a26, ROUGE = 0xe53935;
const VERT_FONCE = 0x5a9e12;
const POLICE = 'Atma, sans-serif';
// Les sons choisis par Yvan (13 octobre) : le nom dans le jeu → le fichier dans assets/sons
const SONS = { reussite: 'bonne-reponse', erreur: 'mauvaise-reponse', bravo: 'niveau-complet', chrono: 'chrono-carte' };

const web = (c) => '#' + c.toString(16).padStart(6, '0');
const mmss = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

class Quiz extends Phaser.Scene {
  constructor() { super('Quiz'); }

  preload() {
    for (const son in SONS) this.load.audio(son, ['assets/sons/' + SONS[son] + '.ogg', 'assets/sons/' + SONS[son] + '.mp3']);
    this.load.image('fond', 'assets/decors/' + FOND + '.jpg');
    for (const id in CARTES_QUIZ) this.load.image(CARTES_QUIZ[id].image, 'assets/pictogrammes/quiz/' + CARTES_QUIZ[id].image + '.png');
    for (const p of POSES_GOUDROUNE) this.load.image('goudroune-' + p, 'assets/personnages/goudroune-' + p + '.png');
  }

  async create() {
    try { await document.fonts.load('600 24px Atma'); await document.fonts.load('22px "Barlow Semi Condensed"'); } catch (e) { /* police de secours */ }
    this.cameras.main.fadeIn(400, 255, 255, 255);
    this.add.image(LARGEUR / 2, HAUTEUR / 2, 'fond').setDisplaySize(LARGEUR, HAUTEUR);

    this.score = 0;
    this.reste = DUREE_QUIZ;
    this.chronoEnMarche = false;
    this.repondues = [];          // { q, juste, points, max }
    this.pause = true;
    this.fini = false;
    this.laQuestion = null;
    this.laBulle = null;
    if (this.sonChrono) this.sonChrono.destroy();   // (quand on rejoue)
    this.sonChrono = null;

    this.creerBandeau();
    this.creerGrille();
    this.creerPanneauLegende();
    this.creerGoudroune();
    this.creerAide();
    this.majBandeau();
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.tictac() });
    this.time.addEvent({ delay: 450, loop: true, callback: () => this.scintiller() });
    // Les touches 1, 2, 3 (ou A, B, C) pour répondre
    this.input.keyboard.on('keydown', (e) => {
      const i = { '1': 0, '2': 1, '3': 2, 'a': 0, 'b': 1, 'c': 2, '&': 0, 'é': 1, '"': 2 }[e.key.toLowerCase()];
      if (i !== undefined && this.laQuestion && !this.laQuestion.repondu) this.repondre(i);
      if ((e.key === 'Enter' || e.key === ' ') && this.laQuestion && this.laQuestion.repondu) this.fermerQuestion();
    });
    this.ecranIntro();
  }

  // ---------- La grille des 24 cartes ----------

  creerGrille() {
    let questions = this.tirage();
    if (MELANGER_CARTES) questions = Phaser.Utils.Array.Shuffle(questions);
    this.cartes = questions.map((q, i) => {
      const x = X_GRILLE + (i % COLONNES) * (L_CARTE + ECART) + L_CARTE / 2;
      const y = Y_GRILLE + Math.floor(i / COLONNES) * (H_CARTE + ECART) + H_CARTE / 2;
      return this.creerCarte(q, Math.round(x), Math.round(y));
    });
  }

  // Le tirage dans la banque : pour chaque carte, on pioche au hasard le nombre de questions
  // prévu dans QUESTIONS_PAR_CARTE (quiz-donnees.js). Le jeu n'a pas de mémoire : une question peut revenir.
  tirage() {
    let choisies = [];
    for (const carte in QUESTIONS_PAR_CARTE) {
      const banque = Phaser.Utils.Array.Shuffle(QUESTIONS_QUIZ.filter(q => q.carte === carte));
      choisies = choisies.concat(banque.slice(0, QUESTIONS_PAR_CARTE[carte]));
    }
    return choisies.slice(0, COLONNES * LIGNES);
  }

  creerCarte(q, x, y) {
    const c = CARTES_QUIZ[q.carte], fam = FAMILLES_QUIZ[c.famille];
    const l = L_CARTE, h = H_CARTE;
    // Le recto : le picto ou le logo, et son nom
    const fond = this.add.graphics();
    fond.fillStyle(0x000000, 0.28).fillRoundedRect(-l / 2 + 3, -h / 2 + 5, l, h, 14);
    fond.fillStyle(c.famille === 'papillon' ? 0xfff4e8 : 0xffffff, 1).fillRoundedRect(-l / 2, -h / 2, l, h, 14);
    fond.lineStyle(5, fam.couleur, 1).strokeRoundedRect(-l / 2 + 2.5, -h / 2 + 2.5, l - 5, h - 5, 12);
    const im = this.add.image(0, -14, c.image);
    im.setScale(Math.min((l - 26) / im.width, 78 / im.height));
    const nom = this.add.text(0, h / 2 - 20, c.nom, { fontFamily: POLICE, fontSize: '16px', color: '#1f2d3d', fontStyle: 'bold', align: 'center', resolution: 2 }).setOrigin(0.5);
    let taille = 16; while (nom.width > l - 14 && taille > 11) nom.setFontSize(--taille);
    const corps = this.add.container(0, 0, [fond, im, nom]);
    const carte = this.add.container(x, y, [corps]).setDepth(4);
    Object.assign(carte, { q, corps, fam, fini: false, xDepart: x, yDepart: y });
    // Au repos, la carte « respire » doucement
    carte.respire = this.tweens.add({ targets: corps, scale: 1.035, duration: 1300 + Math.random() * 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: Math.random() * 1500 });
    carte.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-l / 2, -h / 2, l, h), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    carte.on('pointerover', () => { if (!carte.fini && !this.pause) { carte.setScale(1.08); carte.setDepth(5); } });
    carte.on('pointerout', () => { carte.setScale(1); carte.setDepth(4); });
    carte.on('pointerdown', () => this.retourner(carte));
    return carte;
  }

  // Une petite étincelle sur une carte pas encore retournée
  scintiller() {
    const libres = (this.cartes || []).filter(c => !c.fini);
    if (!libres.length || this.fini) return;
    const c = Phaser.Utils.Array.GetRandom(libres);
    const x = c.x + Phaser.Math.Between(-L_CARTE / 2 + 12, L_CARTE / 2 - 12);
    const y = c.y + Phaser.Math.Between(-H_CARTE / 2 + 12, H_CARTE / 2 - 30);
    const e = this.add.text(x, y, '✦', { fontFamily: 'sans-serif', fontSize: '26px', color: Phaser.Utils.Array.GetRandom(['#ffffff', '#f9aa25', '#80cc29']), stroke: '#ffffff', strokeThickness: 2 }).setOrigin(0.5).setDepth(6).setScale(0);
    this.tweens.add({ targets: e, scale: 1, angle: 90, duration: 380, yoyo: true, ease: 'Sine.easeInOut', onComplete: () => e.destroy() });
  }

  // ---------- Retourner une carte ----------

  retourner(carte) {
    if (carte.fini || this.pause || this.fini || this.laQuestion) return;
    this.pause = true;
    carte.fini = true;
    carte.setScale(1).setDepth(4);
    carte.disableInteractive();
    carte.respire.stop(); carte.corps.setScale(1);
    this.cacherAide();
    // La carte se retourne (elle s'aplatit, puis la question s'ouvre en grand)
    this.tweens.add({
      targets: carte, scaleX: 0, duration: 160, ease: 'Quad.easeIn',
      onComplete: () => { this.ouvrirQuestion(carte); },
    });
  }

  ouvrirQuestion(carte) {
    const q = carte.q, c = CARTES_QUIZ[q.carte], fam = carte.fam;
    const L = 820, xc = X_GRILLE + (COLONNES * (L_CARTE + ECART) - ECART) / 2;
    const voile = this.add.rectangle(LARGEUR / 2, HAUTEUR / 2, LARGEUR, HAUTEUR, 0x000000, 0.35).setDepth(29).setInteractive();
    const morceaux = [];
    const g = this.add.graphics();
    morceaux.push(g);
    // L'en-tête : la carte et ses points
    const titre = c.famille === 'papillon' ? 'La question papillon !' : c.nom;
    const tTitre = this.add.text(-L / 2 + 92, 32, titre, { fontFamily: POLICE, fontSize: '28px', color: '#ffffff', fontStyle: 'bold', resolution: 2 }).setOrigin(0, 0.5);
    const tPoints = this.add.text(L / 2 - 22, 32, fam.points + ' points', { fontFamily: POLICE, fontSize: '22px', color: '#ffffff', fontStyle: 'bold', resolution: 2 }).setOrigin(1, 0.5);
    const rond = this.add.circle(-L / 2 + 50, 34, 38, 0xffffff).setStrokeStyle(4, fam.couleur);
    const im = this.add.image(-L / 2 + 50, 34, c.image);
    im.setScale(Math.min(56 / im.width, 50 / im.height));
    morceaux.push(tTitre, tPoints, rond, im);
    // La question
    const tQ = this.add.text(0, 90, q.question, { fontFamily: POLICE, fontSize: '28px', color: '#1f2d3d', fontStyle: 'bold', align: 'center', wordWrap: { width: L - 70 }, lineSpacing: 2, resolution: 2 }).setOrigin(0.5, 0);
    morceaux.push(tQ);
    // Les trois réponses, mélangées
    const reponses = Phaser.Utils.Array.Shuffle([{ texte: q.bonne, juste: true }, { texte: q.pieges[0], juste: false }, { texte: q.pieges[1], juste: false }]);
    let y = 90 + tQ.height + 24;
    const boutons = reponses.map((r, i) => {
      const b = this.creerReponse(r, i, y, L - 80);
      y += b.h + 12;
      morceaux.push(b);
      return b;
    });
    // L'explication (cachée jusqu'à la réponse)
    const yExp = y + 8;
    const tExp = this.add.text(0, yExp + 14, q.explication, { fontFamily: POLICE, fontSize: '21px', color: '#222222', align: 'center', wordWrap: { width: L - 110 }, lineSpacing: 2, resolution: 2 }).setOrigin(0.5, 0).setAlpha(0);
    const gExp = this.add.graphics().setAlpha(0);
    gExp.fillStyle(0xf3f6f8, 1).fillRoundedRect(-L / 2 + 30, yExp, L - 60, tExp.height + 28, 14);
    morceaux.push(gExp, tExp);
    const H1 = y + 14, H2 = yExp + tExp.height + 28 + 92;
    const dessiner = (H) => {
      g.clear();
      g.fillStyle(0x000000, 0.28).fillRoundedRect(-L / 2 + 5, 7, L, H, 22);
      g.fillStyle(0xffffff, 1).fillRoundedRect(-L / 2, 0, L, H, 22);
      g.fillStyle(fam.couleur, 1).fillRoundedRect(-L / 2, 0, L, 66, { tl: 22, tr: 22, bl: 0, br: 0 });
    };
    dessiner(H1);
    const yHaut = Math.round(Math.max(76, (HAUTEUR - H2) / 2));
    const boite = this.add.container(xc, yHaut, morceaux).setDepth(30);
    // La boîte s'ouvre depuis la place de la carte
    boite.setScale(0.15).setPosition(carte.x, carte.y - 20);
    this.tweens.add({ targets: boite, x: xc, y: yHaut, scale: 1, duration: 280, ease: 'Back.easeOut' });
    this.laQuestion = { carte, boite, voile, boutons, reponses, dessiner, H2, gExp, tExp, yBouton: H2 - 46, repondu: false };
    this.poser('propose');
    this.bulle(c.famille === 'papillon' ? 'Une question papillon : 20 points !' : 'Lis bien les trois réponses…', 0);
    this.texteConsigne.setText('Choisis la bonne réponse');
    this.pause = false;
    this.chronoEnMarche = true;
  }

  creerReponse(r, i, y, l) {
    const lettre = ['A', 'B', 'C'][i];
    const t = this.add.text(-l / 2 + 66, 0, r.texte, { fontFamily: POLICE, fontSize: '22px', color: '#1f2d3d', wordWrap: { width: l - 90 }, resolution: 2 }).setOrigin(0, 0.5);
    const h = Math.max(60, t.height + 22);
    t.y = h / 2;
    const fond = this.add.graphics();
    const dessiner = (couleurFond, couleurBord) => {
      fond.clear();
      fond.fillStyle(couleurFond, 1).fillRoundedRect(-l / 2, 0, l, h, 14);
      fond.lineStyle(3, couleurBord, 1).strokeRoundedRect(-l / 2, 0, l, h, 14);
    };
    dessiner(0xffffff, 0xc9d2da);
    const pastille = this.add.circle(-l / 2 + 32, h / 2, 19, TURQUOISE);
    const tl = this.add.text(-l / 2 + 32, h / 2, lettre, { fontFamily: POLICE, fontSize: '22px', color: '#ffffff', fontStyle: 'bold', resolution: 2 }).setOrigin(0.5);
    const b = this.add.container(0, Math.round(y), [fond, pastille, tl, t]);
    Object.assign(b, { h, l, dessiner, pastille, tl, t, juste: r.juste });
    b.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-l / 2, 0, l, h), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    b.on('pointerover', () => { if (this.laQuestion && !this.laQuestion.repondu) dessiner(0xeef9fa, TURQUOISE); });
    b.on('pointerout', () => { if (this.laQuestion && !this.laQuestion.repondu) dessiner(0xffffff, 0xc9d2da); });
    b.on('pointerdown', () => this.repondre(i));
    return b;
  }

  // ---------- La réponse ----------

  repondre(i) {
    const Q = this.laQuestion;
    if (!Q || Q.repondu || this.fini) return;
    Q.repondu = true;
    if (!CHRONO_PENDANT_EXPLICATION) this.chronoEnMarche = false;
    const choisi = Q.boutons[i];
    const juste = choisi.juste;
    const fam = Q.carte.fam;
    const points = juste ? fam.points : POINTS_FAUX;
    this.score += points;
    this.repondues.push({ q: Q.carte.q, juste, points, max: fam.points });
    // Les couleurs : la bonne réponse en vert, la mauvaise choisie en rouge, les autres pâlissent
    for (const b of Q.boutons) {
      b.disableInteractive();
      if (b.juste) { b.dessiner(0xeaf7dc, VERT_FONCE); b.pastille.setFillStyle(VERT_FONCE); b.tl.setText('✔'); b.t.setFontStyle('bold'); }
      else if (b === choisi) { b.dessiner(0xfde8e8, ROUGE); b.pastille.setFillStyle(ROUGE); b.tl.setText('✘'); }
      else b.setAlpha(0.45);
    }
    this.tweens.add({ targets: juste ? choisi : Q.boutons.find(b => b.juste), scale: 1.03, duration: 140, yoyo: true });
    // L'explication apparaît, et le bouton pour continuer
    Q.dessiner(Q.H2);
    this.tweens.add({ targets: [Q.gExp, Q.tExp], alpha: 1, duration: 250 });
    const titreRes = juste ? (fam.points > 10 ? 'Bravo ! +' + points + ' points papillon' : 'Bonne réponse ! +' + points) : 'Raté : la bonne réponse est en vert';
    const tRes = this.add.text(-Q.boutons[0].l / 2, Q.yBouton, titreRes, { fontFamily: POLICE, fontSize: '26px', color: juste ? web(VERT_FONCE) : web(ROUGE), fontStyle: 'bold', resolution: 2 }).setOrigin(0, 0.5);
    Q.boite.add(tRes);
    const bouton = this.creerBouton(0, 0, 'Carte suivante  ▶', ORANGE, () => this.fermerQuestion());
    bouton.setPosition(Q.boite.x + Q.boutons[0].l / 2 - bouton.largeur / 2, Q.boite.y + Q.yBouton).setDepth(31);
    Q.bouton = bouton;
    this.majBandeau();
    if (juste) {
      this.jouer('reussite');
      this.poser('bravo');
      this.bulle(Phaser.Utils.Array.GetRandom(GOUDROUNE_BRAVO), 0);
      this.etoiles(Q.boite.x, Q.boite.y + Q.yBouton);
    } else {
      this.jouer('erreur');
      this.poser('face');
      this.bulle(Phaser.Utils.Array.GetRandom(GOUDROUNE_OUPS), 0);
    }
    this.texteConsigne.setText('Lis l\'explication' + (CHRONO_PENDANT_EXPLICATION ? '' : ' : le chrono attend !'));
  }

  fermerQuestion() {
    const Q = this.laQuestion;
    if (!Q || !Q.repondu) return;
    this.laQuestion = null;
    if (Q.bouton) Q.bouton.destroy();
    Q.voile.destroy();
    this.tweens.add({ targets: Q.boite, scale: 0.15, x: Q.carte.x, y: Q.carte.y, alpha: 0, duration: 220, ease: 'Quad.easeIn', onComplete: () => Q.boite.destroy() });
    const derniere = this.repondues[this.repondues.length - 1];
    this.montrerResultat(Q.carte, derniere);
    this.poser('face');
    if (this.cartes.every(c => c.fini)) { this.chronoEnMarche = false; this.time.delayedCall(900, () => this.bilan()); return; }
    this.bulle(Phaser.Utils.Array.GetRandom(GOUDROUNE_RELANCE), 2200);
    this.texteConsigne.setText('Retourne une autre carte');
    this.chronoEnMarche = true;
    this.pause = false;
  }

  // Le verso d'une carte jouée : ✔ ou ✘, et les points gagnés
  montrerResultat(carte, r) {
    carte.corps.removeAll(true);
    const l = L_CARTE, h = H_CARTE;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.2).fillRoundedRect(-l / 2 + 3, -h / 2 + 5, l, h, 14);
    g.fillStyle(r.juste ? 0xeaf7dc : 0xfdeaea, 0.95).fillRoundedRect(-l / 2, -h / 2, l, h, 14);
    g.lineStyle(4, r.juste ? VERT_FONCE : ROUGE, 1).strokeRoundedRect(-l / 2 + 2, -h / 2 + 2, l - 4, h - 4, 12);
    const signe = this.add.text(0, -16, r.juste ? '✔' : '✘', { fontFamily: 'sans-serif', fontSize: '64px', color: r.juste ? web(VERT_FONCE) : web(ROUGE), fontStyle: 'bold' }).setOrigin(0.5);
    const pts = this.add.text(0, h / 2 - 24, r.juste ? '+' + r.points : '0', { fontFamily: POLICE, fontSize: '22px', color: '#1f2d3d', fontStyle: 'bold', resolution: 2 }).setOrigin(0.5);
    const im = this.add.image(-l / 2 + 22, -h / 2 + 20, CARTES_QUIZ[carte.q.carte].image);
    im.setScale(Math.min(30 / im.width, 26 / im.height));
    carte.corps.add([g, signe, pts, im]);
    carte.setScale(0, 1);
    this.tweens.add({ targets: carte, scaleX: 1, duration: 200, ease: 'Quad.easeOut' });
  }

  // Le tic-tac du chrono : il tourne quand le chrono tourne, et se tait sinon (ou quand le son est coupé)
  update() {
    if (!this.cache.audio.exists('chrono')) return;
    const sons = (window.parent !== window && window.parent.sons) ? window.parent.sons : null;
    const doitJouer = this.chronoEnMarche && !this.fini && !(sons && sons.coupes());
    if (!this.sonChrono) this.sonChrono = this.sound.add('chrono', { loop: true, volume: sons ? sons.volume * (sons.parSon.chrono ?? 1) : 0.4 });
    if (doitJouer && !this.sonChrono.isPlaying) { if (this.sonChrono.isPaused) this.sonChrono.resume(); else this.sonChrono.play(); }
    else if (!doitJouer && this.sonChrono.isPlaying) this.sonChrono.pause();
  }

  // ---------- Le compte à rebours ----------

  tictac() {
    if (this.fini || !this.chronoEnMarche) return;
    this.reste = Math.max(0, this.reste - 1);
    this.majBandeau();
    if (this.reste === ALERTE_CHRONO) {
      this.bulle('Plus qu\'une minute !', 2200);
      this.tweens.add({ targets: this.texteChrono, scale: 1.25, duration: 200, yoyo: true, repeat: 2 });
    }
    if (this.reste <= 10 && this.reste > 0) this.tweens.add({ targets: this.texteChrono, scale: 1.2, duration: 150, yoyo: true });
    if (this.reste === 0) this.tempsEcoule();
  }

  tempsEcoule() {
    this.chronoEnMarche = false;
    this.pause = true;
    // Une question restée sans réponse ne compte pas : la carte redevient comme avant
    const Q = this.laQuestion;
    if (Q && !Q.repondu) {
      this.laQuestion = null;
      Q.voile.destroy(); Q.boite.destroy();
      Q.carte.fini = false;
      this.tweens.add({ targets: Q.carte, scaleX: 1, duration: 160 });
    } else if (Q) {
      this.laQuestion = null;
      if (Q.bouton) Q.bouton.destroy();
      Q.voile.destroy(); Q.boite.destroy();
      this.montrerResultat(Q.carte, this.repondues[this.repondues.length - 1]);
    }
    this.fini = true;
    this.poser('face');
    this.bulle('Temps écoulé !', 0);
    this.texteConsigne.setText('Temps écoulé !');
    this.time.delayedCall(1500, () => this.bilan());
  }

  // ---------- Le début et le bilan ----------

  ecranIntro() {
    const texte =
      'Derrière chacune des 24 cartes se cache une question.\n' +
      'Retourne-les et choisis la bonne réponse parmi les trois.\n\n' +
      'Bonne réponse : 10 points.  Question papillon : 20 points !\n' +
      'Tu as ' + Math.round(DUREE_QUIZ / 60) + ' minutes pour en retourner le plus possible.' +
      (CHRONO_PENDANT_EXPLICATION ? '' : '\nLe chrono s\'arrête pendant que tu lis l\'explication.');
    // Goudroune arrive pendant qu'on lit
    this.marcher(X_GOUDROUNE, () => this.bulle('Salut ! Moi, c\'est Goudroune.', 0));
    this.panneau('Le bac à quiz', texte, ORANGE, 'C\'est parti !', () => {
      this.pause = false;
      this.chronoEnMarche = true;     // le compte à rebours démarre
      this.bulle(GOUDROUNE_INTRO, 0);
      this.montrerAide();
      this.texteConsigne.setText('Retourne une carte');
    });
  }

  bilan() {
    this.fini = true;
    this.pause = true;
    this.chronoEnMarche = false;
    this.cacherAide();
    this.jouer('bravo');
    this.poser('bravo');
    this.bulle('Merci d\'avoir joué !', 0);
    const nb = this.repondues.length;
    const justes = this.repondues.filter(r => r.juste);
    const max = this.repondues.reduce((s, r) => s + r.max, 0);   // le maximum ne compte que les cartes retournées
    const pourcent = max ? Math.round(this.score * 100 / max) : 0;
    const papillons = this.repondues.filter(r => CARTES_QUIZ[r.q.carte].famille === 'papillon');
    let titre = 'Incollable !';
    if (pourcent < 80) titre = 'Bien joué !';
    if (pourcent < 50) titre = 'Le quiz, ça s\'apprend !';
    if (nb === 0) titre = 'Le temps a filé !';
    let texte = 'Score : ' + this.score + ' points sur ' + max + (nb ? '  (' + pourcent + ' %)' : '') + '\n' +
      (nb ? justes.length + ' bonne' + (justes.length > 1 ? 's' : '') + ' réponse' + (justes.length > 1 ? 's' : '') + ' sur ' + nb + ' carte' + (nb > 1 ? 's' : '') + ' retournée' + (nb > 1 ? 's' : '') : 'Aucune carte retournée.') +
      (papillons.length ? '  ·  papillons : ' + papillons.filter(r => r.juste).length + ' sur ' + papillons.length : '') + '\n' +
      (this.reste > 0 ? 'Toutes les cartes retournées, avec ' + mmss(this.reste) + ' d\'avance !' : 'Les ' + Math.round(DUREE_QUIZ / 60) + ' minutes sont écoulées.');
    const ratees = this.repondues.filter(r => !r.juste);
    if (ratees.length) {
      texte += '\n\nÀ retenir :\n';
      for (const r of ratees.slice(0, 3)) texte += '•  ' + r.q.question + '\n→ ' + r.q.bonne + '\n';
    }
    const cadre = (window.parent !== window && window.parent.partie) ? window.parent : null;
    if (cadre) {
      cadre.partie.enregistrer(ID_NIVEAU, NOM_NIVEAU, this.score, max);
      texte += '\nTotal de ta partie : ' + cadre.partie.total() + ' points';
      this.panneau(titre, texte, ORANGE, 'Retour au Quai des Dons', () => this.allerA(PAGE_RETOUR), null, null, 840);
    } else {
      this.panneau(titre, texte, ORANGE, 'Rejouer', () => this.scene.restart(),
        'Choisir un autre niveau', () => this.allerA(PAGE_RETOUR), 840);
    }
  }

  // ---------- L'affichage ----------

  creerBandeau() {
    const g = this.add.graphics().setDepth(15);
    g.fillStyle(0xffffff, 0.92).fillRoundedRect(14, 12, LARGEUR - 28, 56, 16);
    g.fillStyle(ORANGE, 1).fillRoundedRect(14, 12, 440, 56, 16);
    this.add.text(234, 40, 'NIVEAU 4 · LE BAC À QUIZ', { fontFamily: POLICE, fontSize: '25px', color: '#ffffff', fontStyle: 'bold', resolution: 2 }).setOrigin(0.5).setDepth(16);
    this.texteConsigne = this.add.text(476, 40, '', { fontFamily: POLICE, fontSize: '22px', color: '#333333', resolution: 2 }).setOrigin(0, 0.5).setDepth(16);
    this.texteScore = this.add.text(LARGEUR - 36, 40, '', { fontFamily: POLICE, fontSize: '24px', color: '#333333', fontStyle: 'bold', resolution: 2 }).setOrigin(1, 0.5).setDepth(16);
    // Le chrono, dans sa pastille
    this.fondChrono = this.add.graphics().setDepth(16);
    this.texteChrono = this.add.text(0, 40, '', { fontFamily: POLICE, fontSize: '26px', color: '#ffffff', fontStyle: 'bold', resolution: 2 }).setOrigin(0.5).setDepth(17);
  }

  majBandeau() {
    const nb = this.repondues.length;
    this.texteScore.setText('Cartes : ' + nb + ' / ' + COLONNES * LIGNES + '   ·   Score : ' + this.score);
    const xc = Math.round(this.texteScore.x - this.texteScore.width - 82);
    const couleur = this.reste <= 30 ? ROUGE : (this.reste <= ALERTE_CHRONO ? ORANGE : TURQUOISE);
    this.fondChrono.clear().fillStyle(couleur, 1).fillRoundedRect(xc - 62, 18, 124, 44, 22);
    this.texteChrono.setText('⏱ ' + mmss(this.reste)).setX(xc);
  }

  creerPanneauLegende() {
    const x0 = X_PANNEAU, y0 = Y_PANNEAU, L = L_PANNEAU;
    const familles = Object.keys(FAMILLES_QUIZ);
    const H = 64 + familles.length * 52 + 12;
    const g = this.add.graphics().setDepth(3);
    g.fillStyle(0x000000, 0.25).fillRoundedRect(x0 + 5, y0 + 7, L, H, 18);
    g.fillStyle(0xffffff, 0.95).fillRoundedRect(x0, y0, L, H, 18);
    g.lineStyle(4, ORANGE, 1).strokeRoundedRect(x0, y0, L, H, 18);
    this.add.text(x0 + L / 2, y0 + 30, 'C\'est quoi ?', { fontFamily: POLICE, fontSize: '30px', color: web(ORANGE), fontStyle: 'bold', resolution: 2 }).setOrigin(0.5).setDepth(4);
    const exemple = { picto: 'carte-jouets', redonnerie: 'carte-redonnerie', eco: 'carte-ecologic', papillon: 'carte-papillon' };
    familles.forEach((f, i) => {
      const y = y0 + 84 + i * 52;
      g.fillStyle(0xffffff, 1).fillRoundedRect(x0 + 16, y - 21, 50, 42, 8);
      g.lineStyle(3, FAMILLES_QUIZ[f].couleur, 1).strokeRoundedRect(x0 + 16, y - 21, 50, 42, 8);
      const im = this.add.image(x0 + 41, y, exemple[f]).setDepth(4);
      im.setScale(Math.min(40 / im.width, 32 / im.height));
      const t = this.add.text(x0 + 80, y, FAMILLES_QUIZ[f].legende, { fontFamily: POLICE, fontSize: '19px', color: '#1f2d3d', wordWrap: { width: L - 96 }, resolution: 2 }).setOrigin(0, 0.5).setDepth(4);
      let taille = 19; while (t.height > 46 && taille > 14) t.setFontSize(--taille);
    });
  }

  creerAide() {
    const x = X_GRILLE + (COLONNES * (L_CARTE + ECART) - ECART) / 2;
    this.aide = this.add.text(Math.round(x), 726, '👆  Clique sur une carte pour la retourner', { fontFamily: POLICE, fontSize: '22px', color: '#1f2d3d', fontStyle: 'bold', backgroundColor: '#ffffffe0', padding: { x: 14, y: 5 }, resolution: 2 }).setOrigin(0.5).setDepth(8).setVisible(false);
  }
  montrerAide() { this.aide.setVisible(true); this.aideTween = this.tweens.add({ targets: this.aide, y: 720, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); }
  cacherAide() { if (this.aideTween) { this.aideTween.stop(); this.aideTween = null; } this.aide.setVisible(false); }

  creerGoudroune() {
    const p = this.add.image(LARGEUR + 160, SOL, 'goudroune-face').setOrigin(0.5, 1).setDepth(32);
    p.nom = 'goudroune';
    this.goudroune = p;
    this.taille(p);
  }

  creerBouton(x, y, texte, couleur, action) {
    const t = this.add.text(0, 0, texte, { fontFamily: POLICE, fontSize: '25px', color: '#ffffff', fontStyle: 'bold', resolution: 2 }).setOrigin(0.5);
    const fond = this.add.graphics();
    const l = t.width + 44, h = t.height + 20;
    fond.fillStyle(0x000000, 0.25).fillRoundedRect(-l / 2 + 3, -h / 2 + 4, l, h, 14);
    fond.fillStyle(couleur, 1).fillRoundedRect(-l / 2, -h / 2, l, h, 14);
    const bouton = this.add.container(x, y, [fond, t]).setDepth(24);
    bouton.largeur = l;
    bouton.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-l / 2, -h / 2, l, h), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    bouton.on('pointerover', () => bouton.setScale(1.06));
    bouton.on('pointerout', () => bouton.setScale(1));
    bouton.on('pointerdown', action);
    return bouton;
  }

  // Le grand panneau (début, bilan)
  panneau(titre, texte, couleur, libelle, action, libelle2, action2, largeur = 760) {
    const L = largeur;
    const xc = X_GRILLE + (COLONNES * (L_CARTE + ECART) - ECART) / 2;
    const tTitre = this.add.text(0, 10, titre, { fontFamily: POLICE, fontSize: '36px', color: '#ffffff', fontStyle: 'bold', resolution: 2 }).setOrigin(0.5, 0);
    const tTexte = this.add.text(0, 84, texte, { fontFamily: POLICE, fontSize: '23px', color: '#222222', align: 'center', wordWrap: { width: L - 70 }, lineSpacing: 3, resolution: 2 }).setOrigin(0.5, 0);
    const H = 70 + tTexte.height + 110;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.25).fillRoundedRect(-L / 2 + 5, 6, L, H, 22);
    g.fillStyle(0xffffff, 1).fillRoundedRect(-L / 2, 0, L, H, 22);
    g.fillStyle(couleur, 1).fillRoundedRect(-L / 2, 0, L, 64, { tl: 22, tr: 22, bl: 0, br: 0 });
    const y = Math.round(Math.max(76, (HAUTEUR - H) / 2 - 10));
    const x = Math.round(Math.max(L / 2 + 12, Math.min(xc, X_GOUDROUNE - 110 - L / 2)));
    const voile = this.add.rectangle(LARGEUR / 2, HAUTEUR / 2, LARGEUR, HAUTEUR, 0x000000, 0.3).setDepth(29).setInteractive();
    const boite = this.add.container(x, y, [g, tTitre, tTexte]).setDepth(30);
    let bouton2 = null;
    const xb = libelle2 ? x - 170 : x;
    const bouton = this.creerBouton(xb, y + H - 44, libelle, couleur, () => {
      voile.destroy(); boite.destroy(); bouton.destroy(); if (bouton2) bouton2.destroy(); action();
    }).setDepth(31);
    if (libelle2) bouton2 = this.creerBouton(x + 170, y + H - 44, libelle2, 0x555555, action2).setDepth(31);
  }

  // La bulle de Goudroune, à gauche de sa tête ; duree = 0 : elle reste jusqu'à la suivante
  bulle(texte, duree) {
    if (this.laBulle) this.laBulle.destroy();
    const t = this.add.text(0, 0, texte, { fontFamily: POLICE, fontSize: '21px', color: '#222222', align: 'center', wordWrap: { width: 220 }, resolution: 2 }).setOrigin(0.5);
    const l = t.width + 30, h = t.height + 22;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.97).lineStyle(3, 0x333333, 1);
    g.fillRoundedRect(-l / 2, -h / 2, l, h, 14).strokeRoundedRect(-l / 2, -h / 2, l, h, 14);
    // la pointe, vers Goudroune (à droite)
    g.fillTriangle(l / 2 - 2, -8, l / 2 - 2, 10, l / 2 + 16, 4).lineBetween(l / 2, -8, l / 2 + 16, 4).lineBetween(l / 2, 10, l / 2 + 16, 4);
    const x = Math.round(this.goudroune.x - 80 - l / 2);
    const b = this.add.container(x, Math.round(SOL - TAILLE_PERSO * 0.8), [g, t]).setDepth(33);
    this.laBulle = b;
    b.setScale(0.6); this.tweens.add({ targets: b, scale: 1, duration: 160, ease: 'Back.easeOut' });
    if (duree) this.time.delayedCall(duree, () => { if (b.active) this.tweens.add({ targets: b, alpha: 0, duration: 250, onComplete: () => b.destroy() }); });
  }

  // Toutes les poses de profil sont à l'échelle de la marche (comme au niveau 3)
  taille(perso) {
    const ref = perso.texture.key.endsWith('-face') || !this.textures.exists(perso.nom + '-marche1') ? perso.height : this.textures.get(perso.nom + '-marche1').getSourceImage().height;
    perso.setScale(TAILLE_PERSO / ref);
  }

  // Les poses de profil regardent vers les cartes (à gauche)
  poser(pose) {
    const p = this.goudroune;
    let cle = 'goudroune-' + pose;
    if (!this.textures.exists(cle)) cle = 'goudroune-face';
    p.setTexture(cle);
    p.setFlipX(pose !== 'face');
    this.taille(p);
  }

  marcher(x, ensuite) {
    const p = this.goudroune;
    let nb = 0; while (this.textures.exists('goudroune-marche' + (nb + 1))) nb++;
    let pose = 1;
    this.poser('marche1');
    p.setFlipX(x < p.x);
    const horloge = this.time.addEvent({ delay: DUREE_POSE, loop: true, callback: () => { pose = pose % nb + 1; this.poser('marche' + pose); p.setFlipX(x < p.x); } });
    this.tweens.add({
      targets: p, x, duration: Math.abs(x - p.x) / VITESSE_MARCHE * 1000, ease: 'Linear',
      onComplete: () => { horloge.remove(); this.poser('face'); if (ensuite) ensuite(); },
    });
  }

  etoiles(x, y) {
    for (let i = 0; i < 7; i++) {
      const e = this.add.text(x, y, '★', { fontFamily: 'sans-serif', fontSize: '32px', color: ['#f9aa25', '#80cc29', '#00939d', '#f46a26'][i % 4] }).setOrigin(0.5).setDepth(34);
      const a = Phaser.Math.DegToRad(-90 + (i - 3) * 28);
      this.tweens.add({ targets: e, x: x + Math.cos(a) * 110, y: y + Math.sin(a) * 80, alpha: 0, angle: 180, duration: 800, ease: 'Quad.easeOut', onComplete: () => e.destroy() });
    }
  }

  jouer(nom) {
    const sons = (window.parent !== window && window.parent.sons) ? window.parent.sons : null;
    if (sons && sons.coupes()) return;
    if (this.cache.audio.exists(nom)) this.sound.play(nom, { volume: sons ? sons.volume * (sons.parSon[nom] ?? 1) : 0.7 });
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
  scene: Quiz,
});
