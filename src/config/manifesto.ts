import { CHAPTER } from '@/config/event';
/**
 * Centralized copy & media metadata for the Exhibition Manifesto and About narrative.
 */

export const MANIFESTO_CONTENT = {
  chapter: {
    index: CHAPTER.about,
    label: 'RRGI Exhibition 2026',
  },
  statement: {
    line1: 'Where bold curiosity',
    line2Prefix: 'becomes something you can ',
    line2Emphasis: 'see,',
    line3: 'touch & experience.',
    subnote:
      'One campus. Seven engineering disciplines. Meet the students behind the exhibits.',
  },
  about: {
    chapterIndex: CHAPTER.about,
    chapterLabel: 'The Experience',
    stickyHeadline: {
      line1: 'Learning',
      line2Emphasis: 'Out Loud',
      line3: 'On Campus.',
    },
    stickyNote:
      'Step beyond textbooks and meet the student creators bringing science, engineering, art, architecture, and heritage to life.',
    blocks: {
      curiosity: {
        index: '01',
        title: 'Curiosity',
        body:
          'Every exhibit begins with a real-world question worth chasing. Walk up to live lab benches, ask the presenters how they tested their hypotheses, and watch classroom ideas turn into working proof.',
        media: {
          src: '/images/manifesto-curiosity-placeholder.jpg',
          alt: 'Students testing a prototype circuit and solar mechanism on a sunlit birch workbench',
          width: 1344,
          height: 756,
          figureNumber: 'FIG. 02',
          caption: 'Applied science & live prototype testing on the exhibition floor.',
          credit: 'Science',
        },
      },
      creativity: {
        index: '02',
        title: 'Creativity',
        body:
          'From bold charcoal compositions and kinetic sculptures to architectural scale models, the showcase celebrates fearless making—where technical rigor meets unmistakable artistic voice.',
        media: {
          src: '/images/manifesto-creativity-placeholder.jpg',
          alt: 'Student pinning a geometric studio sketch onto a warm ivory exhibition wall',
          width: 864,
          height: 1152,
          figureNumber: 'FIG. 03',
          caption: 'Studio pin-ups, printmaking & visual storytelling displays.',
          credit: 'Creative Arts',
        },
      },
      editorialInterlude: {
        label: 'Why It Matters',
        prefix: 'Great exhibitions do not just show finished answers — they invite every visitor to experience ',
        emphasis: 'imagination in motion.',
      },
      innovation: {
        index: '03',
        title: 'Innovation',
        statement: 'From early sketches to live, visitor-ready prototypes.',
        columns: [
          'Student teams showcase not just the final build, but the full journey behind it—sharing design notebooks, material tests, and breakthrough revisions right at their stalls.',
          'Bring family, friends, and curious minds of every age to explore, question, and celebrate the next wave of thinkers and makers at RRGI.',
        ],
      },
    },
  },
} as const;
