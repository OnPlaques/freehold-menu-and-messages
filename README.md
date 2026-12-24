# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Freehold website
Run `bun install`, then `bun run dev` (Lovable runs the preview for you). `bun run test` runs checks, and `bun run build` produces the platform deployment output. Publish using Lovable’s Publish action. This is TanStack Start, not a Next.js static export.

Structure: `content/business.ts` holds all business details, menu prices and journal drafts; `content/rules.ts` holds phone, date and basket rules; `src/components/cafe.tsx` holds shared website presentation; `src/routes/` holds every page; `src/assets/` holds CDN asset pointers. `TODO.md` lists all owner-supplied facts needed before launch, and `content/image-briefs.md` gives photo briefs.

Set real phone/WhatsApp, addresses and hours in the central business information; replace null prices only with approved KSh values. No request is stored here: WhatsApp opens a pre-filled message, and the visitor must send it and wait for cafe confirmation. Prices and number must be configured before ordering can send. Basket state lasts for the current ordering page only. Real photos should replace clearly labelled generated illustrations. Journal and privacy drafts are noindex. Add the sitemap only after a public site address is confirmed.
