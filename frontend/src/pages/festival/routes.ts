export const festivalPages = [
  { label: 'Events', path: '/events' },
  { label: 'Team', path: '/team' },
  { label: 'About', path: '/about' },
  { label: 'FAQ', path: '/faq' },
] as const;
export type FestivalPageName = (typeof festivalPages)[number]['label'];
