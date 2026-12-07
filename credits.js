// ====== LA PAGE DES CRÉDITS : le générique de fin (d'après les notes d'Yvan du 12 octobre) ======
// On y arrive par le bouton « Sortie » du certificat. Le générique défile comme au cinéma :
// qui a fait le jeu, comment, avec quels outils, et les remerciements. Puis « Rejouer une partie ».
// ====== RÉGLAGES (à modifier ici) ======
const LARGEUR = 1376;
const HAUTEUR = 768;
const FOND = 'entrepot-stockage';        // le décor (assets/decors, sans .jpg)
const PAGE_REJOUER = 'echauffement.html';   // « Rejouer une partie » repart de la page de téléchargement (choix d'Yvan, 12 octobre)
const VITESSE_GENERIQUE = 42;            // vitesse du défilement (pixels par seconde) ; un clic maintenu accélère
const HAUT_GENERIQUE = 150, BAS_GENERIQUE = 650;   // la zone où le texte est visible

// LE GÉNÉRIQUE : une ligne par rubrique. Ce qui est marqué « aCompleter: true » s'affiche en orange
// avec ⚠ : c'est à vérifier ou à compléter par Yvan avant le 21 octobre.
// Une ligne { image: '…' } affiche un logo (assets/logos), sur une carte blanche.
const GENERIQUE = [
  { titre: 'Les coulisses du tri' },
  { noms: ['Un jeu de La Redonnerie, recyclerie à Redon'] },
  { rubrique: 'Un projet de formation', noms: [
    'Ce projet a été réalisé dans le cadre de la formation suivie par Yvan :',
    '« Produire et réviser du contenu professionnel multimédia',
    'en utilisant les outils d\'Intelligence Artificielle Générative (IAG)',
    'de façon responsable »',
    'Il sera présenté devant le jury pour l\'obtention de la certification',
    'RS6891, enregistrée au Répertoire spécifique de France compétences',
    'et délivrée par Certifopac'] },
  { image: 'france-competences-recadre', hauteur: 80 },
  { rubrique: 'Idée, scénario et croquis', noms: ['Yvan, valoriste à La Redonnerie'] },
  { rubrique: 'Personnages, décors et objets', noms: ['Yvan, d\'après ses photos de l\'entrepôt', 'et des images retouchées avec l\'IA'] },
  { rubrique: 'Les outils d\'images utilisés', noms: ['Nano Banana, Flow et Canva'] },
  { rubrique: 'Programmation', noms: ['Claude Code (Claude, d\'Anthropic)', 'sous la direction d\'Yvan'] },
  { rubrique: 'Moteur de jeu', noms: ['Phaser 4.2.1, un logiciel libre'] },
  { rubrique: 'Polices', noms: ['Atma et Barlow Semi Condensed'] },
  { rubrique: 'Musique et bruitages', noms: ['Sons et musique par Sounddino (sounddino.com)', 'Musique : « Eco Pulse »'] },
  { rubrique: 'Les règles de tri et les questions', noms: ['Yvan et l\'équipe de La Redonnerie'] },
  { rubrique: 'Sources', noms: ['Ecomaison · Refashion · INEC · ADEME', 'Observatoire national des ressourceries et recycleries'] },
  { rubrique: 'Les personnages', noms: ['Goudroune, Marthe, Rémi, Sylvain, Jeannine, Brina…', 'leurs prénoms sont inventés'] },
  { rubrique: 'Comment ?', noms: ['Pas à pas, en apprenant :', 'Yvan dirigeait, Claude construisait et expliquait,', 'et tout est noté dans un cahier papier.'] },
  { rubrique: 'L\'ordinateur', noms: ['un PC sous Linux Mint, reconditionné par Yvan à La Redonnerie', 'dans le cadre de la mise en place du projet', 'de création de l\'atelier Valorisation informatique'] },
  { rubrique: 'Fabriqué', noms: ['du 30 septembre au 12 octobre 2026'] },
  { rubrique: 'Merci', noms: ['à toute l\'équipe de La Redonnerie,', 'salariés et bénévoles'] },
  { rubrique: 'Les logos', noms: ['appartiennent aux éco-organismes et aux partenaires'] },
  { titre: 'Merci d\'avoir joué !' },
];

// Les bénévoles qui saluent en bas de l'écran
const BENEVOLES = [['goudroune', 150], ['sylvain', 330], ['marthe', LARGEUR - 330], ['remi', LARGEUR - 150]];
const TAILLE_BENEVOLE = 300;

const VERT = 0x80cc29, JAUNE = 0xf9aa25, TURQUOISE = 0x00939d, ORANGE = 0xf46a26;
const COULEURS_RUBRIQUES = ['#80cc29', '#f9aa25', '#3fc4cc', '#f46a26'];
const POLICE = 'Atma, sans-serif';

class Credits extends Phaser.Scene {
  constructor() { super('Credits'); }

  preload() {
    this.load.image('fond', 'assets/decors/' + FOND + '.jpg');
    this.load.image('logo', 'assets/logos/logo-redonnerie-long-recadre.png');
    this.load.image('papillon', 'assets/charte/papillon.png');
    for (const r of GENERIQUE) if (r.image) this.load.image(r.image, 'assets/logos/' + r.image + '.png');
    for (const [b] of BENEVOLES) for (const p of ['face', 'bravo', 'marche1']) this.load.image(b + '-' + p, 'assets/personnages/' + b + '-' + p + '.png');
  }

  async create() {
    try { await document.fonts.load('600 24px Atma'); } catch (e) { /* police de secours */ }
    this.cameras.main.fadeIn(600, 0, 0, 0);
    this.add.image(LARGEUR / 2, HAUTEUR / 2, 'fond').setDisplaySize(LARGEUR, HAUTEUR);
    this.add.rectangle(LARGEUR / 2, HAUTEUR / 2, LARGEUR, HAUTEUR, 0x0d1b26, 0.72);   // la salle s'éteint, comme au cinéma

    // En haut : le logo et le mot « Générique »
    const logo = this.add.image(LARGEUR / 2, 56, 'logo').setDepth(5);
    logo.setScale(Math.min(330 / logo.width, 70 / logo.height));
    this.add.text(LARGEUR / 2, 112, 'GÉNÉRIQUE', { fontFamily: POLICE, fontStyle: '600', fontSize: '24px', color: '#ffffff', letterSpacing: 8, resolution: 2 }).setOrigin(0.5).setAlpha(0.75).setDepth(5);

    this.creerGenerique();
    this.creerBenevoles();
    // « Rejouer une partie » n'apparaît qu'à la fin du générique (choix d'Yvan, 12 octobre)
    this.boutonRejouer = this.creerBouton(LARGEUR / 2, HAUTEUR - 52, '↻  Rejouer une partie', ORANGE, () => this.rejouer()).setVisible(false);
    this.boutonRejouer.disableInteractive();

    // Un clic maintenu fait défiler plus vite
    this.vitesse = VITESSE_GENERIQUE;
    this.input.on('pointerdown', () => { this.vitesse = VITESSE_GENERIQUE * 5; });
    this.input.on('pointerup', () => { this.vitesse = VITESSE_GENERIQUE; });
    this.input.keyboard.on('keydown-ENTER', () => { if (this.finVue) this.rejouer(); });
  }

  // ---------- Le générique qui défile ----------
  creerGenerique() {
    this.lignes = [];
    let y = BAS_GENERIQUE + 30, n = 0;
    const ajouter = (texte, style, ecart) => {
      const t = this.add.text(LARGEUR / 2, Math.round(y), texte, { fontFamily: POLICE, align: 'center', resolution: 2, ...style }).setOrigin(0.5, 0).setDepth(3);
      this.lignes.push(t);
      y += t.height + ecart;
    };
    for (const r of GENERIQUE) {
      if (r.image) {
        // un logo, posé sur une carte blanche pour qu'il reste lisible sur le fond sombre
        const im = this.add.image(0, 0, r.image);
        im.setScale((r.hauteur || 80) / im.height);
        const l = im.displayWidth + 40, h = im.displayHeight + 28;
        const g = this.add.graphics();
        g.fillStyle(0xffffff, 1).fillRoundedRect(-l / 2, -h / 2, l, h, 14);
        const c = this.add.container(LARGEUR / 2, Math.round(y + h / 2), [g, im]).setDepth(3);
        c.yHaut = -h / 2;                     // pour le fondu : on regarde le haut de la carte
        this.lignes.push(c);
        y += h + 40;
        continue;
      }
      if (r.titre) {
        y += 20;
        ajouter(r.titre, { fontStyle: '600', fontSize: '56px', color: '#ffffff', stroke: '#00939d', strokeThickness: 8 }, 24);
        continue;
      }
      if (r.rubrique) ajouter(r.rubrique.toUpperCase(), { fontStyle: '600', fontSize: '22px', color: COULEURS_RUBRIQUES[n++ % 4], letterSpacing: 3 }, 6);
      for (const nom of r.noms || []) {
        ajouter((r.aCompleter ? '⚠  ' : '') + nom, { fontSize: '30px', color: r.aCompleter ? '#f9aa25' : '#ffffff', fontStyle: r.aCompleter ? 'italic' : 'normal' }, 4);
      }
      y += 34;
    }
    this.finGenerique = y;
    // Le papillon accompagne le défilement
    this.papillon = this.add.image(LARGEUR / 2 + 330, BAS_GENERIQUE, 'papillon').setScale(0.22).setDepth(2);   // il vole derrière le texte
    this.tweens.add({ targets: this.papillon, scaleX: 0.07, duration: 170, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: this.papillon, x: LARGEUR / 2 - 330, duration: 7000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: this.papillon, y: HAUT_GENERIQUE + 60, duration: 4300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  update(temps, delta) {
    if (!this.lignes) return;
    const d = this.vitesse * delta / 1000;
    const derniere = this.lignes[this.lignes.length - 1];
    // Le dernier titre (« Merci d'avoir joué ! ») s'arrête au milieu de l'écran
    const arret = (HAUT_GENERIQUE + BAS_GENERIQUE) / 2 - derniere.height / 2;
    const avance = derniere.y - d < arret ? derniere.y - arret : d;
    if (!this.finVue && derniere.y - avance <= arret + 0.5) this.montrerRejouer();
    for (const t of this.lignes) {
      t.y -= avance;
      // Les lignes apparaissent en bas et disparaissent en haut, en fondu
      const yt = t.y + (t.yHaut || 0);
      const haut = Phaser.Math.Clamp((yt - HAUT_GENERIQUE) / 70, 0, 1);
      const bas = Phaser.Math.Clamp((BAS_GENERIQUE - yt) / 70, 0, 1);
      t.setAlpha(Math.min(haut, bas));
    }
  }

  // ---------- Les bénévoles, en bas ----------
  creerBenevoles() {
    BENEVOLES.forEach(([nom, x], i) => {
      const p = this.add.image(x, HAUTEUR + 6, nom + '-face').setOrigin(0.5, 1).setDepth(6);
      const echelle = TAILLE_BENEVOLE / p.height;
      p.setScale(echelle).setFlipX(i >= 2);
      let bravo = false;
      this.time.addEvent({ delay: 1100, startAt: i * 280, loop: true, callback: () => {
        bravo = !bravo;
        p.setTexture(nom + (bravo ? '-bravo' : '-face'));
        p.setScale(TAILLE_BENEVOLE / (bravo ? this.textures.get(nom + '-marche1').getSourceImage().height : p.height));   // même règle de taille que dans les niveaux
      } });
    });
  }

  // La fin du générique : le bouton « Rejouer une partie » arrive en douceur
  montrerRejouer() {
    this.finVue = true;
    const b = this.boutonRejouer;
    b.setVisible(true).setAlpha(0).setInteractive();
    this.tweens.add({ targets: b, alpha: 1, duration: 600 });
  }

  rejouer() {
    if (!this.finVue) return;
    if (this.parti) return;
    this.parti = true;
    const cadre = (window.parent !== window && window.parent.partie) ? window.parent : null;
    if (cadre) cadre.partie.nouvelle();
    this.cameras.main.fadeOut(450, 255, 255, 255);
    this.time.delayedCall(500, () => { window.location.href = PAGE_REJOUER; });
  }

  creerBouton(x, y, texte, couleur, action) {
    const t = this.add.text(0, 0, texte, { fontFamily: POLICE, fontSize: '28px', color: '#ffffff', fontStyle: 'bold', resolution: 2 }).setOrigin(0.5);
    const l = t.width + 54, h = t.height + 22;
    const f = this.add.graphics();
    f.fillStyle(0x000000, 0.35).fillRoundedRect(-l / 2 + 3, -h / 2 + 5, l, h, 16);
    f.fillStyle(couleur, 1).fillRoundedRect(-l / 2, -h / 2, l, h, 16);
    f.lineStyle(3, 0xffffff, 1).strokeRoundedRect(-l / 2, -h / 2, l, h, 16);
    const b = this.add.container(x, y, [f, t]).setDepth(12);
    b.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-l / 2, -h / 2, l, h), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    b.on('pointerover', () => b.setScale(1.06));
    b.on('pointerout', () => b.setScale(1));
    b.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); action(); });
    this.tweens.add({ targets: b, scale: 1.04, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return b;
  }
}

window.JEU = new Phaser.Game({
  type: location.search.includes('canvas') ? Phaser.CANVAS : Phaser.AUTO,   // ?canvas = mode de secours sans WebGL
  parent: 'jeu',
  width: LARGEUR,
  height: HAUTEUR,
  backgroundColor: '#000000',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: Credits,
});
