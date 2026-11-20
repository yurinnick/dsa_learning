/**
 * Collects the per-line value notes shown in the code panel. Call the returned function once per step
 * with that step's notes (an `undefined` value clears a line); it returns a snapshot to store on the step.
 * `reset` starts a new round and drops every note except the `keep` lines.
 */
export function hintTracker(keep: number[] = []) {
  let notes: Record<number, string> = {}
  return (update: Record<number, string | undefined>, reset = false): Record<number, string> => {
    if (reset) notes = Object.fromEntries(keep.filter((k) => notes[k] !== undefined).map((k) => [k, notes[k]]))
    for (const [k, v] of Object.entries(update)) {
      if (v === undefined) delete notes[Number(k)]
      else notes[Number(k)] = v
    }
    return { ...notes }
  }
}
