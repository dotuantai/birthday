'use strict';

function setupBouquet(island, details) {
  const byId = id => document.getElementById(id);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const bouquet = byId('bouquet');
  const { root, heads, unfold } = island.bouquet;
  const opened = new Set();
  const growth = heads.map(() => 0);
  const bloomAt = heads.map(() => 0);
  const flowerWords = byId('flowerWords');
  const allButton = byId('bloomAll');
  const stage = byId('flowers');
  const flowerScene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.18, 2.18, 2.54, -1.82, .1, 20);
  const lamp = new THREE.DirectionalLight(0xfff2df, 2.24);
  let renderer, frame, lastTime;
  lamp.position.set(-3, 6, 7);
  camera.position.z = 8;
  flowerScene.add(root, lamp, new THREE.HemisphereLight(0xfffaff, 0xffc6d6, 1.91));
  byId('bouquetTitle').textContent = 'Hoa tặng ' + details.name;

  const bloomLabel = allButton.textContent;
  function showFlower(index, delay = 0) {
    bloomAt[index] = performance.now() + delay;
    opened.add(index);
    flowerWords.textContent = details.flowers[index];
    targets[index].setAttribute('aria-pressed', 'true');
    allButton.textContent = opened.size === heads.length ? 'Ngắm lại từ đầu' : bloomLabel;
  }
  const targets = heads.map(({ head }, index) => {
    const target = document.createElement('button');
    target.className = 'petalHit';
    target.setAttribute('aria-label', 'Bông hoa thứ ' + (index + 1));
    target.style.left = (head.position.x - camera.left) / (camera.right - camera.left) * 100 + '%';
    target.style.top = (camera.top - head.position.y) / (camera.top - camera.bottom) * 100 + '%';
    target.onclick = () => showFlower(index);
    stage.appendChild(target);
    return target;
  });
  function resetFlowers() {
    opened.clear();
    targets.forEach(button => button.setAttribute('aria-pressed', 'false'));
    flowerWords.textContent = 'Chạm vào từng bông hoa để mở một lời nhắn.';
    allButton.textContent = bloomLabel;
  }
  resetFlowers();
  allButton.onclick = () => {
    if (opened.size === heads.length) {
      resetFlowers();
    } else {
      heads.forEach((_, index) => showFlower(index, index * 105));
      flowerWords.textContent = details.bouquetMessage.replaceAll('{name}', details.name);
    }
  };
  function resizeFlowers() {
    if (bouquet.open) renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  }
  function renderFlowers(now) {
    const delta = Math.min(.07, (now - lastTime) / 1000);
    lastTime = now;
    heads.forEach(({ head }, index) => {
      const end = opened.has(index) ? 1 : 0;
      if (!end || now >= bloomAt[index] || reduceMotion.matches) {
        growth[index] += (end - growth[index]) * (reduceMotion.matches ? 1 : 1 - Math.exp(-6 * delta));
      }
      unfold(index, growth[index]);
      head.rotation.z = reduceMotion.matches ? 0 : .055 * Math.sin(.0017 * now + index);
    });
    renderer.render(flowerScene, camera);
    frame = requestAnimationFrame(renderFlowers);
  }
  function openBouquet() {
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ canvas: byId('flowerCanvas'), alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    }
    bouquet.showModal();
    resizeFlowers();
    lastTime = performance.now();
    renderFlowers(lastTime);
  }
  window.addEventListener('resize', resizeFlowers);
  bouquet.addEventListener('close', () => cancelAnimationFrame(frame));
  return { open: openBouquet };
}
