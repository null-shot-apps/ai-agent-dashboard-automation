'use client';

import { useEffect, useState } from 'react';
import { priceService } from '@/lib/priceService';
import TokenChart from './TokenChart';

interface TokenListProps {
  connectedWallet: string | null;
  manualTokens: any[];
  onRemoveManualToken: (index: number) => void;
}

export default function TokenList({ connectedWallet, manualTokens, onRemoveManualToken }: TokenListProps) {
  const [tokens, setTokens] = useState<any[]>([]);
  const [selectedToken, setSelectedToken] = useState<any>(null);
  const [sortBy, setSortBy] = useState<'value' | 'change' | 'name'>('value');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const updatePrices = async () => {
      if (manualTokens.length === 0) {
        setTokens([]);
        return;
      }

      const tokenIds = manualTokens.map(t => t.id);
      const prices = await priceService.getPrices(tokenIds);

      const updatedTokens = manualTokens.map(token => {
        const priceData = prices[token.id];
        return {
          ...token,
          price: priceData?.usd || token.price,
          change24h: priceData?.usd_24h_change || token.change24h,
          value: token.balance * (priceData?.usd || token.price)
        };
      });

      setTokens(updatedTokens);
    };

    updatePrices();

    // Update every 30 seconds
    const interval = setInterval(updatePrices, 30000);
    return () => clearInterval(interval);
  }, [manualTokens]);

  const sortedTokens = [...tokens].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'value':
        comparison = a.value - b.value;
        break;
      case 'change':
        comparison = a.change24h - b.change24h;
        break;
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const handleSort = (field: 'value' | 'change' | 'name') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  if (tokens.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-12 border border-purple-500/20 text-center">
        <div className="text-6xl mb-4">💼</div>
        <h3 className="text-xl font-semibold mb-2">No tokens in portfolio</h3>
        <p className="text-gray-400">
          {connectedWallet 
            ? 'Connect your wallet or add tokens manually to get started'
            : 'Add tokens manually to start tracking your portfolio'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-purple-500/20 overflow-hidden">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Your Holdings</h2>
            <div className="flex gap-2">
              <button
                onClick={() => handleSort('value')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  sortBy === 'value' ? 'bg-purple-600' : 'bg-slate-700 hover:bg-slate-600'
                }`}
              >
                Value {sortBy === 'value' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
              <button
                onClick={() => handleSort('change')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  sortBy === 'change' ? 'bg-purple-600' : 'bg-slate-700 hover:bg-slate-600'
                }`}
              >
                24h {sortBy === 'change' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
              <button
                onClick={() => handleSort('name')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  sortBy === 'name' ? 'bg-purple-600' : 'bg-slate-700 hover:bg-slate-600'
                }`}
              >
                Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-700/50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Token</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Chain</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-gray-400">Balance</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-gray-400">Price</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-gray-400">24h Change</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-gray-400">Value</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {sortedTokens.map((token, index) => {
                const isPositive = token.change24h >= 0;
                return (
                  <tr 
                    key={`${token.id}-${index}`}
                    className="hover:bg-slate-700/30 transition-all cursor-pointer"
                    onClick={() => setSelectedToken(token)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {token.logo && (
                          <img src={token.logo} alt={token.name} className="w-8 h-8 rounded-full" />
                        )}
                        <div>
                          <p className="font-medium">{token.name}</p>
                          <p className="text-sm text-gray-400">{token.symbol}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 capitalize">
                        {token.chain}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono">
                      {token.balance.toLocaleString('en-US', { maximumFractionDigits: 6 })}
                    </td>
                    <td className="px-6 py-4 text-right font-mono">
                      ${token.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                    </td>
                    <td className={`px-6 py-4 text-right font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                      {isPositive ? '+' : ''}{token.change24h.toFixed(2)}%
                    </td>
                    <td className="px-6 py-4 text-right font-semibold">
                      ${token.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {token.isManual && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveManualToken(index);
                          }}
                          className="text-red-400 hover:text-red-300 transition-all"
                        >
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Token Detail Modal */}
      {selectedToken && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedToken(null)}
        >
          <div 
            className="bg-slate-800 rounded-xl p-6 max-w-2xl w-full border border-purple-500/30"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                {selectedToken.logo && (
                  <img src={selectedToken.logo} alt={selectedToken.name} className="w-12 h-12 rounded-full" />
                )}
                <div>
                  <h3 className="text-2xl font-bold">{selectedToken.name}</h3>
                  <p className="text-gray-400">{selectedToken.symbol}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedToken(null)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            <TokenChart tokenId={selectedToken.id} />

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-slate-700/50 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-1">Current Price</p>
                <p className="text-xl font-bold">${selectedToken.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</p>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-1">Your Balance</p>
                <p className="text-xl font-bold">{selectedToken.balance.toLocaleString('en-US', { maximumFractionDigits: 6 })} {selectedToken.symbol}</p>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-1">Total Value</p>
                <p className="text-xl font-bold">${selectedToken.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-1">24h Change</p>
                <p className={`text-xl font-bold ${selectedToken.change24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {selectedToken.change24h >= 0 ? '+' : ''}{selectedToken.change24h.toFixed(2)}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

