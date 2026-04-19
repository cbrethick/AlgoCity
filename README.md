# 🏙️ AlgoCity DAA — Pathfinding Visualizer

> **Design & Analysis of Algorithms — Group Presentation Project**
> Interactive visualization of 4 algorithm paradigms on a live city network grid.

---

## 🎯 Project Overview

AlgoCity is a **Next.js + TypeScript** web application that visually demonstrates **4 algorithm paradigms** solving the **shortest path problem** on an interactive city grid. Built for a DAA group presentation.

### 📊 Algorithms Covered

| Algorithm | Paradigm | Time Complexity | Space |
|-----------|----------|-----------------|-------|
| **Dijkstra's** | 🟡 Greedy | O((V+E) log V) | O(V) |
| **Bellman-Ford** | 🔵 Dynamic Programming | O(V × E) | O(V) |
| **Bidirectional BFS** | 🟢 Divide & Conquer | O(b^(d/2)) | O(b^(d/2)) |
| **A\* Search** | 🟣 Informed Heuristic | O(E log V) | O(V) |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

---

## 🎮 How to Use

### Basic Workflow
1. **Select an algorithm** from the top control bar (Dijkstra / Bellman-Ford / Bidirectional BFS / A*)
2. **Set obstacles** by clicking/dragging on the grid (draws walls by default)
3. **Click RUN** to start the visualization
4. **Compare results** using the Compare button after running multiple algorithms

### Grid Interactions
- 🖱️ **Click + Drag** — Draw walls/weights/erase (based on selected draw mode)
- 🧱 **WALL mode** — Toggle solid obstacles
- ⚖️ **WEIGHT mode** — Add weighted cells (cost increases each click)
- 🗑️ **ERASE mode** — Remove walls and weights

### Map Generators
- **WALLS** — Randomly scattered obstacles (~28% density)
- **WEIGHTS** — Randomly weighted traversal costs
- **MAZE** — DFS-generated perfect maze

### Controls
- **RUN** — Start the selected algorithm visualization
- **PAUSE** — Pause mid-execution
- **RESET** — Clear visualization (keeps walls)
- **Speed slider** — Control animation speed (20ms–500ms per step)

### Compare Mode
Run multiple different algorithms on the same grid, then click **COMPARE** to see a side-by-side performance comparison with bar charts and complexity table.

---

## 🗂️ Project Structure

```
src/
├── app/
│   ├── page.tsx          # Main visualizer page
│   ├── layout.tsx        # Root layout with fonts
│   └── globals.css       # Global styles
├── components/
│   ├── Grid.tsx          # Interactive grid canvas
│   ├── ControlBar.tsx    # Algorithm selector + controls
│   ├── AlgorithmPanel.tsx # Right panel: info, pseudocode, stats
│   ├── CompareModal.tsx  # Comparison modal with charts
│   └── Legend.tsx        # Color legend bar
├── lib/
│   ├── algorithms.ts     # All 4 algorithm implementations
│   ├── algorithmInfo.ts  # Metadata, pseudocode, complexity
│   └── gridUtils.ts      # Grid creation, maze generation
└── types/
    └── index.ts          # TypeScript interfaces
```

---

## 🎨 Design System

- **Theme**: Cyberpunk / Dark Engineering Console
- **Colors**: Neon cyan, amber, green, red on deep navy
- **Typography**: IBM Plex Mono (code) + Space Grotesk (display)
- **Framework**: Tailwind CSS + Framer Motion animations

---

## 📚 Algorithm Details

### Dijkstra's (Greedy)
- **Core Idea**: Always expand the node with smallest known distance
- **Data Structure**: Min-priority queue
- **Guarantee**: Optimal for non-negative weights
- **Engineering Use**: GPS routing, OSPF network protocol

### Bellman-Ford (Dynamic Programming)
- **Core Idea**: Iteratively relax all edges V−1 times
- **Recurrence**: `dist[v] = min(dist[v], dist[u] + w(u,v))`
- **Advantage**: Works with negative edge weights
- **Engineering Use**: BGP routing, arbitrage detection

### Bidirectional BFS (Divide & Conquer)
- **Core Idea**: Split the search space — expand from both source and target
- **Speedup**: O(b^(d/2)) vs O(b^d) — exponential improvement
- **Engineering Use**: Social networks, large-scale graph search

### A* Search (Informed Heuristic)
- **Core Idea**: f(n) = g(n) + h(n), guided by Manhattan distance heuristic
- **Optimality**: Guaranteed with admissible heuristic
- **Engineering Use**: Game AI, robotics, self-driving cars

---

## 👥 DAA Group Presentation

This project demonstrates the practical application of algorithm design paradigms on a real engineering problem: **shortest path finding in urban networks**.

Each algorithm paradigm (Greedy, DP, D&C, Informed Search) is visually distinguished by color, and the step-by-step animation shows exactly how each paradigm's decision-making differs.

---

*Built with Next.js 14, TypeScript, Tailwind CSS, Framer Motion*
