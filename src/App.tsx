import { useMarketData } from './hooks/useMarketData';
import { Activity, AlertTriangle, BarChart2, Globe, TrendingUp, Zap } from 'lucide-react';
import { format } from 'date-fns';
import { SentimentChart } from './components/SentimentChart';

export default function App() {
  const { data, alerts, isConnected } = useMarketData();
  const symbols = Object.keys(data);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans">
      {/* Top Navigation */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
              <Activity className="w-6 h-6 text-indigo-400" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Nexus Quant Analytics
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
              {isConnected ? 'Live Stream Active' : 'Connecting...'}
            </div>
            <button 
              onClick={() => {
                fetch('/api/simulate-shock', { method: 'POST' });
              }}
              className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg text-sm font-medium transition-colors border border-rose-500/20"
            >
              Simulate Shock
            </button>
            <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-medium transition-colors border border-slate-700">
              Export Report
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-slate-400">Global Sentiment Index</h3>
              <Globe className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="text-3xl font-light tracking-tight">
              {symbols.length > 0 
                ? (symbols.reduce((acc, s) => acc + data[s].sentiment.score, 0) / symbols.length).toFixed(2)
                : '0.00'}
            </div>
            <div className="mt-2 text-xs text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +0.15 (1h)
            </div>
          </div>
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-slate-400">Ingestion Rate</h3>
              <Zap className="w-5 h-5 text-amber-400" />
            </div>
            <div className="text-3xl font-light tracking-tight">12,450</div>
            <div className="mt-2 text-xs text-slate-500">messages / sec</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-slate-400">NLP Confidence</h3>
              <Activity className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-3xl font-light tracking-tight">
              {symbols.length > 0 
                ? (symbols.reduce((acc, s) => acc + data[s].sentiment.confidence, 0) / symbols.length * 100).toFixed(1)
                : '0.0'}%
            </div>
            <div className="mt-2 text-xs text-slate-500">FinBERT / RoBERTa ensemble</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-slate-400">Active Alerts</h3>
              <AlertTriangle className="w-5 h-5 text-rose-400" />
            </div>
            <div className="text-3xl font-light tracking-tight">{alerts.length}</div>
            <div className="mt-2 text-xs text-rose-400 flex items-center gap-1">
              2-sigma deviations detected
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Market Heatmap & Signals */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-medium">Real-time Sentiment Heatmap</h2>
                <div className="flex gap-2">
                  <span className="px-2 py-1 text-xs rounded bg-slate-800 text-slate-300">1M</span>
                  <span className="px-2 py-1 text-xs rounded bg-indigo-500/20 text-indigo-300">5M</span>
                  <span className="px-2 py-1 text-xs rounded bg-slate-800 text-slate-300">1H</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {symbols.map(symbol => {
                  const item = data[symbol];
                  if (!item) return null;
                  
                  const score = item.sentiment.score;
                  const isPositive = score > 0;
                  const intensity = Math.min(Math.abs(score) * 100, 100);
                  
                  return (
                    <div 
                      key={symbol}
                      className="p-4 rounded-lg border border-slate-800/50 flex flex-col justify-between h-32 transition-colors duration-500"
                      style={{
                        backgroundColor: isPositive 
                          ? `rgba(16, 185, 129, ${intensity * 0.005})` 
                          : `rgba(244, 63, 94, ${intensity * 0.005})`
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-lg">{symbol}</span>
                        <span className="text-sm font-mono">${item.price.toFixed(2)}</span>
                      </div>
                      <div>
                        <div className="text-2xl font-light tracking-tighter">
                          {score > 0 ? '+' : ''}{score.toFixed(2)}
                        </div>
                        <div className="text-xs text-slate-400 mt-1 flex justify-between">
                          <span>Vol: {(item.volume / 1000).toFixed(1)}k</span>
                          <span>Mom: {item.sentiment.momentum > 0 ? '↑' : '↓'}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Simulated Chart Area */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm h-96 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-medium">Sentiment vs Price Correlation (NVDA)</h2>
                <div className="flex gap-4 text-xs">
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-indigo-400"></div> Price</span>
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-400"></div> Sentiment</span>
                </div>
              </div>
              <div className="flex-1">
                {symbols.includes('NVDA') ? (
                  <SentimentChart data={data} symbol="NVDA" />
                ) : (
                  <div className="flex-1 flex items-center justify-center text-slate-500 border border-slate-800 border-dashed rounded-lg bg-slate-950/50 h-full">
                    <div className="text-center">
                      <Activity className="w-8 h-8 mx-auto mb-3 opacity-50 text-indigo-400" />
                      <p className="text-sm">Streaming Analytics Engine Active</p>
                      <p className="text-xs mt-1 opacity-50">Awaiting sufficient historical data for correlation mapping...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Trading Recommendation Engine */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-medium">Algorithmic Trade Signals</h2>
                <span className="px-2 py-1 text-xs rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/20">
                  Auto-Execution: OFF
                </span>
              </div>
              
              <div className="space-y-4">
                {['NVDA', 'AAPL', 'TSLA'].map(symbol => {
                  const item = data[symbol];
                  if (!item) return null;
                  
                  const isLong = item.sentiment.score > 0;
                  const confidence = Math.floor(item.sentiment.confidence * 100);
                  
                  return (
                    <div key={`signal-${symbol}`} className="p-4 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold">{symbol}</span>
                          <span className={`text-xs px-2 py-0.5 rounded ${isLong ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                            {isLong ? 'LONG' : 'SHORT'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500">
                          Target: ${(item.price * (isLong ? 1.05 : 0.95)).toFixed(2)} | Stop: ${(item.price * (isLong ? 0.98 : 1.02)).toFixed(2)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-indigo-400">{confidence}% Conf.</div>
                        <div className="text-xs text-slate-500">1-week horizon</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Backtesting Framework */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-medium">Backtesting Engine (Walk-Forward Optimization)</h2>
                <button className="px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded text-xs border border-indigo-500/20 hover:bg-indigo-500/20 transition-colors">
                  Run New Simulation
                </button>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-xs text-slate-500 mb-1">Sharpe Ratio</div>
                  <div className="text-xl font-light text-emerald-400">2.84</div>
                </div>
                <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-xs text-slate-500 mb-1">Max Drawdown</div>
                  <div className="text-xl font-light text-rose-400">-12.4%</div>
                </div>
                <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-xs text-slate-500 mb-1">Win Rate</div>
                  <div className="text-xl font-light">68.2%</div>
                </div>
                <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-xs text-slate-500 mb-1">Alpha (vs SPY)</div>
                  <div className="text-xl font-light text-emerald-400">+14.2%</div>
                </div>
              </div>

              <div className="text-xs text-slate-500 flex justify-between items-center border-t border-slate-800 pt-4">
                <span>Last run: 2 hours ago</span>
                <span>Model: FinBERT-Ensemble-v4.2</span>
                <span>Horizon: 1-week</span>
              </div>
            </div>
          </div>

          {/* Right Column: Alerts & Risk */}
          <div className="space-y-8">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm flex flex-col h-[600px]">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-medium">Risk & Alert Feed</h2>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                </span>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                {alerts.length === 0 ? (
                  <div className="text-center text-slate-500 py-10 text-sm">
                    No active alerts. Monitoring streams...
                  </div>
                ) : (
                  alerts.map(alert => (
                    <div key={alert.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-sm">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-bold text-indigo-400">{alert.symbol}</span>
                        <span className="text-xs text-slate-500">{format(alert.timestamp, 'HH:mm:ss')}</span>
                      </div>
                      <p className="text-slate-300 mb-2">{alert.message}</p>
                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-800">
                        <span className="text-xs font-mono bg-slate-800 px-2 py-1 rounded text-slate-400">
                          {alert.type}
                        </span>
                        <span className={`text-xs font-bold px-2 py-1 rounded ${
                          alert.action === 'BUY_SIGNAL' ? 'bg-emerald-500/20 text-emerald-400' : 
                          alert.action === 'HALT_TRADING' ? 'bg-rose-600 text-white animate-pulse' :
                          'bg-rose-500/20 text-rose-400'
                        }`}>
                          {alert.action}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
               <h2 className="text-lg font-medium mb-4">Kelly Criterion Sizing</h2>
               <div className="space-y-3">
                 {symbols.slice(0, 3).map(symbol => {
                   const item = data[symbol];
                   if (!item) return null;
                   
                   // Mock Kelly calculation based on sentiment
                   const winProb = 0.5 + (item.sentiment.score * 0.2);
                   const kellyFraction = Math.max(0, (winProb - (1 - winProb)) / 1.5) * 100;
                   
                   return (
                     <div key={`kelly-${symbol}`} className="flex items-center justify-between text-sm">
                       <span className="font-medium w-12">{symbol}</span>
                       <div className="flex-1 mx-4 h-2 bg-slate-800 rounded-full overflow-hidden">
                         <div 
                           className={`h-full ${kellyFraction > 0 ? 'bg-indigo-500' : 'bg-slate-700'}`} 
                           style={{ width: `${Math.min(kellyFraction, 100)}%` }}
                         />
                       </div>
                       <span className="font-mono text-xs w-10 text-right">{kellyFraction.toFixed(1)}%</span>
                     </div>
                   );
                 })}
               </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-medium mb-4">Active Data Streams</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Twitter/X Firehose</span>
                  <span className="text-emerald-400 font-mono">Connected</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Reddit (r/WallStreetBets)</span>
                  <span className="text-emerald-400 font-mono">Connected</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Bloomberg Terminal API</span>
                  <span className="text-emerald-400 font-mono">Connected</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">SEC EDGAR Filings</span>
                  <span className="text-amber-400 font-mono">Polling (1m)</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-medium mb-4">Data Quality & Governance</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Bot/Spam Filtering</span>
                  <span className="text-emerald-400 font-mono">99.8% Efficiency</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">PII Anonymization</span>
                  <span className="text-emerald-400 font-mono">Active (GDPR)</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Source Credibility</span>
                  <span className="text-indigo-400 font-mono">Weighted</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
                  <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: '99.8%' }}></div>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  All data streams are validated against historical accuracy metrics and scrubbed for PII before entering the NLP pipeline.
                </p>
              </div>
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
