import { FormEvent, useState } from 'react';
import { api, json, message, resourceId } from '../lib/api';
import { useSession } from '../lib/session';
import { Pet } from '../lib/types';
import { Modal, Notice } from './ui';
export function CommandForm({
  pet,
  interval = false,
  onClose,
}: {
  pet: Pet;
  interval?: boolean;
  onClose: () => void;
}) {
  const { token } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      await api(
        `/pets/${resourceId(pet.id)}/commands`,
        token,
        json('POST', {
          command: interval ? 'report_interval_s' : 'find_me',
          value: Number(form.get('value')),
          ttlS: 60,
        }),
      );
      setSent(true);
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={interval ? 'Frecuencia de reporte' : `Hacer sonar el collar de ${pet.name}`}
      onClose={onClose}
      busy={busy}
    >
      {sent ? (
        <>
          <Notice>Solicitud aceptada. Queda pendiente de ejecución en el collar.</Notice>
          <p className="muted">
            La respuesta del servidor no confirma que el dispositivo ya haya ejecutado el comando.
          </p>
          <button className="button primary full" onClick={onClose}>
            Entendido
          </button>
        </>
      ) : (
        <>
          <p className="muted">
            {interval
              ? 'Elegí cada cuántos segundos el collar debe reportar su posición.'
              : 'El collar emitirá un sonido para ayudarte a encontrar a tu mascota cuando esté cerca.'}
          </p>
          <Notice error>{error}</Notice>
          <form onSubmit={submit} className="form-stack">
            <label>
              {interval ? 'Intervalo (segundos)' : 'Duración (segundos)'}
              <input
                name="value"
                type="number"
                required
                min={interval ? 5 : 0}
                max={interval ? 3600 : 60}
                step={1}
                defaultValue={interval ? 60 : 10}
                disabled={busy}
              />
            </label>
            {!interval && (
              <p className="field-hint">De 0 a 60 segundos. Usá 0 para detener el sonido.</p>
            )}
            <div className="modal-actions">
              <button type="button" className="button secondary" disabled={busy} onClick={onClose}>
                Cancelar
              </button>
              <button className="button primary" disabled={busy}>
                {busy ? 'Enviando…' : 'Enviar comando'}
              </button>
            </div>
          </form>
        </>
      )}
    </Modal>
  );
}
