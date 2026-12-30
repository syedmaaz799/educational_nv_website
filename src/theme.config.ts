/*
 * The colours of the website. This is the only place that decides which theme is active.
 *
 *   'dark-premium'   the dark theme, see DARK_PREMIUM_THEME.md
 *   'original'       the first look with navy, white and gold, see ORIGINAL_COLOR_PALETTE.md
 *
 * After a change: npm run build && npm run files
 */
export type ThemeName = 'original' | 'dark-premium';

export const activeTheme: ThemeName = 'dark-premium';
