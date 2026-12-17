// Versión para GitHub Pages: el backend Flask se ejecuta dentro del navegador (Pyodide)
// y las llamadas a /api/ se atienden localmente. El progreso queda en este equipo.
(() => {
  const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
  const COOKIE = 'pachakuti_sesion';
  const fetchReal = window.fetch.bind(window);

  const aviso = document.createElement('div');
  aviso.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;background:#1a120b;color:#f4d58d;font:18px sans-serif';
  aviso.textContent = 'Preparando el juego… La primera vez puede tardar un poco.';
  document.addEventListener('DOMContentLoaded', () => { if (!listo) document.body.append(aviso); });
  let listo = false;

  const cargarScript = (src) => new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = mal;
    document.head.append(s);
  });

  async function iniciar() {
    await cargarScript(PYODIDE + 'pyodide.js');
    const py = await loadPyodide({ indexURL: PYODIDE });
    await py.loadPackage('micropip');
    await py.pyimport('micropip').install(['flask==3.0.3', 'werkzeug==3.0.4', 'flask-cors==5.0.0']);

    py.FS.mkdirTree('/datos');
    py.FS.mount(py.FS.filesystems.IDBFS, {}, '/datos');
    await sincronizar(py, true);

    const zip = await (await fetchReal('juego.zip')).arrayBuffer();
    py.unpackArchive(zip, 'zip', { extractDir: '/app' });
    await py.runPythonAsync(PUENTE);
    await sincronizar(py, false);
    return py;
  }

  const sincronizar = (py, leer) => new Promise((ok, mal) => py.FS.syncfs(leer, (e) => (e ? mal(e) : ok())));

  const PUENTE = `
import sys, os, json, hashlib, secrets
sys.path.insert(0, "/app")
os.environ["SQLITE_DB_PATH"] = "/datos/pachakuti.db"

# Este Python no trae pbkdf2 ni scrypt (OpenSSL): se define una versión mínima.
# Las cuentas solo existen en este navegador.
if not hasattr(hashlib, "pbkdf2_hmac"):
    import hmac
    def _pbkdf2(nombre, clave, sal, vueltas, dklen=None):
        u = hmac.new(clave, sal + (1).to_bytes(4, "big"), nombre).digest()
        t = int.from_bytes(u, "big")
        for _ in range(vueltas - 1):
            u = hmac.new(clave, u, nombre).digest()
            t ^= int.from_bytes(u, "big")
        return t.to_bytes(len(u), "big")[:dklen]
    hashlib.pbkdf2_hmac = _pbkdf2

import werkzeug.security as ws
_gen = ws.generate_password_hash
ws.generate_password_hash = lambda p, method="pbkdf2:sha256:1000", salt_length=16: _gen(p, method, salt_length)

from backend.app import create_app
app = create_app()
clave = "/datos/clave"
if not os.path.exists(clave):
    with open(clave, "w") as f:
        f.write(secrets.token_hex(32))
app.secret_key = open(clave).read()
cliente = app.test_client()

def atender(metodo, ruta, cuerpo, cookie):
    if cookie:
        cliente.set_cookie("session", cookie)
    else:
        cliente.delete_cookie("session")
    r = cliente.open(ruta, method=metodo, data=cuerpo or None, content_type="application/json")
    c = cliente.get_cookie("session")
    return json.dumps({"estado": r.status_code, "cuerpo": r.get_data(as_text=True), "cookie": c.value if c else ""})
`;

  const arranque = iniciar();
  arranque.then(() => { listo = true; aviso.remove(); })
    .catch((e) => { console.error(e); aviso.textContent = 'No se pudo cargar el juego. Revisa tu conexión y recarga la página.'; });

  let cola = Promise.resolve();
  window.fetch = (entrada, opciones = {}) => {
    if (typeof entrada !== 'string' || !entrada.startsWith('/api/')) return fetchReal(entrada, opciones);
    const turno = cola.then(async () => {
      const py = await arranque;
      const atender = py.globals.get('atender');
      const r = JSON.parse(atender(opciones.method || 'GET', entrada, opciones.body || '', localStorage.getItem(COOKIE) || ''));
      atender.destroy();
      if (r.cookie) localStorage.setItem(COOKIE, r.cookie); else localStorage.removeItem(COOKIE);
      await sincronizar(py, false);
      return new Response(r.cuerpo, { status: r.estado, headers: { 'Content-Type': 'application/json' } });
    });
    cola = turno.catch(() => {});
    return turno;
  };
})();
