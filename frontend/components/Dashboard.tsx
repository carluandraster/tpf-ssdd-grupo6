import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useSession } from '../lib/session';
import { useResource } from '../lib/use-resource';
import { resourceId } from '../lib/api';
import { Page, Pet, Share, speciesLabel } from '../lib/types';
import { Icon } from './Icon';
import { PetOverview } from './PetOverview';
import { DeletePet, PetForm } from './PetForm';
import { ManageShares, SharesCard } from './Shares';
import { CommandForm } from './CommandForm';
import { Empty, Loading, Notice, Pagination, PetPhoto } from './ui';

const examplePet: Pet = {
  id: 'ejemplo-luna',
  name: 'Luna',
  species: 'dog',
  breed: 'Caniche',
  birthDate: '2022-05-14',
  photoUrl: '/images/pet-dog.png',
  deviceId: 'ejemplo',
  role: 'owner',
  createdAt: '',
  updatedAt: '',
};
const exampleShares: Share[] = [
  {
    id: 'uno',
    petId: 'ejemplo-luna',
    userId: 'uno',
    userName: 'Martín',
    userEmail: 'martin@ejemplo.com',
    role: 'caregiver',
    expiresAt: null,
  },
  {
    id: 'dos',
    petId: 'ejemplo-luna',
    userId: 'dos',
    userName: 'Sofía',
    userEmail: 'sofia@ejemplo.com',
    role: 'viewer',
    expiresAt: null,
  },
];
export function Dashboard({ petId, preview = false }: { petId?: string; preview?: boolean }) {
  const router = useRouter();
  const { user, variants } = useSession();
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState('');
const refreshMs = variants.includes('sharing-roles')
  ? 5000
  : 30000;

const pets = useResource<Page<Pet>>(
  !preview && !petId ? `/pets?page=${page}&limit=8` : null,
  refreshMs,
);

const detail = useResource<Pet>(
  !preview && petId ? `/pets/${resourceId(petId)}` : null,
  refreshMs,
);
  const [dialog, setDialog] = useState<
    'add' | 'edit' | 'delete' | 'share' | 'sound' | 'interval' | null
  >(null);
  const [notice, setNotice] = useState('');
  const [shareVersion, setShareVersion] = useState(0);
  const data = preview ? [examplePet] : pets.data?.data || [];
  const pet = petId ? detail.data : data.find((item) => item.id === selected) || data[0];
  const sharing = preview || variants.includes('sharing-roles');
  const open = (value: typeof dialog) => {
    if (preview)
      setNotice('Esta es una vista de ejemplo. Iniciá sesión para administrar tus mascotas.');
    else {
      if (pet && value !== 'add') setSelected(pet.id);
      setDialog(value);
    }
  };
  const close = () => {
    setDialog(null);
    setShareVersion((n) => n + 1);
    detail.reload();
    pets.reload();
  };
  const error = petId ? detail.error : pets.error;
  const loading = petId ? detail.loading : pets.loading;
  return (
    <>
      <div className="page-heading">
        <div>
          {petId ? (
            <Link href="/mascotas" className="text-link breadcrumb">
              Mis mascotas
            </Link>
          ) : (
            <span className="eyebrow">UN NUEVO DÍA, JUNTOS</span>
          )}
          <h1>
            {petId
              ? 'Su pequeño mundo'
              : `Hola, ${preview ? 'Ana' : user?.name.split(' ')[0] || ''}`}
          </h1>
          <p>El seguimiento de tus mascotas, en un solo lugar.</p>
        </div>
        <div className="heading-actions">
          <Link href="/dispositivos" className="button secondary mobile-device-link">
            <Icon name="device" size={19} />
            Dispositivos
          </Link>
          <button className="button primary" onClick={() => open('add')}>
            <Icon name="plus" size={20} />
            Agregar mascota
          </button>
        </div>
      </div>
      <Notice>{notice}</Notice>
      <Notice error>{error}</Notice>
      {error && (
        <button
          className="button secondary"
          onClick={() => (petId ? detail.reload() : pets.reload())}
        >
          Reintentar
        </button>
      )}
      {!petId && data.length > 0 && (
        <div className="pet-selector" aria-label="Elegir mascota">
          {data.map((item) => (
            <button
              key={item.id}
              className={item.id === pet?.id ? 'selected' : ''}
              onClick={() => {
                setSelected(item.id);
                setDialog(null);
                setNotice('');
              }}
              aria-pressed={item.id === pet?.id}
            >
              <PetPhoto src={item.photoUrl} name={item.name} />
              <span className="pet-selector-label">{item.name}</span>
            </button>
          ))}
          {preview && <span className="selector-hint">Tu mascota, en el centro de todo.</span>}
        </div>
      )}
      {loading && !pet && !preview ? (
        <Loading label="Buscando a tus mascotas…" />
      ) : pet ? (
        <>
          <PetOverview
            pet={pet}
            sharing={sharing}
            onShare={() => open('share')}
            onSound={() => open('sound')}
            demo={preview}
          >
            <SharesCard
              key={`${pet.id}-${shareVersion}`}
              pet={pet}
              onManage={() => open('share')}
              demo={preview ? exampleShares : undefined}
            />
          </PetOverview>
          {petId && (
            <section className="panel detail-card" id="ficha">
              <div className="section-heading">
                <h2>
                  <Icon name="file" />
                  La ficha de {pet.name}
                </h2>
                {(pet.role || 'owner') === 'owner' && (
                  <button className="button secondary small" onClick={() => open('edit')}>
                    <Icon name="edit" size={17} />
                    Editar
                  </button>
                )}
              </div>
              <dl className="detail-grid">
                <div>
                  <dt>Nombre</dt>
                  <dd>{pet.name}</dd>
                </div>
                <div>
                  <dt>Especie</dt>
                  <dd>{speciesLabel[pet.species] || pet.species}</dd>
                </div>
                <div>
                  <dt>Raza</dt>
                  <dd>{pet.breed || 'Sin especificar'}</dd>
                </div>
                <div>
                  <dt>Nacimiento</dt>
                  <dd>
                    {pet.birthDate?.slice(0, 10).split('-').reverse().join('/') ||
                      'Sin especificar'}
                  </dd>
                </div>
                <div>
                  <dt>Dispositivo</dt>
                  <dd>{pet.deviceId || 'Sin vincular'}</dd>
                </div>
              </dl>
              <div className="detail-actions">
                {(pet.role || 'owner') === 'owner' && (
                  <>
                    <Link className="button secondary" href={`/dispositivos?pet=${pet.id}`}>
                      <Icon name="device" />
                      Gestionar dispositivo
                    </Link>
                    <button className="text-button danger-text" onClick={() => open('delete')}>
                      Eliminar mascota
                    </button>
                  </>
                )}
                {sharing && pet.role !== 'viewer' && pet.deviceId && (
                  <button className="button secondary" onClick={() => open('interval')}>
                    <Icon name="clock" />
                    Frecuencia de reporte
                  </button>
                )}
              </div>
            </section>
          )}
        </>
      ) : (
        !error &&
        !loading && (
          <Empty
            title="Todo empieza con una mascota"
            action={
              <button className="button primary" onClick={() => open('add')}>
                <Icon name="plus" />
                Agregar mi primera mascota
              </button>
            }
          >
            Creá su ficha, vinculá un dispositivo y acompañala donde esté.
          </Empty>
        )
      )}
      {!petId && pets.data && (
        <Pagination page={page} limit={8} total={pets.data.meta?.total || 0} onChange={setPage} />
      )}
      {(dialog === 'add' || (dialog === 'edit' && pet)) && (
        <PetForm
          pet={dialog === 'edit' ? pet || undefined : undefined}
          onClose={close}
          onSaved={(saved) => {
            close();
            setPage(1);
            setSelected(saved.id);
            setNotice('Los datos de tu mascota se guardaron.');
          }}
        />
      )}
      {dialog === 'delete' && pet && (
        <DeletePet
          pet={pet}
          onClose={close}
          onDeleted={() => {
            close();
            void router.push('/mascotas');
          }}
        />
      )}
      {dialog === 'share' && pet && <ManageShares pet={pet} onClose={close} />}
      {(dialog === 'sound' || dialog === 'interval') && pet && (
        <CommandForm pet={pet} interval={dialog === 'interval'} onClose={close} />
      )}
    </>
  );
}
