import type { TechniqueSection } from '../types'
import { explainer as e } from './explain'

/** Technique 1 reuses the lesson explainer's mechanism, worked example and watch notes. */
export const arrayTechnique: TechniqueSection = {
  title: 'Search a sorted array',
  intro: 'The classic case, LeetCode 704. The thing you cut in half is a range of positions in a sorted array.',
  how: e.how,
  example: e.example,
  watch: e.watch,
}

export const answerTechnique: TechniqueSection = {
  title: 'Search on the answer',
  intro: 'The same halving, with no array at all. The thing you cut in half is a range of possible answers. LeetCode 875.',
  how: {
    title: 'How it works',
    steps: [
      'The answer is a speed, not an index. Keep two markers, `lo` and `hi`, around the speeds that could still be the answer: from 1 up to the biggest pile.',
      'Try the middle speed, `mid`, and add up the hours it takes to finish every pile.',
      'If the total fits within `h`, this speed works, but a slower one might too, so keep it and move `hi` down to `mid`. If it takes too long, move `lo` to just after `mid`.',
      'Repeat until `lo` and `hi` meet. That speed is the smallest one that works.',
    ],
  },
  example: {
    title: 'Find the slowest speed that works',
    intro: 'The piles are `[3, 6, 7, 11]` and Koko has `h = 8` hours, so the candidate speeds are 1 to 11. Each row tries one speed and counts the hours.',
    columns: ['TRY', 'HOURS NEEDED', 'COMPARED WITH h = 8', 'WHAT IS LEFT'],
    rows: [
      ['Speed 6, the middle of 1 to 11', '`6` hours', '6 fits within 8', 'Speeds 1 to 6'],
      ['Speed 3, the middle of 1 to 6', '`10` hours', '10 is more than 8, too slow', 'Speeds 4 to 6'],
      ['Speed 5, the middle of 4 to 6', '`8` hours', '8 fits within 8', 'Speeds 4 to 5'],
      ['Speed 4, the middle of 4 to 5', '`8` hours', '8 fits within 8', 'Speed 4 only'],
      ['Speed 4', '`8` hours', '**Only one speed left, 4 works**', 'Done after 4 tries'],
    ],
    outro: 'The smallest working speed is 4, and we never had to try 1, 2 or 7 through 11.',
  },
  watch: {
    title: 'Watch it run',
    notice: 'The orange cell is the speed being tried. Below the cells, the hours for each pile are added up, so you can see why a speed is too slow or fast enough. The bracket is the range of speeds that could still be the answer.',
  },
}
