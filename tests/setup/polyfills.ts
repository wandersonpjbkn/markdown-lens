/**
 * Fills gaps in jsdom, NOT gaps in browsers.
 *
 * `Blob.prototype.arrayBuffer` is supported in every browser this project
 * targets; jsdom does not implement it. Without this shim the adapter tests
 * would fail for a reason that has nothing to do with the adapter.
 *
 * Implemented on top of jsdom's own FileReader, so the bytes travel through
 * jsdom's Blob implementation rather than being coerced into a string.
 *
 * If a real browser gap is ever discovered, it belongs in the adapter behind a
 * capability check — never here.
 */
if (typeof Blob !== 'undefined' && typeof Blob.prototype.arrayBuffer !== 'function') {
  Object.defineProperty(Blob.prototype, 'arrayBuffer', {
    configurable: true,
    writable: true,
    value: function arrayBuffer(this: Blob): Promise<ArrayBuffer> {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as ArrayBuffer);
        reader.onerror = () => reject(reader.error ?? new Error('Blob read failed'));
        reader.readAsArrayBuffer(this);
      });
    },
  });
}

/**
 * jsdom does not implement `window.matchMedia`. Every browser does. The stub
 * reports "light" and supports listeners so theme code can be exercised.
 */
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string): MediaQueryList =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
      }),
  });
}
