import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { OvenbirdClient, OvenbirdError } from '@ovenbird/node';
import { ProblemException } from '../common/errors/problem.exception';
import {
  IOvenbirdGateway,
  OvenbirdCommandResult,
  OvenbirdDeviceRecord,
  OvenbirdEmbedTokenResult,
  OvenbirdPairingCodeResult,
} from './ovenbird.gateway.interface';

const MAX_DEVICE_LIST_PAGES = 50;
const DEFAULT_OVENBIRD_URL = 'https://iotplatform.ovenbirdconsulting.com.ar';

@Injectable()
export class OvenbirdSdkAdapter implements IOvenbirdGateway {
  private readonly logger = new Logger(OvenbirdSdkAdapter.name);
  private readonly client: OvenbirdClient | null;

  constructor() {
    const baseUrl = process.env.OVENBIRD_URL?.trim() || DEFAULT_OVENBIRD_URL;
    const clientId = process.env.OVENBIRD_CLIENT_ID?.trim() || '';
    const clientSecret = process.env.OVENBIRD_CLIENT_SECRET?.trim() || '';

    if (clientId && clientSecret) {
      this.client = new OvenbirdClient({
        baseUrl,
        clientId,
        clientSecret,
        logger: {
          warn: (message: string) => this.logger.warn(message),
        },
      });
    } else {
      this.client = null;
      this.logger.warn(
        'OVENBIRD_CLIENT_ID u OVENBIRD_CLIENT_SECRET no definidos; las operaciones contra Ovenbird Cloud devolverán 503 hasta configurarlos.',
      );
    }
  }

  private getClient(): OvenbirdClient {
    if (!this.client) {
      throw new ProblemException({
        status: HttpStatus.SERVICE_UNAVAILABLE,
        code: 'OVENBIRD_NOT_CONFIGURED',
        detail: 'La integración con Ovenbird IoT Cloud no está configurada en el servidor.',
      });
    }
    return this.client;
  }

  async createPairingCode(label?: string): Promise<OvenbirdPairingCodeResult> {
    const client = this.getClient();
    return this.execute(() => client.pairing.createCode(label ? { label } : undefined));
  }

  async listTenantDevices(): Promise<OvenbirdDeviceRecord[]> {
    const client = this.getClient();
    return this.execute(async () => {
      const devices: OvenbirdDeviceRecord[] = [];
      let cursor: string | undefined;

      for (let pageIndex = 0; pageIndex < MAX_DEVICE_LIST_PAGES; pageIndex += 1) {
        const page = await client.devices.list({ limit: 100, cursor });
        for (const item of page.items) {
          devices.push({
            deviceId: item.deviceId,
            productId: item.productId,
            name: item.name,
            online: item.online,
            lastSeenAt: item.lastSeenAt,
            createdAt: item.createdAt,
          });
        }
        if (!page.nextCursor) {
          break;
        }
        cursor = page.nextCursor;
      }

      return devices;
    });
  }

  async getDevice(deviceId: string): Promise<OvenbirdDeviceRecord> {
    const client = this.getClient();
    return this.execute(async () => {
      const item = await client.devices.get(deviceId);
      return {
        deviceId: item.deviceId,
        productId: item.productId,
        name: item.name,
        online: item.online,
        lastSeenAt: item.lastSeenAt,
        createdAt: item.createdAt,
      };
    });
  }

  async createEmbedToken(deviceIds: string[], ttlS: number): Promise<OvenbirdEmbedTokenResult> {
    const client = this.getClient();
    return this.execute(() => client.embed.createToken({ deviceIds, ttlS }));
  }

  async sendCommand(
    deviceId: string,
    dp: string,
    value: number,
    ttlS?: number,
  ): Promise<OvenbirdCommandResult> {
    const client = this.getClient();
    return this.execute(async () => {
      const cmd = await client.commands.send(deviceId, {
        dps: { [dp]: value },
        ...(ttlS !== undefined ? { ttlS } : {}),
      });
      return {
        commandId: cmd.commandId,
        deviceId: cmd.deviceId,
        dps: cmd.dps,
        status: cmd.status,
        createdAt: cmd.createdAt,
        expiresAt: cmd.expiresAt,
      };
    });
  }

  private async execute<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof OvenbirdError || error instanceof ProblemException) {
        throw error;
      }
      this.logger.error('Error de red al comunicarse con Ovenbird IoT Cloud');
      throw new ProblemException({
        status: HttpStatus.SERVICE_UNAVAILABLE,
        code: 'OVENBIRD_UNAVAILABLE',
        detail: 'No se pudo establecer comunicación con Ovenbird IoT Cloud.',
      });
    }
  }
}
