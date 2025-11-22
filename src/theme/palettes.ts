export type ThemeKey = 'serenity' | 'neoMythic' | 'earthbound';

export const palettes: Record<ThemeKey, {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
}> = {
  serenity: {
    primary: '#2D6FB7',
    secondary: '#78A1D3',
    accent: '#D4AF37',
    background: '#F5FAFF',
    surface: '#EAF3FF',
    text: '#1E2A36',
  },
  neoMythic: {
    primary: '#4B2E83',
    secondary: '#00BCD4',
    accent: '#C0C9D6',
    background: '#0C0F1A',
    surface: '#1B2230',
    text: '#E8ECF6',
  },
  earthbound: {
    primary: '#2E7D32',
    secondary: '#C66A28',
    accent: '#8D6E63',
    background: '#F7F5F0',
    surface: '#EDE6DF',
    text: '#2B2B2B',
  },
};