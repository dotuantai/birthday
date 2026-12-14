'use strict';

function setupDelivery({ courier, parcel, scene, group, charm, camera, reduce }, details) {
  const el = id => document.getElementById(id);
  const dialog = el('delivery'), open = el('openParcel'), ticket = el('giftTicket');
  const { base, toy, legs, ears, arms, heart } = courier;
  const { gift, lid } = parcel;
  const { smoothstep, clamp } = THREE.MathUtils;
  const tau = Math.PI * 2, lapSeconds = 14, hopsPerLap = 26, radius = 5.05;
  const sparkleGroup = group(scene);
  const sparkles = Array.from({ length: 18 }, (_, i) => {
    const star = charm(sparkleGroup, i % 3 ? 'star' : 'heart', [0xff769e, 0xffd25b, 0xfff0ae][i % 3], 0, 0, 0, .10);
    star.raycast = () => { };
    return star;
  });
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(80, 80),
    new THREE.MeshBasicMaterial({ color: 0x382050, transparent: true, opacity: .64, depthWrite: false }));
  veil.position.z = 4.27;
  veil.renderOrder = 5;
  scene.add(veil);
  sparkleGroup.visible = veil.visible = false;
  heart.visible = false;
  gift.position.y = .253;
  gift.userData.action = 'delivery';
  for (const arm of arms) {
    arm.rotation.x = -.34;
    arm.position.z = .493;
  }

  let lap = 0, unboxed = null;
  el('deliveryTitle').textContent = 'Có quà cho ' + details.name + '!';
  el('ticketName').textContent = 'Phiếu quà tặng ' + details.name;
  el('ticketGift').textContent = details.delivery.gift;
  el('ticketNote').textContent = details.delivery.note;

  function openDelivery() {
    unboxed = null;
    open.hidden = false;
    ticket.hidden = true;
    document.body.classList.add('delivering');
    dialog.showModal();
  }
  open.onclick = () => {
    if (unboxed !== null) return;
    unboxed = performance.now();
    open.hidden = true;
  };
  dialog.addEventListener('click', e => {
    if (unboxed !== null || e.target !== dialog) return;
    const extent = Math.min(dialog.clientHeight / 4.8, dialog.clientWidth / 3.2);
    if (Math.abs(e.clientX - dialog.clientWidth / 2) < extent * .65 &&
      Math.abs(e.clientY - dialog.clientHeight / 2 - extent * .55) < extent * .63) open.click();
  });
  el('acceptGift').onclick = () => dialog.close();
  dialog.addEventListener('close', () => document.body.classList.remove('delivering'));

  function pose(hop, stride) {
    toy.position.y = hop;
    toy.rotation.x = hop * .12;
    toy.scale.y = 1 + .055 * hop;
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1;
      ears[i].rotation.z = -side * (.245 + .18 * hop);
      ears[i].rotation.x = -.36 * hop;
      legs[i].position.z = .336 + side * .16 * stride;
      legs[i].rotation.x = side * .55 * stride;
    }
  }

  // The courier follows the rim in world space, independently of the orbit camera.
  function run(dt) {
    if (!reduce.matches) lap = (lap + dt / lapSeconds) % 1;
    const angle = lap * tau - .65;
    const step = lap * hopsPerLap;
    const flight = clamp((step % 1 - .1) / .82, 0, 1);
    const hop = reduce.matches ? 0 : .335 * 4 * flight * (1 - flight);
    base.position.set(radius * Math.sin(angle), .012, radius * Math.cos(angle));
    base.rotation.y = angle + 1.23;
    base.scale.setScalar(.75);
    pose(hop, reduce.matches ? 0 : Math.sin(step * Math.PI));
    sparkleGroup.visible = !reduce.matches;
    if (!sparkleGroup.visible) return;
    sparkles.forEach((star, i) => {
      const u = (i + 1) / sparkles.length;
      const a = angle - .07 - u * .49;
      const r = radius + .12 * Math.cos(i * 7);
      star.position.set(r * Math.sin(a), .27 + .19 * Math.sin(i * 3 + step * 2), r * Math.cos(a));
      star.scale.setScalar(.09 * (1 - u));
      star.rotation.set(0, a, angle * 6 + i);
    });
  }

  function showParcel(now, opening) {
    base.position.set(0, .01, 4.98);
    base.rotation.y = 0;
    base.scale.setScalar(1.06);
    pose(0, 0);
    const height = Math.max(4.8, 3.2 / camera.aspect);
    camera.position.set(0, 1.18 + 24 * Math.sin(.175), 4.95 + 24 * Math.cos(.175));
    camera.lookAt(0, 1.18, 4.95);
    camera.fov = 2 * Math.atan(height / 48) * 180 / Math.PI;
    camera.updateProjectionMatrix();

    sparkleGroup.visible = opening > 0 && opening < 1;
    if (sparkleGroup.visible) sparkles.forEach((star, i) => {
      const a = tau * i / sparkles.length;
      const spread = (i % 2 ? 1.75 : 1.25) * opening;
      star.position.set(spread * Math.cos(a), .85 + opening * 2.3 - 1.5 * opening ** 2 + spread * Math.sin(a), 5.95 + .48 * Math.cos(a * 3));
      star.scale.setScalar(.145 * Math.sin(Math.PI * opening));
      star.rotation.set(0, 0, now * .004 + i);
    });
    if (opening === 1 && ticket.hidden) {
      ticket.hidden = false;
      el('acceptGift').focus({ preventScroll: true });
    }
  }

  function animate(now, dt) {
    const opening = !dialog.open || unboxed === null ? 0 : reduce.matches ? 1 : clamp((now - unboxed) / 1060, 0, 1);
    veil.visible = dialog.open;
    lid.position.set(1.58 * opening, 3.1 * opening, 1.72 * opening);
    lid.rotation.z = -2.45 * opening;
    lid.scale.setScalar(1 - smoothstep(opening, .28, .82));
    lid.visible = opening < .82;
    if (dialog.open) showParcel(now, opening);
    else run(dt);
  }
  return { active: () => dialog.open, open: openDelivery, animate };
}
