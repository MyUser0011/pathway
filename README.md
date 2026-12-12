# pathway-compliance (starter)
Next.js 14 + Vitest. `pnpm install`, `pnpm test`, `pnpm build`.
Pages: `/` decision queue, `/report`. Routes: `/api/transition`, `/api/enroll`, `/api/probe`, `/api/replay`.
The workflow logic is in `src/lib/incident.ts` and contains the defects to fix. State lives in the browser (the demo is stateless on the server).
