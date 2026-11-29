import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FormEvent, useEffect, useId, useState } from 'react';
import { api, json, message } from '../lib/api';
import { useSession } from '../lib/session';
import { AuthToken } from '../lib/types';
import { Brand } from './Layout';
import { Icon } from './Icon';
import { Notice } from './ui';

export function AuthForm({ register = false }: { register?: boolean }) {
  const { signIn, ready, user, token } = useSession();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);
  const passwordId = useId();
  const passwordHintId = `${passwordId}-hint`;
  useEffect(() => {
    if (ready && user && token) void router.replace('/');
  }, [ready, user, token, router]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      const auth = await api<AuthToken>(
        register ? '/auth/register' : '/auth/login',
        null,
        json('POST', {
          email: String(form.get('email')).trim(),
          password: form.get('password'),
          ...(register
            ? {
                name: String(form.get('name')).trim(),
                ...(form.get('phone') ? { phone: String(form.get('phone')).trim() } : {}),
              }
            : {}),
        }),
      );
      signIn(auth);
      await router.replace('/');
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Head>
        <title>{`${register ? 'Crear cuenta' : 'Iniciar sesión'} · Seguimiento de mascotas`}</title>
      </Head>
      <div className="auth-page">
        <header className="auth-header">
          <Link href="/login" className="brand-link">
            <Brand />
          </Link>
          <Link href="/preview" className="text-link">
            Conocer el panel
          </Link>
        </header>
        <main className="auth-grid">
          <section className="auth-story">
            <span className="eyebrow">SIEMPRE CERCA</span>
            <h1>
              Su mundo.
              <br />
              Tu tranquilidad.
            </h1>
            <p>Seguí a tus mascotas y compartí su cuidado con las personas que más querés.</p>
            <div className="auth-dog">
              <img src="/images/pet-dog.png" alt="Perro de pelo rizado sentado" />
            </div>
            <div className="story-caption">
              <Icon name="shield" />
              <span>Un lugar para vos y quienes las cuidan.</span>
            </div>
          </section>
          <section className="auth-card">
            <span className="eyebrow">BIENVENIDO A CASA</span>
            <h2>{register ? 'Creá tu cuenta' : 'Qué bueno verte'}</h2>
            <p className="muted">
              {register
                ? 'Empezá a cuidar, seguir y compartir.'
                : 'Ingresá para encontrarte con tus mascotas.'}
            </p>
            {router.query.expired && (
              <Notice error>Tu sesión venció. Ingresá de nuevo para continuar.</Notice>
            )}
            <Notice error>{error}</Notice>
            <form onSubmit={submit} className="form-stack" aria-busy={busy}>
              {register && (
                <label>
                  Nombre
                  <input
                    name="name"
                    required
                    maxLength={120}
                    autoComplete="name"
                    placeholder="Tu nombre"
                    disabled={busy}
                  />
                </label>
              )}
              <label>
                Correo electrónico
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="vos@ejemplo.com"
                  disabled={busy}
                />
              </label>
              <div className="form-field">
                <label htmlFor={passwordId}>Contraseña</label>
                <div className="password-field">
                  <input
                    id={passwordId}
                    name="password"
                    type={visible ? 'text' : 'password'}
                    required
                    minLength={register ? 8 : undefined}
                    autoComplete={register ? 'new-password' : 'current-password'}
                    placeholder={register ? undefined : 'Tu contraseña'}
                    disabled={busy}
                    aria-describedby={register ? passwordHintId : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setVisible(!visible)}
                    aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    aria-controls={passwordId}
                    disabled={busy}
                  >
                    {visible ? 'Ocultar' : 'Ver'}
                  </button>
                </div>
                {register && (
                  <p className="field-hint" id={passwordHintId}>Usá al menos 8 caracteres.</p>
                )}
              </div>
              {register && (
                <label>
                  Teléfono <span className="optional">(opcional)</span>
                  <input name="phone" type="tel" autoComplete="tel" disabled={busy} />
                </label>
              )}
              <button className="button primary full" disabled={busy}>
                {busy ? 'Un momento…' : register ? 'Crear mi cuenta' : 'Iniciar sesión'}
              </button>
            </form>
            <p className="auth-switch">
              {register ? '¿Ya tenés cuenta?' : '¿Es tu primera vez?'}{' '}
              <Link href={register ? '/login' : '/registro'}>
                {register ? 'Iniciá sesión' : 'Creá tu cuenta'}
              </Link>
            </p>
          </section>
        </main>
        <footer className="auth-footer">Seguimiento de mascotas · TP Final · Grupo 6</footer>
      </div>
    </>
  );
}
