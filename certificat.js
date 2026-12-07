// ====== LA PAGE DE FIN : LE CERTIFICAT DE VALORISTE (carte blanche d'Yvan, 11 octobre) ======
// Les points de tous les niveaux joués s'additionnent ; selon le pourcentage obtenu, le joueur devient
// valoriste débutant, intermédiaire ou confirmé. Les quatre bénévoles applaudissent autour.
// La partie (prénom, scores) est gardée par la page-cadre les-coulisses-du-tri.html.
// ====== RÉGLAGES (à modifier ici) ======
const LARGEUR = 1376;
const HAUTEUR = 768;
const FOND = 'quai-fond';                 // le décor (assets/decors, sans .jpg)
const PAGE_ACCUEIL = 'accueil-proposition.html';   // la première page (adoptée le 12 octobre)
const PAGE_SORTIE = 'credits.html';      // le bouton « Sortie » mène au générique (les crédits)

// Les seuils du certificat, en pourcentage des points possibles
const SEUIL_INTERMEDIAIRE = 50;           // à partir de 50 % : intermédiaire
const SEUIL_CONFIRME = 80;                // à partir de 80 % : confirmé
const NIVEAUX_CERTIFICAT = {
  debutant:      { titre: 'de valoriste débutant',      etoiles: 1, message: 'Un bon début dans les coulisses du tri : c\'est en triant qu\'on devient valoriste\u00a0!' },
  intermediaire: { titre: 'de valoriste intermédiaire', etoiles: 2, message: 'Tu connais déjà bien les coulisses du tri. Encore quelques objets, et tu seras incollable\u00a0!' },
  confirme:      { titre: 'de valoriste confirmé',      etoiles: 3, message: 'Les coulisses du tri n\'ont plus de secret pour toi. Le dépôt t\'attend\u00a0!' },
};
const LIEU = 'À Redon';
const SIGNATURE = 'L\'équipe de La Redonnerie';

// Les bénévoles qui applaudissent (deux à gauche, deux à droite)
const BENEVOLES = ['goudroune', 'marthe', 'remi', 'sylvain'];
const TAILLE_BENEVOLE = 320;

const VERT = 0x80cc29, JAUNE = 0xf9aa25, TURQUOISE = 0x00939d, ORANGE = 0xf46a26;
const COULEURS = [VERT, JAUNE, TURQUOISE, ORANGE];
const POLICE = 'Atma, sans-serif';

class Certificat extends Phaser.Scene {
  constructor() { super('Certificat'); }

  preload() {
    this.load.image('fond', 'assets/decors/' + FOND + '.jpg');
    this.load.image('logo', 'assets/logos/logo-redonnerie-long-recadre.png');
    this.load.image('papillon', 'assets/charte/papillon.png');
    for (const b of BENEVOLES) for (const p of ['face', 'bravo', 'marche1']) this.load.image(b + '-' + p, 'assets/personnages/' + b + '-' + p + '.png');
    this.load.audio('certificat', ['assets/sons/certificat.ogg', 'assets/sons/certificat.mp3']);   // son choisi par Yvan (13 oct.)
  }

  async create() {
    try { await document.fonts.load('600 24px Atma'); } catch (e) { /* police de secours */ }
    this.cameras.main.fadeIn(600, 255, 255, 255);

    // La partie : celle de la page-cadre, ou un exemple si la page est ouverte seule (pour la tester)
    const cadre = (window.parent !== window && window.parent.partie) ? window.parent : null;
    this.cadre = cadre;
    const partie = cadre ? cadre.partie : {
      prenom: 'Yvan (exemple)',
      niveaux: { niveau1: { nom: 'Les incontournables', score: 87, max: 100 }, niveau2: { nom: 'Les ODI · Les ODP', score: 93, max: 100 }, niveau3: { nom: 'Tri : les bons choix', score: 74, max: 100 } },
    };
    const liste = Object.values(partie.niveaux);
    const total = liste.reduce((s, n) => s + n.score, 0);
    const max = liste.reduce((s, n) => s + n.max, 0);
    const pourcent = max ? Math.round(total * 100 / max) : 0;
    const rang = pourcent >= SEUIL_CONFIRME ? 'confirme' : (pourcent >= SEUIL_INTERMEDIAIRE ? 'intermediaire' : 'debutant');
    const cert = NIVEAUX_CERTIFICAT[rang];

    this.add.image(LARGEUR / 2, HAUTEUR / 2, 'fond').setDisplaySize(LARGEUR, HAUTEUR);
    this.add.rectangle(LARGEUR / 2, HAUTEUR / 2, LARGEUR, HAUTEUR, 0x1f2d3d, 0.35);

    // ---- Le certificat ----
    const cx = LARGEUR / 2, L = 760, H = 640, haut = 34;
    const g = this.add.graphics().setDepth(2);
    g.fillStyle(0x000000, 0.3).fillRoundedRect(cx - L / 2 + 8, haut + 10, L, H, 18);
    g.fillStyle(0xfffaf0, 1).fillRoundedRect(cx - L / 2, haut, L, H, 18);
    g.lineStyle(8, TURQUOISE, 1).strokeRoundedRect(cx - L / 2 + 14, haut + 14, L - 28, H - 28, 12);
    g.lineStyle(2, ORANGE, 1).strokeRoundedRect(cx - L / 2 + 26, haut + 26, L - 52, H - 52, 8);
    // Des coins de couleur, comme une bordure de diplôme
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], i) => {
      g.fillStyle(COULEURS[i], 1).fillCircle(cx + sx * (L / 2 - 26), haut + H / 2 + sy * (H / 2 - 26), 12);
    });

    const logo = this.add.image(cx, haut + 78, 'logo').setDepth(3);
    logo.setScale(Math.min(300 / logo.width, 88 / logo.height));
    const texte = (y, t, taille, couleur, extra = {}) => this.add.text(cx, y, t, { fontFamily: POLICE, fontSize: taille + 'px', color: couleur, fontStyle: 'bold', align: 'center', resolution: 2, ...extra }).setOrigin(0.5).setDepth(3);
    texte(haut + 168, 'CERTIFICAT', 64, '#00939d', { letterSpacing: 6 });
    texte(haut + 228, cert.titre, 40, '#f46a26');

    // Les étoiles : 1, 2 ou 3 selon le niveau
    for (let i = 0; i < 3; i++) {
      const e = texte(haut + 282, '★', 48, i < cert.etoiles ? '#f9aa25' : '#e0dccf', { fontFamily: 'sans-serif' });
      e.x = cx + (i - 1) * 58;
      if (i < cert.etoiles) this.tweens.add({ targets: e, scale: { from: 0, to: 1 }, duration: 500, delay: 700 + i * 250, ease: 'Back.easeOut' });
    }

    if (partie.prenom) {
      texte(haut + 330, 'décerné à', 22, '#777777');
      texte(haut + 378, partie.prenom, 54, '#1f2d3d');
    } else {
      texte(haut + 352, 'pour avoir relevé le défi des Coulisses du tri', 26, '#1f2d3d');
    }
    texte(haut + 440, cert.message, 22, '#333333', { fontStyle: 'normal', wordWrap: { width: L - 140 } });
    texte(haut + 496, 'Score : ' + total + ' points sur ' + max + '  (' + pourcent + ' %)', 28, '#00939d');
    // Le détail par niveau, deux niveaux par ligne
    const details = liste.map(n => n.nom + '\u00a0: ' + n.score + '\u00a0/\u00a0' + n.max);
    const lignes = []; for (let i = 0; i < details.length; i += 2) lignes.push(details.slice(i, i + 2).join('   ·   '));
    texte(haut + 534 + (lignes.length - 1) * 10, lignes.join('\n'), 17, '#666666', { fontStyle: 'normal', lineSpacing: 2 });

    // La date, le lieu et la signature
    const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    this.add.text(cx - L / 2 + 60, haut + H - 62, LIEU + ', le ' + date, { fontFamily: POLICE, fontSize: '20px', color: '#555555', resolution: 2 }).setOrigin(0, 0.5).setDepth(3);
    this.add.text(cx + L / 2 - 110, haut + H - 62, SIGNATURE, { fontFamily: POLICE, fontSize: '22px', color: '#1f2d3d', fontStyle: 'bold', resolution: 2 }).setOrigin(1, 0.5).setDepth(3);
    this.add.image(cx + L / 2 - 76, haut + H - 66, 'papillon').setScale(0.16).setDepth(3);

    // ---- Les bénévoles qui applaudissent ----
    const places = [[150, false], [300, false], [LARGEUR - 300, true], [LARGEUR - 150, true]];
    BENEVOLES.forEach((nom, i) => {
      const [x, miroir] = places[i];
      const b = this.add.image(x, HAUTEUR - 8, nom + '-face').setOrigin(0.5, 1).setDepth(4 + (i === 1 || i === 2 ? 0 : 1));
      const poser = (pose) => {
        b.setTexture(nom + '-' + pose).setFlipX(miroir && pose !== 'face');
        const ref = pose === 'face' ? b.height : this.textures.get(nom + '-marche1').getSourceImage().height;
        b.setScale(TAILLE_BENEVOLE / ref);
      };
      poser('face');
      let bravo = false;
      this.time.addEvent({ delay: 650, startAt: i * 160, loop: true, callback: () => { bravo = !bravo; poser(bravo ? 'bravo' : 'face'); } });
    });

    // ---- Les confettis ----
    this.confettis();
    this.time.addEvent({ delay: 2600, repeat: 2, callback: () => this.confettis() });

    // Le petit son de bravo (sauf si le son est coupé)
    const sons = cadre && cadre.sons ? cadre.sons : null;
    if (!(sons && sons.coupes()) && this.cache.audio.exists('certificat')) this.sound.play('certificat', { volume: sons ? sons.volume * (sons.parSon.certificat ?? 1) : 0.7 });

    // ---- Le bouton « Sortie » : il mène au générique ; « Rejouer une partie » est là-bas ----
    this.creerBouton(cx, haut + H + 2, 'Sortie  ▶', TURQUOISE, () => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.time.delayedCall(550, () => { window.location.href = PAGE_SORTIE; });
    });
  }

  confettis() {
    for (let i = 0; i < 70; i++) {
      const c = this.add.rectangle(Phaser.Math.Between(0, LARGEUR), Phaser.Math.Between(-200, -10), Phaser.Math.Between(8, 14), Phaser.Math.Between(14, 22), Phaser.Utils.Array.GetRandom(COULEURS)).setDepth(10);
      c.angle = Phaser.Math.Between(0, 360);
      this.tweens.add({
        targets: c, y: HAUTEUR + 40, x: c.x + Phaser.Math.Between(-120, 120), angle: c.angle + Phaser.Math.Between(180, 720),
        duration: Phaser.Math.Between(2600, 4600), ease: 'Sine.easeIn', onComplete: () => c.destroy(),
      });
    }
  }

  creerBouton(x, y, texte, couleur, action) {
    const t = this.add.text(0, 0, texte, { fontFamily: POLICE, fontSize: '26px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
    const l = t.width + 50, h = t.height + 20;
    const f = this.add.graphics();
    f.fillStyle(0x000000, 0.25).fillRoundedRect(-l / 2 + 3, -h / 2 + 4, l, h, 14);
    f.fillStyle(couleur, 1).fillRoundedRect(-l / 2, -h / 2, l, h, 14);
    const b = this.add.container(x, y, [f, t]).setDepth(12);
    b.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-l / 2, -h / 2, l, h), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    b.on('pointerover', () => b.setScale(1.06));
    b.on('pointerout', () => b.setScale(1));
    b.on('pointerdown', action);
    return b;
  }
}

window.JEU = new Phaser.Game({
  type: location.search.includes('canvas') ? Phaser.CANVAS : Phaser.AUTO,   // ?canvas = mode de secours sans WebGL
  parent: 'jeu',
  width: LARGEUR,
  height: HAUTEUR,
  backgroundColor: '#ffffff',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: Certificat,
});
