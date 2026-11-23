export interface OvenbirdPairingCodeResult {
  code: string;
  expiresAt: Date;
}

export interface OvenbirdDeviceRecord {
  deviceId: string;
  productId: string;
  name: string;
  online: boolean;
  lastSeenAt: Date | null;
  createdAt: Date;
}

export interface OvenbirdEmbedTokenResult {
  token: string;
  expiresAt: Date;
}

export interface OvenbirdCommandResult {
  commandId: string;
  deviceId: string;
  dps: Record<string, unknown>;
  status: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface IOvenbirdGateway {
  createPairingCode(label?: string): Promise<OvenbirdPairingCodeResult>;
  listTenantDevices(): Promise<OvenbirdDeviceRecord[]>;
  getDevice(deviceId: string): Promise<OvenbirdDeviceRecord>;
  createEmbedToken(deviceIds: string[], ttlS: number): Promise<OvenbirdEmbedTokenResult>;
  sendCommand(
    deviceId: string,
    dp: string,
    value: number,
    ttlS?: number,
  ): Promise<OvenbirdCommandResult>;
}
