// Keep full movies outside Git; configure the public hosted film here.
export const film = {
  url: 'https://media.strikeout.us/films/ghost-town-1080p-20261015.mp4',
  title: 'Ghost Town — a short film by Matteo Salvadei',
  poster: '/assets/ghost-town-poster.jpg',
};

export const menuPages = [
  {
    slug: 'studios', title: 'Studios', backgroundColor: '#799dbb',
    scenery: { image: '/assets/strikeout-sky.jpg' },
    note: {
      opening: 'STRIKEOUT studios is an interdisciplinary production studio',
      continuation: 'developing original IP and media designed to transcend individual mediums.',
      closing: { art: 'studios-signoff', text: 'people over platforms! ☺' },
    },
  },
  {
    slug: 'ssc', title: 'Service', mark: 'service', backgroundColor: '#000000',
    note: {
      opening: 'Student Service Corp. is a 501(c)3 not-for-profit organization championing grassroots community initiatives',
      continuation: 'across North America with a focus on our youth, the unhoused, and sustainability!',
      closing: { art: 'ssc-site', text: 'studentservicecorp.org', href: 'https://studentservicecorp.org/' },
    },
  },
  {
    slug: 'dopo', title: 'Dopo', backgroundColor: '#fbae9d',
    note: {
      opening: 'Dopo is an intelligence research company building Venice, a self-improving',
      continuation: 'Personalized Reasoning Model (PRM) built and trained from scratch with proprietary architecture.',
      closing: { art: 'dopo-site', text: 'getdopo.com', href: 'https://getdopo.com/' },
    },
  },
  {
    slug: 'formal', title: 'Formal', backgroundColor: '#c8985d',
    scenery: { pattern: '/assets/formal-street-vegetato-repeat.svg' },
    note: {
      opening: 'FORMAL is a sustainable design label',
      continuation: 'working across art, architecture, and RCP, supported by desert FORMAL, our in-house distribution network.',
      closing: { art: 'formal-site', text: 'desertformal.com', href: 'https://desertformal.com/' },
    },
  },
  {
    slug: 'about', title: 'About', mark: 'flower', backgroundColor: '#ffffff',
    note: {
      opening: 'STRIKEOUT is an independent holding company based in Milano, Italia,',
      continuation: 'doubling as a full-stack venture development ecosystem for SPs and small businesses chasing',
      closing: { art: 'summer', text: 'SUMMER. Superintelligence (that doesn’t kill us all). Urban development & architecture. Media (inclusive). Manufacturing & design. Events, community, & charity. Retail & consumer product.' },
    },
  },
];

export const pages = [...menuPages, { slug: 'catalog', title: 'Catalog' }];
