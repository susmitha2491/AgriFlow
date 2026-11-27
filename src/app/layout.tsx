import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider, NotificationProvider, QueryProvider } from '@/context';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AgriFlow | Sri Siva Sai Seeds - Modern Farmer & Mandi Platform',
  description:
    'Dedicated portal for Indian farmers: Live Mandi Rates, Certified Seed Booking, Warehouse Slot Reservations, Crop Health Scanning, and Direct Market Links.',
  keywords: [
    'AgriFlow',
    'Sri Siva Sai Seeds',
    'Farmer Portal',
    'Mandi Rates',
    'Certified Seeds',
    'Crop Health',
    'Agriculture India',
  ],
  authors: [{ name: 'Sri Siva Sai Seeds' }],
  openGraph: {
    title: 'AgriFlow - Digital Farming & Mandi Trading for Farmers',
    description:
      'Buy certified hybrid seeds, book storage slots, check live mandi prices, and get expert field advisory.',
    url: 'https://www.srisivasaiseeds.com',
    siteName: 'AgriFlow',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased flex flex-col">
        <QueryProvider>
          <AuthProvider>
            <NotificationProvider>
              {children}
            </NotificationProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
