// Mouvement du site. Rien ici n'est nécessaire pour lire ou utiliser la page.
const html = document.documentElement;
const calme = matchMedia('(prefers-reduced-motion:reduce)');
const large = matchMedia('(min-width:700px)');
let scenes = [];

const repli = () => {
  html.classList.remove('trois-d', 'pret');
  scenes.forEach(s => s.arrete());
  scenes = [];
};

async function troisD() {
  if (!html.classList.contains('trois-d')) return;
  try {
    const [{ accueil, clavier }, { tuiles }] = await Promise.all([import('./keys3d.js'), import('./tiles3d.js')]);
    if (!html.classList.contains('trois-d')) return; // trop tard, le clavier 2D est déjà affiché
    scenes.push(accueil(document.getElementById('c-accueil'), document.querySelectorAll('.initiales button'), repli));
    scenes.push(clavier(document.getElementById('c-clavier'), document.querySelectorAll('.groupe button'), repli));
    scenes.push(tuiles(document.querySelectorAll('.vue'), repli));
    html.classList.add('pret');
  } catch (e) {
    console.warn('3D indisponible, clavier 2D affiché', e);
    repli();
  }
}

async function mouvement() {
  const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]);
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis();
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // chaque section recule pendant que la suivante passe dessus
  const secs = [...document.querySelectorAll('.accueil, .sec')];
  secs.slice(1).forEach((s, i) => {
    const avant = secs[i].matches('.cadre') ? secs[i] : secs[i].querySelector('.cadre');
    gsap.to(avant, { y: () => innerHeight * .12, opacity: .3, ease: 'none', scrollTrigger: { trigger: s, start: 'top 60%', end: 'top top', scrub: true, invalidateOnRefresh: true } });
  });

  // révélations : jamais sur ce qui est déjà à l'écran
  const cibles = '.sec h2, .intro, .projets > *, .apropos > div, .frise li, .lecture, .groupes, .hors header p, .hors article, .contact .stage, .mail';
  gsap.utils.toArray(cibles).filter(el => el.getBoundingClientRect().top > innerHeight).forEach(el =>
    gsap.from(el, { y: 64, opacity: 0, duration: .9, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));

  // photos : léger décalage au scroll, le zoom cache les bords
  gsap.utils.toArray('.photo img').forEach(el =>
    gsap.fromTo(el, { scale: 1.1, yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: el.parentNode, scrub: true } }));

  // changement de section : cinq touches montent, on saute, elles s'en vont
  const rideau = document.getElementById('rideau'), lames = rideau.children;
  let enCours = false;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.matches('.saut') || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const cible = document.querySelector(a.hash);
    if (!cible) return;
    e.preventDefault();
    if (enCours) return;
    enCours = true;
    gsap.timeline({ onComplete: () => { enCours = false; } })
      .set(rideau, { visibility: 'visible' })
      .fromTo(lames, { yPercent: 101, y: 0 }, { yPercent: 0, duration: .45, ease: 'expo.inOut', stagger: .05 })
      .add(() => {
        history.pushState(null, '', a.hash);
        lenis.scrollTo(a.hash === '#contenu' ? 0 : cible, { immediate: true, force: true });
        cible.tabIndex = -1;
        cible.focus({ preventScroll: true });
        ScrollTrigger.update();
      })
      .to(lames, { yPercent: -101, duration: .5, ease: 'expo.inOut', stagger: .05 }, '+=.05')
      .set(rideau, { visibility: 'hidden' });
  });

  // la hauteur change quand on passe de la 3D au clavier 2D, ou quand les polices arrivent
  new ResizeObserver(() => ScrollTrigger.refresh()).observe(document.getElementById('groupes'));
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}

large.addEventListener('change', e => { if (!e.matches) repli(); });
calme.addEventListener('change', () => location.reload());
troisD();
if (!calme.matches) mouvement().catch(e => console.warn('Animations indisponibles', e));
