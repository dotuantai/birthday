'use strict';

function setupControlPanel({
  onFocus,
  onAction,
  onToggleTheme,
  onToggleFullscreen,
  onToggleMusic,
  onVolumeChange,
  onToggleMute,
  onPanelLayout
}) {
  const PANEL_ICONS = {
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>',
    mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="3.5"/><path d="m3.5 7.5 8.5 5.5 8.5-5.5"/>',
    flower: '<path d="M12 6.5a2.6 2.6 0 1 0-4.4 2.7 2.6 2.6 0 1 0 .9 4.4 2.6 2.6 0 1 0 4.5.8 2.6 2.6 0 1 0 3.6-3.6 2.6 2.6 0 1 0-4.6-4.3Z"/><circle cx="12" cy="10.2" r="2.1" fill="#ffcf67" stroke="none"/><path d="M12.5 14.5q0 4.5 3.5 6.5"/>',
    cake: '<path d="M5 14h14v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5Z"/><path d="M7 10h10v4H7z"/><path d="M12 6v4"/><path d="M12 3c1.2 1.2 1.2 2.4 0 3-1.2-.6-1.2-1.8 0-3Z" fill="#ff9e44" stroke="none"/>',
    balloon: '<path d="M18 8.5c0 4-2.8 8-6 8s-6-4-6-8a6 6 0 0 1 12 0Z"/><path d="m12 16.5-1 1.8h2L12 16.5c-.8 2.4 2.2 2.6.8 5"/>',
    photo: '<rect x="3.5" y="4" width="17" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.4"/><path d="m4.5 17.5 3.8-3.8a1.8 1.8 0 0 1 2.6 0l1 1 3.6-4.2a1.8 1.8 0 0 1 2.7 0l1.8 2"/>',
    rabbit: '<path d="M8.5 10.5c-1-3.8-.3-6.8 1-7.2 1.3-.3 2.4 2.5 2.5 6"/><path d="M15.5 10.5c1-3.8.3-6.8-1-7.2-1.3-.3-2.4 2.5-2.5 6"/><circle cx="12" cy="14.5" r="5.5"/><circle cx="10" cy="14" r=".7" fill="currentColor" stroke="none"/><circle cx="14" cy="14" r=".7" fill="currentColor" stroke="none"/>',
    star: '<path d="m12 2.8 2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.9-5.4 2.9 1-6-4.3-4.2 6-.9Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4"/>',
    moon: '<path d="M20.2 14.5A8 8 0 0 1 9.5 3.8a8.5 8.5 0 1 0 10.7 10.7Z"/>',
    expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
    chevronUp: '<path d="m6 15 6-6 6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    play: '<path d="M7 5.5v13l11-6.5Z"/>',
    pause: '<path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/>',
    volumeOn: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7m2.8-9.8a9 9 0 0 1 0 12.6"/>',
    volumeOff: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6m0-6 6 6"/>',
    fireworks: '<path d="M12 22v-7"/><circle cx="12" cy="8" r="1.8" fill="#ffd86b"/><path d="M12 3v2m4.5-1-1.5 1.5M16.5 12l-1.5-1.5M7.5 12l1.5-1.5M7.5 4l1.5 1.5"/>'
  };

  const svg = (name) => `<svg aria-hidden="true" viewBox="0 0 24 24">${PANEL_ICONS[name]}</svg>`;

  const NAV_ITEMS = [
    { id: 'overview', label: 'Toàn cảnh', icon: 'globe', color: '#45a3d8' },
    { id: 'letter', label: 'Lời chúc', icon: 'mail', color: '#eb6397' },
    { id: 'bouquet', label: 'Bó hoa', icon: 'flower', color: '#58b78f' },
    { id: 'cake', label: 'Bánh', icon: 'cake', color: '#f38c5c' },
    { id: 'balloons', label: 'Bóng bay', icon: 'balloon', color: '#4ab0df' },
    { id: 'album', label: 'Album', icon: 'photo', color: '#8d73e3' },
    { id: 'rabbit', label: 'Thỏ', icon: 'rabbit', color: '#e56f9e' },
    { id: 'galaxy', label: 'Sao', icon: 'star', color: '#e7a129' },
    { id: 'fireworks', label: 'Pháo hoa', icon: 'fireworks', color: '#f05f93' }
  ];

  const panel = document.createElement('aside');
  panel.id = 'hudPanel';
  panel.setAttribute('aria-label', 'Bảng điều khiển 3D');

  const utils = document.createElement('div');
  utils.className = 'hud-utils';

  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.id = 'hudThemeBtn';
  themeBtn.className = 'hud-util-btn';
  themeBtn.setAttribute('aria-pressed', 'false');
  themeBtn.innerHTML = `${svg('sun')}<span>Ban ngày</span>`;
  themeBtn.onclick = () => onToggleTheme();

  const fullBtn = document.createElement('button');
  fullBtn.type = 'button';
  fullBtn.id = 'hudFullBtn';
  fullBtn.className = 'hud-util-btn icon-only';
  fullBtn.setAttribute('aria-label', 'Toàn màn hình');
  fullBtn.title = 'Toàn màn hình';
  fullBtn.innerHTML = svg('expand');
  if (!document.fullscreenEnabled) fullBtn.style.display = 'none';
  fullBtn.onclick = () => onToggleFullscreen();

  const collapseBtn = document.createElement('button');
  collapseBtn.type = 'button';
  collapseBtn.id = 'hudCollapseBtn';
  collapseBtn.className = 'hud-util-btn';
  collapseBtn.setAttribute('aria-expanded', 'true');
  collapseBtn.innerHTML = `${svg('chevronUp')}<span>Thu gọn</span>`;

  utils.append(themeBtn, fullBtn, collapseBtn);

  const card = document.createElement('div');
  card.className = 'hud-card';

  const grid = document.createElement('div');
  grid.className = 'hud-grid';
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', 'Chọn góc nhìn 3D');

  const navButtons = new Map();
  for (const item of NAV_ITEMS) {
    if (item.id === 'fireworks' && !window.birthday.fireworks?.enabled) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hud-nav-btn' + (item.id === 'overview' ? ' active' : '');
    btn.dataset.target = item.id;
    btn.title = item.label;
    btn.style.setProperty('--icon-color', item.color);
    btn.setAttribute('aria-pressed', item.id === 'overview' ? 'true' : 'false');
    btn.innerHTML = `${svg(item.icon)}<span>${item.label}</span>`;
    btn.onclick = () => {
      if (item.id === 'fireworks' || item.id === 'galaxy') onAction(item.id);
      else onFocus(item.id);
      if (window.innerWidth <= 480 && item.id !== 'overview' && item.id !== 'fireworks') {
        setCollapsed(true);
      }
    };
    navButtons.set(item.id, btn);
    grid.append(btn);
  }

  const divider = document.createElement('div');
  divider.className = 'hud-divider';

  const musicRow = document.createElement('div');
  musicRow.className = 'hud-music';

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.id = 'hudPlayBtn';
  playBtn.className = 'hud-play-btn';
  playBtn.setAttribute('aria-label', 'Bật nhạc');
  playBtn.setAttribute('aria-pressed', 'false');
  playBtn.title = 'Bật / Tắt nhạc';
  playBtn.innerHTML = svg('play');
  playBtn.onclick = () => onToggleMusic();

  const eq = document.createElement('span');
  eq.className = 'equalizer';
  eq.setAttribute('aria-hidden', 'true');
  eq.innerHTML = '<i></i><i></i><i></i><i></i>';

  const track = document.createElement('span');
  track.className = 'hud-track';
  track.textContent = 'Happy Birthday';

  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.id = 'hudMuteBtn';
  muteBtn.className = 'hud-mute-btn';
  muteBtn.setAttribute('aria-label', 'Tắt tiếng');
  muteBtn.title = 'Bật / Tắt tiếng';
  muteBtn.innerHTML = svg('volumeOn');
  muteBtn.onclick = () => onToggleMute();

  const volumeSlider = document.createElement('input');
  volumeSlider.type = 'range';
  volumeSlider.id = 'hudVolume';
  volumeSlider.className = 'hud-volume';
  volumeSlider.min = '0';
  volumeSlider.max = '1';
  volumeSlider.step = '0.02';
  volumeSlider.value = '0.85';
  volumeSlider.setAttribute('aria-label', 'Âm lượng');
  volumeSlider.oninput = () => onVolumeChange(Number(volumeSlider.value));

  musicRow.append(playBtn, eq, track, muteBtn, volumeSlider);
  card.append(grid, divider, musicRow);
  panel.append(utils, card);

  const actionBtn = document.createElement('button');
  actionBtn.type = 'button';
  actionBtn.id = 'focusActionBtn';
  actionBtn.hidden = true;
  let currentActionEvent = null;
  actionBtn.onclick = () => {
    if (currentActionEvent) onAction(currentActionEvent);
  };

  document.body.append(panel, actionBtn);

  let collapsed = false;
  function notifyLayout() {
    requestAnimationFrame(() => {
      const rect = panel.getBoundingClientRect();
      onPanelLayout(collapsed ? utils.getBoundingClientRect().bottom + 8 : rect.bottom + 8);
    });
  }

  function setCollapsed(next) {
    collapsed = Boolean(next);
    panel.classList.toggle('collapsed', collapsed);
    card.inert = collapsed;
    card.setAttribute('aria-hidden', String(collapsed));
    for (const btn of navButtons.values()) btn.tabIndex = collapsed ? -1 : 0;
    playBtn.tabIndex = collapsed ? -1 : 0;
    muteBtn.tabIndex = collapsed ? -1 : 0;
    volumeSlider.tabIndex = collapsed ? -1 : 0;
    collapseBtn.setAttribute('aria-expanded', String(!collapsed));
    collapseBtn.innerHTML = collapsed
      ? `${svg('chevronDown')}<span>Mở rộng</span>`
      : `${svg('chevronUp')}<span>Thu gọn</span>`;
    notifyLayout();
  }

  collapseBtn.onclick = () => setCollapsed(!collapsed);
  if (window.innerWidth <= 480 || window.innerHeight <= 480) {
    setCollapsed(true);
  } else {
    notifyLayout();
  }
  window.addEventListener('resize', notifyLayout);

  function hideAction() {
    actionBtn.classList.remove('visible');
    actionBtn.hidden = true;
    actionBtn.tabIndex = -1;
    currentActionEvent = null;
  }

  return {
    hideAction,
    isCollapsed(){return collapsed},
    setCollapsed,
    setActive(id) {
      for (const [key, btn] of navButtons.entries()) {
        const active = key === id;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
    },
    setAction(cfg, candlesLit) {
      if (!cfg?.event) return hideAction();
      currentActionEvent = cfg.event;
      let emoji = cfg.actionEmoji || '';
      let label = cfg.actionLabel || '';
      if (cfg.id === 'cake') {
        emoji = candlesLit ? '🔥' : '🕯️';
        label = candlesLit ? 'Thổi nến' : 'Thắp nến';
      }
      actionBtn.textContent = `${emoji} ${label}`.trim();
      actionBtn.hidden = false;
      actionBtn.removeAttribute('tabindex');
      actionBtn.classList.add('visible');
    },
    setNight(isNight) {
      themeBtn.setAttribute('aria-pressed', String(isNight));
      themeBtn.innerHTML = isNight
        ? `${svg('moon')}<span>Ban đêm</span>`
        : `${svg('sun')}<span>Ban ngày</span>`;
    },
    setMusicPlaying(playing) {
      playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.setAttribute('aria-label', playing ? 'Tạm dừng nhạc' : 'Bật nhạc');
      playBtn.innerHTML = svg(playing ? 'pause' : 'play');
      musicRow.setAttribute('aria-pressed', String(playing));
    },
    setMuted(muted, volume) {
      muteBtn.innerHTML = svg(muted || volume === 0 ? 'volumeOff' : 'volumeOn');
      muteBtn.setAttribute('aria-label',muted||volume===0?'Bật tiếng':'Tắt tiếng');
      volumeSlider.value = String(muted ? 0 : volume);
    }
  };
}
