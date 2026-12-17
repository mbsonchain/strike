// Keep full movies outside Git; configure the public hosted film here.
export const film = {
  url: 'https://media.strikeout.us/films/ghost-town-1080p-20261015.mp4',
  title: 'Ghost Town — a short film by Matteo Alessandro Salvadei',
  poster: '/assets/ghost-town-poster.jpg',
};

export const menuPages = [
  {
    slug: 'studios', title: 'Studios', backgroundColor: '#799dbb',
    scenery: { image: '/assets/strikeout-sky.jpg' },
    note: {
      text: 'STRIKEOUT studios is an interdisciplinary production studio developing original IP and media designed to transcend individual mediums. people over platforms! ☺',
    },
  },
  {
    slug: 'service', art: 'ssc', title: 'Service', mark: 'service', backgroundColor: '#000000',
    note: {
      text: 'Student Service Corp. is a 501(c)3 not-for-profit organization championing grassroots community initiatives across North America with a focus on our youth, the unhoused, and sustainability!',
      site: 'studentservicecorp.org',
    },
  },
  {
    slug: 'dopo', title: 'Dopo', backgroundColor: '#fbae9d',
    note: {
      text: 'Dopo is an intelligence research company building Venice, a self-improving Personalized Reasoning Model (PRM) built and trained from scratch with proprietary architecture.',
      site: 'getdopo.com',
    },
  },
  {
    slug: 'formal', title: 'Formal', backgroundColor: '#c8985d',
    scenery: { pattern: '/assets/formal-street-vegetato-repeat.svg' },
    note: {
      text: 'FORMAL is a sustainable design label working across art, architecture, and RCP, supported by desert FORMAL, our in-house distribution network.',
      site: 'desertformal.com',
    },
  },
  {
    slug: 'about', title: 'About', mark: 'flower', backgroundColor: '#ffffff',
    note: {
      text: 'STRIKEOUT is an independent holding company based in Milano, Italia, doubling as a full-stack venture development ecosystem for SPs and small businesses chasing SUMMER. Superintelligence (that doesn’t kill us all). Urban development & architecture. Media (inclusive). Manufacturing & design. Events, community, & charity. Retail & consumer product.',
    },
  },
];

export const description = 'An independent holding company based in Milan, IT.';
export const pages = [
  { slug: 'home', title: 'STRIKEOUT' },
  { slug: 'ghosts', title: 'Ghost Town', view: 'video', description: 'A short film by Matteo Alessandro Salvadei.' },
  { slug: 'catalog', title: 'Catalog', view: 'catalog' },
  ...menuPages,
  { slug: 'network', title: 'Network', description: 'Enter the desert FORMAL network.' },
];

export const notFound = { slug: '404', title: 'Not found' };
