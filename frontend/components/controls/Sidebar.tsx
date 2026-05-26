"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ParamPanel } from "./ParamPanel";
import type { Strategy } from "@/lib/api/types";

interface SidebarProps {
  symbol: string;
  onSymbolChange: (symbol: string) => void;
  startDate: string;
  onStartDateChange: (date: string) => void;
  endDate: string;
  onEndDateChange: (date: string) => void;
  strategies: Strategy[];
  selectedStrategyId: string;
  onStrategyChange: (id: string) => void;
  params: Record<string, number | string>;
  onParamsChange: (params: Record<string, number | string>) => void;
  initialCapital: number;
  onInitialCapitalChange: (value: number) => void;
  commission: number;
  onCommissionChange: (value: number) => void;
}

export function Sidebar({
  symbol,
  onSymbolChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  strategies,
  selectedStrategyId,
  onStrategyChange,
  params,
  onParamsChange,
  initialCapital,
  onInitialCapitalChange,
  commission,
  onCommissionChange,
}: SidebarProps) {
  const selectedStrategy = strategies.find((s) => s.id === selectedStrategyId);

  return (
    <div className="p-4 space-y-6">
      <div className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Market Data
        </h2>

        <div className="space-y-2">
          <Label htmlFor="symbol">Symbol</Label>
          <Input
            id="symbol"
            value={symbol}
            onChange={(e) => onSymbolChange(e.target.value.toUpperCase())}
            placeholder="SPY"
            className="font-mono"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-2">
            <Label htmlFor="start">Start</Label>
            <Input
              id="start"
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="font-mono text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="end">End</Label>
            <Input
              id="end"
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="font-mono text-sm"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Strategy
        </h2>

        <div className="space-y-2">
          <Label>Select Strategy</Label>
          <Select value={selectedStrategyId} onValueChange={(v) => v && onStrategyChange(v)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose a strategy" />
            </SelectTrigger>
            <SelectContent>
              {strategies.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <ParamPanel
          strategy={selectedStrategy}
          params={params}
          onChange={onParamsChange}
        />
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Execution
        </h2>

        <div className="space-y-2">
          <Label htmlFor="capital">Initial Capital</Label>
          <Input
            id="capital"
            type="number"
            value={initialCapital}
            onChange={(e) => onInitialCapitalChange(Number(e.target.value))}
            className="font-mono"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <Label htmlFor="commission">Commission (bps)</Label>
            <span className="text-sm font-mono text-muted-foreground">
              {(commission * 10000).toFixed(0)}
            </span>
          </div>
          <Input
            id="commission"
            type="range"
            min="0"
            max="100"
            value={commission * 10000}
            onChange={(e) => onCommissionChange(Number(e.target.value) / 10000)}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
