import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  lazyConnect: false,
  maxRetriesPerRequest: 2,
});

redis.on('error', (err) => {
  console.error('redis error', err.message);
});

export const cache = {
  async get(key: string): Promise<string | null> {
    return redis.get(key);
  },
  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await redis.set(key, value, 'EX', ttlSeconds);
    } else {
      await redis.set(key, value);
    }
  },
  async del(key: string): Promise<void> {
    await redis.del(key);
  },
};
