import { Redis } from '@upstash/redis';
import { IPO } from '@/types/ipo';

const CACHE_KEY_IPOS = 'freshipo:all_ipos_v1';
const CACHE_KEY_SYNC_META = 'freshipo:sync_metadata';

interface LocalCacheStore {
  data: IPO[] | null;
  lastSyncedAt: string;
  isLiveSync: boolean;
  timestamp: number;
}

// In-memory fallback cache when Redis environment keys are not configured
const memoryCache: LocalCacheStore = {
  data: null,
  lastSyncedAt: new Date().toISOString(),
  isLiveSync: false,
  timestamp: 0,
};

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

export async function getCachedIPOs(): Promise<{
  data: IPO[] | null;
  lastSyncedAt: string;
  isLiveSync: boolean;
}> {
  const redis = getRedisClient();

  if (redis) {
    try {
      const cachedData = await redis.get<IPO[]>(CACHE_KEY_IPOS);
      const meta = await redis.get<{ lastSyncedAt: string; isLiveSync: boolean }>(CACHE_KEY_SYNC_META);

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

  return {
    data: memoryCache.data,
    lastSyncedAt: memoryCache.lastSyncedAt,
    isLiveSync: memoryCache.isLiveSync,
  };
}

export async function setCachedIPOs(
  data: IPO[],
  isLiveSync: boolean
): Promise<void> {
  const lastSyncedAt = new Date().toISOString();

  // Update memory cache
  memoryCache.data = data;
  memoryCache.lastSyncedAt = lastSyncedAt;
  memoryCache.isLiveSync = isLiveSync;
  memoryCache.timestamp = Date.now();

  const redis = getRedisClient();
  if (redis) {
    try {
      await redis.set(CACHE_KEY_IPOS, data, { ex: 86400 }); // 24 hours TTL
      await redis.set(
        CACHE_KEY_SYNC_META,
        { lastSyncedAt, isLiveSync },
        { ex: 86400 }
      );
    } catch {
      // Ignore Redis errors, fallback stays active
    }
  }
}
