import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { configureApp } from './app.setup';
import { HealthController } from './health/health.controller';

describe('CORS del backend desplegado', () => {
  const ownOrigin = 'http://10.2.111.80:3000';
  const externalOrigin = 'http://192.168.1.42:3000';
  const previousOrigins = process.env.CORS_ORIGINS;
  let app: INestApplication;

  beforeAll(async () => {
    process.env.CORS_ORIGINS = `${ownOrigin}, ${externalOrigin}`;
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: DataSource, useValue: { query: jest.fn() } }],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    if (app) await app.close();
    if (previousOrigins === undefined) delete process.env.CORS_ORIGINS;
    else process.env.CORS_ORIGINS = previousOrigins;
  });

  it.each([ownOrigin, externalOrigin])('autoriza el preflight desde %s', async (origin) => {
    const response = await request(app.getHttpServer())
      .options('/api/v1/pets')
      .set('Origin', origin)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Authorization, Content-Type')
      .expect(204);

    expect(response.headers['access-control-allow-origin']).toBe(origin);
    expect(response.headers['access-control-allow-headers']).toBe(
      'Authorization,Content-Type,X-Correlation-Id',
    );
  });

  it('no autoriza un origen no configurado', async () => {
    const response = await request(app.getHttpServer())
      .options('/api/v1/pets')
      .set('Origin', 'http://192.168.1.99:3000')
      .set('Access-Control-Request-Method', 'POST')
      .expect(204);

    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});
