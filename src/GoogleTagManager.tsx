import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const tagManagerId = 'GTM-TG2JKNM8';

export function tagManagerPage(pathname: string) {
  return pathname === '/' || pathname === '/login' || pathname === '/login/';
}

declare global {
  interface Window { dataLayer?: unknown[] }
}

export function GoogleTagManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!tagManagerPage(pathname) || document.getElementById('td-google-tag-manager')) return;
    window.dataLayer = window.dataLayer || [];
    function gtag(...args: unknown[]) { window.dataLayer?.push(args); }
    gtag('js', new Date());
    const script = document.createElement('script');
    script.id = 'td-google-tag-manager';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${tagManagerId}`;
    document.head.append(script);
  }, [pathname]);
  return null;
}
