'use strict';

function setupObjectTooltip() {
  const TOOLTIP_DATA = {
    cake: { title: '🎂 Bánh kem 3 tầng', desc: 'Chạm để thổi nến hoặc thắp sáng lại.' },
    letter: { title: '💌 Hộp quà lời chúc', desc: 'Mở lá thư sinh nhật dành riêng cho cậu.' },
    bouquet: { title: '💐 Bó hoa tươi', desc: 'Chạm từng bông hoa để đọc lời nhắn.' },
    balloons: { title: '🎈 Chùm bóng bay', desc: 'Chơi mini game gom 6 ngôi sao mở thiệp!' },
    album: { title: '📷 Vòng đu quay kỷ niệm', desc: 'Xem lại album những khoảnh khắc đáng nhớ.' },
    delivery: { title: '🐰 Thỏ giao quà', desc: 'Có một món quà nhỏ đang chờ cậu đấy!' },
    galaxy: { title: '🌌 Ngân hà kỷ niệm', desc: 'Bay vào dải ngân hà & bánh ASCII 3D.' }
  };

  const el = document.createElement('div');
  el.id = 'objectTooltip';
  el.setAttribute('role', 'tooltip');
  el.innerHTML = '<strong></strong><span></span>';
  document.body.append(el);

  const titleEl = el.querySelector('strong');
  const descEl = el.querySelector('span');

  let currentKey = null;
  let timer = null;
  let lastX = 0;
  let lastY = 0;

  function resolveKey(action) {
    if (!action) return null;
    if (action.startsWith('photo-')) return 'album';
    return TOOLTIP_DATA[action] ? action : null;
  }

  function positionAt(x, y) {
    const pad = 12;
    const rect = el.getBoundingClientRect();
    const w = rect.width || 200;
    const h = rect.height || 58;
    const left = Math.min(window.innerWidth - w - pad, Math.max(pad, x + 16));
    const top = y - h - 14 >= pad ? y - h - 14 : Math.min(window.innerHeight - h - pad, y + 18);
    el.style.left = left + 'px';
    el.style.top = top + 'px';
  }

  function hide() {
    clearTimeout(timer);
    timer = null;
    currentKey = null;
    el.classList.remove('visible');
  }

  function update(action, x, y) {
    const key = resolveKey(action);
    lastX = x;
    lastY = y;

    if (!key) {
      if (currentKey !== null || timer !== null) hide();
      return;
    }

    if (key === currentKey) {
      if (el.classList.contains('visible')) positionAt(x, y);
      return;
    }

    clearTimeout(timer);
    currentKey = key;
    const info = TOOLTIP_DATA[key];
    el.classList.remove('visible');
    timer = setTimeout(() => {
      if (currentKey !== key) return;
      titleEl.textContent = info.title;
      descEl.textContent = info.desc;
      positionAt(lastX, lastY);
      el.classList.add('visible');
    }, 200);
  }

  return { update, hide };
}
