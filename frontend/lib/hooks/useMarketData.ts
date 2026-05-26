"use client";

import { useQuery } from "@tanstack/react-query";
import { getOHLC } from "@/lib/api/market";

interface UseMarketDataParams {
  symbol: string;
  start?: string;
  end?: string;
  interval?: string;
  enabled?: boolean;
}

export function useMarketData({
  symbol,
  start,
  end,
  interval = "1d",
  enabled = true,
}: UseMarketDataParams) {
  return useQuery({
    queryKey: ["ohlc", symbol, start, end, interval],
    queryFn: () => getOHLC({ symbol, start, end, interval }),
    enabled: enabled && symbol.length > 0,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
