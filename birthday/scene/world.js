/* The whole island shares a single world coordinate system. The camera orbits
   its centre. Moving parts are kept separate from the static scenery. */
function createIsland(canvas, onSelect, options = {}) {
  const T = THREE;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(24, 1, .2, 75);
  const fixed = new T.Group();
  scene.add(fixed);
  const cream = 0xfff3dc, white = 0xfffaf4, pink = 0xff75a1, deep = 0xe83970;
  const lilac = 0xb49afa, blue = 0x72d7ee, coral = 0xff5659, gold = 0xffbd48;
  const mint = 0x66dfbf, cocoa = 0x553047;
  const bulbs = new T.MeshStandardMaterial({ color: 0xffecb1, emissive: 0xffcd6a, emissiveIntensity: 0 });
  const hemi = new T.HemisphereLight(0xfff8fa, 0xeab6ec, 1.61);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xffebd8, 1.91);
  sun.position.set(-6, 11, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: .5, far: 32 });
  sun.shadow.normalBias = .019;
  sun.shadow.bias = -.00027;
  scene.add(sun);
  const rim = new T.DirectionalLight(0xffdcce, 1.90);
  rim.position.set(3, 5, -7);
  scene.add(rim);
  const fill = new T.DirectionalLight(0xc2daff, .58);
  fill.position.set(7, 3, 2);
  scene.add(fill);
  const fireworkLights = [0,1,2].map(()=>{const light=new T.PointLight(0xff8fb8,0,24,2);light.position.set(0,7,4);scene.add(light);return {light,pulse:0}});

  const materials = new Map();
  const geometries = new Map();
  const flames = [], balloons = [], cards = [], cabins = [];
  let seed = 1429;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  function material(color, gloss = 0) {
    if (color.isMaterial) return color;
    const key = color + '/' + gloss;
    if (!materials.has(key)) materials.set(key, new T.MeshStandardMaterial({
      color, roughness: gloss === 2 ? .21 : gloss ? .32 : .62, metalness: gloss === 2 ? .34 : .015
    }));
    return materials.get(key);
  }
  function geometry(key, create) {
    if (!geometries.has(key)) geometries.set(key, create());
    return geometries.get(key);
  }
  function group(parent, x = 0, y = 0, z = 0, action) {
    const obj = new T.Group();
    parent.add(obj);
    obj.position.set(x, y, z);
    if (action) obj.userData.action = action;
    return obj;
  }
  function mesh(parent, geo, color, x = 0, y = 0, z = 0, gloss = 0) {
    const obj = new T.Mesh(geo, material(color, gloss));
    obj.position.set(x, y, z);
    obj.castShadow = true;
    obj.receiveShadow = true;
    parent.add(obj);
    return obj;
  }
  const tau = Math.PI * 2;
  const sphere = new T.SphereGeometry(1, 28, 18);
  const bead = new T.SphereGeometry(1, 12, 9);
  function ball(parent, color, x, y, z, sx, sy = sx, sz = sx, gloss = 0) {
    const obj = mesh(parent, sx < .17 ? bead : sphere, color, x, y, z, gloss);
    obj.scale.set(sx, sy, sz);
    return obj;
  }
  function cylinder(parent, color, x, y, z, r, h, top = r, gloss = 0) {
    const n = r > .35 ? 80 : 22;
    const geo = geometry('c' + [r, h, top], () => new T.CylinderGeometry(top, r, h, n));
    return mesh(parent, geo, color, x, y, z, gloss);
  }
  function ring(parent, color, x, y, z, r, tube, vertical = false, gloss = 0) {
    const geo = geometry('t' + [r, tube], () => new T.TorusGeometry(r, tube, 9, r > 1 ? 100 : 40));
    const obj = mesh(parent, geo, color, x, y, z, gloss);
    if (!vertical) obj.rotation.x = Math.PI / 2;
    return obj;
  }
  function box(parent, color, x, y, z, w, h, d, b = .05, gloss = 0) {
    const geo = geometry('b' + [w, h, d, b], () => {
      const shape = new T.BoxGeometry(w, h, d, 6, 6, 6);
      const p = shape.attributes.position, normals = shape.attributes.normal;
      const point = new T.Vector3(), inner = new T.Vector3();
      const limit = new T.Vector3(w / 2 - b, h / 2 - b, d / 2 - b);
      for (let i = 0; i < p.count; i++) {
        point.fromBufferAttribute(p, i);
        inner.copy(point).clamp(limit.clone().negate(), limit);
        point.sub(inner).normalize();
        normals.setXYZ(i, point.x, point.y, point.z);
        point.multiplyScalar(b).add(inner);
        p.setXYZ(i, point.x, point.y, point.z);
      }
      return shape;
    });
    return mesh(parent, geo, color, x, y, z, gloss);
  }
  function cord(parent, color, pts, r = .03, gloss = 0) {
    const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)));
    return mesh(parent, new T.TubeGeometry(curve, Math.max(8, pts.length * 3), r, 7, false), color, 0, 0, 0, gloss);
  }
  function rod(parent, color, from, to, r = .04, gloss = 0) {
    const a = new T.Vector3(...from), b = new T.Vector3(...to);
    const dir = b.clone().sub(a), mid = a.lerp(b, .5);
    const obj = cylinder(parent, color, mid.x, mid.y, mid.z, r, dir.length(), r, gloss);
    obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    return obj;
  }
  // Rounded ornaments. Their bevel catches the light as the camera turns.
  function charm(parent, type, color, x, y, z, size, gloss = 1) {
    const geo = geometry(type, () => {
      const s = new T.Shape();
      if (type === 'heart') {
        s.moveTo(0, -.82);
        s.bezierCurveTo(-.25, -.63, -1, .02, -.86, .48);
        s.bezierCurveTo(-.72, .96, -.23, .83, 0, .52);
        s.bezierCurveTo(.23, .83, .72, .96, .86, .48);
        s.bezierCurveTo(1, .02, .25, -.63, 0, -.82);
      } else {
        for (let j = 0; j < 10; j++) {
          const a = j * tau / 10, r = j % 2 ? .47 : .84;
          const px = Math.sin(a) * r, py = Math.cos(a) * r;
          if (j === 0) s.moveTo(px, py); else s.lineTo(px, py);
        }
        s.closePath();
      }
      const shape = new T.ExtrudeGeometry(s, { depth: .12, bevelSegments: 6, steps: 1, bevelSize: .14, bevelThickness: .22, curveSegments: 14 });
      shape.center();
      return shape;
    });
    const obj = mesh(parent, geo, color, x, y, z, gloss);
    obj.scale.setScalar(size);
    return obj;
  }
  function around(parent, r, y, count, fn, offset = 0) {
    for (let i = 0; i < count; i++) {
      const angle = i * tau / count + offset;
      const obj = group(parent, r * Math.sin(angle), y, r * Math.cos(angle));
      obj.rotation.y = angle;
      fn(obj, i);
    }
  }
  function wash(color) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, color); grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }
  const shadeMap = wash('#fff');
  const shadowMat = new T.MeshBasicMaterial({ map: shadeMap, transparent: true, opacity: .38, depthWrite: false, color: 0x995d85 });
  function contact(parent, x, y, z, w, d) {
    const obj = mesh(parent, geometry('plane', () => new T.PlaneGeometry(1, 1)), shadowMat, x, y + .009, z);
    obj.rotation.x = -Math.PI / 2; obj.scale.set(w, d, 1);
    obj.castShadow = false;
  }

  // Music-box base with a scalloped border, pearls and gold stars.
  cylinder(fixed, 0xcc8ddd, 0, -.51, 0, 5.1, .66, 5.36);
  cylinder(fixed, 0xffb4c6, 0, -.21, 0, 5.4, .32, 5.4);
  cylinder(fixed, 0xffdfc7, 0, -.072, 0, 5.36, .14);
  ring(fixed, cream, 0, -.08, 0, 5.31, .114);
  ring(fixed, gold, 0, -.34, 0, 5.36, .056, false, 2);
  ring(fixed, 0xa06ac7, 0, -.8, 0, 5.08, .12);
  ring(fixed, gold, 0, -.92, 0, 4.88, .06, false, 2);
  cylinder(fixed, 0xffafc4, 0, -.88, 0, 4.72, .25, 5.05);
  ring(fixed, 0xfff5e0, 0, -.012, 0, 4.82, .043);
  ring(fixed, 0xf8b69a, 0, -.01, 0, 4.65, .024);
  around(fixed, 5.28, -.53, 52, (obj, i) => {
    if (i % 2 === 0) charm(obj, 'star', 0xffdf74, 0, 0, .01, .159, 2);
    else ball(obj, white, 0, .012, .02, .066);
  });
  around(fixed, 5.33, -.166, 96, obj => ball(obj, bulbs, 0, 0, .056, .067));
  around(fixed, 4.71, -1.096, 26, (obj, i) => {
    const radius = .6 + random() * .46;
    ball(obj, i % 2 ? 0xfff0f6 : 0xfff8f1, 0, 0, 0, radius, .47 + random() * .24, radius * .94);
  });
  ball(fixed, 0xffdeec, 0, -1.04, 0, 4.8, .67, 4.8);
  // Cake layers have continuous icing surfaces with different length drips.
  const cake = group(fixed, 0, 0, 0, 'cake');
  contact(fixed, 0, 0, 0, 6.35, 6.35);
  cylinder(cake, 0xf9ab70, 0, .1, 0, 2.28, .2, 2.47);
  ring(cake, gold, 0, .19, 0, 2.42, .067, false, 2);
  cylinder(cake, cream, 0, .215, 0, 2.37, .075);
  function icing(r, h, waves) {
    const positions = [], indices = [], n = waves * 16;
    for (let i = 0; i <= n; i++) {
      const a = tau * i / n;
      const wave = Math.pow((1 + Math.cos(a * waves)) * .5, 1.5);
      const drip = .135 + wave * (.195 + .066 * Math.sin(a * waves * .5 + 1));
      const profile = [[r - .031, h - drip + .032], [r + .018, h - drip], [r + .06, h - drip + .038], [r + .065, h - .054], [r + .04, h + .034], [r - .04, h + .074], [r - .17, h + .081]];
      profile.forEach(([rad, y], j) => {
        positions.push(Math.sin(a) * rad, y, Math.cos(a) * rad);
        if (i && j) {
          const ix = i * profile.length + j, prev = ix - profile.length;
          indices.push(prev - 1, ix - 1, ix, prev - 1, ix, prev);
        }
      });
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices); geo.computeVertexNormals();
    mesh(cake, geo, 0xfff6dc);
    cylinder(cake, 0xfff6dc, 0, h + .049, 0, r - .12, .06);
  }
  function strawberry(parent, s) {
    const fruit = group(parent);
    fruit.scale.setScalar(s);
    const geo = geometry('berry', () => {
      const shape = new T.SphereGeometry(1, 22, 16), pos = shape.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const width = .17 - .047 * pos.getY(i);
        pos.setXYZ(i, pos.getX(i) * width, pos.getY(i) * .212, pos.getZ(i) * width);
      }
      shape.computeVertexNormals();
      return shape;
    });
    mesh(fruit, geo, 0xfc3657, 0, .14, 0, 1);
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4, y = (j % 3) * .46 - .4, radius = (.17 - .047 * y) * Math.sqrt(1 - y * y);
      ball(fruit, 0xffd68b, Math.cos(a) * radius, .14 + .21 * y, Math.sin(a) * radius, .012, .019, .012);
    }
    around(fruit, .07, .006, 5, obj => ball(obj, 0x50c885, 0, 0, .05, .069, .042, .113).rotation.x = .2);
  }
  const layers = [
    [2.065, .25, 1.3, 0xff7ea3, 20],
    [1.525, 1.38, 2.38, 0xffb3ca, 16],
    [1.005, 2.465, 3.44, 0xff719b, 12]
  ];
  layers.forEach(([r, b, h, color, n], level) => {
    cylinder(cake, color, 0, (b + h) / 2, 0, r, h - b, r, 1);
    ring(cake, 0xff6089, 0, b + .092, 0, r - .01, .042);
    icing(r, h, n);
    around(cake, r, b + .093, n * 3, (obj, i) => ball(obj, i % 2 ? 0xffe8d6 : cream, 0, 0, 0, .117, .103, .112, 1));
    around(cake, r + .005, b + .455, n, (obj, i) => {
      if (i % 2 === 0) {
        const heart = charm(obj, 'heart', level === 1 ? deep : cream, 0, 0, .012, .137);
        heart.rotation.z = .11 * Math.cos(i);
      } else {
        ball(obj, gold, 0, 0, .018, .065, .065, .06, 2);
      }
    });
    around(cake, r - .151, h + .088, n, (obj, i) => {
      if (i % 2 === 0) strawberry(obj, level === 2 ? .89 : 1.05);
      else {
        ball(obj, white, 0, .082, 0, .142, .117, .142);
        ball(obj, white, .016, .162, 0, .096, .109, .096);
        ball(obj, 0xffc153, .02, .261, 0, .042, .042, .042, 2);
      }
    });
  });
  const glowMap = wash('#fff');
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * .294, z = i % 2 === 0 ? -.07 : .19;
    const h = [.81, .97, 1.2, .96, .81][i];
    const obj = group(cake, x, 3.52, z);
    const color = [blue, lilac, deep, 0xffa74a, mint][i];
    cylinder(obj, color, 0, h / 2, 0, .077, h);
    const spiral = [];
    for (let j = 0; j < 60; j++) {
      const f = j / 59;
      spiral.push([Math.sin(f * 24) * .077, .015 + (h - .028) * f, Math.cos(f * 24) * .077]);
    }
    cord(obj, white, spiral, .018);
    cylinder(obj, cocoa, 0, h + .045, 0, .013, .1);
    const flame = group(obj, 0, h + .067, 0);
    flames.push(flame);
    const fireShape = new T.LatheGeometry([new T.Vector2(0, 0), new T.Vector2(.085, .032), new T.Vector2(.109, .125), new T.Vector2(.079, .22), new T.Vector2(.003, .393)], 18);
    mesh(flame, fireShape, new T.MeshBasicMaterial({ color: 0xff992c }));
    ball(flame, new T.MeshBasicMaterial({ color: 0xfff684 }), 0, .12, .054, .073, .118, .067);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: glowMap, color: 0xffb632, transparent: true, opacity: .57, blending: T.AdditiveBlending, depthWrite: false }));
    glow.position.y = .16; glow.scale.setScalar(1.03); flame.add(glow);
  }
  // A carnival wheel. Cabins counter-rotate around their suspension pins.
  const wheelStand = group(fixed, -3.13, 0, -1.63, 'album');
  wheelStand.rotation.y = .43;
  const wheel = group(scene, wheelStand.position.x, 2.89, wheelStand.position.z, 'album');
  wheel.rotation.order = 'YXZ'; wheel.rotation.y = wheelStand.rotation.y;
  contact(wheelStand, 0, 0, 0, 3.5, 1.65);
  box(wheelStand, lilac, 0, .14, 0, 2.42, .28, 1.02, .13);
  for (const side of [-1, 1]) {
    for (const dir of [-1, 1]) rod(wheelStand, 0xfc779b, [dir * 1.06, .23, side * .38], [0, 2.89, side * .25], .103);
    ring(wheel, pink, 0, 0, side * .19, 1.78, .081, true);
    ring(wheel, cream, 0, 0, side * .19, 1.55, .047, true);
  }
  for (let i = 0; i < 10; i++) {
    const a = tau * i / 10, x = Math.sin(a), y = Math.cos(a);
    rod(wheel, cream, [0, 0, 0], [x * 1.79, y * 1.79, 0], .045);
    rod(wheel, 0xffc467, [x * 1.78, y * 1.78, -.25], [x * 1.78, y * 1.78, .33], .044, 2);
    const gondola = group(wheel, x * 1.78, y * 1.78, .29);
    cabins.push(gondola);
    const color = [0xff628e, 0xffb84a, mint, 0x9f92fe, 0xff9aba][i % 5];
    box(gondola, color, 0, -.32, 0, .48, .32, .42, .11, 1);
    box(gondola, cream, 0, -.137, 0, .49, .07, .43, .029);
    ball(gondola, color, 0, .109, 0, .285, .104, .239);
    for (const s of [-1, 1]) rod(gondola, gold, [s * .18, -.15, .16], [s * .18, .09, .16], .021);
    charm(gondola, 'heart', cream, 0, -.30, .215, .081);
    for (let k = 1; k <= 3; k++) {
      const p = a + tau * k / 40;
      ball(wheel, bulbs, 1.77 * Math.sin(p), 1.77 * Math.cos(p), .26, .054);
    }
  }
  ball(wheel, 0xffad44, 0, 0, .29, .42, .42, .19, 2);
  charm(wheel, 'star', 0xfff3ba, 0, 0, .49, .34);

  function present(x, z, size, body, ribbon, angle, parent = fixed) {
    const gift = group(parent, x, .013, z, 'letter');
    const lid = group(gift);
    gift.rotation.y = angle;
    gift.scale.setScalar(size);
    if (parent === fixed) contact(gift, 0, 0, 0, 1.79, 1.78);
    box(gift, body, 0, .417, 0, 1, .83, 1, .079);
    box(lid, body, 0, .807, 0, 1.067, .219, 1.067, .05);
    for (let j = 0; j < 2; j++) {
      const band = group(lid);
      band.rotation.y = Math.PI * j / 2;
      box(gift, ribbon, 0, .42, 0, .168, .84, 1.012, .018, 1).rotation.y = band.rotation.y;
      box(band, ribbon, 0, .817, 0, .18, .221, 1.08, .012, 1);
      for (const side of [-1, 1]) {
        const loop = group(band);
        loop.scale.x = side;
        cord(loop, ribbon, [[0, .96, 0], [.195, 1.16, 0], [.39, 1.205, 0], [.421, 1.05, 0], [.212, .986, 0], [0, .99, 0]], .058, 1);
      }
    }
    ball(lid, ribbon, 0, 1.031, 0, .137, .117, .137, 1);
    return { gift, lid };
  }
  const pinkGift = present(2.34, 3.04, 1.13, 0xff739b, 0xffdb79, -.27);
  present(3.35, 2.21, .82, 0x82e1d8, white, .15);
  present(3.68, -1.16, 1.06, 0xfda3b6, 0xffcb60, .27);
  present(-3.79, -.28, .81, mint, white, .48);
  present(-2.21, 2.91, .73, 0xffc066, 0xf95184, .22);
  present(.82, -3.86, 1.01, lilac, white, .26);
  present(-.62, -3.24, .73, pink, 0xffdf73, -.28);
  present(2.13, -2.55, .69, blue, cream, .61);

  // Pearlescent balloons on a bundle of fine strings.
  const cluster = group(scene, 3.54, .15, -1.12, 'balloons');
  const specs = [
    [.35, 4.38, .04, .64, pink, 'heart'], [-.48, 3.64, -.46, .52, 0xffbb46],
    [1.03, 3.32, -.33, .54, 0xb790ff], [.25, 3.12, .39, .51, 0xff6590],
    [-.51, 2.69, .15, .47, mint, 'heart'], [.89, 2.50, .2, .44, 0xffd74b, 'star']
  ];
  for (const [x, y, z, r, c, kind] of specs) {
    const pivot = group(cluster);
    balloons.push(pivot);
    const bottom = y - r * 1.06;
    cord(pivot, 0xfff3d4, [[0, .63, 0], [x * .34, .95, z * .3], [x * .86, bottom * .69, z * .9], [x, bottom, z]], .012);
    const balloon = group(pivot, x, y, z);
    balloon.rotation.z = -x * .22;
    if (kind) {
      const toy = charm(balloon, kind, c, 0, 0, 0, r, 1);
      toy.scale.z *= 2.05;
    } else {
      ball(balloon, c, 0, 0, 0, r, r * 1.16, r, 1);
      ball(balloon, 0xfff7e9, -r * .37, r * .48, r * .83, .062, .13, .026).rotation.z = -.48;
    }
    cylinder(balloon, c, 0, -r * 1.1, 0, .064, .122, .014);
  }

  function bunny(parent, x, z, size, turn) {
    const base = group(parent, x, .01, z, 'delivery');
    base.scale.setScalar(size); base.rotation.y = turn;
    contact(base, 0, 0, 0, 1.88, 1.53);
    const toy = group(base), legs = [], ears = [], arms = [];
    ball(toy, white, 0, .55, 0, .508, .59, .452);
    ball(toy, white, 0, 1.231, .028, .705, .595, .591);
    ball(toy, white, 0, .32, -.448, .194);
    for (const side of [-1, 1]) {
      const ear = group(toy, side * .299, 1.92, -.02);
      ears.push(ear);
      ear.rotation.z = -.245 * side;
      ball(ear, white, 0, 0, 0, .185, .505, .159);
      ball(ear, 0xffacc2, 0, .02, .075, .123, .385, .122);
      ball(toy, cocoa, side * .238, 1.249, .579, .051, .067, .039, 1);
      ball(toy, white, side * .238 - .012, 1.268, .614, .011);
      ball(toy, 0xff93ab, side * .373, 1.128, .519, .094, .053, .026).rotation.y = side * .53;
      legs.push(ball(toy, white, side * .336, .215, .336, .234, .218, .255));
      const arm = ball(toy, white, side * .382, .666, .313, .142, .252, .171);
      arm.rotation.z = side * -.52;
      arms.push(arm);
      cord(toy, cocoa, [[0, 1.123, .619], [side * .038, 1.083, .61], [side * .093, 1.115, .608]], .011);
    }
    ball(toy, 0xbb5e6b, 0, 1.154, .619, .044, .033, .024);
    const heart = charm(toy, 'heart', 0xff4576, 0, .615, .487, .346);
    const hat = group(toy, 0, 1.723, .139);
    hat.rotation.z = -.115;
    cylinder(hat, lilac, 0, .309, 0, .255, .618, .008);
    ring(hat, 0xffdc75, 0, .034, 0, .245, .034);
    ball(hat, 0xffcc5e, 0, .634, 0, .102);
    charm(hat, 'star', white, 0, .216, .17, .073);
    return { base, toy, legs, ears, arms, heart };
  }
  const courier = bunny(scene, 0, 0, .75, 0);
  const parcel = present(0, .64, .63, 0xff548b, 0xffdd77, 0, courier.toy);
  bunny(fixed, 1.54, -3.17, .68, 2.87);
  const bouquet = createBouquet({ group, mesh, ball, cord, cylinder, charm });
  const bundle = bouquet.root.clone();
  bundle.userData.action = 'bouquet';
  bundle.position.set(.81, .653, 3.71);
  bundle.scale.setScalar(.391);
  bundle.rotation.set(-.18, -.11, -.11);
  fixed.add(bundle);
  contact(fixed, .81, 0, 3.71, 1.33, .85);

  function daisy(x, z, s, color) {
    const bloom = group(fixed, x, .01, z, 'bouquet');
    bloom.scale.setScalar(s); bloom.rotation.y = (random() - .5) * 2;
    cylinder(bloom, 0x6cc89c, 0, .219, 0, .031, .47);
    ball(bloom, 0x57c794, -.111, .15, 0, .15, .065, .074).rotation.z = -.67;
    ball(bloom, 0x79d9a2, .108, .245, 0, .16, .075, .071).rotation.z = .61;
    const head = group(bloom, 0, .488, 0);
    head.rotation.x = -.31;
    for (let j = 0; j < 6; j++) {
      const a = j * tau / 6;
      ball(head, color, .144 * Math.sin(a), .144 * Math.cos(a), 0, .097, .135, .081).rotation.z = -a;
    }
    ball(head, 0xffb622, 0, 0, .064, .105);
  }
  for (const [x, z] of [[-4.01, 1.12], [4.01, .68], [-2.79, 2.18], [-2.94, -2.82], [1.97, -3.49], [.16, -4.27], [-3.19, -2]]) {
    daisy(x, z, 1.01, white);
    daisy(x + .265, z + .195, .68, 0xff98c2);
    daisy(x - .178, z + .41, .56, cream);
  }
  for (let i = 0; i < 74; i++) {
    const a = tau * random(), r = 2.67 + random() * 1.79;
    const c = [0xff76a9, 0xffc55c, mint, lilac][i % 4];
    const obj = ball(fixed, c, r * Math.cos(a), .028, r * Math.sin(a), .064, .031, .033);
    obj.rotation.y = tau * random();
  }

  // Photo prints use native images behind matching transparent windows in
  // WebGL. This also lets replacement photos work directly from file://.
  const windowMat = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, blending: T.NoBlending, depthWrite: true });
  const backDecoration = [0xff87ac, 0x9884e7, 0x6ac9d5];
  function print(x, z, turn, tilt, index) {
    index = index % window.birthday.photos.length;
    const stand = group(fixed, x, 0, z, 'photo-' + index);
    stand.rotation.y = turn;
    contact(stand, 0, 0, 0, 2.28, 1.06);
    for (const side of [-1, 1]) {
      rod(stand, 0xd68862, [side * .579, 0, .122], [side * .324, 1.85, -.119], .057);
      rod(stand, 0xd68862, [side * .412, 0, -.496], [side * .324, 1.85, -.119], .049);
    }
    const frame = group(stand, 0, 1.22, 0);
    frame.rotation.z = tilt; frame.rotation.x = -.132;
    box(frame, white, 0, 0, 0, 1.703, 1.947, .084, .031);
    const hole = mesh(frame, new T.PlaneGeometry(1.48, 1.48), windowMat, 0, .112, .051);
    hole.renderOrder = 3;
    hole.castShadow = false;
    const img = document.createElement('img');
    img.alt = ''; img.src = 'birthday/photos/' + window.birthday.photos[index].file;
    document.getElementById('prints').appendChild(img);
    cards.push({ hole, img });
    charm(frame, 'heart', pink, 0, -.794, .079, .087);
    const tape = box(frame, backDecoration[index % 3], 0, .962, .076, .611, .194, .027, .011);
    tape.rotation.z = -tilt * .6;
    charm(frame, 'heart', backDecoration[index % 3], 0, 0, -.048, .315);
  }
  print(-3.477, 1.17, .31, .132, 0);
  print(3.41, 1.066, -.28, -.104, 1);
  print(-1.728, -3.949, 3.54, .092, 2);
  print(1.009, -4.427, 2.93, -.118, 3);

  // Tiny satellites around the island.
  const floaters = [];
  for (const [x, y, z, r, shape, color] of [
    [-5.95, 2.39, .03, .49, 'star', 0xffd051], [5.8, 1.61, 1, .278, 'heart', 0xff79ac],
    [-5.99, .48, 2.15, .246, 'heart', pink], [5.78, 3.44, -.1, .274, 'star', gold],
    [-2.19, 4.36, -.79, .19, 'star', 0xffdb5b], [2.2, 3.86, -.72, .185, 'heart', 0xff86b5],
    [1.4, 1, -5.92, .283, 'star', gold], [-.52, 2.3, -6.33, .325, 'heart', pink]
  ]) {
    const toy = charm(scene, shape, color, x, y, z, r, 1);
    if (shape === 'star') toy.userData.action = 'galaxy';
    toy.rotation.z = x * .057;
    floaters.push({ toy, x, y });
  }
  const leftStar = floaters[0].toy;
  const starLight = new T.Sprite(new T.SpriteMaterial({
    map: glowMap, color: 0xffdd86, transparent: true, blending: T.AdditiveBlending, depthWrite: false
  }));
  starLight.position.z = -.45;
  leftStar.add(starLight);
  starLight.scale.setScalar(3.5);
  starLight.material.opacity = .64;
  const halo = ring(leftStar, cream, 0, 0, 0, 1.36, .024);
  halo.rotation.z = .25;
  halo.rotation.x = .35;
  charm(leftStar, 'star', 0xfff1ad, 1.12, .89, 0, .29);
  charm(leftStar, 'star', 0xffd462, -1.04, -.96, 0, .21);
  // Instance repeated shapes together. Keep a hit target per instance so
  // merging the scenery does not discard the individual interactions.
  function batch(root, exclude = []) {
    const buckets = new Map();
    root.updateWorldMatrix(true, true);
    const inv = root.matrixWorld.clone().invert();
    root.traverse(obj => {
      if (!obj.isMesh || obj.material.transparent || obj.isInstancedMesh) return;
      let parent = obj, action;
      while (parent) {
        if (exclude.includes(parent)) return;
        if (!action) action = parent.userData.action;
        parent = parent.parent;
      }
      const key = obj.geometry.uuid + '-' + obj.material.roughness + (obj.material === bulbs ? 'lamp' : '');
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push({ obj, action });
    });
    for (const entries of buckets.values()) {
      if (entries.length < 2) continue;
      const first = entries[0].obj;
      const mat = first.material === bulbs ? bulbs : first.material.clone();
      if (mat !== bulbs) mat.color.set(0xffffff);
      const batch = new T.InstancedMesh(first.geometry, mat, entries.length);
      batch.castShadow = true; batch.receiveShadow = true;
      batch.userData.actions = [];
      entries.forEach(({ obj, action }, i) => {
        batch.setMatrixAt(i, inv.clone().multiply(obj.matrixWorld));
        if (mat !== bulbs) batch.setColorAt(i, obj.material.color);
        batch.userData.actions.push(action);
        obj.removeFromParent();
      });
      root.add(batch);
    }
  }
  // Compute real 3D anchors before InstancedMesh batching discards individual child transforms.
  scene.updateMatrixWorld(true);
  const cakeBox = new T.Box3().setFromObject(cake);
  const cakeCenter = cakeBox.getCenter(new T.Vector3());
  cakeCenter.y = 2.05;
  const bouquetCenter = new T.Box3().setFromObject(bundle).getCenter(new T.Vector3());
  const letterCenter = new T.Box3().setFromObject(pinkGift.gift).getCenter(new T.Vector3());
  const balloonsBox = new T.Box3();
  for (const pivot of balloons) {
    // Skip the string cord (child 0) so center reflects the floating balloon heads.
    if (pivot.children[1]) balloonsBox.expandByObject(pivot.children[1]);
  }
  const balloonsCenter = balloonsBox.isEmpty() ? new T.Vector3(3.75, 3.35, -1.12) : balloonsBox.getCenter(new T.Vector3());
  const anchors = {
    cake: cakeCenter,
    bouquet: bouquetCenter,
    letter: letterCenter,
    balloons: balloonsCenter,
    album: new T.Vector3(-3.2, 2.25, -1.05),
    courierBase: courier.base,
    leftStar
  };

  batch(fixed, flames);
  batch(wheel, cabins);
  for (const cabin of cabins) batch(cabin);
  const pointer = new T.Vector2(), caster = new T.Raycaster();
  let width, height, resized;
  const pointers = new Map();
  let didMove = false, oldGap = 0, downX, downY, pressedAction;
  const clamp = T.MathUtils.clamp;
  const sky = document.querySelector('.sky');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const delivery = setupDelivery({ courier, parcel, scene, group, charm, camera, reduce }, window.birthday);
  const galaxy = document.getElementById('galaxy');
  const tooltip = setupObjectTooltip();
  const cameraTargets = createCameraTargets(anchors);
  const cameraController = new CameraController(camera, {
    reduceMotion: reduce,
    width: canvas.clientWidth,
    height: canvas.clientHeight,
    onModeChange(mode, activeId, settled) {
      if (options.onModeChange) options.onModeChange(mode, activeId, settled, cameraTargets[activeId]);
    },
    onZoomChange(state) {
      document.getElementById('world').classList.toggle('closer', state.isOverview && state.zoomRatio > 1.10);
      const minus = document.querySelector('#minus');
      const plus = document.querySelector('#plus');
      if (minus) minus.disabled = !state.canZoomOut;
      if (plus) plus.disabled = !state.canZoomIn;
    }
  });
  for (const cfg of Object.values(cameraTargets)) cameraController.registerTarget(cfg.id, cfg);

  let fireworks = null;
  function hit(x, y, checkSurface = false) {
    pointer.set(2 * x / width - 1, 1 - 2 * y / height);
    caster.setFromCamera(pointer, camera);
    const hit = caster.intersectObjects(scene.children, true).find(({ object }) => {
      if (object.isSprite || object.material === shadowMat) return false;
      // Three's raycaster also visits hidden meshes, including the courier's parcel.
      for (let p = object; p; p = p.parent) if (!p.visible) return false;
      return true;
    });
    if (checkSurface) return !!hit;
    if (!hit) return;
    let obj = hit.object;
    if (obj.isInstancedMesh) return obj.userData.actions[hit.instanceId];
    while (obj) {
      if (obj.userData.action) return obj.userData.action;
      obj = obj.parent;
    }
  }
  function resize() {
    resized = true;
    width = canvas.clientWidth; height = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.85, Math.sqrt(3200000 / (width * height))));
    renderer.setSize(width, height, false);
    cameraController.resize(width, height);
    floaters.forEach(({ toy, x }) => {
      const narrow = width <= 750 && height > width;
      toy.position.x = narrow ? x * .88 : x;
      toy.visible = !narrow || Math.abs(x) < 5.9 || toy === leftStar;
    });
  }
  window.addEventListener('resize', resize);
  resize();
  function changeZoom(factor) {
    cameraController.handleZoom(factor);
  }
  function reset() {
    cameraController.resetOverview();
  }
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    changeZoom(Math.exp(-clamp(e.deltaY, -115, 115) * .00145));
  }, { passive: false });
  function gap() {
    const [a, b] = Array.from(pointers.values());
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    tooltip.hide();
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    downX = e.clientX; downY = e.clientY;
    didMove = pointers.size > 1;
    if (didMove) oldGap = gap();
    if (fireworks) {
      pressedAction = null;
      if (didMove) fireworks.cancel();
      else if (!hit(e.clientX,e.clientY,true)) fireworks.press(e);
      return;
    }
    // Capture the moving character before it hops away from the finger.
    pressedAction = didMove ? null : hit(e.clientX, e.clientY);
  });
  let lastHover = 0;
  canvas.addEventListener('pointermove', e => {
    const p = pointers.get(e.pointerId);
    if (!p) {
      if (!fireworks && e.pointerType === 'mouse' && e.timeStamp - lastHover > 70) {
        const hitAction = hit(e.clientX, e.clientY);
        canvas.toggleAttribute('data-hit', !!hitAction);
        tooltip.update(hitAction, e.clientX, e.clientY);
        lastHover = e.timeStamp;
      }
      return;
    }
    tooltip.hide();
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (pointers.size > 1) {
      const next = gap();
      if (oldGap > 0) changeZoom(next / oldGap);
      oldGap = next;
    } else {
      if (Math.hypot(p.x - downX, p.y - downY) > 5) didMove = true;
      if (!didMove) return;
      fireworks?.cancel();
      cameraController.handleDrag(dx, dy);
    }
  });
  canvas.addEventListener('pointerleave', () => { tooltip.hide(); });
  canvas.addEventListener('pointerup', e => {
    pointers.delete(e.pointerId);
    if (fireworks && !didMove && !pointers.size) fireworks.release(e);
  });
  canvas.addEventListener('pointercancel', () => fireworks?.cancel());
  // A touch generates a click after pointerup. Wait for it so the tap cannot
  // also click the backdrop of the dialog it just opened.
  canvas.addEventListener('click', () => {
    if (fireworks || didMove || pointers.size) return;
    const action = pressedAction;
    pressedAction = null;
    if (action) onSelect(action);
  });
  canvas.addEventListener('lostpointercapture', e => {
    if (pointers.delete(e.pointerId)) fireworks?.cancel();
  });
  canvas.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') cameraController.handleDrag(-48, 0);
    else if (e.key === 'ArrowRight') cameraController.handleDrag(48, 0);
    else if (e.key === 'ArrowUp') cameraController.handleDrag(0, 25);
    else if (e.key === 'ArrowDown') cameraController.handleDrag(0, -25);
    else if (e.key === 'Home' && !fireworks) reset();
    else return;
    e.preventDefault();
  });
  const ndcToScreen = new T.Matrix4(), imageProjection = new T.Matrix4();
  const pixelToPlane = new T.Matrix4().set(1.49 / 300, 0, 0, -.745, 0, -1.49 / 300, 0, .745, 0, 0, 1, 0, 0, 0, 0, 1);
  function updatePrints() {
    ndcToScreen.set(width / 2, 0, 0, width / 2, 0, -height / 2, 0, height / 2, 0, 0, 1, 0, 0, 0, 0, 1);
    for (const { hole, img } of cards) {
      imageProjection.copy(ndcToScreen).multiply(camera.projectionMatrix)
        .multiply(camera.matrixWorldInverse).multiply(hole.matrixWorld).multiply(pixelToPlane);
      img.style.transform = 'matrix3d(' + imageProjection.elements.join(',') + ')';
    }
  }
  let time = 0, last = performance.now(), lit = true, nightMode = false, lastShadow = 0, night = 0;
  renderer.shadowMap.autoUpdate = false;
  function render(now) {
    requestAnimationFrame(render);
    // Pause the island after the camera has climbed out of view.
    const flying = galaxy.open && cameraController.isTakingOff && !reduce.matches;
    if (!resized && !flying && document.querySelector('dialog[open]:not(#delivery)')) return;
    resized = false;
    const dt = clamp((now - last) / 1000, 0, .07);
    last = now;
    if (!reduce.matches) time += dt;
    delivery.animate(now, dt);
    if (!delivery.active()) cameraController.update(dt, now);
    sky.style.translate = (-Math.sin(cameraController.azimuth) * 2) + '% ' + ((cameraController.polarAngle - .33) * 3) + '%';
    night += ((nightMode ? 1 : 0) - night) * (reduce.matches ? 1 : 1 - Math.exp(-3 * dt));
    hemi.intensity = 1.61 - .59 * night;
    sun.intensity = 1.91 - .56 * night;
    fill.intensity = .58 + .34 * night;
    rim.color.setRGB(1, .716 - .41 * night, .616 + .35 * night);
    bulbs.emissiveIntensity = night * (1.01 + .42 * Math.cos(time * 4));
    wheel.rotation.z = time * .15;
    cabins.forEach(cabin => cabin.rotation.z = -wheel.rotation.z);
    balloons.forEach((pivot, i) => {
      pivot.rotation.z = Math.sin(time * .96 + i * .84) * .045;
      pivot.position.y = Math.sin(time * 1.36 + i * .83) * .061;
    });
    floaters.forEach(({ toy, y }, i) => {
      toy.position.y = y + Math.sin(time * 1.4 + i) * .118;
      toy.rotation.y = cameraController.azimuth + Math.sin(time + i) * .37;
    });
    flames.forEach((flame, i) => {
      flame.visible = lit;
      flame.scale.y = 1 + .083 * Math.sin(time * 7 + i * 2);
      flame.rotation.z = .145 * Math.sin(time * 6 + i);
    });
    fireworks?.frame(now);
    fireworkLights.forEach((entry,i)=>{
      entry.pulse=Math.max(0,entry.pulse-dt*2.1);
      entry.light.intensity=entry.pulse*(i===0?2.2:1.45);
      entry.light.position.y=7+Math.sin(time*2+i)*.35;
    });
    if (!lastShadow || now - lastShadow > 150) {
      renderer.shadowMap.needsUpdate = true;
      lastShadow = now;
    }
    renderer.render(scene, camera);
    updatePrints();
  }
  render(performance.now());
  return {
    changeZoom, bouquet, delivery, cameraController, cameraTargets,
    takeOff() { cameraController.startTakeOff(); },
    setLit(value) { lit = value; },
    setNight(value) { nightMode = value; },
    setFireworks(controller) {
      fireworks = controller;
      tooltip.hide();
      canvas.removeAttribute('data-hit');
      for (const entry of fireworkLights) entry.pulse = entry.light.intensity = 0;
    },
    flashFirework(color, x = .5, intensity = 1) {
      fireworkLights.forEach((entry,i) => {
        entry.light.color.set(color);
        entry.pulse = intensity * (1 - Math.abs(x - i/2)*.7);
        entry.light.position.set((i-1)*5.5, 7, 3+i);
      });
    },
  };
}
