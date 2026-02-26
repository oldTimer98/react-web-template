import { useEffect, useState } from 'react'
import { getDicts } from '@/api/system/dict/data'

export interface DictItem {
  label: string
  value: string
  elTagType?: string
  elTagClass?: string
}

const dictCache = new Map<string, DictItem[]>()

export function useDict(...types: string[]) {
  const [dicts, setDicts] = useState<Record<string, DictItem[]>>(() => {
    const init: Record<string, DictItem[]> = {}
    for (const t of types) {
      init[t] = dictCache.get(t) || []
    }
    return init
  })

  useEffect(() => {
    const load = async () => {
      const result: Record<string, DictItem[]> = {}
      for (const type of types) {
        if (dictCache.has(type)) {
          result[type] = dictCache.get(type)!
          continue
        }
        try {
          const res = await getDicts(type)
          const raw = (res.data as unknown as Record<string, unknown>[]) || []
          const items: DictItem[] = raw.map((d) => ({
            label: (d.dictLabel || d.label || '') as string,
            value: (d.dictValue || d.value || '') as string,
            elTagType: (d.listClass || d.elTagType || '') as string,
            elTagClass: (d.cssClass || d.elTagClass || '') as string,
          }))
          dictCache.set(type, items)
          result[type] = items
        } catch {
          result[type] = []
        }
      }
      setDicts(result)
    }
    load()
  }, [types.join(',')])

  return dicts
}
