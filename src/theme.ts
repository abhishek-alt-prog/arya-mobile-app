/**
 * Arya's World — Design Theme
 *
 * A vibrant, warm theme designed for a 7-year-old learner.
 * Uses playful gradients, soft shadows, and rounded corners.
 */

// ── Colour Palette ──────────────────────────────────────────────────

export const Colors = {
  // Primary brand colours
  primary: '#6C5CE7',        // Rich purple
  primaryLight: '#A29BFE',   // Lavender
  primaryDark: '#4A3AB5',    // Deep purple

  // Subject colours
  science: '#00B894',        // Emerald green
  scienceLight: '#55EFC4',
  scienceDark: '#00896C',

  maths: '#0984E3',          // Ocean blue
  mathsLight: '#74B9FF',
  mathsDark: '#0652A3',

  english: '#E17055',        // Warm coral
  englishLight: '#FAB1A0',
  englishDark: '#C44536',

  // Stars & rewards
  gold: '#FDCB6E',
  goldDark: '#F39C12',
  silver: '#B2BEC3',
  bronze: '#E17055',

  // UI colours
  background: '#F8F7FF',     // Very light lavender
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  card: '#FFFFFF',

  // Text
  textPrimary: '#2D3436',
  textSecondary: '#636E72',
  textLight: '#B2BEC3',
  textOnPrimary: '#FFFFFF',
  textOnDark: '#FFFFFF',

  // Status
  success: '#00B894',
  warning: '#FDCB6E',
  error: '#FF6B6B',
  info: '#74B9FF',

  // Misc
  border: '#E8E6F0',
  shadow: '#2D343615',
  overlay: '#2D3436AA',
  streak: '#FF6348',
  xp: '#FDCB6E',
};

// ── Subject Theme Map ───────────────────────────────────────────────

export const SubjectTheme = {
  SCIENCE: {
    color: Colors.science,
    light: Colors.scienceLight,
    dark: Colors.scienceDark,
    gradient: [Colors.science, Colors.scienceLight],
    icon: 'flask',
    emoji: '🔬',
    label: 'Science',
  },
  MATHS: {
    color: Colors.maths,
    light: Colors.mathsLight,
    dark: Colors.mathsDark,
    gradient: [Colors.maths, Colors.mathsLight],
    icon: 'calculator',
    emoji: '🔢',
    label: 'Maths',
  },
  ENGLISH: {
    color: Colors.english,
    light: Colors.englishLight,
    dark: Colors.englishDark,
    gradient: [Colors.english, Colors.englishLight],
    icon: 'book-open',
    emoji: '📖',
    label: 'English',
  },
} as const;

// ── Typography ──────────────────────────────────────────────────────

export const Fonts = {
  heading: {
    fontFamily: 'System',
    fontWeight: '800' as const,
  },
  subheading: {
    fontFamily: 'System',
    fontWeight: '700' as const,
  },
  body: {
    fontFamily: 'System',
    fontWeight: '400' as const,
  },
  bodyBold: {
    fontFamily: 'System',
    fontWeight: '600' as const,
  },
  caption: {
    fontFamily: 'System',
    fontWeight: '400' as const,
  },
};

export const FontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  hero: 40,
};

// ── Spacing ─────────────────────────────────────────────────────────

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// ── Border Radius ───────────────────────────────────────────────────

export const Radius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  round: 9999,
};

// ── Shadows ─────────────────────────────────────────────────────────

export const Shadows = {
  card: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  button: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  floating: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },
};

// ── Star Rating Colours ─────────────────────────────────────────────

export const StarColors: Record<number, string> = {
  1: '#FF6B6B',  // Red — needs work
  2: '#FDCB6E',  // Yellow — okay
  3: '#74B9FF',  // Blue — good
  4: '#55EFC4',  // Green — great
  5: '#FDCB6E',  // Gold — perfect!
};

// ── Level Titles ────────────────────────────────────────────────────

export const LevelTitles: Record<number, string> = {
  1: 'Curious Beginner',
  2: 'Eager Learner',
  3: 'Rising Star',
  4: 'Knowledge Seeker',
  5: 'Smart Cookie',
  6: 'Brain Builder',
  7: 'Super Scholar',
  8: 'Genius in Training',
  9: 'Master Mind',
  10: 'Ultimate Champion',
};
