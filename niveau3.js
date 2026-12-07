// ====== NIVEAU 3 : TRI, LES BONS CHOIX (proposition de Claude, carte blanche d'Yvan du 10 octobre) ======
// Le joueur est le valoriste référent. Les bénévoles arrivent avec un objet qui les fait hésiter,
// et ils proposent une sortie : parfois ils ont raison, parfois ils se trompent.
// Le joueur répond « D'accord ! » ou choisit une autre sortie sur le tableau des sorties.
// Réemploi d'abord, puis recyclage : le bilan montre où sont partis les objets de la journée.
// Le contenu (sorties, objets, propositions, phrases, flash info) est dans niveau3-donnees.js.
// ====== RÉGLAGES (à modifier ici) ======
const LARGEUR = 1376;
const HAUTEUR = 768;
const FOND = 'niveau3-fond';         // le décor (assets/decors, sans .jpg)
const PAGE_RETOUR = 'quai-des-dons.html';
const ID_NIVEAU = 'niveau3';          // pour la partie : un niveau joué ne se rejoue pas
const NOM_NIVEAU = 'Tri : les bons choix';

const NOMBRE_DE_DONS = 10;
const NOMBRE_DE_PIEGES = 3;          // objets pièges tirés au sort (au moins)
const PROPOSITIONS_FAUSSES = 6;      // sur les 10, combien de fois le bénévole se trompe (à peu près)
const POINTS_DU_PREMIER_COUP = 10;
const POINTS_APRES_ERREUR = 3;

// La pénalité d'attente (un peu plus douce qu'aux niveaux 1 et 2 : ici, on réfléchit)
const DELAI_AVANT_PENALITE = 12;     // secondes avant la première pénalité
const INTERVALLE_PENALITE = 4;
const POINTS_PENALITE = 1;

// Les bénévoles, dessinés par Yvan (assets/personnages)
const BENEVOLES = { goudroune: 'Goudroune', marthe: 'Marthe', remi: 'Rémi', sylvain: 'Sylvain' };
const POSES_BENEVOLES = ['face', 'marche1', 'marche2', 'marche3', 'marche4', 'marche5', 'propose', 'bravo'];
const QUI_GLISSE = [];               // (aucun bénévole ne glisse)
const SOL = 722;
const TAILLE_PERSO = 360;          // la hauteur des bénévoles (pixels)
const X_BENEVOLE = 640;
const VITESSE_MARCHE = 340;
const DUREE_POSE = 170;

// L'objet posé sur le chariot
const X_OBJET = 360, Y_OBJET = 352;
const TAILLE_OBJET = 190;

// Le tableau des sorties, à droite
const X_TABLEAU = 822, Y_TABLEAU = 80, LARGEUR_TABLEAU = 534, HAUTEUR_TABLEAU = 632;
const HAUTEUR_CARTE = 70;

// Le bandeau flash info
const VITESSE_FLASH = 95;
const HAUTEUR_FLASH = 40;

const VERT = 0x80cc29, JAUNE = 0xf9aa25, TURQUOISE = 0x00939d, ORANGE = 0xf46a26, ROUGE = 0xe53935;
const POLICE = 'Atma, sans-serif';
// Les bruitages (assets/sons) : leur volume se règle dans cadre.js ; le bouton son ou la touche M les coupe
// Les sons choisis par Yvan (13 octobre) : le nom dans le jeu → le fichier dans assets/sons
const SONS = { reussite: 'bonne-reponse', erreur: 'mauvaise-reponse', bravo: 'niveau-complet' };

// « 1 objet » mais « 2 objets »
const pluriel = (n, un, plusieurs) => n + ' ' + (n > 1 ? plusieurs : un);

class Niveau3 extends Phaser.Scene {
  constructor() { super('Niveau3'); }

  preload() {
    for (const son in SONS) this.load.audio(son, ['assets/sons/' + SONS[son] + '.ogg', 'assets/sons/' + SONS[son] + '.mp3']);
    this.load.image('fond', 'assets/decors/' + FOND + '.jpg');
    for (const id in SORTIES) if (SORTIES[id].image) this.load.image('sortie-' + id, 'assets/pictogrammes/sorties/' + SORTIES[id].image + '.png');
    for (const don of DONS) this.load.image('obj-' + don.fichier, 'assets/objets/' + don.fichier + '.png');
    for (const b in BENEVOLES) {
      const poses = QUI_GLISSE.includes(b) ? ['face', 'glisse'] : POSES_BENEVOLES;
      for (const p of poses) this.load.image(b + '-' + p, 'assets/personnages/' + b + '-' + p + '.png');
    }
  }

  async create() {
    try { await document.fonts.load('600 24px Atma'); await document.fonts.load('22px "Barlow Semi Condensed"'); } catch (e) { /* police de secours */ }
    this.cameras.main.fadeIn(400, 255, 255, 255);
    this.add.image(LARGEUR / 2, HAUTEUR / 2, 'fond').setDisplaySize(LARGEUR, HAUTEUR);

    this.creerTableau();
    this.creerBoutonAccord();
    this.creerBandeau();
    this.creerFlashInfo();
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.tictac() });
    this.preparerPartie();
    this.ecranIntro();
  }

  // ---------- Le tableau des sorties ----------

  creerTableau() {
    const x0 = X_TABLEAU, y0 = Y_TABLEAU, L = LARGEUR_TABLEAU;
    const g = this.add.graphics().setDepth(2);
    g.fillStyle(0x000000, 0.25).fillRoundedRect(x0 + 6, y0 + 8, L, HAUTEUR_TABLEAU, 14);
    g.fillStyle(0xb8c2cc, 1).fillRoundedRect(x0 - 8, y0 - 8, L + 16, HAUTEUR_TABLEAU + 16, 16);   // le cadre en alu
    g.fillStyle(0xfdfdfd, 1).fillRoundedRect(x0, y0, L, HAUTEUR_TABLEAU, 10);
    this.add.text(x0 + L / 2, y0 + 24, 'LE TABLEAU DES SORTIES', { fontFamily: POLICE, fontSize: '27px', color: '#1f2d3d', fontStyle: 'bold' }).setOrigin(0.5).setDepth(3);

    this.cartes = {};
    const lc = (L - 36) / 2;
    let y = y0 + 50;
    for (const fam in FAMILLES) {
      // Le bandeau de la famille
      g.fillStyle(FAMILLES[fam].couleur, 1).fillRoundedRect(x0 + 12, y, L - 24, 26, 8);
      this.add.text(x0 + 24, y + 13, FAMILLES[fam].nom, { fontFamily: POLICE, fontSize: '17px', color: '#ffffff', fontStyle: 'bold', resolution: 2 }).setOrigin(0, 0.5).setDepth(3);
      y += 32;
      const ids = Object.keys(SORTIES).filter(id => SORTIES[id].famille === fam);
      ids.forEach((id, i) => {
        const cx = x0 + 12 + (i % 2) * (lc + 12) + lc / 2;
        const cy = y + Math.floor(i / 2) * (HAUTEUR_CARTE + 8) + HAUTEUR_CARTE / 2;
        this.cartes[id] = this.creerCarte(id, cx, cy, lc, FAMILLES[fam].couleur);
      });
      y += Math.ceil(ids.length / 2) * (HAUTEUR_CARTE + 8) + 2;
    }
  }

  creerCarte(id, x, y, l, couleur) {
    const h = HAUTEUR_CARTE, s = SORTIES[id];
    const fond = this.add.graphics();
    fond.fillStyle(0x000000, 0.12).fillRoundedRect(-l / 2 + 2, -h / 2 + 3, l, h, 10);
    fond.fillStyle(0xffffff, 1).fillRoundedRect(-l / 2, -h / 2, l, h, 10);
    fond.lineStyle(2, 0xd5dbe0, 1).strokeRoundedRect(-l / 2, -h / 2, l, h, 10);
    fond.fillStyle(couleur, 1).fillRoundedRect(-l / 2, -h / 2, 8, h, { tl: 10, bl: 10, tr: 0, br: 0 });
    const morceaux = [fond];
    const xi = -l / 2 + 46;
    if (s.image) {
      const im = this.add.image(xi, 0, 'sortie-' + id);
      // un logo (souvent tout en largeur) a droit à un peu plus de place qu'un pictogramme
      const logo = s.image.includes('logo');
      im.setScale(Math.min((logo ? 74 : 66) / im.width, (logo ? 44 : 48) / im.height));
      morceaux.push(im);
    } else if (id === 'refus') {
      // un panneau « sens interdit » dessiné
      const p = this.add.graphics();
      p.fillStyle(ROUGE, 1).fillCircle(xi, 0, 22);
      p.fillStyle(0xffffff, 1).fillRect(xi - 14, -4, 28, 8);
      morceaux.push(p);
    } else {
      morceaux.push(this.add.text(xi, 0, '♻', { fontFamily: 'sans-serif', fontSize: '42px', color: '#80cc29' }).setOrigin(0.5));
    }
    const tNom = this.add.text(-l / 2 + 86, -11, s.nom, { fontFamily: POLICE, fontSize: '20px', color: '#1f2d3d', fontStyle: 'bold', resolution: 2 }).setOrigin(0, 0.5);
    const tDet = this.add.text(-l / 2 + 86, 14, s.detail, { fontFamily: POLICE, fontSize: '15px', color: '#5b6670', resolution: 2 }).setOrigin(0, 0.5);
    // Le compteur d'objets partis par cette sortie
    const pastille = this.add.circle(l / 2 - 14, -h / 2 + 14, 13, couleur, 1).setStrokeStyle(2, 0xffffff).setVisible(false);
    const nombre = this.add.text(l / 2 - 14, -h / 2 + 14, '0', { fontFamily: POLICE, fontSize: '16px', color: '#ffffff', fontStyle: 'bold', resolution: 2 }).setOrigin(0.5).setVisible(false);
    // Le cadre jaune « c'est ce que propose le bénévole »
    const propose = this.add.graphics().setVisible(false);
    propose.lineStyle(6, JAUNE, 1).strokeRoundedRect(-l / 2 - 4, -h / 2 - 4, l + 8, h + 8, 13);
    // Si le texte est trop long pour la carte, on le rapetisse un peu
    const place = { nom: l - 86 - 30, detail: l - 86 - 8 };   // (à droite du nom, la place du compteur)
    for (const [t, p] of [[tNom, place.nom], [tDet, place.detail]]) { let taille = parseInt(t.style.fontSize); while (t.width > p && taille > 13) t.setFontSize(--taille); }
    morceaux.push(tNom, tDet, pastille, nombre, propose);
    const carte = this.add.container(x, y, morceaux).setDepth(4);
    Object.assign(carte, { idSortie: id, pastille, nombre, propose, compte: 0, l, h });
    carte.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-l / 2, -h / 2, l, h), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    carte.on('pointerover', () => { if (this.pret) carte.setScale(1.04); });
    carte.on('pointerout', () => carte.setScale(1));
    carte.on('pointerdown', () => this.choisir(id));
    return carte;
  }

  ajouterAuCompteur(id) {
    const c = this.cartes[id];
    c.compte++;
    c.nombre.setText(String(c.compte)).setVisible(true);
    c.pastille.setVisible(true);
    this.tweens.add({ targets: c, scale: 1.08, duration: 120, yoyo: true });
  }

  montrerProposition(id) {
    for (const k in this.cartes) this.cartes[k].propose.setVisible(k === id);
    if (this.tweenPropose) this.tweenPropose.stop();
    const p = this.cartes[id].propose;
    p.setAlpha(1);
    this.tweenPropose = this.tweens.add({ targets: p, alpha: 0.45, duration: 550, yoyo: true, repeat: -1 });
  }

  cacherProposition() {
    if (this.tweenPropose) { this.tweenPropose.stop(); this.tweenPropose = null; }
    for (const k in this.cartes) this.cartes[k].propose.setVisible(false);
  }

  // ---------- Le bouton « D'accord ! » ----------

  creerBoutonAccord() {
    this.boutonAccord = this.creerBouton(X_OBJET, 560, '✔  D\'accord, vas-y !', VERT, () => {
      if (this.pret) this.choisir(this.proposition, true);
    });
    this.aideAccord = this.add.text(X_OBJET, 612, 'ou choisis une autre sortie  ➜', {
      fontFamily: POLICE, fontSize: '21px', color: '#1f2d3d', fontStyle: 'bold', backgroundColor: '#ffffffd9', padding: { x: 10, y: 3 }, resolution: 2,
    }).setOrigin(0.5).setDepth(24);
    this.montrerBoutons(false);
  }

  montrerBoutons(oui) { this.boutonAccord.setVisible(oui); this.aideAccord.setVisible(oui); }

  // ---------- La partie ----------

  preparerPartie() {
    // On tire au sort les objets, en mélangeant des propositions justes et fausses
    const faux = (d) => PROPOSITIONS[d.fichier] && PROPOSITIONS[d.fichier] !== d.sortie;
    const tous = DONS.filter(d => PROPOSITIONS[d.fichier] && SORTIES[d.sortie]);
    const pieges = Phaser.Utils.Array.Shuffle(tous.filter(d => d.piege)).slice(0, NOMBRE_DE_PIEGES);
    const reste = Phaser.Utils.Array.Shuffle(tous.filter(d => !pieges.includes(d)));
    let nbFaux = pieges.filter(faux).length;
    const choisis = pieges.slice();
    for (const d of reste) {
      if (choisis.length >= NOMBRE_DE_DONS) break;
      if (faux(d) && nbFaux >= PROPOSITIONS_FAUSSES) continue;
      if (!faux(d) && (choisis.length - nbFaux) >= NOMBRE_DE_DONS - PROPOSITIONS_FAUSSES) continue;
      choisis.push(d);
      if (faux(d)) nbFaux++;
    }
    for (const d of reste) { if (choisis.length >= NOMBRE_DE_DONS) break; if (!choisis.includes(d)) choisis.push(d); }
    this.dons = Phaser.Utils.Array.Shuffle(choisis);
    this.prochain = 0;
    this.termines = 0;
    this.score = 0;
    this.erreurs = [];
    this.penalites = 0;
    this.confiance = { raison: 0, ecoute: 0, tort: 0, corrige: 0 };
    this.dernier = null;
    this.majBandeau();
  }

  ecranIntro() {
    this.pause = true;
    const texte =
      'Aujourd\'hui, c\'est toi le valoriste référent.\n' +
      'Les bénévoles arrivent avec un objet qui les fait hésiter,\n' +
      'et ils te proposent une sortie.\n\n' +
      'S\'ils ont raison : « D\'accord, vas-y ! »\n' +
      'S\'ils se trompent : choisis la bonne sortie sur le tableau.\n\n' +
      'Réemploi d\'abord, recyclage ensuite !';
    this.panneau('Tri : les bons choix', texte, TURQUOISE, 'C\'est parti !', () => {
      this.pause = false;
      this.time.delayedCall(400, () => this.arrivee());
    });
  }

  arrivee() {
    if (this.fini || this.prochain >= this.dons.length) return;
    const don = this.dons[this.prochain++];
    this.don = don;
    this.essais = 0;
    this.proposition = PROPOSITIONS[don.fichier];
    let nom;
    do { nom = Phaser.Utils.Array.GetRandom(Object.keys(BENEVOLES)); } while (nom === this.dernier);
    this.dernier = nom;
    const ben = this.add.image(-150, SOL, nom + '-face').setOrigin(0.5, 1).setDepth(5);
    ben.nom = nom;
    ben.glisse = QUI_GLISSE.includes(nom);
    this.taille(ben);
    this.benevole = ben;
    this.texteConsigne.setText(BENEVOLES[nom] + ' arrive avec un objet…');

    const objet = this.add.image(0, 0, 'obj-' + don.fichier).setDepth(6);
    objet.echelleDepart = TAILLE_OBJET / Math.max(objet.width, objet.height);
    objet.setScale(objet.echelleDepart * 0.7);
    this.objet = objet;
    const suivre = () => { objet.x = ben.x + TAILLE_PERSO * 0.2; objet.y = SOL - TAILLE_PERSO * 0.45; };
    suivre();
    this.marcher(ben, X_BENEVOLE, suivre, () => {
      this.tweens.add({
        targets: objet, x: X_OBJET, y: Y_OBJET, scale: objet.echelleDepart, duration: 450, ease: 'Quad.easeOut',
        onComplete: () => {
          this.montrerEtiquette();
          this.demander();
        },
      });
    });
  }

  // Le bénévole pose sa question et propose une sortie
  demander() {
    const s = SORTIES[this.proposition];
    this.poser(this.benevole, 'propose');     // le bras tendu vers le tableau des sorties
    this.bulle(this.benevole, Phaser.Utils.Array.GetRandom(HESITATIONS) + '\n' + s.question, 0);
    this.montrerProposition(this.proposition);
    this.montrerBoutons(true);
    this.texteConsigne.setText(BENEVOLES[this.benevole.nom] + ' propose : ' + s.nom + '. D\'accord ?');
    this.pret = true;
    this.attente = 0;
  }

  montrerEtiquette() {
    this.cacherEtiquette();
    this.etiquette = this.add.text(X_OBJET, Y_OBJET + TAILLE_OBJET / 2 + 26, this.don.nom, {
      fontFamily: POLICE, fontSize: '22px', color: '#1f2d3d', fontStyle: 'bold', align: 'center',
      backgroundColor: '#ffffff', padding: { x: 10, y: 3 }, wordWrap: { width: 300 }, resolution: 2,
    }).setOrigin(0.5).setDepth(7);
  }

  cacherEtiquette() { if (this.etiquette) { this.etiquette.destroy(); this.etiquette = null; } }

  // ---------- La pénalité d'attente ----------

  tictac() {
    if (this.pause || this.fini || !this.pret) return;
    this.attente++;
    this.dessinerJauge();
    const depasse = this.attente - DELAI_AVANT_PENALITE;
    if (depasse >= 0 && depasse % INTERVALLE_PENALITE === 0) {
      const perdu = Math.min(POINTS_PENALITE, this.score);
      this.score -= perdu;
      this.penalites += perdu;
      this.majBandeau();
      const t = this.add.text(X_OBJET, Y_OBJET - TAILLE_OBJET / 2 - 10, '−' + POINTS_PENALITE, { fontFamily: POLICE, fontSize: '36px', color: '#e53935', fontStyle: 'bold', stroke: '#ffffff', strokeThickness: 6 }).setOrigin(0.5).setDepth(19);
      this.tweens.add({ targets: t, y: t.y - 50, alpha: 0, duration: 1100, ease: 'Quad.easeOut', onComplete: () => t.destroy() });
      if (depasse === 0) this.bulle(this.benevole, Phaser.Utils.Array.GetRandom(PHRASES_IMPATIENT) + '\n' + SORTIES[this.proposition].question, 0);
    }
  }

  dessinerJauge() {
    if (!this.jauge) this.jauge = this.add.graphics().setDepth(7);
    const g = this.jauge, l = 150, h = 14;
    const x = X_OBJET - l / 2, y = Y_OBJET - TAILLE_OBJET / 2 - 30;
    const part = Math.min(1, this.attente / DELAI_AVANT_PENALITE);
    const couleur = part < 0.5 ? VERT : (part < 1 ? JAUNE : ROUGE);
    g.clear();
    g.fillStyle(0x000000, 0.35).fillRoundedRect(x - 3, y - 3, l + 6, h + 6, 9);
    g.fillStyle(0xffffff, 0.9).fillRoundedRect(x, y, l, h, 7);
    g.fillStyle(couleur, 1).fillRoundedRect(x, y, Math.max(h, l * part), h, 7);
  }

  // ---------- Le joueur choisit ----------

  choisir(id, parAccord = false) {
    if (!this.pret || this.pause) return;
    this.pret = false;
    this.essais++;
    if (this.jauge) this.jauge.clear();
    this.montrerBoutons(false);
    if (this.clignote) { this.clignote.remove(); this.clignote = null; for (const k in this.cartes) this.cartes[k].setAlpha(1); this.boutonAccord.setScale(1); }
    const don = this.don;
    const bon = (id === don.sortie);
    const proposeJuste = (this.proposition === don.sortie);
    if (this.essais === 1) {
      if (proposeJuste) { this.confiance.raison++; if (id === this.proposition) this.confiance.ecoute++; }
      else { this.confiance.tort++; if (bon) this.confiance.corrige++; }
    }
    this.cacherEtiquette();
    // L'objet s'envole vers la carte choisie
    const carte = this.cartes[id];
    const objet = this.objet;
    objet.setDepth(12);
    const x0 = objet.x, y0 = objet.y;
    this.tweens.addCounter({
      from: 0, to: 1, duration: 600, ease: 'Linear',
      onUpdate: (tw) => {
        const t = tw.getValue();
        objet.x = x0 + (carte.x - x0) * t;
        objet.y = y0 + (carte.y - y0) * t - Math.sin(t * Math.PI) * 130;
        objet.setScale(objet.echelleDepart * (1 - 0.6 * t));
      },
      onComplete: () => {
        if (bon) {
          this.tweens.add({
            targets: objet, scale: 0, alpha: 0, duration: 220,
            onComplete: () => { objet.destroy(); this.ajouterAuCompteur(id); this.reussite(); },
          });
        } else {
          this.tweens.add({
            targets: objet, x: X_OBJET, y: Y_OBJET, scale: objet.echelleDepart, duration: 550, ease: 'Quad.easeOut',
            onComplete: () => { objet.setDepth(6); this.erreur(id, parAccord, proposeJuste); },
          });
        }
      },
    });
  }

  reussite() {
    this.jouer('reussite');
    const don = this.don;
    const points = this.essais === 1 ? POINTS_DU_PREMIER_COUP : POINTS_APRES_ERREUR;
    this.score += points;
    this.termines++;
    this.cacherProposition();
    this.etoiles(this.benevole.x, SOL - TAILLE_PERSO - 10);
    this.carteInfo(Phaser.Utils.Array.GetRandom(BRAVOS) + '  +' + points, don.pourquoi, VERT);
    this.majBandeau();
    const ben = this.benevole;
    this.poser(ben, 'bravo');
    this.bulle(ben, Phaser.Utils.Array.GetRandom(MERCI_BENEVOLE), 1300);
    this.time.delayedCall(900, () => {
      this.marcher(ben, -170, null, () => ben.destroy());
      if (this.termines >= this.dons.length) { this.time.delayedCall(2200, () => this.bilan()); return; }
      this.texteConsigne.setText('Au suivant !');
      this.time.delayedCall(900, () => this.arrivee());
    });
  }

  erreur(id, parAccord, proposeJuste) {
    this.jouer('erreur');
    const don = this.don;
    const prenom = BENEVOLES[this.benevole.nom];
    if (this.essais === 1) this.erreurs.push(don);
    let titre = Phaser.Utils.Array.GetRandom(OUPS);
    let debut = '';
    if (parAccord) debut = prenom + ' se trompait : pas « ' + SORTIES[id].nom + ' ».\n';
    else if (proposeJuste) { titre = prenom + ' avait raison !'; debut = 'Il fallait lui faire confiance.\n'; }
    const texte = debut + 'La bonne sortie : ' + SORTIES[don.sortie].nom + '.\n' + don.pourquoi;
    this.pause = true;
    this.tweens.pauseAll();
    this.time.paused = true;
    this.poser(this.benevole, 'face');
    this.panneau(titre, texte, ORANGE, 'J\'ai compris, je réessaie', () => {
      this.poser(this.benevole, 'propose');
      this.tweens.resumeAll();
      this.time.paused = false;
      this.pause = false;
      this.montrerEtiquette();
      this.montrerBoutons(true);
      this.pret = true;
      this.attente = 0;
      // La bonne réponse clignote pour aider
      if (proposeJuste) {
        this.clignote = this.tweens.add({ targets: this.boutonAccord, scale: 1.12, duration: 380, yoyo: true, repeat: -1 });
      } else {
        const c = this.cartes[don.sortie];
        let n = 0;
        this.clignote = this.time.addEvent({ delay: 250, repeat: 19, callback: () => { n++; c.setAlpha(n % 2 ? 0.35 : 1); if (n >= 20) { c.setAlpha(1); this.clignote = null; } } });
      }
    });
  }

  // ---------- Le bilan ----------

  bilan() {
    this.jouer('bravo');
    this.fini = true;
    this.pause = true;
    this.cacherProposition();
    this.texteConsigne.setText('Fin de la journée de tri !');
    const reussis = this.dons.length - this.erreurs.length;
    let titre = 'Tu as l\'œil d\'un valoriste !';
    if (reussis < 8) titre = 'Pas mal du tout !';
    if (reussis < 5) titre = 'Les bons choix, ça s\'apprend !';
    // Où sont partis les objets de la journée ?
    const parFamille = { reemploi: 0, recyclage: 0, fin: 0 };
    for (const d of this.dons) parFamille[SORTIES[d.sortie].famille]++;
    const c = this.confiance;
    let texte = 'Score : ' + this.score + ' points' + (this.penalites ? '  (dont −' + this.penalites + ' pour l\'attente)' : '') +
      '  ·  ' + reussis + ' sur ' + this.dons.length + ' du premier coup\n\n' +
      'Les bénévoles avaient raison ' + c.raison + ' fois : tu les as suivis ' + c.ecoute + ' fois.\n' +
      'Ils se trompaient ' + c.tort + ' fois : tu les as corrigés ' + c.corrige + ' fois.\n\n' +
      'Ta journée : ' + pluriel(parFamille.reemploi, 'objet réemployé', 'objets réemployés') + ', ' + pluriel(parFamille.recyclage, 'recyclé', 'recyclés') + ', ' + pluriel(parFamille.fin, 'sans solution', 'sans solution') + '.\n' +
      'À La Redonnerie, on cherche d\'abord le réemploi, puis le recyclage.';
    if (this.erreurs.length > 0) {
      texte += '\n\nÀ revoir :\n';
      for (const d of this.erreurs.slice(0, 5)) texte += '•  ' + d.nom + '  →  ' + SORTIES[d.sortie].nom + '\n';
    }
    // Dans le jeu complet (page-cadre) : on garde le score de la partie, et on retourne au Quai des Dons.
    // Ouvert seul (pour tester), le niveau garde ses deux boutons.
    const cadre = (window.parent !== window && window.parent.partie) ? window.parent : null;
    if (cadre) {
      cadre.partie.enregistrer(ID_NIVEAU, NOM_NIVEAU, this.score, this.dons.length * POINTS_DU_PREMIER_COUP);
      texte += '\nTotal de ta partie : ' + cadre.partie.total() + ' points';
      this.panneau(titre, texte, TURQUOISE, 'Retour au Quai des Dons', () => this.allerA(PAGE_RETOUR), null, null, 880);
    } else {
      this.panneau(titre, texte, TURQUOISE, 'Rejouer', () => this.scene.restart(),
        'Choisir un autre niveau', () => this.allerA(PAGE_RETOUR), 880);
    }
  }

  // ---------- L'affichage ----------

  creerBandeau() {
    const g = this.add.graphics().setDepth(15);
    g.fillStyle(0xffffff, 0.92).fillRoundedRect(14, 12, LARGEUR - 28, 56, 16);
    g.fillStyle(TURQUOISE, 1).fillRoundedRect(14, 12, 480, 56, 16);
    this.add.text(254, 40, 'NIVEAU 3 · TRI : LES BONS CHOIX', { fontFamily: POLICE, fontSize: '25px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5).setDepth(16);
    this.texteConsigne = this.add.text(516, 40, '', { fontFamily: POLICE, fontSize: '22px', color: '#333333' }).setOrigin(0, 0.5).setDepth(16);
    this.texteScore = this.add.text(LARGEUR - 36, 40, '', { fontFamily: POLICE, fontSize: '24px', color: '#333333', fontStyle: 'bold' }).setOrigin(1, 0.5).setDepth(16);
  }

  majBandeau() {
    this.texteScore.setText('Objet ' + Math.min(this.termines + 1, this.dons.length) + ' / ' + this.dons.length + '   ·   Score : ' + this.score);
  }

  creerFlashInfo() {
    const y = HAUTEUR - HAUTEUR_FLASH / 2;
    this.add.rectangle(LARGEUR / 2, y, LARGEUR, HAUTEUR_FLASH, 0x1f2d3d, 0.95).setDepth(20);
    const style = { fontFamily: 'Barlow Semi Condensed', fontSize: '23px', color: '#ffffff', fontStyle: 'bold' };
    const motif = FLASH_NIVEAU3.join('     ▪     ') + '     ▪     ';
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

  // La carte verte d'explication, en haut à gauche, qui s'efface toute seule
  carteInfo(titre, texte, couleur) {
    if (this.laCarte) this.laCarte.destroy();
    const L = 620;
    const tT = this.add.text(0, 12, titre, { fontFamily: POLICE, fontSize: '27px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5, 0);
    const tX = this.add.text(0, 62, texte, { fontFamily: POLICE, fontSize: '20px', color: '#222222', align: 'center', wordWrap: { width: L - 40 }, resolution: 2 }).setOrigin(0.5, 0);
    const H = 62 + tX.height + 16;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.2).fillRoundedRect(-L / 2 + 4, 5, L, H, 18);
    g.fillStyle(0xffffff, 0.97).fillRoundedRect(-L / 2, 0, L, H, 18);
    g.fillStyle(couleur, 1).fillRoundedRect(-L / 2, 0, L, 52, { tl: 18, tr: 18, bl: 0, br: 0 });
    const c = this.add.container(400, 84, [g, tT, tX]).setDepth(25).setAlpha(0);
    this.laCarte = c;
    this.tweens.add({ targets: c, alpha: 1, duration: 200 });
    this.time.delayedCall(5000, () => { if (c.active) this.tweens.add({ targets: c, alpha: 0, duration: 300, onComplete: () => c.destroy() }); });
  }

  creerBouton(x, y, texte, couleur, action) {
    const t = this.add.text(0, 0, texte, { fontFamily: POLICE, fontSize: '25px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
    const fond = this.add.graphics();
    const l = t.width + 44, h = t.height + 20;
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
  panneau(titre, texte, couleur, libelle, action, libelle2, action2, largeur = 760) {
    if (this.laCarte) { this.laCarte.destroy(); this.laCarte = null; }
    const L = largeur;
    const tTitre = this.add.text(0, 10, titre, { fontFamily: POLICE, fontSize: '36px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5, 0);
    const tTexte = this.add.text(0, 84, texte, { fontFamily: POLICE, fontSize: '23px', color: '#222222', align: 'center', wordWrap: { width: L - 70 }, lineSpacing: 3, resolution: 2 }).setOrigin(0.5, 0);
    const H = 70 + tTexte.height + 110;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.25).fillRoundedRect(-L / 2 + 5, 6, L, H, 22);
    g.fillStyle(0xffffff, 1).fillRoundedRect(-L / 2, 0, L, H, 22);
    g.fillStyle(couleur, 1).fillRoundedRect(-L / 2, 0, L, 64, { tl: 22, tr: 22, bl: 0, br: 0 });
    const y = Math.max(76, (HAUTEUR - H) / 2 - 20);
    const voile = this.add.rectangle(LARGEUR / 2, HAUTEUR / 2, LARGEUR, HAUTEUR, 0x000000, 0.25).setDepth(29).setInteractive();
    const boite = this.add.container(LARGEUR / 2, y, [g, tTitre, tTexte]).setDepth(30);
    let bouton2 = null;
    const xb = libelle2 ? LARGEUR / 2 - 170 : LARGEUR / 2;
    const bouton = this.creerBouton(xb, y + H - 44, libelle, couleur, () => {
      voile.destroy(); boite.destroy(); bouton.destroy(); if (bouton2) bouton2.destroy(); action();
    }).setDepth(31);
    if (libelle2) bouton2 = this.creerBouton(LARGEUR / 2 + 170, y + H - 44, libelle2, 0x555555, action2).setDepth(31);
  }

  // Une bulle au-dessus du bénévole ; duree = 0 : elle reste jusqu'à la suivante
  bulle(perso, texte, duree) {
    if (!perso.active) return;
    if (this.laBulle) this.laBulle.destroy();
    const t = this.add.text(0, 0, texte, { fontFamily: POLICE, fontSize: '21px', color: '#222222', align: 'center', wordWrap: { width: 290 }, resolution: 2 }).setOrigin(0.5);
    const l = t.width + 30, h = t.height + 22;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.97).lineStyle(3, 0x333333, 1);
    g.fillRoundedRect(-l / 2, -h / 2, l, h, 14).strokeRoundedRect(-l / 2, -h / 2, l, h, 14);
    g.fillTriangle(-12, h / 2 - 2, 12, h / 2 - 2, 0, h / 2 + 14).lineBetween(-12, h / 2, 0, h / 2 + 14).lineBetween(12, h / 2, 0, h / 2 + 14);
    const x = Phaser.Math.Clamp(perso.x, l / 2 + 10, X_TABLEAU - l / 2 - 14);
    const b = this.add.container(x, SOL - TAILLE_PERSO - h / 2 - 18, [g, t]).setDepth(18);
    this.laBulle = b;
    b.setScale(0.6); this.tweens.add({ targets: b, scale: 1, duration: 160, ease: 'Back.easeOut' });
    if (duree) this.time.delayedCall(duree, () => { if (b.active) this.tweens.add({ targets: b, alpha: 0, duration: 250, onComplete: () => b.destroy() }); });
  }

  // La taille d'un personnage : toutes ses poses de profil sont à la même échelle que sa marche,
  // pour que les bras levés du « bravo » dépassent au lieu de rapetisser le bonhomme
  taille(perso) {
    const ref = perso.texture.key.endsWith('-face') || !this.textures.exists(perso.nom + '-marche1') ? perso.height : this.textures.get(perso.nom + '-marche1').getSourceImage().height;
    perso.setScale(TAILLE_PERSO / ref);
  }

  poser(perso, pose) {
    let cle = perso.nom + '-' + pose;
    if (!this.textures.exists(cle)) cle = perso.nom + '-face';
    perso.setTexture(cle);
    this.taille(perso);
  }

  // Fait marcher (ou glisser) un personnage jusqu'à x ; « suivre » déplace ce qu'il porte
  marcher(perso, x, suivre, ensuite) {
    perso.setFlipX(x < perso.x);
    let horloge = null;
    if (perso.glisse) this.poser(perso, 'glisse');
    else {
      // La marche : les images marche1, marche2, marche3… à la suite, en boucle (le pas « sautillant » d'Yvan)
      let nb = 0; while (this.textures.exists(perso.nom + '-marche' + (nb + 1))) nb++;
      let pose = 1;
      this.poser(perso, 'marche1');
      horloge = this.time.addEvent({ delay: DUREE_POSE, loop: true, callback: () => { pose = pose % nb + 1; this.poser(perso, 'marche' + pose); } });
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
  scene: Niveau3,
});
