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
  description: string;
  team?: string;
  /** Display a location only when it has been matched to the current hall. */
  stall?: string;
  /** Historical subject-based labels retained for reconciliation only. */
  legacyStall?: string;
  status: 'placeholder' | 'confirmed';
  to: string;
  media: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  secondaryMedia?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  chapters?: ProjectChapter[];
}

export const FEATURED_PROJECTS: ExhibitionProject[] = [
  {
    id: 'solar-prototype-study',
    index: '01',
    title: 'Solar Kinetic Bench Study',
    category: 'Science',
    categoryId: 'science',
    description: 'A tabletop solar panel tilts to follow a moving light source.',
    team: 'Science Studio Collective',
    legacyStall: 'Main Atrium — Zone 01',
    status: 'confirmed',
    to: '/projects/solar-prototype-study',
    media: {
      src: '/images/manifesto-curiosity-placeholder.jpg',
      alt: 'Two students arranging small pieces on a wooden tabletop model',
      width: 1344,
      height: 756,
    },
    chapters: [
      {
        index: '01',
        title: 'Panel angle',
        body: 'How does a tracking panel compare with a fixed one under the same light?',
      },
      {
        index: '02',
        title: 'The experiment',
        body: 'The team moves a lamp through a series of angles and measures the output of both panels.',
      },
      {
        index: '03',
        title: 'What to watch',
        body: 'Compare the readings as the lamp moves away from the centre.',
      },
    ],
  },
  {
    id: 'autonomous-rover-platform',
    index: '02',
    title: 'Modular Field Rover',
    category: 'Technology',
    categoryId: 'technology',
    description: 'A four-wheel rover uses sensors to steer around obstacles.',
    team: 'Robotics & Electronics Crew',
    legacyStall: 'Main Atrium — Zone 02',
    status: 'confirmed',
    to: '/projects/autonomous-rover-platform',
    media: {
      src: '/images/category-technology-placeholder.jpg',
      alt: 'Hands adjusting a circuit board beside a black four-wheel rover',
      width: 1344,
      height: 756,
    },
    chapters: [
      {
        index: '01',
        title: 'Modular frame',
        body: 'Students can rearrange the rover’s sensors for mapping or navigation.',
      },
      {
        index: '02',
        title: 'Steering',
        body: 'Ultrasonic and optical sensors detect obstacles and tell the controller when to turn.',
      },
      {
        index: '03',
        title: 'Try it',
        body: 'Move an obstacle on the demonstration mat and watch the rover choose a new route.',
      },
    ],
  },
  {
    id: 'spatial-proportion-pavilion',
    index: '03',
    title: 'Pavilion Proportion Grid',
    category: 'Mathematics',
    categoryId: 'mathematics',
    description: 'Basswood models show how a pavilion’s proportions affect daylight and shade.',
    team: 'Spatial Design Studio Team',
    legacyStall: 'Main Atrium — Zone 03',
    status: 'confirmed',
    to: '/projects/spatial-proportion-pavilion',
    media: {
      src: '/images/hero-exhibition-placeholder.jpg',
      alt: 'Two students studying a timber model beside a tall window',
      width: 864,
      height: 1152,
    },
    chapters: [
      {
        index: '01',
        title: 'The courtyard',
        body: 'A modular grid sets the width of openings and the spacing between columns.',
      },
      {
        index: '02',
        title: 'Light study',
        body: 'The team shines light across successive models to compare morning and evening shadows.',
      },
    ],
  },
  {
    id: 'geometric-print-series',
    index: '04',
    title: 'Charcoal & Form Series',
    category: 'Creative Arts',
    categoryId: 'creative-arts',
    description: 'Charcoal drawings and prints explore the effect of line weight on textured paper.',
    team: 'Printmaking & Fine Arts Guild',
    legacyStall: 'Main Atrium — Zone 04',
    status: 'confirmed',
    to: '/projects/geometric-print-series',
    media: {
      src: '/images/manifesto-creativity-placeholder.jpg',
      alt: 'Hands pinning a geometric drawing to a pale wall',
      width: 864,
      height: 1152,
    },
    secondaryMedia: {
      src: '/images/category-culture-placeholder.jpg',
      alt: 'Ceramic vessels and wooden architectural models on display tables',
      width: 1344,
      height: 756,
    },
    chapters: [
      {
        index: '01',
        title: 'The drawing',
        body: 'A change in line thickness can make the same shape appear closer or farther away.',
      },
      {
        index: '02',
        title: 'Materials',
        body: 'The artists layer charcoal washes over hand-cut templates on cotton rag paper.',
      },
    ],
  },
  {
    id: 'hydroponic-water-loop',
    index: '05',
    title: 'Closed-Loop Planter System',
    category: 'Environment',
    categoryId: 'environment',
    description: 'A solar-assisted pump recirculates water through a classroom planter.',
    team: 'Eco Systems Lab Team',
    legacyStall: 'Main Atrium — Zone 05',
    status: 'confirmed',
    to: '/projects/hydroponic-water-loop',
    media: {
      src: '/images/category-environment-placeholder.jpg',
      alt: 'Visitors in a sunlit gallery with a planted model in a glass tank in the foreground',
      width: 1344,
      height: 756,
    },
    chapters: [
      {
        index: '01',
        title: 'Water reuse',
        body: 'The planter returns water to the roots after it passes through the filter.',
      },
      {
        index: '02',
        title: 'Inside the planter',
        body: 'Clear vessels expose the roots, filter layers and path of the nutrient solution.',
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
    description: 'Ceramics, textiles and a timber courtyard model bring three regional crafts together.',
    team: 'Heritage & History Curators',
    legacyStall: 'Main Atrium — Zone 06',
    status: 'confirmed',
    to: '/projects/heritage-craft-archive',
    media: {
      src: '/images/category-culture-placeholder.jpg',
      alt: 'Exhibition display of handmade ceramics, woven textiles, and a wooden courtyard model',
      width: 1344,
      height: 756,
    },
    chapters: [
      {
        index: '01',
        title: 'Local materials',
        body: 'The display traces how makers shape clay, weave cloth and join timber.',
      },
      {
        index: '02',
        title: 'Construction',
        body: 'Compare the repeating patterns of woven samples with the joints in the miniature courtyard.',
      },
    ],
  },
];
