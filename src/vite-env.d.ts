/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  readonly VITE_BASE_PATH: string
  readonly VITE_PORT: string
  readonly VITE_OPEN: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_PROXY_TARGET: string
  readonly VITE_API_TIMEOUT: string
  readonly VITE_BUILD_GZIP: string
  readonly VITE_DROP_CONSOLE: string
  readonly VITE_OUT_DIR: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
