
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/hooks/use-auth';
import { Toaster } from '@/components/ui/toaster';
import { LanguageProvider } from '@/hooks/use-language';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

const handCoinsIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#23468A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17"/><path d="m7 21 4.3-4.3c.9-.9 2.1-1.4 3.3-1.4h4a2 2 0 1 0 0-4h-1.1"/><path d="M12 5.5a3 3 0 0 0-3 3v0a3 3 0 0 0 3 3v0a3 3 0 0 0 3-3v0a3 3 0 0 0-3-3z"/><path d="M18 8.1V4.5a1.5 1.5 0 0 0-1.5-1.5h-5.4a1.5 1.5 0 0 0-1.5 1.5v2.4"/></svg>`;
const iconDataUri = `data:image/svg+xml;base64,${btoa(handCoinsIcon)}`;

export const metadata: Metadata = {
  title: 'SadaqahLink',
  description: 'A Donation Monitoring App connected to Firebase.',
  icons: {
    icon: iconDataUri,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <LanguageProvider>
          <AuthProvider>
            {children}
            <Toaster />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
