'use client';

import { useState } from 'react';
import PortfolioOverview from '@/components/PortfolioOverview';
import TokenList from '@/components/TokenList';
import WalletConnect from '@/components/WalletConnect';
import ManualEntry from '@/components/ManualEntry';

export default function Dashboard() {
  const [connectedWallet, setConnectedWallet] = useState<string | null>(null);
  const [manualTokens, setManualTokens] = useState<any[]>([]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Crypto Portfolio Dashboard</h1>
          <p className="text-gray-400">Track your multi-chain cryptocurrency holdings in real-time</p>
        </header>

        {/* Wallet Connection Section */}
        <div className="mb-8">
          <WalletConnect 
            onConnect={setConnectedWallet}
            connectedWallet={connectedWallet}
          />
        </div>

        {/* Portfolio Overview */}
        <PortfolioOverview 
          connectedWallet={connectedWallet}
          manualTokens={manualTokens}
        />

        {/* Manual Entry Section */}
        {!connectedWallet && (
          <div className="mb-8">
            <ManualEntry onAddToken={(token) => setManualTokens([...manualTokens, token])} />
          </div>
        )}

        {/* Token List */}
        <TokenList 
          connectedWallet={connectedWallet}
          manualTokens={manualTokens}
          onRemoveManualToken={(index) => {
            const updated = [...manualTokens];
            updated.splice(index, 1);
            setManualTokens(updated);
          }}
        />
      </div>
    </div>
  );
}

