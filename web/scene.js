// The studio: a WebGL light pass over the stereo photo, plus its 3D pose.
// The playing frame is the lamp: 16 samples of it light the metal. Without WebGL
// the plain photo (dimmed in CSS) stays visible and everything still works.
//
// All coordinates are photo pixels: pioneer.webp cropped to 1600 x 503 at y = 204.

const $ = (s) => document.querySelector(s);
export const PHOTO_W = 1600;
const PHOTO_H = 503;
const EX = 8,
  EY = 2; // emitter grid sampled from the frame

const VERT = `attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5)*vec2(1600.,503.);gl_Position=vec4(a,0.,1.);}`;
const FRAG = `precision highp float;
varying vec2 p;
uniform sampler2D photo;
uniform vec3 emit[16];
uniform vec3 strip;    // x, y, strength of the studio strip light
uniform float jog;     // left knob angle
uniform vec4 press;    // pressed control: x, y, half width, half height
uniform float pressed;
const vec2 LK=vec2(242.,251.), RK=vec2(1367.,252.);
float box(vec2 q,vec2 h,float r){vec2 d=abs(q)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void main(){
  vec2 q=p;
  vec2 k=p-LK; float kd=length(k);
  if(kd<81.){float c=cos(jog),s=sin(jog);q=LK+mat2(c,-s,s,c)*k;}
  float hit=pressed*step(abs(p.x-press.x),press.z)*step(abs(p.y-press.y),press.w);
  q.y-=hit*2.5;
  vec4 t=texture2D(photo,(q+vec2(0.,204.))/vec2(1600.,893.));
  vec3 col=t.rgb*(1.-.35*hit);
  float lum=dot(col,vec3(.3,.59,.11));
  // Surface direction: rounded outer bezel, two domed knobs, flat everywhere else.
  vec2 c=p-vec2(802.,251.);
  float sd=box(c,vec2(778.,249.),78.);
  vec2 g=vec2(box(c+vec2(2.,0.),vec2(778.,249.),78.)-sd,box(c+vec2(0.,2.),vec2(778.,249.),78.)-sd)*.5;
  vec3 n=vec3(g*smoothstep(-62.,-4.,sd)*1.1,1.);
  vec2 r=p-RK; float rd=length(r);
  if(kd<112.) n.xy+=k/112.*(kd>84.?1.1:.35);
  if(rd<112.) n.xy+=r/112.*(rd>92.?1.1:.35);
  n=normalize(n);
  vec3 lamp=vec3(0.);
  for(int i=0;i<16;i++){
    float fi=float(i),row=floor(fi/8.);
    vec2 e=vec2(521.+71.25*(fi-row*8.+.5),166.+71.*(row+.5));
    vec3 d=vec3(e-p,70.);
    float a=dot(d,d);
    lamp+=emit[i]*max(dot(n,d*inversesqrt(a)),0.)/(1.+a/26000.)/(1.+a/420000.);
  }
  vec3 sdv=vec3(strip.xy-p,300.);
  vec3 h=normalize(normalize(sdv)+vec3(0.,0.,1.));
  float band=exp(-pow((p.x-strip.x-(p.y-251.)*.8)/330.,2.));
  float s=strip.z*(band*(.35+.65*max(dot(n,normalize(sdv)),0.))+.9*pow(max(dot(n,h),0.),40.)*exp(-abs(p.x-strip.x)/420.));
  vec3 o=col*vec3(.235,.205,.205);
  o+=col*lamp*1.5;
  o+=pow(lum,1.2)*s*vec3(1.35,1.02,.78);
  // The stereo's own key lighting: blue rings and buttons, green legends.
  o+=col*max(col.b-max(col.r,col.g*.98)*1.04,0.)*3.2;
  o+=col*max(col.g-max(col.r,col.b)*1.06,0.)*3.;
  if(p.x>519.&&p.x<1093.&&p.y>156.&&p.y<319.) o=vec3(0.);
  float alpha=t.a*smoothstep(1.,-1.5,sd);
  gl_FragColor=vec4(o*alpha,alpha);
}`;

export function createScene({ reduced }) {
  const stage = $("#stage"),
    rig = $("#rig"),
    canvas = $("#lit"),
    pool = $("#pool"),
    face = $("#face");
  let gl = null,
    u = null,
    visible = true,
    dirty = true,
    engaged = false,
    pointer = null,
    sweep = 1;
  const emit = new Float32Array(EX * EY * 3);
  const sampler = document.createElement("canvas");
  sampler.width = EX;
  sampler.height = EY;
  const sctx = sampler.getContext("2d", { willReadFrequently: true });
  sctx.imageSmoothingQuality = "high";
  let press = [0, 0, 0, 0];

  // One critically damped follower per animated value.
  const v = {};
  const follow = (name, value, rate) => (v[name] = { now: value, to: value, rate });
  follow("rx", 9, 7);
  follow("ry", -20, 7);
  follow("rz", -1.5, 7);
  follow("zoom", 1, 8);
  follow("lx", 1280, 6);
  follow("ly", 60, 6);
  follow("jog", 0, 18);
  follow("press", 0, 26);

  const phone = matchMedia("(max-width: 639px)");
  const flat = () => stage.classList.contains("full-stereo") && phone.matches;

  function aim() {
    if (flat()) {
      v.rx.to = v.ry.to = v.rz.to = 0;
      v.zoom.to = (innerWidth - 24) / rig.offsetWidth;
    } else {
      // Turn to face the visitor while in use, so the buttons are easy to hit.
      // With reduced motion the pose never changes.
      const still = reduced.matches,
        ease = engaged && !still ? 0.22 : 1,
        track = pointer && !phone.matches && !still,
        px = track ? pointer[0] : 0,
        py = track ? pointer[1] : 0;
      v.rx.to = (phone.matches ? 7 : 9) * ease - py * 3;
      v.ry.to = (phone.matches ? -14 : -20) * ease + px * 5;
      v.rz.to = (phone.matches ? -5 : -1.5) * ease;
      v.zoom.to = 1;
    }
    if (reduced.matches) for (const f of Object.values(v)) f.now = f.to;
    dirty = true;
  }

  function setup() {
    gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) return;
    const make = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("Light pass unavailable:", gl.getProgramInfoLog(prog));
      gl = null;
      return;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, face);
    for (const [k, val] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, val);
    u = {};
    for (const name of ["emit", "strip", "jog", "press", "pressed"])
      u[name] = gl.getUniformLocation(prog, name);
    size();
  }
  function size() {
    dirty = true;
    if (!gl) return;
    // The photo is 1600px wide, so rendering above that adds cost and no detail.
    const w = Math.min(PHOTO_W, Math.round(rig.offsetWidth * Math.min(devicePixelRatio, phone.matches ? 1.5 : 2)));
    if (canvas.width === w) return;
    canvas.width = w;
    canvas.height = Math.round((w * PHOTO_H) / PHOTO_W);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function render() {
    rig.style.transform = `translateX(-50%) scale(${v.zoom.now.toFixed(4)}) rotateY(${v.ry.now.toFixed(3)}deg) rotateX(${v.rx.now.toFixed(3)}deg) rotate(${v.rz.now.toFixed(3)}deg)`;
    if (!gl) return;
    gl.uniform3fv(u.emit, emit);
    // On a clip change the strip light sweeps once across the metal.
    const s = sweep < 1 ? 1 - Math.pow(1 - sweep, 3) : 1;
    const x = sweep < 1 ? -300 + (v.lx.now + 300) * s : v.lx.now;
    gl.uniform3f(u.strip, x, v.ly.now, sweep < 1 ? 0.44 + 0.6 * Math.sin(Math.PI * s) : 0.44);
    gl.uniform1f(u.jog, v.jog.now);
    gl.uniform4f(u.press, ...press);
    gl.uniform1f(u.pressed, v.press.now);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!stage.classList.contains("is-lit")) stage.classList.add("is-lit");
  }

  // A decoded image is needed before the texture upload.
  face
    .decode()
    .catch(() => {})
    .then(() => {
      if (face.naturalWidth) setup();
      dirty = true;
    });
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    gl = null;
    stage.classList.remove("is-lit");
  });
  canvas.addEventListener("webglcontextrestored", setup);
  new IntersectionObserver((seen) => {
    visible = seen.at(-1).isIntersecting; // entries can arrive batched; the last is current
    dirty = true;
  }).observe(stage);
  new ResizeObserver(() => {
    size();
    aim();
  }).observe(rig);
  phone.addEventListener("change", aim);
  reduced.addEventListener("change", aim);

  const hero = stage.parentElement;
  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || reduced.matches) return;
    const r = hero.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    pointer = [x * 2 - 1, y * 2 - 1];
    v.lx.to = x * PHOTO_W;
    v.ly.to = (y - 0.35) * PHOTO_H;
    aim();
  });
  hero.addEventListener("pointerleave", () => {
    pointer = null;
    v.lx.to = 1280;
    v.ly.to = 60;
    aim();
  });

  aim();
  for (const f of Object.values(v)) f.now = f.to;

  let last = 0;
  return {
    get visible() {
      return visible;
    },
    aim,
    engage(on) {
      if (engaged !== on) {
        engaged = on;
        aim();
      }
    },
    setPress(rect) {
      if (rect) press = rect;
      v.press.to = rect ? 1 : 0;
      dirty = true;
    },
    turn(radians) {
      v.jog.to += radians;
      dirty = true;
    },
    sweep() {
      if (!reduced.matches) sweep = 0;
    },
    // Sample the frame now on the display.
    light(source) {
      sctx.drawImage(source, 0, 0, EX, EY);
      const px = sctx.getImageData(0, 0, EX, EY).data;
      let r = 0,
        g = 0,
        b = 0;
      for (let i = 0; i < EX * EY; i++) {
        for (let c = 0; c < 3; c++) emit[i * 3 + c] = Math.pow(px[i * 4 + c] / 255, 1.4);
        r += px[i * 4];
        g += px[i * 4 + 1];
        b += px[i * 4 + 2];
      }
      const n = EX * EY;
      pool.style.setProperty("--lamp", `${(r / n) | 0} ${(g / n) | 0} ${(b / n) | 0}`);
      dirty = true;
    },
    // Called from the page's single animation loop.
    step(ts) {
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      if (!visible) return;
      for (const f of Object.values(v)) {
        const gap = f.to - f.now;
        if (Math.abs(gap) < 0.0005) continue;
        f.now = Math.abs(gap) < 0.002 ? f.to : f.now + gap * (1 - Math.exp(-f.rate * dt));
        dirty = true;
      }
      if (sweep < 1) {
        sweep = Math.min(1, sweep + dt / 1.1);
        dirty = true;
      }
      if (!dirty) return;
      dirty = false;
      render();
    },
  };
}
