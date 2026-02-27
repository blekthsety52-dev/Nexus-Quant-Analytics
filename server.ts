import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
    },
  });

  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  let isShockActive = false;

  app.post('/api/simulate-shock', (req, res) => {
    isShockActive = true;
    setTimeout(() => { isShockActive = false; }, 5000); // Shock lasts 5 seconds
    res.json({ status: 'shock_initiated' });
  });

  // Mock Data Generation for WebSocket
  const symbols = ['AAPL', 'TSLA', 'NVDA', 'MSFT', 'AMZN'];
  
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Simulate high-frequency data stream (10k+ messages/sec represented by batched updates)
    const interval = setInterval(() => {
      const updates = symbols.map(symbol => {
        const basePrice = symbol === 'NVDA' ? 800 : symbol === 'MSFT' ? 400 : 150;
        const priceChange = isShockActive ? (Math.random() * -20) : (Math.random() - 0.5) * 5;
        const sentimentScore = isShockActive ? -0.8 - (Math.random() * 0.2) : (Math.random() * 2) - 1; // -1 to 1
        
        return {
          symbol,
          timestamp: Date.now(),
          price: basePrice + priceChange,
          volume: isShockActive ? Math.floor(Math.random() * 50000) : Math.floor(Math.random() * 10000),
          sentiment: {
            score: sentimentScore,
            momentum: isShockActive ? -0.5 : (Math.random() - 0.5) * 0.2,
            confidence: 0.85 + (Math.random() * 0.1),
            sources: {
              twitter: Math.floor(Math.random() * 500),
              reddit: Math.floor(Math.random() * 200),
              news: Math.floor(Math.random() * 50)
            }
          }
        };
      });

      socket.emit('market_data', updates);
      
      if (isShockActive) {
        socket.emit('alert', {
          id: Math.random().toString(36).substring(7),
          timestamp: Date.now(),
          symbol: 'GLOBAL',
          type: 'CIRCUIT_BREAKER',
          severity: 'CRITICAL',
          message: `Massive negative sentiment divergence detected across all sectors. Liquidity dropping.`,
          action: 'HALT_TRADING'
        });
      } else if (Math.random() > 0.95) {
        const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
        const isBullish = Math.random() > 0.5;
        socket.emit('alert', {
          id: Math.random().toString(36).substring(7),
          timestamp: Date.now(),
          symbol: randomSymbol,
          type: 'SENTIMENT_SHIFT',
          severity: 'HIGH',
          message: `2-sigma ${isBullish ? 'positive' : 'negative'} sentiment shift detected for ${randomSymbol}`,
          action: isBullish ? 'BUY_SIGNAL' : 'SELL_SIGNAL'
        });
      }
    }, 1000); // Send updates every second

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      clearInterval(interval);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
