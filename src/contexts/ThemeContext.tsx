import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type ThemeName = 'default-blue' | 'emerald-green' | 'royal-purple' | 'sunset-orange';

export interface ThemeDefinition {
  name: ThemeName;
  label: string;
  description: string;
  preview: { primary: string; accent: string; sidebar: string };
  variables: Record<string, string>;
}

export const themes: ThemeDefinition[] = [
  {
    name: 'default-blue',
    label: 'Ocean Blue',
    description: 'Clean professional blue — the default look',
    preview: { primary: '217 91% 50%', accent: '262 83% 58%', sidebar: '228 40% 8%' },
    variables: {
      '--primary': '217 91% 50%',
      '--primary-foreground': '0 0% 100%',
      '--accent': '262 83% 58%',
      '--accent-foreground': '0 0% 100%',
      '--ring': '217 91% 60%',
      '--sidebar-background': '228 40% 8%',
      '--sidebar-foreground': '220 20% 85%',
      '--sidebar-primary': '217 91% 55%',
      '--sidebar-primary-foreground': '0 0% 100%',
      '--sidebar-accent': '228 30% 14%',
      '--sidebar-accent-foreground': '220 20% 92%',
      '--sidebar-border': '228 25% 16%',
      '--sidebar-ring': '217 91% 55%',
      '--sidebar-active': '217 91% 50%',
      '--sidebar-active-foreground': '0 0% 100%',
      '--sidebar-hover': '228 30% 18%',
      '--sidebar-muted': '228 20% 50%',
    },
  },
  {
    name: 'emerald-green',
    label: 'Emerald Forest',
    description: 'Fresh and natural green palette',
    preview: { primary: '152 76% 36%', accent: '174 72% 40%', sidebar: '160 30% 8%' },
    variables: {
      '--primary': '152 76% 36%',
      '--primary-foreground': '0 0% 100%',
      '--accent': '174 72% 40%',
      '--accent-foreground': '0 0% 100%',
      '--ring': '152 76% 46%',
      '--sidebar-background': '160 30% 8%',
      '--sidebar-foreground': '150 20% 85%',
      '--sidebar-primary': '152 76% 42%',
      '--sidebar-primary-foreground': '0 0% 100%',
      '--sidebar-accent': '160 25% 14%',
      '--sidebar-accent-foreground': '150 20% 92%',
      '--sidebar-border': '160 20% 16%',
      '--sidebar-ring': '152 76% 42%',
      '--sidebar-active': '152 76% 36%',
      '--sidebar-active-foreground': '0 0% 100%',
      '--sidebar-hover': '160 25% 18%',
      '--sidebar-muted': '160 15% 50%',
    },
  },
  {
    name: 'royal-purple',
    label: 'Royal Purple',
    description: 'Elegant and bold purple tones',
    preview: { primary: '271 76% 53%', accent: '326 78% 55%', sidebar: '270 35% 8%' },
    variables: {
      '--primary': '271 76% 53%',
      '--primary-foreground': '0 0% 100%',
      '--accent': '326 78% 55%',
      '--accent-foreground': '0 0% 100%',
      '--ring': '271 76% 60%',
      '--sidebar-background': '270 35% 8%',
      '--sidebar-foreground': '270 20% 85%',
      '--sidebar-primary': '271 76% 58%',
      '--sidebar-primary-foreground': '0 0% 100%',
      '--sidebar-accent': '270 28% 14%',
      '--sidebar-accent-foreground': '270 20% 92%',
      '--sidebar-border': '270 22% 16%',
      '--sidebar-ring': '271 76% 58%',
      '--sidebar-active': '271 76% 53%',
      '--sidebar-active-foreground': '0 0% 100%',
      '--sidebar-hover': '270 28% 18%',
      '--sidebar-muted': '270 18% 50%',
    },
  },
  {
    name: 'sunset-orange',
    label: 'Sunset Amber',
    description: 'Warm and energetic amber-orange palette',
    preview: { primary: '25 95% 53%', accent: '350 80% 55%', sidebar: '20 30% 8%' },
    variables: {
      '--primary': '25 95% 53%',
      '--primary-foreground': '0 0% 100%',
      '--accent': '350 80% 55%',
      '--accent-foreground': '0 0% 100%',
      '--ring': '25 95% 60%',
      '--sidebar-background': '20 30% 8%',
      '--sidebar-foreground': '20 20% 85%',
      '--sidebar-primary': '25 95% 58%',
      '--sidebar-primary-foreground': '0 0% 100%',
      '--sidebar-accent': '20 24% 14%',
      '--sidebar-accent-foreground': '20 20% 92%',
      '--sidebar-border': '20 18% 16%',
      '--sidebar-ring': '25 95% 58%',
      '--sidebar-active': '25 95% 53%',
      '--sidebar-active-foreground': '0 0% 100%',
      '--sidebar-hover': '20 24% 18%',
      '--sidebar-muted': '20 14% 50%',
    },
  },
];

interface ThemeContextType {
  currentTheme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  themeDefinition: ThemeDefinition;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = 'admin_dashboard_theme';

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState<ThemeName>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return (stored as ThemeName) || 'default-blue';
  });

  const themeDefinition = themes.find((t) => t.name === currentTheme) || themes[0];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, currentTheme);
    // Apply CSS variables to :root
    const root = document.documentElement;
    const def = themes.find((t) => t.name === currentTheme) || themes[0];
    Object.entries(def.variables).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    // Also update gradient tokens that depend on primary/accent
    root.style.setProperty(
      '--gradient-primary',
      `linear-gradient(135deg, hsl(${def.variables['--primary']}), hsl(${def.variables['--accent']}))`
    );
    root.style.setProperty(
      '--gradient-sidebar',
      `linear-gradient(180deg, hsl(${def.variables['--sidebar-background']}), hsl(${def.variables['--sidebar-background']}))`
    );
    root.style.setProperty(
      '--shadow-glow',
      `0 0 24px hsl(${def.variables['--primary']} / 0.25)`
    );
  }, [currentTheme]);

  const setTheme = (theme: ThemeName) => setCurrentTheme(theme);

  return (
    <ThemeContext.Provider value={{ currentTheme, setTheme, themeDefinition }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
