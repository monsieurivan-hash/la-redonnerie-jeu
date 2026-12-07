// ====== LA PAGE-CADRE : la musique et le plein écran du jeu ======
// Les écrans du jeu s'affichent dans le cadre « ecran ». Ce fichier reste actif pendant toute la partie.
// Raccourcis clavier, partout dans le jeu :  M = couper / remettre le son   F = plein écran
// ====== RÉGLAGES ======
const MUSIQUE_ACTIVE = true;   // la musique « Eco Pulse » choisie par Yvan le 13 oct. (false = pas de musique)
const VOLUME_MENUS = 0.35;        // à l'accueil et au Quai des Dons (de 0 à 1)
const VOLUME_NIVEAUX = 0.18;  // pendant les niveaux : plus doux, pour garder la tête à réfléchir
const VOLUME_BRUITAGES = 0.7; // le volume général des petits sons (de 0 à 1) : il les monte ou les baisse tous ensemble
// Le réglage son par son : 1 = normal, 0.5 = deux fois moins fort, 1.2 = un peu plus fort
const VOLUME_PAR_SON = {
  reussite: 1,     // la bonne réponse (bonne-reponse)
  erreur: 1,       // la mauvaise réponse (mauvaise-reponse)
  bravo: 1,        // le niveau terminé (niveau-complet)
  nouveau: 1,      // quand on entre dans un niveau (nouveau-niveau)
  chrono: 0.6,     // le tic-tac pendant le quiz (chrono-carte)
  certificat: 1,   // l'arrivée sur le certificat (certificat)
};
const DUREE_FONDU = 900;      // le passage d'un volume à l'autre, en millisecondes

const ecran = document.getElementById('ecran');
const audio = document.getElementById('musique');
audio.volume = 0;

// ---- La musique ----
let volumeVoulu = VOLUME_MENUS;
let fondu = null;
window.musique = {
  coupee: false,
  // La musique ne peut démarrer qu'après un premier clic (règle des navigateurs)
  demarrer() {
    if (!MUSIQUE_ACTIVE || !audio.paused || this.coupee) return;
    audio.play().then(() => allerAuVolume(volumeVoulu)).catch(() => { /* pas encore de clic : on réessaiera */ });
  },
  basculer() {
    this.coupee = !this.coupee;
    if (!MUSIQUE_ACTIVE) return this.coupee;   // sans musique, le bouton garde juste en mémoire « son coupé » (pour les futurs bruitages)
    if (this.coupee) allerAuVolume(0, () => audio.pause());
    else { audio.play().catch(() => {}); allerAuVolume(volumeVoulu); }
    return this.coupee;
  },
};

function allerAuVolume(cible, ensuite) {
  clearInterval(fondu);
  const depart = audio.volume, debut = performance.now();
  fondu = setInterval(() => {
    const t = Math.min(1, (performance.now() - debut) / DUREE_FONDU);
    audio.volume = depart + (cible - depart) * t;
    if (t >= 1) { clearInterval(fondu); if (ensuite) ensuite(); }
  }, 30);
}

// ---- Les bruitages : les niveaux viennent lire ici le volume et savoir si le son est coupé ----
window.sons = { volume: VOLUME_BRUITAGES, parSon: VOLUME_PAR_SON, coupes: () => window.musique.coupee };

// ---- Le son « nouveau niveau » : il est joué ici, dans la page-cadre, quand un niveau s'ouvre ----
const sonNouveauNiveau = new Audio();
sonNouveauNiveau.src = 'assets/sons/nouveau-niveau.' + (sonNouveauNiveau.canPlayType('audio/ogg') ? 'ogg' : 'mp3');

// ---- La partie en cours : le prénom, les niveaux déjà joués, les points ----
// Elle est gardée ici, dans la page-cadre : elle ne s'efface pas quand on change d'écran,
// seulement quand on recharge la page ou qu'on clique « Nouvelle partie » sur le certificat.
window.partie = {
  prenom: '',
  prenomDemande: false,
  niveaux: {},                       // exemple : { niveau1: { nom: 'Les incontournables', score: 87, max: 100 } }
  enregistrer(id, nom, score, max) { if (!this.niveaux[id]) this.niveaux[id] = { nom, score, max }; },   // seul le 1er passage compte
  fait(id) { return !!this.niveaux[id]; },
  total() { return Object.values(this.niveaux).reduce((s, n) => s + n.score, 0); },
  maximum() { return Object.values(this.niveaux).reduce((s, n) => s + n.max, 0); },
  nouvelle() { this.prenom = ''; this.prenomDemande = false; this.niveaux = {}; },
};

// ---- La fenêtre du prénom ----
window.demanderPrenom = (ensuite) => {
  const fenetre = document.getElementById('prenom');
  const champ = document.getElementById('prenom-champ');
  window.partie.prenomDemande = true;
  const fermer = (prenom) => {
    window.partie.prenom = prenom.trim().slice(0, 20);
    fenetre.style.display = 'none';
    ecran.contentWindow.focus();
    if (ensuite) ensuite();
  };
  document.getElementById('prenom-ok').onclick = () => fermer(champ.value);
  document.getElementById('prenom-passer').onclick = () => fermer('');
  champ.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') fermer(champ.value); };
  champ.value = '';
  fenetre.style.display = 'flex';
  setTimeout(() => champ.focus(), 50);
};

// ---- Le plein écran ----
window.pleinEcran = {
  actif() { return !!document.fullscreenElement; },
  entrer() { if (!this.actif() && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); },
  basculer() { if (this.actif()) document.exitFullscreen(); else this.entrer(); },
};

// ---- À chaque nouvel écran ----
ecran.addEventListener('load', () => {
  const page = ecran.contentWindow.location.pathname;
  document.title = ecran.contentDocument.title || document.title;
  // Pendant les niveaux, la musique se fait plus douce
  const estUnNiveau = /niveau\d|quiz/.test(page);
  volumeVoulu = estUnNiveau ? VOLUME_NIVEAUX : VOLUME_MENUS;
  if (!audio.paused && !window.musique.coupee) allerAuVolume(volumeVoulu);
  // On entre dans un niveau : le petit son d'arrivée
  if (estUnNiveau && !window.musique.coupee) {
    sonNouveauNiveau.currentTime = 0;
    sonNouveauNiveau.volume = Math.min(1, VOLUME_BRUITAGES * (VOLUME_PAR_SON.nouveau ?? 1));
    sonNouveauNiveau.play().catch(() => {});
  }
  // Le premier clic ou la première touche lance la musique ; M et F sont les raccourcis
  const doc = ecran.contentWindow;
  doc.addEventListener('pointerdown', () => window.musique.demarrer());
  doc.addEventListener('keydown', (e) => {
    window.musique.demarrer();
    if (e.key === 'm' || e.key === 'M') window.musique.basculer();
    if (e.key === 'f' || e.key === 'F') window.pleinEcran.basculer();
  });
  ecran.contentWindow.focus();
});

// ---- On essaie de lancer la musique dès l'ouverture du jeu ----
// La plupart des navigateurs refusent tant qu'on n'a pas cliqué : elle démarre alors au premier clic ou à la première touche.
window.musique.demarrer();
