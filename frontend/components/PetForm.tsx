import { FormEvent, useState } from 'react';
import { api, ApiError, json, message, resourceId } from '../lib/api';
import { Pet } from '../lib/types';
import { useSession } from '../lib/session';
import { Modal, Notice } from './ui';

export function PetForm({
  pet,
  onClose,
  onSaved,
}: {
  pet?: Pet;
  onClose: () => void;
  onSaved: (pet: Pet) => void;
}) {
  const { token } = useSession();
  const [error, setError] = useState('');
  const [fields, setFields] = useState<{ field: string; message: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setFields([]);
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) || '').trim();
    const body = {
      name: value('name'),
      species: value('species'),
      breed: value('breed') || null,
      birthDate: value('birthDate') || null,
      photoUrl: value('photoUrl') || null,
    };
    if (!body.name) {
      setError('Ingresá un nombre para tu mascota.');
      setBusy(false);
      return;
    }
    try {
      onSaved(
        await api<Pet>(
          pet ? `/pets/${resourceId(pet.id)}` : '/pets',
          token,
          json(pet ? 'PATCH' : 'POST', body),
        ),
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === 0 && !pet) {
        setUncertain(true);
        setError(
          'No recibimos confirmación. Cerrá este formulario y actualizá el listado antes de volver a crear la mascota.',
        );
      } else setError(message(error));
      if (error instanceof ApiError) setFields(error.fields || []);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={pet ? `Editar a ${pet.name}` : 'Una nueva compañía'}
      onClose={onClose}
      busy={busy}
    >
      <p className="muted">Solo necesitamos su nombre y especie para empezar.</p>
      <Notice error>{error}</Notice>
      {fields.length > 0 && (
        <ul className="field-errors">
          {fields.map((field, index) => (
            <li key={index}>
              {field.field}: {field.message}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="form-stack">
        <fieldset disabled={busy || uncertain}>
          <label>
            Nombre
            <input
              name="name"
              required
              maxLength={120}
              defaultValue={pet?.name}
              placeholder="¿Cómo se llama?"
            />
          </label>
          <label>
            Especie
            <select name="species" defaultValue={pet?.species || 'dog'}>
              <option value="dog">Perro</option>
              <option value="cat">Gato</option>
              <option value="other">Otra especie</option>
              {pet && !['dog', 'cat', 'other'].includes(pet.species) && (
                <option value={pet.species}>{pet.species}</option>
              )}
            </select>
          </label>
          <div className="form-row">
            <label>
              Raza <span className="optional">(opcional)</span>
              <input name="breed" maxLength={120} defaultValue={pet?.breed || ''} />
            </label>
            <label>
              Nacimiento <span className="optional">(opcional)</span>
              <input
                name="birthDate"
                type="date"
                defaultValue={pet?.birthDate?.slice(0, 10) || ''}
              />
            </label>
          </div>
          <label>
            URL de la foto <span className="optional">(opcional)</span>
            <input
              name="photoUrl"
              type="url"
              pattern="https?://.*"
              maxLength={2048}
              defaultValue={pet?.photoUrl?.startsWith('http') ? pet.photoUrl : ''}
              placeholder="https://…"
            />
            <span className="field-hint">
              Un enlace público a una imagen. Una foto recortada luce mejor sobre el círculo.
            </span>
          </label>
        </fieldset>
        <div className="modal-actions">
          <button className="button secondary" type="button" disabled={busy} onClick={onClose}>
            Cancelar
          </button>
          <button className="button primary" disabled={busy || uncertain}>
            {busy ? 'Guardando…' : pet ? 'Guardar cambios' : 'Agregar mascota'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
export function DeletePet({
  pet,
  onClose,
  onDeleted,
}: {
  pet: Pet;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const { token } = useSession();
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api(`/pets/${resourceId(pet.id)}`, token, json('DELETE'));
      onDeleted();
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title={`Eliminar a ${pet.name}`} onClose={onClose} busy={busy}>
      <p>
        Se eliminará su ficha y se desvinculará su dispositivo. Esta acción no se puede deshacer.
      </p>
      <Notice error>{error}</Notice>
      <form onSubmit={submit} className="form-stack">
        <label>
          Escribí «{pet.name}» para confirmar
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
            disabled={busy}
          />
        </label>
        <div className="modal-actions">
          <button className="button secondary" type="button" onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button className="button danger" disabled={busy || name !== pet.name}>
            {busy ? 'Eliminando…' : 'Eliminar mascota'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
