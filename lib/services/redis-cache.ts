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

function getCacheKeys(source: DataSource = 'investorgain') {
  return {
    dataKey: `freshipo:all_ipos_v1:${source}`,
    metaKey: `freshipo:sync_metadata:${source}`,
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

export async function getCachedIPOs(source: DataSource = 'investorgain'): Promise<{
  data: IPO[] | null;
  lastSyncedAt: string;
  isLiveSync: boolean;
}> {
  const redis = getRedisClient();
  const { dataKey, metaKey } = getCacheKeys(source);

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

  const mem = memoryCacheStore[source] || memoryCacheStore.investorgain;
  return {
    data: mem.data,
    lastSyncedAt: mem.lastSyncedAt,
    isLiveSync: mem.isLiveSync,
  };
}

export async function setCachedIPOs(
  data: IPO[],
  isLiveSync: boolean,
  source: DataSource = 'investorgain'
): Promise<void> {
  const lastSyncedAt = new Date().toISOString();

  // Update memory cache
  if (!memoryCacheStore[source]) {
    memoryCacheStore[source] = { data: null, lastSyncedAt, isLiveSync: false, timestamp: 0 };
  }
  memoryCacheStore[source].data = data;
  memoryCacheStore[source].lastSyncedAt = lastSyncedAt;
  memoryCacheStore[source].isLiveSync = isLiveSync;
  memoryCacheStore[source].timestamp = Date.now();

  const redis = getRedisClient();
  const { dataKey, metaKey } = getCacheKeys(source);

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
