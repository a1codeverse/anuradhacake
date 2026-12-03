import React, { useEffect, useRef, useState, createElement as h } from "react";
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
  topping: "Buttercream roses",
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
  if (name.includes("red velvet")) return { sponge: "#a73746", icing: "#fff0e7" };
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
    const geometry = new THREE.ExtrudeGeometry(makeHeartShape(), {
      depth: thickness, bevelEnabled: true, bevelSegments: 7, steps: 1,
      bevelSize: Math.min(0.065, thickness * 0.38),
      bevelThickness: Math.min(0.065, thickness * 0.38), curveSegments: 36
    });
    geometry.center();
    geometry.rotateX(-Math.PI / 2);
    geometry.scale(radius / 1.28, 1, radius / 1.28);
    geometry.computeVertexNormals();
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

function addRoseArrangement(parent, radius, topY) {
  const y = topY + 0.105;
  // Overlapping, differently sized roses form a natural florist-style cluster.
  addFlower(parent, -radius * 0.25, radius * 0.10, y, 1.34, "#bd536d");
  addFlower(parent, radius * 0.20, -radius * 0.10, y + 0.018, 1.18, "#e7a0ad");
  addFlower(parent, radius * 0.015, radius * 0.285, y + 0.028, 0.98, "#f0c0c5");
  addButtercreamLeaf(parent, -radius * 0.39, -radius * 0.045, topY + 0.068, -0.65, 1.12);
  addButtercreamLeaf(parent, radius * 0.32, radius * 0.11, topY + 0.068, 2.25, 0.94);
  addButtercreamLeaf(parent, -radius * 0.08, radius * 0.39, topY + 0.068, 0.60, 0.84);
  addButtercreamLeaf(parent, radius * 0.39, -radius * 0.27, topY + 0.068, 3.35, 0.76);
}

function addHydrangeaCluster(parent, radius, topY) {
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

function addChocolateDrips(parent, radius, topY, height, colour) {
  const chocolate = material(colour, { roughness: 0.28, clearcoat: 0.55 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.99, 0.075, 14, 100), chocolate);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = topY + 0.015;
  ring.castShadow = true;
  parent.add(ring);

  for (let i = 0; i < 15; i++) {
    const angle = (Math.PI * 2 * i) / 15;
    const length = 0.24 + (i % 4) * 0.10;
    const drip = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.047, Math.max(0.06, length - 0.08), 5, 10),
      chocolate
    );
    drip.position.set(
      Math.cos(angle) * radius * 0.995,
      topY - length * 0.5 + 0.02,
      Math.sin(angle) * radius * 0.995
    );
    drip.rotation.z = Math.cos(angle) * 0.08;
    drip.rotation.x = Math.sin(angle) * 0.08;
    drip.castShadow = true;
    parent.add(drip);
  }
}

function addToppings(parent, design, radius, topY) {
  const topping = design.topping || "Fresh flowers";
  const flowerY = topY + 0.10;

  if (topping === "Fresh flowers" || topping === "Buttercream roses") { addRoseArrangement(parent,radius,topY); return; }
  if (topping === "Piped rosettes") {
    const positions=[[-.30,.12],[.02,.17],[.31,.10],[-.15,.42],[.17,.43]];
    positions.forEach(([x,z],i)=>addPipedDollop(parent,x*radius,topY+.11,z*radius,i===1?1.16:.92,i%2?"#fff1e9":"#f1c1c7"));
    addButtercreamLeaf(parent,-radius*.38,radius*.20,topY+.075,-.8,.75);
    addButtercreamLeaf(parent,radius*.26,radius*.30,topY+.075,2.2,.72);
    return;
  }
  if (topping === "Hydrangea cluster") { addHydrangeaCluster(parent,radius,topY); return; }

  if (topping === "Chocolate drip") {
    addChocolateDrips(parent, radius, topY + 0.04, 0.6, "#4c241c");
    const truffleMat = material("#503027", { roughness: 0.3, clearcoat: 0.45 });
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 + 0.4;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 22, 18), truffleMat);
      ball.position.set(Math.cos(a) * radius * 0.48, topY + 0.19, Math.sin(a) * radius * 0.48);
      ball.castShadow = true;
      parent.add(ball);
    }
    return;
  }

  if (topping === "Cherry cluster") { addCherryTopping(parent,radius,topY,7); return; }
  if (topping === "Macarons") { addMacaronTopping(parent,radius,topY); return; }
  if (topping === "Fresh fruits") {
    const fruitMat = material("#c9313d", { roughness: 0.34, clearcoat: 0.45 });
    const berryMat = material("#59304c", { roughness: 0.28, clearcoat: 0.48 });
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 + 0.25;
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 18), i % 2 ? berryMat : fruitMat);
      berry.scale.set(0.82, 1.15, 0.82);
      berry.position.set(Math.cos(a) * radius * 0.55, topY + 0.16, Math.sin(a) * radius * 0.55);
      berry.castShadow = true;
      parent.add(berry);
      if (i % 2 === 0) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), material("#63804c"));
        leaf.scale.set(1.4, 0.25, 0.75);
        leaf.position.copy(berry.position).add(new THREE.Vector3(0, 0.10, 0));
        leaf.castShadow = true;
        parent.add(leaf);
      }
    }
    return;
  }

  if (topping === "Sprinkles") {
    const colours = ["#ec6381", "#e3b44c", "#6fa6b9", "#9b7eb7", "#f2d2a6"];
    for (let i = 0; i < 48; i++) {
      const a = i * 2.399963;
      const r = Math.sqrt((i + 1) / 50) * radius * 0.78;
      const sprinkle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 0.10, 7),
        material(colours[i % colours.length], { roughness: 0.5 })
      );
      sprinkle.position.set(Math.cos(a) * r, topY + 0.115 + (i % 3) * 0.008, Math.sin(a) * r);
      sprinkle.rotation.set(0.4 + (i % 4) * 0.25, a, 0.2);
      parent.add(sprinkle);
    }
    return;
  }

  for (let i = 0; i < 22; i++) {
    const a = i * Math.PI * 2 / 22;
    const r = radius * (i % 2 ? 0.76 : 0.50);
    addPearl(parent, Math.cos(a) * r, topY + 0.13, Math.sin(a) * r, 0.055, i % 3 ? "#fff4e7" : "#d8b06d");
  }
}


function cakePerimeter(shape,radius,segments=72){
  if(shape==="Round")return Array.from({length:segments},(_,i)=>{const a=i/segments*Math.PI*2;return new THREE.Vector3(Math.cos(a)*radius,0,Math.sin(a)*radius);});
  if(shape==="Heart")return makeHeartShape().getSpacedPoints(segments).map(p=>new THREE.Vector3(p.x/1.28*radius,0,-p.y/1.28*radius));
  const pts=[],n=Math.max(4,Math.floor(segments/4));for(let side=0;side<4;side++)for(let i=0;i<n;i++){const t=i/n;if(side===0)pts.push(new THREE.Vector3(-radius+2*radius*t,0,-radius));if(side===1)pts.push(new THREE.Vector3(radius,0,-radius+2*radius*t));if(side===2)pts.push(new THREE.Vector3(radius-2*radius*t,0,radius));if(side===3)pts.push(new THREE.Vector3(-radius,0,radius-2*radius*t));}return pts;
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

function addShellPipingBorder(parent, shape, radius, y, tint) {
  const count = shape === "Round" ? 38 : 40;
  const points = cakePerimeter(shape, radius, count);
  const cream = material(tint, { roughness: 0.48, clearcoat: 0.14, texture: "piping", bumpScale: 0.005 });
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const previous = points[(i - 1 + points.length) % points.length];
    const next = points[(i + 1) % points.length];
    const tangent = next.clone().sub(previous).normalize();
    const outward = new THREE.Vector3(p.x, 0, p.z).normalize();
    // Each shell is a short, overlapping teardrop with a raised scalloped crown.
    const half = p.distanceTo(next) * 0.68;
    const left = p.clone().addScaledVector(tangent, -half);
    const right = p.clone().addScaledVector(tangent, half);
    left.addScaledVector(outward, -0.012);
    right.addScaledVector(outward, -0.012);
    left.y = y;
    right.y = y;
    const crown = p.clone().addScaledVector(outward, 0.030);
    crown.y = y + 0.068;
    const archPts = [
      left,
      left.clone().lerp(crown, 0.32).addScaledVector(outward, 0.012),
      crown,
      right.clone().lerp(crown, 0.32).addScaledVector(outward, 0.012),
      right
    ];
    const curve = new THREE.CatmullRomCurve3(archPts);
    const shell = new THREE.Mesh(
      makeFlutedPipingGeometry(curve, 32, 16, 0.038, 10, 0.22, true),
      cream
    );
    shell.castShadow = true;
    shell.receiveShadow = true;
    parent.add(shell);
  }
}
function addTwistedRopeBorder(parent, shape, radius, y, tint) {
  const points = cakePerimeter(shape, radius, 160);
  const path = points.map((p) => new THREE.Vector3(p.x, y, p.z));
  const cream = material(tint, { roughness: 0.44, clearcoat: 0.16 });
  parent.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path, true), 240, 0.026, 10, true), cream));
  [0, Math.PI].forEach((phase) => {
    const strand = points.map((p, i) => {
      const t = i / points.length * Math.PI * 2;
      const outward = new THREE.Vector3(p.x, 0, p.z).normalize();
      return new THREE.Vector3(
        p.x + outward.x * 0.024 * Math.cos(t * 12 + phase),
        y + 0.024 * Math.sin(t * 12 + phase),
        p.z + outward.z * 0.024 * Math.cos(t * 12 + phase)
      );
    });
    const curve = new THREE.CatmullRomCurve3(strand, true);
    parent.add(new THREE.Mesh(makeFlutedPipingGeometry(curve, 720, 9, 0.013, 7, 0.12, false), cream));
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

function addStarBorder(parent, shape, radius, y, tint) {
  const points = cakePerimeter(shape, radius, 32);
  const geometry = getPipedStarGeometry();
  const starMaterial = material(tint, { roughness: 0.46, clearcoat: 0.16 });
  const stars = new THREE.InstancedMesh(geometry, starMaterial, points.length);
  const dummy = new THREE.Object3D();
  points.forEach((p, i) => {
    dummy.position.set(p.x, y + 0.03, p.z);
    dummy.rotation.set(0, Math.atan2(p.x, p.z), (i % 2 ? 1 : -1) * 0.045);
    dummy.scale.setScalar(0.82 + (i % 3) * 0.04);
    dummy.updateMatrix();
    stars.setMatrixAt(i, dummy.matrix);
  });
  stars.instanceMatrix.needsUpdate = true;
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
  const points = cakePerimeter(shape, radius, 192);
  const wave = points.map((p, i) => {
    const t = i / points.length;
    const outward = new THREE.Vector3(p.x, 0, p.z).normalize();
    return new THREE.Vector3(
      p.x + outward.x * radialOffset,
      y + amplitude * Math.sin(t * cycles * Math.PI * 2 + phase),
      p.z + outward.z * radialOffset
    );
  });
  const curve = new THREE.CatmullRomCurve3(wave, true);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 720, tubeSize, 10, true), material(tint, { roughness: 0.43, clearcoat: 0.18 }));
  mesh.castShadow = true;
  parent.add(mesh);
}

function addBasketWeaveBorder(parent, shape, radius, y, tint) {
  const points = cakePerimeter(shape, radius, 34);
  const tileGeometry = new RoundedBoxGeometry(0.15, 0.065, 0.045, 4, 0.012);
  const tileMaterial = material(tint, { roughness: 0.5, clearcoat: 0.12 });
  const tiles = new THREE.InstancedMesh(tileGeometry, tileMaterial, points.length * 2);
  const dummy = new THREE.Object3D();
  points.forEach((p, i) => {
    const previous = points[(i - 1 + points.length) % points.length], next = points[(i + 1) % points.length];
    const tangent = next.clone().sub(previous).normalize();
    const outward = new THREE.Vector3(p.x, 0, p.z).normalize();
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
  const geometry = new THREE.ConeGeometry(0.023, 0.16, 6, 1);
  const grass = new THREE.InstancedMesh(geometry, material(tint, { roughness: 0.58 }), points.length * 3);
  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  points.forEach((p, i) => {
    const outward = new THREE.Vector3(p.x, 0, p.z).normalize();
    const tangent = new THREE.Vector3(-outward.z, 0, outward.x);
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
  const points = cakePerimeter(shape, radius, shape === "Round" ? 24 : 28);
  const cream = material(tint, { roughness: 0.48, clearcoat: 0.18, texture: "piping", bumpScale: 0.005 });
  points.forEach((p, i) => {
    const outward = new THREE.Vector3(p.x, 0, p.z).normalize();
    const centre = p.clone().addScaledVector(outward, 0.018);
    const spiral = [];
    for (let step = 0; step <= 56; step++) {
      const t = step / 56;
      const angle = t * Math.PI * 4.4 + (i % 2) * 0.35;
      const r = 0.094 * (1 - t) + 0.010;
      spiral.push(new THREE.Vector3(
        centre.x + Math.cos(angle) * r,
        y + 0.012 + 0.014 * Math.sin(t * Math.PI * 2),
        centre.z + Math.sin(angle) * r
      ));
    }
    const curve = new THREE.CatmullRomCurve3(spiral);
    const swirl = new THREE.Mesh(makeFlutedPipingGeometry(curve, 112, 12, 0.027, 8, 0.20, false), cream);
    swirl.castShadow = true;
    swirl.receiveShadow = true;
    parent.add(swirl);
    const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 14), cream);
    cushion.scale.set(1, 0.28, 1);
    cushion.position.set(centre.x, y + 0.004, centre.z);
    cushion.castShadow = true;
    parent.add(cushion);
  });
}

function addPipingBorder(parent, shape, radius, y, style, tint) {
  if (!style || style === "No border") return;
  if (style === "Pearl border" || style === "Bead border") {
    cakePerimeter(shape, radius, 64).forEach((p) => addPearl(parent, p.x, y, p.z, 0.046, tint));
    return;
  }
  if (style === "Shell border") {
    addShellPipingBorder(parent, shape, radius, y, tint);
    return;
  }
  if (style === "Swirl border" || style === "Rosette border" || style === "Rosette piping") {
    addRosetteBorder(parent, shape, radius, y, tint);
    return;
  }
  if (style === "Rope piping" || style === "Rope border") {
    addTwistedRopeBorder(parent, shape, radius, y, tint);
    return;
  }
  if (style === "Double piping") {
    addPipingTube(parent, shape, radius, y - 0.028, 0.023, tint);
    addPipingTube(parent, shape, radius, y + 0.038, 0.023, tint);
    return;
  }
  if (style === "Rosette piping" || style === "Rosette border") {
    cakePerimeter(shape, radius, 30).forEach((p) => addPipedDollop(parent, p.x, y - 0.012, p.z, 0.78, tint));
    return;
  }
  if (style === "Drop flower border") {
    addDropFlowerBorder(parent, shape, radius, y, tint);
    return;
  }
  if (style === "Star border") {
    addStarBorder(parent, shape, radius, y, tint);
    return;
  }
  if (style === "Leaf border") {
    addLeafBorder(parent, shape, radius, y, tint);
    return;
  }
  if (style === "Wave border") {
    addWavePipe(parent, shape, radius, y, tint, 0.035, 0, 0.008, 0.032, 18);
    addWavePipe(parent, shape, radius, y - 0.046, tint, 0.018, Math.PI, -0.012, 0.014, 18);
    return;
  }
  if (style === "Ribbon border") {
    addWavePipe(parent, shape, radius, y, tint, 0.028, 0, 0.012, 0.024, 20);
    addWavePipe(parent, shape, radius, y, tint, 0.028, Math.PI, -0.012, 0.024, 20);
    return;
  }
  if (style === "Basket weave border") {
    addBasketWeaveBorder(parent, shape, radius, y, tint);
    return;
  }
  if (style === "Grass border") {
    addGrassBorder(parent, shape, radius, y, tint);
    return;
  }
  addShellPipingBorder(parent, shape, radius, y, tint);
}


function addCakeSideFinish(parent,shape,radius,baseY,height,finish,tint){if(!finish||finish==="Smooth buttercream")return;if(finish==="Vertical comb lines"){const geo=new THREE.CylinderGeometry(.012,.012,height*.88,7);cakePerimeter(shape,radius*1.004,42).forEach(p=>{const line=new THREE.Mesh(geo,material(tint,{roughness:.56}));line.position.set(p.x,baseY+height*.5,p.z);line.castShadow=true;parent.add(line);});}else if(finish==="Horizontal ridges"){[.28,.5,.72].forEach(r=>addPipingTube(parent,shape,radius*1.004,baseY+height*r,.018,tint));}}
function addBow(parent,angle,radius,y,tint){const g=new THREE.Group(),mat=material(tint,{roughness:.28,clearcoat:.82}),loop=new THREE.TorusGeometry(.095,.028,12,28),l=new THREE.Mesh(loop,mat),r=new THREE.Mesh(loop,mat);l.scale.set(1.08,.82,.55);l.position.set(-.105,.015,.012);l.rotation.z=-.3;r.scale.set(1.08,.82,.55);r.position.set(.105,.015,.012);r.rotation.z=.3;const knot=new THREE.Mesh(new THREE.SphereGeometry(.052,18,14),mat);knot.position.z=.045;const tail=new THREE.Shape();tail.moveTo(-.035,0);tail.lineTo(.035,0);tail.lineTo(.045,-.20);tail.lineTo(0,-.15);tail.lineTo(-.045,-.20);tail.closePath();const t1=new THREE.Mesh(new THREE.ShapeGeometry(tail),mat),t2=new THREE.Mesh(new THREE.ShapeGeometry(tail),mat);t1.position.set(-.055,-.04,.025);t2.position.set(.02,-.04,.025);g.add(l,r,knot,t1,t2);g.position.set(Math.sin(angle)*radius,y,Math.cos(angle)*radius);g.rotation.y=angle;g.traverse(o=>{if(o.isMesh)o.castShadow=true;});parent.add(g);}
function addCherryTopping(parent,radius,topY,count=6){const red=material("#a91e35",{roughness:.23,clearcoat:.72}),stemMat=material("#526d3c",{roughness:.68}),leafMat=material("#6b9250",{roughness:.52}),pts=[[0,0],[-.23,.05],[.23,.04],[-.1,.22],[.13,.24],[-.34,-.16],[.34,-.15],[0,-.23]];for(let i=0;i<Math.min(count,pts.length);i++){const [x,z]=pts[i],g=new THREE.Group(),fruit=new THREE.Mesh(new THREE.SphereGeometry(.092,24,20),red);fruit.scale.set(.91,1.08,.91);fruit.position.y=.025;fruit.castShadow=true;const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.085,0),new THREE.Vector3(.025,.17,0),new THREE.Vector3(.07,.205,.01)]),stem=new THREE.Mesh(new THREE.TubeGeometry(curve,8,.009,6,false),stemMat),leaf=new THREE.Mesh(new THREE.SphereGeometry(.055,12,10),leafMat);leaf.scale.set(1.5,.24,.66);leaf.position.set(.09,.16,.015);g.add(fruit,stem,leaf);g.position.set(x*radius,topY+.035,z*radius);parent.add(g);}}
function addMacaronTopping(parent,radius,topY){const colours=["#e9a6b9","#d8b9e7","#a6cbdc","#f1c998"];for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,g=new THREE.Group(),shell=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.075,28),material(colours[i],{roughness:.46})),cream=new THREE.Mesh(new THREE.TorusGeometry(.115,.018,6,24),material("#fff1e8",{roughness:.55}));cream.rotation.x=Math.PI/2;g.add(shell,cream);g.position.set(Math.cos(a)*radius*.48,topY+.17,Math.sin(a)*radius*.48);g.rotation.z=i%2?-.12:.12;parent.add(g);}}
function addSprinkleTopping(parent,radius,topY){const colours=["#ec6381","#e3b44c","#6fa6b9","#9b7eb7","#f2d2a6","#5f986e"];for(let i=0;i<54;i++){const a=i*2.399963,r=Math.sqrt((i+1)/56)*radius*.78,s=new THREE.Mesh(new THREE.CapsuleGeometry(.013,.055,3,6),material(colours[i%colours.length],{roughness:.48}));s.position.set(Math.cos(a)*r,topY+.125+(i%3)*.004,Math.sin(a)*r);s.rotation.set(.35+(i%4)*.2,a,.18);parent.add(s);}}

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
  const radius = 1.22 * weightScale;
  const bodyHeight = 1.15 * Math.min(1.16, weightScale + 0.12);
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
  const cakeMat = material(bodyColour, {
    roughness: 0.82, clearcoat: 0.04, texture: "sponge", bumpScale: 0.018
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
  const sideIcingGeometry = makeFootprintGeometry(shape, radius * 1.014, bodyHeight * 0.996);
  const sideIcing = new THREE.Mesh(sideIcingGeometry, icingMat);
  sideIcing.position.copy(body.position);
  sideIcing.castShadow = true;
  sideIcing.receiveShadow = true;
  group.add(sideIcing);

  const top = new THREE.Mesh(makeFootprintGeometry(shape, radius * 1.016, 0.13), icingMat);
  top.position.y = topY + 0.015;
  top.castShadow = true;
  group.add(top);
  const cakeTiers=[{radius,baseY,height:bodyHeight,topY}];let visualRadius=radius,visualTopY=topY;
  if(design.tiers==="Two tiers"){
    const upperRadius=radius*.63,upperHeight=bodyHeight*.68,upperBaseY=topY+.075,upperTopY=upperBaseY+upperHeight;
    const upperGeo=shape==="Round"?new THREE.CylinderGeometry(upperRadius,upperRadius*.985,upperHeight,80,1):makeFootprintGeometry(shape,upperRadius,upperHeight);
    const upperBody=new THREE.Mesh(upperGeo,cakeMat);upperBody.position.y=upperBaseY+upperHeight/2;upperBody.castShadow=true;upperBody.receiveShadow=true;group.add(upperBody);
    const upperIcing=new THREE.Mesh(makeFootprintGeometry(shape,upperRadius*1.014,upperHeight*.996),icingMat);upperIcing.position.copy(upperBody.position);upperIcing.castShadow=true;upperIcing.receiveShadow=true;group.add(upperIcing);
    const upperCap=new THREE.Mesh(makeFootprintGeometry(shape,upperRadius*1.016,.12),icingMat);upperCap.position.y=upperTopY+.015;upperCap.castShadow=true;group.add(upperCap);
    cakeTiers.push({radius:upperRadius,baseY:upperBaseY,height:upperHeight,topY:upperTopY});visualRadius=upperRadius;visualTopY=upperTopY;
  }
  const accentColour=design.accentColour||"#fff4e8";
  cakeTiers.forEach((tier,index)=>{addCakeSideFinish(group,shape,tier.radius,tier.baseY,tier.height,design.sideFinish,accentColour);addPipingBorder(group,shape,tier.radius*1.004,tier.baseY+.08,design.sideBorder,accentColour);if(index===0&&design.tiers==="Two tiers")addPipingBorder(group,shape,tier.radius*1.004,tier.topY+.055,design.topBorder,accentColour);});
  addPipingBorder(group,shape,visualRadius*1.004,visualTopY+.09,design.topBorder,accentColour);

  if (shape === "Round") {
    const creamLine=material(accentColour,{roughness:.5});
    const lowerPiping=new THREE.Mesh(new THREE.TorusGeometry(radius*1.005,.032,10,100),creamLine);lowerPiping.rotation.x=Math.PI/2;lowerPiping.position.y=baseY+.035;group.add(lowerPiping);
  }

  const rimMat = material(design.finish === "Chocolate ganache" ? "#45251e" : "#fff8ee", { roughness: 0.55 });
  if (shape === "Round") {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.96, 0.045, 12, 96), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = topY + 0.095;
    group.add(rim);
  } else {
    for (let i = 0; i < 20; i++) {
      const a = i * Math.PI * 2 / 20;
      addPearl(group, Math.cos(a) * radius * 0.84, topY + 0.10, Math.sin(a) * radius * 0.84, 0.033, design.finish === "Chocolate ganache" ? "#593128" : "#fff5e9");
    }
  }

  addToppings(group,design,visualRadius,visualTopY+.08);
  if(isBlackForest){
    addCherryTopping(group,visualRadius,visualTopY,6);
    const flakeMat=material("#3a211d",{roughness:.38,clearcoat:.12});
    const sideFlakeGeo=new THREE.BoxGeometry(.075,.105,.014);
    const sideFlakes=new THREE.InstancedMesh(sideFlakeGeo,flakeMat,150);
    const flakeDummy=new THREE.Object3D();
    for(let i=0;i<150;i++){
      const angle=i*2.399963;
      const y=baseY+.13+((i*37)%149)/149*bodyHeight*.78;
      const r=radius*1.012;
      flakeDummy.position.set(Math.cos(angle)*r,y,Math.sin(angle)*r);
      flakeDummy.rotation.set(((i%5)-2)*.16,angle,((i%7)-3)*.10);
      flakeDummy.scale.set(.65+(i%4)*.18,.55+(i%5)*.16,1);
      flakeDummy.updateMatrix();
      sideFlakes.setMatrixAt(i,flakeDummy.matrix);
    }
    sideFlakes.instanceMatrix.needsUpdate=true;
    group.add(sideFlakes);
    for(let i=0;i<34;i++){
      const a=i*2.399963,r=visualRadius*(.16+((i*17)%31)/31*.70);
      const curl=new THREE.Mesh(new THREE.ConeGeometry(.026,.10+(i%3)*.025,5),flakeMat);
      curl.position.set(Math.cos(a)*r,visualTopY+.15+(i%4)*.006,Math.sin(a)*r);
      curl.rotation.set(.45,a,.25);
      curl.castShadow=true;
      group.add(curl);
    }
  }
  const extras=Array.isArray(design.decorations)?design.decorations:[];
  if(extras.includes("Bows")){const bowColour=accentColour==="#fff4e8"?"#d9879c":accentColour,n=design.tiers==="Two tiers"?6:5;for(let i=0;i<n;i++)addBow(group,i/n*Math.PI*2,radius*1.01,baseY+bodyHeight*.56,bowColour);}
  if(extras.includes("Cherries")&&design.topping!=="Cherry cluster")addCherryTopping(group,visualRadius,visualTopY,7);
  if(extras.includes("Gold pearls")){cakePerimeter(shape,visualRadius*.86,52).forEach(p=>addPearl(group,p.x,visualTopY+.12,p.z,.043,"#d1a34f"));cakeTiers.forEach(t=>cakePerimeter(shape,t.radius*1.012,44).forEach(p=>addPearl(group,p.x,t.baseY+t.height*.54,p.z,.032,"#d1a34f")));}
  if(extras.includes("Sprinkles")&&design.topping!=="Sprinkles")addSprinkleTopping(group,visualRadius,visualTopY+.08);
  if(extras.includes("Sugar flowers")){addFlower(group,-visualRadius*.2,visualRadius*.08,visualTopY+.12,.92,"#e49cae");addFlower(group,visualRadius*.18,-visualRadius*.18,visualTopY+.12,.72,"#d98ca5");addFlower(group,visualRadius*.02,visualRadius*.26,visualTopY+.13,.62,"#f1c0c4");}
  if(extras.includes("Chocolate drip")&&design.topping!=="Chocolate drip")addChocolateDrips(group,visualRadius,visualTopY+.04,.6,"#4c241c");
  addCakeMessage(group, design.message, radius * 0.99, baseY + bodyHeight * 0.56);

  const plateTrim = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.15, 0.018, 8, 96), goldMat);
  plateTrim.rotation.x = Math.PI / 2;
  plateTrim.position.y = 0.075;
  group.add(plateTrim);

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
  const [design, setDesign] = useState(readDesignFromForm);
  const [autoRotate, setAutoRotate] = useState(true);
  const [sceneError, setSceneError] = useState("");

  useEffect(() => {
    const handleDesign = (event) => setDesign((current) => ({ ...current, ...(event.detail || {}) }));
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
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      host.appendChild(renderer.domElement);

      if (variant === "live") {
        window.exportCakeDesignFile = (designOverride = null) => {
          if (designOverride && scene && camera) {
            const exportCake = buildCake(designOverride);
            exportCake.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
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

      scene.add(new THREE.HemisphereLight(0xfff8ee, 0x9b7568, 1.45));
      scene.add(new THREE.AmbientLight(0xffffff, 0.28));

      const keyLight = new THREE.DirectionalLight(0xfff3e4, 2.5);
      keyLight.position.set(-3.5, 6, 4.5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1536, 1536);
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -3;
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xffe1db, 0.9);
      fillLight.position.set(4, 3.5, -3);
      scene.add(fillLight);
      const rimLight = new THREE.DirectionalLight(0xffffff, 1.1);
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

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    let cake;
    try {
      cake = buildCake(design);
      cake.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    } catch (error) {
      console.error("Could not rebuild custom cake preview:", error);
      setSceneError("This decoration could not be previewed. Your previous cake design is still shown.");
      return;
    }
    const previousCake = cakeRef.current;
    scene.add(cake);
    cakeRef.current = cake;
    if (previousCake) {
      scene.remove(previousCake);
      disposeObject(previousCake);
    }
    setSceneError("");
  }, [design]);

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
  const background = ctx.createRadialGradient(width * 0.5, height * 0.38, height * 0.06, width * 0.5, height * 0.54, height * 0.78);
  background.addColorStop(0, "#fffdf9");
  background.addColorStop(0.72, "#f8eee6");
  background.addColorStop(1, "#ead9cb");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  const base = assets.base;
  const scale = Math.min((width - 14) / base.width, (height - 12) / base.height);
  const dw = base.width * scale;
  const dh = base.height * scale;
  const dx = (width - dw) / 2;
  const dy = (height - dh) / 2;

  ctx.save();
  ctx.shadowColor = "rgba(71,43,34,.22)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;
  ctx.drawImage(base, dx, dy, dw, dh);
  ctx.restore();

  // Recolour only the visible buttercream, preserving the photographic texture and the white cake board.
  ctx.save();
  photoCakeIcingPath(ctx, dx, dy, dw, dh);
  ctx.clip();
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = flavourIcingColour(design);
  ctx.fillRect(dx, dy, dw, dh);
  ctx.restore();

  const accent = design.accentColour || "#fff4e8";
  const borderStyle = (style) => {
    const value = String(style || "").toLowerCase();
    if (value.includes("pearl") || value.includes("bead")) return "pearl";
    if (value.includes("rosette") || value.includes("swirl")) return "rosette";
    if (value.includes("rope")) return "rope";
    if (value.includes("star") || value.includes("drop") || value.includes("grass")) return "star";
    return "shell";
  };
  const drawBorder = (style, top) => {
    if (!style || style === "No border") return;
    const mode = borderStyle(style);
    const cx = dx + dw * 0.5;
    if (mode === "pearl") {
      const cy = dy + dh * (top ? 0.14 : 0.80);
      const rx = dw * 0.355, ry = dh * (top ? 0.25 : 0.065);
      drawPearlArc(ctx, cx, cy, rx, ry, 30, dh * (top ? 0.018 : 0.014), accent);
      return;
    }
    const strip = tintPipeStrip(assets.piping, mode, accent);
    if (!strip) return;
    const cy = dy + dh * (top ? 0.14 : 0.80);
    const rx = dw * 0.36;
    const ry = dh * (top ? 0.25 : 0.065);
    drawCurvedPipeStrip(ctx, strip, cx, cy, rx, ry, dh * (top ? 0.067 : 0.058));
  };

  drawBorder(design.sideBorder || "Classic shell piping", false);
  if (design.tiers !== "Two tiers") drawBorder(design.topBorder || "Classic shell piping", true);

  const flavour = String(design.flavour || "").toLowerCase();
  const topping = String(design.topping || "Buttercream roses");
  const wantsFlowers = /rose|flower|hydrangea|rosette/i.test(topping);
  if (wantsFlowers) {
    const flowerWidth = topping === "Hydrangea cluster" ? dw * 0.34 : dw * 0.39;
    const flowerHeight = flowerWidth * (assets.flowers.height / assets.flowers.width);
    ctx.save();
    ctx.shadowColor = "rgba(71,37,44,.22)";
    ctx.shadowBlur = 7;
    ctx.drawImage(assets.flowers, dx + (dw - flowerWidth) / 2, dy + dh * 0.075, flowerWidth, flowerHeight);
    ctx.restore();
  }

  if (flavour.includes("black forest") || topping === "Cherry cluster") {
    const radius = dh * 0.027;
    const centres = [
      [0.37, 0.27], [0.63, 0.26], [0.50, 0.18], [0.28, 0.34], [0.72, 0.34]
    ];
    centres.forEach(([x, y]) => drawCherry(ctx, dx + dw * x, dy + dh * y, radius));
  }
  if (flavour.includes("black forest")) drawChocolateShavings(ctx, dx, dy, dw, dh);

  if (topping === "Chocolate drip") {
    const y = dy + dh * 0.41;
    ctx.save();
    ctx.strokeStyle = "#4a2118";
    ctx.lineWidth = Math.max(4, dh * 0.025);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(dx + dw * 0.5, dy + dh * 0.17, dw * 0.35, dh * 0.24, 0, 0.1, Math.PI - 0.1);
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const x = dx + dw * (0.2 + i * 0.075);
      ctx.beginPath();
      ctx.moveTo(x, y - dh * 0.02);
      ctx.lineTo(x + Math.sin(i * 2.1) * 3, y + dh * (0.025 + (i % 3) * 0.018));
      ctx.stroke();
    }
    ctx.restore();
  }

  if (design.message && String(design.message).trim()) {
    ctx.save();
    ctx.font = "italic 600 " + Math.max(13, dh * 0.035) + "px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(255,255,255,.7)";
    ctx.shadowBlur = 3;
    ctx.fillStyle = flavour.includes("black forest") ? "#fff0e4" : "#7b3d43";
    ctx.fillText(String(design.message).slice(0, 28), dx + dw * 0.5, dy + dh * 0.67, dw * 0.56);
    ctx.restore();
  }
}

function PhotoCakePreview() {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const [design, setDesign] = useState(readDesignFromForm);
  const [assets, setAssets] = useState(null);
  const [assetError, setAssetError] = useState("");

  useEffect(() => {
    const handleDesign = (event) => setDesign((current) => ({ ...current, ...(event.detail || {}) }));
    window.addEventListener("cake-design:update", handleDesign);
    return () => window.removeEventListener("cake-design:update", handleDesign);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadCakePhotoAsset("/anuradhacake/cake-base-photo.webp"),
      loadCakePhotoAsset("/anuradhacake/real-buttercream-roses.webp"),
      loadCakePhotoAsset("/anuradhacake/real-piping-atlas.webp")
    ]).then(([base, flowers, piping]) => {
      if (active) setAssets({ base, flowers, piping });
    }).catch((error) => {
      console.error("Photo cake preview could not load:", error);
      if (active) setAssetError("Photo preview could not load. Open the interactive 3D view instead.");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!assets || !hostRef.current || !canvasRef.current) return undefined;
    const draw = () => drawPhotoCake(canvasRef.current, design, assets);
    const observer = new ResizeObserver(draw);
    observer.observe(hostRef.current);
    draw();
    return () => observer.disconnect();
  }, [assets, design]);

  useEffect(() => {
    if (!assets || !canvasRef.current) return undefined;
    const exporter = (designOverride = null) => {
      const canvas = canvasRef.current;
      drawPhotoCake(canvas, designOverride || design, assets);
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
  }, [assets, design]);

  return h("div", { className: "photo-preview-widget" },
    h("div", { className: "cake3d-toolbar" },
      h("div", { className: "cake3d-live-label" },
        h("span", { className: "cake3d-live-dot" }),
        h("span", null, "PHOTO CAKE PREVIEW")
      ),
      h("button", {
        type: "button",
        className: "cake3d-rotate-toggle",
        onClick: () => document.getElementById("previewButton")?.click()
      }, "Open interactive 3D view")
    ),
    h("div", { className: "photo-preview-stage", ref: hostRef },
      h("canvas", {
        ref: canvasRef,
        role: "img",
        "aria-label": "Photographic cake preview showing selected flavour, flowers and piping borders"
      }),
      !assets && !assetError ? h("div", { className: "photo-preview-loading" }, "Loading cake photo preview…") : null,
      assetError ? h("div", { className: "photo-preview-loading" }, assetError) : null
    ),
    h("div", { className: "cake3d-help" },
      h("span", null, (design.flavour || "Vanilla") + " · " + (design.weight || "1 kg")),
      h("span", null, "Choose flavours, flowers and borders to update the photo")
    )
  );
}

function mountPreview(id, variant) {
  const node = document.getElementById(id);
  if (!node || node.dataset.reactMounted === "true") return;
  node.dataset.reactMounted = "true";
  const PreviewComponent = variant === "live" ? PhotoCakePreview : CakePreview3D;
  createRoot(node).render(h(PreviewComponent, { variant }));
}

mountPreview("liveCakeArt", "live");
mountPreview("modalCakeRoot", "modal");
