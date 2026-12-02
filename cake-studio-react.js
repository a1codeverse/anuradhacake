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
  colour: "",
  topping: "Fresh flowers",
  message: ""
};

function readDesignFromForm() {
  const form = document.getElementById("customCakeForm");
  if (!form) return DEFAULT_DESIGN;
  const values = Object.fromEntries(new FormData(form).entries());
  return { ...DEFAULT_DESIGN, ...values };
}

function cakeColourFromDesign(design) {
  const rawInput = String(design.colour || "").trim().toLowerCase();
  // For compound colours such as "Black + white", use the first colour as
  // the cake body colour. The second colour is applied to the icing below.
  const raw = rawInput.split(/\\s*(?:\\+|&|\\/|,|\\band\\b)\\s*/i).filter(Boolean)[0] || rawInput;
  const named = {
    pink: "#e7a0b4", "blush pink": "#e7a0b4", rose: "#d9879c",
    red: "#b8434d", blue: "#8fb8d7", yellow: "#e8c86f",
    white: "#f4eee3", ivory: "#eee0c9", purple: "#aa8bb8",
    lavender: "#b7a0c7", green: "#9ab99b", "sage green": "#9ab99b",
    chocolate: "#744633", brown: "#81513d", black: "#45302b",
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
    return new RoundedBoxGeometry(radius * 2, thickness, radius * 2, 7, Math.min(0.10, thickness * 0.42));
  }
  if (shape === "Heart") {
    const geometry = new THREE.ExtrudeGeometry(makeHeartShape(), {
      depth: thickness,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: Math.min(0.055, thickness * 0.32),
      bevelThickness: Math.min(0.055, thickness * 0.32),
      curveSegments: 28
    });
    geometry.center();
    geometry.rotateX(-Math.PI / 2);
    geometry.scale(radius / 1.28, 1, radius / 1.28);
    geometry.computeVertexNormals();
    return geometry;
  }
  return new THREE.CylinderGeometry(radius, radius * 0.985, thickness, 96, 1);
}

function material(color, options = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: options.roughness ?? 0.7,
    metalness: options.metalness ?? 0,
    clearcoat: options.clearcoat ?? 0.12,
    clearcoatRoughness: 0.55
  });
}

function addFlower(parent, x, z, y, scale = 1, tint = "#c96e86") {
  const flower = new THREE.Group();
  const petalMat = material(tint, { roughness: 0.55 });
  const centreMat = material("#d9ad55", { roughness: 0.4, metalness: 0.12 });
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.105 * scale, 18, 14), petalMat);
    petal.scale.set(1.0, 0.48, 1.55);
    petal.position.set(Math.cos(a) * 0.105 * scale, 0.012, Math.sin(a) * 0.105 * scale);
    petal.rotation.y = -a;
    petal.castShadow = true;
    flower.add(petal);
  }
  const centre = new THREE.Mesh(new THREE.SphereGeometry(0.07 * scale, 18, 14), centreMat);
  centre.position.y = 0.035;
  centre.castShadow = true;
  flower.add(centre);
  flower.position.set(x, y, z);
  parent.add(flower);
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

  if (topping === "Fresh flowers") {
    addFlower(parent, -0.46, 0.18, flowerY, 1.2, "#cb7189");
    addFlower(parent, 0.43, -0.18, flowerY + 0.01, 0.95, "#f0b1ba");
    addFlower(parent, 0.13, 0.55, flowerY - 0.005, 0.72, "#e8a1ad");
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI * 2 / 12;
      addPearl(parent, Math.cos(a) * radius * 0.79, topY + 0.075, Math.sin(a) * radius * 0.79, 0.035, "#d4a44f");
    }
    return;
  }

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
  const colourParts = String(design.colour || "")
    .split(/\\s*(?:\\+|&|\\/|,|\\band\\b)\\s*/i)
    .map((part) => part.trim())
    .filter(Boolean);
  const hasCustomColour = colourParts.length > 0;
  const primaryColourDesign = { ...design, colour: colourParts[0] || "" };
  const secondaryColourDesign = colourParts[1] ? { ...design, colour: colourParts[1] } : null;
  const cakeColor = cakeColourFromDesign(primaryColourDesign);
  const secondaryColour = secondaryColourDesign ? cakeColourFromDesign(secondaryColourDesign) : null;
  let icingColour = cakeColor;
  if (design.finish === "Fondant") icingColour = cakeColor;
  if (design.finish === "Chocolate ganache") icingColour = "#563024";
  if (design.finish === "Whipped cream" && !hasCustomColour && (flavourName === "vanilla" || isBlackForest)) icingColour = "#fff4e8";
  if (design.finish === "Buttercream" && !hasCustomColour && isBlackForest) icingColour = "#fff0e2";
  // A second selected colour is rendered on the icing so two-tone selections
  // remain visible in both the live preview and the exported WhatsApp image.
  if (secondaryColour) icingColour = secondaryColour;

  const bodyColour = isBlackForest && !hasCustomColour ? "#4b2924" : cakeColor;
  const cakeMat = material(bodyColour, {
    roughness: design.finish === "Fondant" ? 0.38 : 0.72,
    clearcoat: design.finish === "Fondant" ? 0.3 : 0.12
  });
  const icingMat = material(icingColour, {
    roughness: design.finish === "Fondant" ? 0.38 : 0.58,
    clearcoat: design.finish === "Fondant" ? 0.3 : 0.22
  });
  const plateMat = material("#f3ece4", { roughness: 0.3, metalness: 0.08, clearcoat: 0.4 });
  const goldMat = material("#c6a169", { roughness: 0.32, metalness: 0.55 });

  const plate = new THREE.Mesh(makeFootprintGeometry(shape, radius * 1.19, 0.09), plateMat);
  plate.position.y = 0.055;
  plate.receiveShadow = true;
  plate.castShadow = true;
  group.add(plate);

  const bodyGeometry = shape === "Round"
    ? new THREE.CylinderGeometry(radius, radius * 0.985, bodyHeight, 96, 1)
    : makeFootprintGeometry(shape, radius, bodyHeight);
  const body = new THREE.Mesh(bodyGeometry, cakeMat);
  body.position.y = baseY + bodyHeight / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const top = new THREE.Mesh(makeFootprintGeometry(shape, radius * 1.015, 0.13), icingMat);
  top.position.y = topY + 0.015;
  top.castShadow = true;
  group.add(top);

  if (shape === "Round") {
    const creamLine = material(design.finish === "Chocolate ganache" ? "#45251e" : "#fff5e9", { roughness: 0.5 });
    [0.34, 0.70].forEach((ratio) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.996, 0.018, 8, 96), creamLine);
      band.rotation.x = Math.PI / 2;
      band.position.y = baseY + bodyHeight * ratio;
      group.add(band);
    });
    const lowerPiping = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.005, 0.055, 10, 100), creamLine);
    lowerPiping.rotation.x = Math.PI / 2;
    lowerPiping.position.y = baseY + 0.03;
    group.add(lowerPiping);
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

  addToppings(group, design, radius, topY + 0.08);
  if (isBlackForest && !hasCustomColour) {
    const cherryMat = material("#9b1c2d", { roughness: 0.28, clearcoat: 0.62 });
    const stemMat = material("#536b3e", { roughness: 0.7 });
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5 - Math.PI / 2;
      const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.105, 22, 18), cherryMat);
      cherry.scale.set(0.92, 1.08, 0.92);
      cherry.position.set(Math.cos(angle) * radius * 0.42, topY + 0.24, Math.sin(angle) * radius * 0.42);
      cherry.castShadow = true;
      group.add(cherry);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.13, 7), stemMat);
      stem.position.copy(cherry.position).add(new THREE.Vector3(0, 0.09, 0));
      stem.rotation.z = 0.18;
      group.add(stem);
    }
    const flakeMat = material("#3a211d", { roughness: 0.42 });
    for (let i = 0; i < 14; i++) {
      const angle = i * 2.399963;
      const radiusOffset = radius * (0.18 + (i % 4) * 0.12);
      const curl = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.12 + (i % 3) * 0.025, 6), flakeMat);
      curl.position.set(Math.cos(angle) * radiusOffset, topY + 0.18, Math.sin(angle) * radiusOffset);
      curl.rotation.set(0.45, angle, 0.25);
      group.add(curl);
    }
  }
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
        if (mat.map) mat.map.dispose();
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
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
      camera.position.set(0, 2.6, 5.3);
      camera.lookAt(0, 0.95, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      host.appendChild(renderer.domElement);

      if (variant === "live") {
        window.exportCakeDesignFile = (designOverride = null) => {
          if (designOverride && scene && camera) {
            if (cakeRef.current) {
              scene.remove(cakeRef.current);
              disposeObject(cakeRef.current);
            }
            const exportCake = buildCake(designOverride);
            exportCake.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
              }
            });
            scene.add(exportCake);
            cakeRef.current = exportCake;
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

      scene.add(new THREE.HemisphereLight(0xfff8ee, 0xc29c8b, 2.1));
      scene.add(new THREE.AmbientLight(0xffffff, 0.5));

      const keyLight = new THREE.DirectionalLight(0xfff1df, 3.1);
      keyLight.position.set(-3.5, 6, 4.5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -3;
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xf2cfd1, 1.25);
      fillLight.position.set(4, 3.5, -3);
      scene.add(fillLight);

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
      controls.dampingFactor = 0.065;
      controls.enablePan = false;
      controls.minDistance = 3.6;
      controls.maxDistance = 7.2;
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
    if (cakeRef.current) {
      scene.remove(cakeRef.current);
      disposeObject(cakeRef.current);
    }
    const cake = buildCake(design);
    cake.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    scene.add(cake);
    cakeRef.current = cake;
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

function mountPreview(id, variant) {
  const node = document.getElementById(id);
  if (!node || node.dataset.reactMounted === "true") return;
  node.dataset.reactMounted = "true";
  createRoot(node).render(h(CakePreview3D, { variant }));
}

mountPreview("liveCakeArt", "live");
mountPreview("modalCakeRoot", "modal");
