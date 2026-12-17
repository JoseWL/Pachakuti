/** Ingreso por estudiante: el juego no empieza hasta que hay una sesión propia. */
export class AuthScreen {
  constructor(api) {
    this.api = api;
    this.root = document.getElementById('auth-dialog');
    this.form = document.getElementById('auth-form');
    this.error = document.getElementById('auth-error');
    this.root.addEventListener('cancel', (e) => e.preventDefault()); // Esc no salta el ingreso
  }

  get isOpen() {
    return this.root.open;
  }

  /** Devuelve el usuario con sesión; si no hay, pide ingresar o crear la cuenta. */
  async require() {
    const current = await this.api.currentUser();
    if (current) return current;

    this.root.showModal();
    return new Promise((resolve) => {
      this.form.onsubmit = async (e) => {
        e.preventDefault();
        const creating = e.submitter?.value === 'register';
        const data = new FormData(this.form);
        const username = String(data.get('username')).trim();
        this.error.textContent = 'Un momento…';
        const res = await this.api.authenticate(creating ? 'register' : 'login', username, String(data.get('password')));
        if (!res.user) {
          this.error.textContent = res.message;
          return;
        }
        this.form.reset();
        this.error.textContent = '';
        this.root.close();
        resolve(res.user);
      };
    });
  }
}
