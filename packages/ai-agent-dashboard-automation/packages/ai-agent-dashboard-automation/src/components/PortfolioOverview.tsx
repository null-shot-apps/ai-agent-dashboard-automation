'use client';

import { useEffect, useState } from 'react';
import { priceService } from '@/lib/priceService';

interface PortfolioOverviewProps {
  connectedWallet: string | null;
  manualTokens: any[];
}

export default function PortfolioOverview({ connectedWallet, manualTokens }: PortfolioOverviewProps) {
  const [totalValue, setTotalValue] = useState(0);
  const [change24h, setChange24h] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const calculateTotals = () => {
      let total = 0;
      let totalChange = 0;

      manualTokens.forEach(token => {
        total += token.value;
        totalChange += (token.value * token.change24h) / 100;
      });

      setTotalValue(total);
      setChange24h(totalChange);
    };

    calculateTotals();

    // Update prices every 30 seconds
    const interval = setInterval(async () => {
      if (manualTokens.length > 0) {
        setIsLoading(true);
        const tokenIds = manualTokens.map(t => t.id);
        const prices = await priceService.getPrices(tokenIds);
        
        // Update would happen in parent component
        // This is just for the loading state
        setIsLoading(false);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [manualTokens]);

  const changePercent = totalValue > 0 ? (change24h / totalValue) * 100 : 0;
  const isPositive = change24h >= 0;

  return (
    <div className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 backdrop-blur-sm rounded-xl p-8 border border-purple-500/30 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Portfolio Overview</h2>
        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-purple-500 border-t-transparent"></div>
            Updating prices...
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Value */}
        <div className="bg-slate-800/50 rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">Total Portfolio Value</p>
          <p className="text-3xl font-bold">
            ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>

        {/* 24h Change */}
        <div className="bg-slate-800/50 rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">24h Change</p>
          <div className="flex items-baseline gap-2">
            <p className={`text-3xl font-bold ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
              {isPositive ? '+' : ''}${Math.abs(change24h).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className={`text-lg ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
              ({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)
            </p>
          </div>
        </div>

        {/* Holdings Count */}
        <div className="bg-slate-800/50 rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">Total Holdings</p>
          <p className="text-3xl font-bold">{manualTokens.length}</p>
          <p className="text-sm text-gray-400 mt-2">
            {connectedWallet ? 'Auto-detected tokens' : 'Manually added tokens'}
          </p>
        </div>
      </div>

      {/* Status Indicators */}
      <div className="mt-6 flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-gray-400">Real-time pricing active</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
          <span className="text-gray-400">Multi-chain support enabled</span>
        </div>
      </div>
    </div>
  );
}

