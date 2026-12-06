export type ServiceMode = 'mock' | 'http';
/** VITE_SERVICE_MODE=mock (default) uses the shared in-memory store; =http uses the HTTP repositories. Never silently falls back. */
export const serviceMode: ServiceMode = (import.meta.env.VITE_SERVICE_MODE as ServiceMode) === 'http' ? 'http' : 'mock';
