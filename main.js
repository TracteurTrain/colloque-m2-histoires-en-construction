/* ==========================================================
   Histoire en Construction – script
   1. Reflets : copies floues et en miroir du décor (ordinateur)
   2. Palettes : changent selon la section affichée
   3. Défilement : titre qui rétrécit, ouvriers qui tombent,
      mot CONSTRUCTION qui défile
   Sans JavaScript, le site reste lisible.
   ========================================================== */

const racine = document.documentElement;
const DISTANCE = 0.5;   // le titre et les ouvriers finissent leur mouvement après ce « nombre d'écrans » de défilement

document.addEventListener('DOMContentLoaded', () => {
  creerReflets();
  initPalettes();
  initDefilement();
});


/* ---------- 1. Reflets ---------- */
function creerReflets() {
  const calques = document.querySelectorAll('body > .calque');
  ['gauche', 'droite'].forEach((cote) => {
    const reflet = document.createElement('div');
    reflet.className = `reflet reflet--${cote}`;
    reflet.setAttribute('aria-hidden', 'true');
    reflet.inert = true;
    calques.forEach((calque) => reflet.appendChild(calque.cloneNode(true)));
    document.body.prepend(reflet);
  });
}


/* ---------- 2. Palettes ----------
   Chaque section porte un data-palette (1 à 6). Quand une section passe
   au milieu de l'écran, elle devient la palette active ; le CSS anime
   le changement de couleurs. */
function initPalettes() {
  const observateur = new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (entree.isIntersecting) racine.dataset.palette = entree.target.dataset.palette;
    });
  }, { rootMargin: '-50% 0px -50% 0px' });

  document.querySelectorAll('[data-palette]').forEach((section) => observateur.observe(section));
}


/* ---------- 3. Défilement ---------- */
function initDefilement() {
  const pistes = document.querySelectorAll('.construction-track');
  const ouvrier = document.querySelector('body > .worker-area .worker');
  const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let enAttente = false;

  /* Répète le mot CONSTRUCTION pour couvrir tout l'écran, et mesure
     le « pas » (hauteur d'une répétition) */
  function remplirPistes() {}

/* Distance de chute des ouvriers : de la moitié de l'écran jusqu'en bas */
  function mesurerOuvriers() {
    const hauteur = ouvrier.offsetHeight;
    const bas = parseFloat(getComputedStyle(ouvrier.parentElement).bottom) || 0;
    racine.style.setProperty('--hauteur-ouvriers', `${hauteur}px`);
    racine.style.setProperty('--chute', `${Math.max(window.innerHeight / 2 - hauteur - bas, 0)}px`);
  }

  function miseAJour() {
    const defilement = window.scrollY;
    const progres = Math.min(defilement / (window.innerHeight * DISTANCE), 1);
    racine.style.setProperty('--progres', progres.toFixed(4));

    if (!mouvementReduit) {
      pistes.forEach((piste) => {
        const depart = window.innerHeight * 0.45;

        const decalage = Math.min(
          window.scrollY,
          depart
        );

        piste.style.transform =
          `translateY(${depart - decalage}px)`;
      });
    }

    enAttente = false;
  }

  function mesurerTout() {
    remplirPistes();
    mesurerOuvriers();
    miseAJour();
  }

  window.addEventListener('scroll', () => {
    if (!enAttente) {
      enAttente = true;
      requestAnimationFrame(miseAJour);
    }
  }, { passive: true });

  window.addEventListener('resize', mesurerTout);
  window.addEventListener('load', mesurerTout);
  ouvrier.addEventListener('load', mesurerTout);
  mesurerTout();
}