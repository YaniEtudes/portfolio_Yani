import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const { damp } = THREE.MathUtils;
export const COULEURS = { secu: '#FF4D3D', reseau: '#3D7BFF', dev: '#FFC53D', outils: '#2FD08A', theorie: '#FF8A3D', noir: '#26262F' };
const police = document.fonts.load('800 80px "Cabinet Grotesk"').catch(() => {});

// capuchon : une boîte arrondie, un peu plus étroite en haut
function capuchon(l = .92, p = .92, h = .5) {
  const g = new RoundedBoxGeometry(l, h, p, 6, .15), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const retrait = (pos.getY(i) / h + .5) * .14;
    pos.setX(i, pos.getX(i) - Math.sign(pos.getX(i)) * retrait * Math.min(1, Math.abs(pos.getX(i)) * 2.2) * .5);
    pos.setZ(i, pos.getZ(i) - Math.sign(pos.getZ(i)) * retrait * Math.min(1, Math.abs(pos.getZ(i)) * 2.2) * .5);
  }
  return g;
}

function etiquette(dessine, aniso) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = aniso;
  // la police peut arriver après la scène
  police.then(() => { const x = c.getContext('2d'); x.fillStyle = '#0B0B0F'; dessine(x); texture.needsUpdate = true; });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.66, .66), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = .253;
  return m;
}
const ecrit = (x, texte, px, y, max = 236) => {
  x.font = `800 ${px}px "Cabinet Grotesk", sans-serif`;
  const l = x.measureText(texte).width;
  if (l > max) x.font = x.font.replace(/[\d.]+px/, px * max / l + 'px');
  x.fillText(texte, x.textAlign === 'center' ? 128 : 10, y);
};

export const matiere = color => new THREE.MeshPhysicalMaterial({ color, roughness: .5, clearcoat: .7, clearcoatRoughness: .16 });

// reflets et lumière, les mêmes pour les touches et les tuiles
export function decor(rendu) {
  rendu.toneMapping = THREE.NeutralToneMapping;
  const monde = new THREE.Scene(), pmrem = new THREE.PMREMGenerator(rendu);
  monde.environment = pmrem.fromScene(new RoomEnvironment(), .03).texture;
  monde.environmentIntensity = .42;
  pmrem.dispose();
  const lampe = new THREE.DirectionalLight('#fff', 2);
  lampe.position.set(-4, 9, 5);
  monde.add(lampe);
  return { monde, lampe };
}

// base commune : rendu, survol, clic, pause hors écran
function scene(canvas, boutons, perdu, { fov, cadre, image }) {
  const rendu = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  rendu.setPixelRatio(Math.min(devicePixelRatio, 2));
  const { monde, lampe } = decor(rendu), camera = new THREE.PerspectiveCamera(fov, 1, .1, 60), groupe = new THREE.Group();
  monde.add(groupe);

  const matieres = Object.fromEntries(Object.entries(COULEURS).map(([n, c]) => [n, matiere(c)]));
  const touches = [];
  const ajoute = (forme, couleur, bouton) => {
    const support = new THREE.Group(), corps = new THREE.Mesh(forme, matieres[couleur]);
    support.add(corps);
    groupe.add(support);
    const t = { support, corps, bouton, enfonce: 0, choisi: false, survol: false };
    corps.userData.t = t;
    touches.push(t);
    return t;
  };

  const souris = new THREE.Vector2(0, 0), rayon = new THREE.Raycaster();
  let dedans = false;
  const vise = e => {
    const r = canvas.getBoundingClientRect();
    souris.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    dedans = Math.abs(souris.x) <= 1 && Math.abs(souris.y) <= 1;
  };
  const touchee = () => {
    rayon.setFromCamera(souris, camera);
    return rayon.intersectObjects(touches.map(t => t.corps), false)[0]?.object.userData.t;
  };
  const stop = new AbortController(), o = { signal: stop.signal };
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') vise(e); }, { ...o, passive: true });
  canvas.addEventListener('pointermove', () => {
    const vu = touchee();
    touches.forEach(t => { t.survol = t === vu; });
    canvas.style.cursor = vu?.bouton ? 'pointer' : '';
  }, o);
  canvas.addEventListener('pointerleave', () => touches.forEach(t => { t.survol = false; }), o);
  canvas.addEventListener('click', e => {
    vise(e);
    const t = touchee();
    if (t?.bouton) t.bouton.click(); else if (t) t.enfonce = 1;
  }, o);
  document.addEventListener('touche', e => {
    if (![...boutons].includes(e.detail)) return;
    touches.forEach(t => { t.choisi = t.bouton === e.detail; if (t.choisi) t.enfonce = 1; });
  }, o);

  const taille = () => {
    const l = canvas.clientWidth, h = canvas.clientHeight;
    if (!l || !h) return;
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    cadre(camera, groupe);
    camera.updateProjectionMatrix();
  };
  const regle = new ResizeObserver(taille);
  regle.observe(canvas);

  let avant = 0;
  const boucle = ms => {
    const dt = Math.min((ms - avant) / 1000, .05), s = ms / 1000;
    avant = ms;
    touches.forEach(t => {
      t.enfonce = Math.max(0, t.enfonce - dt * 5);
      const y = t.enfonce > 0 ? -.3 : t.choisi ? -.16 : t.survol && t.bouton ? .1 : 0;
      t.corps.position.y = damp(t.corps.position.y, y, t.enfonce > 0 ? 40 : 14, dt);
    });
    image({ groupe, touches, souris, dedans, camera, s, dt });
    rendu.render(monde, camera);
  };
  const vue = new IntersectionObserver(([e]) => rendu.setAnimationLoop(e.isIntersecting ? boucle : null));
  vue.observe(canvas);

  const arrete = () => {
    stop.abort(); vue.disconnect(); regle.disconnect();
    rendu.setAnimationLoop(null);
    rendu.dispose();
  };
  canvas.addEventListener('webglcontextlost', perdu, o);
  return { rendu, groupe, lampe, matieres, ajoute, arrete };
}

export function accueil(canvas, boutons, perdu) {
  // x, y, z, taille, inclinaisons, couleur : les quatre premières portent les lettres
  const PLACES = [
    [-1.75, 2.1, .2, 2.9, -.3, -.12, .22], [1.25, 2.4, -.3, 2.6, -.35, .14, -.2],
    [-.85, -.55, .7, 2.9, -.42, .16, -.14], [2.0, -.3, .1, 2.6, -.25, -.16, .24],
    [3.2, 1.35, -1.2, 1.1, -.5, .5, -.4, 'theorie'], [-3.15, .35, -.9, 1.2, -.4, -.5, .5, 'outils'],
    [-.3, 3.7, -1.5, 1.1, -.3, .5, .3, 'noir'], [3.0, -2.1, -.6, 1.2, -.5, -.4, -.4, 'secu'],
    [-2.9, -2.0, -.4, 1.2, -.3, .5, .4, 'theorie'], [.75, -2.3, -.8, 1.1, -.6, -.3, .3, 'dev'],
  ];
  const point = new THREE.Vector3(), base = new Map();
  const sc = scene(canvas, boutons, perdu, {
    fov: 32,
    cadre(camera, groupe) {
      const h = 2 * Math.tan(16 * Math.PI / 180) * 14;
      camera.position.set(0, 0, 14);
      const k = Math.min(h * camera.aspect / 7.8, h / 7.8);
      groupe.scale.setScalar(k);
      groupe.position.y = k * -.75;
    },
    image({ groupe, touches, souris, dedans, camera, s, dt }) {
      groupe.rotation.y = damp(groupe.rotation.y, THREE.MathUtils.clamp(souris.x, -2, 1) * .22, 4, dt);
      groupe.rotation.x = damp(groupe.rotation.x, THREE.MathUtils.clamp(-souris.y, -1, 1) * .16, 4, dt);
      point.set(souris.x, souris.y, .5).unproject(camera).sub(camera.position);
      point.multiplyScalar(-camera.position.z / point.z).add(camera.position).sub(groupe.position).divideScalar(groupe.scale.x);
      touches.forEach((t, i) => {
        const b = base.get(t), dx = b[0] - point.x, dy = b[1] - point.y, d = Math.hypot(dx, dy) || 1;
        const pousse = dedans ? Math.max(0, 1 - d / 3) * .55 : 0;
        const p = t.support.position, r = t.support.rotation;
        p.x = damp(p.x, b[0] + dx / d * pousse, 5, dt);
        p.y = damp(p.y, b[1] + dy / d * pousse + Math.sin(s * .8 + i * 1.7) * .09, 5, dt);
        r.x = damp(r.x, Math.PI / 2 + b[4] + dy * pousse * .3 + Math.sin(s * .6 + i) * .05, 5, dt);
        r.z = damp(r.z, b[6] - dx * pousse * .3 + Math.cos(s * .5 + i * 2) * .05, 5, dt);
      });
    },
  });
  const forme = capuchon(), aniso = sc.rendu.capabilities.getMaxAnisotropy();
  sc.lampe.position.set(-4, 6, 8);
  PLACES.forEach((b, i) => {
    const bouton = boutons[i], t = sc.ajoute(forme, bouton?.dataset.c ?? b[7], bouton);
    base.set(t, b);
    t.support.position.set(b[0], b[1] - 5, b[2]); // elles montent à l'arrivée
    t.support.rotation.set(Math.PI / 2 + b[4], b[5], b[6]);
    t.support.scale.setScalar(b[3]);
    if (bouton) t.corps.add(etiquette(x => { x.textAlign = 'center'; ecrit(x, bouton.textContent, 230, 208); }, aniso));
  });
  return sc;
}

export function clavier(canvas, boutons, perdu) {
  const sc = scene(canvas, boutons, perdu, {
    fov: 21,
    cadre(camera) {
      const recul = Math.max(1, 2 / camera.aspect);
      camera.position.set(0, 13.4 * recul, 6.2 * recul);
      camera.lookAt(0, 0, .35);
    },
    image({ groupe, souris, dt }) {
      groupe.rotation.z = damp(groupe.rotation.z, THREE.MathUtils.clamp(-souris.x, -1, 1) * .09, 4, dt);
      groupe.rotation.x = damp(groupe.rotation.x, THREE.MathUtils.clamp(-souris.y, -1, 1) * .08, 4, dt);
    },
  });
  sc.rendu.shadowMap.enabled = true;
  sc.lampe.castShadow = true;
  sc.lampe.shadow.mapSize.set(2048, 1024);
  sc.lampe.shadow.radius = 5;
  sc.lampe.shadow.bias = -.0005;
  Object.assign(sc.lampe.shadow.camera, { left: -7, right: 7, top: 4, bottom: -4, near: 1, far: 20 });

  const place = (t, col, rang) => { t.support.position.set(col - 4.5, 0, rang - 1.5); t.corps.castShadow = t.corps.receiveShadow = true; };
  const forme = capuchon(), aniso = sc.rendu.capabilities.getMaxAnisotropy();
  boutons.forEach(b => {
    const li = b.parentNode.style, t = sc.ajoute(forme, b.closest('[data-c]').dataset.c, b);
    place(t, li.getPropertyValue('--k') - 1, li.getPropertyValue('--r') - 1);
    t.corps.add(etiquette(x => {
      const lignes = b.dataset.court.split('|');
      ecrit(x, b.dataset.k.toUpperCase(), 76, 66);
      lignes.forEach((l, i) => ecrit(x, l, 60, 236 - (lignes.length - 1 - i) * 56));
    }, aniso));
  });
  place(sc.ajoute(capuchon(3.92), 'noir'), 7.5, 3); // barre espace, juste pour la forme

  const socle = new THREE.Mesh(new RoundedBoxGeometry(10.5, .5, 4.5, 6, .22), new THREE.MeshPhysicalMaterial({ color: '#17171D', roughness: .45, clearcoat: .6 }));
  socle.position.y = -.48;
  socle.receiveShadow = true;
  sc.groupe.add(socle);
  return sc;
}
