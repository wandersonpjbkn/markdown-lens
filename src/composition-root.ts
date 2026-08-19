import type { App } from 'vue';

import { FILE_SYSTEM_PORT } from '@/domain/ports/injection-keys';
import { WebFileSystemAdapter } from '@/adapters/web/web-file-system.adapter';

export type RuntimeTarget = 'web' | 'native';

/**
 * The composition root.
 *
 * The ONLY module permitted to construct a concrete adapter or branch on the
 * runtime target (CLAUDE.md §3.4). Everywhere else the difference does not
 * exist — which is what keeps ADR-0001's deferred shell decision cheap.
 *
 * The `native` branch lands in Phase 3, once the shell ADR resolves.
 */
export function installPorts(app: App, runtime: RuntimeTarget = 'web'): void {
  if (runtime === 'native') {
    throw new Error('The native runtime arrives in Phase 3; see ADR-0001.');
  }

  app.provide(FILE_SYSTEM_PORT, new WebFileSystemAdapter());
}
