import { useEffect } from 'react';

/** Sets the document title, e.g. "About — FineLine Interior". */
export default function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — FineLine Interior` : 'FineLine Interior';
  }, [title]);
}
