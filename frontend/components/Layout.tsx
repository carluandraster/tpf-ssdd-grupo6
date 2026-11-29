import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ReactNode, useEffect } from 'react';
import { useSession } from '../lib/session';
import { Icon, IconName } from './Icon';
import { Loading, Notice } from './ui';

export function Brand() {
  return (
    <span className="brand">
      <Icon name="paw" size={38} />
      <span>
        Seguimiento de mascotas<small>GRUPO 6 · RODRÍGUEZ</small>
      </span>
    </span>
  );
}
export function Layout({
  children,
  title = 'Panel',
  preview = false,
}: {
  children: ReactNode;
  title?: string;
  preview?: boolean;
}) {
  const { ready, token, user, error, retry, variants } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (!preview && ready && !token) void router.replace('/login');
  }, [ready, token, preview, router]);
  const navigation: { href: string; label: string; icon: IconName; mobile?: boolean }[] = [
    { href: '/', label: 'Panel', icon: 'home' },
    { href: '/mascotas', label: 'Mascotas', icon: 'pets' },
    { href: '/dispositivos', label: 'Dispositivos', icon: 'device', mobile: false },
    ...(preview || variants.includes('sharing-roles')
      ? [{ href: '/compartidas', label: 'Compartidas', icon: 'people' as IconName }]
      : []),
    { href: '/cuenta', label: 'Mi cuenta', icon: 'user' },
  ];
  const active = (href: string) =>
    href === '/' ? ['/', '/preview'].includes(router.pathname) : router.pathname.startsWith(href);
  return (
    <>
      <Head>
        <title>{`${title} · Seguimiento de mascotas`}</title>
        <meta
          name="description"
          content="Tus mascotas, su ubicación y quienes las cuidan, en un solo lugar."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <a className="skip-link" href="#contenido">
        Ir al contenido
      </a>
      <header className="header">
        <div className="container header-inner">
          <Link href={preview ? '/preview' : '/'} className="brand-link">
            <Brand />
          </Link>
          <Link
            href={preview ? '/login' : '/cuenta'}
            className="account-link"
            aria-label={preview ? 'Iniciar sesión' : 'Mi cuenta'}
          >
            <span className="account-avatar" aria-hidden="true">
              {(preview ? 'Ana' : user?.name || 'U').slice(0, 1).toUpperCase()}
            </span>
            <span className="account-name">{preview ? 'Ana' : user?.name?.split(' ')[0] || 'Mi cuenta'}</span>
            <Icon name="chevron" size={14} />
          </Link>
        </div>
      </header>
      <nav className="desktop-nav" aria-label="Principal">
        <div className="container nav-inner">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={preview && item.href === '/' ? '/preview' : item.href}
              className={active(item.href) ? 'active' : ''}
              aria-current={active(item.href) ? 'page' : undefined}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
      <main id="contenido" className="container main-content" tabIndex={-1}>
        {preview && (
          <div className="preview-banner">
            <span>
              <strong>Vista de ejemplo</strong> · Datos ilustrativos, sin conexión a dispositivos.
            </span>
            <Link href="/login">Entrar a mi cuenta</Link>
          </div>
        )}
        {!preview && (!ready || !token) ? (
          <Loading label="Preparando tu cuenta…" />
        ) : !preview && error ? (
          <>
            <Notice error>{error}</Notice>
            <button className="button secondary" onClick={retry}>
              Reintentar
            </button>
          </>
        ) : (
          children
        )}
      </main>
      <footer className="footer container">
        <span>
          <Icon name="paw" size={17} /> Cerca, estés donde estés.
        </span>
        <span>Seguimiento de mascotas · Grupo 6</span>
      </footer>
      <nav className="mobile-nav" aria-label="Navegación móvil">
        {navigation
          .filter((item) => item.mobile !== false)
          .map((item) => (
            <Link
              key={item.href}
              href={preview && item.href === '/' ? '/preview' : item.href}
              className={active(item.href) ? 'active' : ''}
              aria-current={active(item.href) ? 'page' : undefined}
            >
              <Icon name={item.icon} />
              <span>{item.label === 'Mi cuenta' ? 'Cuenta' : item.label}</span>
            </Link>
          ))}
      </nav>
    </>
  );
}
