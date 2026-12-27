import * as T from "three";
import { coastlines } from "./campus-land";

import { anchors, points } from "./campus-points";

const R = 1.7;
const rad = Math.PI / 180;

// The prime meridian on SphereGeometry lies at +X. Keep route endpoints,
// the selected beacon and the painted chart in the same geographic frame.
function point(lon: number, lat: number) {
  return new T.Vector3().setFromSphericalCoords(R + 0.014, (90 - lat) * rad, (90 + lon) * rad);
}

function chart() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");
  const sea = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sea.addColorStop(0, "#2777b2");
  sea.addColorStop(0.27, "#0b417f");
  sea.addColorStop(0.62, "#08204d");
  sea.addColorStop(1, "#04132b");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const land = new Path2D(coastlines);
  const ink = ctx.createLinearGradient(0, 20, 0, 900);
  ink.addColorStop(0, "#abdae0");
  ink.addColorStop(0.34, "#56a9c6");
  ink.addColorStop(0.65, "#226198");
  ink.addColorStop(1, "#225181");
  ctx.fillStyle = ink;
  ctx.save();
  ctx.shadowColor = "#1af6fa";
  ctx.shadowBlur = 15;
  ctx.fill(land, "evenodd");
  ctx.restore();

  ctx.save();
  ctx.clip(land, "evenodd");
  const focus = ctx.createRadialGradient(1110, 220, 12, 1110, 220, 255);
  focus.addColorStop(0, "rgba(97,229,238,0.62)");
  focus.addColorStop(1, "rgba(97,229,238,0)");
  ctx.fillStyle = focus;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(239,255,255,0.36)";
  for (let j = 0; j < canvas.height; j += 6) {
    for (let i = j % 12 ? 3 : 0; i < canvas.width; i += 6) {
      ctx.fillRect(i, j, 2, 2);
    }
  }
  ctx.restore();

  ctx.strokeStyle = "#c8edf2";
  ctx.lineWidth = 1.75;
  ctx.lineJoin = "round";
  ctx.stroke(land);
  ctx.beginPath();
  for (let n = 1; n < 36; n++) {
    const offset = (n / 36) * canvas.width;
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset, canvas.height);
    if (n < 18) {
      ctx.moveTo(0, offset);
      ctx.lineTo(canvas.width, offset);
    }
  }
  ctx.strokeStyle = "rgba(216,241,255,0.27)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(0, 512);
  ctx.lineTo(2048, 512);
  ctx.strokeStyle = "#efc17f";
  ctx.lineWidth = 2;
  ctx.stroke();

  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = T.RepeatWrapping;
  return map;
}

// The aircraft uses a single vertex-colour mesh, even for its small details.
function airliner() {
  const ivory = new T.Color("#fff6e5");
  const coral = new T.Color("#f02367");
  const navy = new T.Color("#082548");
  const alloy = new T.Color("#8facbc");
  const vertices: number[] = [],
    normals: number[] = [],
    colors: number[] = [];
  function add(geometry: T.BufferGeometry, color: T.Color) {
    const { position, normal } = geometry.attributes;
    const count = geometry.index ? geometry.index.count : position.count;
    for (let i = 0; i < count; i++) {
      const index = geometry.index ? geometry.index.getX(i) : i;
      vertices.push(position.getX(index), position.getY(index), position.getZ(index));
      normals.push(normal.getX(index), normal.getY(index), normal.getZ(index));
      colors.push(color.r, color.g, color.b);
    }
    geometry.dispose();
  }

  function shell(profile: number[][]) {
    return new T.LatheGeometry(
      profile.map(([along, radius]) => new T.Vector2(radius, along)),
      28,
    ).rotateZ(-Math.PI / 2);
  }
  function panel(points: number[][], width: number) {
    const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
    return new T.ExtrudeGeometry(shape, {
      depth: width,
      bevelSegments: 1,
      bevelSize: 0.003,
      bevelThickness: 0.003,
    }).translate(0, 0, -width / 2);
  }

  add(
    shell([
      [-1, 0],
      [-0.95, 0.032],
      [-0.82, 0.055],
      [-0.59, 0.105],
      [-0.45, 0.115],
      [0.68, 0.115],
      [0.77, 0.108],
      [0.85, 0.092],
      [0.92, 0.061],
      [0.962, 0.033],
      [0.975, 0],
    ]),
    ivory,
  );
  // Swept tail and livery.
  add(
    panel(
      [
        [-0.95, 0.025],
        [-0.99, 0.358],
        [-0.9, 0.358],
        [-0.665, 0.119],
        [-0.55, 0.07],
      ],
      0.021,
    ),
    coral,
  );
  add(
    panel(
      [
        [-0.946, 0.027],
        [-0.975, 0.19],
        [-0.891, 0.102],
        [-0.552, 0.061],
      ],
      0.028,
    ),
    navy,
  );
  add(
    panel(
      [
        [-0.955, 0.212],
        [-0.9, 0.295],
        [-0.856, 0.222],
        [-0.905, 0.26],
      ],
      0.026,
    ),
    ivory,
  );
  for (const side of [-1, 1]) {
    const wing = (points: number[][], thickness: number, y: number) =>
      panel(points, thickness)
        .rotateX(side * (Math.PI / 2 - 0.083))
        .translate(0, y, 0);
    add(
      wing(
        [
          [0.26, 0.045],
          [-0.32, 0.96],
          [-0.433, 0.96],
          [-0.202, 0.38],
          [-0.202, 0.045],
        ],
        0.03,
        -0.038,
      ),
      ivory,
    );
    add(
      wing(
        [
          [-0.618, 0.018],
          [-0.889, 0.358],
          [-0.962, 0.358],
          [-0.886, 0.018],
        ],
        0.016,
        0.024,
      ),
      ivory,
    );
    add(
      panel(
        [
          [-0.433, 0.027],
          [-0.49, 0.159],
          [-0.435, 0.152],
          [-0.32, 0.026],
        ],
        0.012,
      ).translate(0, 0, side * 0.95),
      coral,
    );
    const z = side * 0.357;
    add(
      panel(
        [
          [-0.07, -0.14],
          [0.18, -0.105],
          [0.045, -0.01],
          [-0.128, 0.0],
        ],
        0.025,
      ).translate(0, 0, z),
      alloy,
    );
    add(
      shell([
        [-0.095, 0],
        [-0.095, 0.056],
        [0.024, 0.089],
        [0.137, 0.104],
        [0.225, 0.102],
        [0.248, 0.093],
        [0.248, 0],
      ]).translate(0, -0.164, z),
      navy,
    );
    add(
      shell([
        [0.11, 0.105],
        [0.182, 0.105],
      ]).translate(0, -0.164, z),
      coral,
    );
    add(
      new T.TorusGeometry(0.088, 0.012, 6, 24).rotateY(Math.PI / 2).translate(0.244, -0.164, z),
      alloy,
    );
    add(
      new T.ConeGeometry(0.032, 0.044, 12).rotateZ(-Math.PI / 2).translate(0.269, -0.164, z),
      alloy,
    );

    // Passenger windows, stripe and the wrap-around windscreen.
    for (let i = 0; i < 17; i++) {
      add(
        new T.SphereGeometry(1, 6, 4)
          .scale(0.019, 0.022, 0.009)
          .translate(0.65 - i * 0.072, 0.029, side * 0.11),
        navy,
      );
    }
    add(new T.BoxGeometry(1.14, 0.015, 0.006).translate(0.1, -0.011, side * 0.115), coral);
    add(
      new T.SphereGeometry(1, 12, 8)
        .scale(0.095, 0.037, 0.048)
        .rotateZ(-0.25)
        .rotateY(side * 0.47)
        .translate(0.827, 0.04, side * 0.047),
      navy,
    );
  }

  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  return new T.Mesh(
    geometry,
    new T.MeshPhongMaterial({ vertexColors: true, shininess: 25, specular: 0x4a5064 }),
  );
}

function atmosphere() {
  // View-space rim follows the actual sphere silhouette from any angle.
  return new T.Mesh(
    new T.SphereGeometry(R + 0.007, 80, 56),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: [
        "varying float incidence;",
        "void main() {",
        "  vec4 v = modelViewMatrix * vec4(position, 1.0);",
        "  incidence = dot(normalize(normalMatrix * normal), normalize(-v.xyz));",
        "  gl_Position = projectionMatrix * v;",
        "}",
      ].join("\n"),
      fragmentShader: [
        "varying float incidence;",
        "void main() {",
        "  float edge = 1.0 - clamp(incidence,0.0,1.0);",
        "  gl_FragColor = vec4(0.015, 0.57, 1.0, 1.38 * pow(edge, 2.8));",
        "  #include <colorspace_fragment>",
        "}",
      ].join("\n"),
    }),
  );
}

export function createGlobe() {
  const root = new T.Group();
  const earth = new T.Group();
  const jet = airliner();
  root.add(earth, jet);
  earth.add(
    new T.Mesh(
      new T.SphereGeometry(R, 96, 64),
      new T.MeshPhongMaterial({ map: chart(), specular: 0x14243b, shininess: 27 }),
    ),
    atmosphere(),
  );

  const gold = new T.MeshBasicMaterial({ color: "#ffcf83" });
  const white = new T.MeshBasicMaterial({ color: "#fffdef" });
  const pink = new T.MeshBasicMaterial({ color: "#ff4277" });
  const dot = new T.SphereGeometry(0.018, 12, 8);
  // These decorative arcs connect guide regions, not scheduled air services.
  const links: [keyof typeof anchors, keyof typeof anchors, number][] = [
    ["IS", "IE", 0.22],
    ["NO", "IS", 0.29],
    ["IE", "PT", 0.25],
    ["PT", "IT", 0.26],
    ["NL", "PL", 0.21],
    ["FI", "PL", 0.19],
    ["RO", "EE", 0.26],
    ["GR", "AT", 0.21],
  ];
  const routes = links.map(([from, to, height], i) => {
    const a = point(anchors[from][0], anchors[from][1]);
    const b = point(anchors[to][0], anchors[to][1]);
    const material = i % 3 === 2 ? pink : gold;
    const path = new T.CatmullRomCurve3(
      Array.from({ length: 25 }, (_, j) => {
        const t = j / 24;
        return a
          .clone()
          .lerp(b, t)
          .setLength(R + 0.014 + height * Math.sin(Math.PI * t));
      }),
    );
    const line = new T.Mesh(new T.TubeGeometry(path, 48, 0.005, 5, false), material);
    const spark = new T.Mesh(dot, white);
    for (const p of [a, b]) {
      const port = new T.Mesh(dot, material);
      port.position.copy(p);
      earth.add(port);
    }
    earth.add(line, spark);
    return { path, spark };
  });

  const beacon = new T.Group();
  beacon.visible = false;
  const disc = new T.Mesh(dot, pink);
  disc.scale.setScalar(2.6);
  const border = new T.Mesh(new T.TorusGeometry(0.058, 0.008, 6, 36), white);
  const pulse = new T.Mesh(new T.TorusGeometry(0.101, 0.005, 6, 48), gold);
  beacon.add(disc, border, pulse);
  earth.add(beacon);
  const ring = new T.Mesh(new T.TorusGeometry(2.17, 0.006, 6, 150), gold);
  root.add(ring);

  let longitude = 15,
    latitude = 51,
    lastTime = 0,
    lastSelection = 0;
  const normal = new T.Vector3(0, 0, 1);
  const direction = new T.Vector3();

  function update(time: number, progress: number, selection: number, x: number, y: number) {
    const target = points[selection - 1];
    const [lon, lat] = target ?? [15, 51];
    // Keep the pin geographically fixed. Ease only the view, never the pin.
    // The stage holds time still for paused or reduced motion.
    const elapsed = time - lastTime;
    lastTime = time;
    const ease = elapsed > 0 ? 1 - Math.exp(-elapsed * 6) : 1;
    longitude += (lon - longitude) * ease;
    latitude += (lat - latitude) * ease;
    if (selection !== lastSelection) {
      lastSelection = selection;
      beacon.visible = !!target;
      if (target) {
        beacon.position.copy(point(lon, lat)).setLength(R + 0.035);
        beacon.quaternion.setFromUnitVectors(normal, direction.copy(beacon.position).normalize());
      }
    }
    pulse.scale.setScalar(1 + 0.21 * Math.sin(time * 2.5));
    earth.rotation.set(
      (latitude - 9) * rad + 0.05 * y + 0.11 * progress,
      -Math.PI / 2 - longitude * rad + 0.06 * Math.sin(time * 0.21) + 0.1 * x - 0.54 * progress,
      -0.08 + 0.05 * x - 0.13 * progress,
      "ZXY",
    );
    routes.forEach(({ path, spark }, index) => {
      path.getPoint((time * (0.108 + index * 0.01) + index * 0.29 + 0.35) % 1, spark.position);
    });
    const bank = 0.37 + 0.055 * Math.sin(time * 0.41) + 0.1 * y;
    ring.rotation.set(-1.165, 0, bank + 0.06 * progress, "ZXY");
    const phase = 0.07 + Math.sin(time * 0.32) * 0.18 + 0.06 * x + progress * 0.11;
    jet.position.set(
      2.12 * Math.sin(phase) * Math.cos(bank) + 0.83 * Math.cos(phase) * Math.sin(bank),
      2.12 * Math.sin(phase) * Math.sin(bank) - 0.83 * Math.cos(phase) * Math.cos(bank),
      2.22 * Math.cos(phase),
    );
    jet.rotation.set(
      0.81 + 0.15 * Math.sin(time * 0.63),
      -0.48 + phase,
      bank + phase * 0.31,
      "ZYX",
    );
    jet.scale.setScalar(0.535);
    root.position.y = 0.04 * Math.sin(time * 0.88) - 0.07 * progress;
  }
  update(0, 0, 0, 0, 0);
  return { root, update };
}
