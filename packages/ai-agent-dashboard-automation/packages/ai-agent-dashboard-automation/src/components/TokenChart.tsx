'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { priceService } from '@/lib/priceService';

interface TokenChartProps {
  tokenId: string;
}

export default function TokenChart({ tokenId }: TokenChartProps) {
  const [chartData, setChartData] = useState<any[]>([]);
  const [timeframe, setTimeframe] = useState<number>(7);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchChartData = async () => {
      setIsLoading(true);
      const data = await priceService.getHistoricalPrices(tokenId, timeframe);
      
      if (data && data.prices) {
        const formatted = data.prices.map((price: any) => ({
          timestamp: new Date(price[0]).toLocaleDateString(),
          price: price[1]
        }));
        setChartData(formatted);
      }
      
      setIsLoading(false);
    };

    fetchChartData();
  }, [tokenId, timeframe]);

  if (isLoading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {[1, 7, 30, 90].map((days) => (
          <button
            key={days}
            onClick={() => setTimeframe(days)}
            className={`px-4 py-2 rounded-lg transition-all ${
              timeframe === days ? 'bg-purple-600' : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            {days}D
          </button>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis 
            dataKey="timestamp" 
            stroke="#9CA3AF"
            tick={{ fill: '#9CA3AF' }}
          />
          <YAxis 
            stroke="#9CA3AF"
            tick={{ fill: '#9CA3AF' }}
            tickFormatter={(value) => `$${value.toFixed(2)}`}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1e293b', 
              border: '1px solid #475569',
              borderRadius: '8px'
            }}
            labelStyle={{ color: '#e5e7eb' }}
            formatter={(value: any) => [`$${value.toFixed(2)}`, 'Price']}
          />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#a855f7" 
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

