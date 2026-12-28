import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { COULEURS, decor, matiere } from './keys3d.js';

const { damp, clamp } = THREE.MathUtils;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const doux = t => 1 - (1 - clamp(t, 0, 1)) ** 4;

const mat = Object.fromEntries(Object.entries({ ...COULEURS, blanc: '#F5F5F7', gris: '#4A4A58' }).map(([n, c]) => [n, matiere(c)]));
const pose = (forme, couleur, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(forme, mat[couleur]);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};
const bloc = (l, h, p, r = .15) => new RoundedBoxGeometry(l, h, p, 5, r);
const bille = r => new THREE.SphereGeometry(r, 32, 20);
const lot = (...objets) => new THREE.Group().add(...objets);

function fleche(longueur, couleur) {
  const tige = pose(new THREE.CapsuleGeometry(.07, longueur - .3, 6, 14), couleur, 0, -.12), pointe = pose(new THREE.ConeGeometry(.2, .36, 24), couleur, 0, longueur / 2 - .18);
  return lot(tige, pointe);
}

// tuyau qui pousse le long d'une courbe, avec une bille au bout
function tuyau(courbe, rayon, couleur, bout = rayon) {
  const forme = new THREE.TubeGeometry(courbe, 80, rayon, 16), tete = pose(bille(bout), couleur);
  const objet = lot(pose(forme, couleur), pose(bille(bout), couleur, ...courbe.getPoint(0)), tete);
  return { objet, tete, pousse(k) { forme.setDrawRange(0, Math.round(80 * k) * 16 * 6); courbe.getPointAt(k, tete.position); } };
}

/* Chaque scène reprend le motif 2D de sa tuile. l et h : place à cadrer, y : hauteur visée,
   haut : inclinaison de la caméra, tour : angle de départ. pieces : [objet, retard], elles se posent à l'arrivée.
   noms : où accrocher les textes du schéma, dans le même ordre. anime(t) : t en secondes depuis l'arrivée. */
const SCENES = {
  armes() {
    const piece = x => lot(
      pose(bloc(4.5, .35, 3.6), 'dev', x, .17), pose(bloc(4.5, 2.2, .3), 'dev', x, 1.1, -1.65),
      pose(bloc(.3, 2.2, 3.6), 'dev', x - 2.1, 1.1), pose(bloc(.3, 2.2, 3.6), 'dev', x + 2.1, 1.1));
    const leviers = [1, 0, 1, 1, 0, 1, 0, 0, 1].map((haut, i) => {
      const bras = lot(pose(new THREE.CapsuleGeometry(.05, .5, 6, 12), 'noir', 0, .3), pose(bille(.12), 'noir', 0, .62));
      bras.position.set(-3.96 + i * .4, 1.3, -1.42);
      return { bras, haut };
    });
    const socle = pose(bloc(3.6, .2, .12, .05), 'noir', -2.36, 1.3, -1.47);
    const indices = [0, 1, 0].map((haut, i) => {
      const f = fleche(.95, 'noir');
      f.position.set(1.36 + i, 1.3, -1.38);
      f.rotation.z = haut ? 0 : Math.PI;
      return f;
    });
    const points = Array.from({ length: 11 }, (_, i) => pose(bille(.075), 'noir', -1.75 + i * .35, .78, .35));
    return {
      l: 11.5, h: 5.6, y: .8, haut: .62, tour: 0,
      pieces: [[piece(-2.36), 0], [piece(2.36), .1], [lot(socle, ...leviers.map(l => l.bras)), .3], ...indices.map((f, i) => [f, .4 + i * .08]),
        [pose(bille(.44), 'noir', -2.36, .78, .35), .5], [pose(bille(.44), 'noir', 2.36, .78, .35), .6], ...points.map((p, i) => [p, .7 + i * .04])],
      noms: [V(-2.36, .34, 1.3), V(2.36, .34, 1.3)],
      // tous baissés au départ, puis chacun prend sa position
      anime: t => leviers.forEach(({ bras, haut }, i) => { bras.rotation.x = 2.35 - haut * 1.75 * doux((t - .8 - i * .07) / .6); }),
    };
  },

  audit() {
    const cable = (de, vers, z) => tuyau(new THREE.CubicBezierCurve3(V(-1.32, de, z), V(-.1, de, z), V(.1, vers, z), V(1.32, vers, z)), .09, 'noir', .17);
    const cables = [cable(1.75, .55, .32), cable(1.15, 1.15, 0), cable(.55, 1.75, -.32)];
    return {
      l: 10.3, h: 3.8, y: .95, haut: .4, tour: 0,
      pieces: [[pose(bloc(3, 2.3, 1.5, .28), 'secu', -2.8, 1.15), 0], [pose(bloc(3, 2.3, 1.5, .28), 'secu', 2.8, 1.15), .12], ...cables.map((c, i) => [c.objet, .3 + i * .1])],
      noms: [V(-2.8, 1.15, .75), V(2.8, 1.15, .75)],
      anime: t => cables.forEach((c, i) => c.pousse(doux((t - .4 - i * .15) / 1.1))),
    };
  },

  labs() {
    const poste = x => pose(bloc(1.9, 1.5, 1.5, .26), 'reseau', x, .75);
    const vers = x => { const f = fleche(1.5, 'noir'); f.rotation.z = -Math.PI / 2; f.position.set(x, .8, 0); return f; };
    const tiret = new THREE.CapsuleGeometry(.05, .24, 6, 12);
    const cloison = lot(...[-1.05, -.35, .35, 1.05].flatMap(z => [.2, .75, 1.3, 1.85].map(y => pose(tiret, 'noir', 1.72, y, z))));
    const paquet = pose(bloc(.5, .5, .5, .12), 'blanc', 0, .8);
    paquet.visible = false;
    let depart = -9;
    return {
      l: 11, h: 4.2, y: .65, haut: .5, tour: .3,
      pieces: [[poste(-3.7), 0], [vers(-1.85), .3], [poste(0), .12], [cloison, .4], [vers(1.85), .5], [poste(3.7), .24]],
      libres: [paquet],
      noms: [V(-3.7, -.15, 1.15), V(0, -.15, 1.15), V(3.7, -.15, 1.15)],
      survol: t => { if (t > 1.5 && t - depart > 1.8) depart = t; },
      // il part de l'intérieur du poste et finit dans la cible, donc rien ne dépasse à l'arrêt
      anime(t) {
        const k = (t - depart) / 1.8;
        paquet.visible = k < 1;
        paquet.position.x = -3.7 + 7.4 * THREE.MathUtils.smoothstep(k, 0, 1);
      },
    };
  },

  // les paquets d'une capture, un seul est suspect
  detection() {
    const forme = bloc(1.5, .62, 1, .2);
    return {
      l: 8.6, h: 4.8, y: .5, haut: .6, tour: -.3,
      pieces: [[-2.2, -1.1], [-.2, -1.3], [2.4, -1.1], [-2.7, .5], [.4, .5, 1], [2.7, .5], [-1.2, 2.1], [1.4, 2.1]]
        .map(([x, z, suspect], i) => [pose(forme, suspect ? 'secu' : 'gris', x, suspect ? .95 : .31, z - .4), i * .08]),
      anime() {},
    };
  },

  slither() {
    const corps = tuyau(new THREE.CatmullRomCurve3([V(-3.1, .42, .3), V(-2.5, .42, -.7), V(-1.6, .42, -.7), V(-.9, .42, .2), V(-.2, .42, 1.1), V(.7, .42, 1.1), V(1.3, .42, .2), V(1.9, .42, -.6), V(2.7, .42, -.4)]), .42, 'dev');
    const oeil = z => lot(pose(bille(.13), 'blanc', .24, .22, z), pose(bille(.07), 'noir', .33, .26, z));
    corps.tete.scale.setScalar(1.4);
    corps.tete.rotation.y = -1.35; // il regarde vers nous
    corps.tete.add(oeil(.17), oeil(-.17));
    return {
      l: 8.4, h: 4, y: .35, haut: .75, tour: .12,
      pieces: [[corps.objet, 0], ...[[-2.3, 1.3], [.5, -.8], [2.5, 1.4]].map(([x, z], i) => [pose(bille(.2), 'blanc', x, .2, z), .5 + i * .1])],
      anime: t => corps.pousse(doux((t - .1) / 1.4)),
    };
  },

  conso() {
    const cercle = fin => Object.assign(new THREE.Curve(), { getPoint: (u, v = V()) => v.set(Math.sin(u * fin) * 1.45, 1.9 + Math.cos(u * fin) * 1.45, 0) });
    const jauge = tuyau(cercle(Math.PI * 1.2), .36, 'dev'), fond = pose(new THREE.TorusGeometry(1.45, .27, 20, 80), 'gris', 0, 1.9);
    return {
      l: 4.9, h: 4.6, y: 1.7, haut: .3, tour: -.35,
      pieces: [[lot(fond, jauge.objet), 0]],
      anime: t => jauge.pousse(doux((t - .3) / 1.4)),
    };
  },
};

export function tuiles(vues, perdu) {
  // un seul contexte WebGL : chaque tuile y dessine dans son coin (viewport, scissor), puis recopie l'image dans son canvas
  const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true }), gl = rendu.domElement;
  const { monde, lampe } = decor(rendu), camera = new THREE.PerspectiveCamera(22, 1, .1, 100), point = V();
  const pr = Math.min(devicePixelRatio, 2), stop = new AbortController(), o = { signal: stop.signal, passive: true };
  rendu.setScissorTest(true);
  rendu.shadowMap.enabled = true;
  lampe.castShadow = true;
  lampe.shadow.mapSize.set(1024, 1024);
  lampe.shadow.radius = 5;
  lampe.shadow.bias = -.0005;
  lampe.shadow.normalBias = .02;
  Object.assign(lampe.shadow.camera, { left: -7, right: 7, top: 5, bottom: -5, near: 1, far: 20 });
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .28 }));
  sol.rotation.x = -Math.PI / 2;
  sol.position.y = -.3;
  sol.receiveShadow = true;
  monde.add(sol);

  const liste = [...vues].map(vue => {
    const sc = SCENES[vue.dataset.scene](), canvas = document.createElement('canvas'), schema = vue.querySelector('svg');
    canvas.setAttribute('aria-hidden', 'true');
    vue.append(canvas);
    // les libellés viennent du schéma 2D : un seul texte à tenir à jour
    const noms = [...vue.querySelectorAll('text')].map(t => {
      const n = document.createElement('span');
      n.className = 'nom';
      n.textContent = t.textContent;
      vue.append(n);
      return n;
    });
    if (schema) { vue.setAttribute('role', 'img'); vue.setAttribute('aria-label', schema.getAttribute('aria-label')); }
    const groupe = lot(...sc.pieces.map(([p]) => p), ...(sc.libres ?? []));
    monde.add(groupe);
    const t = { ...sc, vue, canvas, noms, ancres: sc.noms, groupe, x: canvas.getContext('2d'), pieces: sc.pieces.map(([p, retard]) => ({ p, retard, y: p.position.y })), mx: 0, my: 0, temps: 0, vu: false, arrive: false };
    const tuile = vue.closest('.tuile');
    tuile.addEventListener('pointerenter', () => t.survol?.(t.temps), o);
    tuile.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = tuile.getBoundingClientRect();
      t.mx = (e.clientX - r.left) / r.width * 2 - 1;
      t.my = (e.clientY - r.top) / r.height * 2 - 1;
    }, o);
    tuile.addEventListener('pointerleave', () => { t.mx = t.my = 0; }, o);
    return t;
  });

  const regle = new ResizeObserver(() => {
    liste.forEach(t => { t.canvas.width = Math.round(t.vue.clientWidth * pr); t.canvas.height = Math.round(t.vue.clientHeight * pr); });
    rendu.setSize(Math.max(1, ...liste.map(t => t.canvas.width)), Math.max(1, ...liste.map(t => t.canvas.height)), false);
    liste.forEach(t => { if (t.vu) dessine(t, 0, 0); });
  });

  function dessine(t, s, dt) {
    const { groupe, canvas } = t, l = canvas.width, h = canvas.height;
    if (!l || !h) return;
    if (t.arrive) t.temps += dt;
    t.pieces.forEach(({ p, retard, y }) => {
      const k = doux((t.temps - retard) / .9);
      p.scale.setScalar(Math.max(k, .001));
      p.position.y = y + (1 - k) * 1.4;
    });
    t.anime(t.temps);
    groupe.position.y = .08 + Math.sin(s * .9 + t.l) * .06;
    groupe.rotation.y = damp(groupe.rotation.y, t.tour + t.mx * .2, 5, dt);
    groupe.rotation.x = damp(groupe.rotation.x, t.my * .1, 5, dt);
    liste.forEach(a => { a.groupe.visible = a === t; });

    camera.aspect = l / h;
    const recul = Math.max(t.h, t.l / camera.aspect) / 2 / Math.tan(11 * Math.PI / 180);
    camera.position.set(0, t.y + Math.sin(t.haut) * recul, Math.cos(t.haut) * recul);
    camera.lookAt(0, t.y, 0);
    camera.updateProjectionMatrix();
    rendu.setViewport(0, 0, l, h);
    rendu.setScissor(0, 0, l, h);
    rendu.render(monde, camera);
    t.x.globalCompositeOperation = 'copy';
    t.x.drawImage(gl, 0, gl.height - h, l, h, 0, 0, l, h);

    t.noms.forEach((n, i) => {
      groupe.localToWorld(point.copy(t.ancres[i])).project(camera);
      n.style.transform = `translate(${((point.x + 1) * l / 2 / pr).toFixed(1)}px,${((1 - point.y) * h / 2 / pr).toFixed(1)}px) translate(-50%,-50%)`;
      n.style.opacity = clamp((t.temps - .5) * 2, 0, 1);
    });
  }
  liste.forEach(t => { t.groupe.rotation.y = t.tour; regle.observe(t.vue); });

  let avant = 0;
  const boucle = ms => {
    const dt = Math.min((ms - avant) / 1000, .05);
    avant = ms;
    liste.forEach(t => { if (t.vu) dessine(t, ms / 1000, dt); });
  };
  const oeil = new IntersectionObserver(es => {
    es.forEach(e => {
      const t = liste.find(a => a.vue === e.target);
      t.vu = e.isIntersecting;
      if (e.intersectionRatio >= .3) t.arrive = true;
    });
    rendu.setAnimationLoop(liste.some(t => t.vu) ? boucle : null);
  }, { threshold: [0, .3] });
  vues.forEach(v => oeil.observe(v));

  gl.addEventListener('webglcontextlost', perdu, o);
  return {
    arrete() {
      stop.abort(); oeil.disconnect(); regle.disconnect();
      rendu.setAnimationLoop(null);
      rendu.dispose();
      rendu.forceContextLoss();
      liste.forEach(({ vue, canvas, noms }) => { canvas.remove(); noms.forEach(n => n.remove()); vue.removeAttribute('role'); vue.removeAttribute('aria-label'); });
    },
  };
}
