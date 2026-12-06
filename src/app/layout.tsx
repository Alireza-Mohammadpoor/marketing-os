import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Marketing OS', template: '%s · Marketing OS' },
  description: 'Marketing management and strategy workspace.',
  robots: { index: false, follow: false }, // private application
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
