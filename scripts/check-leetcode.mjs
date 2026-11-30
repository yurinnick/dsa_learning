// Looks up every LeetCode problem referenced by the curriculum and the Patterns page and writes a snapshot
// (docs/content-review/lc-snapshot.json, including LeetCode's own topic tags, which reviewers use to judge fit).
// Tests compare the data files against the snapshot offline.
// Usage: node scripts/check-leetcode.mjs [--delay 350]
import fs from 'node:fs'

const delay = Number(process.argv[process.argv.indexOf('--delay') + 1]) || 350
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function curriculumRows() {
  const s = fs.readFileSync('src/data/curriculum.ts', 'utf8')
  const j = s.indexOf('= [', s.indexOf('export const curriculum')) + 2
  const data = JSON.parse(s.slice(j).trim().replace(/;\s*$/, ''))
  return data.flatMap((c) => c.problems.map((p) => ({ where: `curriculum:${c.slug}`, no: p.no, name: p.name, diff: p.diff, premium: p.premium, slug: p.slug })))
}
function patternRows() {
  const s = fs.readFileSync('src/data/patterns.ts', 'utf8')
  return [...s.matchAll(/\['(\d+)\. ([^']+)', '([a-z0-9-]+)'\]/g)].map((m) => ({ where: 'patterns', no: m[1], name: m[2], slug: m[3] }))
}

const rows = [...curriculumRows(), ...patternRows()]
const slugs = [...new Set(rows.map((r) => r.slug))]
const snap = {}
for (const [i, slug] of slugs.entries()) {
  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com', 'User-Agent': 'Mozilla/5.0' },
    body: JSON.stringify({ query: 'query q($s:String!){question(titleSlug:$s){questionFrontendId title titleSlug difficulty isPaidOnly topicTags{name}}}', variables: { s: slug } }),
  })
  const q = (await res.json())?.data?.question
  snap[slug] = q ? { no: q.questionFrontendId, title: q.title, difficulty: q.difficulty, paid: q.isPaidOnly, tags: (q.topicTags ?? []).map((t) => t.name) } : null
  if ((i + 1) % 50 === 0) console.error(`${i + 1}/${slugs.length}`)
  await sleep(delay)
}
fs.writeFileSync('docs/content-review/lc-snapshot.json', JSON.stringify({ fetched: new Date().toISOString().slice(0, 10), problems: snap }, null, 1))

const norm = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const dmap = { Easy: 'Easy', Med: 'Medium', Medium: 'Medium', Hard: 'Hard' }
const issues = []
for (const r of rows) {
  const q = snap[r.slug]
  if (!q) { issues.push(`${r.where}  ${r.no} ${r.name}  slug "${r.slug}": NOT FOUND`); continue }
  const bits = []
  if (String(q.no) !== String(r.no)) bits.push(`number ${r.no} vs ${q.no}`)
  if (norm(q.title) !== norm(r.name)) bits.push(`title "${r.name}" vs "${q.title}"`)
  if (r.diff && dmap[r.diff.replace(/[^A-Za-z]/g, '')] !== q.difficulty) bits.push(`difficulty ${r.diff} vs ${q.difficulty}`)
  if (r.premium !== undefined && !!r.premium !== q.paid) bits.push(`premium ${r.premium} vs ${q.paid}`)
  if (bits.length) issues.push(`${r.where}  ${r.no} ${r.name}  [${r.slug}]: ${bits.join('; ')}`)
}
console.log(`rows ${rows.length}, unique slugs ${slugs.length}, issues ${issues.length}`)
console.log(issues.join('\n'))
