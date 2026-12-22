import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Chess Live 3D',
    short_name: 'Chess Live',
    description: 'Professional 3D Chess Live game with AI opponent (Levels I-VI), Local 2-Player, and Online Multiplayer with WhatsApp invitation.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#3e2723',
    theme_color: '#3e2723',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}
