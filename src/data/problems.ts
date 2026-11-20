export type Level = 'Easy' | 'Medium' | 'Hard'
export interface Problem { no: string; name: string; idea: string; level: Level; slug: string }
export const lc = (slug: string) => `https://leetcode.com/problems/${slug}/`

export const binarySearchProblems: Problem[] = [
  { no: '704', name: 'Binary Search', idea: 'The plain template', level: 'Easy', slug: 'binary-search' },
  { no: '35', name: 'Search Insert Position', idea: 'Where the loop ends up', level: 'Easy', slug: 'search-insert-position' },
  { no: '153', name: 'Find Minimum in Rotated Sorted Array', idea: 'Compare mid against hi', level: 'Medium', slug: 'find-minimum-in-rotated-sorted-array' },
  { no: '33', name: 'Search in Rotated Sorted Array', idea: 'Find the sorted half first', level: 'Medium', slug: 'search-in-rotated-sorted-array' },
  { no: '875', name: 'Koko Eating Bananas', idea: 'Search on the answer, not the array', level: 'Medium', slug: 'koko-eating-bananas' },
]

export const graphProblems: Problem[] = [
  { no: '200', name: 'Number of Islands', idea: 'Flood fill from every unvisited land cell', level: 'Medium', slug: 'number-of-islands' },
  { no: '133', name: 'Clone Graph', idea: 'Traverse once, keep a map from old node to copy', level: 'Medium', slug: 'clone-graph' },
  { no: '994', name: 'Rotting Oranges', idea: 'BFS from every rotten orange at once', level: 'Medium', slug: 'rotting-oranges' },
  { no: '785', name: 'Is Graph Bipartite?', idea: 'Colour by level and look for a clash', level: 'Medium', slug: 'is-graph-bipartite' },
  { no: '127', name: 'Word Ladder', idea: 'BFS where nodes are words one letter apart', level: 'Hard', slug: 'word-ladder' },
]
