import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const navy = 0x11294d,
  slate = 0x264775,
  glass = 0x1a4760,
  gold = 0xecaa46;
const ivory = 0xfff4dc,
  stone = 0xe2bf92,
  shade = 0xad835b,
  teal = 0x167a80,
  pink = 0xf20e65;
const half = Math.PI / 2;
const tau = 2 * Math.PI;

// Bake vertex colors and transforms once. Each independently moving part of
// the model is a single draw call, including all the little window frames.
class Miniature {
  private parts: THREE.BufferGeometry[] = [];
  add(shape: THREE.BufferGeometry, tint: number, x: number, y: number, z: number) {
    const geom = shape.index ? shape.toNonIndexed() : shape;
    geom.translate(x, y, z);
    const { position, normal } = geom.attributes;
    const color = new THREE.Color(tint);
    const colors = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i++) {
      const light = 0.91 + 0.09 * normal.getY(i);
      colors.set([color.r * light, color.g * light, color.b * light], 3 * i);
    }
    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    this.parts.push(geom);
    return geom;
  }
  box(c: number, x: number, y: number, z: number, w: number, h: number, d: number, angle = 0) {
    this.add(new THREE.BoxGeometry(w, h, d).rotateZ(angle), c, x, y, z);
  }
  column(c: number, x: number, y: number, z: number, r: number, h: number, top = r, sides = 16) {
    this.add(new THREE.CylinderGeometry(top, r, h, sides), c, x, y, z);
  }
  orb(c: number, x: number, y: number, z: number, r: number, stretch = 1) {
    this.add(new THREE.IcosahedronGeometry(r, 1).scale(1, stretch, 1), c, x, y, z);
  }
  panel(c: number, x: number, y: number, z: number, w: number, h: number, d: number, r: number) {
    this.add(new RoundedBoxGeometry(w, h, d, 2, r), c, x, y, z);
  }
  finish(parent: THREE.Group, mat: THREE.Material) {
    const mesh = new THREE.Mesh(mergeGeometries(this.parts), mat);
    parent.add(mesh);
    this.parts = [];
    return mesh;
  }
}

function boulevard(m: Miniature) {
  for (const [width, depth, y, h, color] of [
    [3.34, 2.25, -0.29, 0.07, gold],
    [3.47, 2.34, -0.19, 0.166, navy],
    [3.52, 2.39, -0.11, 0.032, gold],
    [3.55, 2.42, -0.06, 0.091, ivory],
    [3.48, 2.35, -0.017, 0.014, 0xd6bd9c],
  ]) {
    const path = new THREE.Shape();
    const a = width / 2,
      b = depth / 2,
      r = 0.23;
    path.moveTo(a - r, -b);
    path.quadraticCurveTo(a, -b, a, -b + r);
    path.lineTo(a, b - r);
    path.quadraticCurveTo(a, b, a - r, b);
    path.lineTo(-a + r, b);
    path.quadraticCurveTo(-a, b, -a, b - r);
    path.lineTo(-a, -b + r);
    path.quadraticCurveTo(-a, -b, -a + r, -b);
    path.closePath();
    const layer = new THREE.ExtrudeGeometry(path, {
      depth: h,
      bevelSize: 0.012,
      bevelThickness: 0.008,
      bevelSegments: 2,
      curveSegments: 5,
    });
    m.add(layer.rotateX(-half), color, 0, y - h / 2, 0);
  }
  m.box(0x405269, 0, 0, 0.875, 3.39, 0.023, 0.38);
  for (const z of [0.679, 1.071]) m.box(ivory, 0, 0.017, z, 3.32, 0.033, 0.041);
  for (const x of [-0.95, 0.91])
    for (let i = 0; i < 5; i++) m.box(ivory, x, 0.012, 0.745 + i * 0.066, 0.17, 0.004, 0.032);
  for (const z of [0.818, 0.932]) {
    m.box(navy, 0, 0.014, z, 3.4, 0.008, 0.031);
    m.box(0xcbdae5, 0, 0.019, z, 3.4, 0.004, 0.011);
  }
  for (let i = -13; i <= 13; i++) m.box(stone, i * 0.118, 0.006, 1.122, 0.107, 0.015, 0.064);
}

function university(m: Miniature) {
  for (let i = 0; i < 4; i++) {
    m.box(
      i % 2 ? ivory : stone,
      0,
      0.02 + 0.038 * i,
      -0.16,
      1.56 - i * 0.066,
      0.04,
      1.31 - i * 0.119,
    );
  }
  m.box(stone, 0, 0.56, -0.38, 1.54, 0.83, 0.86);
  m.box(shade, 0, 0.55, 0.06, 0.97, 0.74, 0.03);
  m.box(navy, 0, 0.424, 0.088, 0.27, 0.52, 0.045);
  for (const x of [-0.065, 0.065]) m.box(gold, x, 0.43, 0.112, 0.095, 0.46, 0.008);
  m.box(0xaf7342, 0, 0.409, 0.118, 0.236, 0.41, 0.009);
  m.box(gold, 0, 0.409, 0.125, 0.013, 0.41, 0.009);

  // Recessed high windows and ashlar corner stones on the two wings.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 8; j++)
      m.box(ivory, s * 0.749, 0.189 + j * 0.098, 0.058, 0.088, 0.084, 0.051);
    for (const z of [-0.65, -0.37, -0.09]) {
      m.box(ivory, s * 0.775, 0.555, z, 0.018, 0.526, 0.174);
      m.box(glass, s * 0.787, 0.555, z, 0.015, 0.478, 0.121);
      m.box(gold, s * 0.797, 0.62, z, 0.014, 0.017, 0.127);
    }
    for (const x of [0.276, 0.591]) {
      m.box(ivory, s * x, 0.533, 0.073, 0.157, 0.53, 0.051);
      m.box(glass, s * x, 0.533, 0.104, 0.126, 0.488, 0.02);
      m.box(stone, s * x, 0.566, 0.118, 0.012, 0.431, 0.011);
      for (const y of [0.45, 0.631]) m.box(ivory, s * x, y, 0.118, 0.132, 0.012, 0.014);
    }
  }
  for (const x of [-0.47, -0.33, -0.19, 0.19, 0.33, 0.47]) {
    m.column(ivory, x, 0.561, 0.255, 0.05, 0.729, 0.039);
    for (const y of [0.183, 0.88]) m.box(stone, x, y, 0.255, 0.122, 0.061, 0.131);
    for (const y of [0.219, 0.839]) m.column(ivory, x, y, 0.255, 0.059, 0.035);
  }
  m.box(ivory, 0, 0.942, -0.302, 1.614, 0.092, 1.014);
  m.box(slate, 0, 1.039, -0.346, 1.586, 0.121, 0.936);
  m.box(gold, 0, 1.103, -0.346, 1.574, 0.017, 0.93);
  m.box(ivory, 0, 0.959, 0.226, 1.183, 0.123, 0.262);
  m.box(navy, 0, 0.963, 0.361, 1.135, 0.054, 0.012);
  for (let i = -8; i <= 8; i++) m.box(gold, i * 0.065, 0.965, 0.372, 0.025, 0.034, 0.016);
  const pediment = new THREE.Shape();
  pediment.moveTo(-0.58, 0);
  pediment.lineTo(0, 0.273);
  pediment.lineTo(0.58, 0);
  pediment.closePath();
  m.add(
    new THREE.ExtrudeGeometry(pediment, {
      depth: 0.21,
      bevelThickness: 0.009,
      bevelSize: 0.012,
      bevelSegments: 1,
    }),
    stone,
    0,
    1.032,
    0.135,
  );
  for (const s of [-1, 1]) m.box(ivory, s * 0.292, 1.172, 0.263, 0.697, 0.047, 0.281, -s * 0.445);
  m.add(new THREE.CylinderGeometry(0.082, 0.082, 0.029, 24).rotateX(half), gold, 0, 1.125, 0.363);
  m.add(new THREE.CylinderGeometry(0.064, 0.064, 0.034, 24).rotateX(half), ivory, 0, 1.125, 0.367);
  m.box(navy, 0, 1.146, 0.391, 0.009, 0.042, 0.008);
  m.box(navy, 0.016, 1.117, 0.391, 0.046, 0.009, 0.008, -0.44);

  // Copper dome, inset drum windows, brass ribs and lantern.
  const z = -0.36;
  m.column(ivory, 0, 1.219, z, 0.389, 0.257, 0.389, 32);
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20;
    m.add(
      new THREE.BoxGeometry(0.064, 0.157, 0.021).rotateY(a),
      glass,
      0.388 * Math.sin(a),
      1.222,
      z + 0.388 * Math.cos(a),
    );
  }
  m.column(gold, 0, 1.352, z, 0.434, 0.042, 0.434, 32);
  m.add(
    new THREE.SphereGeometry(0.409, 40, 16, 0, tau, 0, half).scale(1, 1.148, 1),
    teal,
    0,
    1.369,
    z,
  );
  for (let i = 0; i < 8; i++) {
    const rib = new THREE.TorusGeometry(0.409, 0.009, 5, 20, Math.PI);
    m.add(rib.scale(1, 1.148, 1).rotateY((i * Math.PI) / 8), gold, 0, 1.369, z);
  }
  m.column(gold, 0, 1.852, z, 0.083, 0.075);
  m.column(navy, 0, 1.928, z, 0.06, 0.112);
  m.column(gold, 0, 2.025, z, 0.08, 0.111, 0.009);
  m.orb(gold, 0, 2.093, z, 0.031);
}

function neighborhood(m: Miniature) {
  let i = 0;
  for (const x of [-1.419, -0.995, 0.995, 1.419]) {
    const h = [0.685, 0.927, 0.785, 0.624][i],
      c = [0xca6144, 0xe39443, 0xb95237, 0x62a3ad][i++];
    const z = -0.208 + (i % 2) * 0.085;
    m.box(c, x, h / 2, z - 0.36, 0.405, h, 0.72);
    m.box(ivory, x, h - 0.028, z - 0.36, 0.433, 0.056, 0.748);
    m.box(slate, x, h + 0.075, z - 0.36, 0.43, 0.15, 0.77);
    for (const s of [-1, 1]) {
      m.box(navy, x + s * 0.107, h + 0.129, z - 0.36, 0.34, 0.037, 0.788, -s * 0.789);
      m.box(ivory, x + s * 0.09, h + 0.073, z + 0.03, 0.072, 0.092, 0.022);
      m.box(glass, x + s * 0.09, h + 0.073, z + 0.048, 0.044, 0.069, 0.022);
    }
    m.box(c, x + 0.126, h + 0.19, z - 0.52, 0.086, 0.29, 0.098);
    m.box(ivory, x + 0.126, h + 0.338, z - 0.52, 0.101, 0.04, 0.112);
    for (let y = h - 0.173; y > 0.258; y -= 0.194) {
      m.box(stone, x, y - 0.086, z, 0.411, 0.017, 0.034);
      for (const dx of [-0.117, 0, 0.117]) {
        m.box(ivory, x + dx, y, z, 0.093, 0.136, 0.035);
        m.box(glass, x + dx, y, z + 0.019, 0.064, 0.106, 0.01);
      }
      for (const dz of [0.121, 0.358, 0.589])
        m.box(glass, x + Math.sign(x) * 0.201, y, z - dz, 0.014, 0.11, 0.08);
    }
    m.box(glass, x, 0.113, z, 0.268, 0.196, 0.028);
    for (let j = 0; j < 7; j++)
      m.box(
        j % 2 ? ivory : i % 2 ? pink : teal,
        x + 0.05 * (j - 3),
        0.217,
        z + 0.048,
        0.05,
        0.04,
        0.126,
      );
    m.panel(0x569967, x, 0.016, 0.29, 0.412, 0.043, 0.596, 0.018);
  }
  for (const [x, z, r] of [
    [-1.5, 0.21, 0.19],
    [-1.24, 0.053, 0.126],
    [-0.87, 0.384, 0.132],
    [0.91, 0.055, 0.14],
    [1.528, 0.112, 0.162],
    [1.567, 0.485, 0.118],
  ]) {
    m.column(0x30724b, x + 0.05, 0.044, z - 0.04, r, 0.014);
    m.column(0x96512a, x, r, z, 0.029, 2 * r);
    m.orb(0x16825a, x, 2.31 * r, z, r, 1.58);
    m.orb(0x61aa59, x - r * 0.36, 2.96 * r, z, r * 0.641, 1.19);
  }
  for (const x of [-1.535, -0.652, 0.652, 1.535]) {
    const z = 0.625;
    m.column(navy, x, 0.172, z, 0.014, 0.352, 0.009, 8);
    m.column(navy, x, 0.046, z, 0.026, 0.088, 0.019, 8);
    m.orb(0xffce59, x, 0.365, z, 0.041, 1.4);
    m.column(navy, x, 0.425, z, 0.051, 0.058, 0.006, 8);
  }
  for (const x of [-1.18, 0.809]) {
    for (const s of [-1, 1]) m.box(navy, x + s * 0.113, 0.08, 0.48, 0.028, 0.089, 0.071);
    m.box(0xb9622e, x, 0.129, 0.486, 0.31, 0.022, 0.083);
    m.box(0xc0773b, x, 0.169, 0.45, 0.31, 0.09, 0.022);
  }
}

function streetcar() {
  const m = new Miniature();
  m.panel(navy, 0, 0.084, 0, 0.789, 0.085, 0.186, 0.031);
  m.panel(0xe21e43, 0, 0.16, 0, 0.829, 0.165, 0.212, 0.043);
  m.panel(ivory, 0, 0.236, 0, 0.826, 0.144, 0.202, 0.036);
  m.panel(pink, 0, 0.309, 0, 0.855, 0.042, 0.213, 0.02);
  for (const s of [-1, 1]) {
    m.box(glass, s * 0.413, 0.238, 0, 0.012, 0.091, 0.137);
    for (const z of [-0.058, 0.058]) m.orb(0xffd060, s * 0.411, 0.137, z, 0.021);
    for (const x of [0.197, 0.307])
      m.add(
        new THREE.CylinderGeometry(0.046, 0.046, 0.199, 12).rotateX(half),
        navy,
        s * x,
        0.067,
        0,
      );
    m.box(gold, s * 0.055, 0.359, 0, 0.133, 0.012, 0.012, -s * 0.55);
    m.box(navy, s * 0.055, 0.426, 0, 0.133, 0.012, 0.012, s * 0.55);
  }
  m.box(navy, 0, 0.465, 0, 0.071, 0.01, 0.13);
  for (let i = -3; i <= 3; i++) {
    m.box(
      i % 3 === 0 ? navy : glass,
      i * 0.108,
      i % 3 === 0 ? 0.194 : 0.233,
      0.103,
      0.088,
      i % 3 === 0 ? 0.189 : 0.102,
      0.008,
    );
  }
  m.box(gold, 0, 0.168, 0.108, 0.772, 0.014, 0.009);
  return m;
}

function advert() {
  const m = new Miniature();
  m.panel(navy, 0, 0, 0, 0.891, 0.616, 0.085, 0.039);
  m.panel(gold, 0, 0, 0.023, 0.858, 0.578, 0.064, 0.03);
  m.panel(0x147f98, 0, 0, 0.048, 0.817, 0.546, 0.038, 0.017);
  for (const s of [-1, 1]) {
    m.box(navy, 0.128 * s, -0.029, 0.086, 0.249, 0.295, 0.025, 0.207 * s);
    m.box(ivory, 0.127 * s, 0.01, 0.106, 0.224, 0.269, 0.02, 0.207 * s);
    for (let i = 0; i < 3; i++)
      m.box(slate, 0.124 * s, 0.071 - i * 0.055, 0.121, 0.148, 0.014, 0.013, 0.207 * s);
  }
  m.box(pink, 0.177, 0.104, 0.14, 0.055, 0.153, 0.01, 0.207);
  return m;
}

function locator() {
  const m = new Miniature();
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.35);
  shape.bezierCurveTo(-0.052, -0.264, -0.246, -0.089, -0.246, 0.078);
  shape.absarc(0, 0.078, 0.246, Math.PI, 0, true);
  shape.bezierCurveTo(0.246, -0.089, 0.052, -0.264, 0, -0.35);
  m.add(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.09,
      bevelSize: 0.029,
      bevelThickness: 0.033,
      bevelSegments: 4,
    }),
    pink,
    0,
    0,
    -0.045,
  );
  m.add(new THREE.CylinderGeometry(0.147, 0.147, 0.025, 32).rotateX(half), ivory, 0, 0.078, 0.084);
  m.add(new THREE.CylinderGeometry(0.089, 0.089, 0.027, 32).rotateX(half), navy, 0, 0.078, 0.091);
  return m;
}

export function createPortal() {
  const root = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.54,
    metalness: 0.08,
  });
  const town = new Miniature();
  boulevard(town);
  university(town);
  neighborhood(town);
  town.column(navy, 1.175, 0.345, 0.325, 0.032, 0.691);
  town.finish(root, mat);
  const tram = streetcar().finish(root, mat);
  const sign = advert().finish(root, mat);
  const pin = locator().finish(
    root,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32 }),
  );

  function update(time: number, progress: number, selection: number, x: number, y: number) {
    const mode = THREE.MathUtils.clamp(selection, 0, 1);
    const yaw = 0.318 - 0.825 * mode + 0.163 * progress + 0.074 * x + 0.052 * Math.sin(time * 0.47);
    const tilt = 0.382 + 0.085 * progress + 0.047 * y;
    root.rotation.set(tilt, yaw, 0);
    const arc = Math.sin(mode * Math.PI);
    root.position.y = -0.534 - 0.245 * arc + 0.038 * Math.sin(time * 0.71);
    root.scale.setScalar(0.967 - 0.027 * arc);
    tram.position.set(1.223 * Math.sin(time * 0.652 - 0.46), 0, 0.875);
    sign.position.set(1.175, 0.588 + 0.312 * mode, 0.325);
    sign.rotation.set(-0.09 - 0.155 * mode, 0.109 + 0.324 * mode, 0);
    sign.scale.setScalar(0.631 + 0.561 * mode);
    pin.position.set(
      -0.872 + 2.047 * mode,
      1.923 - 0.176 * mode + 0.635 * arc + 0.062 * Math.sin(time * 2.2),
      -0.224 + 0.549 * mode + 0.249 * arc,
    );
    pin.rotation.set(-tilt, -yaw + 0.082 * Math.sin(time * 0.84), 0, "YXZ");
  }
  update(0, 0, 0, 0, 0);
  return { root, update };
}
