'use client';

import { useState } from 'react';
import { priceService } from '@/lib/priceService';

interface ManualEntryProps {
  onAddToken: (token: any) => void;
}

export default function ManualEntry({ onAddToken }: ManualEntryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedToken, setSelectedToken] = useState<any>(null);
  const [amount, setAmount] = useState('');
  const [chain, setChain] = useState('ethereum');
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    const results = await priceService.searchToken(searchQuery);
    setSearchResults(results.slice(0, 10));
    setIsSearching(false);
  };

  const handleSelectToken = (token: any) => {
    setSelectedToken(token);
    setSearchResults([]);
    setSearchQuery(token.name);
  };

  const handleAddToken = async () => {
    if (!selectedToken || !amount) {
      alert('Please select a token and enter an amount');
      return;
    }

    const priceData = await priceService.getPrices([selectedToken.id]);
    const tokenPrice = priceData[selectedToken.id];

    const newToken = {
      id: selectedToken.id,
      symbol: selectedToken.symbol.toUpperCase(),
      name: selectedToken.name,
      balance: parseFloat(amount),
      price: tokenPrice?.usd || 0,
      value: parseFloat(amount) * (tokenPrice?.usd || 0),
      change24h: tokenPrice?.usd_24h_change || 0,
      chain,
      logo: selectedToken.large || selectedToken.thumb,
      isManual: true
    };

    onAddToken(newToken);
    
    // Reset form
    setSearchQuery('');
    setSelectedToken(null);
    setAmount('');
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/20">
      <h2 className="text-2xl font-semibold mb-4">Manual Entry</h2>
      <p className="text-gray-400 mb-6">Add tokens manually if you prefer not to connect your wallet</p>

      <div className="space-y-4">
        {/* Token Search */}
        <div className="relative">
          <label className="block text-sm font-medium mb-2">Search Token</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search by name or symbol (e.g., Bitcoin, ETH)"
              className="flex-1 bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:border-purple-500"
            />
            <button
              onClick={handleSearch}
              disabled={isSearching}
              className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded-lg transition-all disabled:opacity-50"
            >
              {isSearching ? '...' : 'Search'}
            </button>
          </div>

          {/* Search Results Dropdown */}
          {searchResults.length > 0 && (
            <div className="absolute z-10 w-full mt-2 bg-slate-800 border border-slate-600 rounded-lg shadow-xl max-h-64 overflow-y-auto">
              {searchResults.map((token) => (
                <button
                  key={token.id}
                  onClick={() => handleSelectToken(token)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-700 transition-all text-left"
                >
                  {token.thumb && (
                    <img src={token.thumb} alt={token.name} className="w-6 h-6 rounded-full" />
                  )}
                  <div>
                    <p className="font-medium">{token.name}</p>
                    <p className="text-sm text-gray-400">{token.symbol.toUpperCase()}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-sm font-medium mb-2">Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            step="any"
            className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Chain Selection */}
        <div>
          <label className="block text-sm font-medium mb-2">Chain</label>
          <select
            value={chain}
            onChange={(e) => setChain(e.target.value)}
            className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:border-purple-500"
          >
            <option value="ethereum">Ethereum</option>
            <option value="bsc">BSC</option>
            <option value="polygon">Polygon</option>
            <option value="arbitrum">Arbitrum</option>
            <option value="optimism">Optimism</option>
            <option value="avalanche">Avalanche</option>
          </select>
        </div>

        {/* Add Button */}
        <button
          onClick={handleAddToken}
          disabled={!selectedToken || !amount}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Add Token to Portfolio
        </button>
      </div>
    </div>
  );
}

