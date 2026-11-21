import Head from 'next/head';
import { useEffect, useState } from 'react';

type Health = { status: string; database: string };
type Connection =
  | { state: 'checking' }
  | { state: 'ready'; health: Health }
  | { state: 'error'; message: string };

export default function Home() {
  const [connection, setConnection] = useState<Connection>({ state: 'checking' });

  useEffect(() => {
    const controller = new AbortController();

    async function checkConnection() {
      try {
        const response = await fetch('/api/health', { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const health = (await response.json()) as Health;
        setConnection({ state: 'ready', health });
      } catch (error) {
        if (controller.signal.aborted) return;
        setConnection({
          state: 'error',
          message: error instanceof Error ? error.message : 'Error desconocido',
        });
      }
    }

    void checkConnection();
    return () => controller.abort();
  }, []);

  return (
    <>
      <Head>
        <title>Seguimiento de mascotas · TP Final</title>
        <meta name="description" content="Estado inicial del entorno local del TP" />
      </Head>
      <main>
        <p className="eyebrow">TP Final · Grupo Rodriguez</p>
        <h1>Entorno local preparado</h1>
        <p>
          Esta página verifica la conexión entre Next.js, NestJS y PostgreSQL.
          Las funciones del producto se desarrollarán después.
        </p>
        <section aria-live="polite">
          <h2>Estado de los servicios</h2>
          {connection.state === 'checking' && <p>Consultando el backend…</p>}
          {connection.state === 'ready' && (
            <ul>
              <li>Backend: {connection.health.status}</li>
              <li>PostgreSQL: {connection.health.database}</li>
            </ul>
          )}
          {connection.state === 'error' && (
            <p className="error">No se pudo conectar: {connection.message}</p>
          )}
        </section>
      </main>
    </>
  );
}

