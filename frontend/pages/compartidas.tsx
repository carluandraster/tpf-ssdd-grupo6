import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { Empty, Loading, Notice, Pagination, PetPhoto } from '../components/ui';
import { useSession } from '../lib/session';
import { useResource } from '../lib/use-resource';
import { expiration } from '../lib/format';
import { Page, Pet, roleLabel } from '../lib/types';

const PAGE_SIZE = 12;

export default function Compartidas() {
  const { variants } = useSession();
  const enabled = variants.includes('sharing-roles');
  const [page, setPage] = useState(1);
  const pets = useResource<Page<Pet>>(
    enabled ? `/pets/shared?page=${page}&limit=${PAGE_SIZE}` : null,
    5000,
  );
  const total = pets.data?.meta?.total;
  const lastPage = total === undefined ? page : Math.max(1, Math.ceil(total / PAGE_SIZE));
  useEffect(() => {
    if (page > lastPage) setPage(lastPage);
  }, [page, lastPage]);
  return (
    <Layout title="Compartidas">
      <div className="page-heading">
        <div>
          <span className="eyebrow">CUIDAR, ENTRE TODOS</span>
          <h1>Compartidas conmigo</h1>
          <p>Las mascotas que otras personas te confiaron.</p>
        </div>
      </div>
      {!enabled ? (
        <Empty icon="people" title="Función no disponible">
          El servidor conectado no ofrece accesos compartidos.
        </Empty>
      ) : (
        <>
          <Notice error>{pets.error}</Notice>
          {pets.error && (
            <button className="button secondary" onClick={pets.reload}>
              Reintentar
            </button>
          )}
          {(pets.loading && !pets.data) || page > lastPage ? (
            <Loading />
          ) : (
            pets.data && (
              <>
                {pets.data.data.length ? (
                  <div className="pet-grid">
                    {pets.data.data.map((pet) => (
                      <section className="panel shared-card" key={pet.id}>
                        <header>
                          <PetPhoto name={pet.name} src={pet.photoUrl} />
                          <h2>{pet.name}</h2>
                        </header>
                        <span className="role-chip">
                          {roleLabel[pet.role === 'caregiver' ? 'caregiver' : 'viewer']}
                        </span>
                        <p style={{ marginTop: 14 }}>
                          Compartida por {pet.ownerName || pet.ownerEmail || 'su propietario'}.
                        </p>
                        <p>{expiration(pet.expiresAt)}</p>
                        <Link className="button secondary" href={`/mascotas/${pet.id}`}>
                          Ver seguimiento
                        </Link>
                      </section>
                    ))}
                  </div>
                ) : (
                  <Empty icon="people" title="El cuidado se comparte">
                    Cuando alguien te dé acceso a su mascota, aparecerá acá.
                  </Empty>
                )}
                <Pagination page={page} total={total ?? 0} limit={PAGE_SIZE} onChange={setPage} />
              </>
            )
          )}
        </>
      )}
    </Layout>
  );
}
