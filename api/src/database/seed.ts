import mongoose, { Types } from 'mongoose';

// fixed ids so our curl commands still work after a reseed
const ALICE_ID = new Types.ObjectId('650000000000000000000001');
const BRUNO_ID = new Types.ObjectId('650000000000000000000002');
const MANAGER_ID = new Types.ObjectId('650000000000000000000003');

const users = [
  { _id: ALICE_ID, name: 'Alice Martin', role: 'customer' },
  { _id: BRUNO_ID, name: 'Bruno Petit', role: 'customer' },
  { _id: MANAGER_ID, name: 'Chloé Bernard', role: 'manager' },
];

// endDate: null means the contract is still running
const contracts = [
  {
    _id: new Types.ObjectId('660000000000000000000001'),
    number: 'HOME-0001',
    customerId: ALICE_ID,
    type: 'HOME',
    startDate: new Date('2024-01-01'),
    endDate: null,
  },
  {
    _id: new Types.ObjectId('660000000000000000000002'),
    number: 'AUTO-0001',
    customerId: ALICE_ID,
    type: 'AUTO',
    startDate: new Date('2023-03-01'),
    endDate: new Date('2025-02-28'),
  },
  {
    _id: new Types.ObjectId('660000000000000000000003'),
    number: 'AUTO-0002',
    customerId: BRUNO_ID,
    type: 'AUTO',
    startDate: new Date('2025-06-01'),
    endDate: null,
  },
];

async function seed(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seeding wipes data, refusing to run in production');
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is missing, see .env.example');
  }

  const { connection } = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });

  try {
    const onlyIfEmpty = process.argv.includes('--if-empty');
    if (onlyIfEmpty && (await connection.collection('users').countDocuments()) > 0) {
      console.log('Database already has data, nothing to seed');
      return;
    }

    // wipe first so we can rerun this without duplicates
    await connection.collection('claims').deleteMany({});
    await connection.collection('users').deleteMany({});
    await connection.collection('contracts').deleteMany({});
    await connection.collection('users').insertMany(users);
    await connection.collection('contracts').insertMany(contracts);
    console.log(`Seeded ${users.length} users and ${contracts.length} contracts`);
  } finally {
    await mongoose.disconnect();
  }
}

await seed();
