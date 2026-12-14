'use strict';

function setupBalloons(details) {
  const byId = id => document.getElementById(id);
  const dialog = byId('balloons');
  const field = byId('balloonField');
  const stars = byId('collectedStars');
  const status = byId('balloonStatus');
  const prize = byId('balloonPrize');
  const card = byId('birthdayCard');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const palette = [
    ['hồng', '#ffc4da', '#ff659b', '#dd4085'],
    ['vàng', '#fff6ae', '#ffbf36', '#f79321'],
    ['tím', '#ebd3ff', '#b990ff', '#875dcc'],
    ['xanh lá', '#baffed', '#48d9b8', '#1caf9a'],
    ['xanh da trời', '#c2f7ff', '#65cdff', '#388adf'],
    ['cam', '#ffddae', '#ff8a70', '#e85a76']
  ];
  const buttons = [];
  let count = 0;

  palette.forEach(([name], index) => {
    const star = document.createElement('span');
    star.textContent = '★';
    stars.append(star);
    const button = document.createElement('button');
    button.className = 'popBalloon';
    button.setAttribute('aria-label', 'Bóng màu ' + name);
    button.style.setProperty('--delay', (-.73 * index) + 's');
    const balloon = document.createElement('canvas');
    balloon.width = 300;
    balloon.height = 438;
    balloon.setAttribute('aria-hidden', 'true');
    const ctx = balloon.getContext('2d');
    ctx.scale(1.5, 1.5);
    stroke(ctx, 'M100 207 C61 239 120 253 89 287', '#9875a0', 2.6);
    paintBalloon(ctx, index);
    button.append(balloon);
    button.onclick = () => {
      if (button.disabled) return;
      button.disabled = true;
      stars.children[count++].classList.add('earned');
      status.textContent = 'Đã gom ' + count + ' trên 6 ngôi sao.';
      if (count === palette.length) {
        setTimeout(revealCard, motion.matches ? 680 : 0);
      }
    };
    buttons.push(button);
    field.append(button);
  });

  function openBalloons() { dialog.showModal(); }
  byId('replayBalloons').onclick = () => {
    count = 0;
    buttons.forEach(button => button.disabled = false);
    for (const star of stars.children) star.classList.remove('earned');
    prize.hidden = true;
    byId('balloonGame').hidden = false;
    byId('balloonsTitle').textContent = 'Thả bóng bay';
    status.textContent = '';
    buttons[0].focus({ preventScroll: true });
  };
  byId('saveCard').onclick = () => {
    const link = document.createElement('a');
    link.href = card.toDataURL('image/png');
    link.download = 'Happy Birthday ' + details.name + '.png';
    link.click();
  };
  async function revealCard() {
    await document.fonts.ready;
    drawCard();
    byId('balloonGame').hidden = true;
    prize.hidden = false;
    byId('balloonsTitle').textContent = 'Thiệp tặng ' + details.name;
    status.textContent = 'Đã mở thiệp sinh nhật. Bạn có thể tải thiệp về máy.';
    if (dialog.open) byId('saveCard').focus({ preventScroll: true });
  }

  // The game and the printable card share the same six balloon illustrations.
  function oval(ctx, x, y, rx, ry, color, angle = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  function stroke(ctx, path, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke(new Path2D(path));
  }
  function paintBalloon(ctx, index) {
    const [, light, mid, dark] = palette[index];
    const ink = '#582f51';
    ctx.fillStyle = dark;
    ctx.fill(new Path2D('M100 196 L111 217 Q99 222 89 217Z'));
    const fill = ctx.createRadialGradient(64, 51, 4, 89, 88, 119);
    fill.addColorStop(0, light);
    fill.addColorStop(.72, mid);
    fill.addColorStop(.93, dark);
    fill.addColorStop(1, mid);
    ctx.fillStyle = fill;
    ctx.fill(new Path2D('M100 6 C235 6 200 198 100 207 C0 198 -35 6 100 6Z'));
    oval(ctx, 55, 44, 9, 22, '#ffffffb8', .77);
    oval(ctx, 82, 25, 5, 4, '#ffffffd9');
    stroke(ctx, 'M163 144 Q153 164 137 175', '#ffffff69', 6);
    for (const x of [71, 129]) {
      oval(ctx, x < 100 ? 55 : 145, 129, 13, 7.5, '#fa52868a');
      if (index % 3 === 1 || (index % 3 === 2 && x > 100)) {
        stroke(ctx, 'M' + (x - 9) + ' 116 q9 -15 18 0', ink, 6);
      } else {
        oval(ctx, x, 112, 6, 9, ink);
        oval(ctx, x - 1, 109, 2.1, 2.5, 'white');
      }
    }
    if (index % 3 === 1) {
      ctx.fillStyle = ink;
      ctx.fill(new Path2D('M88 122 h24 C111 145 89 145 88 122'));
      oval(ctx, 100, 134, 7, 3.7, '#ff91b9');
    } else {
      stroke(ctx, 'M90 123 q10 14 20 0', ink, 5);
    }
  }

  // Draw the card locally so it also works offline.
  function drawCard() {
    const ctx = card.getContext('2d');
    const message = details.cardMessage.replaceAll('{name}', details.name);
    card.setAttribute('aria-label', 'Happy Birthday, ' + details.name + '! ' + message);
    const sky = ctx.createLinearGradient(0, 0, 0, 1350);
    sky.addColorStop(0, '#9084ee');
    sky.addColorStop(.54, '#ffb4da');
    sky.addColorStop(.82, '#ffe4bc');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1080, 1350);
    for (let i = 1; i <= 52; i++) {
      const x = (i * 257) % 1080, y = (i * 141) % 1010;
      if (y < 180 || x < 40 || x > 1040) continue;
      const r = 2 + i % 4;
      oval(ctx, x, y, r, r, '#ffffff9e');
      if (i % 3 === 0) {
        oval(ctx, x, y, r * .8, r * 4, '#fff9ca');
        oval(ctx, x, y, r * 3, r * .8, '#fff9ca');
      }
    }
    for (let i = 0; i < 10; i++) {
      oval(ctx, i * 120, 1110 - 165 * Math.cos(i * Math.PI / 4.5), 180, 127, '#fff7fa9e');
    }
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    function titleLine(text, y, size, color) {
      ctx.font = size + 'px coiny, nunito, sans-serif';
      ctx.lineWidth = 16;
      ctx.strokeStyle = '#b35699';
      ctx.strokeText(text, 540, y + 12, 934);
      ctx.strokeStyle = '#fff';
      ctx.strokeText(text, 540, y, 934);
      ctx.fillStyle = color;
      ctx.fillText(text, 540, y, 934);
    }
    titleLine('Happy Birthday,', 155, 107, '#ffdf82');
    titleLine(details.name + '!', 300, 145, '#ff759e');

    const positions = [[245, 325, -.23], [840, 330, .22], [145, 527, -.37], [935, 537, .34],
    [331, 560, -.15], [749, 570, .12]];
    positions.forEach(([x, y, tilt]) => {
      const hand = x < 540 ? 400 : 680;
      const knotX = x - 120 * Math.sin(tilt), knotY = y + 100 + 120 * Math.cos(tilt);
      stroke(ctx, 'M' + knotX + ' ' + knotY + ' Q' + knotX + ' 855 ' + hand + ' 990', '#95658f', 4);
    });
    positions.forEach(([x, y, tilt], index) => {
      ctx.save();
      ctx.translate(x, y + 100);
      ctx.rotate(tilt);
      ctx.scale(1.12, 1.12);
      ctx.translate(-100, -100);
      paintBalloon(ctx, index);
      ctx.restore();
    });

    // The island bunny, holding both bunches of ribbons.
    const fur = '#fffaf1', pink = '#ff99b6', ink = '#60374f';
    for (const side of [-1, 1]) {
      oval(ctx, 540 + side * 84, 688, 49, 149, fur, side * .16);
      oval(ctx, 540 + side * 84, 685, 27, 114, pink, side * .16);
    }
    oval(ctx, 540, 1044, 165, 175, '#ffe4e4');
    oval(ctx, 540, 840, 203, 166, fur);
    for (const side of [-1, 1]) {
      oval(ctx, 540 + side * 73, 846, 14, 19, ink);
      oval(ctx, 536 + side * 73, 840, 4, 5, '#fff');
      oval(ctx, 540 + side * 128, 886, 35, 18, '#ffb8c6');
      oval(ctx, 540 + side * 143, 992, 44, 58, fur, side * .45);
    }
    stroke(ctx, 'M511 875 q14 21 29 0 q15 21 29 0', ink, 7);
    oval(ctx, 540, 866, 11, 8, ink);
    ctx.fillStyle = '#a080ef';
    ctx.fill(new Path2D('M476 700 L540 533 L605 700 Q541 725 476 700Z'));
    oval(ctx, 540, 535, 26, 26, '#ffdc66');
    ctx.fillStyle = '#fff9ce';
    ctx.font = '54px sans-serif';
    ctx.fillText('★', 540, 674);
    ctx.fillStyle = '#f45b8e';
    ctx.fill(new Path2D('M540 1080 C327 960 495 887 540 965 C585 887 753 960 540 1080Z'));
    ctx.fillStyle = fur;
    ctx.fillRect(0, 1120, 1080, 230);
    for (let i = 0; i < 9; i++) oval(ctx, 135 * i, 1156, 108, 65, fur);
    ctx.fillStyle = '#74466d';
    ctx.font = '900 45px nunito, sans-serif';
    const words = message.split(/\s+/);
    const split = Math.ceil(words.length / 2);
    if (ctx.measureText(message).width < 950) {
      ctx.fillText(message, 540, 1226);
    } else {
      ctx.fillText(words.slice(0, split).join(' '), 540, 1190, 944);
      ctx.fillText(words.slice(split).join(' '), 540, 1254, 944);
    }
    ctx.strokeStyle = '#fff7ee';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.roundRect(24, 24, 1032, 1302, 52);
    ctx.stroke();
  }
  return { open: openBalloons };
}
