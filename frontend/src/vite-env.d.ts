/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_ENABLE_PROTOTYPE_GRAPH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
