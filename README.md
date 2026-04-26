# Guasti Grid - AI Prime Prediction

An interactive web application that uses multiple AI algorithms to predict prime numbers within a multiplication-based grid (Guasti Grid). Built with React, Vite, and Tailwind CSS.

## Features

- **Multiple AI Algorithms**:
  - Pattern Recognition: Detects local patterns and congruence rules
  - Density Analysis: Analyzes local prime density using number theory
  - Machine Learning: 7-feature weighted model
  - Hybrid: Combines all methods for best performance

- **Interactive Visualization**:
  - Canvas-based grid rendering
  - Confidence heatmap overlay
  - Real-time prediction highlighting
  - Performance metrics display

- **Statistical Analysis**:
  - Precision, Recall, F1-Score
  - True/False Positives and Negatives
  - Configurable confidence threshold

## Live Demo

Visit: [https://lordlexasti.github.io/Guasti-grid/](https://lordlexasti.github.io/Guasti-grid/)

## Teaching Lab (HTML)

A standalone teaching page is available at `public/guasti-grid-lab.html`. It provides:
- zoom + scale controls
- cell selection with angular signature details
- colour-contrast grid rendering
- a small correlation panel with Guasti Transform harmonic modes

## Local Development

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Clone the repository
git clone https://github.com/LordLexAsti/Guasti-grid.git
cd Guasti-grid

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## How It Works

The Guasti Grid is a multiplication table where cell (i, j) contains the value i × j. The application:

1. Generates the grid and identifies actual prime numbers
2. Uses AI algorithms to predict which cells contain primes based on:
   - Modular arithmetic properties (mod 6, mod 30)
   - Neighborhood density analysis
   - Divisor patterns
   - Golden ratio spiral positioning
   - Local prime distribution

3. Visualizes predictions with:
   - Green borders: Correct predictions (True Positives)
   - Red borders: Incorrect predictions (False Positives)
   - Blue heatmap: AI confidence levels

## Technology Stack

- React 18
- Vite 5
- Tailwind CSS 3
- Lucide React (icons)
- HTML5 Canvas

## License

MIT

## Author

LordLexAsti