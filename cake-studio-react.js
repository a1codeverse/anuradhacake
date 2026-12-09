import React, { useEffect, useRef, useState, useCallback, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const DEFAULT_DESIGN = {
  flavour: "Vanilla",
  weight: "1 kg",
  shape: "Round",
  finish: "Whipped cream",
  occasion: "Birthday",
  colour: "#e7a0b4",
  accentColour: "#fff4e8",
  tiers: "Single tier",
  topBorder: "Classic shell piping",
  sideBorder: "Classic shell piping",
  sideFinish: "Smooth buttercream",
  decorations: [],
  topping: "None",
  message: ""
};

function readDesignFromForm() {
  const form = document.getElementById("customCakeForm");
  if (!form) return DEFAULT_DESIGN;
  const values = Object.fromEntries(new FormData(form).entries());
  values.decorations = [...form.querySelectorAll('input[name="decorations"]:checked')].map((item) => item.value);
  return { ...DEFAULT_DESIGN, ...values };
}

function cakeColourFromDesign(design) {
  const rawInput = String(design.colour || "").trim().toLowerCase();
  // For compound colours such as "Black + white", use the first colour as
  // the cake body colour. The second colour is applied to the icing below.
  const raw = rawInput.split(/\s*(?:\+|&|\/|,|\band\b)\s*/i)[0] || rawInput;
  const named = {
    pink: "#e7a0b4", "blush pink": "#e7a0b4", "light pink": "#f2b8ca",
    "dark pink": "#d94e86", rose: "#d9879c", peach: "#f3c3a8", coral: "#ef8e80",
    red: "#b8434d", "wine red": "#741d37", blue: "#8fb8d7", "light blue": "#a5dce9",
    "sky blue": "#78c7e6", teal: "#50b9ad", navy: "#1f3f70", yellow: "#f0d75b",
    "golden yellow": "#eabf38", white: "#f4eee3", "vanilla white": "#fff7eb",
    ivory: "#eee0c9", beige: "#d8c4aa", purple: "#8e45b6", lavender: "#b7a0c7",
    "mint green": "#a7d8bf", green: "#4ca66c", "dark green": "#176a3b",
    chocolate: "#744633", brown: "#81513d", black: "#252326", grey: "#8b8c91",
    orange: "#e7a15b", gold: "#d9b05e"
  };
  if (named[raw]) return named[raw];
  if (/^#[0-9a-f]{3,8}$/i.test(raw)) return raw;
  if (raw.startsWith("rgb") || raw.startsWith("hsl")) return raw;
  if (raw.includes("pink")) return "#e7a0b4";
  if (raw.includes("blue")) return "#8fb8d7";
  if (raw.includes("purple") || raw.includes("lavender")) return "#aa8bb8";
  if (raw.includes("green") || raw.includes("sage")) return "#9ab99b";
  if (raw.includes("yellow") || raw.includes("gold")) return "#e8c86f";
  if (raw.includes("white") || raw.includes("ivory")) return "#f4eee3";
  if (raw.includes("brown") || raw.includes("chocolate")) return "#744633";
  const flavour = String(design.flavour || "").toLowerCase();
  if (flavour.includes("black forest")) return "#4b2924";
  if (flavour.includes("chocolate") || design.finish === "Chocolate ganache") return "#744633";
  if (flavour.includes("red velvet")) return "#a93d48";
  if (String(design.flavour).toLowerCase().includes("butterscotch")) return "#d6a45d";
  return "#e7a0b4";
}


function cakeFlavourPalette(flavour) {
  const name = String(flavour || "").toLowerCase();
  if (name.includes("black forest")) return { sponge: "#321d18", icing: "#47251e" };
  if (name.includes("chocolate")) return { sponge: "#5b342b", icing: "#684133" };
  if (name.includes("red velvet")) return { sponge: "#9c2036", icing: "#fff7f0" };
  if (name.includes("butterscotch")) return { sponge: "#bf8741", icing: "#efc46d" };
  if (name.includes("fruit")) return { sponge: "#d9b876", icing: "#fff5e7" };
  if (name.includes("vanilla")) return { sponge: "#e8d7b9", icing: "#fff4e8" };
  return { sponge: "#e8d7b9", icing: "#fff4e8" };
}

function makeHeartShape() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.95);
  shape.bezierCurveTo(-0.25, -0.48, -1.28, 0.05, -1.28, 0.78);
  shape.bezierCurveTo(-1.28, 1.48, -0.43, 1.55, 0, 0.93);
  shape.bezierCurveTo(0.43, 1.55, 1.28, 1.48, 1.28, 0.78);
  shape.bezierCurveTo(1.28, 0.05, 0.25, -0.48, 0, -0.95);
  return shape;
}

function makeFootprintGeometry(shape, radius, thickness) {
  if (shape === "Square") {
    return new RoundedBoxGeometry(radius * 2, thickness, radius * 2, 9, Math.min(0.13, thickness * 0.46));
  }
  if (shape === "Heart") {
    // Keep the geometry origin identical to cakePerimeter(): X = shape X,
    // Z = -shape Y and the extrusion thickness is centred on local Y.
    // geometry.center() must NOT be used here: the heart's bounding-box
    // centre is offset from (0, 0), which shifts the body away from piping.
    const bevel = Math.min(0.028, radius * 0.022, thickness * 0.20);
    const geometry = new THREE.ExtrudeGeometry(makeHeartShape(), {
      depth: thickness,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: bevel,
      bevelThickness: bevel,
      curveSegments: 56
    });
    geometry.translate(0, 0, -thickness / 2);
    geometry.rotateX(-Math.PI / 2);
    geometry.scale(radius / 1.28, 1, radius / 1.28);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  }
  const half = Math.max(0.008, thickness * 0.5);
  const bevel = Math.min(thickness * 0.34, radius * 0.045);
  const profile = [
    new THREE.Vector2(0, -half), new THREE.Vector2(radius - bevel, -half),
    new THREE.Vector2(radius - bevel * 0.34, -half + bevel * 0.12),
    new THREE.Vector2(radius - bevel * 0.08, -half + bevel * 0.42),
    new THREE.Vector2(radius, -half + bevel), new THREE.Vector2(radius, half - bevel),
    new THREE.Vector2(radius - bevel * 0.08, half - bevel * 0.42),
    new THREE.Vector2(radius - bevel * 0.34, half - bevel * 0.12),
    new THREE.Vector2(radius - bevel, half), new THREE.Vector2(0, half)
  ];
  const geometry = new THREE.LatheGeometry(profile, 144);
  geometry.computeVertexNormals();
  return geometry;
}


const surfaceBumpMapCache = Object.create(null);

function getSurfaceBumpMap(kind = "frosting") {
  if (surfaceBumpMapCache[kind]) return surfaceBumpMapCache[kind];
  if (typeof document === "undefined") return null;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context) return null;
    const image = context.createImageData(256, 256);
    const amplitude = kind === "sponge" ? 11 : kind === "piping" ? 15 : 4;
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const index = (y * 256 + x) * 4;
        const fine = Math.sin(x * 0.61 + Math.sin(y * 0.19) * 1.8) * Math.cos(y * 0.53);
        const medium = Math.sin(x * 0.13 + y * 0.17) * 0.42;
        const grain = Math.sin((x * 31 + y * 47) * 0.37) * 0.24;
        const value = Math.max(0, Math.min(255, Math.round(128 + amplitude * (fine + medium + grain))));
        image.data[index] = value;
        image.data[index + 1] = value;
        image.data[index + 2] = value;
        image.data[index + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(kind === "sponge" ? 3 : kind === "piping" ? 4.8 : 2.2, kind === "piping" ? 3.4 : 1.7);
    surfaceBumpMapCache[kind] = texture;
    return texture;
  } catch (error) {
    console.warn("Cake surface texture could not be created; using smooth materials.", error);
    return null;
  }
}


const sharedPhotoTextureCache = Object.create(null);
const pipingPhotoTextureCache = Object.create(null);

function getSharedPhotoTexture(fileName) {
  if (sharedPhotoTextureCache[fileName]) return sharedPhotoTextureCache[fileName];
  const texture = new THREE.TextureLoader().load(`/anuradhacake/${fileName}`);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.userData.sharedDecoration = true;
  sharedPhotoTextureCache[fileName] = texture;
  return texture;
}

function getPhotoPipingTexture(style) {
  if (pipingPhotoTextureCache[style]) return pipingPhotoTextureCache[style];
  const rows = {
    shell: { row: 0, repeats: 10 },
    rosette: { row: 1, repeats: 5 },
    rope: { row: 2, repeats: 6 },
    star: { row: 3, repeats: 4 }
  };
  const config = rows[style];
  if (!config) return null;
  const texture = getSharedPhotoTexture("real-piping-atlas.webp").clone();
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(config.repeats, 0.25);
  texture.offset.set(0, 0.75 - config.row * 0.25);
  texture.needsUpdate = true;
  texture.userData.sharedDecoration = true;
  pipingPhotoTextureCache[style] = texture;
  return texture;
}

function addPhotoRoseCluster(parent, radius, topY) {
  const texture = getSharedPhotoTexture("real-buttercream-roses.webp");
  const bouquetMaterial = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.035,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false
  });
  const bouquet = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 1.52, radius * 1.00),
    bouquetMaterial
  );
  bouquet.rotation.x = -Math.PI / 2;
  bouquet.position.set(0, topY + 0.155, radius * 0.035);
  bouquet.renderOrder = 4;
  parent.add(bouquet);
}

function makePhotoPipingRibbonGeometry(shape, radius, y, bandHeight, repeats) {
  const points = cakePerimeter(shape, radius, 180);
  const count = points.length;
  const positions = [], uvs = [], indices = [];
  for (let i = 0; i <= count; i++) {
    const p = points[i % count];
    const previous = points[(i - 1 + count) % count];
    const next = points[(i + 1) % count];
    const tangent = next.clone().sub(previous).normalize();
    const outward = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    if (outward.dot(p) < 0) outward.negate();
    const centre = p.clone().addScaledVector(outward, 0.012);
    positions.push(centre.x, y - bandHeight * 0.5, centre.z);
    positions.push(centre.x, y + bandHeight * 0.5, centre.z);
    const u = (i / count) * repeats;
    uvs.push(u, 0, u, 1);
  }
  for (let i = 0; i < count; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    indices.push(a, c, b, b, c, d);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addPhotoPipingBand(parent, shape, radius, y, tint, style) {
  const texture = getPhotoPipingTexture(style);
  if (!texture) return false;
  const config = { shell: 0.16, rosette: 0.18, rope: 0.15, star: 0.17 };
  const bandHeight = config[style] || 0.16;
  const baseMap = texture.clone();
  baseMap.needsUpdate = true;
  baseMap.userData.sharedDecoration = true;
  const bandMaterial = new THREE.MeshStandardMaterial({
    map: baseMap,
    color: tint,
    roughness: 0.52,
    metalness: 0,
    transparent: true,
    alphaTest: 0.055,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const geometry = makePhotoPipingRibbonGeometry(shape, radius, y, bandHeight, 1);
  const band = new THREE.Mesh(geometry, bandMaterial);
  band.castShadow = true;
  band.receiveShadow = true;
  band.renderOrder = 3;
  parent.add(band);
  return true;
}
function material(color, options = {}) {
  const bumpMap = options.texture ? getSurfaceBumpMap(options.texture) : null;
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: options.roughness ?? 0.7,
    metalness: options.metalness ?? 0,
    clearcoat: options.clearcoat ?? 0.12,
    clearcoatRoughness: 0.55,
    bumpMap: bumpMap || null,
    bumpScale: options.bumpScale ?? (options.texture === "sponge" ? 0.028 : 0.014)
  });
}


let buttercreamPetalGeometryCache = null;
let buttercreamLeafGeometryCache = null;
let pipedStarGeometryCache = null;

function makeButtercreamPetalGeometry() {
  if (buttercreamPetalGeometryCache) return buttercreamPetalGeometryCache;
  const positions = [], indices = [];
  // Dense, double-sided surface: broad outer lip, cupped middle and fine
  // irregularity along the edge, similar to a petal-tip buttercream stroke.
  const across = 24, along = 30, stride = (across + 1) * (along + 1);
  for (let side = 0; side < 2; side++) {
    for (let row = 0; row <= along; row++) {
      const v = row / along;
      for (let col = 0; col <= across; col++) {
        const u = col / across * 2 - 1;
        const taper = Math.pow(Math.max(0.001, Math.sin(v * Math.PI * 0.5)), 0.64);
        const ruffle = 1 + 0.055 * Math.sin(v * Math.PI * 8.5 + u * 3.2) * v;
        const width = 0.178 * taper * ruffle * (0.86 + 0.14 * v);
        const x = u * width;
        const z = 0.292 * v;
        const edge = Math.pow(Math.abs(u), 2.25);
        const innerRise = 0.058 * (1 - v);
        const cup = 0.042 * (1 - u * u) * Math.sin(v * Math.PI * 0.92);
        const turnedLip = 0.068 * edge * Math.pow(v, 2.35);
        const centreRidge = 0.013 * Math.exp(-Math.pow(u * 3.7, 2)) * Math.sin(v * Math.PI);
        const fineRuffle = 0.010 * Math.sin(v * Math.PI * 12 + u * 4.1) * Math.pow(v, 1.55);
        const topY = innerRise + cup + turnedLip + centreRidge + fineRuffle;
        positions.push(x, topY - (side ? 0.018 : 0), z);
      }
    }
  }
  for (let row = 0; row < along; row++) {
    for (let col = 0; col < across; col++) {
      const p = row * (across + 1) + col, q = p + across + 1;
      indices.push(p, q, p + 1, q, q + 1, p + 1);
      const a = stride + p, b = stride + q;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const addEdge = (a, b) => {
    const aa = stride + a, bb = stride + b;
    indices.push(a, b, bb, a, bb, aa);
  };
  for (let col = 0; col < across; col++) {
    addEdge(col, col + 1);
    addEdge(along * (across + 1) + col + 1, along * (across + 1) + col);
  }
  for (let row = 0; row < along; row++) {
    addEdge((row + 1) * (across + 1), row * (across + 1));
    addEdge(row * (across + 1) + across, (row + 1) * (across + 1) + across);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  buttercreamPetalGeometryCache = geometry;
  return geometry;
}
function makeFlutedPipingGeometry(curve, segments = 64, radialSegments = 10, baseRadius = 0.025, flutes = 8, fluteDepth = 0.12, tapered = false) {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [], indices = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const center = curve.getPointAt(t);
    const radiusFactor = tapered ? 0.22 + 0.78 * Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.34) : 1;
    const radius = baseRadius * radiusFactor;
    for (let j = 0; j <= radialSegments; j++) {
      const a = j / radialSegments * Math.PI * 2;
      const flute = 1 + fluteDepth * Math.cos(flutes * a);
      const offset = frames.normals[i].clone().multiplyScalar(Math.cos(a) * radius * flute)
        .add(frames.binormals[i].clone().multiplyScalar(Math.sin(a) * radius * flute));
      positions.push(center.x + offset.x, center.y + offset.y, center.z + offset.z);
    }
  }
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j, b = a + radialSegments + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addFlower(parent, x, z, y, scale = 1, tint = "#c96e86") {
  const flower = new THREE.Group();
  const petalGeometry = makeButtercreamPetalGeometry();
  const baseColour = new THREE.Color(tint);
  // Three overlapping rings: a tight upright centre, open middle petals,
  // then broad outer petals that curl back like a buttercream rose.
  const layers = [
    { count: 5, ring: 0.004, size: 0.50, lift: 0.082, tilt: -0.54, light: -0.020, offset: 0.10 },
    { count: 7, ring: 0.038, size: 0.80, lift: 0.040, tilt: -0.22, light: 0.018, offset: 0.38 },
    { count: 10, ring: 0.088, size: 1.04, lift: 0.004, tilt: 0.16, light: 0.072, offset: 0.12 }
  ];
  layers.forEach((layer, layerIndex) => {
    for (let i = 0; i < layer.count; i++) {
      const angle = i / layer.count * Math.PI * 2 + layer.offset;
      const variation = 0.94 + ((i * 7 + layerIndex * 3) % 5) * 0.026;
      const shade = Math.max(0, Math.min(0.16, layer.light + ((i % 3) - 1) * 0.018));
      const petalColour = baseColour.clone().lerp(new THREE.Color("#fff8f3"), shade);
      const petalMat = material(petalColour, { roughness: 0.56, clearcoat: 0.08, texture: "piping", bumpScale: 0.004 });
      petalMat.side = THREE.DoubleSide;
      const petal = new THREE.Mesh(petalGeometry, petalMat);
      petal.position.set(
        Math.sin(angle) * layer.ring * scale,
        (layer.lift + ((i % 3) - 1) * 0.006) * scale,
        Math.cos(angle) * layer.ring * scale
      );
      petal.rotation.set(
        layer.tilt + ((i % 4) - 1.5) * 0.035,
        angle,
        ((i % 3) - 1) * 0.045
      );
      petal.scale.setScalar(scale * layer.size * variation);
      petal.castShadow = true;
      petal.receiveShadow = true;
      flower.add(petal);
    }
  });

  // Tightly wound, fluted centre with a soft bud highlight.
  const spiral = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48, angle = t * Math.PI * 6.2;
    const r = scale * (0.043 * (1 - t) + 0.004);
    spiral.push(new THREE.Vector3(Math.cos(angle) * r, scale * (0.045 + t * 0.078), Math.sin(angle) * r));
  }
  const spiralCurve = new THREE.CatmullRomCurve3(spiral);
  const bud = new THREE.Mesh(
    makeFlutedPipingGeometry(spiralCurve, 112, 14, 0.014 * scale, 9, 0.20, true),
    material(baseColour.clone().lerp(new THREE.Color("#fff8f2"), 0.04), { roughness: 0.5, clearcoat: 0.12, texture: "piping", bumpScale: 0.004 })
  );
  bud.castShadow = true;
  flower.add(bud);
  flower.position.set(x, y, z);
  parent.add(flower);
}
function addButtercreamLeaf(parent, x, z, y, angle = 0, scale = 1) {
  if (!buttercreamLeafGeometryCache) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.075, 0.055, 0.205, 0.17);
    shape.quadraticCurveTo(0.13, 0.16, 0.045, 0.085);
    shape.quadraticCurveTo(0.012, 0.035, 0, 0);
    buttercreamLeafGeometryCache = new THREE.ShapeGeometry(shape, 20);
    buttercreamLeafGeometryCache.rotateX(-Math.PI / 2);
    buttercreamLeafGeometryCache.computeVertexNormals();
  }
  const group = new THREE.Group();
  const leafMat = material("#66875a", { roughness: 0.55 });
  leafMat.side = THREE.DoubleSide;
  const leaf = new THREE.Mesh(buttercreamLeafGeometryCache, leafMat);
  leaf.scale.setScalar(scale);
  leaf.castShadow = true;
  group.add(leaf);
  const vein = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.008, 0),
    new THREE.Vector3(0.035 * scale, 0.010, 0.065 * scale),
    new THREE.Vector3(0.11 * scale, 0.010, 0.135 * scale),
    new THREE.Vector3(0.205 * scale, 0.010, 0.17 * scale)
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(vein, 18, 0.0045 * scale, 5, false), material("#9bad7b", { roughness: 0.6 })));
  group.position.set(x, y, z);
  group.rotation.y = angle;
  parent.add(group);
}

function addFivePetalButtercreamFlower(parent, x, z, y, scale = 1, tint = "#e7a6b6", centreTint = "#d7a34a") {
  const flower = new THREE.Group(), geometry = makeButtercreamPetalGeometry();
  const petalMat = material(tint, { roughness: 0.5, clearcoat: 0.12 });
  petalMat.side = THREE.DoubleSide;
  for (let i = 0; i < 5; i++) {
    const angle = i * Math.PI * 2 / 5;
    const petal = new THREE.Mesh(geometry, petalMat);
    petal.position.set(Math.sin(angle) * 0.018 * scale, 0.004 * scale, Math.cos(angle) * 0.018 * scale);
    petal.rotation.set(-0.12, angle, 0);
    petal.scale.setScalar(scale * 0.48);
    petal.castShadow = true;
    petal.receiveShadow = true;
    flower.add(petal);
  }
  const centre = new THREE.Mesh(new THREE.SphereGeometry(0.024 * scale, 14, 12), material(centreTint, { roughness: 0.42, clearcoat: 0.18 }));
  centre.position.y = 0.043 * scale;
  centre.castShadow = true;
  flower.add(centre);
  flower.position.set(x, y, z);
  parent.add(flower);
}

let realisticButtercreamHydrangeaTexture = null;

function makePipedRosePetalGeometry(length, width, cup, edgeCurl) {
  const across = 20;
  const along = 26;
  const positions = [];
  const indices = [];

  for (let row = 0; row <= along; row++) {
    const v = row / along;
    for (let col = 0; col <= across; col++) {
      const u = (col / across) * 2 - 1;
      const taper = Math.pow(Math.max(0.001, Math.sin(Math.PI * (0.06 + v * 0.88))), 0.58);
      const halfWidth = width * 0.5 * taper;
      const x = length * v;
      const z = u * halfWidth;
      const cupLift = cup * (1 - u * u) * Math.sin(v * Math.PI * 0.92);
      const curledLip = edgeCurl * Math.pow(Math.abs(u), 2.6) * Math.pow(v, 1.65);
      const softRuffle = 0.0035 * Math.sin(v * Math.PI * 9 + u * 2.8) * Math.pow(v, 1.45);
      const rise = 0.014 + 0.018 * Math.sin(v * Math.PI) + cupLift + curledLip + softRuffle;
      positions.push(x, rise, z);
    }
  }
  for (let row = 0; row < along; row++) {
    for (let col = 0; col < across; col++) {
      const a = row * (across + 1) + col;
      const b = a + across + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function addPipedButtercreamRose(parent, x, z, y, scale, tint) {
  const rose = new THREE.Group();
  const baseColour = new THREE.Color(tint);
  const highlight = new THREE.Color("#fff0eb");

  // The overlapping rows open outward; each petal is a separate cupped mesh
  // with a turned edge, like petals piped one at a time with a petal nozzle.
  const layers = [
    { count: 5, ring: 0.006, length: 0.112, width: 0.082, lift: 0.074, cup: 0.036, curl: 0.020, shade: 0.01, offset: 0.10 },
    { count: 7, ring: 0.030, length: 0.142, width: 0.104, lift: 0.043, cup: 0.031, curl: 0.027, shade: 0.10, offset: 0.48 },
    { count: 9, ring: 0.057, length: 0.158, width: 0.112, lift: 0.016, cup: 0.026, curl: 0.032, shade: 0.16, offset: 0.18 }
  ];

  layers.forEach((layer, layerIndex) => {
    const geometry = makePipedRosePetalGeometry(layer.length, layer.width, layer.cup, layer.curl);
    for (let i = 0; i < layer.count; i++) {
      const angle = (i / layer.count) * Math.PI * 2 + layer.offset;
      const variation = ((i * 7 + layerIndex * 3) % 5) * 0.018;
      const petalColour = baseColour.clone().lerp(highlight, Math.min(0.27, layer.shade + variation));
      const petalMaterial = material(petalColour, {
        roughness: 0.53,
        clearcoat: 0.12,
        texture: "piping",
        bumpScale: 0.0025
      });
      petalMaterial.side = THREE.DoubleSide;

      const petal = new THREE.Mesh(geometry, petalMaterial);
      petal.position.set(
        Math.cos(angle) * layer.ring * scale,
        layer.lift * scale,
        Math.sin(angle) * layer.ring * scale
      );
      petal.rotation.y = -angle;
      petal.rotation.z = layerIndex === 2 ? 0.12 : layerIndex === 1 ? 0.04 : -0.08;
      petal.scale.setScalar(scale);
      petal.castShadow = true;
      petal.receiveShadow = true;
      rose.add(petal);
    }
  });

  // A tight, rising spiral forms the rolled centre instead of a flat pink disk.
  const centrePath = [];
  for (let i = 0; i <= 76; i++) {
    const t = i / 76;
    const angle = t * Math.PI * 5.1;
    const r = scale * (0.040 * (1 - t) + 0.0035);
    centrePath.push(new THREE.Vector3(
      Math.cos(angle) * r,
      scale * (0.070 + 0.064 * t),
      Math.sin(angle) * r
    ));
  }
  const centreCurve = new THREE.CatmullRomCurve3(centrePath);
  const centre = new THREE.Mesh(
    makeFlutedPipingGeometry(centreCurve, 144, 14, 0.010 * scale, 10, 0.18, true),
    material(baseColour.clone().lerp(highlight, 0.06), {
      roughness: 0.49, clearcoat: 0.13, texture: "piping", bumpScale: 0.002
    })
  );
  centre.castShadow = true;
  rose.add(centre);

  rose.position.set(x, y, z);
  parent.add(rose);
  return rose;
}

function addRoseArrangement(parent, radius, topY, shape = "Round") {
  const flowers = [
    { x: -0.28, z: -0.20, size: 0.82, colour: "#c9748d" },
    { x:  0.00, z: -0.37, size: 0.88, colour: "#dfa0af" },
    { x:  0.28, z: -0.20, size: 0.80, colour: "#edb3bd" }
  ];
  flowers.forEach((flower) => {
    addPipedButtercreamRose(
      parent,
      flower.x * radius,
      flower.z * radius,
      topY + 0.075,
      flower.size,
      flower.colour
    );
  });

  addButtercreamLeaf(parent, -radius * 0.36, -radius * 0.12, topY + 0.070, -0.78, 0.54);
  addButtercreamLeaf(parent,  radius * 0.36, -radius * 0.12, topY + 0.070,  2.32, 0.54);
  addButtercreamLeaf(parent,  0, -radius * 0.57, topY + 0.070,  0.22, 0.48);
}

function addPhotoHydrangeaCluster(parent, texture, radius, topY) {
  if (!texture) return false;
  const width = radius * 0.92;
  const height = width * (210 / 184);
  const geometry = new THREE.PlaneGeometry(width, height, 22, 22);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const px = positions.getX(i) / (width * 0.5);
    const py = positions.getY(i) / (height * 0.5);
    const distance = Math.min(1, Math.sqrt(px * px + py * py));
    positions.setZ(i, 0.012 + 0.038 * Math.pow(distance, 2.5));
  }
  geometry.computeVertexNormals();
  const flowerMap = texture.clone();
  flowerMap.userData.sharedDecoration = false;
  flowerMap.wrapS = THREE.ClampToEdgeWrapping;
  flowerMap.wrapT = THREE.ClampToEdgeWrapping;
  flowerMap.needsUpdate = true;
  const flowerMaterial = new THREE.MeshStandardMaterial({
    map: flowerMap,
    color: "#fff8f4",
    roughness: 0.64,
    metalness: 0,
    transparent: true,
    alphaTest: 0.055,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const bloom = new THREE.Mesh(geometry, flowerMaterial);
  bloom.rotation.x = -Math.PI / 2;
  bloom.rotateZ(-0.12);
  bloom.position.set(-radius * 0.035, topY + 0.052, radius * 0.03);
  bloom.castShadow = true;
  bloom.receiveShadow = true;
  bloom.renderOrder = 5;
  parent.add(bloom);
  addButtercreamLeaf(parent, -radius * 0.37, radius * 0.20, topY + 0.065, -0.9, 0.72);
  addButtercreamLeaf(parent, radius * 0.36, radius * 0.20, topY + 0.065, 2.1, 0.68);
  return true;
}

function addHydrangeaCluster(parent, radius, topY) {
  if (addPhotoHydrangeaCluster(parent, realisticButtercreamHydrangeaTexture, radius, topY)) return;
  const colours = ["#e7a6b6", "#f3ccd0", "#bda6d6", "#fff0e6", "#e8a8b7"];
  const centres = [[-0.22, 0.04], [0.00, 0.08], [0.22, 0.02], [-0.12, 0.24], [0.14, 0.26], [-0.29, 0.27], [0.29, 0.24], [-0.02, 0.42], [0.18, 0.46]];
  centres.forEach(([x, z], i) => {
    addFivePetalButtercreamFlower(parent, x * radius * 1.36, z * radius * 1.36, topY + 0.075 + (i % 2) * 0.012, 0.56 + (i % 3) * 0.035, colours[i % colours.length], "#d9ad5f");
  });
  addButtercreamLeaf(parent, -radius * 0.38, radius * 0.18, topY + 0.06, -0.9, 0.72);
  addButtercreamLeaf(parent, radius * 0.34, radius * 0.24, topY + 0.06, 2.1, 0.68);
  addButtercreamLeaf(parent, -radius * 0.32, -radius * 0.16, topY + 0.06, 0.4, 0.62);
}



function addPearl(parent, x, y, z, size = 0.045, tint = "#fff2df") {
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(size, 14, 12), material(tint, { roughness: 0.22, metalness: 0.08, clearcoat: 0.7 }));
  pearl.position.set(x, y, z);
  pearl.castShadow = true;
  parent.add(pearl);
}

function addChocolateDrips(parent, radius, topY, height, colour, shape = "Round") {
  const chocolate = material(colour, { roughness: 0.30, clearcoat: 0.42 });
  const perimeter = cakePerimeter(shape, radius * 0.988, shape === "Round" ? 120 : 144);
  const winding = getPerimeterWinding(perimeter);
  const topPath = perimeter.map((point) => new THREE.Vector3(point.x, topY + 0.004, point.z));

  // A slim ganache lip traces the selected cake outline exactly.
  const lip = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(topPath, true), 420, 0.032, 12, true),
    chocolate
  );
  lip.castShadow = true;
  lip.receiveShadow = true;
  parent.add(lip);

  // Individual short drips cling to the vertical cake wall; spacing and
  // lengths vary gently, rather than forming a large round ring around the cake.
  const dripCount = shape === "Heart" ? 16 : 18;
  const maxLength = Math.min(0.25, Math.max(0.16, height * 0.40));
  for (let i = 0; i < dripCount; i++) {
    const index = Math.floor((i / dripCount) * perimeter.length);
    const point = perimeter[index];
    const previous = perimeter[(index - 1 + perimeter.length) % perimeter.length];
    const next = perimeter[(index + 1) % perimeter.length];
    const tangent = next.clone().sub(previous).normalize();
    const outward = getPerimeterOutward(point, tangent, winding);
    const variation = ((i * 7) % 6) / 5;
    const length = 0.09 + variation * (maxLength - 0.09);
    const drip = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.026, Math.max(0.018, length - 0.052), 6, 12),
      chocolate
    );
    drip.position.set(
      point.x + outward.x * 0.012,
      topY - length * 0.5 + 0.006,
      point.z + outward.z * 0.012
    );
    drip.castShadow = true;
    drip.receiveShadow = true;
    parent.add(drip);
  }
}

function addToppings(parent, design, radius, topY, shape = "Round") {
  const topping = design.topping || "None";
  if (topping === "None" || topping === "No extra topping") return;

  if (topping === "Piped rosettes") {
    const positions=[[-.30,.12],[.02,.17],[.31,.10],[-.15,.42],[.17,.43]];
    positions.forEach(([x,z],i)=>addPipedDollop(parent,x*radius,topY+.012,z*radius,i===1?1.16:.92,i%2?"#fff1e9":"#f1c1c7"));
    addButtercreamLeaf(parent,-radius*.38,radius*.20,topY+.012,-.8,.75);
    addButtercreamLeaf(parent,radius*.26,radius*.30,topY+.012,2.2,.72);
    return;
  }
  if (topping === "Hydrangea cluster") { addHydrangeaCluster(parent,radius,topY); return; }

  if (topping === "Chocolate drip") {
    addChocolateDrips(parent, radius, topY, 0.6, "#4c241c", shape);
    const truffleMat = material("#503027", { roughness: 0.46, clearcoat: 0.16 });
    cakeTopPoints(shape, radius, 4, 0.46).forEach((point) => {
      const truffle = new THREE.Mesh(new THREE.SphereGeometry(0.086, 26, 22), truffleMat);
      truffle.position.set(point.x, topY + 0.072, point.z);
      truffle.castShadow = true;
      truffle.receiveShadow = true;
      parent.add(truffle);
    });
    return;
  }

  if (topping === "Cherry cluster") { addCherryTopping(parent, radius, topY, 7, shape); return; }
  if (topping === "Macarons") { addMacaronTopping(parent, radius, topY, shape); return; }
  if (topping === "Fresh fruits") {
    const fruitMat = material("#c9313d", { roughness: 0.42, clearcoat: 0.22 });
    const berryMat = material("#59304c", { roughness: 0.43, clearcoat: 0.20 });
    const leafMat = material("#63804c", { roughness: 0.68, clearcoat: 0.02 });
    cakeTopPoints(shape, radius, 6, 0.60).forEach((point, index) => {
      const fruit = new THREE.Group();
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.078, 26, 20), index % 2 ? berryMat : fruitMat);
      berry.scale.set(0.86, 1.08, 0.86);
      berry.position.y = 0.004;
      berry.castShadow = true;
      berry.receiveShadow = true;
      fruit.add(berry);
      if (index % 2 === 0) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.040, 14, 10), leafMat);
        leaf.scale.set(1.38, 0.18, 0.62);
        leaf.position.set(0.025, 0.082, 0.01);
        leaf.rotation.z = -0.12;
        leaf.castShadow = true;
        fruit.add(leaf);
      }
      fruit.position.set(point.x, topY + 0.078, point.z);
      fruit.rotation.y = index * 1.47;
      parent.add(fruit);
    });
    return;
  }

  if (topping === "Sprinkles") { addSprinkleTopping(parent, radius, topY, shape); return; }

  const pearlPoints = cakeTopPoints(shape, radius, 14, 0.68);
  pearlPoints.forEach((point, i) => {
    addPearl(parent, point.x, topY + 0.036, point.z, 0.044, i % 4 === 0 ? "#d8b06d" : "#fff4e7");
  });
}


function cakePerimeter(shape, radius, segments = 72) {
  if (shape === "Round") {
    return Array.from({ length: segments }, (_, i) => {
      const angle = (i / segments) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    });
  }
  if (shape === "Heart") {
    const outline = makeHeartShape().getSpacedPoints(segments);
    if (outline.length > 1 && outline[0].distanceTo(outline[outline.length - 1]) < 1e-6) {
      outline.pop();
    }
    return outline.map((point) => new THREE.Vector3(
      (point.x / 1.28) * radius,
      0,
      (-point.y / 1.28) * radius
    ));
  }
  const points = [];
  const perSide = Math.max(4, Math.floor(segments / 4));
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < perSide; i++) {
      const t = i / perSide;
      if (side === 0) points.push(new THREE.Vector3(-radius + 2 * radius * t, 0, -radius));
      if (side === 1) points.push(new THREE.Vector3(radius, 0, -radius + 2 * radius * t));
      if (side === 2) points.push(new THREE.Vector3(radius - 2 * radius * t, 0, radius));
      if (side === 3) points.push(new THREE.Vector3(-radius, 0, radius - 2 * radius * t));
    }
  }
  return points;
}

function isPointInsideCakeOutline(x, z, outline) {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i], b = outline[j];
    const crosses = (a.z > z) !== (b.z > z);
    if (crosses && x < ((b.x - a.x) * (z - a.z)) / ((b.z - a.z) || 1e-9) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

// Deterministic spiral samples constrained to the actual cake outline.
// This keeps cherries, shavings and pearls on heart/square cakes instead of outside their footprint.
function cakeTopPoints(shape, radius, count, spread = 0.70) {
  const outline = cakePerimeter(shape, radius * spread, 180);
  const xs = outline.map(point => point.x);
  const zs = outline.map(point => point.z);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minZ = Math.min(...zs), maxZ = Math.max(...zs);
  const grid = [];
  const columns = 38, rows = 38;

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = minX + (column + 0.5) / columns * (maxX - minX);
      const z = minZ + (row + 0.5) / rows * (maxZ - minZ);
      if (isPointInsideCakeOutline(x, z, outline)) grid.push(new THREE.Vector3(x, 0, z));
    }
  }
  if (!grid.length) return [];

  // Greedy farthest-point sampling creates an even pattern on round, square and heart cakes.
  const selected = [];
  let first = 0, nearestToCentre = Infinity;
  grid.forEach((point, index) => {
    const distance = point.x * point.x + point.z * point.z;
    if (distance < nearestToCentre) { nearestToCentre = distance; first = index; }
  });
  selected.push(grid[first]);
  const used = new Set([first]);

  while (selected.length < Math.min(count, grid.length)) {
    let bestIndex = -1, bestDistance = -1;
    for (let index = 0; index < grid.length; index++) {
      if (used.has(index)) continue;
      const candidate = grid[index];
      let minimum = Infinity;
      for (const chosen of selected) {
        const dx = candidate.x - chosen.x;
        const dz = candidate.z - chosen.z;
        minimum = Math.min(minimum, dx * dx + dz * dz);
      }
      if (minimum > bestDistance) { bestDistance = minimum; bestIndex = index; }
    }
    if (bestIndex < 0) break;
    used.add(bestIndex);
    selected.push(grid[bestIndex]);
  }
  return selected;
}
function addPipingTube(parent,shape,radius,y,tubeSize,tint){const mat=material(tint,{roughness:.44,clearcoat:.34});let geo;if(shape==="Round")geo=new THREE.TorusGeometry(radius,tubeSize,10,120);else{const pts=cakePerimeter(shape,radius,96).map(p=>new THREE.Vector3(p.x,y,p.z));geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),180,tubeSize,8,true);}const mesh=new THREE.Mesh(geo,mat);if(shape==="Round"){mesh.rotation.x=Math.PI/2;mesh.position.y=y;}mesh.castShadow=true;parent.add(mesh);}

function addPipedDollop(parent, x, y, z, scale = 1, tint = "#fff4e8") {
  const cream = material(tint, { roughness: 0.43, clearcoat: 0.24 });
  const points = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48, angle = t * Math.PI * 2 * 2.45;
    const radius = scale * 0.092 * (1 - 0.78 * t);
    points.push(new THREE.Vector3(Math.cos(angle) * radius, scale * (0.025 + 0.145 * t), Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const swirl = new THREE.Mesh(makeFlutedPipingGeometry(curve, 96, 12, 0.025 * scale, 8, 0.16, true), cream);
  swirl.castShadow = true;
  swirl.receiveShadow = true;
  swirl.position.set(x, y, z);
  parent.add(swirl);
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.068 * scale, 20, 16), cream);
  base.scale.set(1.12, 0.44, 1.12);
  base.position.set(x, y + 0.018 * scale, z);
  base.castShadow = true;
  parent.add(base);
}

function getPerimeterWinding(points) {
  let signedArea = 0;
  for (let i = 0; i < points.length; i++) {
    const current = points[i];
    const next = points[(i + 1) % points.length];
    signedArea += current.x * next.z - next.x * current.z;
  }
  return signedArea >= 0 ? 1 : -1;
}

function getPerimeterOutward(point, tangent, winding = 1) {
  const outward = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
  if (winding < 0) outward.negate();
  return outward;
}

function addShellPipingBorder(parent, shape, radius, y, tint) {
  const count = shape === "Round" ? 52 : shape === "Heart" ? 52 : 56;
  const points = cakePerimeter(shape, radius, count);
  const winding = getPerimeterWinding(points);
  const cream = material(tint, {
    roughness: 0.47,
    clearcoat: 0.12,
    texture: "piping",
    bumpScale: 0.003
  });

  // A restrained continuous base bead, almost hidden under each shell,
  // mirrors the thin icing line used by a real piping bag.
  addPipingTube(parent, shape, radius * 0.998, y + 0.006, 0.010, tint);

  for (let i = 0; i < points.length; i++) {
    const point = points[i];
    const previous = points[(i - 1 + points.length) % points.length];
    const next = points[(i + 1) % points.length];
    const tangent = next.clone().sub(previous).normalize();
    const outward = getPerimeterOutward(point, tangent, winding);
    const spacing = point.distanceTo(next);
    const half = spacing * 0.57;

    const left = point.clone().addScaledVector(tangent, -half).addScaledVector(outward, -0.004);
    const right = point.clone().addScaledVector(tangent, half).addScaledVector(outward, -0.004);
    const crown = point.clone().addScaledVector(outward, 0.018);
    left.y = y + 0.008;
    right.y = y + 0.008;
    crown.y = y + 0.050;

    const curve = new THREE.CatmullRomCurve3([
      left,
      left.clone().lerp(crown, 0.38).addScaledVector(outward, 0.004),
      crown,
      right.clone().lerp(crown, 0.38).addScaledVector(outward, 0.004),
      right
    ]);
    const shell = new THREE.Mesh(
      makeFlutedPipingGeometry(curve, 36, 18, 0.027, 12, 0.19, true),
      cream
    );
    shell.castShadow = true;
    shell.receiveShadow = true;
    parent.add(shell);
  }
}

function addTwistedRopeBorder(parent, shape, radius, y, tint) {
  const points = cakePerimeter(shape, radius, 240);
  const winding = getPerimeterWinding(points);
  const basePath = points.map((point) => new THREE.Vector3(point.x, y, point.z));
  const cream = material(tint, { roughness: 0.46, clearcoat: 0.12, texture: "piping", bumpScale: 0.003 });
  const base = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(basePath, true), 360, 0.014, 10, true),
    cream
  );
  parent.add(base);

  // Two fine fluted strands twist around the perimeter like a 2D nozzle rope.
  const turns = 22;
  [0, Math.PI].forEach((phase) => {
    const strand = points.map((point, i) => {
      const t = i / points.length;
      const angle = t * Math.PI * 2 * turns + phase;
      const previous = points[(i - 1 + points.length) % points.length];
      const next = points[(i + 1) % points.length];
      const tangent = next.clone().sub(previous).normalize();
      const outward = getPerimeterOutward(point, tangent, winding);
      return new THREE.Vector3(
        point.x + outward.x * (0.012 + 0.010 * Math.cos(angle)),
        y + 0.010 * Math.sin(angle),
        point.z + outward.z * (0.012 + 0.010 * Math.cos(angle))
      );
    });
    const curve = new THREE.CatmullRomCurve3(strand, true, "centripetal", 0.35);
    const mesh = new THREE.Mesh(
      makeFlutedPipingGeometry(curve, 960, 10, 0.012, 8, 0.16, false),
      cream
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
  });
}

function addDropFlowerBorder(parent, shape, radius, y, tint) {
  const points = cakePerimeter(shape, radius, shape === "Round" ? 30 : 28);
  points.forEach((p, i) => addFivePetalButtercreamFlower(parent, p.x, p.z, y + 0.012 + (i % 2) * 0.004, 0.42, tint, "#f0d47c"));
}

function getPipedStarGeometry() {
  if (pipedStarGeometryCache) return pipedStarGeometryCache;
  const shape = new THREE.Shape();
  const spikes = 10;
  for (let i = 0; i < spikes * 2; i++) {
    const angle = i / (spikes * 2) * Math.PI * 2;
    const radius = i % 2 === 0 ? 0.073 : 0.045;
    const x = Math.cos(angle) * radius, y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.075, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.008, bevelThickness: 0.012, curveSegments: 4 });
  geometry.translate(0, 0, -0.0375);
  geometry.rotateX(-Math.PI / 2);
  geometry.computeVertexNormals();
  pipedStarGeometryCache = geometry;
  return geometry;
}

function makeStarTipDomeGeometry() {
  const profile = [
    { y: 0.000, r: 0.046 },
    { y: 0.010, r: 0.066 },
    { y: 0.026, r: 0.060 },
    { y: 0.046, r: 0.043 },
    { y: 0.064, r: 0.022 },
    { y: 0.075, r: 0.002 }
  ];
  const radialSegments = 48;
  const positions = [];
  const indices = [];
  profile.forEach((ring) => {
    for (let j = 0; j <= radialSegments; j++) {
      const angle = (j / radialSegments) * Math.PI * 2;
      const flutedRadius = ring.r * (1 + 0.16 * Math.cos(8 * angle));
      positions.push(Math.cos(angle) * flutedRadius, ring.y, Math.sin(angle) * flutedRadius);
    }
  });
  for (let i = 0; i < profile.length - 1; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = a + radialSegments + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addStarBorder(parent, shape, radius, y, tint) {
  const points = cakePerimeter(shape, radius, shape === "Round" ? 42 : 40);
  const geometry = makeStarTipDomeGeometry();
  const cream = material(tint, { roughness: 0.44, clearcoat: 0.16, texture: "piping", bumpScale: 0.003 });
  const stars = new THREE.InstancedMesh(geometry, cream, points.length);
  const dummy = new THREE.Object3D();
  points.forEach((point, i) => {
    dummy.position.set(point.x, y + 0.012, point.z);
    dummy.rotation.y = Math.atan2(point.x, point.z) + (i % 2) * 0.12;
    dummy.scale.setScalar(0.88 + (i % 3) * 0.05);
    dummy.updateMatrix();
    stars.setMatrixAt(i, dummy.matrix);
  });
  stars.instanceMatrix.needsUpdate = true;
  stars.castShadow = true;
  stars.receiveShadow = true;
  parent.add(stars);
}

function addLeafBorder(parent, shape, radius, y) {
  const points = cakePerimeter(shape, radius, 30);
  for (let i = 0; i < points.length; i++) {
    const p = points[i], previous = points[(i - 1 + points.length) % points.length], next = points[(i + 1) % points.length];
    const tangent = next.clone().sub(previous).normalize();
    const angle = Math.atan2(tangent.z, tangent.x) - Math.PI / 4;
    addButtercreamLeaf(parent, p.x - tangent.x * 0.06, p.z - tangent.z * 0.06, y - 0.014, angle + (i % 2 ? Math.PI : 0), 0.72);
  }
}

function addWavePipe(parent, shape, radius, y, tint, amplitude, phase, radialOffset, tubeSize, cycles) {
  const points = cakePerimeter(shape, radius, 240);
  const winding = getPerimeterWinding(points);
  const wave = points.map((point, i) => {
    const t = i / points.length;
    const tangent = points[(i + 1) % points.length].clone()
      .sub(points[(i - 1 + points.length) % points.length]).normalize();
    const outward = getPerimeterOutward(point, tangent, winding);
    return new THREE.Vector3(
      point.x + outward.x * radialOffset,
      y + amplitude * Math.sin(t * cycles * Math.PI * 2 + phase),
      point.z + outward.z * radialOffset
    );
  });
  const curve = new THREE.CatmullRomCurve3(wave, true, "centripetal", 0.35);
  const mesh = new THREE.Mesh(
    makeFlutedPipingGeometry(curve, 960, 10, tubeSize, 8, 0.15, false),
    material(tint, { roughness: 0.44, clearcoat: 0.14, texture: "piping", bumpScale: 0.003 })
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

function addBasketWeaveBorder(parent, shape, radius, y, tint) {
  const points = cakePerimeter(shape, radius, 34);
  const winding = getPerimeterWinding(points);
  const tileGeometry = new RoundedBoxGeometry(0.15, 0.065, 0.045, 4, 0.012);
  const tileMaterial = material(tint, { roughness: 0.5, clearcoat: 0.12 });
  const tiles = new THREE.InstancedMesh(tileGeometry, tileMaterial, points.length * 2);
  const dummy = new THREE.Object3D();
  points.forEach((p, i) => {
    const previous = points[(i - 1 + points.length) % points.length], next = points[(i + 1) % points.length];
    const tangent = next.clone().sub(previous).normalize();
    const outward = getPerimeterOutward(p, tangent, winding);
    const yaw = Math.atan2(-tangent.z, tangent.x);
    for (let row = 0; row < 2; row++) {
      const index = i * 2 + row;
      const offset = (row ? -0.014 : 0.014) * (i % 2 ? -1 : 1);
      dummy.position.set(p.x + outward.x * offset, y + (row ? 0.036 : -0.036), p.z + outward.z * offset);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      tiles.setMatrixAt(index, dummy.matrix);
    }
  });
  tiles.instanceMatrix.needsUpdate = true;
  parent.add(tiles);
}

function addGrassBorder(parent, shape, radius, y, tint) {
  const points = cakePerimeter(shape, radius, 42);
  const winding = getPerimeterWinding(points);
  const geometry = new THREE.ConeGeometry(0.023, 0.16, 6, 1);
  const grass = new THREE.InstancedMesh(geometry, material(tint, { roughness: 0.58 }), points.length * 3);
  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  points.forEach((p, i) => {
    const tangent = points[(i + 1) % points.length].clone().sub(points[(i - 1 + points.length) % points.length]).normalize();
    const outward = getPerimeterOutward(p, tangent, winding);
    for (let j = 0; j < 3; j++) {
      const index = i * 3 + j;
      const direction = new THREE.Vector3(outward.x * (0.16 + j * 0.11), 0.94, outward.z * (0.16 + j * 0.11)).normalize();
      dummy.position.set(
        p.x + tangent.x * (j - 1) * 0.025,
        y + 0.075 + (j % 2) * 0.012,
        p.z + tangent.z * (j - 1) * 0.025
      );
      dummy.quaternion.setFromUnitVectors(up, direction);
      dummy.rotateY(j * 1.7 + i * 0.23);
      dummy.scale.set(0.82 + (j % 2) * 0.25, 0.82 + (j % 3) * 0.12, 0.82 + (j % 2) * 0.25);
      dummy.updateMatrix();
      grass.setMatrixAt(index, dummy.matrix);
    }
  });
  grass.instanceMatrix.needsUpdate = true;
  parent.add(grass);
}

function addRosetteBorder(parent, shape, radius, y, tint) {
  const points = cakePerimeter(shape, radius, shape === "Round" ? 34 : 32);
  const winding = getPerimeterWinding(points);
  const cream = material(tint, { roughness: 0.46, clearcoat: 0.16, texture: "piping", bumpScale: 0.003 });
  points.forEach((point, i) => {
    const previous = points[(i - 1 + points.length) % points.length];
    const next = points[(i + 1) % points.length];
    const tangent = next.clone().sub(previous).normalize();
    const outward = getPerimeterOutward(point, tangent, winding);
    const centre = point.clone().addScaledVector(outward, 0.012);
    const spiral = [];
    for (let step = 0; step <= 64; step++) {
      const t = step / 64;
      const angle = t * Math.PI * 4.3 + (i % 2) * 0.18;
      const r = 0.066 * (1 - t) + 0.006;
      spiral.push(new THREE.Vector3(
        centre.x + Math.cos(angle) * r * tangent.x + Math.sin(angle) * r * outward.x,
        y + 0.010 + 0.005 * Math.sin(t * Math.PI * 2),
        centre.z + Math.cos(angle) * r * tangent.z + Math.sin(angle) * r * outward.z
      ));
    }
    const curve = new THREE.CatmullRomCurve3(spiral);
    const swirl = new THREE.Mesh(
      makeFlutedPipingGeometry(curve, 128, 12, 0.019, 10, 0.18, true),
      cream
    );
    swirl.castShadow = true;
    swirl.receiveShadow = true;
    parent.add(swirl);

    const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.052, 18, 14), cream);
    cushion.scale.set(1, 0.28, 1);
    cushion.position.set(centre.x, y + 0.003, centre.z);
    parent.add(cushion);
  });
}

function addPipingBorder(parent, shape, radius, y, style, tint) {
  if (!style || style === "No border") return;
  const label = String(style).toLowerCase();

  // These are modeled as raised buttercream extrusions, not flat photo strips,
  // so the piping keeps its nozzle ridges, volume and natural shadows in 3D.
  if (label.includes("pearl") || label.includes("bead")) {
    cakePerimeter(shape, radius, 88).forEach((point, i) => {
      addPearl(parent, point.x, y + (i % 2) * 0.0015, point.z, 0.031 + (i % 3) * 0.002, tint);
    });
    return;
  }
  if (label.includes("shell") || label.includes("classic")) {
    addShellPipingBorder(parent, shape, radius, y, tint);
    return;
  }
  if (label.includes("rosette") || label.includes("swirl")) {
    addRosetteBorder(parent, shape, radius, y, tint);
    return;
  }
  if (label.includes("rope")) {
    addTwistedRopeBorder(parent, shape, radius, y, tint);
    return;
  }
  if (label.includes("double")) {
    addPipingTube(parent, shape, radius, y - 0.024, 0.015, tint);
    addPipingTube(parent, shape, radius, y + 0.025, 0.015, tint);
    return;
  }
  if (label.includes("drop flower")) {
    addDropFlowerBorder(parent, shape, radius, y, tint);
    return;
  }
  if (label.includes("star")) {
    addStarBorder(parent, shape, radius, y, tint);
    return;
  }
  if (label.includes("leaf")) {
    addLeafBorder(parent, shape, radius, y, tint);
    return;
  }
  if (label.includes("wave")) {
    addWavePipe(parent, shape, radius, y, tint, 0.026, 0, 0.008, 0.020, 18);
    addWavePipe(parent, shape, radius, y - 0.033, tint, 0.014, Math.PI, -0.010, 0.012, 18);
    return;
  }
  if (label.includes("ribbon")) {
    addWavePipe(parent, shape, radius, y, tint, 0.022, 0, 0.010, 0.016, 18);
    addWavePipe(parent, shape, radius, y, tint, 0.022, Math.PI, -0.010, 0.016, 18);
    return;
  }
  if (label.includes("basket")) {
    addBasketWeaveBorder(parent, shape, radius, y, tint);
    return;
  }
  if (label.includes("grass")) {
    addGrassBorder(parent, shape, radius, y, tint);
    return;
  }
  addShellPipingBorder(parent, shape, radius, y, tint);
}

function addCakeSideFinish(parent,shape,radius,baseY,height,finish,tint){if(!finish||finish==="Smooth buttercream")return;if(finish==="Vertical comb lines"){const geo=new THREE.CylinderGeometry(.012,.012,height*.88,7);cakePerimeter(shape,radius*1.004,42).forEach(p=>{const line=new THREE.Mesh(geo,material(tint,{roughness:.56}));line.position.set(p.x,baseY+height*.5,p.z);line.castShadow=true;parent.add(line);});}else if(finish==="Horizontal ridges"){[.28,.5,.72].forEach(r=>addPipingTube(parent,shape,radius*1.004,baseY+height*r,.018,tint));}}
function addBow(parent, point, outward, y, tint, scale = 1) {
  const bow = new THREE.Group();
  const satin = material(tint, { roughness: 0.38, clearcoat: 0.48 });
  const loopGeometry = new THREE.TorusGeometry(0.078 * scale, 0.021 * scale, 14, 36);
  const leftLoop = new THREE.Mesh(loopGeometry, satin);
  const rightLoop = new THREE.Mesh(loopGeometry, satin);
  leftLoop.scale.set(1.24, 0.78, 0.58);
  leftLoop.position.set(-0.082 * scale, 0.008 * scale, 0.018 * scale);
  leftLoop.rotation.z = -0.28;
  rightLoop.scale.set(1.24, 0.78, 0.58);
  rightLoop.position.set(0.082 * scale, 0.008 * scale, 0.018 * scale);
  rightLoop.rotation.z = 0.28;

  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.038 * scale, 22, 18), satin);
  knot.scale.set(1, 0.88, 0.72);
  knot.position.set(0, 0, 0.048 * scale);

  const tailShape = new THREE.Shape();
  tailShape.moveTo(-0.026 * scale, 0.018 * scale);
  tailShape.lineTo(0.026 * scale, 0.018 * scale);
  tailShape.lineTo(0.052 * scale, -0.145 * scale);
  tailShape.lineTo(0.004 * scale, -0.115 * scale);
  tailShape.lineTo(-0.050 * scale, -0.158 * scale);
  tailShape.closePath();
  const tailGeometry = new THREE.ShapeGeometry(tailShape);
  const leftTail = new THREE.Mesh(tailGeometry, satin);
  const rightTail = new THREE.Mesh(tailGeometry, satin);
  leftTail.position.set(-0.060 * scale, -0.035 * scale, 0.025 * scale);
  leftTail.rotation.z = 0.12;
  rightTail.position.set(0.032 * scale, -0.035 * scale, 0.024 * scale);
  rightTail.rotation.z = -0.16;

  bow.add(leftLoop, rightLoop, knot, leftTail, rightTail);
  bow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), outward.clone().normalize());
  // Sink the ribbon backing slightly into the cake wall so it cannot appear detached.
  bow.position.set(
    point.x + outward.x * 0.010,
    y,
    point.z + outward.z * 0.010
  );
  bow.rotateZ((point.x * 0.7 + point.z * 0.4) * 0.18);
  bow.traverse((object) => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
  parent.add(bow);
}

function addBowsToTier(parent, shape, tier, tint, tierIndex, totalTiers, avoidPearlLine = false) {
  const count = totalTiers > 1
    ? Math.max(3, (shape === "Square" ? 4 : 6) - tierIndex * 2)
    : (shape === "Square" ? 4 : 6);
  const perimeter = cakePerimeter(shape, tier.radius * 0.994, 192);
  const winding = getPerimeterWinding(perimeter);
  const yFraction = avoidPearlLine ? 0.34 : 0.56;
  const y = tier.baseY + tier.height * yFraction;

  for (let i = 0; i < count; i++) {
    const index = Math.floor(((i + 0.5) / count) * perimeter.length) % perimeter.length;
    const point = perimeter[index];
    const previous = perimeter[(index - 1 + perimeter.length) % perimeter.length];
    const next = perimeter[(index + 1) % perimeter.length];
    const tangent = next.clone().sub(previous).normalize();
    const outward = getPerimeterOutward(point, tangent, winding);
    const scale = Math.min(1, tier.radius / 1.1) * (1 - tierIndex * 0.08);
    addBow(parent, point, outward, y, tint, scale);
  }
}
function addCherryTopping(parent, radius, topY, count = 6, shape = "Round") {
  const red = material("#a91e35", { roughness: 0.34, clearcoat: 0.32 });
  const stemMat = material("#526d3c", { roughness: 0.72 });
  const leafMat = material("#6b9250", { roughness: 0.62 });
  cakeTopPoints(shape, radius, count, 0.56).forEach((point, index) => {
    const cherry = new THREE.Group();
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.078, 28, 22), red);
    fruit.scale.set(0.92, 1.06, 0.92);
    fruit.position.y = 0.004;
    fruit.castShadow = true;
    fruit.receiveShadow = true;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.060, 0),
      new THREE.Vector3(0.014, 0.104, 0),
      new THREE.Vector3(0.035, 0.132, 0.006)
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.006, 6, false), stemMat);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 10), leafMat);
    leaf.scale.set(1.35, 0.20, 0.62);
    leaf.position.set(0.045, 0.104, 0.01);
    cherry.add(fruit, stem, leaf);
    cherry.position.set(point.x, topY + 0.078, point.z);
    cherry.rotation.y = index * 1.71;
    parent.add(cherry);
  });
}
function addMacaronTopping(parent, radius, topY, shape = "Round") {
  const colours = ["#e9a6b9", "#d8b9e7", "#a6cbdc", "#f1c998"];
  cakeTopPoints(shape, radius, 4, 0.48).forEach((point, index) => {
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.062, 32), material(colours[index], { roughness: 0.62, clearcoat: 0.08 }));
    const filling = new THREE.Mesh(new THREE.TorusGeometry(0.091, 0.012, 7, 28), material("#fff1e8", { roughness: 0.66, clearcoat: 0.05 }));
    filling.rotation.x = Math.PI / 2;
    const macaron = new THREE.Group();
    macaron.add(shell, filling);
    macaron.position.set(point.x, topY + 0.032, point.z);
    macaron.rotation.y = index * 0.8;
    parent.add(macaron);
  });
}
function addSprinkleTopping(parent, radius, topY, shape = "Round") {
  const colours = ["#ec6381", "#e3b44c", "#6fa6b9", "#9b7eb7", "#f2d2a6", "#5f986e"];
  cakeTopPoints(shape, radius, 30, 0.78).forEach((point, index) => {
    const sprinkle = new THREE.Mesh(new THREE.CapsuleGeometry(0.010, 0.038, 3, 7), material(colours[index % colours.length], { roughness: 0.68, clearcoat: 0.02 }));
    sprinkle.position.set(point.x, topY + 0.011, point.z);
    sprinkle.rotation.set(Math.PI / 2, index * 2.399963, 0.03 * ((index % 3) - 1));
    parent.add(sprinkle);
  });
}

function addCakeMessage(parent, message, frontZ, y) {
  if (!message || !String(message).trim()) return;
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 176;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const x = 22, top = 20, width = 724, height = 136, radius = 28;
  ctx.beginPath();
  ctx.moveTo(x + radius, top);
  ctx.arcTo(x + width, top, x + width, top + height, radius);
  ctx.arcTo(x + width, top + height, x, top + height, radius);
  ctx.arcTo(x, top + height, x, top, radius);
  ctx.arcTo(x, top, x + width, top, radius);
  ctx.closePath();
  ctx.fillStyle = "rgba(255,248,238,.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(159,112,89,.55)";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#743e43";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let text = String(message).slice(0, 28);
  let size = 58;
  ctx.font = `italic 600 ${size}px Georgia, serif`;
  while (ctx.measureText(text).width > 660 && size > 28) {
    size -= 3;
    ctx.font = `italic 600 ${size}px Georgia, serif`;
  }
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 4);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 0.36),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide, depthWrite: false })
  );
  plaque.position.set(0, y, frontZ);
  parent.add(plaque);
}

function addRedVelvetSpongeBands(parent, shape, radius, baseY, height) {
  const perimeter = cakePerimeter(shape, radius * 1.018, 180);
  const winding = getPerimeterWinding(perimeter);
  const crumb = material("#a72e40", { roughness: 0.88, clearcoat: 0.02, texture: "sponge", bumpScale: 0.012 });
  crumb.side = THREE.DoubleSide;
  const bandHeight = Math.min(0.056, height * 0.072);
  [0.32, 0.66].forEach((fraction, bandIndex) => {
    const positions = [], uvs = [], indices = [];
    for (let i = 0; i <= perimeter.length; i++) {
      const point = perimeter[i % perimeter.length];
      const previous = perimeter[(i - 1 + perimeter.length) % perimeter.length];
      const next = perimeter[(i + 1) % perimeter.length];
      const tangent = next.clone().sub(previous).normalize();
      const outward = getPerimeterOutward(point, tangent, winding);
      const phase = (i / perimeter.length) * Math.PI * 2 * 7 + bandIndex * 0.8;
      const edgeWave = Math.sin(phase) * 0.0025 + Math.sin(phase * 1.9) * 0.001;
      const centreY = baseY + height * fraction;
      const centre = point.clone().addScaledVector(outward, 0.003);
      positions.push(centre.x, centreY + edgeWave, centre.z);
      positions.push(centre.x, centreY + bandHeight + edgeWave, centre.z);
      uvs.push(i / perimeter.length * 5, 0, i / perimeter.length * 5, 1);
    }
    for (let i = 0; i < perimeter.length; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const band = new THREE.Mesh(geometry, crumb);
    band.castShadow = true;
    band.receiveShadow = true;
    parent.add(band);
  });
}


function addFruitSideBand(parent, shape, radius, baseY, height) {
  const count = shape === "Round" ? 18 : 20;
  const perimeter = cakePerimeter(shape, radius * 1.018, count);
  const winding = getPerimeterWinding(perimeter);
  const strawberryMat = material("#c8394e", { roughness: 0.48, clearcoat: 0.14 });
  const kiwiMat = material("#88a94b", { roughness: 0.74, clearcoat: 0.04 });
  const kiwiPith = material("#f0e1b4", { roughness: 0.78 });
  const orangeMat = material("#e99a38", { roughness: 0.58, clearcoat: 0.08 });
  const rindMat = material("#fff0d8", { roughness: 0.74 });
  const seedMat = material("#433529", { roughness: 0.8 });
  const bandY = baseY + height * 0.54;

  perimeter.forEach((point, index) => {
    const previous = perimeter[(index - 1 + perimeter.length) % perimeter.length];
    const next = perimeter[(index + 1) % perimeter.length];
    const tangent = next.clone().sub(previous).normalize();
    const outward = getPerimeterOutward(point, tangent, winding);
    const fruit = new THREE.Group();
    const type = index % 3;

    if (type === 0) {
      const slice = new THREE.Mesh(new THREE.SphereGeometry(0.080, 26, 18), strawberryMat);
      slice.scale.set(1.0, 0.22, 0.76);
      fruit.add(slice);
      for (let seed = 0; seed < 7; seed++) {
        const angle = seed * 2.399963;
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 7, 5), rindMat);
        dot.position.set(Math.cos(angle) * 0.052, 0.017, Math.sin(angle) * 0.040);
        fruit.add(dot);
      }
    } else if (type === 1) {
      fruit.add(new THREE.Mesh(new THREE.CylinderGeometry(0.073, 0.073, 0.018, 36), kiwiMat));
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.020, 20), kiwiPith);
      core.position.y = 0.001;
      fruit.add(core);
      for (let seed = 0; seed < 10; seed++) {
        const angle = seed * Math.PI * 2 / 10;
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 7, 5), seedMat);
        dot.position.set(Math.cos(angle) * 0.044, 0.012, Math.sin(angle) * 0.044);
        fruit.add(dot);
      }
    } else {
      fruit.add(new THREE.Mesh(new THREE.CylinderGeometry(0.071, 0.071, 0.018, 36), orangeMat));
      const rind = new THREE.Mesh(new THREE.TorusGeometry(0.067, 0.004, 6, 36), rindMat);
      rind.rotation.x = Math.PI / 2;
      rind.position.y = 0.010;
      fruit.add(rind);
    }

    fruit.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), outward);
    fruit.position.set(point.x + outward.x * 0.012, bandY, point.z + outward.z * 0.012);
    fruit.rotation.y += index * 0.27;
    fruit.traverse(child => {
      if (child.isMesh) { child.castShadow = true; child.receiveShadow = true; }
    });
    parent.add(fruit);

    if (index % 2 === 1) {
      const cream = new THREE.Group();
      addPipedDollop(cream, 0, 0, 0, 0.34, "#fff8ef");
      cream.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), outward);
      cream.position.set(point.x + outward.x * 0.018, bandY + 0.10, point.z + outward.z * 0.018);
      parent.add(cream);
    }
  });

  addPipingTube(parent, shape, radius * 1.012, baseY + height * 0.43, 0.010, "#fff5e9");
  addPipingTube(parent, shape, radius * 1.012, baseY + height * 0.65, 0.010, "#fff5e9");
}

function addFruitFlavourFinish(parent, shape, radius, surfaceY) {
  const fruitPoints = cakeTopPoints(shape, radius, 15, 0.91);
  const strawberryMat = material("#c82f49", { roughness: 0.42, clearcoat: 0.22 });
  const strawberrySeedMat = material("#f5e2b4", { roughness: 0.7, clearcoat: 0.02 });
  const leafMat = material("#477746", { roughness: 0.72, clearcoat: 0.02 });
  const kiwiMat = material("#88ad43", { roughness: 0.72, clearcoat: 0.05 });
  const kiwiCoreMat = material("#e9dca9", { roughness: 0.78 });
  const seedMat = material("#29271f", { roughness: 0.8 });
  const orangeMat = material("#ed9a35", { roughness: 0.55, clearcoat: 0.12 });
  const orangePithMat = material("#fff0d8", { roughness: 0.72 });
  const blueberryMat = material("#4b365f", { roughness: 0.42, clearcoat: 0.18 });

  fruitPoints.forEach((point, index) => {
    const fruit = new THREE.Group();
    const type = index % 3;

    if (type === 0) {
      const flesh = new THREE.Mesh(new THREE.SphereGeometry(0.105, 30, 22), strawberryMat);
      flesh.scale.set(1.0, 0.23, 0.73);
      flesh.position.y = 0.012;
      flesh.castShadow = true;
      flesh.receiveShadow = true;
      fruit.add(flesh);
      const heart = new THREE.Mesh(new THREE.SphereGeometry(0.033, 18, 12), material("#f7d1c5", { roughness: 0.54 }));
      heart.scale.set(0.78, 0.28, 0.82);
      heart.position.set(-0.006, 0.034, 0.002);
      fruit.add(heart);
      for (let seed = 0; seed < 13; seed++) {
        const angle = seed * 2.399963;
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 6), strawberrySeedMat);
        dot.position.set(Math.cos(angle) * 0.072, 0.034, Math.sin(angle) * 0.048);
        fruit.add(dot);
      }
      for (let leafIndex = 0; leafIndex < 5; leafIndex++) {
        const angle = leafIndex * Math.PI * 2 / 5;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.027, 12, 8), leafMat);
        leaf.scale.set(1.4, 0.15, 0.43);
        leaf.position.set(Math.cos(angle) * 0.018, 0.031, Math.sin(angle) * 0.018);
        leaf.rotation.y = angle;
        fruit.add(leaf);
      }
    } else if (type === 1) {
      const slice = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.024, 48), kiwiMat);
      slice.position.y = 0.012;
      fruit.add(slice);
      const pith = new THREE.Mesh(new THREE.TorusGeometry(0.091, 0.0045, 8, 48), material("#b7c66b", { roughness: 0.76 }));
      pith.rotation.x = Math.PI / 2;
      pith.position.y = 0.026;
      fruit.add(pith);
      const centre = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.026, 28), kiwiCoreMat);
      centre.position.y = 0.025;
      fruit.add(centre);
      for (let seed = 0; seed < 16; seed++) {
        const angle = seed * Math.PI * 2 / 16;
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 6), seedMat);
        dot.position.set(Math.cos(angle) * 0.062, 0.029, Math.sin(angle) * 0.062);
        fruit.add(dot);
      }
    } else {
      const slice = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.094, 0.024, 48), orangeMat);
      slice.position.y = 0.012;
      fruit.add(slice);
      const rind = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.0055, 8, 48), orangePithMat);
      rind.rotation.x = Math.PI / 2;
      rind.position.y = 0.026;
      fruit.add(rind);
      for (let segment = 0; segment < 10; segment++) {
        const angle = segment * Math.PI * 2 / 10;
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.002, 0.070), orangePithMat);
        line.position.set(Math.cos(angle) * 0.036, 0.027, Math.sin(angle) * 0.036);
        line.rotation.y = -angle;
        fruit.add(line);
      }
    }

    fruit.position.set(point.x, surfaceY, point.z);
    fruit.rotation.y = index * 1.13;
    fruit.traverse(child => {
      if (child.isMesh) { child.castShadow = true; child.receiveShadow = true; }
    });
    parent.add(fruit);
  });

  const berryPoints = cakeTopPoints(shape, radius, 5, 0.43);
  berryPoints.forEach((point) => {
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.043, 24, 18), blueberryMat);
    berry.position.set(point.x, surfaceY + 0.041, point.z);
    berry.castShadow = true;
    berry.receiveShadow = true;
    parent.add(berry);
  });

  const rosettePoints = cakePerimeter(shape, radius * 0.86, 12);
  rosettePoints.forEach(point => {
    addPipedDollop(parent, point.x, surfaceY + 0.002, point.z, 0.66, "#fff8ef");
  });
}

function buildCake(design) {
  const group = new THREE.Group();
  const shape = design.shape || "Round";
  const weightScale = {
    "0.5 kg": 0.78,
    "1 kg": 0.92,
    "1.5 kg": 1.02,
    "2 kg": 1.12,
    "3 kg or more": 1.22,
    "Need guidance": 0.92
  }[design.weight] || 0.92;
  const tierCount = design.tiers === "Two tiers" ? 2 : (String(design.tiers || "").startsWith("3+") ? 3 : 1);
  const radius = 1.22 * weightScale;
  const standardBodyHeight = 1.15 * Math.min(1.16, weightScale + 0.12);
  const bodyHeight = standardBodyHeight * (tierCount === 3 ? 0.78 : 1);
  const baseY = 0.10;
  const topY = baseY + bodyHeight;
  const flavourName = String(design.flavour || "").toLowerCase();
  const isBlackForest = flavourName.includes("black forest");
  const flavourPalette = cakeFlavourPalette(design.flavour);
  const colourParts = String(design.colour || "")
    .split(/\s*(?:\+|&|\/|,|\band\b)\s*/i)
    .map((part) => part.trim())
    .filter(Boolean);
  const hasCustomColour = colourParts.length > 0;
  const customIcingColour = hasCustomColour
    ? cakeColourFromDesign({ ...design, colour: colourParts[0] })
    : null;
  const secondaryColour = colourParts[1]
    ? cakeColourFromDesign({ ...design, colour: colourParts[1] })
    : null;

  // The sponge always reflects its selected flavour. The colour palette changes
  // the outer icing independently, so choosing Chocolate then Pink icing shows both.
  const cakeColor = flavourPalette.sponge;
  let icingColour = flavourPalette.icing;
  if (design.finish === "Chocolate ganache") icingColour = "#563024";
  if (customIcingColour) icingColour = customIcingColour;
  if (secondaryColour) icingColour = secondaryColour;
  const bodyColour = cakeColor;
  const showRedVelvetSponge = flavourName.includes("red velvet") && !hasCustomColour && design.finish !== "Chocolate ganache";
  const cakeMat = material(bodyColour, {
    roughness: showRedVelvetSponge ? 0.94 : 0.82,
    clearcoat: showRedVelvetSponge ? 0.01 : 0.04,
    texture: "sponge",
    bumpScale: showRedVelvetSponge ? 0.034 : 0.018
  });
  const icingMat = material(icingColour, {
    roughness: design.finish === "Fondant" ? 0.38 : 0.62,
    clearcoat: design.finish === "Fondant" ? 0.32 : 0.18,
    texture: "frosting", bumpScale: 0.008
  });
  const plateMat = material("#f7eee6", { roughness: 0.48, metalness: 0.015, clearcoat: 0.22 });
  const goldMat = material("#c6a169", { roughness: 0.42, metalness: 0.28 });

  const plate = new THREE.Mesh(makeFootprintGeometry(shape, radius * 1.19, 0.09), plateMat);
  plate.position.y = 0.055;
  plate.receiveShadow = true;
  plate.castShadow = true;
  group.add(plate);

  const bodyGeometry = makeFootprintGeometry(shape, radius, bodyHeight);
  const body = new THREE.Mesh(bodyGeometry, cakeMat);
  body.position.y = baseY + bodyHeight / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // A continuous outside buttercream layer gives the cake a finished bakery coat.
  if (!showRedVelvetSponge) {
    const sideIcingGeometry = makeFootprintGeometry(shape, radius * 1.014, bodyHeight * 0.996);
    const sideIcing = new THREE.Mesh(sideIcingGeometry, icingMat);
    sideIcing.position.copy(body.position);
    sideIcing.castShadow = true;
    sideIcing.receiveShadow = true;
    group.add(sideIcing);
  }

  const top = new THREE.Mesh(makeFootprintGeometry(shape, radius * 1.016, 0.13), icingMat);
  top.position.y = topY + 0.015;
  top.castShadow = true;
  group.add(top);
  const cakeTiers = [{ radius, baseY, height: bodyHeight, topY }];
  let visualRadius = radius, visualTopY = topY;
  if (tierCount > 1) {
    let previousTopY = topY;
    for (let level = 1; level < tierCount; level++) {
      const upperRadius = radius * (tierCount === 3 ? (level === 1 ? 0.68 : 0.44) : 0.63);
      const upperHeight = standardBodyHeight * (tierCount === 3 ? (level === 1 ? 0.47 : 0.40) : 0.68);
      const upperBaseY = previousTopY + 0.055;
      const upperTopY = upperBaseY + upperHeight;
      const upperGeo = shape === "Round"
        ? new THREE.CylinderGeometry(upperRadius, upperRadius * 0.985, upperHeight, 96, 1)
        : makeFootprintGeometry(shape, upperRadius, upperHeight);
      const upperBody = new THREE.Mesh(upperGeo, cakeMat);
      upperBody.position.y = upperBaseY + upperHeight / 2;
      upperBody.castShadow = true;
      upperBody.receiveShadow = true;
      group.add(upperBody);
      if (!showRedVelvetSponge) {
        const upperIcing = new THREE.Mesh(makeFootprintGeometry(shape, upperRadius * 1.014, upperHeight * 0.996), icingMat);
        upperIcing.position.copy(upperBody.position);
        upperIcing.castShadow = true;
        upperIcing.receiveShadow = true;
        group.add(upperIcing);
      }
      const upperCap = new THREE.Mesh(makeFootprintGeometry(shape, upperRadius * 1.016, 0.12), icingMat);
      upperCap.position.y = upperTopY + 0.015;
      upperCap.castShadow = true;
      upperCap.receiveShadow = true;
      group.add(upperCap);
      cakeTiers.push({ radius: upperRadius, baseY: upperBaseY, height: upperHeight, topY: upperTopY });
      previousTopY = upperTopY;
      visualRadius = upperRadius;
      visualTopY = upperTopY;
    }
  }
  const accentColour = design.accentColour || "#fff4e8";
  cakeTiers.forEach((tier, index) => {
    addCakeSideFinish(group, shape, tier.radius, tier.baseY, tier.height, design.sideFinish, accentColour);
    addPipingBorder(group, shape, tier.radius * 1.004, tier.baseY + 0.08, design.sideBorder, accentColour);
    if (index < cakeTiers.length - 1) addPipingBorder(group, shape, tier.radius * 1.004, tier.topY + 0.055, design.topBorder, accentColour);

  });
  addPipingBorder(group, shape, visualRadius * 1.004, visualTopY + 0.09, design.topBorder, accentColour);

  addPipingTube(group, shape, radius * 1.005, baseY + 0.035, 0.032, accentColour);

  const rimColour = design.finish === "Chocolate ganache" ? "#45251e" : "#fff8ee";
  addPipingTube(group, shape, visualRadius * 0.96, visualTopY + 0.095, 0.045, rimColour);

  const topSurfaceY = visualTopY + 0.08;
  addToppings(group, design, visualRadius, topSurfaceY, shape);
  const hasNoExtraTopping = design.topping === "None" || design.topping === "No extra topping" || !design.topping;
  if (flavourName.includes("fruit")) {
    cakeTiers.forEach(tier => addFruitSideBand(group, shape, tier.radius, tier.baseY, tier.height));
    if (hasNoExtraTopping) addFruitFlavourFinish(group, shape, visualRadius, topSurfaceY);
  }
  if(isBlackForest){
    if (design.topping === "None" || design.topping === "No extra topping") addCherryTopping(group, visualRadius, visualTopY + 0.08, 6, shape);
    const flakeMat=material("#3a211d",{roughness:.48,clearcoat:.08});
    const sideFlakeCount=78;
    const sideFlakeGeo=new THREE.BoxGeometry(.030,.052,.004);
    const sideFlakes=new THREE.InstancedMesh(sideFlakeGeo,flakeMat,sideFlakeCount);
    const flakeDummy=new THREE.Object3D();
    const sideOutline=cakePerimeter(shape,radius*1.014,180);
    const sideWinding=getPerimeterWinding(sideOutline);
    for(let i=0;i<sideFlakeCount;i++){
      const index=Math.floor((i/sideFlakeCount)*sideOutline.length);
      const point=sideOutline[index];
      const previous=sideOutline[(index-1+sideOutline.length)%sideOutline.length];
      const next=sideOutline[(index+1)%sideOutline.length];
      const tangent=next.clone().sub(previous).normalize();
      const outward=getPerimeterOutward(point,tangent,sideWinding);
      const normalAngle=Math.atan2(outward.x,outward.z);
      const y=baseY+.15+((i*37)%101)/100*bodyHeight*.68;
      flakeDummy.position.set(point.x+outward.x*.003,y,point.z+outward.z*.003);
      flakeDummy.rotation.set(0,normalAngle+((i%7)-3)*.045,((i%5)-2)*.045);
      flakeDummy.scale.set(.72+(i%4)*.12,.66+(i%5)*.10,1);
      flakeDummy.updateMatrix();
      sideFlakes.setMatrixAt(i,flakeDummy.matrix);
    }
    sideFlakes.instanceMatrix.needsUpdate=true;
    sideFlakes.castShadow=true;
    sideFlakes.receiveShadow=true;
    group.add(sideFlakes);

    // Fine chocolate shavings lie flat against the top cream rather than hovering as spikes.
    const topSurfaceY=visualTopY+.08;
    const topFlakeCount=18;
    const topFlakeGeo=new THREE.BoxGeometry(.052,.004,.015);
    const topFlakes=new THREE.InstancedMesh(topFlakeGeo,flakeMat,topFlakeCount);
    const topDummy=new THREE.Object3D();
    const topPoints=cakeTopPoints(shape,visualRadius,topFlakeCount,.64);
    for(let i=0;i<topFlakeCount;i++){
      const point=topPoints[i]||new THREE.Vector3(0,0,0);
      topDummy.position.set(point.x,topSurfaceY+.003,point.z);
      topDummy.rotation.set(((i%5)-2)*.035,(i*2.399963)% (Math.PI*2),((i%7)-3)*.045);
      topDummy.scale.set(.78+(i%4)*.12,1,.72+(i%3)*.14);
      topDummy.updateMatrix();
      topFlakes.setMatrixAt(i,topDummy.matrix);
    }
    topFlakes.instanceMatrix.needsUpdate=true;
    topFlakes.castShadow=true;
    topFlakes.receiveShadow=true;
    group.add(topFlakes);
  }
  const extras=Array.isArray(design.decorations)?design.decorations:[];
  if (extras.includes("Bows")) {
    const bowColour = accentColour === "#fff4e8" ? "#d9879c" : accentColour;
    const avoidPearlLine = extras.includes("Gold pearls");
    cakeTiers.forEach((tier, tierIndex) => {
      addBowsToTier(group, shape, tier, bowColour, tierIndex, cakeTiers.length, avoidPearlLine);
    });
  }
  if(extras.includes("Cherries") && design.topping !== "Cherry cluster") addCherryTopping(group, visualRadius, visualTopY + 0.08, 7, shape);
  if(extras.includes("Gold pearls")){
    cakePerimeter(shape,visualRadius*.82,36).forEach(p=>addPearl(group,p.x,visualTopY+.125,p.z,.040,"#d1a34f"));
    cakeTiers.forEach(tier=>{
      const sidePoints=cakePerimeter(shape,tier.radius*1.014,36);
      const winding=getPerimeterWinding(sidePoints);
      sidePoints.forEach((point,i)=>{
        const previous=sidePoints[(i-1+sidePoints.length)%sidePoints.length];
        const next=sidePoints[(i+1)%sidePoints.length];
        const outward=getPerimeterOutward(point,next.clone().sub(previous).normalize(),winding);
        addPearl(group,point.x+outward.x*.028,tier.baseY+tier.height*.54,point.z+outward.z*.028,.032,"#d1a34f");
      });
    });
  }
  if(extras.includes("Sprinkles") && design.topping !== "Sprinkles") addSprinkleTopping(group, visualRadius, visualTopY + 0.08, shape);
  if(extras.includes("Buttercream Roses")) addRoseArrangement(group, visualRadius * 0.92, visualTopY, shape);
  if(extras.includes("Chocolate drip")&&design.topping!=="Chocolate drip")addChocolateDrips(group,visualRadius,visualTopY+.08,.6,"#4c241c",shape);
  addCakeMessage(group, design.message, radius * 0.99, baseY + bodyHeight * 0.56);

  addPipingTube(group, shape, radius * 1.15, 0.075, 0.018, "#c6a169");

  return group;
}

function disposeObject(object) {
  object.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((mat) => {
        if (mat.map && !mat.map.userData?.sharedDecoration) mat.map.dispose();
        mat.dispose();
      });
    }
  });
}

function CakePreview3D({ variant = "live" }) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cakeRef = useRef(null);
  const controlsRef = useRef(null);
  const renderCakeRef = useRef(null);
  const [design, setDesign] = useState(readDesignFromForm);
  const [autoRotate, setAutoRotate] = useState(true);
  const [sceneError, setSceneError] = useState("");

  useEffect(() => {
    const handleDesign = (event) => {
      const nextDesign = {
        ...DEFAULT_DESIGN,
        ...readDesignFromForm(),
        ...(event?.detail || {})
      };
      setDesign(nextDesign);
      // Rebuild the Three.js scene immediately; React state is kept in sync
      // for the preview labels and help text, not used as the render trigger.
      renderCakeRef.current?.(nextDesign);
    };
    window.addEventListener("cake-design:update", handleDesign);
    return () => window.removeEventListener("cake-design:update", handleDesign);
  }, []);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return undefined;
    let renderer;
    let controls;
    let frameId = 0;
    let observer;
    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 80);
      camera.position.set(0, 2.12, 4.2);
      camera.lookAt(0, 0.92, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.02;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      host.appendChild(renderer.domElement);

      if (variant === "live") {
        window.exportCakeDesignFile = (designOverride = null) => {
          if (designOverride && scene && camera) {
            const exportCake = buildCake(designOverride);
            exportCake.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = !child.userData?.skipCakeShadow;
                child.receiveShadow = !child.userData?.skipCakeShadow;
              }
            });
            const previousCake = cakeRef.current;
            scene.add(exportCake);
            cakeRef.current = exportCake;
            if (previousCake) {
              scene.remove(previousCake);
              disposeObject(previousCake);
            }
          }
          if (controls) controls.update();
          renderer.render(scene, camera);

          const canvas = renderer.domElement;
          if (!canvas || !canvas.width || !canvas.height) {
            throw new Error("The live 3D cake preview is not ready yet.");
          }
          const dataUrl = canvas.toDataURL("image/png");
          const comma = dataUrl.indexOf(",");
          if (comma < 0) throw new Error("Could not export the cake preview image.");
          const binary = atob(dataUrl.slice(comma + 1));
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
          return new File(
            [bytes],
            "Anuradhas-Cakes-Custom-Design.png",
            { type: "image/png", lastModified: Date.now() }
          );
        };
      }

      scene.add(new THREE.HemisphereLight(0xfff8ee, 0x9b7568, 1.22));
      scene.add(new THREE.AmbientLight(0xffffff, 0.22));

      const keyLight = new THREE.DirectionalLight(0xfff3e4, 2.25);
      keyLight.position.set(-3.5, 6, 4.5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.bias = -0.00012;
      keyLight.shadow.normalBias = 0.025;
      keyLight.shadow.radius = 3;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -3;
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xffe1db, 0.72);
      fillLight.position.set(4, 3.5, -3);
      scene.add(fillLight);
      const rimLight = new THREE.DirectionalLight(0xffffff, 0.82);
      rimLight.position.set(-2.5, 4.5, -4.5);
      scene.add(rimLight);

      const ground = new THREE.Mesh(
        new THREE.CircleGeometry(3.2, 96),
        new THREE.MeshStandardMaterial({ color: "#f8eee7", roughness: 0.92 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -0.006;
      ground.receiveShadow = true;
      scene.add(ground);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 0.92, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.075;
      controls.enablePan = false;
      controls.minDistance = 3.0;
      controls.maxDistance = 6.4;
      controls.minPolarAngle = 0.48;
      controls.maxPolarAngle = 1.52;
      controls.autoRotate = autoRotate;
      controls.autoRotateSpeed = 0.8;
      controlsRef.current = controls;
      sceneRef.current = scene;

      const renderCake = (nextDesign) => {
        let nextCake;
        try {
          const completeDesign = {
            ...DEFAULT_DESIGN,
            ...readDesignFromForm(),
            ...(nextDesign || {})
          };
          nextCake = buildCake(completeDesign);
          nextCake.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = !child.userData?.skipCakeShadow;
              child.receiveShadow = !child.userData?.skipCakeShadow;
            }
          });
        } catch (error) {
          console.error("Could not rebuild custom cake preview:", error);
          setSceneError("Preview update failed: " + (error?.message || "unknown rendering error"));
          return false;
        }

        const previousCake = cakeRef.current;
        scene.add(nextCake);
        cakeRef.current = nextCake;
        if (previousCake) {
          scene.remove(previousCake);
          disposeObject(previousCake);
        }
        setSceneError("");
        renderer.render(scene, camera);
        return true;
      };

      renderCakeRef.current = renderCake;
      // Draw the current form as soon as the WebGL scene is ready.
      renderCake(readDesignFromForm());

      const resize = () => {
        const width = Math.max(1, host.clientWidth);
        const height = Math.max(1, host.clientHeight);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      observer = new ResizeObserver(resize);
      observer.observe(host);
      resize();

      const animate = () => {
        frameId = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(frameId);
        if (observer) observer.disconnect();
        if (controls) controls.dispose();
        if (cakeRef.current) disposeObject(cakeRef.current);
        if (renderer) {
          renderer.dispose();
          renderer.domElement.remove();
        }
        controlsRef.current = null;
        sceneRef.current = null;
        renderCakeRef.current = null;
        if (variant === "live") delete window.exportCakeDesignFile;
      };
    } catch (error) {
      setSceneError("Your browser could not start the 3D cake preview. Please try a recent Chrome or Edge browser.");
      if (renderer) renderer.dispose();
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (controlsRef.current) controlsRef.current.autoRotate = autoRotate;
  }, [autoRotate]);


  return h("div", { className: "cake3d-widget " + (variant === "modal" ? "cake3d-widget-modal" : "") },
    h("div", { className: "cake3d-toolbar" },
      h("div", { className: "cake3d-live-label" },
        h("span", { className: "cake3d-live-dot" }),
        h("span", null, "LIVE 3D PREVIEW")
      ),
      h("button", {
        type: "button",
        className: "cake3d-rotate-toggle",
        onClick: () => setAutoRotate((value) => !value),
        "aria-pressed": String(autoRotate)
      }, autoRotate ? "Auto rotate: On" : "Auto rotate: Off")
    ),
    h("div", {
      className: "cake3d-canvas",
      ref: mountRef,
      role: "img",
      "aria-label": "Interactive three-dimensional cake preview. Drag to rotate and use the mouse wheel to zoom."
    }, sceneError ? h("div", { className: "cake3d-error" }, sceneError) : null),
    h("div", { className: "cake3d-help" },
      h("span", null, (design.flavour || "Vanilla") + " · " + (design.weight || "1 kg")),
      h("span", null, "Drag to rotate · Scroll to zoom")
    )
  );
}


const PHOTO_PIPE_ROWS = {
  shell: { x: 260, y: 3, w: 230, h: 74 },
  rosette: { x: 247, y: 83, w: 258, h: 74 },
  rope: { x: 247, y: 163, w: 258, h: 74 },
  star: { x: 260, y: 243, w: 230, h: 74 }
};

function loadCakePhotoAsset(path) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load cake preview asset: " + path));
    img.src = path;
  });
}

function tintPipeStrip(atlas, style, tint) {
  const row = PHOTO_PIPE_ROWS[style] || PHOTO_PIPE_ROWS.shell;
  const strip = document.createElement("canvas");
  strip.width = row.w;
  strip.height = row.h;
  const ctx = strip.getContext("2d");
  if (!ctx) return strip;
  ctx.drawImage(atlas, row.x, row.y, row.w, row.h, 0, 0, row.w, row.h);
  ctx.globalCompositeOperation = "source-atop";
  ctx.globalAlpha = 0.56;
  ctx.fillStyle = tint || "#fff4e8";
  ctx.fillRect(0, 0, strip.width, strip.height);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  return strip;
}

function drawCurvedPipeStrip(ctx, strip, cx, cy, rx, ry, thickness) {
  if (!strip || !strip.width) return;
  const destStep = (2 * rx) / strip.width;
  for (let sx = 0; sx < strip.width; sx++) {
    const t = ((sx / Math.max(1, strip.width - 1)) * 2 - 1) * 0.94;
    const root = Math.sqrt(Math.max(0.02, 1 - t * t));
    const x = cx + t * rx;
    const y = cy + root * ry;
    const slope = (-ry * t) / (rx * root);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan(slope));
    ctx.drawImage(strip, sx, 0, 1, strip.height, -destStep * 0.5, -thickness * 0.5, destStep * 1.08, thickness);
    ctx.restore();
  }
}

function drawPearlArc(ctx, cx, cy, rx, ry, count, size, tint) {
  for (let i = 0; i < count; i++) {
    const t = (i / Math.max(1, count - 1)) * 1.88 - 0.94;
    const root = Math.sqrt(Math.max(0.02, 1 - t * t));
    const x = cx + t * rx;
    const y = cy + root * ry;
    const r = size * (0.92 + (i % 3) * 0.08);
    ctx.save();
    ctx.shadowColor = "rgba(70,42,34,.25)";
    ctx.shadowBlur = r * 0.9;
    ctx.shadowOffsetY = r * 0.45;
    const gradient = ctx.createRadialGradient(x - r * 0.36, y - r * 0.42, r * 0.05, x, y, r);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.36, tint || "#fff0d8");
    gradient.addColorStop(1, "#c6ad99");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function photoCakeIcingPath(ctx, dx, dy, dw, dh) {
  const X = (v) => dx + (v / 1536) * dw;
  const Y = (v) => dy + (v / 1024) * dh;
  ctx.beginPath();
  ctx.moveTo(X(220), Y(295));
  ctx.bezierCurveTo(X(300), Y(115), X(500), Y(18), X(760), Y(18));
  ctx.bezierCurveTo(X(1020), Y(18), X(1235), Y(115), X(1320), Y(295));
  ctx.bezierCurveTo(X(1325), Y(490), X(1322), Y(705), X(1300), Y(805));
  ctx.bezierCurveTo(X(1280), Y(895), X(1180), Y(930), X(1075), Y(948));
  ctx.bezierCurveTo(X(900), Y(976), X(620), Y(976), X(445), Y(948));
  ctx.bezierCurveTo(X(340), Y(930), X(245), Y(895), X(230), Y(805));
  ctx.bezierCurveTo(X(208), Y(705), X(215), Y(490), X(220), Y(295));
  ctx.closePath();
}

function flavourIcingColour(design) {
  const name = String(design.flavour || "Vanilla").toLowerCase();
  if (design.finish === "Chocolate ganache") return "#48291f";
  if (design.colour && /^#[0-9a-f]{3,8}$/i.test(String(design.colour).trim())) return design.colour;
  if (name.includes("black forest")) return "#48241d";
  if (name.includes("chocolate")) return "#654033";
  if (name.includes("red velvet")) return "#a83d4a";
  if (name.includes("butterscotch")) return "#c18a4c";
  if (name.includes("fruit")) return "#d9b979";
  return "#fff4e8";
}

function drawChocolateShavings(ctx, dx, dy, dw, dh) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(dx + dw * 0.15, dy + dh * 0.43);
  ctx.bezierCurveTo(dx + dw * 0.29, dy + dh * 0.48, dx + dw * 0.71, dy + dh * 0.48, dx + dw * 0.85, dy + dh * 0.43);
  ctx.lineTo(dx + dw * 0.85, dy + dh * 0.81);
  ctx.bezierCurveTo(dx + dw * 0.68, dy + dh * 0.91, dx + dw * 0.32, dy + dh * 0.91, dx + dw * 0.15, dy + dh * 0.81);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 92; i++) {
    const px = dx + dw * (0.19 + ((i * 37) % 61) / 100);
    const py = dy + dh * (0.48 + ((i * 23) % 34) / 100);
    const width = dw * (0.006 + (i % 4) * 0.0014);
    const height = dh * (0.009 + (i % 5) * 0.0018);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(((i * 17) % 90 - 45) * Math.PI / 180);
    ctx.fillStyle = i % 3 ? "#321b15" : "#764b36";
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(-width, -height);
    ctx.lineTo(width * 0.72, -height * 0.62);
    ctx.lineTo(width, height * 0.45);
    ctx.lineTo(-width * 0.55, height);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(222,174,132,.35)";
    ctx.lineWidth = Math.max(0.6, width * 0.11);
    ctx.beginPath();
    ctx.moveTo(-width * 0.7, -height * 0.5);
    ctx.lineTo(width * 0.5, height * 0.3);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawCherry(ctx, x, y, radius) {
  const gradient = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.4, radius * 0.08, x, y, radius);
  gradient.addColorStop(0, "#ff8282");
  gradient.addColorStop(0.35, "#d92339");
  gradient.addColorStop(1, "#701323");
  ctx.save();
  ctx.shadowColor = "rgba(72,20,27,.25)";
  ctx.shadowBlur = radius * 0.5;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(x, y, radius * 0.8, radius, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#526f3f";
  ctx.lineWidth = Math.max(1.2, radius * 0.08);
  ctx.beginPath();
  ctx.moveTo(x, y - radius * 0.8);
  ctx.quadraticCurveTo(x + radius * 0.2, y - radius * 1.7, x + radius * 0.65, y - radius * 2.0);
  ctx.stroke();
  ctx.restore();
}

function drawPhotoCake(canvas, design, assets) {
  if (!canvas || !assets?.base || !assets?.flowers || !assets?.piping) return;
  const width = Math.max(1, canvas.clientWidth || 720);
  const height = Math.max(1, canvas.clientHeight || 480);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const background = ctx.createRadialGradient(width * 0.5, height * 0.34, height * 0.04, width * 0.5, height * 0.55, height * 0.84);
  background.addColorStop(0, "#fffefb");
  background.addColorStop(0.72, "#f8eee6");
  background.addColorStop(1, "#ead8c9");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  const base = assets.base;
  const weightKey = String(design.weight || "1 kg").toLowerCase();
  const weightScale = weightKey.includes("0.5") ? 0.84 : weightKey.includes("1.5") ? 1.04 : weightKey.includes("2 kg") ? 1.10 : weightKey.includes("3 kg") ? 1.16 : 1;
  const scale = Math.min((width - 24) / base.width, (height - 20) / base.height) * weightScale;
  const dw = base.width * scale;
  const dh = base.height * scale;
  const dx = (width - dw) / 2;
  const dy = (height - dh) / 2;

  ctx.save();
  ctx.shadowColor = "rgba(71,43,34,.22)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 9;
  ctx.drawImage(base, dx, dy, dw, dh);
  ctx.restore();

  // Tint the photographic frosting while keeping the original surface texture and cake board.
  ctx.save();
  photoCakeIcingPath(ctx, dx, dy, dw, dh);
  ctx.clip();
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = 0.94;
  ctx.fillStyle = flavourIcingColour(design);
  ctx.fillRect(dx, dy, dw, dh);
  ctx.restore();

  const accent = design.accentColour || "#fff4e8";
  const borderMode = (style) => {
    const value = String(style || "").toLowerCase();
    if (value.includes("pearl") || value.includes("bead")) return "pearl";
    if (value.includes("rosette") || value.includes("swirl")) return "rosette";
    if (value.includes("rope") || value.includes("wave") || value.includes("ribbon")) return "rope";
    if (value.includes("star") || value.includes("drop") || value.includes("grass")) return "star";
    return "shell";
  };
  const drawBorder = (style, top, offset = 0) => {
    if (!style || /no border/i.test(style)) return;
    const mode = borderMode(style);
    const cx = dx + dw * 0.5;
    const cy = dy + dh * (top ? 0.145 : 0.805) + offset;
    const rx = dw * (top ? 0.355 : 0.36);
    const ry = dh * (top ? 0.245 : 0.068);
    if (mode === "pearl") {
      drawPearlArc(ctx, cx, cy, rx, ry, top ? 38 : 46, dh * (top ? 0.018 : 0.014), accent);
      return;
    }
    const strip = tintPipeStrip(assets.piping, mode, accent);
    if (strip) drawCurvedPipeStrip(ctx, strip, cx, cy, rx, ry, dh * (top ? 0.066 : 0.055));
  };

  drawBorder(design.sideBorder || "Classic shell piping", false);
  drawBorder(design.topBorder || "Classic shell piping", true);

  // The close-up flower photo is split into its three separate blooms so they can
  // sit at different depths and angles instead of reading as one pasted strip.
  const drawFlower = (source, x, y, size, rotation = 0) => {
    if (!source) return;
    const { sx, sy, sw, sh } = source;
    const targetH = size * (sh / sw);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.shadowColor = "rgba(64,34,43,.24)";
    ctx.shadowBlur = Math.max(4, size * 0.065);
    ctx.shadowOffsetY = Math.max(2, size * 0.026);
    ctx.drawImage(assets.flowers, sx, sy, sw, sh, -size / 2, -targetH / 2, size, targetH);
    ctx.restore();
  };
  const flowerSet = [
    { sx: 30, sy: 111, sw: 176, sh: 166 },
    { sx: 155, sy: 6, sw: 170, sh: 158 },
    { sx: 314, sy: 115, sw: 161, sh: 173 }
  ];
  const drawLeaves = () => {
    const positions = [[0.405,0.235,-0.65],[0.60,0.235,0.55],[0.50,0.295,0.12]];
    positions.forEach(([px,py,angle],i)=>{
      const x=dx+dw*px, y=dy+dh*py;
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      ctx.shadowColor="rgba(36,67,36,.16)";ctx.shadowBlur=4;
      const grad=ctx.createLinearGradient(-dw*.025,-dh*.012,dw*.025,dh*.012);
      grad.addColorStop(0,"#9cb77b");grad.addColorStop(.48,"#527b49");grad.addColorStop(1,"#b5c58c");
      ctx.fillStyle=grad;ctx.beginPath();
      ctx.moveTo(-dw*.036,0);ctx.quadraticCurveTo(-dw*.006,-dh*.035,dw*.046,-dh*.018);
      ctx.quadraticCurveTo(dw*.018,dh*.006,-dw*.036,0);ctx.fill();
      ctx.strokeStyle="rgba(232,239,204,.7)";ctx.lineWidth=1.2;
      ctx.beginPath();ctx.moveTo(-dw*.03,0);ctx.quadraticCurveTo(dw*.005,-dh*.005,dw*.04,-dh*.016);ctx.stroke();
      ctx.restore();
    });
  };
  const drawRoseArrangement = (cluster = false) => {
    const flowerSize = dw * (cluster ? 0.125 : 0.17);
    drawFlower(flowerSet[0], dx + dw*0.405, dy + dh*0.205, flowerSize*0.96, -0.12);
    drawFlower(flowerSet[1], dx + dw*0.515, dy + dh*0.155, flowerSize*1.10, 0.05);
    drawFlower(flowerSet[2], dx + dw*0.625, dy + dh*0.215, flowerSize*0.98, 0.16);
    drawLeaves();
  };

  const drawCherries = (count = 5) => {
    const pattern = count > 5
      ? [[.34,.265],[.43,.19],[.53,.17],[.64,.205],[.71,.29],[.50,.285],[.28,.32]]
      : [[.37,.27],[.63,.26],[.50,.18],[.28,.34],[.72,.34]];
    pattern.slice(0,count).forEach(([x,y],i)=>drawCherry(ctx,dx+dw*x,dy+dh*y,dh*(.024+(i%2)*.003)));
  };
  const drawSprinkles = (amount = 72) => {
    const colours=["#e34b64","#e4b64c","#5c92a4","#9b78b0","#f5d3a2","#fff5df"];
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(dx+dw*.5,dy+dh*.19,dw*.345,dh*.225,0,Math.PI,Math.PI*2);
    ctx.ellipse(dx+dw*.5,dy+dh*.19,dw*.345,dh*.225,0,0,Math.PI);
    ctx.clip();
    for(let i=0;i<amount;i++){
      const t=(i*37%100)/100, u=(i*61%100)/100;
      const x=dx+dw*(.19+t*.62), y=dy+dh*(.12+u*.16);
      ctx.save();ctx.translate(x,y);ctx.rotate(((i*31)%180)*Math.PI/180);
      ctx.strokeStyle=colours[i%colours.length];ctx.lineWidth=Math.max(1.2,dh*.004);
      ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-dw*.006,0);ctx.lineTo(dw*.006,0);ctx.stroke();ctx.restore();
    }
    ctx.restore();
  };
  const drawMacarons = () => {
    const colours=["#e7a7ae","#c9b7da","#d7b58b"];
    [.37,.50,.63].forEach((x,i)=>{
      const cx=dx+dw*x,cy=dy+dh*(.205+(i%2)*.035),w=dw*.095,h=dh*.055;
      ctx.save();ctx.translate(cx,cy);ctx.rotate((i-1)*.09);
      const grad=ctx.createLinearGradient(0,-h,0,h);
      grad.addColorStop(0,["#f7c6ca","#e1d5ef","#ead0a7"][i]);
      grad.addColorStop(.45,colours[i]);grad.addColorStop(.55,"#fff0df");grad.addColorStop(1,["#c97885","#a88aba","#b98d5c"][i]);
      ctx.shadowColor="rgba(75,43,35,.22)";ctx.shadowBlur=5;ctx.fillStyle=grad;
      ctx.beginPath();ctx.ellipse(0,0,w/2,h/2,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle="rgba(255,255,255,.6)";ctx.lineWidth=1.5;
      ctx.beginPath();ctx.ellipse(0,-h*.09,w*.46,h*.18,0,Math.PI,Math.PI*2);ctx.stroke();
      ctx.restore();
    });
  };
  const drawChocolateDrip = () => {
    const y=dy+dh*.405, cx=dx+dw*.5;
    ctx.save();ctx.strokeStyle="#47251b";ctx.fillStyle="#47251b";ctx.lineCap="round";
    ctx.lineWidth=Math.max(5,dh*.026);
    ctx.beginPath();ctx.ellipse(cx,dy+dh*.165,dw*.355,dh*.235,0,.08,Math.PI-.08);ctx.stroke();
    for(let i=0;i<11;i++){
      const px=dx+dw*(.18+i*.064),len=dh*(.025+(i%4)*.022);
      ctx.beginPath();ctx.moveTo(px,y);ctx.lineTo(px+Math.sin(i*2.1)*3,y+len);ctx.stroke();
      ctx.beginPath();ctx.arc(px+Math.sin(i*2.1)*3,y+len,ctx.lineWidth*.46,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  };
  const drawBow = (x,y,size) => {
    ctx.save();ctx.translate(x,y);
    const grad=ctx.createLinearGradient(-size,0,size,0);
    grad.addColorStop(0,"#9f263c");grad.addColorStop(.5,"#f4a9b9");grad.addColorStop(1,"#a3233a");
    ctx.fillStyle=grad;ctx.shadowColor="rgba(60,25,35,.2)";ctx.shadowBlur=4;
    ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-size,-size*.9,-size*1.25,-size*.55,-size*.85,0);ctx.bezierCurveTo(-size*.55,size*.3,-size*.2,size*.2,0,0);ctx.fill();
    ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(size,-size*.9,size*1.25,-size*.55,size*.85,0);ctx.bezierCurveTo(size*.55,size*.3,size*.2,size*.2,0,0);ctx.fill();
    ctx.fillRect(-size*.12,-size*.16,size*.24,size*.35);
    ctx.beginPath();ctx.moveTo(-size*.08,size*.13);ctx.lineTo(-size*.38,size*.85);ctx.lineTo(-size*.08,size*.75);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(size*.08,size*.13);ctx.lineTo(size*.38,size*.85);ctx.lineTo(size*.08,size*.75);ctx.closePath();ctx.fill();
    ctx.restore();
  };

  const topping = String(design.topping || "Elegant pearls");
  const flavour = String(design.flavour || "").toLowerCase();
  if (/piped rosettes/i.test(topping)) {
    const rosetteStrip=tintPipeStrip(assets.piping,"rosette",accent);
    if(rosetteStrip) drawCurvedPipeStrip(ctx,rosetteStrip,dx+dw*.5,dy+dh*.205,dw*.29,dh*.16,dh*.075);
  }
  if (flavour.includes("black forest")) {
    drawCherries(6);
    drawChocolateShavings(ctx,dx,dy,dw,dh);
  }
  if (/cherry cluster/i.test(topping)) drawCherries(7);
  if (/fresh fruits/i.test(topping)) {
    drawCherries(4);
    const fruitColours=["#e58a34","#b93547","#e7c34d","#6d9a54"];
    for(let i=0;i<12;i++){
      const x=dx+dw*(.30+((i*17)%40)/100),y=dy+dh*(.18+((i*11)%14)/100),r=dh*.012;
      ctx.save();const g=ctx.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);
      g.addColorStop(0,"#fff1c0");g.addColorStop(.42,fruitColours[i%fruitColours.length]);g.addColorStop(1,"#783d34");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore();
    }
  }
  if (/macarons/i.test(topping)) drawMacarons();
  if (/sprinkles/i.test(topping)) drawSprinkles(85);
  if (/elegant pearls/i.test(topping)) drawPearlArc(ctx,dx+dw*.5,dy+dh*.19,dw*.31,dh*.18,34,dh*.012,"#fff0d8");
  if (/chocolate drip/i.test(topping)) drawChocolateDrip();

  const extra = new Set(Array.isArray(design.decorations) ? design.decorations : []);
  if (extra.has("Bows")) {
    drawBow(dx+dw*.5,dy+dh*.715,dw*.075);
    drawBow(dx+dw*.29,dy+dh*.79,dw*.055);
    drawBow(dx+dw*.71,dy+dh*.79,dw*.055);
  }
  if (extra.has("Cherries") && !flavour.includes("black forest") && !/cherry cluster/i.test(topping)) drawCherries(5);
  if (extra.has("Gold pearls")) drawPearlArc(ctx,dx+dw*.5,dy+dh*.79,dw*.37,dh*.06,34,dh*.012,"#d5ad62");
  if (extra.has("Sprinkles") && !/sprinkles/i.test(topping)) drawSprinkles(60);
  if (extra.has("Chocolate drip") && !/chocolate drip/i.test(topping)) drawChocolateDrip();
  if (extra.has("Buttercream Roses")) drawRoseArrangement(false);

  const finish=String(design.sideFinish || "").toLowerCase();
  if (finish.includes("horizontal") || finish.includes("vertical")) {
    ctx.save();
    photoCakeIcingPath(ctx,dx,dy,dw,dh);ctx.clip();
    ctx.strokeStyle="rgba(255,255,255,.18)";ctx.lineWidth=Math.max(1,dh*.0025);
    const count=finish.includes("horizontal")?24:38;
    for(let i=0;i<count;i++){
      ctx.beginPath();
      if(finish.includes("horizontal")){
        const y=dy+dh*(.43+i*.018);
        ctx.ellipse(dx+dw*.5,y,dw*(.34+((i%2)*.004)),dh*.225,0,Math.PI*.12,Math.PI*.88);
      }else{
        const x=dx+dw*(.18+i*.017);
        ctx.moveTo(x,dy+dh*.43);ctx.quadraticCurveTo(x+dw*.02,dy+dh*.64,x,dy+dh*.88);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  if (design.message && String(design.message).trim()) {
    ctx.save();
    ctx.font="italic 600 "+Math.max(13,dh*.035)+"px Georgia,serif";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.shadowColor="rgba(255,255,255,.7)";ctx.shadowBlur=3;
    ctx.fillStyle=flavour.includes("black forest")?"#fff0e4":"#7b3d43";
    ctx.fillText(String(design.message).slice(0,28),dx+dw*.5,dy+dh*.67,dw*.56);
    ctx.restore();
  }

  // A visible configuration tag confirms shape and tier selections even when
  // the photographic body is being used as the realistic texture reference.
  const shapeText=String(design.shape || "Round");
  const tierText=String(design.tiers || "Single tier");
  ctx.save();
  const tagText=shapeText+" · "+tierText+" · "+(design.weight||"1 kg");
  ctx.font="600 11px Arial,sans-serif";
  const tagWidth=ctx.measureText(tagText).width+24;
  ctx.fillStyle="rgba(255,250,245,.88)";
  ctx.strokeStyle="rgba(139,17,29,.12)";
  ctx.lineWidth=1;
  ctx.beginPath();ctx.roundRect(dx+dw*.5-tagWidth*.5,dy+dh*.945,tagWidth,22,11);ctx.fill();ctx.stroke();
  ctx.fillStyle="#77433f";ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText(tagText,dx+dw*.5,dy+dh*.945+11);
  ctx.restore();
}

function PhotoCakePreview() {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const assetsRef = useRef(null);
  const designRef = useRef(readDesignFromForm());
  const [design, setDesign] = useState(designRef.current);
  const [assets, setAssets] = useState(null);
  const [assetError, setAssetError] = useState("");

  const syncPreview = useCallback((event) => {
    const formDesign = readDesignFromForm();
    const nextDesign = { ...formDesign, ...(event?.detail || {}) };
    designRef.current = nextDesign;
    setDesign(nextDesign);
    if (canvasRef.current && assetsRef.current) {
      drawPhotoCake(canvasRef.current, nextDesign, assetsRef.current);
    }
    const labels = {
      liveCakeFlavour: nextDesign.flavour || "Choose flavour",
      liveCakeFinish: nextDesign.finish || "Choose finish",
      liveCakeShape: nextDesign.shape || "Round",
      liveCakeTopping: nextDesign.topping || "Choose topping"
    };
    Object.entries(labels).forEach(([id,value]) => {
      const node = document.getElementById(id);
      if (node) node.textContent = value;
    });
  }, []);

  useEffect(() => {
    const form = document.getElementById("customCakeForm");
    const onFormInput = () => syncPreview();
    form?.addEventListener("input", onFormInput, true);
    form?.addEventListener("change", onFormInput, true);
    window.addEventListener("cake-design:update", syncPreview);
    syncPreview();
    return () => {
      form?.removeEventListener("input", onFormInput, true);
      form?.removeEventListener("change", onFormInput, true);
      window.removeEventListener("cake-design:update", syncPreview);
    };
  }, [syncPreview]);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadCakePhotoAsset("/anuradhacake/cake-base-photo.webp"),
      loadCakePhotoAsset("/anuradhacake/real-buttercream-roses.webp"),
      loadCakePhotoAsset("/anuradhacake/real-piping-atlas.webp")
    ]).then(([base, flowers, piping]) => {
      if (active) {
        const loaded = { base, flowers, piping };
        assetsRef.current = loaded;
        setAssets(loaded);
        drawPhotoCake(canvasRef.current, designRef.current, loaded);
      }
    }).catch((error) => {
      console.error("Photo cake preview could not load:", error);
      if (active) setAssetError("Cake photo assets could not load. Refresh the page or open the 3D view.");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!assets || !hostRef.current || !canvasRef.current) return undefined;
    const draw = () => drawPhotoCake(canvasRef.current, designRef.current, assets);
    const observer = new ResizeObserver(draw);
    observer.observe(hostRef.current);
    draw();
    return () => observer.disconnect();
  }, [assets]);

  useEffect(() => {
    if (!assets || !canvasRef.current) return undefined;
    const exporter = (designOverride = null) => {
      const canvas = canvasRef.current;
      const currentDesign = designOverride || designRef.current;
      drawPhotoCake(canvas, currentDesign, assetsRef.current || assets);
      const dataUrl = canvas.toDataURL("image/png");
      const comma = dataUrl.indexOf(",");
      if (comma < 0) throw new Error("Could not export the photo cake preview.");
      const binary = atob(dataUrl.slice(comma + 1));
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      return new File([bytes], "Anuradhas-Cakes-Custom-Design.png", { type: "image/png", lastModified: Date.now() });
    };
    window.exportCakeDesignFile = exporter;
    return () => {
      if (window.exportCakeDesignFile === exporter) delete window.exportCakeDesignFile;
    };
  }, [assets]);

  return h("div", { className: "photo-preview-widget" },
    h("div", { className: "cake3d-toolbar" },
      h("div", { className: "cake3d-live-label" },
        h("span", { className: "cake3d-live-dot" }),
        h("span", null, "LIVE PHOTO PREVIEW")
      ),
      h("button", {
        type: "button",
        className: "cake3d-rotate-toggle",
        onClick: () => document.getElementById("previewButton")?.click()
      }, "Open larger cake preview")
    ),
    h("div", { className: "photo-preview-stage", ref: hostRef },
      h("canvas", {
        ref: canvasRef,
        role: "img",
        "aria-label": "Live cake preview that updates with flavour, colour, toppings and decoration selections"
      }),
      !assets && !assetError ? h("div", { className: "photo-preview-loading" }, "Loading photographic cake preview…") : null,
      assetError ? h("div", { className: "photo-preview-loading" }, assetError) : null
    ),
    h("div", { className: "cake3d-help" },
      h("span", null, (design.flavour || "Choose flavour") + " · " + (design.weight || "Select weight")),
      h("span", null, (design.shape || "Round") + " · " + (design.tiers || "Single tier") + " · Updates as you change selections")
    )
  );
}

function supportsWebGL2() {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!context) return false;
    // Release the probe context immediately; each visible preview creates its own renderer.
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch (error) {
    console.warn("WebGL2 is unavailable; using the photographic cake preview.", error);
    return false;
  }
}

const usePhotoPreviewFallback = !supportsWebGL2();

function mountPreview(id, variant) {
  const node = document.getElementById(id);
  if (!node || node.dataset.reactMounted === "true") return;
  node.dataset.reactMounted = "true";
  // Use the live Three.js cake when WebGL2 is available. Older/restricted
  // mobile browsers get the working canvas/photo customizer instead of a dead preview.
  const PreviewComponent = usePhotoPreviewFallback ? PhotoCakePreview : CakePreview3D;
  createRoot(node).render(h(PreviewComponent, { variant }));
}

mountPreview("liveCakeArt", "live");
mountPreview("modalCakeRoot", "modal");
