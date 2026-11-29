import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { Icon } from '../components/Icon';
import { PetForm } from '../components/PetForm';
import { Empty, Loading, Notice, Pagination, PetPhoto } from '../components/ui';
import { loadOwnedPets } from '../lib/owned-pets';
import { useSession } from '../lib/session';
import { useResource } from '../lib/use-resource';
import { Page, Pet, roleLabel, speciesLabel } from '../lib/types';

const PAGE_SIZE = 12;

export default function Mascotas() {
  const { ready, variants, error: sessionError } = useSession();
  const sharing = variants.includes('sharing-roles');
  const canLoad = ready && !sessionError;
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const owned = useResource<Pet[]>(canLoad && sharing ? '/pets' : null, 30000, loadOwnedPets);
  const base = useResource<Page<Pet>>(
    canLoad && !sharing ? `/pets?page=${page}&limit=${PAGE_SIZE}` : null,
    30000,
  );
  const pets = sharing ? owned : base;
  const total = sharing ? owned.data?.length : base.data?.meta?.total;
  const lastPage = total === undefined ? page : Math.max(1, Math.ceil(total / PAGE_SIZE));
  const visiblePage = Math.min(page, lastPage);
  useEffect(() => {
    if (page > visiblePage) setPage(visiblePage);
  }, [page, visiblePage]);

  const offset = (visiblePage - 1) * PAGE_SIZE;
  const items = sharing ? owned.data?.slice(offset, offset + PAGE_SIZE) : base.data?.data;

  return (
    <Layout title="Mascotas">
      <div className="page-heading">
        <div>
          <span className="eyebrow">SU PEQUEÑO MUNDO</span>
          <h1>Mis mascotas</h1>
          <p>Tu compañía de todos los días, siempre cerca.</p>
        </div>
        <button className="button primary" onClick={() => setAdding(true)}>
          <Icon name="plus" />
          Agregar mascota
        </button>
      </div>
      <Notice error>{pets.error}</Notice>
      {pets.error && (
        <button className="button secondary" onClick={pets.reload}>
          Reintentar
        </button>
      )}
      {(pets.loading && !items) || (!sharing && page !== visiblePage) ? (
        <Loading />
      ) : (
        items && (
          <>
            {items.length ? (
              <div className="pet-grid">
                {items.map((pet) => (
                  <Link href={`/mascotas/${pet.id}`} key={pet.id} className="pet-card">
                    <PetPhoto src={pet.photoUrl} name={pet.name} hero />
                    <div className="pet-card-body">
                      <span className="role-chip">{roleLabel.owner}</span>
                      <h2>{pet.name}</h2>
                      <p>{pet.breed || speciesLabel[pet.species] || pet.species}</p>
                      <span className="card-bottom">
                        <span>
                          <Icon name="device" size={17} />
                          {pet.deviceId ? 'Dispositivo vinculado' : 'Sin dispositivo'}
                        </span>
                        <Icon name="chevron" size={16} />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <Empty
                title="Tu primera mascota te espera"
                action={
                  <button className="button primary" onClick={() => setAdding(true)}>
                    Agregar mascota
                  </button>
                }
              >
                Creá su ficha para empezar a seguirla y compartir su cuidado.
              </Empty>
            )}
            <Pagination page={visiblePage} total={total ?? 0} limit={PAGE_SIZE} onChange={setPage} />
          </>
        )
      )}
      {adding && (
        <PetForm
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            setPage(1);
            pets.reload();
          }}
        />
      )}
    </Layout>
  );
}
