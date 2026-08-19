import type { LanguageFn } from 'lowlight';

import bash from 'highlight.js/lib/languages/bash';
import csharp from 'highlight.js/lib/languages/csharp';
import css from 'highlight.js/lib/languages/css';
import diff from 'highlight.js/lib/languages/diff';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import go from 'highlight.js/lib/languages/go';
import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import markdown from 'highlight.js/lib/languages/markdown';
import php from 'highlight.js/lib/languages/php';
import plaintext from 'highlight.js/lib/languages/plaintext';
import python from 'highlight.js/lib/languages/python';
import ruby from 'highlight.js/lib/languages/ruby';
import rust from 'highlight.js/lib/languages/rust';
import scss from 'highlight.js/lib/languages/scss';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';

/**
 * The curated highlighting set (SPEC-001 D-2).
 *
 * Registered explicitly rather than shipping the full highlight.js bundle,
 * which would consume most of the 300 KB budget on its own. Adding a language
 * is a change to this file, not to the pipeline.
 *
 * An unregistered language renders as unhighlighted monospace, never as an error.
 */
export const HIGHLIGHT_LANGUAGES: Readonly<Record<string, LanguageFn>> = Object.freeze({
  bash,
  csharp,
  css,
  diff,
  dockerfile,
  go,
  java,
  javascript,
  json,
  markdown,
  php,
  plaintext,
  python,
  ruby,
  rust,
  scss,
  sql,
  typescript,
  xml,
  yaml,
});

/**
 * Aliases people actually type in fences. `jsx` and `tsx` map onto the
 * javascript and typescript grammars, which already handle them.
 */
export const HIGHLIGHT_ALIASES: Readonly<Record<string, readonly string[]>> = Object.freeze({
  bash: ['sh', 'shell', 'zsh', 'console'],
  csharp: ['cs'],
  javascript: ['js', 'jsx', 'mjs', 'cjs', 'node'],
  markdown: ['md'],
  python: ['py'],
  ruby: ['rb'],
  rust: ['rs'],
  typescript: ['ts', 'tsx'],
  xml: ['html', 'xhtml', 'svg', 'vue'],
  yaml: ['yml'],
});
