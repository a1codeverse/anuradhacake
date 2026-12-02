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
  sideBorder: "Pearl border",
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
  if (name.includes("black forest")) return { sponge: "#4b2924", icing: "#fff0e2" };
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
    const amplitude = kind === "sponge" ? 11 : 4;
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
    texture.repeat.set(kind === "sponge" ? 3 : 2.2, 1.7);
    surfaceBumpMapCache[kind] = texture;
    return texture;
  } catch (error) {
    console.warn("Cake surface texture could not be created; using smooth materials.", error);
    return null;
  }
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


function makeButtercreamPetalGeometry() {
  const positions=[], indices=[], across=10, along=12;
  for(let row=0;row<=along;row++){
    const v=row/along;
    for(let col=0;col<=across;col++){
      const u=col/across*2-1, width=.092*(.24+.76*Math.sin(v*Math.PI*.5));
      positions.push(u*width,.018+.026*Math.sin(v*Math.PI*.82)+.035*u*u*(.35+v*.65),v*.205);
    }
  }
  for(let row=0;row<along;row++)for(let col=0;col<across;col++){
    const p=row*(across+1)+col,q=p+across+1;
    indices.push(p,q,p+1,q,q+1,p+1);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
function addFlower(parent,x,z,y,scale=1,tint="#c96e86"){
  const flower=new THREE.Group(),petalGeometry=makeButtercreamPetalGeometry(),baseColour=new THREE.Color(tint);
  const layers=[
    {count:3,ring:.008,size:.60,lift:.035,light:0,offset:.18},
    {count:5,ring:.035,size:.83,lift:.018,light:.055,offset:0},
    {count:7,ring:.070,size:1,lift:0,light:.12,offset:.22}
  ];
  layers.forEach(layer=>{
    const petalMat=material(baseColour.clone().lerp(new THREE.Color("#fff7f0"),layer.light),{roughness:.46,clearcoat:.16});
    petalMat.side=THREE.DoubleSide;
    for(let i=0;i<layer.count;i++){
      const angle=i/layer.count*Math.PI*2+layer.offset;
      const petal=new THREE.Mesh(petalGeometry,petalMat);
      petal.position.set(Math.sin(angle)*layer.ring*scale,layer.lift*scale,Math.cos(angle)*layer.ring*scale);
      petal.rotation.set(-.16,angle,0);petal.scale.setScalar(scale*layer.size);
      petal.castShadow=true;petal.receiveShadow=true;flower.add(petal);
    }
  });
  const spiral=[];
  for(let i=0;i<=28;i++){const t=i/28,angle=t*Math.PI*4.2,r=scale*(.030*(1-t)+.004);spiral.push(new THREE.Vector3(Math.cos(angle)*r,scale*(.025+t*.055),Math.sin(angle)*r));}
  const bud=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral),56,.011*scale,8,false),material(tint,{roughness:.42,clearcoat:.18}));
  bud.castShadow=true;flower.add(bud);flower.position.set(x,y,z);parent.add(flower);
}
function addButtercreamLeaf(parent,x,z,y,angle=0,scale=1){
  const shape=new THREE.Shape();shape.moveTo(0,0);
  shape.quadraticCurveTo(.075*scale,.055*scale,.205*scale,.17*scale);
  shape.quadraticCurveTo(.13*scale,.16*scale,.045*scale,.085*scale);
  shape.quadraticCurveTo(.012*scale,.035*scale,0,0);
  const geometry=new THREE.ShapeGeometry(shape,16);geometry.rotateX(-Math.PI/2);geometry.computeVertexNormals();
  const group=new THREE.Group(),mat=material("#66875a",{roughness:.54});mat.side=THREE.DoubleSide;
  const leaf=new THREE.Mesh(geometry,mat);leaf.castShadow=true;group.add(leaf);
  const vein=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.008,0),new THREE.Vector3(.035*scale,.009,.065*scale),new THREE.Vector3(.11*scale,.009,.135*scale),new THREE.Vector3(.205*scale,.009,.17*scale)]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(vein,16,.0045*scale,5,false),material("#8ea477",{roughness:.6})));
  group.position.set(x,y,z);group.rotation.y=angle;parent.add(group);
}
function addRoseArrangement(parent,radius,topY){
  const y=topY+.105;
  addFlower(parent,-radius*.26,radius*.13,y,1.22,"#bd536d");
  addFlower(parent,radius*.20,-radius*.10,y+.008,1.02,"#e7a0ad");
  addFlower(parent,radius*.02,radius*.29,y+.012,.78,"#f0c0c5");
  addButtercreamLeaf(parent,-radius*.40,-radius*.05,topY+.075,-.70,1.12);
  addButtercreamLeaf(parent,radius*.33,radius*.11,topY+.075,2.35,.92);
  addButtercreamLeaf(parent,-radius*.08,radius*.40,topY+.075,.55,.82);
}
function addHydrangeaCluster(parent,radius,topY){
  const colours=["#e7a6b6","#f3ccd0","#bda6d6","#fff0e6"];
  const points=[[-.20,.04],[.02,.11],[.21,.02],[-.10,.26],[.13,.28],[-.28,.30],[.31,.25],[0,.42]];
  points.forEach(([x,z],i)=>addFlower(parent,x*radius*1.45,z*radius*1.45,topY+.09+(i%2)*.012,.34+(i%3)*.025,colours[i%colours.length]));
  addButtercreamLeaf(parent,-radius*.38,radius*.18,topY+.065,-.9,.72);
  addButtercreamLeaf(parent,radius*.34,radius*.24,topY+.065,2.1,.68);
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
  const cream = material(tint, { roughness: 0.4, clearcoat: 0.28 });
  const points = [];
  for (let i = 0; i <= 42; i++) {
    const t = i / 42, angle = t * Math.PI * 2 * 2.25;
    const radius = scale * 0.092 * (1 - 0.76 * t);
    points.push(new THREE.Vector3(Math.cos(angle) * radius, scale * 0.15 * t, Math.sin(angle) * radius));
  }
  const swirl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 84, 0.026 * scale, 9, false), cream);
  swirl.castShadow = true; swirl.receiveShadow = true; swirl.position.set(x, y, z); parent.add(swirl);
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.065 * scale, 18, 14), cream);
  base.scale.set(1.12, 0.55, 1.12); base.position.set(x, y + 0.018 * scale, z); base.castShadow = true; parent.add(base);
}

function addShellPipingBorder(parent,shape,radius,y,tint){
  const count=shape==="Round"?34:36,points=cakePerimeter(shape,radius,count);
  const cream=material(tint,{roughness:.42,clearcoat:.2});
  const groove=material(new THREE.Color(tint).clone().lerp(new THREE.Color("#fffaf5"),.2),{roughness:.48});
  for(let i=0;i<points.length;i++){
    const p=points[i],prev=points[(i-1+points.length)%points.length],next=points[(i+1)%points.length];
    const tangent=next.clone().sub(prev).normalize(),outward=new THREE.Vector3(p.x,0,p.z).normalize(),half=p.distanceTo(next)*.57;
    const left=p.clone().addScaledVector(tangent,-half),right=p.clone().addScaledVector(tangent,half);
    left.y=y;right.y=y;const crown=p.clone().addScaledVector(outward,.018);crown.y=y+.062;
    const archPts=[left,left.clone().lerp(crown,.42),crown,right.clone().lerp(crown,.42),right];
    const arch=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts),18,.024,8,false),cream);
    arch.castShadow=true;arch.receiveShadow=true;parent.add(arch);
    [.27,.50,.73].forEach(ratio=>{
      const base=left.clone().lerp(right,ratio);base.y=y+.005;
      const crest=crown.clone().lerp(base,.30);
      const rib=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([crest,crest.clone().lerp(base,.52),base]),9,.0065,5,false),groove);
      parent.add(rib);
    });
  }
}
function addTwistedRopeBorder(parent,shape,radius,y,tint){
  const points=cakePerimeter(shape,radius,160),path=points.map(p=>new THREE.Vector3(p.x,y,p.z));
  parent.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path,true),240,.025,8,true),material(tint,{roughness:.46})));
  [0,Math.PI].forEach(phase=>{
    const strand=points.map((p,i)=>{
      const t=i/points.length*Math.PI*2,outward=new THREE.Vector3(p.x,0,p.z).normalize();
      return new THREE.Vector3(p.x+outward.x*.022*Math.cos(t*12+phase),y+.022*Math.sin(t*12+phase),p.z+outward.z*.022*Math.cos(t*12+phase));
    });
    parent.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strand,true),720,.012,7,true),material(tint,{roughness:.4,clearcoat:.16})));
  });
}
function addPipingBorder(parent,shape,radius,y,style,tint){
  if(!style||style==="No border")return;
  if(style==="Pearl border"){cakePerimeter(shape,radius,64).forEach(p=>addPearl(parent,p.x,y,p.z,.038,tint));return;}
  if(style==="Rope piping"){addTwistedRopeBorder(parent,shape,radius,y,tint);return;}
  if(style==="Double piping"){addPipingTube(parent,shape,radius,y-.028,.023,tint);addPipingTube(parent,shape,radius,y+.038,.023,tint);return;}
  if(style==="Rosette piping"){cakePerimeter(shape,radius,18).forEach(p=>addPipedDollop(parent,p.x,y,p.z,.68,tint));return;}
  addShellPipingBorder(parent,shape,radius,y,tint);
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
  if(isBlackForest){addCherryTopping(group,visualRadius,visualTopY,5);const flakeMat=material("#3a211d",{roughness:.42});for(let i=0;i<14;i++){const a=i*2.399963,r=visualRadius*(.18+(i%4)*.12),curl=new THREE.Mesh(new THREE.CylinderGeometry(.012,.022,.12+(i%3)*.025,6),flakeMat);curl.position.set(Math.cos(a)*r,visualTopY+.18,Math.sin(a)*r);curl.rotation.set(.45,a,.25);group.add(curl);}}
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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.9));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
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

function mountPreview(id, variant) {
  const node = document.getElementById(id);
  if (!node || node.dataset.reactMounted === "true") return;
  node.dataset.reactMounted = "true";
  createRoot(node).render(h(CakePreview3D, { variant }));
}

mountPreview("liveCakeArt", "live");
mountPreview("modalCakeRoot", "modal");
