import { FormEvent, useId, useState } from 'react';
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
function remainingDuration(value?: string | null) {
  const remainingMinutes = value
    ? Math.ceil((Date.parse(value) - Date.now()) / 60000)
    : 60;
  const totalMinutes = remainingMinutes > 0 ? remainingMinutes : 60;
  return {
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
  };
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
  const [expirationMode, setExpirationMode] = useState<'never' | 'duration'>('never');
  const [expirationDirty, setExpirationDirty] = useState(false);
  const duration = remainingDuration(editing?.expiresAt);
  const roleHintId = useId();
  const expirationHintId = useId();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');
    const form = new FormData(event.currentTarget);
    let expiresAt: string | null | undefined;
    if (editing && !expirationDirty) {
      expiresAt = undefined;
    } else if (expirationMode === 'never') {
      expiresAt = null;
    } else {
      const values = ['days', 'hours', 'minutes'].map((field) =>
        String(form.get(field) ?? ''),
      );
      const [days, hours, minutes] = values.map(Number);
      if (
        values.some((value) => !/^\d+$/.test(value)) ||
        ![days, hours, minutes].every(Number.isSafeInteger) ||
        hours > 23 ||
        minutes > 59
      ) {
        setError('Ingresá días, horas y minutos válidos.');
        return;
      }
      const durationMinutes = days * 1440 + hours * 60 + minutes;
      const expirationTime = Date.now() + durationMinutes * 60000;
      if (!durationMinutes || !Number.isFinite(expirationTime) || expirationTime > 8.64e15) {
        setError('Elegí una duración mayor a cero y válida.');
        return;
      }
      expiresAt = new Date(expirationTime).toISOString();
    }
    setBusy(true);
    try {
      await api(
        editing ? `${path}/${resourceId(editing.id)}` : path,
        token,
        json(editing ? 'PATCH' : 'POST', {
          ...(editing ? {} : { targetEmail: String(form.get('email')).trim() }),
          role: form.get('role'),
          ...(expiresAt === undefined ? {} : { expiresAt }),
        }),
      );
      setEditing(null);
      setExpirationMode('never');
      setExpirationDirty(false);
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
      setExpirationMode('never');
      setExpirationDirty(false);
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
                setExpirationMode(share.expiresAt ? 'duration' : 'never');
                setExpirationDirty(false);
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
        aria-busy={busy}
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
          <div className="form-field">
            <label>
              Permiso
              <select name="role" defaultValue={editing?.role || 'viewer'} aria-describedby={roleHintId}>
                <option value="viewer">{roleLabel.viewer}</option>
                <option value="caregiver">{roleLabel.caregiver}</option>
              </select>
            </label>
            <p className="field-hint" id={roleHintId}>
              El observador ve la ubicación y el estado. El cuidador también puede enviar comandos.
            </p>
          </div>
          <div className="form-field">
            <label>
              Vencimiento
              <select
                name="expirationMode"
                value={expirationMode}
                aria-describedby={expirationHintId}
                onChange={(event) => {
                  setExpirationMode(event.target.value as 'never' | 'duration');
                  setExpirationDirty(true);
                }}
              >
                <option value="never">Sin vencimiento</option>
                <option value="duration">Vence en…</option>
              </select>
            </label>
            {expirationMode === 'duration' && (
              <div className="share-duration">
                <label>
                  Días
                  <input
                    name="days"
                    type="number"
                    min="0"
                    step="1"
                    required
                    defaultValue={duration.days}
                    onChange={() => setExpirationDirty(true)}
                  />
                </label>
                <label>
                  Horas
                  <input
                    name="hours"
                    type="number"
                    min="0"
                    max="23"
                    step="1"
                    required
                    defaultValue={duration.hours}
                    onChange={() => setExpirationDirty(true)}
                  />
                </label>
                <label>
                  Minutos
                  <input
                    name="minutes"
                    type="number"
                    min="0"
                    max="59"
                    step="1"
                    required
                    defaultValue={duration.minutes}
                    onChange={() => setExpirationDirty(true)}
                  />
                </label>
              </div>
            )}
            <p className="field-hint" id={expirationHintId}>
              {expirationMode === 'duration'
                ? 'El tiempo empieza a contar cuando guardás. Indicá al menos 1 minuto.'
                : 'El acceso seguirá vigente hasta que lo revoques.'}
            </p>
          </div>
        </fieldset>
        <div className="modal-actions">
          {editing && (
            <button
              type="button"
              className="button secondary"
              disabled={busy}
              onClick={() => {
                setEditing(null);
                setExpirationMode('never');
                setExpirationDirty(false);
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
