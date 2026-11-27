import Link from 'next/link';
import { useState } from 'react';
import { Layout } from '../components/Layout';
import { Icon } from '../components/Icon';
import { PetForm } from '../components/PetForm';
import { Empty, Loading, Notice, Pagination, PetPhoto } from '../components/ui';
import { useResource } from '../lib/use-resource';
import { Page, Pet, roleLabel, speciesLabel } from '../lib/types';

export default function Mascotas() {
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const pets = useResource<Page<Pet>>(`/pets?page=${page}&limit=12`, 30000);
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
      {pets.loading && !pets.data ? (
        <Loading />
      ) : (
        pets.data && (
          <>
            {pets.data.data.length ? (
              <div className="pet-grid">
                {pets.data.data.map((pet) => (
                  <Link href={`/mascotas/${pet.id}`} key={pet.id} className="pet-card">
                    <PetPhoto src={pet.photoUrl} name={pet.name} hero />
                    <div className="pet-card-body">
                      <span className="role-chip">{roleLabel[pet.role || 'owner']}</span>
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
            <Pagination page={page} total={pets.data.meta?.total || 0} onChange={setPage} />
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
