import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import catImg from '../assets/hellocat.jpg';
import './site.css';

/* A page that does not exist: the thread has come loose. */
export function NotFound() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = 'Not found · Anannyashree Sharma';
  }, []);
  return (
    <main className="nf">
      <svg className="nf-thread" viewBox="0 0 600 120" aria-hidden="true" preserveAspectRatio="none">
        <path d="M0 80 C 90 80, 120 30, 190 46 S 280 104, 330 70 S 410 20, 470 58" />
        <path className="nf-thread-end" d="M520 66 C 545 70, 570 84, 600 84" />
      </svg>
      <p className="kicker">404</p>
      <h1 className="nf-title">
        This thread <em>came loose</em>.
      </h1>
      <p className="nf-body">
        There&rsquo;s nothing at <code>{pathname}</code>. The rest of the site is still in one piece.
      </p>
      <Link to="/" className="btn btn-ink">
        Back to the start
      </Link>
      <img className="nf-cat" src={catImg} alt="" width="120" height="120" />
    </main>
  );
}

export default NotFound;
