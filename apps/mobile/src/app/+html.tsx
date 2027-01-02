import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import { type PropsWithChildren } from 'react';

export default function Root({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover" />
        <meta name="color-scheme" content="light dark" />
        <title>Founderloot</title>
        <meta
          name="description"
          content="Startup credits, free AI tiers, and invite benefits for founders."
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              html, body {
                background: #F3F7F8;
                color-scheme: light dark;
                font-family: "Plus Jakarta Sans", "Avenir Next", "Segoe UI", sans-serif;
              }
              @media (prefers-color-scheme: dark) {
                html, body { background: #10161A; }
              }
            `,
          }}
        />
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
