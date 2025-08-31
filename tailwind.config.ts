import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      colors: {
        // Tema claro (por defecto)
        background: '#FFFFFF',
        foreground: '#0A0A0A',
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#0A0A0A',
        },
        popover: {
          DEFAULT: '#FFFFFF',
          foreground: '#0A0A0A',
        },
        primary: {
          DEFAULT: '#ED1C24',
          // Uso: botones principales, íconos destacados, alerts críticos.
          foreground: '#FFFFFF',
          dark: '#C4181E',
          light: '#F1494F',
        },
        secondary: {
          DEFAULT: '#FF6B6B',
          // Uso: hover de botones, estados activos, resaltados suaves.
          foreground: '#0A0A0A',
          dark: '#E5E5E5',
        },
        neutral: {
          DEFAULT: '#FFFFFF',
          // Uso: texto sobre rojo, fondos limpios, tarjetas.
          foreground: '#0A0A0A',
        },
        muted: {
          DEFAULT: '#F5F5F5',
          // Uso: fondos suaves, inputs, tarjetas secundarias.
          foreground: '#737373',
        },
        text_primary:{
          DEFAULT: '#E0E0E0',
          // Uso: bordes, divisores, hover de fondos.
          foreground: '#737373',
        },
        text_secondary:{
          DEFAULT: '#4F4F4F',
          // Uso: subtítulos, íconos deshabilitados.
          foreground: '#737373',
        },
        text_strong:{
          DEFAULT: '#121212',
          // Uso: texto principal, headers, contraste en modo claro.
          foreground: '#737373',
        },
        accent: {
          DEFAULT: '#2D9CDB',
          // Uso: botones secundarios, enlaces, notificaciones informativas
          foreground: '#0A0A0A',
        },
        success: {
          DEFAULT: '#27AE60',
          // Uso: mensajes de éxito, validaciones correctas.
          foreground: '#0A0A0A',
        },
        warning: {
          DEFAULT: '#F2C94C',
          // Uso: warnings, notificaciones preventivas.
          foreground: '#0A0A0A',
        },
        destructive: {
          DEFAULT: '#EF4444',
          // Uso: mensajes críticos, errores, notificaciones de advertencia.
          foreground: '#FFFFFF',
        },
        border: '#E5E7EB',
        input: '#E5E7EB',
        ring: '#ED1C24',
        
        // Modo oscuro
        dark: {
          background: '#0A0A0A',
          foreground: '#FAFAFA',
          card: {
            DEFAULT: '#121212',
            foreground: '#FAFAFA',
          },
          popover: {
            DEFAULT: '#121212',
            foreground: '#FAFAFA',
          },
          primary: {
            DEFAULT: '#FF4D4D', // Rojo más vibrante para mejor contraste en oscuro
            foreground: '#FFFFFF',
            dark: '#E53E3E',
            light: '#FC8181',
          },
          secondary: {
            DEFAULT: '#2D3748', // Gris azulado oscuro
            foreground: '#E2E8F0',
            dark: '#1A202C',
          },
          neutral: {
            DEFAULT: '#1A1A1A', // Fondo oscuro
            foreground: '#E5E5E5',
          },
          muted: {
            DEFAULT: '#2D3748', // Gris azulado
            foreground: '#A0AEC0',
          },
          text_primary: {
            DEFAULT: '#E2E8F0', // Gris muy claro para texto principal
            foreground: '#A0AEC0',
          },
          text_secondary: {
            DEFAULT: '#A0AEC0', // Gris azulado para texto secundario
            foreground: '#718096',
          },
          text_strong: {
            DEFAULT: '#FFFFFF', // Blanco puro para máximo contraste
            foreground: '#E2E8F0',
          },
          accent: {
            DEFAULT: '#4299E1', // Azul más claro para mejor visibilidad
            foreground: '#FFFFFF',
          },
          success: {
            DEFAULT: '#48BB78', // Verde ligeramente más claro
            foreground: '#FFFFFF',
          },
          warning: {
            DEFAULT: '#F6E05E', // Amarillo más intenso
            foreground: '#1A202C',
          },
          destructive: {
            DEFAULT: '#F56565', // Rojo más claro para mejor visibilidad
            foreground: '#FFFFFF',
          },
          border: '#2D3748',
          input: '#2D3748',
          ring: '#FC8181', // Mismo rojo claro para anillos y focos
        },
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
export default config;