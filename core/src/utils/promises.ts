import { isPromise } from 'util/types';

export type ResultHandlers<Tin, Tout, Tcatch> = {
  then?: (value: Tin) => Tout;
  catch?: (e: any) => Promise<Tcatch> | Tcatch;
  finally?: () => void;
};

export function wrapPromise<Tin, Tout, Tcatch>(
  cb: () => Promise<Tin>,
  handlers: ResultHandlers<Tin, Tout, Tcatch> | (() => void),
): Promise<Tin | Tout | Tcatch>;
export function wrapPromise<Tin, Tout, Tcatch>(
  cb: () => Tin,
  handlers: ResultHandlers<Tin, Tout, Tcatch> | ((value: Tin) => Tout),
): Tin | Tout | Tcatch;
export function wrapPromise<Tin, Tout, Tcatch>(
  cb: () => Promise<Tin> | Tin,
  handlers: ResultHandlers<Tin, Tout, Tcatch> | ((value: Tin) => Tout),
): Promise<Tin | Tout | Tcatch> | Tin | Tout | Tcatch {
  const {
    then,
    catch: catch_ = undefined,
    finally: finally_ = undefined,
  } = typeof handlers === 'function' ? { then: handlers } : handlers;

  let Vin: Promise<Tin> | Tin;

  try {
    Vin = cb();
  } catch (e: any) {
    try {
      if (catch_) {
        return catch_(e);
      } else {
        throw e;
      }
    } finally {
      finally_?.();
    }
  }

  if (!isPromise(Vin)) {
    try {
      return then ? then(Vin) : Vin;
    } catch (e) {
      if (catch_) {
        return catch_(e);
      } else {
        throw e;
      }
    } finally {
      finally_?.();
    }
  }

  const Vout = then ? Vin.then(then) : Vin;
  const Vcatch = catch_ ? Vout.catch(catch_) : Vout;
  return finally_ ? Vcatch.finally(finally_) : Vcatch;
}
