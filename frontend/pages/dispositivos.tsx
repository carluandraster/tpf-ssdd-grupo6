import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { Icon } from '../components/Icon';
import { Empty, Loading, Modal, Notice, Pagination } from '../components/ui';
import { api, json, message, resourceId } from '../lib/api';
import { relativeDate } from '../lib/format';
import { useResource } from '../lib/use-resource';
import { useSession } from '../lib/session';
import { Device, Page, Pet } from '../lib/types';

export default function Dispositivos() {
  const { token } = useSession();
  const { query } = useRouter();
  const [petPage, setPetPage] = useState(1);
  const [page, setPage] = useState(1);
  const pets = useResource<Page<Pet>>(`/pets?page=${petPage}&limit=100`);
  const requested = useResource<Pet>(
    typeof query.pet === 'string' ? `/pets/${resourceId(query.pet)}` : null,
  );
  const [code, setCode] = useState<{ code: string; expiresAt: string } | null>(null);
  const [now, setNow] = useState(Date.now());
  const remaining = code ? Math.max(0, Math.ceil((Date.parse(code.expiresAt) - now) / 1000)) : 0;
  const devices = useResource<Page<Device>>(
    `/devices?page=${page}&limit=12`,
    remaining > 0 ? 15000 : 0,
  );
  const [choice, setChoice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [unlinking, setUnlinking] = useState<Pet | null>(null);
  const owners = (pets.data?.data || []).filter((pet) => (pet.role || 'owner') === 'owner');
  if (
    requested.data &&
    (requested.data.role || 'owner') === 'owner' &&
    !owners.some((pet) => pet.id === requested.data!.id)
  )
    owners.unshift(requested.data);
  const chosen = owners.find((pet) => pet.id === (choice || query.pet)) || owners[0];
  useEffect(() => {
    if (!code) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [code]);
  async function generate() {
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      setCode(
        await api(
          '/pairing-codes',
          token,
          json('POST', { label: chosen ? `Collar de ${chosen.name}` : 'Mi collar' }),
        ),
      );
      setNow(Date.now());
      devices.reload();
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }
  async function link(device: Device) {
    if (!chosen) return;
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      await api(
        `/pets/${resourceId(chosen.id)}/device`,
        token,
        json('PUT', { deviceId: device.deviceId }),
      );
      setSuccess(`Dispositivo vinculado a ${chosen.name}. Ya podés abrir su panel.`);
      pets.reload();
      requested.reload();
      devices.reload();
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }
  async function unlink() {
    if (!unlinking) return;
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      await api(`/pets/${resourceId(unlinking.id)}/device`, token, json('DELETE'));
      setUnlinking(null);
      setSuccess('Dispositivo desvinculado.');
      pets.reload();
      requested.reload();
      devices.reload();
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Layout title="Dispositivos">
      <div className="page-heading">
        <div>
          <span className="eyebrow">EL PRIMER PASO PARA ENCONTRARSE</span>
          <h1>Conectá su mundo</h1>
          <p>Vinculá un dispositivo y empezá a seguir sus pasos.</p>
        </div>
      </div>
      <Notice error>{error || pets.error || requested.error}</Notice>
      <Notice>{success}</Notice>
      <div className="device-layout">
        <section className="panel device-panel">
          <h2>
            <Icon name="link" />
            Vincular un dispositivo
          </h2>
          <ol className="step-list">
            <li>
              <strong>Generá un código</strong>
              <span>Es temporal y está asociado a tu cuenta.</span>
            </li>
            <li>
              <strong>Abrí Ovenbird Smart</strong>
              <span>Seguí el emparejamiento de la unidad e ingresá el código en la app móvil.</span>
            </li>
            <li>
              <strong>Elegí a tu mascota</strong>
              <span>Actualizá la lista y vinculá el dispositivo que acaba de aparecer.</span>
            </li>
          </ol>
          {pets.loading && !pets.data ? (
            <Loading />
          ) : owners.length ? (
            <>
              <div className="form-stack">
                <label>
                  Mascota
                  <select
                    value={chosen?.id || ''}
                    title={chosen?.name}
                    onChange={(e) => setChoice(e.target.value)}
                    disabled={busy}
                  >
                    {owners.map((pet) => (
                      <option value={pet.id} key={pet.id}>
                        {pet.name}
                        {pet.deviceId ? ' · ya vinculada' : ''}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <Pagination
                page={petPage}
                total={pets.data?.meta?.total || 0}
                limit={100}
                onChange={setPetPage}
              />
              {chosen?.deviceId && (
                <div className="notice">
                  <Icon name="check" />
                  <div>
                    {chosen.name} ya tiene un dispositivo.{' '}
                    <Link className="text-link" href={`/mascotas/${chosen.id}`}>
                      Ver ficha
                    </Link>
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="muted">
              Necesitás una mascota propia para vincular un dispositivo.{' '}
              <Link href="/mascotas" className="text-link">
                Ir a mascotas
              </Link>
            </p>
          )}
          {code && (
            <div className="pairing-code">
              <span className="eyebrow">CÓDIGO DE EMPAREJAMIENTO</span>
              <strong>{code.code}</strong>
              <p>
                {remaining
                  ? `Vence en ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`
                  : 'Este código venció. Generá uno nuevo.'}
              </p>
            </div>
          )}
          <button
            className="button primary full"
            disabled={busy || !chosen || !!chosen.deviceId}
            onClick={generate}
          >
            {busy ? 'Un momento…' : code ? 'Generar otro código' : 'Generar código'}
          </button>
        </section>
        <section className="panel device-panel">
          <div className="section-heading">
            <h2>
              <Icon name="device" />
              Tus dispositivos
            </h2>
            <button
              className="button small secondary"
              disabled={busy || devices.loading}
              onClick={devices.reload}
            >
              <Icon name="refresh" size={17} />
              Actualizar
            </button>
          </div>
          <Notice error>{devices.error}</Notice>
          {devices.loading && !devices.data ? (
            <Loading />
          ) : devices.data?.data.length ? (
            <>
              <ul className="device-list">
                {devices.data.data.map((device) => {
                  const pet = owners.find((pet) => pet.id === device.petId);
                  return (
                    <li key={device.deviceId}>
                      <h3>{device.name}</h3>
                      <p className="device-status">
                        <Icon name="wifi" size={15} />
                        {device.online ? 'Conectado' : 'Desconectado'} ·{' '}
                        {relativeDate(device.lastSeenAt)}
                      </p>
                      <p>
                        {device.petId
                          ? `Vinculado${pet ? ` a ${pet.name}` : ''}`
                          : 'Disponible para vincular'}
                      </p>
                      <div className="button-row" style={{ marginTop: 12 }}>
                        {device.petId ? (
                          pet && (
                            <button
                              className="button secondary small"
                              disabled={busy}
                              onClick={() => {
                                setError('');
                                setUnlinking(pet);
                              }}
                            >
                              Desvincular
                            </button>
                          )
                        ) : (
                          <button
                            className="button primary small"
                            disabled={busy || !chosen || !!chosen.deviceId}
                            onClick={() => link(device)}
                          >
                            Vincular{chosen ? ` a ${chosen.name}` : ''}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <Pagination page={page} total={devices.data.meta?.total || 0} onChange={setPage} />
            </>
          ) : (
            !devices.error && (
              <Empty icon="device" title="Todavía no hay dispositivos">
                Al completar el emparejamiento en la app, actualizá esta lista.
              </Empty>
            )
          )}
        </section>
      </div>
      {unlinking && (
        <Modal
          title={`Desvincular de ${unlinking.name}`}
          onClose={() => setUnlinking(null)}
          busy={busy}
        >
          <p>
            Dejarás de ver la ubicación de esta mascota hasta que vuelvas a vincular un dispositivo.
          </p>
          <Notice error>{error}</Notice>
          <div className="modal-actions">
            <button className="button secondary" disabled={busy} onClick={() => setUnlinking(null)}>
              Cancelar
            </button>
            <button className="button danger" disabled={busy} onClick={unlink}>
              Desvincular
            </button>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
