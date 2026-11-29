import Link from 'next/link';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import {
  BatteryIndicator,
  DeviceMap,
  OnlineBadge,
  OvenbirdProvider,
  useDeviceStatus,
} from '@ovenbird/react';
import { api, json } from '../lib/api';
import { relativeDate } from '../lib/format';
import { useSession } from '../lib/session';
import { Pet, roleLabel, speciesLabel } from '../lib/types';
import { Icon, IconName } from './Icon';
import { Empty, Notice, PetPhoto } from './ui';

type Props = {
  pet: Pet;
  sharing: boolean;
  onShare: () => void;
  onSound: () => void;
  demo?: boolean;
  children: ReactNode;
};
type Telemetry = {
  connection: ReactNode;
  battery: ReactNode;
  lastSeen: ReactNode;
  error?: string;
  map: ReactNode;
  recenter?: () => void;
};
function ProfileItem({
  icon,
  title,
  children,
  onClick,
  href,
  disabled,
}: {
  icon: IconName;
  title: string;
  children?: ReactNode;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
}) {
  const content = (
    <>
      <span className="profile-icon">
        <Icon name={icon} size={30} />
      </span>
      <span className="profile-label">
        {title}
        {children && <span className="profile-value">{children}</span>}
      </span>
    </>
  );
  if (href)
    return (
      <Link href={href} className="profile-item profile-action">
        {content}
      </Link>
    );
  if (onClick)
    return (
      <button className="profile-item profile-action" onClick={onClick} disabled={disabled}>
        {content}
      </button>
    );
  return <div className="profile-item">{content}</div>;
}
function Overview({
  pet,
  sharing,
  onShare,
  onSound,
  demo,
  children,
  telemetry,
}: Props & { telemetry: Telemetry }) {
  const role = pet.role || 'owner';
  return (
    <>
      <section className="panel profile-panel" aria-labelledby="pet-title">
        <div className="profile-heading">
          <span className="eyebrow">TU COMPAÑÍA, SIEMPRE CERCA</span>
          <h2 id="pet-title">{pet.name}</h2>
          <p>
            {pet.breed || speciesLabel[pet.species] || pet.species}
            <span className="separator">·</span>Tu rol:{' '}
            <span className="role-inline">{roleLabel[role]}</span>
          </p>
        </div>
        <div className="profile-layout">
          <div className="profile-status">
            <ProfileItem icon="wifi" title="Conexión">
              {telemetry.connection}
            </ProfileItem>
            <ProfileItem icon="battery" title="Batería">
              {telemetry.battery}
            </ProfileItem>
            <ProfileItem icon="clock" title="Última señal">
              {telemetry.lastSeen}
            </ProfileItem>
          </div>
          <PetPhoto name={pet.name} src={pet.photoUrl} hero />
          <div className="profile-actions">
            {sharing && role !== 'viewer' && (
              <ProfileItem
                icon="sound"
                title="Hacer sonar"
                onClick={onSound}
                disabled={!pet.deviceId}
              />
            )}
            <ProfileItem
              icon="file"
              title="Ver ficha"
              href={demo ? '#ficha-ejemplo' : `/mascotas/${pet.id}#ficha`}
            />
            {sharing && role === 'owner' ? (
              <ProfileItem icon="people" title="Compartir acceso" onClick={onShare} />
            ) : (
              <ProfileItem icon="shield" title="Tu permiso">
                {roleLabel[role]}
              </ProfileItem>
            )}
            {!sharing && <ProfileItem icon="device" title="Dispositivos" href="/dispositivos" />}
          </div>
        </div>
        {demo && (
          <span id="ficha-ejemplo" className="profile-note">
            Ficha de ejemplo · Caniche · Nacida el 14/05/2022
          </span>
        )}
      </section>
      <div className={`dashboard-bottom ${!sharing ? 'single' : ''}`}>
        <section className="panel map-card">
          <div className="section-heading">
            <h2>
              <Icon name="pin" />
              Ubicación de {pet.name}
            </h2>
            {telemetry.recenter && (
              <button className="button small secondary" onClick={telemetry.recenter}>
                <Icon name="target" size={17} />
                Centrar
              </button>
            )}
          </div>
          <Notice error>{telemetry.error}</Notice>
          {telemetry.map}
          <div className="map-caption">
            <Icon name="clock" size={15} />
            {pet.deviceId
              ? <span>Última señal · {telemetry.lastSeen}</span>
              : 'La ubicación aparecerá cuando vincules un dispositivo.'}
          </div>
        </section>
        {children}
      </div>
    </>
  );
}
function LiveOverview(props: Props & { deviceId: string }) {
  const { status, loading, error } = useDeviceStatus(props.deviceId);
  const [recenterKey, setRecenterKey] = useState(0);
  const battery = status?.dps.battery_pct?.value;
  const batteryPct =
    typeof battery === 'number' && Number.isFinite(battery) && battery >= 0 && battery <= 100
      ? battery
      : null;
  const batteryLevel =
    batteryPct === null ? null : batteryPct < 20 ? 'Baja' : batteryPct < 50 ? 'Media' : 'Alta';
  const lastSeenAt = status?.lastSeenAt;
  const lastSeen = relativeDate(lastSeenAt);
  return (
    <Overview
      {...props}
      telemetry={{
        connection: error ? (
          'No disponible'
        ) : status ? (
          <OnlineBadge online={status.online} lastSeenAt={status.lastSeenAt} />
        ) : loading ? (
          'Consultando…'
        ) : (
          'Sin datos'
        ),
        battery: error ? 'Sin datos' : (
          <span className="battery-status">
            <BatteryIndicator pct={batteryPct} />
            {batteryLevel && <span className="battery-level">{batteryLevel}</span>}
          </span>
        ),
        lastSeen: lastSeenAt && Number.isFinite(Date.parse(lastSeenAt)) ? (
          <time dateTime={lastSeenAt}>{lastSeen}</time>
        ) : lastSeen,
        error: error
          ? 'No pudimos actualizar el seguimiento. Los datos pueden estar desactualizados.'
          : undefined,
        recenter: () => setRecenterKey((n) => n + 1),
        map: (
          <>
            {error && (
              <button className="text-button map-retry" onClick={() => window.location.reload()}>
                Volver a conectar
              </button>
            )}
            {status && !status.dps.location && (
              <p className="map-warning">Todavía no hay una ubicación GPS disponible.</p>
            )}
            <div className="live-map">
              <DeviceMap
                deviceIds={[props.deviceId]}
                followDeviceId={props.deviceId}
                recenterKey={recenterKey}
                height={310}
                showTrail={false}
              />
            </div>
          </>
        ),
      }}
    />
  );
}
export function ExampleMap() {
  return (
    <div
      className="example-map"
      role="img"
      aria-label="Mapa ilustrativo de ejemplo, sin ubicación real"
    >
      <svg viewBox="0 0 800 310" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="800" height="310" fill="#eff1f2" />
        <path d="M520 30h230v235H530l-40-90Z" fill="#d7e9c7" />
        <path d="M560 95c65-60 140 5 85 60-50 50-120-5-85-60" fill="#a7cfda" />
        <path
          d="m0 45 800 15M0 140l800 35M0 240l800 30M80 0 50 310M190 0l10 310M320 0l-25 310M440 0l10 310M780 0l-40 310M0 300 630 0"
          stroke="#fff"
          strokeWidth="17"
          fill="none"
        />
        <path d="M0 300 630 0" stroke="#e4d7b9" strokeWidth="3" />
        <path d="m530 30 20 235m-30-50 230 15" stroke="#fff" strokeWidth="7" />
      </svg>
      <span className="example-pin">
        <Icon name="paw" size={25} />
      </span>
      <span className="example-map-label">Mapa ilustrativo · datos de ejemplo</span>
    </div>
  );
}
function TrackingOverview(props: Props & { deviceId: string }) {
  const { token } = useSession();
  const requests = useRef<AbortController | null>(null);
  useEffect(() => () => {
    requests.current?.abort();
    requests.current = null;
  }, [token]);

  const getToken = useCallback(async () => {
    const controller = (requests.current ??= new AbortController());
    const result = await api<{ token: string }>(
      '/embed-token',
      token,
      { ...json('POST', { petId: props.pet.id, ttlS: 60 }), signal: controller.signal },
    );
    return result.token;
  }, [token, props.pet.id]);
  return (
    <OvenbirdProvider
      baseUrl={
        process.env.NEXT_PUBLIC_OVENBIRD_URL || 'https://iotplatform.ovenbirdconsulting.com.ar'
      }
      getToken={getToken}
    >
      <LiveOverview {...props} />
    </OvenbirdProvider>
  );
}

export function PetOverview(props: Props) {
  if (props.demo)
    return (
      <Overview
        {...props}
        telemetry={{
          connection: <span className="status-online">Conectado</span>,
          battery: '82 %',
          lastSeen: 'Hace 2 min',
          map: <ExampleMap />,
          recenter: () =>
            document
              .querySelector('.example-pin')
              ?.animate(
                [
                  { transform: 'translate(-50%, -50%) scale(1.4)' },
                  { transform: 'translate(-50%, -50%) scale(1)' },
                ],
                500,
              ),
        }}
      />
    );
  if (!props.pet.deviceId)
    return (
      <Overview
        {...props}
        telemetry={{
          connection: 'Sin dispositivo',
          battery: 'Sin datos',
          lastSeen: 'Sin datos',
          map: (
            <Empty
              icon="pin"
              title="Un paso más para estar cerca"
              action={
                (props.pet.role || 'owner') === 'owner' ? (
                  <Link className="button primary" href={`/dispositivos?pet=${props.pet.id}`}>
                    <Icon name="link" size={18} />
                    Vincular dispositivo
                  </Link>
                ) : undefined
              }
            >
              La mascota todavía no tiene un dispositivo vinculado.
            </Empty>
          ),
        }}
      />
    );
  return (
    <TrackingOverview
      key={`${props.pet.id}-${props.pet.deviceId}`}
      {...props}
      deviceId={props.pet.deviceId}
    />
  );
}
