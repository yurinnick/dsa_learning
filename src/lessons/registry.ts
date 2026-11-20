import type { LessonDef } from './types'

const modules = import.meta.glob<{ default: LessonDef }>('./*/index.ts', { eager: true })
const lessons = Object.values(modules).map((m) => m.default)
const bySlug = new Map(lessons.map((l) => [l.slug, l]))

export const getLesson = (slug: string) => bySlug.get(slug)
export const allLessons = () => lessons
