export interface MenuRoute {
  name: string
  path: string
  hidden: boolean
  redirect?: string
  component: string
  alwaysShow?: boolean
  query?: string
  meta: RouteMeta
  children?: MenuRoute[]
}

export interface RouteMeta {
  title: string
  icon?: string
  noCache?: boolean
  link?: string
}
