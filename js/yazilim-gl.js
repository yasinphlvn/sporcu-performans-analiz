/* WebGL2 olmayan bilgisayarlar için: MediaPipe işlemci modunda da kareyi bir WebGL dokusuna koyup geri okur.
   Bu katman yalnızca o doku kopyalama yolunu bellekte yapar; çizim ve gölgelendirici çalıştırmaz. */
(root => {
'use strict';
const W2 = root.WebGL2RenderingContext, GL = { TEXTURE0: 0x84C0, TEXTURE_2D: 0x0DE1, FRAMEBUFFER: 0x8D40, READ_FRAMEBUFFER: 0x8CA8, DRAW_FRAMEBUFFER: 0x8CA9, UNPACK_FLIP_Y_WEBGL: 0x9240, RGBA: 0x1908, UNSIGNED_BYTE: 0x1401, TEXTURE1: 0x84C1, TEXTURE2: 0x84C2, TEXTURE_MIN_FILTER: 0x2801, TEXTURE_MAG_FILTER: 0x2800, TEXTURE_WRAP_S: 0x2802, TEXTURE_WRAP_T: 0x2803, CLAMP_TO_EDGE: 0x812F, LINEAR: 0x2601, NEAREST: 0x2600 };
function make() {
  for (const k of ['WebGLRenderingContext', 'WebGL2RenderingContext']) if (!root[k]) root[k] = class {};
  const el = document.createElement('canvas'), real = W2?.prototype, tmp = document.createElement('canvas'), t2 = tmp.getContext('2d', { willReadFrequently: true });
  let unit = 0, flip = false, fbR = null, fbD = null; const units = {}, bound = () => units[unit] || null;
  const pixels = s => { if (s.data) return { w: s.width, h: s.height, d: new Uint8Array(s.data.buffer, s.data.byteOffset, s.data.byteLength) }; const w = s.videoWidth || s.naturalWidth || s.width, h = s.videoHeight || s.naturalHeight || s.height; if (tmp.width !== w || tmp.height !== h) { tmp.width = w; tmp.height = h; } t2.clearRect(0, 0, w, h); t2.drawImage(s, 0, 0, w, h); return { w, h, d: new Uint8Array(t2.getImageData(0, 0, w, h).data.buffer) }; };
  const turn = q => { const n = q.w * 4, d = new Uint8Array(q.d.length); for (let y = 0; y < q.h; y++) d.set(q.d.subarray(y * n, y * n + n), (q.h - 1 - y) * n); return { ...q, d }; };
  const F = {
    canvas: el, drawingBufferWidth: 1, drawingBufferHeight: 1,
    getContextAttributes: () => ({ alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true }), isContextLost: () => false, getError: () => 0,
    getSupportedExtensions: () => [], getExtension: () => null, checkFramebufferStatus: () => 0x8CD5, getShaderPrecisionFormat: () => ({ rangeMin: 127, rangeMax: 127, precision: 23 }),
    getParameter: p => ({ 0x1F02: 'WebGL 2.0', 0x8B8C: 'WebGL GLSL ES 3.00', 0x1F00: 'yazilim', 0x1F01: 'yazilim', 0x0D33: 8192, 0x8872: 16, 0x8B4D: 32, 0x84E0: GL.TEXTURE0 + unit, 0x8069: bound(), 0x8CA6: fbD, 0x8CAA: fbR, 0x0BA2: new Int32Array([0, 0, el.width, el.height]), 0x0C10: new Int32Array([0, 0, el.width, el.height]) }[p] ?? 0),
    activeTexture: u => { unit = u - GL.TEXTURE0; }, bindTexture: (t, x) => { units[unit] = x; }, pixelStorei: (k, v) => { if (k === GL.UNPACK_FLIP_Y_WEBGL) flip = !!v; },
    bindFramebuffer: (t, f) => { if (t !== GL.READ_FRAMEBUFFER) fbD = f; if (t !== GL.DRAW_FRAMEBUFFER) fbR = f; }, framebufferTexture2D: (t, a, tt, x) => { const f = t === GL.READ_FRAMEBUFFER ? fbR : fbD; if (f) f.tex = x; },
    texImage2D: (...a) => { const x = bound(); if (!x) return; if (a.length === 6) { const q = pixels(a[5]); x.px = flip ? turn(q) : q; } else { const [, , , w, h, , , , src, off = 0] = a; x.px = { w, h, d: src && src.BYTES_PER_ELEMENT === 1 ? new Uint8Array(src.buffer, src.byteOffset + off, w * h * 4).slice() : new Uint8Array(w * h * 4) }; } },
    texStorage2D: (t, l, f, w, h) => { const x = bound(); if (x) x.px = { w, h, d: new Uint8Array(w * h * 4) }; },
    readPixels: (x, y, w, h, f, ty, out, off = 0) => { const q = fbR?.tex?.px; if (!q || f !== GL.RGBA || ty !== GL.UNSIGNED_BYTE) throw new Error('Yazılım katmanı bu okumayı desteklemiyor'); const o = new Uint8Array(out.buffer, out.byteOffset + off * out.BYTES_PER_ELEMENT); if (!x && !y && w === q.w && h === q.h) { o.set(q.d); return; } for (let r = 0; r < Math.min(h, q.h - y); r++) o.set(q.d.subarray(((y + r) * q.w + x) * 4, ((y + r) * q.w + Math.min(x + w, q.w)) * 4), r * w * 4); },
    clientWaitSync: () => 0x911A, getSyncParameter: () => 0x9119, getShaderParameter: () => true, getProgramParameter: (p, k) => (k === 0x8B82 || k === 0x8B80 ? true : 0), getShaderInfoLog: () => '', getProgramInfoLog: () => '', getAttribLocation: () => -1, getUniformLocation: () => null, getInternalformatParameter: () => new Int32Array(0),
  };
  const ctx = new Proxy(F, { get(t, k) { if (k in t) return t[k]; if (typeof k !== 'string') return undefined; if (/^[A-Z][A-Z0-9_]*$/.test(k)) return W2?.[k] ?? GL[k]; if (/^(create|fenceSync)/.test(k)) return t[k] = () => ({}); if (real && !(k in real)) return undefined; return t[k] = () => {}; } });
  el.getContext = t => (/^webgl/.test(t) ? ctx : null); return el;
}
let has; root.SOFTGL = { make, force: () => { has = false; }, need: () => { if (has === undefined) { try { has = !!document.createElement('canvas').getContext('webgl2'); } catch { has = false; } } return !has; } };
})(globalThis);
