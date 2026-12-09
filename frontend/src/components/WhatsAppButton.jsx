import { MessageCircle } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { whatsappLink } from '../utils/helpers';

/** Floating WhatsApp call-to-action, present on every public page. */
export default function WhatsAppButton() {
  const { settings } = useSiteSettings();

  return (
    <a
      href={whatsappLink(
        settings.whatsapp,
        'Hello FineLine Interior, I would like to enquire about interior design.'
      )}
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-5 right-5 z-30 flex items-center gap-0 overflow-hidden rounded-full bg-forest px-4 py-4 text-bone shadow-[0_14px_34px_-14px_rgba(15,31,23,0.7)] transition-colors duration-300 hover:bg-olive sm:bottom-7 sm:right-7"
      aria-label="Chat with FineLine Interior on WhatsApp"
    >
      <MessageCircle size={20} className="shrink-0" />
      <span className="max-w-0 whitespace-nowrap text-[11px] font-medium uppercase tracking-label opacity-0 transition-all duration-500 ease-soft group-hover:ml-3 group-hover:max-w-[150px] group-hover:opacity-100">
        WhatsApp us
      </span>
    </a>
  );
}
