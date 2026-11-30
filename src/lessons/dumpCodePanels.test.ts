import { writeFileSync } from 'node:fs'
import { it } from 'vitest'
import { allLessons } from './registry'

// Not a real test: `DUMP_CODE_PANELS=out.json npx vitest run src/lessons/dumpCodePanels.test.ts` writes every lesson's
// code panel (one entry per variant and preset) so scripts/check-code-panels.py can lint the Python shown on screen.
it.skipIf(!process.env.DUMP_CODE_PANELS)('dump code panels', () => {
  const out: Record<string, Record<string, string[]>> = {}
  for (const l of allLessons()) {
    out[l.slug] = {}
    for (const v of l.variants) {
      for (let p = 0; p < Math.max(1, v.presets.length); p++) {
        try { { const m = v.build(p, 0); out[l.slug][`${v.key}#${p}`] = [...(m.preamble ?? []), ...m.code] } } catch { /* preset needs a custom value */ }
      }
    }
  }
  writeFileSync(process.env.DUMP_CODE_PANELS!, JSON.stringify(out, null, 1))
})
