/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Strapi base URL, e.g. http://localhost:1337. Empty = built-in sample content. */
  readonly VITE_STRAPI_URL?: string
}

declare module 'vue-router' {
  interface RouteMeta {
    immersive?: boolean
    title?: string
  }
}
export {}
