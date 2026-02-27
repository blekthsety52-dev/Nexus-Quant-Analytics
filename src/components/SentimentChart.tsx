import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useEffect, useState } from 'react';
import { MarketData } from '../hooks/useMarketData';

interface Props {
  data: Record<string, MarketData>;
  symbol: string;
}

export function SentimentChart({ data, symbol }: Props) {
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    if (data[symbol]) {
      setHistory(prev => {
        const next = [...prev, {
          time: new Date(data[symbol].timestamp).toLocaleTimeString(),
          price: data[symbol].price,
          sentiment: data[symbol].sentiment.score * 100 // Scale to -100 to 100
        }].slice(-20); // Keep last 20 points
        return next;
      });
    }
  }, [data, symbol]);

  if (history.length === 0) return null;

  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={history} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis dataKey="time" stroke="#475569" fontSize={12} tickMargin={10} />
          <YAxis yAxisId="left" stroke="#475569" fontSize={12} domain={['auto', 'auto']} />
          <YAxis yAxisId="right" orientation="right" stroke="#475569" fontSize={12} domain={[-100, 100]} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '0.5rem' }}
            itemStyle={{ color: '#f8fafc' }}
          />
          <Line yAxisId="left" type="monotone" dataKey="price" stroke="#818cf8" strokeWidth={2} dot={false} isAnimationActive={false} />
          <Line yAxisId="right" type="monotone" dataKey="sentiment" stroke="#10b981" strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
