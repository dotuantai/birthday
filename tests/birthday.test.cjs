'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const root = resolve(__dirname, '..');
const file = path => readFileSync(resolve(root, path));
const files = path => readdirSync(resolve(root, path), {recursive: true}).sort();

test('Build contains one 3D homepage and the current assets', () => {
  assert.deepEqual(files('dist').filter(path => path.endsWith('.html')), ['index.html']);
  assert.deepEqual(file('index.html'), file('dist/index.html'));
  assert.deepEqual(files('birthday'), files('dist/birthday'));
});

for (const viewport of [{width: 1387, height: 656}, {width: 390, height: 844}]) {
  const mobile = viewport.width < 500;
  test('Birthday interactions at ' + viewport.width + 'px', async t => {
    const browser = await chromium.launch({args: ['--enable-unsafe-swiftshader']});
    t.after(() => browser.close());
    const page = await browser.newPage({viewport, isMobile: mobile, hasTouch: mobile, offline: true});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('requestfailed', request => errors.push(request.url()));
    page.setDefaultTimeout(12000);
    const press = selector => mobile ? page.tap(selector) : page.click(selector);
    async function choose(target) {
      if (await page.getAttribute('#hudCollapseBtn', 'aria-expanded') === 'false') {
        await press('#hudCollapseBtn');
      }
      await press('[data-target="' + target + '"]');
    }

    await page.goto(pathToFileURL(resolve(root, 'dist/index.html')).href);
    assert.deepEqual(errors, []);
    assert.equal(await page.locator('.hud-nav-btn').count(), 9);
    assert.equal(await page.locator('#fwUI').isVisible(), false);
    if (!mobile) {
      for (const playing of ['true', 'false']) {
        await press('#hudPlayBtn');
        assert.equal(await page.getAttribute('#hudPlayBtn', 'aria-pressed'), playing);
      }
    }
    await choose('galaxy');
    await page.waitForSelector('#galaxy[open]');
    await press('#constellation');
    await page.waitForSelector('#galaxy.cake-finale #replayCake');
    await page.waitForFunction(() => {
      const canvas = document.getElementById('asciiCake');
      const ctx = canvas.getContext('2d');
      const strip = ctx.getImageData(Math.floor(canvas.width / 2) - 16, 0, 32, canvas.height);
      return strip.data.some(value => value > 0);
    }, null, {polling: 250});
    await press('#galaxy .close');

    if (!mobile) {
      for (const [target, dialog] of Object.entries({
        letter: 'letter', bouquet: 'bouquet', balloons: 'balloons', album: 'album', rabbit: 'delivery'
      })) {
        await choose(target);
        await press('#focusActionBtn.visible');
        await press('#' + dialog + '[open] .close');
      }
      await choose('cake');
      await press('#focusActionBtn.visible');
      await page.waitForSelector('#world.night');
    }

    const night = await page.locator('#world.night').count();
    await choose('fireworks');
    await page.waitForSelector('#world.fireworks-mode');
    await page.waitForFunction(() => !island.cameraController.transition);
    assert.equal(await page.locator('#focusActionBtn.visible').count(), 0);
    await press('#fireworksShow[aria-pressed="true"]');
    assert.equal(await page.getAttribute('#fireworksShow', 'aria-pressed'), 'false');
    await press('#fwOptions');
    await page.selectOption('#fwType', 'heart');
    await press('#fwDone');
    const x = Math.floor(viewport.width * .35), y = Math.floor(viewport.height * .24);
    if (mobile) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    await page.waitForFunction(({x, y}) => {
      const glow = document.getElementById('fwGlow').style.background;
      return glow.includes(x + 'px ' + y + 'px');
    }, {x, y});
    await press('#fireworksShow');
    await page.waitForSelector('#fireworksShow[aria-pressed=true]');
    await press('#fireworksExit');
    await page.waitForSelector('#fwUI', {state: 'hidden'});
    assert.equal(await page.locator('#world.night').count(), night);
    assert.equal(await page.getAttribute('#hudCollapseBtn', 'aria-expanded'), 'true');
    assert.deepEqual(errors, []);
  });
}
