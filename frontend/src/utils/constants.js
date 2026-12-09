export const ENQUIRY_STATUSES = ['New', 'Contacted', 'In Progress', 'Completed'];

export const STATUS_STYLES = {
  New: 'bg-olive/10 text-olive border-olive/25',
  Contacted: 'bg-sage-soft/40 text-forest border-sage/30',
  'In Progress': 'bg-amber-50 text-amber-800 border-amber-200',
  Completed: 'bg-forest/10 text-forest border-forest/25',
};

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/portfolio' },
  { label: 'Contact', to: '/contact' },
];

export const SORT_OPTIONS = [
  { value: 'order', label: 'Display order' },
  { value: '-createdAt', label: 'Newest first' },
  { value: 'createdAt', label: 'Oldest first' },
  { value: '-year', label: 'Year (newest)' },
];
