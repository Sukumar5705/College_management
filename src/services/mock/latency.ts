/** Small artificial delay so loading states are exercised, like a real API. */
export const respond = <T,>(value: T, ms = 220): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));

/** Runs a (possibly throwing) synchronous domain operation after a small delay, like an API call. Errors reject the promise. */
export const call = <T,>(fn: () => T, ms = 220): Promise<T> =>
  new Promise((resolve, reject) => setTimeout(() => { try { resolve(structuredClone(fn())); } catch (e) { reject(e); } }, ms));
