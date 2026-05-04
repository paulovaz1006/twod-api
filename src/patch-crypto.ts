/**
 * Node 18: polyfill para crypto global (Node 19+ já inclui)
 * Necessário para @nestjs/typeorm que usa crypto.randomUUID()
 */
if (typeof globalThis.crypto === 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  globalThis.crypto = require('crypto');
}
