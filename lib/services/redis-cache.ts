import { Redis } from '@upstash/redis';
import { IPO, DataSource } from '@/types/ipo';

interface LocalCacheStore {
  data: IPO[] | null;
  lastSyncedAt: string;
  isLiveSync: boolean;
  timestamp: number;
}

// In-memory fallback caches per source
const memoryCacheStore: Record<DataSource, LocalCacheStore> = {
  investorgain: {
    data: null,
    lastSyncedAt: new Date().toISOString(),
    isLiveSync: false,
    timestamp: 0,
  },
  ipowatch: {
    data: null,
    lastSyncedAt: new Date().toISOString(),
    isLiveSync: false,
    timestamp: 0,
  },
};

function getCacheKeys(_source: DataSource = 'investorgain') {
  return {
    dataKey: `freshipo:all_ipos_v1:investorgain`,
    metaKey: `freshipo:sync_metadata:investorgain`,
  };
}

function getRedisClient(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token && url !== 'YOUR_UPSTASH_REDIS_REST_URL') {
    try {
      return new Redis({ url, token });
    } catch {
      return null;
    }
  }
  return null;
}

export async function getCachedIPOs(_source: DataSource = 'investorgain'): Promise<{
  data: IPO[] | null;
  lastSyncedAt: string;
  isLiveSync: boolean;
}> {
  const redis = getRedisClient();
  const { dataKey, metaKey } = getCacheKeys('investorgain');

  if (redis) {
    try {
      const cachedData = await redis.get<IPO[]>(dataKey);
      const meta = await redis.get<{ lastSyncedAt: string; isLiveSync: boolean }>(metaKey);

      if (cachedData && Array.isArray(cachedData)) {
        return {
          data: cachedData,
          lastSyncedAt: meta?.lastSyncedAt || new Date().toISOString(),
          isLiveSync: meta?.isLiveSync ?? false,
        };
      }
    } catch {
      // Fall through to memory cache
    }
  }

  const mem = memoryCacheStore.investorgain;
  return {
    data: mem.data,
    lastSyncedAt: mem.lastSyncedAt,
    isLiveSync: mem.isLiveSync,
  };
}

export async function setCachedIPOs(
  data: IPO[],
  isLiveSync: boolean,
  _source: DataSource = 'investorgain'
): Promise<void> {
  const lastSyncedAt = new Date().toISOString();

  // Update memory cache exclusively for investorgain
  memoryCacheStore.investorgain.data = data;
  memoryCacheStore.investorgain.lastSyncedAt = lastSyncedAt;
  memoryCacheStore.investorgain.isLiveSync = isLiveSync;
  memoryCacheStore.investorgain.timestamp = Date.now();

  const redis = getRedisClient();
  const { dataKey, metaKey } = getCacheKeys('investorgain');

  if (redis) {
    try {
      await redis.set(dataKey, data, { ex: 86400 }); // 24 hours TTL
      await redis.set(
        metaKey,
        { lastSyncedAt, isLiveSync },
        { ex: 86400 }
      );
    } catch {
      // Ignore Redis errors, fallback stays active
    }
  }
}
