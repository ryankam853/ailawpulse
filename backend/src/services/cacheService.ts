import { logger } from '../utils/logger';

// 緩存接口
export interface ICacheService {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  exists(key: string): Promise<boolean>;
  setObject<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  getObject<T>(key: string): Promise<T | null>;
  clearByPrefix(prefix: string): Promise<void>;
}

// 內存緩存實現
export class InMemoryCacheService implements ICacheService {
  private cache = new Map<string, { value: string; expires: number | null }>();
  
  async get(key: string): Promise<string | null> {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (item.expires && Date.now() > item.expires) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }
  
  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const expires = ttlSeconds ? Date.now() + (ttlSeconds * 1000) : null;
    this.cache.set(key, { value, expires });
  }
  
  async delete(key: string): Promise<void> {
    this.cache.delete(key);
  }
  
  async clear(): Promise<void> {
    this.cache.clear();
  }
  
  async exists(key: string): Promise<boolean> {
    return this.cache.has(key);
  }
  
  async setObject<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    await this.set(key, JSON.stringify(value), ttlSeconds);
  }
  
  async getObject<T>(key: string): Promise<T | null> {
    const value = await this.get(key);
    if (!value) return null;
    
    try {
      return JSON.parse(value) as T;
    } catch (error) {
      logger.error('Failed to parse cached object:', error);
      await this.delete(key); // 清除無效緩存
      return null;
    }
  }
  
  async clearByPrefix(prefix: string): Promise<void> {
    const keysToDelete = Array.from(this.cache.keys()).filter(key => key.startsWith(prefix));
    keysToDelete.forEach(key => this.cache.delete(key));
    logger.debug(`Cleared ${keysToDelete.length} cache keys with prefix: ${prefix}`);
  }
}

// Redis 緩存實現（可選，當 Redis 可用時使用）
export class RedisCacheService implements ICacheService {
  private redis: any = null;
  
  constructor() {
    this.initializeRedis();
  }
  
  private async initializeRedis() {
    try {
      // 只有在 Redis URL 配置時才嘗試連接
      if (process.env.REDIS_URL || process.env.REDIS_HOST) {
        // 這裡可以添加 Redis 客戶端初始化邏輯
        // 例如使用 ioredis 或 redis 包
        logger.info('Redis configuration found, but Redis client not implemented yet');
      }
    } catch (error) {
      logger.warn('Redis initialization failed, falling back to in-memory cache:', error);
    }
  }
  
  async get(key: string): Promise<string | null> {
    if (!this.redis) return null;
    
    try {
      return await this.redis.get(key);
    } catch (error) {
      logger.error('Redis get error:', error);
      return null;
    }
  }
  
  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (!this.redis) return;
    
    try {
      if (ttlSeconds) {
        await this.redis.setex(key, ttlSeconds, value);
      } else {
        await this.redis.set(key, value);
      }
    } catch (error) {
      logger.error('Redis set error:', error);
    }
  }
  
  async delete(key: string): Promise<void> {
    if (!this.redis) return;
    
    try {
      await this.redis.del(key);
    } catch (error) {
      logger.error('Redis delete error:', error);
    }
  }
  
  async clear(): Promise<void> {
    if (!this.redis) return;
    
    try {
      await this.redis.flushdb();
    } catch (error) {
      logger.error('Redis clear error:', error);
    }
  }
  
  async exists(key: string): Promise<boolean> {
    if (!this.redis) return false;
    
    try {
      return (await this.redis.exists(key)) === 1;
    } catch (error) {
      logger.error('Redis exists error:', error);
      return false;
    }
  }
  
  async setObject<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    await this.set(key, JSON.stringify(value), ttlSeconds);
  }
  
  async getObject<T>(key: string): Promise<T | null> {
    const value = await this.get(key);
    if (!value) return null;
    
    try {
      return JSON.parse(value) as T;
    } catch (error) {
      logger.error('Failed to parse cached object:', error);
      await this.delete(key); // 清除無效緩存
      return null;
    }
  }
  
  async clearByPrefix(prefix: string): Promise<void> {
    if (!this.redis) return;
    
    try {
      const keys = await this.redis.keys(`${prefix}*`);
      if (keys.length > 0) {
        await this.redis.del(...keys);
        logger.debug(`Cleared ${keys.length} Redis cache keys with prefix: ${prefix}`);
      }
    } catch (error) {
      logger.error('Redis clearByPrefix error:', error);
    }
  }
}

// 緩存工廠
export class CacheServiceFactory {
  private static instance: ICacheService | null = null;
  
  static getInstance(): ICacheService {
    if (!CacheServiceFactory.instance) {
      // 嘗試使用 Redis，如果不可用則回退到內存緩存
      if (process.env.REDIS_URL || process.env.REDIS_HOST) {
        logger.info('Initializing Redis cache service');
        CacheServiceFactory.instance = new RedisCacheService();
      } else {
        logger.info('Initializing in-memory cache service');
        CacheServiceFactory.instance = new InMemoryCacheService();
      }
    }
    
    return CacheServiceFactory.instance;
  }
  
  static setInstance(cacheService: ICacheService): void {
    CacheServiceFactory.instance = cacheService;
  }
}

// 導出默認緩存實例
export const cacheService = CacheServiceFactory.getInstance();

// 緩存鍵生成器
export class CacheKeyGenerator {
  static user(userId: string): string {
    return `user:${userId}`;
  }
  
  static userList(page: number, limit: number, search?: string, role?: string): string {
    const parts = ['users', `page:${page}`, `limit:${limit}`];
    if (search) parts.push(`search:${search}`);
    if (role) parts.push(`role:${role}`);
    return parts.join(':');
  }
  
  static lawyers(): string {
    return 'lawyers:all';
  }
  
  static userStats(): string {
    return 'user:stats';
  }
  
  static client(clientId: string): string {
    return `client:${clientId}`;
  }
  
  static clientList(page: number, limit: number, search?: string): string {
    const parts = ['clients', `page:${page}`, `limit:${limit}`];
    if (search) parts.push(`search:${search}`);
    return parts.join(':');
  }
  
  static case(caseId: string): string {
    return `case:${caseId}`;
  }
  
  static caseList(page: number, limit: number, search?: string, status?: string): string {
    const parts = ['cases', `page:${page}`, `limit:${limit}`];
    if (search) parts.push(`search:${search}`);
    if (status) parts.push(`status:${status}`);
    return parts.join(':');
  }
}

// 緩存裝飾器工廠
export function cached<T extends (...args: any[]) => Promise<any>>(
  keyGenerator: (...args: Parameters<T>) => string,
  ttlSeconds: number = 300 // 默認 5 分鐘
) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    
    descriptor.value = async function (...args: Parameters<T>) {
      const cacheKey = keyGenerator(...args);
      const cache = CacheServiceFactory.getInstance();
      
      // 嘗試從緩存獲取
      const cachedResult = await cache.getObject<ReturnType<T>>(cacheKey);
      if (cachedResult !== null) {
        logger.debug(`Cache hit for key: ${cacheKey}`);
        return cachedResult;
      }
      
      // 執行原方法
      logger.debug(`Cache miss for key: ${cacheKey}`);
      const result = await method.apply(this, args);
      
      // 存入緩存
      if (result !== null && result !== undefined) {
        await cache.setObject(cacheKey, result, ttlSeconds);
        logger.debug(`Cached result for key: ${cacheKey}`);
      }
      
      return result;
    };
  };
}

// 緩存清除工具
export class CacheInvalidator {
  private static cache = CacheServiceFactory.getInstance();
  
  static async invalidateUser(userId: string): Promise<void> {
    await Promise.all([
      this.cache.delete(CacheKeyGenerator.user(userId)),
      this.cache.delete(CacheKeyGenerator.lawyers()),
      this.cache.delete(CacheKeyGenerator.userStats())
    ]);
    
    // 清除所有用戶列表緩存（簡單粗暴，可以優化）
    await this.invalidatePattern('users:*');
  }
  
  static async invalidateClient(clientId: string): Promise<void> {
    await this.cache.delete(CacheKeyGenerator.client(clientId));
    await this.invalidatePattern('clients:*');
  }
  
  static async invalidateCase(caseId: string): Promise<void> {
    await this.cache.delete(CacheKeyGenerator.case(caseId));
    await this.invalidatePattern('cases:*');
  }
  
  static async invalidatePattern(pattern: string): Promise<void> {
    // 注意：這在內存緩存中是簡化實現
    // 在 Redis 中可以使用 SCAN 和 DEL 命令
    logger.warn(`Pattern invalidation not fully implemented for pattern: ${pattern}`);
  }
  
  static async clearAll(): Promise<void> {
    await this.cache.clear();
  }
}

