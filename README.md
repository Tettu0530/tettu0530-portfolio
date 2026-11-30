# tettu0530-portfolio

Personal portfolio at [tettu.dev](https://tettu.dev).

## Development

Requires Node.js >= 22.12.

```sh
npm ci
npm run dev
npm run check
npm run build
```

Dev server runs on `http://localhost:11000`.

## Deployment

Deployed to Cloudflare Workers via `@opennextjs/cloudflare`.

```sh
npm run build:cf
npx wrangler deploy
```

## License

Copyright (c) 2026 Tettu0530. All rights reserved. See [LICENSE](./LICENSE).
Third-party attributions are in [public/third-party.txt](./public/third-party.txt).
