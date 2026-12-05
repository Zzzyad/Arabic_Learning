import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="fr">
      <Head>
        <meta
          name="description"
          content="Atelier apaisant pour apprendre à tracer les 28 lettres de l'alphabet arabe dans toutes leurs positions."
        />
      </Head>
      <body className="antialiased bg-[#F5F6F1] text-[#22312B]">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
