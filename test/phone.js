// Plays the game with touch input at two phone sizes. Exits 1 if a check fails.
// Set SHOTS=folder to save screenshots.
const { chromium } = require('playwright');
const path = require('path');
const page0 = 'file://' + path.resolve(__dirname, '../index.html');
let failed = 0;

async function run(browser, width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const check = (what, ok) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${width}x${height} ${what}`); };
  const shot = n => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${width}-${n}.png` });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(page0);
  await p.waitForTimeout(200);
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const names = () => p.$$eval('#line .tag', e => e.map(x => x.textContent));
  // what the player sees, left to right, whatever the page's internal order
  const seen = () => p.$$eval('#line li', e => e.map(x => [x.getBoundingClientRect().left, x.querySelector('.tag').textContent]).sort((a, b) => a[0] - b[0]).map(x => x[1]));
  const moved = (a, from, to) => { const b = [...a]; b.splice(to, 0, ...b.splice(from, 1)); return b.join(); };
  const drag = async (from, to, pic) => {
    const c = await p.$$eval('#line .face', e => e.map(x => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }));
    const y = c[from][1];
    await touch('touchStart', c[from][0], y);
    for (let i = 1; i <= 8; i++) { await touch('touchMove', c[from][0] + (c[to][0] - c[from][0]) * i / 8, y); await p.waitForTimeout(16); }
    if (pic) { await p.waitForTimeout(200); await shot(pic); }
    await touch('touchEnd');
    await p.waitForTimeout(200);
  };
  const sortTo = async want => {
    for (let i = 0; i < want.length; i++) { const j = (await names()).indexOf(want[i]); if (j !== i) await drag(j, i); }
  };
  const submit = async () => { await p.tap('#submit'); await p.waitForSelector('#reveal:not([hidden])'); await p.waitForTimeout(350); };

  await shot('play');
  check('submit button on first screen', await p.$eval('#submit', x => x.getBoundingClientRect().bottom <= innerHeight));
  check('faces at least 34px', await p.$eval('.face', x => x.getBoundingClientRect().width >= 34));
  let a = await names();
  await drag(0, 5, 'drag'); check('drag right', (await seen()).join() === moved(a, 0, 5));
  a = await names();
  await drag(7, 1); check('drag left', (await seen()).join() === moved(a, 7, 1));
  a = await names();
  await p.tap('#right'); // moves the one just dragged; a quick tap straight after a drag, on purpose
  await p.waitForTimeout(250);
  check('button right after a drag', (await seen()).join() === moved(a, 1, 2));
  a = await names();
  await p.locator('#line .face').nth(4).tap(); await p.tap('#left'); await p.waitForTimeout(250);
  check('tap a face, then a button', (await seen()).join() === moved(a, 4, 3));
  a = await names();
  await p.locator('#line li').nth(6).focus(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250);
  check('arrow keys', (await seen()).join() === moved(a, 6, 8));

  await p.tap('#submit');
  await p.waitForTimeout(1500); await shot('rising');
  await p.waitForSelector('#reveal:not([hidden])'); await p.waitForTimeout(350);
  const right = await names(), n = right.length;
  const figs = await p.$$eval('.fig', e => e.map(x => { const r = x.getBBox(); return r.height * (100 - x.dataset.crown) / 100 / x.dataset.in; }));
  check('one figure each', figs.length === n && n === 9);
  check('same scale for everyone', Math.max(...figs) / Math.min(...figs) < 1.02);
  const gaps = await p.evaluate(() => {
    const figs = [...document.querySelectorAll('.fig')].map(x => x.getBoundingClientRect());
    return [...document.querySelectorAll('.face')].map((f, i) => figs[i].top - f.getBoundingClientRect().bottom);
  });
  check('every face sits just above its silhouette', gaps.every(g => g > 0 && g < 10));
  const mids = await p.$$eval('.face', e => e.map(x => { const r = x.getBoundingClientRect(); return [r.left, r.right]; }));
  check('faces do not overlap and stay on screen', mids.every((m, i) => m[0] >= 0 && m[1] <= width && (!i || m[0] >= mids[i - 1][1] - 1)));
  check('no sideways page scroll', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.tap('#zoom'); await p.waitForTimeout(200); await shot('zoom');
  await p.tap('#zoom');

  await p.tap('#again'); await p.waitForTimeout(250);
  const swapped = [...right]; [swapped[4], swapped[6]] = [swapped[6], swapped[4]];
  await sortTo(swapped); await submit(); await shot('reveal');
  check('two swapped scores 7', (await p.textContent('#title')).startsWith('7 of 9'));
  await p.tap('#again'); await p.waitForTimeout(250); await sortTo(right); await submit();
  check('right order scores 9', (await p.textContent('#title')).startsWith('9 of 9'));
  check('no script errors', errors.length === 0); if (errors.length) console.log(errors);
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  await Promise.all([run(browser, 390, 844), run(browser, 360, 560)]);
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
