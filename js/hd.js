// Double-detail scenery for computers. The game starts on the ordinary sheets and changes over when the sharper ones are ready.
// Left out on phones, on devices short of memory, and where the graphics card cannot read the packed form: those keep the ordinary sheets.
export const roomy = gl => { const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; return !touch && !(navigator.deviceMemory < 4) && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 8192 && !!gl.getExtension('WEBGL_compressed_texture_s3tc'); };
export function sharpen(R, n, done) {
  const gl = R.gl, X = gl.getExtension('WEBGL_compressed_texture_s3tc'), w = 8192, h = R.atlasH * 2; if (!X) return null; let t, q = [], over = false, W;
  try { W = new Worker(new URL('./hd-worker.js', import.meta.url), { type: 'module' }); } catch { return null; }
  const bind = () => { gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); }, quit = () => { over = true; W.terminate(); if (t) gl.deleteTexture(t); t = null; q = []; };
  while (gl.getError()) ; t = gl.createTexture(); bind(); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 4, X.COMPRESSED_RGBA_S3TC_DXT5_EXT, w, h, n); if (gl.getError()) { quit(); return null; }
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v); { const A = gl.getExtension('EXT_texture_filter_anisotropic'); if (A) gl.texParameterf(gl.TEXTURE_2D_ARRAY, A.TEXTURE_MAX_ANISOTROPY_EXT, 2); }
  W.onmessage = e => q.push(e.data); W.onerror = () => { quit(); done?.(false); }; W.postMessage({ base: new URL('../art/', import.meta.url).href, n });
  /* a little each frame, so nothing stutters */
  return { step(max = 6) { if (over) return false; for (let i = 0; i < max && q.length; i++) { const m = q.shift(); if (m.fail) { console.info('Keeping the ordinary scenery:', m.fail); quit(); done?.(false); return false; } if (m.done) { over = true; W.terminate(); bind(); R.hd = t; done?.(true); return false; } bind(); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, m.l, 0, m.y, m.z, m.w, m.h, 1, X.COMPRESSED_RGBA_S3TC_DXT5_EXT, m.d); } return true; }, quit };
}
