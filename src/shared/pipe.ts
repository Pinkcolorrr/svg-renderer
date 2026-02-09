type PipeFunction<T, R> = (arg: T) => R;

export function pipe<T>(initialValue: T): T;
export function pipe<T, A>(initialValue: T, fn1: PipeFunction<T, A>): A;
export function pipe<T, A, B>(initialValue: T, fn1: PipeFunction<T, A>, fn2: PipeFunction<A, B>): B;
export function pipe<T, A, B, C>(
  initialValue: T,
  fn1: PipeFunction<T, A>,
  fn2: PipeFunction<A, B>,
  fn3: PipeFunction<B, C>,
): C;
export function pipe<T, A, B, C, D>(
  initialValue: T,
  fn1: PipeFunction<T, A>,
  fn2: PipeFunction<A, B>,
  fn3: PipeFunction<B, C>,
  fn4: PipeFunction<C, D>,
): D;
export function pipe<T, A, B, C, D, E>(
  initialValue: T,
  fn1: PipeFunction<T, A>,
  fn2: PipeFunction<A, B>,
  fn3: PipeFunction<B, C>,
  fn4: PipeFunction<C, D>,
  fn5: PipeFunction<D, E>,
): E;
export function pipe<T, A, B, C, D, E, F>(
  initialValue: T,
  fn1: PipeFunction<T, A>,
  fn2: PipeFunction<A, B>,
  fn3: PipeFunction<B, C>,
  fn4: PipeFunction<C, D>,
  fn5: PipeFunction<D, E>,
  fn6: PipeFunction<E, F>,
): F;
export function pipe<T, A, B, C, D, E, F, G>(
  initialValue: T,
  fn1: PipeFunction<T, A>,
  fn2: PipeFunction<A, B>,
  fn3: PipeFunction<B, C>,
  fn4: PipeFunction<C, D>,
  fn5: PipeFunction<D, E>,
  fn6: PipeFunction<E, F>,
  fn7: PipeFunction<F, G>,
): G;
export function pipe<T, A, B, C, D, E, F, G, H>(
  initialValue: T,
  fn1: PipeFunction<T, A>,
  fn2: PipeFunction<A, B>,
  fn3: PipeFunction<B, C>,
  fn4: PipeFunction<C, D>,
  fn5: PipeFunction<D, E>,
  fn6: PipeFunction<E, F>,
  fn7: PipeFunction<F, G>,
  fn8: PipeFunction<G, H>,
): H;
export function pipe<T, A, B, C, D, E, F, G, H, I>(
  initialValue: T,
  fn1: PipeFunction<T, A>,
  fn2: PipeFunction<A, B>,
  fn3: PipeFunction<B, C>,
  fn4: PipeFunction<C, D>,
  fn5: PipeFunction<D, E>,
  fn6: PipeFunction<E, F>,
  fn7: PipeFunction<F, G>,
  fn8: PipeFunction<G, H>,
  fn9: PipeFunction<H, I>,
): I;
export function pipe<T, A, B, C, D, E, F, G, H, I, J>(
  initialValue: T,
  fn1: PipeFunction<T, A>,
  fn2: PipeFunction<A, B>,
  fn3: PipeFunction<B, C>,
  fn4: PipeFunction<C, D>,
  fn5: PipeFunction<D, E>,
  fn6: PipeFunction<E, F>,
  fn7: PipeFunction<F, G>,
  fn8: PipeFunction<G, H>,
  fn9: PipeFunction<H, I>,
  fn10: PipeFunction<I, J>,
): J;
export function pipe<T, A, B, C, D, E, F, G, H, I, J, K>(
  initialValue: T,
  fn1: PipeFunction<T, A>,
  fn2: PipeFunction<A, B>,
  fn3: PipeFunction<B, C>,
  fn4: PipeFunction<C, D>,
  fn5: PipeFunction<D, E>,
  fn6: PipeFunction<E, F>,
  fn7: PipeFunction<F, G>,
  fn8: PipeFunction<G, H>,
  fn9: PipeFunction<H, I>,
  fn10: PipeFunction<I, J>,
  fn11: PipeFunction<J, K>,
): K;
export function pipe<T, A, B, C, D, E, F, G, H, I, J, K, L>(
  initialValue: T,
  fn1: PipeFunction<T, A>,
  fn2: PipeFunction<A, B>,
  fn3: PipeFunction<B, C>,
  fn4: PipeFunction<C, D>,
  fn5: PipeFunction<D, E>,
  fn6: PipeFunction<E, F>,
  fn7: PipeFunction<F, G>,
  fn8: PipeFunction<G, H>,
  fn9: PipeFunction<H, I>,
  fn10: PipeFunction<I, J>,
  fn11: PipeFunction<J, K>,
  fn12: PipeFunction<K, L>,
): L;
export function pipe<T, A, B, C, D, E, F, G, H, I, J, K, L, M>(
  initialValue: T,
  fn1: PipeFunction<T, A>,
  fn2: PipeFunction<A, B>,
  fn3: PipeFunction<B, C>,
  fn4: PipeFunction<C, D>,
  fn5: PipeFunction<D, E>,
  fn6: PipeFunction<E, F>,
  fn7: PipeFunction<F, G>,
  fn8: PipeFunction<G, H>,
  fn9: PipeFunction<H, I>,
  fn10: PipeFunction<I, J>,
  fn11: PipeFunction<J, K>,
  fn12: PipeFunction<K, L>,
  fn13: PipeFunction<L, M>,
): M;

export function pipe(initialValue: unknown, ...functions: Array<(arg: unknown) => unknown>): unknown {
  return functions.reduce((value, fn) => fn(value), initialValue);
}
