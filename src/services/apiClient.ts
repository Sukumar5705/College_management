/** Placeholder for the future HTTP repositories (Stage 9). Mock mode never calls it. */
const base = import.meta.env.VITE_API_BASE_URL ?? '';
export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${base}${path}`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return (await res.json()) as T;
}
