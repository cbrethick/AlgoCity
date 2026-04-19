import type { Metadata } from 'next';
import { Crimson_Pro, Inter, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const crimsonPro = Crimson_Pro({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AlgoCity DAA — Pathfinding Visualizer',
  description: 'Interactive visualization of Dijkstra (Greedy), Bellman-Ford (DP), Bidirectional BFS (Divide & Conquer), and A* algorithms on a city grid network. DAA Group Presentation.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${crimsonPro.variable} ${inter.variable} ${mono.variable}`}>
      <body className="bg-dark-base text-white antialiased overflow-hidden selection:bg-neon-cyan/20 selection:text-white font-sans">
        {children}
      </body>
    </html>
  );
}
