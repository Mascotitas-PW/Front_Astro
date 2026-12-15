import { useState } from 'react';
import '../auth/auth.css';
import { useStore } from '../hooks/useStore';
import { fetchGraphQL } from '../graphql/client';
import { getLocale } from '../i18n';

const M_SOLICITAR = `
  mutation ($email: String!) {
    solicitarRecuperacion(email: $email)
  }`;
const M_RESTABLECER = `
  mutation ($email: String!, $codigo: String!, $nuevaPassword: String!) {
    restablecerPassword(email: $email, codigo: $codigo, nuevaPassword: $nuevaPassword)
  }`;

export function RecuperarPassword() {
  const { cambiarPantalla } = useStore();
  const tx = (es, en) => (getLocale() === 'en' ? en : es);
  const [paso, setPaso] = useState('email'); // email -> codigo -> listo
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  const ejecutar = async (accion) => {
    setError(null);
    setCargando(true);
    try {
      await accion();
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  const solicitar = (e) => {
    e.preventDefault();
    ejecutar(async () => {
      await fetchGraphQL(M_SOLICITAR, { email: email.trim() });
      setPaso('codigo');
    });
  };

  const restablecer = (e) => {
    e.preventDefault();
    if (password.length < 6) return setError(tx('La contraseña debe tener al menos 6 caracteres.', 'The password must have at least 6 characters.'));
    if (password !== password2) return setError(tx('Las contraseñas no coinciden.', 'Passwords do not match.'));
    ejecutar(async () => {
      const d = await fetchGraphQL(M_RESTABLECER, { email: email.trim(), codigo, nuevaPassword: password });
      if (!d.restablecerPassword) throw new Error(tx('El código no es válido o ya venció.', 'The code is invalid or has expired.'));
      setPaso('listo');
    });
  };

  const aviso = error && <div role="alert" className="alerta alerta-error">{error}</div>;

  return (
    <div className="auth-page">
      <div className="card">
        <h1>Mascotitas</h1>
        <p className="tagline">{tx('Recuperar contraseña', 'Reset password')}</p>

        {paso === 'email' && (
          <form onSubmit={solicitar}>
            <label htmlFor="rec-email">Email</label>
            <input id="rec-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            {aviso}
            <button type="submit" className="neu-btn neu-btn-primary neu-btn-block" disabled={cargando}>
              {cargando ? tx('Enviando...', 'Sending...') : tx('Enviar código', 'Send code')}
            </button>
          </form>
        )}

        {paso === 'codigo' && (
          <form onSubmit={restablecer}>
            <p>{tx('Si el correo está registrado, recibirás un código de 8 dígitos. Vence en 10 minutos.', 'If the email is registered, you will get an 8-digit code. It expires in 10 minutes.')}</p>
            <label htmlFor="rec-codigo">{tx('Código', 'Code')}</label>
            <input id="rec-codigo" inputMode="numeric" autoComplete="one-time-code" maxLength={8} required
              value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} />
            <label htmlFor="rec-pass">{tx('Nueva contraseña', 'New password')}</label>
            <input id="rec-pass" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            <label htmlFor="rec-pass2">{tx('Confirmar contraseña', 'Confirm password')}</label>
            <input id="rec-pass2" type="password" autoComplete="new-password" required value={password2} onChange={(e) => setPassword2(e.target.value)} />
            {aviso}
            <button type="submit" className="neu-btn neu-btn-primary neu-btn-block" disabled={cargando || codigo.length !== 8}>
              {cargando ? tx('Guardando...', 'Saving...') : tx('Cambiar contraseña', 'Change password')}
            </button>
            <button type="button" className="neu-btn neu-btn-block" onClick={() => { setError(null); setCodigo(''); setPaso('email'); }}>
              {tx('Pedir otro código', 'Request another code')}
            </button>
          </form>
        )}

        {paso === 'listo' && <p role="status">{tx('Tu contraseña se cambió. Ya puedes iniciar sesión.', 'Your password was changed. You can now log in.')}</p>}

        <button type="button" className="neu-btn neu-btn-block" onClick={() => cambiarPantalla('LOGIN')}>
          {tx('Volver a iniciar sesión', 'Back to log in')}
        </button>
      </div>
    </div>
  );
}
