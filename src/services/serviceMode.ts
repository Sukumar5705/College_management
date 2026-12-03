export type ServiceMode = 'mock' | 'http';
export const serviceMode: ServiceMode = (import.meta.env.VITE_SERVICE_MODE as ServiceMode) === 'http' ? 'http' : 'mock';
