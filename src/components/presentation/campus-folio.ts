import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const navy = "#102d56";
const rose = "#df165b";
const cream = "#fff4db";
const gold = "#ffd687";
const tau = 2 * Math.PI;
const { smoothstep, lerp } = THREE.MathUtils;

function print(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  draw(ctx);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.72 });
}

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fillStyle = color;
  ctx.fill();
}

function binding(ctx: CanvasRenderingContext2D) {
  const leather = ctx.createLinearGradient(0, 0, 512, 704);
  leather.addColorStop(0, "#22497c");
  leather.addColorStop(0.63, navy);
  leather.addColorStop(1, "#081d41");
  ctx.fillStyle = leather;
  ctx.fillRect(0, 0, 512, 704);
  ctx.strokeStyle = "#94a7bf";
  ctx.setLineDash([5, 4]);
  ctx.strokeRect(10, 10, 492, 684);
  ctx.setLineDash([]);
  const foil = ctx.createLinearGradient(140, 0, 410, 510);
  [gold, "#cc9144", "#fff4bc", gold, "#e99848"].forEach((c, i) => foil.addColorStop(i / 4, c));
  ctx.fillStyle = ctx.strokeStyle = foil;
  ctx.shadowColor = "#010f29";
  ctx.shadowOffsetY = 3;
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, 452, 644);
  ctx.stroke(
    new Path2D(
      "M30 70Q70 70 70 30 M442 30Q442 70 482 70 M30 634Q70 634 70 674 M442 674Q442 634 482 634",
    ),
  );
  ctx.textAlign = "center";
  ctx.font = "bold 75px Georgia, serif";
  ctx.fillText("CliniGA", 256, 446);
  ctx.font = "italic 49px Georgia, serif";
  ctx.fillText("Education", 256, 505);
  ctx.stroke(new Path2D("M155 574H231M281 574H357M245 574L256 565L267 574L256 583Z"));
  ctx.translate(256, 242);
  ctx.rotate(0.3);
  for (const r of [102, 59, 16]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, r, 102, 0, 0, tau);
    ctx.stroke();
  }
  ctx.stroke(new Path2D("M-102 0H102 M-88 -51H88 M-88 51H88"));
  ctx.rotate(-0.82);
  ctx.beginPath();
  ctx.ellipse(0, 0, 149, 39, 0, -0.8, Math.PI * 1.18);
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fill(
    new Path2D(
      "M108 -36L136 -38L127 -64L137 -65L153 -40L173 -36L153 -31L137 -7L127 -7L136 -31L108 -31L99 -21L94 -21L97 -34L94 -48L99 -48Z",
    ),
  );
}

// The paper has no text so either side can be read as the sheets turn.
function page(index: number) {
  const paper = print(384, 528, (ctx) => {
    const shade = ctx.createLinearGradient(0, 0, 384, 0);
    shade.addColorStop(0, "#af956f");
    shade.addColorStop(0.14, cream);
    shade.addColorStop(1, "#fffcf0");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 384, 528);
    ctx.fillStyle = navy;
    ctx.fillRect(42, 40, 145, 9);
    ctx.fillStyle = rose;
    ctx.fillRect(42, 62, 88, 4);
    for (let i = 0; i < 5; i++) disc(ctx, 266 + i * 18, 46, 5, i <= index + 1 ? rose : "#d5c6ac");
    ctx.strokeStyle = "#b3bcce";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++)
      ctx.stroke(new Path2D("M42 " + (343 + i * 26) + "h" + (i === 5 ? 182 : 298)));
    ctx.lineWidth = 4;
    ctx.strokeStyle = navy;
    if (index === 0) {
      ctx.stroke(new Path2D("M43 120V295H342"));
      [57, 86, 66, 126, 165].forEach((h, i) => {
        ctx.fillStyle = i === 4 ? rose : "#356196";
        ctx.fillRect(70 + i * 57, 294 - h, 30, h);
      });
      ctx.strokeStyle = gold;
      ctx.lineWidth = 8;
      ctx.stroke(new Path2D("M64 202L143 159L195 181L310 94M280 91L313 91L307 124"));
    } else if (index === 1) {
      ctx.setLineDash([10, 7]);
      ctx.stroke(new Path2D("M72 286C170 254 40 120 148 130S149 277 254 253S229 108 314 109"));
      for (const [x, y] of [
        [72, 286],
        [92, 193],
        [148, 130],
        [254, 253],
        [314, 109],
      ]) {
        disc(ctx, x, y, 18, rose);
        disc(ctx, x, y, 7, cream);
      }
    } else {
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(43, 107 + 69 * i);
        ctx.strokeRect(0, 0, 39, 39);
        ctx.fillStyle = navy;
        ctx.fillRect(65, 13, 222 - i * 35, 6);
        ctx.fillStyle = "#b9ae92";
        ctx.fillRect(65, 28, 154 - i * 25, 4);
        ctx.strokeStyle = rose;
        ctx.lineWidth = 7;
        ctx.stroke(new Path2D("M8 16L21 28L46 -5"));
        ctx.restore();
      }
    }
  });
  paper.side = THREE.DoubleSide;
  return paper;
}

function ticket(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = cream;
  ctx.fillRect(0, 0, 700, 280);
  ctx.fillStyle = navy;
  ctx.fillRect(0, 0, 700, 74);
  ctx.fillStyle = rose;
  ctx.fillRect(0, 74, 700, 8);
  ctx.fillRect(520, 0, 180, 74);
  ctx.fillStyle = cream;
  ctx.font = "bold 41px Georgia, serif";
  ctx.fillText("CliniGA Education", 32, 51);
  ctx.fill(
    new Path2D(
      "M554 34L598 32L582 7H595L620 31L658 35L663 38L658 42L620 45L595 68H582L598 44L554 42L544 52H538L541 38L538 24H544Z",
    ),
  );
  ctx.strokeStyle = navy;
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 5]);
  ctx.stroke(new Path2D("M520 82V280 M59 185Q240 53 451 185"));
  for (const x of [59, 451]) {
    disc(ctx, x, 185, 19, rose);
    disc(ctx, x, 185, 7, cream);
  }
  ctx.fillStyle = navy;
  for (let x = 552; x < 672; x += 6) ctx.fillRect(x, 115, 1 + ((x * x) % 5), 120);
  for (let x = 34; x < 471; x += 116) ctx.fillRect(x, 232, 90, 9);
}

function add(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function group(parent: THREE.Object3D) {
  const child = new THREE.Group();
  parent.add(child);
  return child;
}

function cord(parent: THREE.Group, material: THREE.Material, radius: number, path: number[][]) {
  const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)));
  add(parent, new THREE.TubeGeometry(curve, 20, radius, 6, false), material);
}

function cylinder(
  parent: THREE.Group,
  material: THREE.Material,
  y: number,
  r: number,
  h: number,
  bottom = r,
  sides = 32,
) {
  return add(parent, new THREE.CylinderGeometry(r, bottom, h, sides), material, 0, y);
}

// A curved target deforms the actual sheet geometry through the turn. Both the
// position and the normals are interpolated by the GPU, including on reverse.
function leaf(parent: THREE.Group, index: number) {
  const geometry = new THREE.PlaneGeometry(2, 2.8, 20, 3).translate(1, 0, 0);
  const bent = geometry.clone();
  const vertices = bent.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const u = vertices.getX(i) * 0.5;
    vertices.setX(i, 1.93 * u);
    vertices.setZ(i, Math.sin(Math.PI * u) * 0.22 + u * vertices.getY(i) * 0.07);
  }
  bent.computeVertexNormals();
  geometry.morphAttributes.position = [vertices];
  geometry.morphAttributes.normal = [bent.attributes.normal];
  return add(parent, geometry, page(index), 0, 0, 0.018 - 0.006 * index);
}

export function createFolio() {
  const root = new THREE.Group();
  const ink = new THREE.MeshStandardMaterial({ color: navy, roughness: 0.48 });
  const velvet = new THREE.MeshStandardMaterial({ color: "#142645", roughness: 0.87 });
  const paper = new THREE.MeshStandardMaterial({ color: cream });
  const metal = new THREE.MeshStandardMaterial({ color: gold, roughness: 0.3, metalness: 0.42 });
  const silk = new THREE.MeshStandardMaterial({ color: rose, roughness: 0.39 });
  const book = group(root);
  const hinge = group(book);
  const front = group(hinge);
  for (const [side, direction] of [
    [hinge, -1],
    [front, 1],
  ] as const) {
    add(side, new RoundedBoxGeometry(2.12, 2.96, 0.088, 2, 0.04), ink, 1.06, 0, 0.176 * direction);
    add(
      side,
      new RoundedBoxGeometry(2.02, 2.82, 0.127, 1, 0.013),
      paper,
      1.01,
      0,
      0.068 * direction,
    );
    for (const offset of [0.028, 0.064, 0.104]) {
      add(side, new THREE.BoxGeometry(2.024, 2.824, 0.006), metal, 1.01, 0, offset * direction);
    }
  }
  const cover = print(512, 704, binding);
  cover.bumpMap = cover.map;
  cover.bumpScale = 0.01;
  add(front, new THREE.PlaneGeometry(2.03, 2.86), cover, 1.06, 0, 0.221);
  const spine = group(hinge);
  cylinder(spine, ink, 0, 0.214, 2.95);
  for (const y of [-1.29, -1.18, 1.18, 1.29]) cylinder(spine, metal, y, 0.219, 0.044);
  add(hinge, new THREE.BoxGeometry(0.16, 0.53, 0.017), silk, 1.56, -1.39, -0.123).rotation.z =
    -0.095;
  const sheets = [0, 1, 2].map((i) => leaf(hinge, i));
  add(front, new THREE.PlaneGeometry(2, 2.8), sheets[1].material, 1, 0, 0.002);

  const pencil = group(root);
  cylinder(pencil, silk, 0, 0.073, 1.64, 0.073, 6);
  cylinder(pencil, paper, -0.92, 0.074, 0.2, 0.019, 6);
  cylinder(pencil, velvet, -1.053, 0.021, 0.066, 0.002);
  cylinder(pencil, metal, 0.9, 0.077, 0.185);
  cylinder(pencil, ink, 1.054, 0.068, 0.126);
  for (const y of [0.839, 0.88, 0.964]) cylinder(pencil, metal, y, 0.082, 0.015);

  const pass = group(root);
  const stub = print(700, 280, ticket);
  const cut = new THREE.Shape();
  cut.moveTo(-1.25, -0.5);
  cut.lineTo(0.52, -0.5);
  cut.absarc(0.607, -0.5, 0.087, Math.PI, 0, true);
  cut.lineTo(1.25, -0.5);
  cut.lineTo(1.25, 0.5);
  cut.lineTo(0.694, 0.5);
  cut.absarc(0.607, 0.5, 0.087, 0, Math.PI, true);
  cut.lineTo(-1.25, 0.5);
  cut.closePath();
  const card = new THREE.ShapeGeometry(cut, 10);
  const { position, uv } = card.attributes;
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, position.getX(i) / 2.5 + 0.5, position.getY(i) + 0.5);
  add(pass, card, stub);
  add(pass, card, metal, -0.012, -0.014, -0.02);

  const cap = group(root);
  cylinder(cap, velvet, -0.355, 0.8, 0.62, 0.67);
  cylinder(cap, ink, -0.61, 0.711, 0.13, 0.694);
  cylinder(cap, metal, -0.59, 0.715, 0.033, 0.711);
  for (const [y, m] of [
    [-0.046, metal],
    [0, ink],
  ] as const) {
    add(cap, new RoundedBoxGeometry(2.05, 0.078, 2.05, 2, 0.027), m, 0, y).rotation.y = Math.PI / 4;
  }
  cylinder(cap, metal, 0.064, 0.089, 0.053);
  cord(cap, metal, 0.024, [
    [0, 0.068, 0],
    [0.36, 0.074, 0.19],
    [0.93, 0.063, 0.48],
    [1, -0.015, 0.54],
    [1.03, -0.38, 0.73],
  ]);
  const tassel = group(cap);
  tassel.position.set(1.03, -0.37, 0.72);
  add(tassel, new THREE.SphereGeometry(0.071, 12, 9), metal);
  cylinder(tassel, metal, -0.257, 0.047, 0.43, 0.12);
  cylinder(tassel, silk, -0.12, 0.075, 0.07);

  const diploma = group(root);
  const scroll = group(diploma);
  scroll.rotation.z = -Math.PI / 2;
  cylinder(scroll, paper, 0, 0.21, 2.44);
  for (const sign of [-1, 1]) {
    cylinder(scroll, metal, 1.1 * sign, 0.215, 0.03);
    const rim = add(scroll, new THREE.TorusGeometry(0.169, 0.011, 6, 28), metal, 0, sign * 1.224);
    rim.rotation.x = Math.PI / 2;
    cord(diploma, silk, 0.044, [
      [0, 0, 0.24],
      [sign * 0.31, 0.18, 0.34],
      [sign * 0.43, 0.044, 0.29],
      [sign * 0.24, -0.017, 0.25],
      [0, 0, 0.26],
      [sign * 0.27, -0.41, 0.21],
    ]);
  }
  cylinder(scroll, silk, 0, 0.224, 0.24);
  add(diploma, new THREE.SphereGeometry(0.113, 16, 12), metal, 0, 0, 0.28);

  function update(time: number, progress: number, selection: number, x: number, y: number) {
    const chapter = THREE.MathUtils.clamp(selection, 0, 4);
    const open = smoothstep(chapter, 0.03, 0.93);
    const end = smoothstep(chapter, 3.08, 3.98);
    const plan = smoothstep(chapter, 1.1, 2);
    const support = smoothstep(chapter, 2, 3);
    const swing = Math.sin(open * Math.PI);
    const drift = Math.sin(time * 0.85);
    root.rotation.set(0.05 * y, 0.09 * x, 0.015 * drift);
    root.position.y = 0.037 * drift;
    book.scale.setScalar(1.07 - 0.186 * open - 0.13 * swing - 0.09 * support - 0.12 * end);
    book.position.set(
      -0.14 * support - 0.36 * swing * (1 - smoothstep(open, 0.54, 0.86)) + 0.09 * plan,
      -0.03 - 0.12 * plan - 0.42 * end,
      -0.1 + progress * 0.12 - 0.6 * end,
    );
    book.rotation.set(
      -0.24 + 0.19 * swing - 0.12 * plan - 0.46 * end,
      0.35 - 0.49 * open + 0.32 * plan - 0.17 * support + 0.05 * Math.sin(0.58 * time),
      -0.19 + 0.24 * open - 0.13 * plan + 0.2 * support - 0.28 * end,
    );
    hinge.position.x = lerp(-1.01, 0, open);
    front.rotation.y = -3.03 * open;
    spine.scale.x = spine.scale.z = 1 - 0.75 * open;
    spine.position.z = -0.1 * open;
    sheets.forEach((sheet, i) => {
      const turn = smoothstep(chapter, 1.03 + i * 0.96, 1.96 + i * 0.96);
      sheet.rotation.y = -(3 - 0.032 * i) * turn;
      sheet.morphTargetInfluences![0] = Math.sin(turn * Math.PI);
    });

    const writing = 1 - smoothstep(chapter, 1.06, 1.54);
    pencil.visible = writing > 0;
    pencil.scale.setScalar((1 - 0.25 * open) * writing);
    pencil.position.set(
      1.46 - 0.25 * open - 0.21 * swing,
      0.02 + 0.4 * open + 0.056 * Math.sin(time * 1.25),
      0.57 + 0.39 * open,
    );
    pencil.rotation.set(0.34 * open, 0.07, 0.19 - 0.73 * open + 0.043 * drift);

    const flight = smoothstep(chapter, 1.67, 2.13) * (1 - smoothstep(chapter, 3.02, 3.4));
    pass.visible = flight > 0;
    pass.scale.setScalar(flight * (0.64 + 0.46 * support));
    pass.position.set(
      0.75 - 0.87 * support,
      0.97 - 0.99 * support + 0.047 * drift,
      1 + 0.19 * support,
    );
    pass.rotation.set(
      0.28 - 0.45 * support,
      -0.16 + 0.39 * support,
      0.24 - 0.48 * support + 0.04 * drift,
    );

    diploma.visible = cap.visible = end > 0;
    cap.scale.setScalar(1.09 * end);
    cap.position.set(-0.1, 0.76 + 0.08 * drift, 1);
    cap.rotation.set(0.44 + 0.04 * drift, -0.15 + 1.22 * (1 - end), -0.09 + 0.04 * Math.sin(time));
    tassel.rotation.set(-0.44, 0, 0.08 * Math.sin(time * 1.8));
    diploma.scale.setScalar(end);
    diploma.position.set(0.04, -0.72 - 0.04 * drift, 1.22);
    diploma.rotation.set(0.22, 0.33, 0.26 - 0.95 * (1 - end));
  }
  update(0, 0, 0, 0, 0);
  return { root, update };
}
