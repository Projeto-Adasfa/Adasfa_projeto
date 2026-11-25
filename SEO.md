# SEO do site

O frontend gera metadados em português, tags Open Graph e Twitter, além de `robots.txt` e `sitemap.xml`. Para publicar URLs sociais e um sitemap com endereço correto, configure `NEXT_PUBLIC_SITE_URL` no ambiente de produção com a URL pública canônica do site (por exemplo, `https://www.exemplo.org.br`). Sem essa variável, o sitemap não anuncia URLs e as imagens sociais não usam um domínio inventado.

O sitemap lista apenas a página inicial porque, no estado atual, ela é a única página implementada no App Router. Atualize-o quando novas páginas públicas forem criadas.
