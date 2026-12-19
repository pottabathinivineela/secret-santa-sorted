// Web Crypto based helpers so the same code runs in Lambda (Node 20) and in the browser demo.
export const randomUUID = () => globalThis.crypto.randomUUID();
export const randomInt = (max) => {
  const a = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / max) * max;
  do { globalThis.crypto.getRandomValues(a); } while (a[0] >= limit);
  return a[0] % max;
};
