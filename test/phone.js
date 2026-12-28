// Plays the game with touch input at two phone sizes. Exits 1 if a check fails.
const { chromium } = require('playwright');
const path = require('path');
const page0 = 'file://' + path.resolve(__dirname, '../index.html');
let failed = 0;

async function run(browser, width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  const check = (what, ok) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${width}x${height} ${what}`); };
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(page0);
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const names = () => p.$$eval('#list .name', e => e.map(x => x.textContent));
  const moved = (a, from, to) => { const b = [...a]; b.splice(to, 0, ...b.splice(from, 1)); return b.join(); };
  const drag = async (from, to) => {
    const y = await p.$$eval('#list li', e => e.map(x => { const r = x.getBoundingClientRect(); return r.top + r.height / 2; }));
    await touch('touchStart', 150, y[from]);
    for (let i = 1; i <= 8; i++) { await touch('touchMove', 150, y[from] + (y[to] - y[from]) * i / 8); await p.waitForTimeout(16); }
    await touch('touchEnd');
    await p.waitForTimeout(200);
  };
  const sortTo = async want => {
    for (let i = 0; i < want.length; i++) { const j = (await names()).indexOf(want[i]); if (j !== i) await drag(j, i); }
  };

  let a = await names();
  await drag(0, 5); check('drag down', (await names()).join() === moved(a, 0, 5));
  a = await names();
  await drag(6, 1); check('drag up', (await names()).join() === moved(a, 6, 1));
  a = await names();
  await p.locator('#list li').nth(2).locator('button').first().tap(); // straight after a drag, on purpose
  await p.waitForTimeout(100);
  check('arrow right after a drag', (await names()).join() === moved(a, 2, 1));

  await p.tap('#submit');
  const right = await p.$$eval('#rows div:first-of-type > b', e => e.map(x => x.textContent));
  const scale = await p.$$eval('.fig', e => e.map(x => x.getBBox().height / x.dataset.in));
  check('eight figures', scale.length === 8);
  check('same scale for everyone', Math.max(...scale) / Math.min(...scale) < 1.02);
  check('no sideways page scroll', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  await p.tap('#again');
  const swapped = [...right]; [swapped[4], swapped[6]] = [swapped[6], swapped[4]];
  await sortTo(swapped); await p.tap('#submit');
  check('two swapped scores 6', (await p.textContent('#score')).startsWith('6 of 8'));
  await p.tap('#again'); await sortTo(right); await p.tap('#submit');
  check('right order scores 8', (await p.textContent('#score')).startsWith('8 of 8'));
  check('no script errors', errors.length === 0);
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  await Promise.all([run(browser, 390, 844), run(browser, 360, 560)]);
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
