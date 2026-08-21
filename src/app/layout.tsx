import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  fallback: ['system-ui', '-apple-system', 'sans-serif'],
  display: 'swap',
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  fallback: ['monospace'],
  display: 'swap',
})

export const viewport: Viewport = {
  themeColor: '#DC2626',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export const metadata: Metadata = {
  title: 'Roktodan.online | Find Blood Donors Instantly in Bangladesh',
  description:
    'Free, fast, and verified blood donor platform in Bangladesh. Search by blood group, division, district, and upazila to connect directly with active blood donors in emergencies.',
  keywords: [
    'blood donor bangladesh',
    'roktodan',
    'donate blood dhaka',
    'emergency blood finder',
    'blood group search',
    'roktodan online',
  ],
  authors: [{ name: 'Roktodan Community' }],
  openGraph: {
    title: 'Roktodan.online | Donate Blood, Save Lives',
    description: 'Directly connect with active, verified blood donors across 64 districts in Bangladesh.',
    url: 'https://roktodan.online',
    siteName: 'Roktodan.online',
    locale: 'en_US',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  var isDark = theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 font-sans selection:bg-red-500 selection:text-white">
        <Header />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
