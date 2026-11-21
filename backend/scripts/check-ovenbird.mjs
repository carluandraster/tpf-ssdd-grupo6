import { OvenbirdClient } from '@ovenbird/node';

const { OVENBIRD_URL, OVENBIRD_CLIENT_ID, OVENBIRD_CLIENT_SECRET } = process.env;
if (!OVENBIRD_URL || !OVENBIRD_CLIENT_ID || !OVENBIRD_CLIENT_SECRET) {
  console.error('Faltan OVENBIRD_URL, OVENBIRD_CLIENT_ID u OVENBIRD_CLIENT_SECRET');
  process.exitCode = 1;
} else {
  try {
    const client = new OvenbirdClient({
      baseUrl: OVENBIRD_URL,
      clientId: OVENBIRD_CLIENT_ID,
      clientSecret: OVENBIRD_CLIENT_SECRET,
    });
    await client.devices.list({ limit: 1 });
    console.log('Ovenbird Cloud: conexión de lectura correcta');
  } catch (error) {
    console.error('No se pudo consultar Ovenbird Cloud:', error);
    process.exitCode = 1;
  }
}

