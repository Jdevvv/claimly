// runs before AppModule is imported, since ConfigModule reads the env at import time
// tests wipe their database, so this must never fall back to MONGODB_URI
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI ?? 'mongodb://localhost:27017/claimly_test';
