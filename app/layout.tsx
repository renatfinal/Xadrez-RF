import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Chess Live 3D - Play Chess Online & vs AI',
  description: 'Professional 3D Chess Live game with AI opponent (Levels I-VI), Local 2-Player, and Online Multiplayer with WhatsApp invitation and connected players list.',
  openGraph: {
    title: 'Chess Live 3D',
    description: 'Play Chess online with friends or challenge the AI opponent across 6 difficulty levels.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Chess Live 3D',
    description: 'Play Chess online with friends or challenge the AI opponent across 6 difficulty levels.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
