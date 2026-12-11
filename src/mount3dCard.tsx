import React from 'react';
import { createRoot } from 'react-dom/client';
import ThreeDCardDemo from '@/components/3d-card-demo-2';

export function mountAbout3DCard() {
  const target = document.getElementById('about-3d-card');
  if (!target) return;

  createRoot(target).render(
    <React.StrictMode>
      <ThreeDCardDemo />
    </React.StrictMode>
  );
}
