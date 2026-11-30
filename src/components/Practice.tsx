import type { CurriculumProblem } from '../data/curriculum'
import { lcUrl } from '../data/curriculumView'

const levelClass = (diff: string) => (diff.includes('Hard') ? 'level--hard' : diff.includes('Med') ? 'level--med' : 'level--easy')

export function Practice({ problems }: { problems: CurriculumProblem[] }) {
  return (
    <section id="practice" data-nav="Practice" aria-label="Practice problems" className="practice">
      <h2>Practice on LeetCode</h2>
      <div className="lc-wrap">
        <table className="lc-table">
          <thead>
            <tr><th scope="col">LC #</th><th scope="col">Problem</th><th scope="col">Diff</th><th scope="col">How the concept applies</th></tr>
          </thead>
          <tbody>
            {problems.map((p) => (
              <tr key={p.no}>
                <td className="no">{p.no}</td>
                <td className="nm">
                  {p.premium
                    ? <>{p.name} <span className="pro">(P)</span></>
                    : <a href={lcUrl(p.slug)} target="_blank" rel="noreferrer">{p.name}<span className="sr-only"> (opens in a new tab)</span></a>}
                </td>
                <td><span className={`level ${levelClass(p.diff)}`}>{p.diff}</span></td>
                <td className="idea">{p.how}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {problems.some((p) => p.premium) && <p className="lc-legend">(P) = LeetCode Premium</p>}
    </section>
  )
}
