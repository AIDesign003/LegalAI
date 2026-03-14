/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        // SlothUI Component Colors
        sloth: {
          primary: 'var(--sloth-primary)',
          'primary-600': 'var(--sloth-primary-600)',
          'primary-700': 'var(--sloth-primary-700)',
          bg: 'var(--sloth-bg)',
          surface: 'var(--sloth-surface)',
          'surface-subtle': 'var(--sloth-surface-subtle)',
          text: 'var(--sloth-text)',
          'text-secondary': 'var(--sloth-text-secondary)',
          'text-muted': 'var(--sloth-text-muted)',
          'text-inverse': 'var(--sloth-text-inverse)',
          border: 'var(--sloth-border)',
          'border-subtle': 'var(--sloth-border-subtle)',
          icon: 'var(--sloth-icon)',
          'icon-muted': 'var(--sloth-icon-muted)',
          focus: 'var(--sloth-focus)',
          success: 'var(--sloth-success)',
          error: 'var(--sloth-error)',
          warning: 'var(--sloth-warning)',
        },
        // Legacy Brand Colors
        brand: {
          primary: {
            500: '#4F46E5',
            600: '#4338CA',
            700: '#3730A3',
          },
          accent: {
            violet: '#6366F1',
            indigo: '#4F46E5',
          }
        },
        // SlothUI Neutral Colors
        neutral: {
          bg: {
            page: '#F3F4F6',
            surface: '#FFFFFF',
            'surface-subtle': '#F9FAFB',
          },
          text: {
            primary: '#111827',
            secondary: '#6B7280',
            muted: '#9CA3AF',
            inverse: '#FFFFFF',
          },
          border: {
            subtle: '#E5E7EB',
            default: '#D1D5DB',
          },
          icon: {
            default: '#9CA3AF',
            muted: '#CBD5E1',
          }
        },
        // SlothUI State Colors
        state: {
          focus: '#6366F1',
          error: '#EF4444',
          success: '#22C55E',
          warning: '#F59E0B',
        }
      },
      spacing: {
        // SlothUI 8px grid system
        '1': '4px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
        '5': '20px',
        '6': '24px',
        '8': '32px',
        '10': '40px',
        '12': '48px',
        '14': '56px',
        '16': '64px',
      },
      borderRadius: {
        // SlothUI radius tokens
        'sm': '12px',
        'md': '16px',
        'lg': '20px',
        'xl': '20px',
        '2xl': '20px',
        'full': '999px',
      },
      boxShadow: {
        // SlothUI shadow tokens
        'card': '0px 10px 25px rgba(0,0,0,0.08)',
        'card-hover': '0px 12px 30px rgba(0,0,0,0.12)',
        'soft': '0px 6px 18px rgba(0,0,0,0.08)',
        'focus': '0px 0px 0px 4px rgba(99,102,241,0.18)',
      },
      height: {
        // SlothUI control heights
        'control': '48px',
      },
      fontSize: {
        // SlothUI typography scale
        '12': ['12px', '16px'],
        '14': ['14px', '20px'],
        '16': ['16px', '24px'],
        '20': ['20px', '28px'],
        '24': ['24px', '32px'],
        '32': ['32px', '40px'],
        '48': ['48px', '56px'],
      },
      letterSpacing: {
        tight: '-0.02em',
      },
      transitionDuration: {
        // SlothUI motion tokens
        'fast': '120ms',
        'normal': '180ms',
        'slow': '240ms',
      },
      transitionTimingFunction: {
        'standard': 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      }
    },
  },
  plugins: [],
};