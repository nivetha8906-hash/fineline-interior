import {
  BedDouble,
  Building2,
  CookingPot,
  DoorOpen,
  Home,
  LayoutGrid,
  Sofa,
  Sparkles,
} from 'lucide-react';

const ICONS = { Home, Building2, Sofa, BedDouble, CookingPot, DoorOpen, LayoutGrid, Sparkles };

/** Renders a lucide icon by the name stored on a service. */
export default function ServiceIcon({ name, ...props }) {
  const Icon = ICONS[name] || Sparkles;
  return <Icon {...props} />;
}
