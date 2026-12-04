import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Home } from './site/Home';
import { NotFound } from './site/NotFound';

/* One page. The old routes still work and land on the matching section. */
const SECTIONS: Record<string, string> = {
  '/projects': 'work',
  '/experience': 'journey',
  '/contact': 'contact',
  '/about': 'about',
  '/blogs': 'writing',
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        {Object.entries(SECTIONS).map(([path, id]) => (
          <Route key={path} path={path} element={<Home scrollTo={id} />} />
        ))}
        <Route path="/editorial" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
