"use client";

import { useMutation } from "@tanstack/react-query";
import { runBacktest } from "@/lib/api/backtest";
import type { BacktestRequest } from "@/lib/api/types";

export function useBacktest() {
  return useMutation({
    mutationFn: (request: BacktestRequest) => runBacktest(request),
  });
}
