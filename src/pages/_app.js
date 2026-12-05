import Head from 'next/head';
import '@/styles/globals.css';
import { plusJakarta } from '@/lib/fonts';

export default function App({ Component, pageProps }) {
  return (
    <div className={`${plusJakarta.className} min-h-screen bg-[#F5F6F1] text-[#22312B]`}>
      <Head>
        <title>Atelier d&apos;écriture arabe — Apprentissage zen</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Component {...pageProps} />
    </div>
  );
}
