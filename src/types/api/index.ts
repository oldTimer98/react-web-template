/** 通用 API 响应格式 */
export interface ApiResponse<T = unknown> {
  code: number
  data: T
  msg: string
  message?: string
  token?: string
  rows?: T extends Array<infer _U> ? T : unknown[]
  total?: number
}

/** 分页参数 */
export interface PageParams {
  pageNum: number
  pageSize: number
}

/** 分页响应 */
export interface PageResult<T> {
  rows: T[]
  total: number
}
