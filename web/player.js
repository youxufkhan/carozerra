import { GIFEncoder, quantize, applyPalette } from "./gifenc.esm.js";
import { createScene } from "./scene.js";

// Bundled clip names, grouped for browsing. Animation data loads on demand.
// "movie1-10"/"6-10" etc. are the original 8 shipped with the desktop app; everything
// else (alt_*, still_*, meter_*, color_*) came from community-contributed found_discs/.
const BUILTIN_CLIPS = {
  Movies: [
    "movie1.lkd",
    "movie2.lkd",
    "movie3.lkd",
    "movie4.lkd",
    "movie5.lkd",
    "movie6.lkd",
    "movie7.lkd",
    "movie8_f.lkd",
    "movie9_f.lkd",
    "movie10_f.lkd",
    "alt_airship.lkd",
    "alt_diverdolphins.lkd",
    "alt_dragonrider.lkd",
    "alt_metropolis.lkd",
    "alt_waterboard.lkd",
    "alt_wildlife.lkd",
    "alt_wrc.lkd",
  ],
  Backgrounds: ["alt_bgv1.lkd", "alt_bgv2.lkd", "alt_bgv3.lkd", "alt_bgv4.lkd"],
  Stills: [
    "still_bgp01.lkd",
    "still_bgp02.lkd",
    "still_bgp03.lkd",
    "still_bgp04.lkd",
    "still_bgp05.lkd",
    "still_bgp06.lkd",
    "still_bgp07.lkd",
    "still_bgp08.lkd",
    "still_bgp09.lkd",
    "still_bgp_f_10.lkd",
    "still_bgp_f_11.lkd",
    "still_bgp_f_12.lkd",
    "still_bgp_f_13.lkd",
    "still_bgp_f_14.lkd",
    "still_bgp_f_15.lkd",
    "still_bgp_f_16.lkd",
    "still_bgp_f_17.lkd",
    "still_bgp_f_18.lkd",
    "alt_still_bgp_e1.lkd",
    "alt_still_bgp_e2.lkd",
    "alt_still_bgp_e3.lkd",
    "alt_still_bgp_e4.lkd",
    "alt_still_bgp_e5.lkd",
  ],
  "Level Meters": [
    "meter_level01.lkd",
    "meter_level02.lkd",
    "meter_level03.lkd",
    "meter_level04.lkd",
    "meter_level05.lkd",
    "meter_level06_f.lkd",
    "meter_level07_f.lkd",
    "alt_meter_li01.lkd",
    "alt_meter_li02.lkd",
    "alt_meter_li03.lkd",
    "alt_meter_li04.lkd",
    "alt_meter_li05.lkd",
    "alt_meter_li06.lkd",
    "alt_meter_li07.lkd",
    "alt_meter_li08.lkd",
  ],
  Color: [
    "color_01_nightcruising.lkd",
    "color_02_greatbarrierreef.lkd",
    "color_03_redplanet.lkd",
    "color_04_island.lkd",
    "color_05_firedragon.lkd",
    "color_06_racingcart.lkd",
    "color_07_motogp.lkd",
    "color_still_bgp01.lkd",
    "color_still_bgp02.lkd",
    "color_still_bgp03.lkd",
    "color_still_bgp04.lkd",
    "color_still_bgp05.lkd",
    "color_still_bgp06.lkd",
    "color_still_bgp07.lkd",
    "color_still_bgp08.lkd",
    "color_still_bgp09.lkd",
    "color_still_bgp10.lkd",
    "color_bgv01.lkd",
    "color_bgv02.lkd",
    "color_bgv03.lkd",
    "color_bgv04.lkd",
    "color_bgv05.lkd",
    "color_bgv06.lkd",
    "color_bgv07.lkd",
  ],
};
const ALL_CLIPS = Object.values(BUILTIN_CLIPS).flat();
function categoryOf(name) {
  for (const [cat, names] of Object.entries(BUILTIN_CLIPS))
    if (names.includes(name)) return cat;
  return "Custom";
}

const $ = (s) => document.querySelector(s);
const oel = $("#oel"),
  sc = $("#screen"),
  gl = $("#glow");
const sctx = sc.getContext("2d"),
  gctx = gl.getContext("2d");
sctx.imageSmoothingEnabled = false;
gctx.imageSmoothingEnabled = false;

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const scene = createScene({ reduced: reducedMotion });

let strip = null,
  FW = 256,
  FH = 64,
  N = 60,
  cur = 0,
  playing = !reducedMotion.matches,
  fps = 16,
  lastT = 0,
  currentName = null;
const loaded = {};

function u32(dv, o) {
  return dv.getUint32(o, true);
}

async function decodeLKD(buf) {
  const dv = new DataView(buf);
  const magic = String.fromCharCode(
    dv.getUint8(0),
    dv.getUint8(1),
    dv.getUint8(2),
    dv.getUint8(3),
  );
  if (magic !== "zLKD") throw new Error("not a zLKD file");
  const frameCount = u32(dv, 16);
  if (!frameCount) throw new Error("no frames");
  const ds = new DecompressionStream("gzip");
  const tarBuf = await new Response(
    new Blob([buf.slice(20)]).stream().pipeThrough(ds),
  ).arrayBuffer();
  const t = new Uint8Array(tarBuf);
  const size = parseInt(
    new TextDecoder().decode(t.subarray(124, 136)).replace(/\0.*/, "").trim(),
    8,
  );
  const bmp = tarBuf.slice(512, 512 + size);
  return { frameCount, canvas: bmpToCanvas(bmp) };
}

function bmpToCanvas(bmp) {
  const dv = new DataView(bmp);
  const dataOff = u32(dv, 10),
    w = dv.getInt32(18, true),
    h = dv.getInt32(22, true),
    bpp = dv.getUint16(28, true);
  if (bpp !== 24) throw new Error("expected 24bpp BMP, got " + bpp);
  const bottomUp = h > 0,
    H = Math.abs(h),
    stride = (w * 3 + 3) & ~3,
    px = new Uint8Array(bmp);
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = H;
  const ctx = cv.getContext("2d"),
    img = ctx.createImageData(w, H),
    o = img.data;
  for (let y = 0; y < H; y++) {
    const srcRow = bottomUp ? H - 1 - y : y,
      base = dataOff + srcRow * stride;
    for (let x = 0; x < w; x++) {
      const s = base + x * 3,
        d = (y * w + x) * 4;
      o[d] = px[s + 2];
      o[d + 1] = px[s + 1];
      o[d + 2] = px[s];
      o[d + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

function draw() {
  if (!strip) return;
  const sy = cur * FH;
  sctx.clearRect(0, 0, FW, FH);
  sctx.drawImage(strip, 0, sy, FW, FH, 0, 0, FW, FH);
  gctx.clearRect(0, 0, FW, FH);
  gctx.drawImage(strip, 0, sy, FW, FH, 0, 0, FW, FH);
  $("#scrub").value = cur;
  $("#scrubv").textContent = `${cur} / ${N - 1}`;
  if (scene.visible) scene.light(sc);
  chipEls[currentName]?.drawLive?.();
}

function seek(frame) {
  cur = ((frame % N) + N) % N;
  playing = false;
  updatePlayButton();
  draw();
}

// Slow loads get a message; fast ones never flash it.
let statusTimer = 0;
function say(text, delay = 0) {
  clearTimeout(statusTimer);
  if (delay) statusTimer = setTimeout(() => ($("#status").textContent = text), delay);
  else $("#status").textContent = text;
}

function tick(ts) {
  requestAnimationFrame(tick);
  scene.step(ts);
  if (!playing || !strip) return;
  if (ts - lastT >= 1000 / fps) {
    lastT = ts;
    cur = (cur + 1) % N;
    draw();
  }
}

function useStrip(canvas, frameCount, name) {
  strip = canvas;
  N = frameCount;
  FH = canvas.height / frameCount;
  FW = canvas.width;
  currentName = name;
  sc.width = gl.width = FW;
  sc.height = gl.height = FH;
  sctx.imageSmoothingEnabled = gctx.imageSmoothingEnabled = false;
  cur = 0;
  $("#scrub").max = N - 1;
  $("#meta").textContent = `${name}\u00a0· ${FW}\u00a0×\u00a0${FH}\u00a0· ${N}\u00a0frames`;
  $("#currentTitle").textContent = prettyName(name);
  oel.setAttribute("aria-label", `${prettyName(name)} animation`);
  say("");
  setActiveChip(name);
  scene.sweep();
  draw();
}

async function loadBuf(buf, name) {
  try {
    const { frameCount, canvas } = await decodeLKD(buf);
    loaded[name] = { canvas, frameCount, category: categoryOf(name) };
    return true;
  } catch (e) {
    console.warn(`Could not open ${name}:`, e);
    say(
      typeof DecompressionStream === "undefined"
        ? `Could not open ${name}. This browser cannot unpack .lkd files; try a current version of Chrome, Edge, Firefox or Safari.`
        : `Could not open ${name}. It is damaged or not an .lkd animation. Try another file.`,
    );
    return false;
  }
}
async function loadFile(file, seq) {
  if (exportBusy) return;
  try {
    const buf = await file.arrayBuffer();
    if (exportBusy) return;
    // A custom file with a built-in name must not replace a bundled clip.
    let name = file.name;
    if (ALL_CLIPS.includes(name)) name = `custom_${name}`;
    if (await loadBuf(buf, name)) {
      if (exportBusy) return;
      loaded[name].category = "Custom";
      if (seq === selectSeq) {
        requestedName = name;
        const L = loaded[name];
        useStrip(L.canvas, L.frameCount, name);
        showCategory("Custom");
      } else {
        showCategory(browsedCategory);
      }
    }
  } catch (err) {
    console.warn(err);
    say(`Could not read ${file.name}. Check that the file still exists, then try again.`);
  }
}

// Posters are small separate images. Full clips load only when selected or
// deliberately previewed, sharing one cache and one in-flight request per clip.
const pending = {};
function ensureLoaded(name) {
  if (loaded[name]) return Promise.resolve(loaded[name]);
  if (!pending[name]) {
    pending[name] = fetch(`clips/${name}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.arrayBuffer();
      })
      .then(decodeLKD)
      .then(
        ({ frameCount, canvas }) =>
          (loaded[name] = { canvas, frameCount, category: categoryOf(name) }),
      )
      .catch((err) => {
        delete pending[name];
        throw err;
      }); // drop it so a later attempt can retry
  }
  return pending[name];
}

let selectSeq = 0,
  requestedName = null;
async function selectClip(name) {
  if (exportBusy) return;
  const seq = ++selectSeq;
  requestedName = name;
  say(`Loading ${prettyName(name)}…`, 400);
  try {
    const L = await ensureLoaded(name);
    if (seq !== selectSeq || exportBusy) return;
    useStrip(L.canvas, L.frameCount, name);
  } catch (err) {
    if (seq === selectSeq) {
      requestedName = currentName;
      console.warn(err);
      say(`Could not load ${prettyName(name)}. Check your connection and try again, or choose another clip.`);
      setActiveChip(currentName);
    }
  }
}

// drop the category prefix (the section heading already says it) and .lkd, so
// "color_01_nightcruising.lkd" captions as "01 nightcruising" — full name stays in the tooltip
const prettyName = (name) =>
  name
    .replace(/\.lkd$/i, "")
    .replace(/^(alt|still|meter|color)_/, "")
    .replace(/_/g, " ")
    .replace(/^movie(\d+)/, "Movie $1")
    .replace(/^./, (s) => s.toUpperCase());

const chipEls = {};
function setActiveChip(active) {
  for (const [n, el] of Object.entries(chipEls)) {
    const selected = n === active;
    if (!selected && el.classList.contains("active")) el.stopLive?.();
    el.classList.toggle("active", selected);
    el.setAttribute("aria-pressed", String(selected));
    el.querySelector(".playing-tag").hidden = !selected;
  }
}

// The tile exists before its clip does — caption and click target are available
// straight away, and hydrateChip() fills in the artwork once the data arrives.
function makeChip(name) {
  const el = document.createElement("button");
  el.type = "button";
  el.disabled = exportBusy;
  el.className = "chip pending";
  el.dataset.name = name;
  el.title = name;
  const cv = document.createElement("canvas");
  cv.className = "thumb";
  cv.width = 124;
  cv.height = 34; // placeholder box, replaced at hydration
  const cap = document.createElement("span");
  cap.className = "cap";
  const label = document.createElement("span");
  label.className = "clip-name";
  label.textContent = prettyName(name);
  const tag = document.createElement("span");
  tag.className = "playing-tag";
  tag.textContent = "Playing";
  tag.hidden = true;
  cap.append(label, tag);
  cv.setAttribute("aria-hidden", "true");
  el.append(cv, cap);
  el.onclick = () => selectClip(name);
  return el;
}

function hydrateChip(el) {
  const name = el.dataset.name,
    cv = el.querySelector("canvas.thumb");
  const ctx = cv.getContext("2d");
  cv.width = 256;
  cv.height = 64;
  ctx.imageSmoothingEnabled = false;
  let poster = null,
    clip = null,
    raf = null,
    previewWanted = false;
  function drawPoster() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (poster) ctx.drawImage(poster, 0, 0, cv.width, cv.height);
  }
  function fail() {
    el.classList.remove("pending");
    el.classList.add("failed");
    el.title = `${name}: preview unavailable. Select to try playing.`;
  }
  if (ALL_CLIPS.includes(name)) {
    const img = new Image();
    img.onload = () => {
      poster = img;
      el.classList.remove("pending");
      if (!raf) drawPoster();
    };
    img.onerror = fail;
    img.src = `previews/${name.replace(/\.lkd$/i, ".png")}`;
  } else {
    clip = loaded[name];
    const fh = clip.canvas.height / clip.frameCount;
    cv.width = clip.canvas.width;
    cv.height = fh;
    ctx.imageSmoothingEnabled = false;
    const frame = Math.floor(clip.frameCount / 2);
    poster = document.createElement("canvas");
    poster.width = cv.width;
    poster.height = fh;
    poster
      .getContext("2d")
      .drawImage(clip.canvas, 0, frame * fh, cv.width, fh, 0, 0, cv.width, fh);
    el.classList.remove("pending");
    drawPoster();
  }
  async function startPreview() {
    if (
      previewWanted ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !matchMedia("(hover: hover)").matches
    )
      return;
    previewWanted = true;
    try {
      clip = clip || (await ensureLoaded(name));
      if (!previewWanted || !el.isConnected || clip.frameCount < 2) return;
      let frame = 0,
        last = 0;
      const fh = clip.canvas.height / clip.frameCount;
      cv.width = clip.canvas.width;
      cv.height = fh;
      ctx.imageSmoothingEnabled = false;
      const step = (ts) => {
        if (!previewWanted || !el.isConnected) {
          stopPreview();
          return;
        }
        if (ts - last >= 1000 / 12) {
          last = ts;
          frame = (frame + 1) % clip.frameCount;
          ctx.clearRect(0, 0, cv.width, fh);
          ctx.drawImage(
            clip.canvas,
            0,
            frame * fh,
            cv.width,
            fh,
            0,
            0,
            cv.width,
            fh,
          );
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    } catch {
      previewWanted = false;
    }
  }
  function stopPreview() {
    previewWanted = false;
    if (raf) {
      cancelAnimationFrame(raf);
      raf = null;
    }
    drawPoster();
  }
  // The playing tile mirrors the display.
  el.drawLive = () => {
    if (raf || !strip) return;
    if (cv.width !== FW || cv.height !== FH) {
      cv.width = FW;
      cv.height = FH;
    }
    ctx.drawImage(sc, 0, 0);
  };
  el.stopLive = drawPoster;
  el.onmouseenter = startPreview;
  el.onfocus = startPreview;
  el.onmouseleave = stopPreview;
  el.onblur = stopPreview;
  el.stopPreview = stopPreview;
}

// Fetch posters only when their tiles enter the viewport.
const chipObserver = new IntersectionObserver(
  (entries, obs) => {
    for (const e of entries)
      if (e.isIntersecting) {
        obs.unobserve(e.target);
        hydrateChip(e.target);
      }
  },
  { rootMargin: "0px" },
);

let browsedCategory = "Movies";
function categories() {
  const custom = Object.keys(loaded).filter(
    (n) => loaded[n].category === "Custom",
  );
  return [
    ...Object.entries(BUILTIN_CLIPS),
    ...(custom.length ? [["Custom", custom]] : []),
  ];
}
function showCategory(category) {
  browsedCategory = category;
  const nav = $("#categories");
  nav.replaceChildren();
  for (const [cat] of categories()) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = cat;
    button.setAttribute("aria-pressed", String(cat === category));
    button.onclick = () => {
      showCategory(cat);
      [...nav.children].find((el) => el.textContent === cat)?.focus();
    };
    nav.append(button);
  }
  renderChips(currentName);
}
function renderChips(active) {
  const box = $("#files");
  box.innerHTML = "";
  chipObserver.disconnect();
  for (const [k, el] of Object.entries(chipEls)) {
    el.stopPreview?.();
    delete chipEls[k];
  }
  box.setAttribute("aria-label", `${browsedCategory} animations`);
  const names =
    categories().find(([cat]) => cat === browsedCategory)?.[1] || [];
  for (const name of names) {
    const el = makeChip(name);
    chipEls[name] = el;
    box.append(el);
    chipObserver.observe(el);
  }
  setActiveChip(active);
}
function navigateClip(delta) {
  if (exportBusy) return;
  const names = categories().flatMap(([, names]) => names);
  const i = names.indexOf(requestedName || currentName);
  const name = names[(Math.max(0, i) + delta + names.length) % names.length];
  const category = loaded[name]?.category || categoryOf(name);
  // Keep keyboard focus in the gallery when its tiles are rebuilt.
  const inGallery = $("#files").contains(document.activeElement);
  if (category !== browsedCategory) showCategory(category);
  if (inGallery) chipEls[name]?.focus();
  selectClip(name);
}

// ---- export: GIF (baked glow) + WebM recording, sharing one glow-baking routine ----
const EXPORT_SCALE = 4; // matches decode.py's default --scale 4
let upCv, blurCv;
function ensureScratch(w, h) {
  if (!upCv) {
    upCv = document.createElement("canvas");
    blurCv = document.createElement("canvas");
  }
  if (upCv.width !== w || upCv.height !== h) {
    upCv.width = blurCv.width = w;
    upCv.height = blurCv.height = h;
  }
}
// port of decode.py's apply_glow(): nearest-neighbor upscale, then (if glowOn) a
// blurred+brightened copy screen-blended over it, plus per-row scanline darkening.
function bakeFrame(outCtx, frameIdx, glowOn, scale = EXPORT_SCALE) {
  const outW = FW * scale,
    outH = FH * scale;
  ensureScratch(outW, outH);
  const upCtx = upCv.getContext("2d");
  upCtx.imageSmoothingEnabled = false;
  upCtx.clearRect(0, 0, outW, outH);
  upCtx.drawImage(strip, 0, frameIdx * FH, FW, FH, 0, 0, outW, outH);

  outCtx.clearRect(0, 0, outW, outH);
  if (!glowOn) {
    outCtx.drawImage(upCv, 0, 0);
    return;
  }

  const blurCtx = blurCv.getContext("2d");
  const radius = Math.max(1.5, scale * 0.9);
  blurCtx.clearRect(0, 0, outW, outH);
  blurCtx.filter = `blur(${radius}px) brightness(135%)`;
  blurCtx.drawImage(upCv, 0, 0);
  blurCtx.filter = "none";

  outCtx.globalCompositeOperation = "source-over";
  outCtx.drawImage(upCv, 0, 0);
  outCtx.globalCompositeOperation = "screen";
  outCtx.drawImage(blurCv, 0, 0);
  outCtx.globalCompositeOperation = "source-over";

  if (scale >= 2) {
    outCtx.fillStyle = "rgba(0,0,0,0.45)"; // alpha-composited black@0.45 == src*0.55, matches decode.py's scanline darken
    for (let y = 0; y < outH; y += scale) outCtx.fillRect(0, y, outW, 1);
  }
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let exportBusy = false;
function setExportBusy(busy) {
  exportBusy = busy;
  if (busy) {
    ++selectSeq;
    requestedName = currentName;
  }
  for (const selector of [
    "#expGif",
    "#play",
    "#scrub",
    "#fps",
    "#fx",
    "#previous",
    "#next",
    "#file",
    "[data-open-file]",
    "#files button",
  ]) {
    document.querySelectorAll(selector).forEach((el) => (el.disabled = busy));
  }
  $("#expWebm").disabled = busy || !webmSupported;
  $("#expBar").hidden = !busy;
  $("#expBar").value = 0;
  $("#files").setAttribute("aria-busy", String(busy));
}

// Buttons are disabled while exporting, which would drop focus to the page.
// Park it on the open Export summary and hand it back afterwards.
async function runExport(button, job) {
  if (exportBusy || !strip) return;
  const status = $("#expStatus");
  const focused = document.activeElement === button;
  if (focused) $("#export summary").focus();
  try {
    await job();
  } catch (e) {
    console.error(e);
    status.textContent = "The export did not finish. Try again, or use the other format.";
    setExportBusy(false);
  }
  if (focused && document.activeElement === $("#export summary")) button.focus();
}

async function exportGif() {
  setExportBusy(true);
  $("#expBar").max = N * 2;
  $("#expStatus").textContent = "Making your GIF…";
  try {
    const glowOn = $("#fx").checked,
      stem = (currentName || "clip").replace(/\.lkd$/i, "");
    const scale = EXPORT_SCALE,
      outW = FW * scale,
      outH = FH * scale,
      delay = Math.round(1000 / fps);
    const bakeCv = document.createElement("canvas");
    bakeCv.width = outW;
    bakeCv.height = outH;
    const bakeCtx = bakeCv.getContext("2d");

    const frames = [];
    for (let i = 0; i < N; i++) {
      bakeFrame(bakeCtx, i, glowOn, scale);
      frames.push(bakeCtx.getImageData(0, 0, outW, outH).data);
      $("#expBar").value = i + 1;
      await new Promise((r) => requestAnimationFrame(r));
    }

    // one shared palette, sampled from every 5th frame — avoids inter-frame flicker
    // and bounds memory (no need to concat every frame for these simple, low-color clips)
    const sampleIdx = [];
    for (let i = 0; i < frames.length; i += 5) sampleIdx.push(i);
    const sampleBuf = new Uint8Array(sampleIdx.length * outW * outH * 4);
    let off = 0;
    for (const i of sampleIdx) {
      sampleBuf.set(frames[i], off);
      off += frames[i].length;
    }
    const palette = quantize(sampleBuf, 256);

    const gif = GIFEncoder();
    for (let i = 0; i < frames.length; i++) {
      const index = applyPalette(frames[i], palette);
      gif.writeFrame(index, outW, outH, { palette, delay, repeat: 0 });
      $("#expBar").value = N + i + 1;
      await new Promise((r) => setTimeout(r)); // keep the page responsive
    }
    gif.finish();
    downloadBlob(
      new Blob([gif.bytes()], { type: "image/gif" }),
      `${stem}_${glowOn ? "glow" : "clean"}.gif`,
    );
    $("#expStatus").textContent = "GIF saved.";
  } finally {
    setExportBusy(false);
  }
}

function pickWebmMime() {
  if (!window.MediaRecorder) return null;
  return ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find(
    (m) => MediaRecorder.isTypeSupported(m),
  );
}

async function exportWebm() {
  const mime = pickWebmMime();
  setExportBusy(true);
  $("#expBar").max = N;
  $("#expStatus").textContent = "Recording your WebM…";
  const wasPlaying = playing;
  playing = false;
  try {
    const glowOn = $("#fx").checked,
      stem = (currentName || "clip").replace(/\.lkd$/i, "");
    const scale = EXPORT_SCALE,
      outW = FW * scale,
      outH = FH * scale;
    const recCv = document.createElement("canvas");
    recCv.width = outW;
    recCv.height = outH;
    const recCtx = recCv.getContext("2d");
    bakeFrame(recCtx, 0, glowOn, scale);

    const stream = recCv.captureStream(fps);
    const chunks = [];
    const rec = new MediaRecorder(stream, { mimeType: mime });
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    const stopped = new Promise((resolve) => {
      rec.onstop = resolve;
    });

    rec.start();
    const tickMs = 1000 / fps;
    await new Promise((resolve) => {
      let recCur = 0;
      const step = () => {
        recCur++;
        $("#expBar").value = recCur;
        if (recCur >= N) {
          setTimeout(() => {
            rec.stop();
            resolve();
          }, tickMs);
          return;
        } // one extra tick so captureStream's sampler catches the last frame
        bakeFrame(recCtx, recCur, glowOn, scale);
        setTimeout(step, tickMs);
      };
      setTimeout(step, tickMs);
    });
    await stopped;

    downloadBlob(
      new Blob(chunks, { type: "video/webm" }),
      `${stem}_${glowOn ? "glow" : "clean"}.webm`,
    );
    $("#expStatus").textContent = "WebM saved.";
  } finally {
    playing = wasPlaying;
    setExportBusy(false);
  }
}

const webmSupported = !!(
  window.MediaRecorder &&
  HTMLCanvasElement.prototype.captureStream &&
  pickWebmMime()
);
if (!webmSupported) {
  $("#expWebm").disabled = true;
  $("#webmSupport").textContent =
    "WebM is unavailable in this browser. Use GIF instead.";
}
$("#expGif").onclick = (e) => runExport(e.currentTarget, exportGif);
$("#expWebm").onclick = (e) => runExport(e.currentTarget, exportWebm);

function updatePlayButton() {
  $("#playLabel").textContent = playing ? "Pause" : "Play";
  $("#play use").setAttribute("href", playing ? "#icon-pause" : "#icon-play");
}
$("#play").onclick = () => {
  playing = !playing;
  updatePlayButton();
};
$("#fps").oninput = (e) => {
  fps = +e.target.value;
  $("#fpsv").textContent = fps + " fps";
};
$("#fx").onchange = (e) => oel.classList.toggle("fx", e.target.checked);
$("#scrub").oninput = (e) => seek(+e.target.value);
$("#previous").onclick = () => navigateClip(-1);
$("#next").onclick = () => navigateClip(1);
$("#viewToggle").onclick = (e) => {
  const full = $("#stage").classList.toggle("full-stereo");
  e.currentTarget.querySelector("span").textContent = full
    ? "View animation"
    : "View full stereo";
  scene.aim();
};

// ---- the stereo's own controls ----------------------------------------------
// Pointer targets over the photo, in photo pixels. They are hidden from the
// accessibility tree because each one repeats a labelled control on the page.
const setSpeed = (d) => {
  const el = $("#fps");
  el.value = +el.value + d;
  el.dispatchEvent(new Event("input"));
};
const goCategory = (cat) => {
  showCategory(cat);
  const first = categories().find(([c]) => c === cat)[1][0];
  selectClip(first);
};
const NAV_R = 92; // right knob face
const CONTROLS = [
  ...[520, 630, 742, 852, 960, 1072].map((x, i) => ({
    x, y: 405, w: 104, h: 62, press: [x, 411, 46, 11],
    hint: `Preset ${i + 1}: clip ${i + 1} in this category`,
    run: () => {
      const name = categories().find(([c]) => c === browsedCategory)?.[1][i];
      if (name) selectClip(name);
    },
  })),
  { x: 1195, y: 210, w: 84, h: 78, press: [1195, 210, 20, 15], hint: "Audio: level meters", run: () => goCategory("Level Meters") },
  { x: 1195, y: 301, w: 84, h: 78, press: [1195, 301, 20, 15], hint: "Func: retro glow on or off", run: () => $("#fx").click() },
  { x: 1414, y: 104, w: 72, h: 62, press: [1414, 104, 21, 21], hint: "Open: your own .lkd files", run: () => $("#file").click() },
  {
    x: 150, y: 362, w: 96, h: 84, press: [150, 362, 46, 34], hint: "Source: next category",
    run: () => {
      const cats = categories().map(([c]) => c);
      goCategory(cats[(cats.indexOf(browsedCategory) + 1) % cats.length]);
    },
  },
  {
    x: 1452, y: 362, w: 92, h: 84, press: [1452, 362, 46, 34], hint: "Entertainment: go to all animations",
    run: () => $("#collectionTitle").scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth" }),
  },
  { x: 1367, y: 252, w: 70, h: 70, round: true, hint: "Play or pause", run: () => $("#play").click() },
  { x: 1367 - 66, y: 252, w: 62, h: 84, press: [1303, 252, 12, 12], hint: "Previous animation", run: () => navigateClip(-1) },
  { x: 1367 + 66, y: 252, w: 62, h: 84, press: [1431, 252, 12, 12], hint: "Next animation", run: () => navigateClip(1) },
  { x: 1367, y: 252 - 66, w: 84, h: 62, press: [1367, 186, 12, 12], hint: "Faster", run: () => setSpeed(1) },
  { x: 1367, y: 252 + 66, w: 84, h: 62, press: [1367, 319, 12, 12], hint: "Slower", run: () => setSpeed(-1) },
  { x: 242, y: 251, w: 212, h: 212, round: true, jog: true, hint: "Turn to move through the frames" },
];
const hotspots = $("#hotspots"),
  hint = $("#hint"),
  restingHint = hint.innerHTML;
for (const c of CONTROLS) {
  const b = document.createElement("button");
  b.type = "button";
  b.tabIndex = -1;
  if (c.round) b.className = "round";
  b.style.cssText = `left:${((c.x - c.w / 2) / 1600) * 100}%;top:${((c.y - c.h / 2) / 503) * 100}%;width:${(c.w / 1600) * 100}%;height:${(c.h / 503) * 100}%`;
  b.onpointerenter = () => (hint.textContent = c.hint);
  b.onpointerleave = () => {
    hint.innerHTML = restingHint;
    scene.setPress(null);
  };
  if (c.jog) addJog(b);
  else {
    b.onpointerdown = () => c.press && scene.setPress(c.press);
    b.onpointerup = b.onpointercancel = () => scene.setPress(null);
    b.onclick = () => {
      if (!exportBusy) c.run();
    };
  }
  hotspots.append(b);
}
hotspots.onpointerenter = () => scene.engage(true);
hotspots.onpointerleave = () => scene.engage(false);

// Jog wheel: 6 degrees of turn is one frame.
function addJog(el) {
  const STEP = Math.PI / 30;
  let last = null,
    carry = 0;
  const angle = (e) => {
    const r = el.getBoundingClientRect();
    return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
  };
  const turn = (d) => {
    if (exportBusy || !strip) return;
    scene.turn(d);
    carry += d;
    const frames = Math.trunc(carry / STEP);
    if (frames) {
      carry -= frames * STEP;
      seek(cur + frames);
    }
  };
  el.style.touchAction = "none";
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    last = angle(e);
  };
  el.onpointermove = (e) => {
    if (last === null) return;
    const a = angle(e);
    let d = a - last;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    last = a;
    turn(d);
  };
  el.onpointerup = el.onpointercancel = el.onlostpointercapture = () => (last = null);
}

// ←/→ step through the gallery. ↑/↓ are reserved for prev/next unit skin (ROADMAP) —
// unimplemented until more than one faceplate exists.
const isFormEl = (el) =>
  !!el &&
  (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || el.isContentEditable);
document.addEventListener("keydown", (e) => {
  const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (!d || e.ctrlKey || e.metaKey || e.altKey) return;
  if (isFormEl(e.target) || isFormEl(document.activeElement)) return; // the Speed/Frame sliders answer arrows natively — never steal them
  if (exportBusy) return; // swapping strip/FW/FH mid-export would corrupt it
  if (
    document.querySelector("dialog[open]") ||
    e.target.closest("details, #categories")
  )
    return;
  e.preventDefault();
  navigateClip(d);
});

// ---- android download --------------------------------------------------------
// The APK ships in prereleases, which /releases/latest skips, so point the button
// at the newest release page that actually has one. Falls back to /releases.
const androidDl = $("#androidDl");
fetch("https://api.github.com/repos/youxufkhan/carozerra/releases?per_page=10")
  .then((r) => (r.ok ? r.json() : []))
  .then((rs) => {
    const r = rs.find((r) =>
      r.assets.some((a) => a.name.endsWith("_android.apk")),
    );
    if (r) {
      androidDl.href = r.html_url;
      $("[data-android]").href = r.html_url;
    }
  })
  .catch(() => {});
androidDl.addEventListener("click", () => {
  if (window.gtag)
    gtag("event", "android_download", { link_url: androidDl.href });
});
$("[data-android]").addEventListener("click", (e) => {
  if (window.gtag)
    gtag("event", "android_download", { link_url: e.currentTarget.href });
});
document.querySelectorAll("#support, [data-support]").forEach((link) =>
  link.addEventListener("click", (e) => {
    if (window.gtag)
      gtag("event", "support_click", { link_url: e.currentTarget.href });
  }),
);

// ---- changelog modal -------------------------------------------------------
// CHANGELOG.md is fetched at click time rather than duplicated into this page,
// so it can't drift from the file we actually maintain. It's staged into web/
// at deploy time alongside the clips (see .github/workflows/pages.yml).
const CHANGELOG_URL =
  "https://github.com/youxufkhan/carozerra/blob/main/CHANGELOG.md";

const safeHref = (u) => {
  try {
    const p = new URL(u, location.href).protocol;
    return p === "http:" || p === "https:" || p === "mailto:" ? u : "#";
  } catch {
    return "#";
  }
};

function renderInline(text, parent) {
  const re = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0,
    m;
  while ((m = re.exec(text))) {
    if (m.index > last) parent.append(text.slice(last, m.index));
    if (m[1] != null) {
      const c = document.createElement("code");
      c.textContent = m[1];
      parent.append(c);
    } else {
      const a = document.createElement("a");
      a.href = safeHref(m[3]);
      a.textContent = m[2];
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      parent.append(a);
    }
    last = re.lastIndex;
  }
  if (last < text.length) parent.append(text.slice(last));
}

// just enough markdown for our own changelog — headings, bullet lists, paragraphs,
// inline code and links — built as DOM nodes, never innerHTML
function mdToDom(md) {
  const frag = document.createDocumentFragment();
  let ul = null,
    para = [];
  const flushPara = () => {
    if (!para.length) return;
    const p = document.createElement("p");
    renderInline(para.join(" "), p);
    frag.append(p);
    para = [];
  };
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    const h = /^(#{1,6})\s+(.*)$/.exec(line),
      li = /^[-*]\s+(.*)$/.exec(line);
    if (li) {
      flushPara();
      if (!ul) {
        ul = document.createElement("ul");
        frag.append(ul);
      }
      const el = document.createElement("li");
      renderInline(li[1], el);
      ul.append(el);
      continue;
    }
    ul = null;
    if (h) {
      flushPara();
      if (h[1].length === 1) continue; // the file's own "# Changelog" — the modal header already says it
      const el = document.createElement("h" + Math.min(h[1].length + 1, 6)); // demote one level: the page's <h1> is the title
      renderInline(h[2], el);
      frag.append(el);
      continue;
    }
    if (!line) {
      flushPara();
      continue;
    }
    para.push(line);
  }
  flushPara();
  return frag;
}

const clog = $("#clog"),
  clogBody = $("#clogBody");
let clogLoaded = false;

async function openChangelog() {
  clog.showModal();
  $("#clogClose").focus();
  if (clogLoaded) return;
  clogBody.textContent = "loading…";
  try {
    const r = await fetch("CHANGELOG.md", { cache: "no-cache" });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const md = await r.text();
    clogBody.textContent = "";
    clogBody.append(mdToDom(md));
    clogLoaded = true;
  } catch (err) {
    // absent on a bare file:// open, or a local preview that skipped the copy step
    clogBody.textContent = "";
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.href = CHANGELOG_URL;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "Read it on GitHub";
    p.append(`Couldn't load the changelog here (${err.message}). `, a, ".");
    clogBody.append(p);
  }
}
const closeChangelog = () => clog.close();

$("#clogOpen").onclick = openChangelog;
$("#clogClose").onclick = closeChangelog;
clog.onclick = (e) => {
  if (e.target === clog) closeChangelog();
}; // backdrop only, not the sheet
clog.addEventListener("close", () => $("#clogOpen").focus());
// Close after the link navigates: hiding it mid-click cancels the jump.
// The Export panel stays open while it reports progress.
const pinned = (details) => exportBusy && details.id === "export";
$("[data-close-menu]").onclick = () =>
  setTimeout(() => ($("#mobileMenu").open = false));
for (const details of document.querySelectorAll("details")) {
  details.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !pinned(details)) {
      details.open = false;
      details.querySelector("summary").focus();
      e.preventDefault();
    }
  });
  details.addEventListener("toggle", () => {
    if (details.open) {
      document.querySelectorAll("details").forEach((other) => {
        if (other !== details && !pinned(other)) other.open = false;
      });
      // On phones the panel opens below the fold; bring it into view.
      details.querySelector(".popover")?.scrollIntoView({
        block: "nearest",
        behavior: reducedMotion.matches ? "auto" : "smooth",
      });
    }
  });
}
document.addEventListener("click", (e) => {
  for (const details of document.querySelectorAll("details[open]"))
    if (!details.contains(e.target) && !pinned(details)) details.open = false;
});

const drop = $("#drop"),
  fileInput = $("#file");
document.querySelectorAll("[data-open-file]").forEach(
  (button) =>
    (button.onclick = () => {
      if (!exportBusy) fileInput.click();
    }),
);
async function loadFiles(files) {
  if (exportBusy) return;
  const seq = ++selectSeq;
  for (const file of files) await loadFile(file, seq);
  fileInput.value = "";
}
fileInput.onchange = (e) => loadFiles([...e.target.files]);
// Files can be dropped anywhere on the page.
const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes("Files");
let dragDepth = 0;
addEventListener("dragenter", (e) => {
  if (!hasFiles(e)) return;
  dragDepth++;
  document.body.classList.add("dropping");
  drop.classList.add("over");
});
addEventListener("dragover", (e) => {
  if (hasFiles(e)) e.preventDefault();
});
const endDrag = () => {
  dragDepth = 0;
  document.body.classList.remove("dropping");
  drop.classList.remove("over");
};
addEventListener("dragleave", (e) => {
  if (hasFiles(e) && --dragDepth <= 0) endDrag();
});
addEventListener("drop", (e) => {
  if (!hasFiles(e)) return;
  e.preventDefault();
  endDrag();
  loadFiles([...e.dataTransfer.files]);
});

updatePlayButton();
requestAnimationFrame(tick);

// paint the gallery immediately, then fetch only the first clip — the rest
// arrive as their tiles scroll into view (see chipObserver)
showCategory("Movies");
selectClip(ALL_CLIPS[0]);
