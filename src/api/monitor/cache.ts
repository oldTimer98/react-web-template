import { get, del } from '@/utils/request'

export const getCache = () => get('/monitor/cache')
export const listCacheName = () => get('/monitor/cache/getNames')
export const listCacheKey = (cacheName: string) => get(`/monitor/cache/getKeys/${cacheName}`)
export const getCacheValue = (cacheName: string, cacheKey: string) => get(`/monitor/cache/getValue/${cacheName}/${cacheKey}`)
export const clearCacheName = (cacheName: string) => del(`/monitor/cache/clearCacheName/${cacheName}`)
export const clearCacheKey = (cacheKey: string) => del(`/monitor/cache/clearCacheKey/${cacheKey}`)
export const clearCacheAll = () => del('/monitor/cache/clearCacheAll')
