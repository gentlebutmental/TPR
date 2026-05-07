import './globals.css'
import { headers } from 'next/headers'
import { Inter, Playfair_Display, Noto_Serif_Devanagari } from 'next/font/google'
import { site, DEFAULT_LANGUAGE, isValidLang } from '@/lib/siteConfig'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-ui',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-editorial',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800', '900'],
})

const devanagari = Noto_Serif_Devanagari({
  subsets: ['devanagari'],
  variable: '--font-devanagari',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
})

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'),
  title: {
    default: site.defaultSeoTitleByLang[DEFAULT_LANGUAGE],
    template: `%s | ${site.name}`,
  },
  description: site.defaultSeoDescriptionByLang[DEFAULT_LANGUAGE],
}

export default function RootLayout({ children }) {
  const pathname = headers().get('x-pathname') || ''
  const seg = pathname.split('/')[1] || ''
  const lang = isValidLang(seg) ? seg : DEFAULT_LANGUAGE
  return (
    <html lang={lang} className={`${inter.variable} ${playfair.variable} ${devanagari.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{__html:'window.addEventListener("error",function(e){if(e.error instanceof DOMException&&e.error.name==="DataCloneError"&&e.message&&e.message.includes("PerformanceServerTiming")){e.stopImmediatePropagation();e.preventDefault()}},true);'}} />
      </head>
      <body className="min-h-screen bg-navy font-sans text-zinc-100 antialiased">
        {children}
      </body>
    </html>
  )
}
