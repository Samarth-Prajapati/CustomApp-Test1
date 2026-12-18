import { createTheme, type MantineColorsTuple } from '@mantine/core';

const brandOrange: MantineColorsTuple = [
  '#FFF4E6',
  '#FFE8CC',
  '#FFC078',
  '#FF9640',
  '#FF7210',
  '#E8590C',
  '#D9480F',
  '#C23B0A',
  '#A83008',
  '#8E2506',
];

const brandGreen: MantineColorsTuple = [
  '#EBFBEE',
  '#D3F9D8',
  '#A9E34B',
  '#74C916',
  '#5C940D',
  '#2B8A3E',
  '#237032',
  '#1B5E28',
  '#154D21',
  '#0F3D1A',
];

export const theme = createTheme({
  primaryColor: 'brandOrange',
  colors: {
    brandOrange,
    brandGreen,
  },
  fontFamily: "Inter, 'Segoe UI', system-ui, sans-serif",
  fontFamilyMonospace: "'JetBrains Mono', Consolas, monospace",
  fontSizes: {
    xs: '12px',
    sm: '14px',
    md: '16px',
    lg: '18px',
    xl: '22px',
  },
  headings: {
    fontFamily: "Inter, 'Segoe UI', system-ui, sans-serif",
    sizes: {
      h1: { fontSize: '28px', fontWeight: '700', lineHeight: '1.25' },
      h2: { fontSize: '22px', fontWeight: '600', lineHeight: '1.25' },
      h3: { fontSize: '18px', fontWeight: '600', lineHeight: '1.5' },
      h4: { fontSize: '16px', fontWeight: '500', lineHeight: '1.5' },
    },
  },
  radius: {
    xs: '4px',
    sm: '6px',
    md: '12px',
    lg: '20px',
    xl: '999px',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
  shadows: {
    xs: '0 2px 8px rgba(26, 27, 30, 0.08)',
    sm: '0 2px 8px rgba(26, 27, 30, 0.08)',
    md: '0 8px 24px rgba(26, 27, 30, 0.16)',
  },
  defaultRadius: 'md',
  components: {
    Button: {
      defaultProps: { radius: 'md' },
      styles: {
        root: {
          height: '48px',
          paddingLeft: '20px',
          paddingRight: '20px',
          fontWeight: 600,
        },
      },
    },
    Input: {
      styles: {
        input: { height: '44px', borderRadius: '12px' },
      },
    },
    TextInput: {
      defaultProps: { radius: 'md' },
    },
    Card: {
      defaultProps: { radius: 'md', shadow: 'xs' },
    },
  },
  other: {
    colors: {
      pageBg: '#FAFAF8',
      cardBg: '#FFFFFF',
      border: '#E9ECEF',
      textPrimary: '#1A1B1E',
      textSecondary: '#5C6168',
      onBrand: '#FFFFFF',
    },
    bottomNavHeight: '64px',
    restaurantCardImageHeight: '140px',
  },
});
