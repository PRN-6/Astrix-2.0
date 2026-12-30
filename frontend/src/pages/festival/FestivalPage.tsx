import { useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BRAND } from '@astrix/shared';
import { type FestivalPageName } from './routes';
import { ArrowIcon, Sun } from './Ornaments';
import { Events } from './Events';
import { Team } from './Team';
import { About } from './About';
import { FAQ } from './FAQ';
import '../../styles/festival.css';

const pages = { Events, Team, About, FAQ };
export default function FestivalPage({ page }: { page: FestivalPageName }) {
  const Page = pages[page];
  const main = useRef<HTMLElement>(null);
  const { pathname, search } = useLocation();
  useLayoutEffect(() => {
    document.title = page + ' — ' + BRAND.festIdentity + ' · ' + BRAND.codename + ' 2027';
    document.documentElement.scrollTop = 0;
    main.current?.focus({ preventScroll: true });
  }, [page, pathname, search]);
  return (
    <div className="festival">
      {page !== 'Events' && (
        <div className="fest-back-bar">
          <Link to="/" className="fest-text-link">
            <ArrowIcon back /> Back
          </Link>
        </div>
      )}
      <main className="fest-content" ref={main} tabIndex={-1} key={pathname + search}>
        <Page />
      </main>
      <footer className="fest-footer">
        <span>AJ Institute of Engineering and Technology</span>
        <Sun />
        <span>AJ-ASTRIX 2.0</span>
      </footer>
    </div>
  );
}
