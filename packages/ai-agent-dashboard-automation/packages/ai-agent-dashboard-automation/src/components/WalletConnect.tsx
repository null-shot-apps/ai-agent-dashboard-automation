'use client';

import { useState } from 'react';

interface WalletConnectProps {
  onConnect: (address: string) => void;
  connectedWallet: string | null;
}

export default function WalletConnect({ onConnect, connectedWallet }: WalletConnectProps) {
  const [isConnecting, setIsConnecting] = useState(false);

  const connectMetaMask = async () => {
    setIsConnecting(true);
    try {
      if (typeof window !== 'undefined' && (window as any).ethereum) {
        const accounts = await (window as any).ethereum.request({
          method: 'eth_requestAccounts'
        });
        if (accounts.length > 0) {
          onConnect(accounts[0]);
        }
      } else {
        alert('MetaMask not detected. Please install MetaMask extension.');
      }
    } catch (error) {
      console.error('Error connecting to MetaMask:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = () => {
    onConnect(null as any);
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/20">
      <h2 className="text-2xl font-semibold mb-4">Wallet Connection</h2>
      
      {!connectedWallet ? (
        <div className="space-y-4">
          <p className="text-gray-400 mb-4">
            Connect your wallet to automatically detect your token holdings across multiple chains
          </p>
          <div className="flex gap-4">
            <button
              onClick={connectMetaMask}
              disabled={isConnecting}
              className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isConnecting ? 'Connecting...' : '🦊 Connect MetaMask'}
            </button>
            <button
              className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all"
              onClick={() => alert('WalletConnect integration coming soon!')}
            >
              🔗 WalletConnect
            </button>
          </div>
          <p className="text-sm text-gray-500 text-center mt-4">
            Or scroll down to manually add your holdings
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-slate-700/50 rounded-lg p-4">
            <div>
              <p className="text-sm text-gray-400 mb-1">Connected Wallet</p>
              <p className="font-mono text-sm">
                {connectedWallet.slice(0, 6)}...{connectedWallet.slice(-4)}
              </p>
            </div>
            <button
              onClick={disconnect}
              className="bg-red-500/20 hover:bg-red-500/30 text-red-400 px-4 py-2 rounded-lg transition-all"
            >
              Disconnect
            </button>
          </div>
          <p className="text-sm text-green-400">
            ✓ Scanning wallet across Ethereum, BSC, Polygon, Arbitrum, Optimism, and Avalanche
          </p>
        </div>
      )}
    </div>
  );
}

