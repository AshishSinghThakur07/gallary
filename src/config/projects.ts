import { CHAPTER } from './event.ts';

/**
 * Centralized featured exhibits & project directory configuration for RRGI Exhibition 2026.
 */

export type FeaturedProjectVariant =
  | 'cinematic-photo'
  | 'asymmetric-split'
  | 'magazine-feature'
  | 'typography-led';

export interface ProjectChapter {
  index: string;
  title: string;
  body: string;
}

export interface ExhibitionProject {
  id: string;
  index: string;
  title: string;
  category: string;
  categoryId: string;
  previewNote?: string;
  description: string;
  team?: string;
  /** Display a location only when it has been matched to the current hall. */
  stall?: string;
  /** Historical subject-based labels retained for reconciliation only. */
  legacyStall?: string;
  featured: boolean;
  status: 'placeholder' | 'confirmed';
  variant: FeaturedProjectVariant;
  to: string;
  media: {
    src: string;
    alt: string;
    width: number;
    height: number;
    caption: string;
    credit: string;
  };
  secondaryMedia?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  chapters?: ProjectChapter[];
}

export const FEATURED_PROJECTS_INTRO = {
  chapterIndex: CHAPTER.projects,
  chapterLabel: 'Featured Exhibits',
  heading: {
    line1: 'Built to',
    line2Prefix: 'Spark ',
    line2Emphasis: 'Wonder.',
  },
  description:
    'Get a sneak peek at standout live prototypes, architectural models, and studio installations headlining RRGI Exhibition 2026.',
  closing: {
    statement: 'Explore the online collection.',
    ctaLabel: 'Browse selected projects',
    ctaTo: '/projects',
  },
  disclaimer: '',
} as const;

export const FEATURED_PROJECTS: ExhibitionProject[] = [
  {
    id: 'solar-prototype-study',
    index: '01',
    title: 'Solar Kinetic Bench Study',
    category: 'Science',
    categoryId: 'science',
    previewNote: 'Harnessing low-angle sunlight',
    description:
      'An applied-physics demonstration pairing tabletop photovoltaic panels with a precision mechanical tracking linkage that follows shifting light.',
    team: 'Science Studio Collective',
    legacyStall: 'Main Atrium — Zone 01',
    featured: true,
    status: 'confirmed',
    variant: 'cinematic-photo',
    to: '/projects/solar-prototype-study',
    media: {
      src: '/images/manifesto-curiosity-placeholder.jpg',
      alt: 'Students testing a tabletop solar prototype circuit',
      width: 1344,
      height: 756,
      caption: 'Live tabletop solar tracking rig & irradiance testing station.',
      credit: 'Science',
    },
    chapters: [
      {
        index: '01',
        title: 'The Idea',
        body: 'How much extra energy can a compact classroom panel capture when it tilts smoothly with the sun? This hands-on rig turns textbook theory into measurable live output.',
      },
      {
        index: '02',
        title: 'The Approach',
        body: 'Built from calibrated angles, clean wiring harnesses, and repeatable light-source tests so visitors can compare static and tracking performance in real time.',
      },
      {
        index: '03',
        title: 'The Takeaway',
        body: 'Small mechanical refinements unlock dramatic efficiency gains—demonstrating smart, accessible engineering designed for everyday spaces.',
      },
    ],
  },
  {
    id: 'autonomous-rover-platform',
    index: '02',
    title: 'Modular Field Rover',
    category: 'Technology',
    categoryId: 'technology',
    previewNote: 'Real-time sensor navigation',
    description:
      'A sleek robotics prototype uniting lightweight aluminum framing, clean cable routing, and sensor-driven obstacle avoidance across live terrain.',
    team: 'Robotics & Electronics Crew',
    legacyStall: 'Main Atrium — Zone 02',
    featured: true,
    status: 'confirmed',
    variant: 'asymmetric-split',
    to: '/projects/autonomous-rover-platform',
    media: {
      src: '/images/category-technology-placeholder.jpg',
      alt: 'Close-up of an autonomous rover prototype and electronics bench',
      width: 1344,
      height: 756,
      caption: 'Autonomous chassis assembly and live obstacle-avoidance test track.',
      credit: 'Technology',
    },
    chapters: [
      {
        index: '01',
        title: 'The Idea',
        body: 'Designing a modular, serviceable field rover that students can rapidly reconfigure for mapping, sensing, and autonomous navigation demos.',
      },
      {
        index: '02',
        title: 'The Approach',
        body: 'Precision-mounted ultrasonic and optical sensors feed a streamlined control loop engineered for responsive turns and clean field diagnostics.',
      },
      {
        index: '03',
        title: 'The Takeaway',
        body: 'Visitors can rearrange obstacles on the demo mat and watch the rover calculate fresh routes right before their eyes.',
      },
    ],
  },
  {
    id: 'spatial-proportion-pavilion',
    index: '03',
    title: 'Pavilion Proportion Grid',
    category: 'Mathematics',
    categoryId: 'mathematics',
    previewNote: 'Where ratio meets architecture',
    description:
      'Scale basswood massing models revealing how golden ratios, modular grids, and daylight angles shape welcoming community spaces.',
    team: 'Spatial Design Studio Team',
    legacyStall: 'Main Atrium — Zone 03',
    featured: true,
    status: 'confirmed',
    variant: 'typography-led',
    to: '/projects/spatial-proportion-pavilion',
    media: {
      src: '/images/hero-exhibition-placeholder.jpg',
      alt: 'Students examining a geometric basswood architectural model',
      width: 864,
      height: 1152,
      caption: 'Scale timber pavilion exploring modular rhythm and natural shadow play.',
      credit: 'Mathematics',
    },
    chapters: [
      {
        index: '01',
        title: 'The Idea',
        body: 'Translating pure geometric ratios into a walkable architectural pavilion that balances open sightlines with calm shaded courtyards.',
      },
      {
        index: '02',
        title: 'The Approach',
        body: 'Iterative basswood prototypes paired with directional light studies trace how sunlight moves across the structure from morning to dusk.',
      },
    ],
  },
  {
    id: 'geometric-print-series',
    index: '04',
    title: 'Charcoal & Form Series',
    category: 'Creative Arts',
    categoryId: 'creative-arts',
    previewNote: 'Tactile rhythm & bold restraint',
    description:
      'A gallery-style print and drawing series exploring raw paper textures, architectural line weight, and high-contrast geometric balance.',
    team: 'Printmaking & Fine Arts Guild',
    legacyStall: 'Main Atrium — Zone 04',
    featured: true,
    status: 'confirmed',
    variant: 'magazine-feature',
    to: '/projects/geometric-print-series',
    media: {
      src: '/images/manifesto-creativity-placeholder.jpg',
      alt: 'Geometric charcoal artwork pinned to a sunlit studio wall',
      width: 864,
      height: 1152,
      caption: 'Original charcoal compositions presented as an open pin-up gallery.',
      credit: 'Creative Arts',
    },
    secondaryMedia: {
      src: '/images/category-culture-placeholder.jpg',
      alt: 'Handmade ceramics and wooden pavilion study',
      width: 1344,
      height: 756,
    },
    chapters: [
      {
        index: '01',
        title: 'The Idea',
        body: 'Stripping visual noise away to let proportion, surface grain, and confident line weight carry emotional tension across the gallery wall.',
      },
      {
        index: '02',
        title: 'The Approach',
        body: 'Layered charcoal washes, hand-cut templates, and textured cotton rag sheets refined through peer studio critique sessions.',
      },
    ],
  },
  {
    id: 'hydroponic-water-loop',
    index: '05',
    title: 'Closed-Loop Planter System',
    category: 'Environment',
    categoryId: 'environment',
    previewNote: 'Growing green with minimal water',
    description:
      'A luminous sustainability installation combining clear glass observation vessels, pale timber joinery, and solar-assisted water circulation.',
    team: 'Eco Systems Lab Team',
    legacyStall: 'Main Atrium — Zone 05',
    featured: true,
    status: 'confirmed',
    variant: 'cinematic-photo',
    to: '/projects/hydroponic-water-loop',
    media: {
      src: '/images/category-environment-placeholder.jpg',
      alt: 'Tabletop hydroponic planter and water filtration study in natural sunlight',
      width: 1344,
      height: 756,
      caption: 'Transparent closed-loop hydroponic station using continuous filtration.',
      credit: 'Environment',
    },
    chapters: [
      {
        index: '01',
        title: 'The Idea',
        body: 'Reimagining indoor classrooms as micro-ecosystems that produce clean greenery while recycling virtually every drop of water.',
      },
      {
        index: '02',
        title: 'The Approach',
        body: 'Transparent vessels let visitors trace root oxygenation, natural filtration layers, and continuous nutrient circulation up close.',
      },
    ],
  },
];

export const ALL_PROJECTS: ExhibitionProject[] = [
  ...FEATURED_PROJECTS,
  {
    id: 'heritage-craft-archive',
    index: '06',
    title: 'Living Craft & Courtyard Archive',
    category: 'Culture & Heritage',
    categoryId: 'culture-heritage',
    previewNote: 'Material memory & living craft',
    description:
      'A curated heritage display uniting handcrafted ceramics, woven textile swatches, and a miniature timber courtyard celebrating regional craft.',
    team: 'Heritage & History Curators',
    legacyStall: 'Main Atrium — Zone 06',
    featured: false,
    status: 'confirmed',
    variant: 'cinematic-photo',
    to: '/projects/heritage-craft-archive',
    media: {
      src: '/images/category-culture-placeholder.jpg',
      alt: 'Exhibition display of handmade ceramics, woven textiles, and a wooden courtyard model',
      width: 1344,
      height: 756,
      caption: 'Curated material plinths celebrating regional textiles, clay & timber craft.',
      credit: 'Heritage',
    },
    chapters: [
      {
        index: '01',
        title: 'The Idea',
        body: 'Bridging timeless vernacular craftsmanship with contemporary exhibition design to keep local stories vivid for a new generation.',
      },
      {
        index: '02',
        title: 'The Approach',
        body: 'Catalogued textile weaves, wheel-thrown clay samples, and precision-joined courtyard miniatures presented together on museum plinths.',
      },
    ],
  },
];
