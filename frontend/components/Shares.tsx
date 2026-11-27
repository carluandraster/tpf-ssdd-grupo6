import { FormEvent, useState } from 'react';
import { api, json, message, resourceId } from '../lib/api';
import { expiration } from '../lib/format';
import { useResource } from '../lib/use-resource';
import { useSession } from '../lib/session';
import { Pet, Share, roleLabel } from '../lib/types';
import { Icon } from './Icon';
import { Empty, Loading, Modal, Notice } from './ui';

export function ShareRows({ shares, edit }: { shares: Share[]; edit?: (share: Share) => void }) {
  return (
    <div className="share-list">
      {shares.map((share) => (
        <div className="share-row" key={share.id}>
          <span className="share-avatar">
            {(share.userName || share.userEmail || '?').slice(0, 1).toUpperCase()}
          </span>
          <div className="share-person">
            <strong>{share.userName || share.userEmail}</strong>
            <span className="muted">{share.userName ? share.userEmail : ''}</span>
          </div>
          <div className="share-access">
            <span className={`role-chip ${share.role === 'caregiver' ? 'green' : ''}`}>
              {roleLabel[share.role]}
            </span>
            <small>
              <Icon name="clock" size={14} />
              {expiration(share.expiresAt)}
            </small>
          </div>
          {edit && (
            <button
              className="icon-button"
              aria-label={`Editar acceso de ${share.userName || share.userEmail}`}
              onClick={() => edit(share)}
            >
              <Icon name="edit" size={18} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
export function SharesCard({
  pet,
  onManage,
  demo,
}: {
  pet: Pet;
  onManage: () => void;
  demo?: Share[];
}) {
  const { variants } = useSession();
  const supported = !!demo || variants.includes('sharing-roles');
  const owner = (pet.role || 'owner') === 'owner';
  const shares = useResource<Share[]>(
    supported && owner && !demo ? `/pets/${resourceId(pet.id)}/shares` : null,
    30000,
  );
  if (!supported) return null;
  const values = demo || shares.data;
  return (
    <section className="panel accesses-card">
      <div className="section-heading">
        <h2>
          <Icon name="people" />
          Accesos de {pet.name}
        </h2>
        {owner && (
          <button className="text-button" onClick={onManage}>
            Gestionar
          </button>
        )}
      </div>
      {!owner ? (
        <div className="access-description">
          <span className="empty-icon">
            <Icon name="shield" size={30} />
          </span>
          <h3>Tu rol: {roleLabel[pet.role || 'viewer']}</h3>
          <p>
            {pet.role === 'caregiver'
              ? 'Podés ver la ubicación y enviar comandos al collar.'
              : 'Podés consultar su ubicación y el estado del dispositivo.'}
          </p>
          <p className="muted">Los accesos los administra su propietario.</p>
        </div>
      ) : (
        <>
          <Notice error>{shares.error}</Notice>
          {shares.error && (
            <button className="text-button" onClick={shares.reload}>
              Reintentar
            </button>
          )}
          {shares.loading && !demo && !shares.data ? (
            <Loading />
          ) : values?.length ? (
            <ShareRows shares={values} />
          ) : (
            !shares.error && (
              <div className="access-description">
                <Icon name="people" size={32} />
                <h3>Cuidar también es compartir</h3>
                <p>Dale acceso a un familiar o a su paseador, por el tiempo que necesites.</p>
                <button className="button secondary" onClick={onManage}>
                  Compartir acceso
                </button>
              </div>
            )
          )}
        </>
      )}
    </section>
  );
}
function localDate(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}
export function ManageShares({ pet, onClose }: { pet: Pet; onClose: () => void }) {
  const { token } = useSession();
  const path = `/pets/${resourceId(pet.id)}/shares`;
  const shares = useResource<Share[]>(path);
  const [editing, setEditing] = useState<Share | null>(null);
  const [revoking, setRevoking] = useState<Share | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const [formKey, setFormKey] = useState(0);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');
    const form = new FormData(event.currentTarget);
    const raw = String(form.get('expiresAt') || '');
    if (raw && Date.parse(raw) <= Date.now()) {
      setError('Elegí una fecha de vencimiento futura.');
      return;
    }
    setBusy(true);
    try {
      await api(
        editing ? `${path}/${resourceId(editing.id)}` : path,
        token,
        json(editing ? 'PATCH' : 'POST', {
          ...(editing ? {} : { targetEmail: String(form.get('email')).trim() }),
          role: form.get('role'),
          expiresAt: raw ? new Date(raw).toISOString() : null,
        }),
      );
      setEditing(null);
      setFormKey((key) => key + 1);
      shares.reload();
      setSuccess('Acceso guardado.');
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }
  async function revoke() {
    if (!revoking) return;
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      await api(`${path}/${resourceId(revoking.id)}`, token, json('DELETE'));
      setRevoking(null);
      setEditing(null);
      shares.reload();
      setSuccess('Acceso revocado.');
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title={`Compartir a ${pet.name}`} onClose={onClose} busy={busy}>
      <p className="muted">
        Compartí con una persona que ya tenga una cuenta. Vos decidís qué puede hacer y hasta
        cuándo.
      </p>
      <Notice error>{error || shares.error}</Notice>
      <Notice>{success}</Notice>
      {shares.loading && !shares.data ? (
        <Loading />
      ) : (
        shares.data && (
          <ShareRows
            shares={shares.data}
            edit={(share) => {
              if (!busy) {
                setEditing(share);
                setRevoking(null);
                setError('');
                setSuccess('');
              }
            }}
          />
        )
      )}
      <form
        key={`${editing?.id || 'new'}-${formKey}`}
        onSubmit={submit}
        className="form-stack share-form"
      >
        <h3>
          {editing
            ? `Editar acceso de ${editing.userName || editing.userEmail}`
            : 'Agregar una persona'}
        </h3>
        <fieldset disabled={busy}>
          {!editing && (
            <label>
              Correo de su cuenta
              <input name="email" type="email" required placeholder="persona@ejemplo.com" />
            </label>
          )}
          <label>
            Permiso
            <select name="role" defaultValue={editing?.role || 'viewer'}>
              <option value="viewer">Solo lectura · ver ubicación y estado</option>
              <option value="caregiver">Cuidador · ver y enviar comandos</option>
            </select>
          </label>
          <label>
            Vencimiento <span className="optional">(opcional)</span>
            <input
              type="datetime-local"
              name="expiresAt"
              defaultValue={localDate(editing?.expiresAt)}
            />
            <span className="field-hint">Tu hora local. Vacío significa sin vencimiento.</span>
          </label>
        </fieldset>
        <div className="modal-actions">
          {editing && (
            <button
              type="button"
              className="button secondary"
              disabled={busy}
              onClick={() => {
                setEditing(null);
                setRevoking(null);
              }}
            >
              Cancelar edición
            </button>
          )}
          <button className="button primary" disabled={busy}>
            {busy ? 'Guardando…' : editing ? 'Guardar acceso' : 'Compartir'}
          </button>
        </div>
      </form>
      {editing && (
        <div className="danger-zone">
          {revoking ? (
            <>
              <p>¿Revocar el acceso de {revoking.userName || revoking.userEmail}?</p>
              <div className="button-row">
                <button
                  className="button secondary"
                  disabled={busy}
                  onClick={() => setRevoking(null)}
                >
                  Cancelar
                </button>
                <button className="button danger" disabled={busy} onClick={revoke}>
                  Confirmar revocación
                </button>
              </div>
            </>
          ) : (
            <button
              className="text-button danger-text"
              disabled={busy}
              onClick={() => setRevoking(editing)}
            >
              Revocar este acceso
            </button>
          )}
        </div>
      )}
    </Modal>
  );
}
