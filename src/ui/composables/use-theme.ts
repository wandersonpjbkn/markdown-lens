import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

export type ThemeName = 'light' | 'dark';

/**
 * Follows the operating system's colour-scheme preference.
 *
 * Phase 1 follows the system only; a user override is Phase 5, where reading
 * themes land and there is a preferences port to persist the choice.
 */
export function useSystemTheme(): { theme: Ref<ThemeName> } {
  const theme = ref<ThemeName>('light');
  let query: MediaQueryList | undefined;

  const apply = (isDark: boolean): void => {
    theme.value = isDark ? 'dark' : 'light';
    document.documentElement.dataset['theme'] = theme.value;
  };

  const onChange = (event: MediaQueryListEvent): void => {
    apply(event.matches);
  };

  onMounted(() => {
    query = window.matchMedia('(prefers-color-scheme: dark)');
    apply(query.matches);
    query.addEventListener('change', onChange);
  });

  onBeforeUnmount(() => {
    query?.removeEventListener('change', onChange);
  });

  return { theme };
}
