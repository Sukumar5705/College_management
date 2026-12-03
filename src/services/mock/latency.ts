/** Small artificial delay so loading states are exercised, like a real API. */
export const respond = <T,>(value: T, ms = 220): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));
