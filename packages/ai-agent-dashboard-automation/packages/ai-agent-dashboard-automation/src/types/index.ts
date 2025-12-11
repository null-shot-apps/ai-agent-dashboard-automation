export interface Token {
  id: string;
  symbol: string;
  name: string;
  balance: number;
  price: number;
  value: number;
  change24h: number;
  chain: string;
  address?: string;
  logo?: string;
}

export interface ChainConfig {
  id: number;
  name: string;
  rpcUrl: string;
  explorer: string;
}

export interface PriceData {
  [key: string]: {
    usd: number;
    usd_24h_change: number;
  };
}

