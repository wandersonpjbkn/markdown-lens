import type { InjectionKey } from 'vue';

import type { FileSystemPort } from '@/domain/ports/file-system.port';

/**
 * Typed injection keys.
 *
 * Symbols rather than strings: no accidental collision, and the type flows to
 * every `inject` site. Provided once, in the composition root.
 *
 * These live in `ui/` rather than in `domain/ports/` because they are a
 * dependency-injection detail of the chosen framework, not part of the domain.
 * The first draft put them in `domain/`, and the dependency-rule lint rejected
 * it — correctly. The port interface stays framework-free; only the key that
 * carries it knows about Vue.
 */
export const FILE_SYSTEM_PORT: InjectionKey<FileSystemPort> = Symbol('FileSystemPort');
