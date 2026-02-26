/**
 * 日期时间格式化
 */
export function parseTime(time?: string | number | Date | null, pattern?: string) {
  if (!time) return ''
  const format = pattern || '{y}-{m}-{d} {h}:{i}:{s}'
  let date: Date
  if (typeof time === 'object') {
    date = time as Date
  } else {
    if (typeof time === 'string') {
      time = time.replace(/-/g, '/')
    }
    if (typeof time === 'number' && time.toString().length === 10) {
      time = time * 1000
    }
    date = new Date(time)
  }
  const formatObj: Record<string, number> = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay(),
  }
  return format.replace(/{([ymdhisa])+}/g, (_result, key: string) => {
    const value = formatObj[key]
    if (key === 'a') {
      return ['日', '一', '二', '三', '四', '五', '六'][value]
    }
    return value.toString().padStart(2, '0')
  })
}

/**
 * 添加日期范围查询参数
 */
export function addDateRange(params: Record<string, unknown>, dateRange?: [string, string], propName?: string) {
  const search = { ...params }
  if (dateRange) {
    search[`params[begin${propName || 'Time'}]`] = dateRange[0]
    search[`params[end${propName || 'Time'}]`] = dateRange[1]
  }
  return search
}

/**
 * 字典回显
 */
export function selectDictLabel(dicts: { label: string; value: string }[], value?: string) {
  if (!value) return ''
  const dict = dicts.find((d) => d.value === value)
  return dict?.label || value
}

/**
 * 参数解析为空字符串
 */
export function parseStrEmpty(str?: string | number | null) {
  return str === undefined || str === null ? '' : String(str)
}

/**
 * 构建树结构
 */
export function handleTree<T extends Record<string, unknown>>(
  data: T[],
  id = 'id' as string,
  parentId = 'parentId' as string,
  children = 'children' as string,
) {
  const config = { id, parentId, children }
  const childrenListMap: Record<string, T[]> = {}
  const nodeIds: Record<string, T> = {}
  const tree: T[] = []

  for (const d of data) {
    const pId = d[config.parentId] as string
    if (!childrenListMap[pId]) childrenListMap[pId] = []
    nodeIds[d[config.id] as string] = d
    childrenListMap[pId].push(d)
  }

  for (const d of data) {
    const pId = d[config.parentId] as string
    if (!nodeIds[pId]) {
      tree.push(d)
    }
  }

  function adaptToChildrenList(o: T) {
    const key = o[config.id] as string
    if (childrenListMap[key]) {
      ;(o as Record<string, unknown>)[config.children] = childrenListMap[key]
    }
    if ((o as Record<string, unknown>)[config.children]) {
      for (const c of (o as Record<string, unknown>)[config.children] as T[]) {
        adaptToChildrenList(c)
      }
    }
  }

  for (const t of tree) {
    adaptToChildrenList(t)
  }

  return tree
}

/**
 * 参数序列化
 */
export function tansParams(params: Record<string, unknown>) {
  let result = ''
  for (const propName of Object.keys(params)) {
    const value = params[propName]
    const part = `${encodeURIComponent(propName)}=`
    if (value !== null && value !== undefined && value !== '') {
      if (typeof value === 'object') {
        for (const key of Object.keys(value as object)) {
          const p = `${propName}[${key}]`
          const sub = (value as Record<string, unknown>)[key]
          result += `${encodeURIComponent(p)}=${encodeURIComponent(sub as string)}&`
        }
      } else {
        result += `${part}${encodeURIComponent(value as string)}&`
      }
    }
  }
  return result
}

/**
 * 路径标准化
 */
export function getNormalPath(p: string) {
  if (p.length === 0 || !p || p === 'undefined') return p
  const res = p.replace('//', '/')
  return res.endsWith('/') ? res.slice(0, -1) : res
}
