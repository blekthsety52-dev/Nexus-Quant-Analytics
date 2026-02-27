import { io, Socket } from 'socket.io-client';
import { useEffect, useState } from 'react';

export interface MarketData {
  symbol: string;
  timestamp: number;
  price: number;
  volume: number;
  sentiment: {
    score: number;
    momentum: number;
    confidence: number;
    sources: {
      twitter: number;
      reddit: number;
      news: number;
    };
  };
}

export interface Alert {
  id: string;
  timestamp: number;
  symbol: string;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  action: string;
}

let socket: Socket | null = null;

export const useMarketData = () => {
  const [data, setData] = useState<Record<string, MarketData>>({});
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!socket) {
      socket = io({
        transports: ['websocket'],
      });
    }

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    socket.on('market_data', (updates: MarketData[]) => {
      setData(prev => {
        const next = { ...prev };
        updates.forEach(update => {
          next[update.symbol] = update;
        });
        return next;
      });
    });

    socket.on('alert', (alert: Alert) => {
      setAlerts(prev => [alert, ...prev].slice(0, 50)); // Keep last 50 alerts
    });

    return () => {
      if (socket) {
        socket.off('connect');
        socket.off('disconnect');
        socket.off('market_data');
        socket.off('alert');
      }
    };
  }, []);

  return { data, alerts, isConnected };
};
