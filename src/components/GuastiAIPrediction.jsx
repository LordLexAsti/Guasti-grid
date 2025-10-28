import React, { useState, useEffect, useRef } from 'react';
import { Brain, Target, TrendingUp, Zap, AlertCircle, CheckCircle, Activity } from 'lucide-react';

const PHI = (1 + Math.sqrt(5)) / 2;

const GuastiAIPrediction = () => {
  const [size, setSize] = useState(40);
  const [modulo, setModulo] = useState(6);
  const [grid, setGrid] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [analyzed, setAnalyzed] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [predictionMode, setPredictionMode] = useState('pattern'); // 'pattern', 'density', 'ml', 'hybrid'
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showPredictions, setShowPredictions] = useState(true);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.6);
  const [stats, setStats] = useState(null);
  const canvasRef = useRef(null);

  // Vérifier primalité
  const isPrime = (n) => {
    if (n < 2) return false;
    if (n === 2) return true;
    if (n % 2 === 0) return false;
    for (let i = 3; i <= Math.sqrt(n); i += 2) {
      if (n % i === 0) return false;
    }
    return true;
  };

  // Compter diviseurs
  const countDivisors = (n) => {
    let count = 0;
    for (let i = 1; i <= Math.sqrt(n); i++) {
      if (n % i === 0) count += (i * i === n) ? 1 : 2;
    }
    return count;
  };

  // Générer Fibonacci
  const generateFibonacci = (max) => {
    const fib = new Set([1, 2]);
    let a = 1, b = 2;
    while (b < max) {
      const next = a + b;
      if (next > max) break;
      fib.add(next);
      a = b;
      b = next;
    }
    return fib;
  };

  // Analyser les voisins d'une cellule
  const analyzeNeighborhood = (grid, x, y, radius = 2) => {
    const neighbors = [];
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx === 0 && dy === 0) continue;
        const ny = y + dy;
        const nx = x + dx;
        if (ny >= 0 && ny < grid.length && nx >= 0 && nx < grid[0].length) {
          neighbors.push(grid[ny][nx]);
        }
      }
    }
    return neighbors;
  };

  // Pattern Recognition : Détecter les motifs locaux
  const patternRecognition = (grid, cell, neighbors) => {
    let score = 0;

    // Règle 1 : Les premiers évitent les multiples de 2 et 3
    if (cell.value % 2 !== 0 && cell.value % 3 !== 0) score += 0.3;

    // Règle 2 : Congruence favorable (≡1 ou ≡5 mod 6)
    const mod6 = cell.value % 6;
    if (mod6 === 1 || mod6 === 5) score += 0.4;

    // Règle 3 : Distance aux premiers connus
    const nearbyPrimes = neighbors.filter(n => n.isPrime).length;
    if (nearbyPrimes > 0 && nearbyPrimes < 3) score += 0.2;

    // Règle 4 : Position dans la grille (diagonales)
    if (Math.abs(cell.x - cell.y) <= 2) score += 0.1;

    return Math.min(score, 1.0);
  };

  // Density Analysis : Analyser la densité locale
  const densityAnalysis = (grid, cell, neighbors) => {
    let score = 0;

    // Calculer la densité de premiers dans le voisinage
    const primeCount = neighbors.filter(n => n.isPrime).length;
    const totalNeighbors = neighbors.length;
    const localDensity = primeCount / totalNeighbors;

    // Densité théorique selon le théorème des nombres premiers
    const theoreticalDensity = 1 / Math.log(cell.value || 2);

    // Si la densité locale est proche de la théorique, c'est un bon signe
    const densityDiff = Math.abs(localDensity - theoreticalDensity);
    score += Math.max(0, 0.5 - densityDiff);

    // Analyser la distribution des diviseurs
    const avgDivisors = neighbors.reduce((sum, n) => sum + n.divisors, 0) / totalNeighbors;
    if (cell.divisors <= avgDivisors * 0.5) score += 0.3;

    // Gap analysis : distance au premier précédent
    const prevPrimes = neighbors.filter(n => n.isPrime && n.value < cell.value);
    if (prevPrimes.length > 0) {
      const lastPrime = Math.max(...prevPrimes.map(p => p.value));
      const gap = cell.value - lastPrime;
      // Les gaps typiques sont log(n)
      const expectedGap = Math.log(cell.value);
      if (gap >= expectedGap * 0.5 && gap <= expectedGap * 2) score += 0.2;
    }

    return Math.min(score, 1.0);
  };

  // Machine Learning-like : Caractéristiques multiples
  const mlPrediction = (grid, cell, neighbors) => {
    const features = [];

    // Feature 1: Congruence mod 6
    features.push((cell.value % 6 === 1 || cell.value % 6 === 5) ? 1 : 0);

    // Feature 2: Congruence mod 30 (roue primordiale)
    const mod30 = cell.value % 30;
    const fertile30 = [1, 7, 11, 13, 17, 19, 23, 29];
    features.push(fertile30.includes(mod30) ? 1 : 0);

    // Feature 3: Nombre de diviseurs (normalisé)
    features.push(1 - (cell.divisors / 20));

    // Feature 4: Position angulaire dans la spirale d'or
    const goldenAngle = (2 * Math.PI * PHI * cell.value) % (2 * Math.PI);
    features.push(Math.abs(Math.sin(goldenAngle)));

    // Feature 5: Densité locale de premiers
    const localPrimes = neighbors.filter(n => n.isPrime).length / neighbors.length;
    features.push(localPrimes);

    // Feature 6: Distance euclidienne au centre
    const centerDist = Math.sqrt(
      Math.pow(cell.x - size/2, 2) + Math.pow(cell.y - size/2, 2)
    ) / (size / 2);
    features.push(1 - centerDist);

    // Feature 7: Somme des chiffres (réduction théosophique)
    const digitSum = cell.value.toString().split('').reduce((sum, d) => sum + parseInt(d), 0) % 9;
    features.push(digitSum / 9);

    // Poids appris "empiriquement" (simulant un modèle entraîné)
    const weights = [0.35, 0.25, 0.15, 0.08, 0.10, 0.04, 0.03];

    let score = 0;
    for (let i = 0; i < features.length; i++) {
      score += features[i] * weights[i];
    }

    return Math.min(score, 1.0);
  };

  // Hybrid : Combiner toutes les méthodes
  const hybridPrediction = (grid, cell, neighbors) => {
    const p1 = patternRecognition(grid, cell, neighbors);
    const p2 = densityAnalysis(grid, cell, neighbors);
    const p3 = mlPrediction(grid, cell, neighbors);

    // Moyenne pondérée
    return (p1 * 0.3 + p2 * 0.35 + p3 * 0.35);
  };

  // Générer la grille
  useEffect(() => {
    const maxValue = size * size;
    const fibonacci = generateFibonacci(maxValue);
    const newGrid = [];

    for (let row = 1; row <= size; row++) {
      const rowData = [];
      for (let col = 1; col <= size; col++) {
        const value = row * col;
        const prime = isPrime(value);
        const divs = countDivisors(value);

        rowData.push({
          x: col - 1,
          y: row - 1,
          value,
          isPrime: prime,
          isFibonacci: fibonacci.has(value),
          divisors: divs,
          modValue: value % modulo,
          prediction: null,
          confidence: 0
        });
      }
      newGrid.push(rowData);
    }

    setGrid(newGrid);
    setAnalyzed(false);
    setPredictions([]);
  }, [size, modulo]);

  // Analyse IA
  const runAIAnalysis = () => {
    setAnalyzing(true);

    setTimeout(() => {
      const newPredictions = [];
      const updatedGrid = grid.map(row => [...row]);

      let truePositives = 0;
      let falsePositives = 0;
      let trueNegatives = 0;
      let falseNegatives = 0;

      // Analyser chaque cellule
      for (let y = 0; y < updatedGrid.length; y++) {
        for (let x = 0; x < updatedGrid[y].length; x++) {
          const cell = updatedGrid[y][x];
          const neighbors = analyzeNeighborhood(updatedGrid, x, y);

          let confidence = 0;
          switch(predictionMode) {
            case 'pattern':
              confidence = patternRecognition(updatedGrid, cell, neighbors);
              break;
            case 'density':
              confidence = densityAnalysis(updatedGrid, cell, neighbors);
              break;
            case 'ml':
              confidence = mlPrediction(updatedGrid, cell, neighbors);
              break;
            case 'hybrid':
              confidence = hybridPrediction(updatedGrid, cell, neighbors);
              break;
          }

          cell.confidence = confidence;
          const predicted = confidence >= confidenceThreshold;
          cell.prediction = predicted;

          // Calculer les métriques
          if (cell.isPrime && predicted) truePositives++;
          else if (!cell.isPrime && predicted) falsePositives++;
          else if (!cell.isPrime && !predicted) trueNegatives++;
          else if (cell.isPrime && !predicted) falseNegatives++;

          if (predicted) {
            newPredictions.push({
              x: cell.x,
              y: cell.y,
              value: cell.value,
              confidence: confidence,
              actual: cell.isPrime
            });
          }
        }
      }

      // Calculer les statistiques
      const precision = truePositives / (truePositives + falsePositives) || 0;
      const recall = truePositives / (truePositives + falseNegatives) || 0;
      const accuracy = (truePositives + trueNegatives) / (size * size) || 0;
      const f1Score = 2 * (precision * recall) / (precision + recall) || 0;

      setStats({
        truePositives,
        falsePositives,
        trueNegatives,
        falseNegatives,
        precision,
        recall,
        accuracy,
        f1Score,
        totalPrimes: truePositives + falseNegatives,
        predictedPrimes: truePositives + falsePositives
      });

      setGrid(updatedGrid);
      setPredictions(newPredictions);
      setAnalyzed(true);
      setAnalyzing(false);
    }, 500);
  };

  // Dessiner
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || grid.length === 0) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, width, height);

    const cellWidth = width / size;
    const cellHeight = height / size;

    // Dessiner les cellules
    grid.forEach((row, y) => {
      row.forEach((cell, x) => {
        const cx = x * cellWidth;
        const cy = y * cellHeight;

        // Couleur de base selon la valeur réelle
        if (cell.isPrime) {
          ctx.fillStyle = '#22c55e';
        } else {
          const hue = (cell.modValue * 360) / modulo;
          ctx.fillStyle = `hsl(${hue}, 40%, 20%)`;
        }
        ctx.fillRect(cx, cy, cellWidth, cellHeight);

        // Heatmap de confiance
        if (analyzed && showHeatmap) {
          const alpha = cell.confidence * 0.7;
          ctx.fillStyle = `rgba(100, 150, 255, ${alpha})`;
          ctx.fillRect(cx, cy, cellWidth, cellHeight);
        }

        // Prédictions
        if (analyzed && showPredictions && cell.prediction) {
          // Bordure selon l'exactitude
          if (cell.isPrime) {
            // True positive : vert
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 3;
          } else {
            // False positive : rouge
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2;
          }
          ctx.strokeRect(cx + 1, cy + 1, cellWidth - 2, cellHeight - 2);
        }

        // Grille
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(cx, cy, cellWidth, cellHeight);

        // Afficher confiance si zoom suffisant
        if (cellWidth > 25 && analyzed) {
          ctx.fillStyle = 'white';
          ctx.font = `${Math.floor(cellWidth * 0.25)}px monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(
            Math.floor(cell.confidence * 100),
            cx + cellWidth/2,
            cy + cellHeight/2
          );
        }
      });
    });

    // Légende
    if (analyzed && stats) {
      const legendWidth = 280;
      const legendHeight = 200;
      const lx = width - legendWidth - 10;
      const ly = 10;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillRect(lx, ly, legendWidth, legendHeight);
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.strokeRect(lx, ly, legendWidth, legendHeight);

      ctx.fillStyle = 'white';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('📊 PERFORMANCE IA', lx + 10, ly + 25);

      ctx.font = '12px monospace';
      let yOffset = ly + 50;

      ctx.fillStyle = '#22c55e';
      ctx.fillText(`✓ Vrais Positifs: ${stats.truePositives}`, lx + 10, yOffset);
      yOffset += 20;

      ctx.fillStyle = '#ef4444';
      ctx.fillText(`✗ Faux Positifs: ${stats.falsePositives}`, lx + 10, yOffset);
      yOffset += 20;

      ctx.fillStyle = '#f59e0b';
      ctx.fillText(`⊘ Faux Négatifs: ${stats.falseNegatives}`, lx + 10, yOffset);
      yOffset += 25;

      ctx.fillStyle = '#3b82f6';
      ctx.fillText(`Précision: ${(stats.precision * 100).toFixed(1)}%`, lx + 10, yOffset);
      yOffset += 18;

      ctx.fillText(`Rappel: ${(stats.recall * 100).toFixed(1)}%`, lx + 10, yOffset);
      yOffset += 18;

      ctx.fillStyle = '#8b5cf6';
      ctx.fillText(`F1-Score: ${(stats.f1Score * 100).toFixed(1)}%`, lx + 10, yOffset);
    }

  }, [grid, analyzed, showHeatmap, showPredictions, stats]);

  return (
    <div className="w-full h-full bg-slate-950 text-white p-6 overflow-auto">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <div className="bg-gradient-to-r from-blue-900 via-purple-900 to-pink-900 rounded-lg p-6 mb-6 border-2 border-blue-400">
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
            <Brain className="text-blue-300" />
            Grille de Guasti - Prédiction IA des Nombres Premiers
          </h1>
          <p className="text-slate-200 text-lg">
            Intelligence Artificielle • Pattern Recognition • Machine Learning • Analyse Prédictive
          </p>
        </div>

        {/* Contrôles */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
          {/* Paramètres */}
          <div className="bg-slate-900 rounded-lg p-5 border border-blue-700">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Target className="text-blue-400" />
              Paramètres
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-slate-300 mb-2">
                  Taille Grille: {size}×{size}
                </label>
                <input
                  type="range"
                  min="20"
                  max="50"
                  value={size}
                  onChange={(e) => setSize(parseInt(e.target.value))}
                  className="w-full"
                  disabled={analyzing}
                />
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-2">
                  Modulo: {modulo}
                </label>
                <input
                  type="range"
                  min="3"
                  max="12"
                  value={modulo}
                  onChange={(e) => setModulo(parseInt(e.target.value))}
                  className="w-full"
                  disabled={analyzing}
                />
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-2">
                  Seuil Confiance: {(confidenceThreshold * 100).toFixed(0)}%
                </label>
                <input
                  type="range"
                  min="0.3"
                  max="0.9"
                  step="0.05"
                  value={confidenceThreshold}
                  onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                  className="w-full"
                  disabled={analyzing}
                />
              </div>
            </div>
          </div>

          {/* Mode de prédiction */}
          <div className="bg-slate-900 rounded-lg p-5 border border-purple-700">
            <h3 className="text-lg font-semibold mb-3">Algorithme IA</h3>

            <div className="space-y-2">
              {[
                { id: 'pattern', name: 'Pattern Recognition', icon: '🔍', desc: 'Détecte motifs locaux' },
                { id: 'density', name: 'Density Analysis', icon: '📊', desc: 'Analyse densité locale' },
                { id: 'ml', name: 'Machine Learning', icon: '🤖', desc: '7 features pondérées' },
                { id: 'hybrid', name: 'Hybride (Best)', icon: '⚡', desc: 'Combine tout' }
              ].map(mode => (
                <button
                  key={mode.id}
                  onClick={() => setPredictionMode(mode.id)}
                  disabled={analyzing}
                  className={`w-full text-left p-3 rounded transition-all ${
                    predictionMode === mode.id
                      ? 'bg-purple-600 border-2 border-purple-400'
                      : 'bg-slate-800 hover:bg-slate-700'
                  } ${analyzing ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{mode.icon}</span>
                    <div className="flex-1">
                      <div className="font-semibold text-sm">{mode.name}</div>
                      <div className="text-xs text-slate-400">{mode.desc}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Action */}
          <div className="bg-slate-900 rounded-lg p-5 border border-green-700">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Activity className="text-green-400" />
              Analyse
            </h3>

            <button
              onClick={runAIAnalysis}
              disabled={analyzing}
              className={`w-full px-4 py-4 rounded-lg flex items-center justify-center gap-3 text-lg font-bold transition-all ${
                analyzing
                  ? 'bg-yellow-600 cursor-wait'
                  : 'bg-green-600 hover:bg-green-500'
              }`}
            >
              {analyzing ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  Analyse en cours...
                </>
              ) : (
                <>
                  <Zap size={24} />
                  Lancer Prédiction IA
                </>
              )}
            </button>

            <div className="mt-4 space-y-2 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={showHeatmap}
                  onChange={(e) => setShowHeatmap(e.target.checked)}
                  className="rounded"
                />
                <span>Heatmap confiance</span>
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={showPredictions}
                  onChange={(e) => setShowPredictions(e.target.checked)}
                  className="rounded"
                />
                <span>Bordures prédictions</span>
              </label>
            </div>

            {analyzed && stats && (
              <div className="mt-4 p-3 bg-slate-800 rounded border border-green-600">
                <div className="text-xs text-green-400 font-bold mb-2">RÉSULTATS</div>
                <div className="text-xs space-y-1">
                  <div>Accuracy: <span className="text-green-400 font-bold">{(stats.accuracy * 100).toFixed(1)}%</span></div>
                  <div>F1-Score: <span className="text-purple-400 font-bold">{(stats.f1Score * 100).toFixed(1)}%</span></div>
                </div>
              </div>
            )}
          </div>

          {/* Stats détaillées */}
          {analyzed && stats && (
            <div className="bg-slate-900 rounded-lg p-5 border border-yellow-700">
              <h3 className="text-lg font-semibold mb-3">Statistiques</h3>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Premiers réels:</span>
                  <span className="font-bold">{stats.totalPrimes}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400">Prédits premiers:</span>
                  <span className="font-bold">{stats.predictedPrimes}</span>
                </div>

                <div className="h-px bg-slate-700 my-2"></div>

                <div className="flex justify-between items-center">
                  <span className="text-green-400">Vrais Positifs:</span>
                  <span className="font-bold text-green-400">{stats.truePositives}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-red-400">Faux Positifs:</span>
                  <span className="font-bold text-red-400">{stats.falsePositives}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-orange-400">Faux Négatifs:</span>
                  <span className="font-bold text-orange-400">{stats.falseNegatives}</span>
                </div>

                <div className="h-px bg-slate-700 my-2"></div>

                <div className="flex justify-between items-center">
                  <span className="text-blue-400">Précision:</span>
                  <span className="font-bold text-blue-400">{(stats.precision * 100).toFixed(1)}%</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-cyan-400">Rappel:</span>
                  <span className="font-bold text-cyan-400">{(stats.recall * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Canvas */}
        <div className="bg-slate-900 rounded-lg p-6 border border-slate-700 mb-6">
          <canvas
            ref={canvasRef}
            width={1200}
            height={1200}
            className="w-full border border-slate-600 rounded"
          />
        </div>

        {/* Légende */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-900 rounded-lg p-4 border border-green-600">
            <h4 className="font-bold text-green-200 mb-2 flex items-center gap-2">
              <CheckCircle size={18} />
              Vrai Positif (TP)
            </h4>
            <p className="text-sm text-green-100">
              Bordure <span className="font-bold text-green-400">verte</span> : L'IA a prédit "premier" ET c'est vraiment un nombre premier.
              <span className="font-bold"> Succès ! ✓</span>
            </p>
          </div>

          <div className="bg-red-900 rounded-lg p-4 border border-red-600">
            <h4 className="font-bold text-red-200 mb-2 flex items-center gap-2">
              <AlertCircle size={18} />
              Faux Positif (FP)
            </h4>
            <p className="text-sm text-red-100">
              Bordure <span className="font-bold text-red-400">rouge</span> : L'IA a prédit "premier" MAIS c'est un nombre composé.
              <span className="font-bold"> Erreur Type I</span>
            </p>
          </div>

          <div className="bg-orange-900 rounded-lg p-4 border border-orange-600">
            <h4 className="font-bold text-orange-200 mb-2 flex items-center gap-2">
              <TrendingUp size={18} />
              Heatmap Bleue
            </h4>
            <p className="text-sm text-orange-100">
              Intensité bleue = <span className="font-bold text-blue-400">confiance de l'IA</span>.
              Plus c'est bleu intense, plus l'IA est confiante que c'est un premier.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuastiAIPrediction;
