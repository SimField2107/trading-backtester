"use client";

import { Button } from "@/components/ui/button";
import { Loader2, Play } from "lucide-react";

interface TopBarProps {
  symbol: string;
  isLoading?: boolean;
  onRun?: () => void;
}

export function TopBar({ symbol, isLoading, onRun }: TopBarProps) {
  return (
    <div className="h-14 border-b border-border bg-panel flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <span className="text-lg font-medium font-mono font-tabular">
          {symbol}
        </span>
      </div>
      <Button onClick={onRun} disabled={isLoading} size="sm">
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Running
          </>
        ) : (
          <>
            <Play className="w-4 h-4 mr-2" />
            Run Backtest
          </>
        )}
      </Button>
    </div>
  );
}
