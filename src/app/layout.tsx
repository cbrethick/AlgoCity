import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AlgoCity DAA — Pathfinding Visualizer',
  description: 'Interactive visualization of Dijkstra (Greedy), Bellman-Ford (DP), Bidirectional BFS (Divide & Conquer), and A* algorithms on a city grid network. DAA Group Presentation.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,400;0,600;0,700;1,400&family=Inter:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-dark-base text-white antialiased overflow-hidden selection:bg-neon-cyan/20 selection:text-white">
        {children}
      </body>
    </html>
  );
}
