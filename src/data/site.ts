// Single source of truth for identity, contact and navigation.
// Every page reads from here, so a change made once applies everywhere.

export const site = {
  name: 'Deep Mangroliya',
  role: 'AI Engineer',
  company: 'Charger Logistics',
  location: 'Toronto, Canada',
  title: 'Deep Mangroliya',
  description:
    'AI engineer at Charger Logistics. I build AI systems teams rely on daily: multilingual ask-your-data, reliable agents, and the guardrails around them.',
  email: 'mangroliyadeep@gmail.com',
  links: {
    github: 'https://github.com/DeepMangroliya',
    linkedin: 'https://www.linkedin.com/in/deepmangroliya/',
    medium: 'https://medium.com/@mangroliyadeep',
    /** Booking page for a short call (Calendly, Google Calendar, Cal.com). Leave empty to hide the button. */
    booking: '',
  },
} as const;

export const nav = [
  { href: '/work/', label: 'Work' },
  { href: '/projects/', label: 'Projects' },
  { href: '/about/', label: 'About' },
  { href: '/#contact', label: 'Contact' },
] as const;

export const education = {
  school: 'University of Guelph',
  degree: "Master's, Computer Engineering (Artificial Intelligence)",
  year: '2024',
  gpa: '4.0 GPA',
} as const;
