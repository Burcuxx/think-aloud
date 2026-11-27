import type { AboutPage, BlogPost, TeacherTool } from '@/types/content'

/** Placeholder content used until the CMS is connected. */

export const tools: TeacherTool[] = [
  {
    slug: 'prompt-cards',
    name: 'Prompt cards',
    summary: 'Flip-card decks with text, pictures, audio or video. Several stacks, your colours and fonts.',
    icon: '🃏',
    route: '/tools/prompt-cards',
    status: 'live',
  },
  { slug: 'spinner', name: 'Spinner wheel', summary: 'Spin to pick a student, topic or task.', icon: '🎡', status: 'coming-soon' },
  { slug: 'talk-timer', name: 'Talk timer', summary: 'Visual speaking timer with turn-taking.', icon: '⏱️', status: 'coming-soon' },
  { slug: 'word-sort', name: 'Word sort', summary: 'Drag words into categories, live on the board.', icon: '🧩', status: 'coming-soon' },
]

export const posts: BlogPost[] = [
  {
    id: '1',
    slug: 'getting-students-talking-with-prompt-cards',
    title: 'Getting students talking with prompt cards',
    excerpt: 'Five low-prep ways to turn a stack of cards into twenty minutes of real speaking practice.',
    tags: ['speaking', 'activities'],
    author: { name: 'Think Aloud team', role: 'Teachers' },
    publishedAt: '2026-11-10',
    body: [
      { type: 'paragraph', children: [{ text: 'Prompt cards are one of the simplest tools in a language classroom, and one of the most flexible. Here are five ways we use them every week.' }] },
      { type: 'heading', level: 2, children: [{ text: '1. Hot seat' }] },
      { type: 'paragraph', children: [{ text: 'One student flips a card and has ' }, { text: '30 seconds', bold: true }, { text: ' to answer. Turn on the timer in the deck settings to keep the pace up.' }] },
      { type: 'heading', level: 2, children: [{ text: '2. Story chains' }] },
      { type: 'paragraph', children: [{ text: 'Use several stacks (who / where / what) and ask pairs to build a story from one card of each. Switch on a "twist" stack when they are ready for more.' }] },
      { type: 'heading', level: 2, children: [{ text: '3–5. And more' }] },
      {
        type: 'list',
        format: 'unordered',
        items: [[{ text: 'Picture description with image cards' }], [{ text: 'Listening prompts with audio cards' }], [{ text: 'Debate starters with a two-stack "for / against" deck' }]],
      },
      { type: 'quote', children: [{ text: 'The best prompt is one the students want to answer.', italic: true }] },
    ],
  },
  {
    id: '2',
    slug: 'designing-accessible-classroom-materials',
    title: 'Designing accessible classroom materials',
    excerpt: 'Fonts, colours and contrast choices that help every learner read your slides and cards.',
    tags: ['accessibility', 'design'],
    author: { name: 'Think Aloud team', role: 'Teachers' },
    publishedAt: '2026-10-28',
    body: [
      { type: 'paragraph', children: [{ text: 'A few small choices make a big difference for learners with dyslexia or low vision.' }] },
      {
        type: 'list',
        format: 'ordered',
        items: [
          [{ text: 'Use a readable font such as Lexend, Atkinson Hyperlegible or OpenDyslexic.' }],
          [{ text: 'Keep strong contrast between text and background.' }],
          [{ text: 'Left-align longer prompts; centre only short ones.' }],
        ],
      },
      { type: 'paragraph', children: [{ text: 'All of these are one click away in the prompt card theme editor.' }] },
    ],
  },
  {
    id: '3',
    slug: 'why-we-built-think-aloud',
    title: 'Why we built Think Aloud',
    excerpt: 'Teachers told us they wanted tools that adapt to their class — not the other way round.',
    tags: ['news'],
    author: { name: 'Think Aloud team', role: 'Teachers' },
    publishedAt: '2026-10-01',
    body: [
      { type: 'paragraph', children: [{ text: 'Every class is different. Think Aloud is a growing set of tools that you shape around your learners: your words, your pictures, your colours.' }] },
    ],
  },
]

export const about: AboutPage = {
  title: 'About Think Aloud',
  intro: 'We are language teachers building the online tools we always wanted in our own classrooms.',
  body: [
    { type: 'paragraph', children: [{ text: 'Think Aloud started as a handful of printable speaking cards. Now it is a place where teachers can build, customise and share interactive activities that get students producing language.' }] },
    { type: 'heading', level: 2, children: [{ text: 'What we believe' }] },
    {
      type: 'list',
      format: 'unordered',
      items: [[{ text: 'Tools should adapt to teachers, not the other way round.' }], [{ text: 'Accessible design is good design.' }], [{ text: 'Speaking practice should feel like play.' }]],
    },
  ],
  team: [
    { name: 'Your name here', role: 'Founder & teacher', bio: 'Edit this in the CMS once it is connected.' },
  ],
}
