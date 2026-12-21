import { afterAll, beforeAll, beforeEach, describe, expect, it } from '@jest/globals';
import type { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Types, type Connection } from 'mongoose';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

const ALICE_ID = new Types.ObjectId();
const BRUNO_ID = new Types.ObjectId();
const MANAGER_ID = new Types.ObjectId();
const ALICE_CONTRACT_ID = new Types.ObjectId();
const BRUNO_CONTRACT_ID = new Types.ObjectId();

const validClaim = {
  contractId: ALICE_CONTRACT_ID.toString(),
  type: 'WATER_DAMAGE',
  incidentDate: '2024-06-15',
  description: 'Pipe burst in the kitchen',
  estimatedAmount: 1200,
};

describe('POST /claims', () => {
  let app: INestApplication<App>;
  let db: Connection;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    await app.init();
    db = app.get<Connection>(getConnectionToken());

    await Promise.all(['users', 'contracts'].map((name) => db.collection(name).deleteMany({})));
    await db.collection('users').insertMany([
      { _id: ALICE_ID, name: 'Alice', role: 'customer' },
      { _id: BRUNO_ID, name: 'Bruno', role: 'customer' },
      { _id: MANAGER_ID, name: 'Chloe', role: 'manager' },
    ]);
    const period = { startDate: new Date('2024-01-01'), endDate: new Date('2024-12-31') };
    await db.collection('contracts').insertMany([
      { _id: ALICE_CONTRACT_ID, number: 'H-1', type: 'HOME', customerId: ALICE_ID, ...period },
      { _id: BRUNO_CONTRACT_ID, number: 'H-2', type: 'HOME', customerId: BRUNO_ID, ...period },
    ]);
  });

  beforeEach(async () => {
    await db.collection('claims').deleteMany({});
  });

  afterAll(async () => {
    await app.close();
  });

  const declare = (body: object, userId = ALICE_ID) =>
    request(app.getHttpServer()).post('/claims').set('x-user-id', userId.toString()).send(body);

  const countClaims = () => db.collection('claims').countDocuments();

  it('creates the claim and stores it', async () => {
    const response = await declare(validClaim).expect(201);

    expect(response.body).toMatchObject({
      ...validClaim,
      status: 'DECLARED',
      contractNumber: 'H-1',
      customerName: 'Alice',
    });
    expect(await db.collection('claims').findOne()).toMatchObject({
      customerId: ALICE_ID,
      contractId: ALICE_CONTRACT_ID,
      status: 'DECLARED',
      history: [{ status: 'DECLARED', author: ALICE_ID.toString() }],
    });
  });

  it('sends a claim above 5000 euros straight to review', async () => {
    const response = await declare({ ...validClaim, estimatedAmount: 5000.01 }).expect(201);

    expect(response.body).toMatchObject({
      status: 'IN_REVIEW',
      history: [{ status: 'DECLARED' }, { status: 'IN_REVIEW', author: 'system' }],
    });
  });

  it.each([
    ['contract not active', { incidentDate: '2025-01-01' }, 422, 'CONTRACT_NOT_ACTIVE'],
    ['incident in the future', { incidentDate: '2999-01-01' }, 422, 'INCIDENT_IN_FUTURE'],
    [
      "someone else's contract",
      { contractId: BRUNO_CONTRACT_ID.toString() },
      404,
      'CONTRACT_NOT_FOUND',
    ],
  ])('rejects: %s', async (_label, override, status, code) => {
    const response = await declare({ ...validClaim, ...override }).expect(status);

    expect(response.body).toMatchObject({ code });
    expect(await countClaims()).toBe(0);
  });

  it('rejects an invalid body', async () => {
    await declare({ ...validClaim, estimatedAmount: -1 }).expect(400);
    await declare({ ...validClaim, status: 'ACCEPTED' }).expect(400);
    expect(await countClaims()).toBe(0);
  });

  it('is only open to customers', async () => {
    await declare(validClaim, MANAGER_ID).expect(403);
    await request(app.getHttpServer()).post('/claims').send(validClaim).expect(401);
  });
});
