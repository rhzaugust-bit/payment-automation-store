import localFont from 'next/font/local';

export const sfPro = localFont({
  src: [
    { path: '../public/fonts/SF-Pro-Text-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../public/fonts/SF-Pro-Text-Medium.woff2', weight: '500', style: 'normal' },
    { path: '../public/fonts/SF-Pro-Text-Semibold.woff2', weight: '600', style: 'normal' },
    { path: '../public/fonts/SF-Pro-Display-Bold.woff2', weight: '700', style: 'normal' }
  ],
  variable: '--font-sf',
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
  display: 'swap'
});
