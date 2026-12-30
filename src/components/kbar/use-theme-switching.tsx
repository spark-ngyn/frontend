import { useRegisterActions } from 'kbar';
import { useTheme } from 'next-themes';
import { useThemeConfig } from '@/components/themes/active-theme';
import { THEMES } from '@/components/themes/theme.config';

const useThemeSwitching = () => {
  const { theme, setTheme } = useTheme();
  const { activeTheme, setActiveTheme } = useThemeConfig();

  const toggleDarkLight = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const cycleTheme = () => {
    const currentIndex = THEMES.findIndex((t) => t.value === activeTheme);
    const nextIndex = (currentIndex + 1) % THEMES.length;
    setActiveTheme(THEMES[nextIndex].value);
  };

  const themeActions = [
    {
      id: 'cycleTheme',
      name: 'Ganti tema warna',
      shortcut: ['t', 't'],
      section: 'Tampilan',
      perform: cycleTheme
    },
    {
      id: 'toggleDarkLight',
      name: 'Ganti mode gelap/terang',
      shortcut: ['d', 'd'],
      section: 'Tampilan',
      perform: toggleDarkLight
    },
    {
      id: 'setLightTheme',
      name: 'Pakai mode terang',
      section: 'Tampilan',
      perform: () => setTheme('light')
    },
    {
      id: 'setDarkTheme',
      name: 'Pakai mode gelap',
      section: 'Tampilan',
      perform: () => setTheme('dark')
    }
  ];

  useRegisterActions(themeActions, [theme, activeTheme]);
};

export default useThemeSwitching;
