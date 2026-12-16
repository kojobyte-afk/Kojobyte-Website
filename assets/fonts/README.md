# Fonts for generated share images

Social share images (`opengraph-image.tsx`) are drawn on the server and cannot use `next/font`.
Add the brand fonts here as TTF files (both are free under the SIL Open Font License, from fonts.google.com):

- `Manrope-ExtraBold.ttf` (headings)
- `Inter-Medium.ttf` (supporting text)

Until they are added, the share images use the default font bundled with Next.js.
