import axios from 'axios';
import { PriceData } from '@/types';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

export class PriceService {
  private cache: Map<string, { data: PriceData; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 30000; // 30 seconds

  async getPrices(tokenIds: string[]): Promise<PriceData> {
    const cacheKey = tokenIds.sort().join(',');
    const cached = this.cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }

    try {
      const response = await axios.get(`${COINGECKO_API}/simple/price`, {
        params: {
          ids: tokenIds.join(','),
          vs_currencies: 'usd',
          include_24hr_change: true
        }
      });

      const data = response.data;
      this.cache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    } catch (error) {
      console.error('Error fetching prices:', error);
      return {};
    }
  }

  async searchToken(query: string): Promise<any[]> {
    try {
      const response = await axios.get(`${COINGECKO_API}/search`, {
        params: { query }
      });
      return response.data.coins || [];
    } catch (error) {
      console.error('Error searching token:', error);
      return [];
    }
  }

  async getTokenInfo(tokenId: string): Promise<any> {
    try {
      const response = await axios.get(`${COINGECKO_API}/coins/${tokenId}`, {
        params: {
          localization: false,
          tickers: false,
          community_data: false,
          developer_data: false
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching token info:', error);
      return null;
    }
  }

  async getHistoricalPrices(tokenId: string, days: number = 7): Promise<any> {
    try {
      const response = await axios.get(`${COINGECKO_API}/coins/${tokenId}/market_chart`, {
        params: {
          vs_currency: 'usd',
          days
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching historical prices:', error);
      return null;
    }
  }
}

export const priceService = new PriceService();

