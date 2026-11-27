import Link from 'next/link';
import { useRouter } from 'next/router';
import { Layout } from '../components/Layout';
import { Icon } from '../components/Icon';
import { useSession } from '../lib/session';
export default function Cuenta() {
  const { user, signOut } = useSession();
  const router = useRouter();
  return (
    <Layout title="Mi cuenta">
      <div className="page-heading">
        <div>
          <span className="eyebrow">TU ESPACIO</span>
          <h1>Mi cuenta</h1>
          <p>La información con la que cuidás a tus mascotas.</p>
        </div>
      </div>
      <section className="panel account-panel">
        <dl className="detail-grid">
          <div>
            <dt>Nombre</dt>
            <dd>{user?.name}</dd>
          </div>
          <div>
            <dt>Correo electrónico</dt>
            <dd>{user?.email}</dd>
          </div>
          <div>
            <dt>Teléfono</dt>
            <dd>{user?.phone || 'Sin especificar'}</dd>
          </div>
        </dl>
        <div className="button-row">
          <Link href="/dispositivos" className="button secondary">
            <Icon name="device" />
            Mis dispositivos
          </Link>
          <button
            className="button secondary"
            onClick={() => {
              signOut();
              void router.replace('/login');
            }}
          >
            <Icon name="logout" />
            Cerrar sesión
          </button>
        </div>
      </section>
    </Layout>
  );
}
