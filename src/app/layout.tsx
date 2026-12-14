import type { Metadata, Viewport } from 'next'
import { cookies } from 'next/headers'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/noto-sans-bengali'
import './globals.css'
import { InstallProvider } from '@/components/InstallApp'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { LanguageProvider } from '@/components/Language'

export const viewport: Viewport = {
  themeColor: '#ffffff',
  viewportFit: 'cover',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: { default: 'Roktodan – Find blood donors in Bangladesh', template: '%s | Roktodan' },
  description:
    'Find volunteer blood donors by blood group and location across Bangladesh. Contact donors directly for free, or register to donate.',
  appleWebApp: { capable: true, title: 'Roktodan', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
  openGraph: {
    title: 'Roktodan – Find blood donors in Bangladesh',
    url: 'https://roktodan.online',
    siteName: 'Roktodan',
    type: 'website',
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const preferences = await cookies()
  const language = preferences.get('language')?.value === 'bn' ? 'bn' : 'en'
  return (
    <html lang={language} className={preferences.get('theme')?.value === 'dark' ? 'dark' : ''}>
      <body>
        <LanguageProvider initial={language}>
          <InstallProvider>
            <Header />
            <main id="main">{children}</main>
            <Footer />
          </InstallProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}
