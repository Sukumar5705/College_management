import React from 'react';
import type { AsyncState } from '../../hooks/useAsync';
import { LoadingState } from './LoadingState';
import { ErrorState } from './ErrorState';

export interface AsyncBoundaryProps<T> {
  state: AsyncState<T>;
  children: (data: T) => React.ReactNode;
  loadingVariant?: 'list' | 'card';
}
/** Renders loading / error / content for any useAsync() result. */
export function AsyncBoundary<T>({ state, children, loadingVariant = 'card' }: AsyncBoundaryProps<T>) {
  if (state.loading && !state.data) return <LoadingState rows={4} variant={loadingVariant} />;
  if (state.error || !state.data) return <ErrorState onRetry={state.reload} description={state.error?.message} />;
  return <>{children(state.data)}</>;
}
export default AsyncBoundary;
