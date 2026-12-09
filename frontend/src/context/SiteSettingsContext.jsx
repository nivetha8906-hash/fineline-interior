import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { settingsApi } from '../services';

/** Fallback contact details so the site never renders blank while loading. */
export const FALLBACK_SETTINGS = {
  companyName: 'FineLine Interior',
  tagline: 'Inspired living. Inspired spaces.',
  phone: '+91 8489876311',
  whatsapp: '+918489876311',
  email: 'finelineinterior8@mail.com',
  instagram: 'https://www.instagram.com/fine_line_interior?lqvp=YXphY2d5OHVldnY=',
  mapsLink: 'https://maps.app.goo.gl/Kcn8Ae6Fk2HqKjv78?g_st=aw',
  address: 'Ahmedabad, Gujarat, India',
  workingHours: 'Mon – Sat · 10:00 AM – 7:00 PM',
  aboutShort:
    'FineLine Interior designs calm, considered homes and workplaces — where natural materials, warm light and clean lines come together.',
  stats: { projectsDelivered: 180, yearsExperience: 12, happyClients: 150, citiesServed: 9 },
  socials: { facebook: '', pinterest: '', linkedin: '', youtube: '' },
};

const SiteSettingsContext = createContext({
  settings: FALLBACK_SETTINGS,
  refresh: () => {},
  loading: false,
});

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await settingsApi.get();
      setSettings({ ...FALLBACK_SETTINGS, ...data });
    } catch {
      // Keep the fallback details — the site stays usable if the API is down.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(() => ({ settings, refresh, loading }), [settings, refresh, loading]);

  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
