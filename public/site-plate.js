// The turns are transparent renders of the same 3D model. The camera travels
// through the open hub, so the live photograph stays continuous below it.
const clamp = x => Math.max(0, Math.min(1, x));
function ease(from, to, value) {
  const x = clamp((value - from) / (to - from));
  return x * x * (3 - 2 * x);
}

function loadFrame(name) {
  const image = new Image();
  image.decoding = 'async';
  image.src = '/motion/' + name + '.webp';
  return image.decode().then(() => image);
}

export async function createPlate(canvas, schedule) {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return null;
  const turnEnabled = !navigator.connection?.saveData && !/2g/.test(navigator.connection?.effectiveType);
  const first = turnEnabled ? loadFrame('plate-00').catch(() => null) : null;
  const still = await loadFrame('plate');
  const opening = await first;
  const hero = canvas.closest('.hero');
  const stage = canvas.parentElement;
  let frames = [];
  let start;
  let previous;
  let progress;
  let lastPaint;
  let hub;
  let settled = false;

  // A slow connection still gets the final pose. Never delay links or scrolling
  // for the turn, and release the sequence's decoded pixels after its first run.
  if (opening) {
    const turn = Array.from({ length: 24 }, (_, i) => i ? loadFrame('plate-' + String(i).padStart(2, '0')) : opening);
    Promise.all(turn).then(images => {
      if (!settled) {
        frames = images;
        start = performance.now();
        schedule();
      }
    }).catch(() => { settled = true; });
    loadFrame('hub').then(detail => {
      hub = detail;
      lastPaint = undefined;
      schedule();
    }).catch(() => { /* The main frame also contains the full hub. */ });
  } else settled = true;

  function draw(image, amount, width, height, ratio) {
    const compact = width <= 600;
    const size = compact ? Math.min(width * .82, height * .455) : Math.min(width * .5, height * .97, 690);
    const cx = width / 2 + (compact ? 0 : Math.min(width * .245, 326)) * (1 - ease(0, .51, amount));
    const cy = compact ? size * .5 + (height * .46 - size * .5) * ease(0, .42, amount) : height * .5;
    const b = ease(.04, .73, amount);
    // The clear opening is 9.52% of the texture width. Stop once it covers
    // the frame. Only the viewport-sized canvas is ever allocated.
    const diameter = size * Math.pow(Math.hypot(width, height) / (.0952 * size), b);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (amount >= .73) return;
    ctx.save();
    ctx.translate(cx, cy + size * .448);
    ctx.scale(size * .42, size * .052);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, '#000');
    shadow.addColorStop(1, '#0000');
    ctx.globalAlpha = 1 - ease(.02, .23, amount);
    ctx.fillStyle = shadow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    ctx.translate(cx, cy);
    ctx.rotate(b * .64);
    ctx.globalAlpha = 1 - ease(.51, .71, amount);
    // Swap in the higher-resolution centre at close range. Clip away the
    // original hole too so its soft edge cannot leak into the opening.
    if (hub && amount >= .25) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-diameter / 2, -diameter / 2, diameter, diameter);
      ctx.moveTo(diameter * .09, 0);
      ctx.arc(0, 0, diameter * .09, 0, 2 * Math.PI);
      ctx.clip('evenodd');
      ctx.drawImage(image, -diameter / 2, -diameter / 2, diameter, diameter);
      ctx.restore();
      ctx.drawImage(hub, -diameter * .1, -diameter * .1, diameter * .2, diameter * .2);
    } else ctx.drawImage(image, -diameter / 2, -diameter / 2, diameter, diameter);
    ctx.globalAlpha = 1;
  }

  return function update(active) {
    if (!active) {
      hero.classList.remove('has-plate');
      progress = previous = lastPaint = undefined;
      return;
    }
    hero.classList.add('has-plate');
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    const target = clamp(window.scrollY / Math.max(1, hero.offsetHeight - height));
    const now = performance.now();
    if (previous === undefined) progress = target;
    else progress += (target - progress) * (1 - Math.exp(-Math.min(32, now - previous) / 60));
    previous = now;
    if (Math.abs(progress - target) > .0008) schedule();
    else progress = target;

    if (start === undefined) start = now;
    const elapsed = now - start;
    // Allow time for the opening angle to decode. Slow links skip the turn.
    if (target > .02 || elapsed > (frames.length ? 1100 : 1800)) settled = true;
    if (settled && frames.length) frames = [];
    const index = Math.round(clamp((elapsed - 100) / 1000) * (frames.length - 1));
    const image = settled ? still : frames[index] || opening;
    if (!settled) schedule();

    const ratio = Math.min(window.devicePixelRatio || 1, 2, 2048 / width);
    const key = [width, height, ratio, image.src, progress.toFixed(4)].join('/');
    if (key === lastPaint) return;
    lastPaint = key;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    draw(image, progress, width, height, ratio);
    hero.style.setProperty('--pull', ease(0, .57, progress).toFixed(4));
    const set = (name, number) => stage.style.setProperty(name, number.toFixed(4));
    set('--flight', progress);
    set('--studio', 1 - ease(.23, .58, progress));
    set('--exposure', ease(.45, .93, progress));
    set('--ignition', ease(.52, .68, progress) * (1 - ease(.91, 1, progress)));
    set('--rungs', ease(.58, .96, progress));
  };
}
