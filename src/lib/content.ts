// Sample content in the same shape as generated content, so every screen has one code path.
import { cheatSheet, codeExamples, exercises, javaSlides, quiz, snippets } from './mock-data';
import type { CourseContent } from './api';

export function mockContent(title?: string, level = 'Beginner', durationMin = 90, runtime = 'Java 21.0.2', language = 'Java'): CourseContent {
  const langKey = language.toLowerCase();
  const runnerLang = langKey.includes('python') ? 'python' : langKey.includes('node') || langKey.includes('react') ? 'node' : langKey.includes('type') ? 'ts' : 'java';

  return {
    live: false,
    provider: 'Sample',
    runnerLang,
    language: language || 'Java',
    version: '21',
    generatedAt: new Date().toISOString(),
    subtitle: `${level} · ${durationMin} minutes · ${runtime}`,
    slides: javaSlides.map((s, i) => (i === 0 ? { ...s, title: title ?? s.title, bullets: [`${level} · ${durationMin} minutes · ${runtime}`] } : s)),
    examples: codeExamples.map(e => ({ id: e.id, title: e.title, description: e.description, code: e.code, expected: e.output, output: '', ms: 0, status: 'skipped' as const, attempts: [] })),
    exercises: exercises.map(x => ({
      id: x.id,
      title: x.title,
      difficulty: x.difficulty,
      statement: x.statement,
      starter: x.starter,
      solution: x.starter,
      naive: x.starter,
      status: 'skipped' as const,
      tests: [],
      reference: 'Not run',
      naiveResult: 'Not run',
      attempts: []
    })),
    quiz: quiz.map(q => ({ ...q })),
    cheat: cheatSheet.map(c => ({ title: c.title, items: c.items.map(i => [...i]) })),
    snippets: snippets.map(s => ({ id: s.id, name: s.name, location: s.location, kind: 'example' as const, code: s.code, expected: s.expected, actual: '', status: 'skipped' as const, attempts: [], ms: 0 })),
    summary: { total: snippets.length, verifiable: 0, passed: 0, failed: 0, autoFixed: 0, skipped: snippets.length },
  };
}
