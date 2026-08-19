import type { InjectionKey } from 'vue';
import type { FileSystemPort } from './file-system.port';

/**
 * Typed injection keys.
 *
 * Symbols rather than strings: no accidental collision, and the type flows to
 * every `inject` site. Provided once, in the composition root.
 *
 * This is the one file under `domain/` that imports a type from Vue. It is a
 * type-only import of the DI mechanism ADR-0002 selected, and it carries no
 * runtime dependency — verified by the build, which emits no `vue` import for
 * this module.
 */
export const FILE_SYSTEM_PORT: InjectionKey<FileSystemPort> = Symbol('FileSystemPort');
