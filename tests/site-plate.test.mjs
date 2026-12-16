import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../public/site-plate.js', import.meta.url), 'utf8');

async function setup({ saveData = false, missing = '' } = {}) {
  let clock = 0;
  let pending = false;
  const requests = [], draws = [], styles = new Map(), classes = new Set();
  const style = { setProperty: (name, value) => styles.set(name, Number(value)) };
  const hero = {
    offsetHeight: 1350, style,
    classList: { add: c => classes.add(c), remove: c => classes.delete(c) },
  };
  const stage = { style, getBoundingClientRect: () => ({ width: 1440, height: 800 }) };
  const gradient = { addColorStop() {} };
  const context = {
    setTransform() {}, clearRect() {}, save() {}, restore() {}, translate() {}, scale() {},
    fillRect() {}, rotate() {}, createRadialGradient: () => gradient, beginPath() {},
    rect() {}, arc() {}, moveTo() {}, clip() {}, drawImage: image => draws.push(image.src),
  };
  const canvas = { closest: () => hero, parentElement: stage, getContext: () => context };
  const window = { scrollY: 0, devicePixelRatio: 3 };
  class Image {
    async decode() {
      requests.push(this.src);
      if (this.src === missing) throw Error('No frame');
      readFileSync(new URL('../public' + this.src, import.meta.url));
    }
  }
  const create = runInNewContext(source.replace('export ', '') + '\ncreatePlate', {
    Image, window, navigator: { connection: { saveData } }, performance: { now: () => clock },
  });
  const render = await create(canvas, () => { pending = true; });
  await new Promise(resolve => setImmediate(resolve));
  function tick(ms, active = true) {
    pending = false;
    clock += ms;
    render(active);
  }
  function scroll(y) {
    window.scrollY = y;
    tick(16);
    for (let i = 0; pending && i < 60; i++) tick(16);
    assert.equal(pending, false, 'frame loop stops at rest');
  }
  return { draws, styles, classes, canvas, requests, tick, scroll };
}

test('turn finishes on the sharp frame, the scroll moves through the hub and reverses', async () => {
  const app = await setup();
  app.tick(0);
  assert.equal(app.draws.at(-1), '/motion/plate-00.webp');
  app.tick(630);
  assert.equal(app.draws.at(-1), '/motion/plate-12.webp');
  app.tick(580);
  assert.equal(app.draws.at(-1), '/motion/plate.webp');
  assert.equal(app.canvas.width, 2048);
  app.scroll(275);
  assert.equal(app.draws.at(-1), '/motion/hub.webp');
  assert.equal(app.styles.get('--flight'), .5);
  app.scroll(440);
  assert.equal(app.styles.get('--ignition'), 1);
  app.scroll(2000);
  assert.equal(app.styles.get('--exposure'), 1);
  assert.equal(app.styles.get('--ignition'), 0);
  app.scroll(0);
  assert.equal(app.styles.get('--pull'), 0);
  assert.equal(app.draws.at(-1), '/motion/plate.webp');
  app.tick(16, false);
  assert.equal(app.classes.has('has-plate'), false);
});

test('data saver only downloads the still, and a failed animation also falls back to it', async () => {
  const app = await setup({ saveData: true });
  app.scroll(0);
  assert.deepEqual(app.requests, ['/motion/plate.webp']);
  assert.deepEqual(app.draws, app.requests);
  const partial = await setup({ missing: '/motion/plate-08.webp' });
  partial.scroll(0);
  assert.equal(partial.draws.at(-1), '/motion/plate.webp');
  await assert.rejects(setup({ missing: '/motion/plate.webp' }), /No frame/);
});
