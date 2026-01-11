import { Montserrat, Nunito } from 'next/font/google';

// Font primaire - Montserrat
export const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
});

// Font secondaire - Nunito
export const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-nunito',
  display: 'swap',
});

// Export des noms de fonts pour utilisation directe
export const fonts = {
  primary: 'var(--font-montserrat), Montserrat, sans-serif',
  secondary: 'var(--font-nunito), Nunito, sans-serif',
};
