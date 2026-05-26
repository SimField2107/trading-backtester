import { apiGet } from "./client";
import type { OHLCResponse } from "./types";

interface GetOHLCParams {
  symbol: string;
  start?: string;
  end?: string;
  interval?: string;
}

export async function getOHLC(params: GetOHLCParams): Promise<OHLCResponse> {
  const searchParams = new URLSearchParams();
  searchParams.set("symbol", params.symbol);
  if (params.start) searchParams.set("start", params.start);
  if (params.end) searchParams.set("end", params.end);
  if (params.interval) searchParams.set("interval", params.interval);

  return apiGet<OHLCResponse>(`/market/ohlc?${searchParams.toString()}`);
}
