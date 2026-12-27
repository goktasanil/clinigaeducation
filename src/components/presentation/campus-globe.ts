import * as T from "three";
import { coastlines } from "./campus-land";

const R = 1.55;
const rad = Math.PI / 180;
const globeLocations = [
  [11.3426, 44.4949], // Bologna
  [9.0576, 48.5216], // Tübingen
  [4.8357, 45.764], // Lyon
];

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
        "  gl_FragColor = vec4(0.09, 0.65, 1.0, pow(edge, 3.2));",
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
  const dot = new T.SphereGeometry(0.027, 12, 8);
  const routes = [
    [-74, 40.7, 11.34, 44.5, 0.42],
    [4.84, 45.76, 139.7, 35.7, 0.53],
    [-43.2, -22.9, -9.14, 38.7, 0.34],
    [9.06, 48.52, 55.27, 25.2, 0.23],
    [18.4, -33.9, 72.88, 19.1, 0.38],
  ].map(([lon1, lat1, lon2, lat2, height], i) => {
    const a = point(lon1, lat1),
      b = point(lon2, lat2);
    const material = i === 2 || i === 3 ? pink : gold;
    const path = new T.CatmullRomCurve3(
      Array.from({ length: 25 }, (_, j) => {
        const t = j / 24;
        return a
          .clone()
          .lerp(b, t)
          .setLength(R + 0.014 + height * Math.sin(Math.PI * t));
      }),
    );
    const line = new T.Mesh(new T.TubeGeometry(path, 48, 0.006, 5, false), material);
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
  const disc = new T.Mesh(dot, pink);
  disc.scale.setScalar(2.6);
  const border = new T.Mesh(new T.TorusGeometry(0.083, 0.009, 6, 36), white);
  const pulse = new T.Mesh(new T.TorusGeometry(0.143, 0.005, 6, 48), gold);
  beacon.add(disc, border, pulse);
  earth.add(beacon);
  const ring = new T.Mesh(new T.TorusGeometry(2.08, 0.005, 6, 150), gold);
  root.add(ring);

  function update(time: number, progress: number, selection: number, x: number, y: number) {
    const i = T.MathUtils.clamp(selection, 0, 2);
    const first = globeLocations[Math.floor(i)];
    const second = globeLocations[Math.ceil(i)];
    const lon = T.MathUtils.lerp(first[0], second[0], i % 1);
    const lat = T.MathUtils.lerp(first[1], second[1], i % 1);
    beacon.position.copy(point(lon, lat)).setLength(R + 0.035);
    beacon.quaternion.setFromUnitVectors(
      new T.Vector3(0, 0, 1),
      beacon.position.clone().normalize(),
    );
    pulse.scale.setScalar(1 + 0.24 * Math.sin(time * 2.5));
    earth.rotation.set(
      0.4 + 0.05 * y + 0.055 * i + 0.34 * progress,
      -Math.PI / 2 -
        lon * rad +
        0.2 * Math.sin(time * 0.21) +
        0.12 * x +
        0.11 * (1 - i) -
        1.8 * progress,
      -0.12 + 0.05 * x - 0.15 * progress,
      "ZXY",
    );
    routes.forEach(({ path, spark }, index) => {
      path.getPoint((time * (0.108 + index * 0.01) + index * 0.29 + 0.35) % 1, spark.position);
    });
    const bank = 0.37 + 0.055 * Math.sin(time * 0.41) + 0.1 * y;
    ring.rotation.set(-1.165, 0, bank + 0.06 * progress, "ZXY");
    const phase = 0.07 + Math.sin(time * 0.32) * 0.18 + 0.06 * x + progress * 0.14;
    jet.position.set(
      2.02 * Math.sin(phase) * Math.cos(bank) + 0.77 * Math.cos(phase) * Math.sin(bank),
      2.02 * Math.sin(phase) * Math.sin(bank) - 0.77 * Math.cos(phase) * Math.cos(bank),
      2.09 * Math.cos(phase),
    );
    jet.rotation.set(
      0.81 + 0.15 * Math.sin(time * 0.63),
      -0.48 + phase,
      bank + phase * 0.31,
      "ZYX",
    );
    jet.scale.setScalar(0.565);
    root.position.y = 0.04 * Math.sin(time * 0.88) - 0.07 * progress;
  }
  update(0, 0, 0, 0, 0);
  return { root, update };
}
