"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatPercent } from "@/lib/format/num";
import { formatDate } from "@/lib/format/date";
import type { Trade } from "@/lib/api/types";

interface TradeTableProps {
  trades: Trade[];
}

type SortKey = "entry_date" | "pnl" | "return_pct" | "shares";

export function TradeTable({ trades }: TradeTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("entry_date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  if (!trades.length) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">
        No trades to display
      </p>
    );
  }

  const sorted = [...trades].sort((a, b) => {
    let cmp = 0;
    if (sortKey === "entry_date") {
      cmp = a.entry_date.localeCompare(b.entry_date);
    } else {
      cmp = (a[sortKey] as number) - (b[sortKey] as number);
    }
    return sortDir === "asc" ? cmp : -cmp;
  });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const SortHeader = ({
    label,
    sortKeyName,
  }: {
    label: string;
    sortKeyName: SortKey;
  }) => (
    <th
      className="p-2 text-left cursor-pointer hover:bg-panel-hover text-muted-foreground text-xs uppercase tracking-wider"
      onClick={() => handleSort(sortKeyName)}
    >
      {label}
      {sortKey === sortKeyName && (
        <span className="ml-1">{sortDir === "asc" ? "↑" : "↓"}</span>
      )}
    </th>
  );

  return (
    <div className="overflow-x-auto max-h-64">
      <table className="w-full text-sm font-mono">
        <thead className="sticky top-0 bg-panel">
          <tr className="border-b border-border">
            <SortHeader label="Entry" sortKeyName="entry_date" />
            <th className="p-2 text-left text-muted-foreground text-xs uppercase tracking-wider">
              Exit
            </th>
            <th className="p-2 text-right text-muted-foreground text-xs uppercase tracking-wider">
              Entry $
            </th>
            <th className="p-2 text-right text-muted-foreground text-xs uppercase tracking-wider">
              Exit $
            </th>
            <SortHeader label="Shares" sortKeyName="shares" />
            <SortHeader label="P&L" sortKeyName="pnl" />
            <SortHeader label="Return" sortKeyName="return_pct" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((trade, i) => (
            <tr
              key={i}
              className="border-b border-border/50 hover:bg-panel-hover"
            >
              <td className="p-2">{formatDate(trade.entry_date)}</td>
              <td className="p-2">{formatDate(trade.exit_date)}</td>
              <td className="p-2 text-right">
                {formatCurrency(trade.entry_price, true)}
              </td>
              <td className="p-2 text-right">
                {formatCurrency(trade.exit_price, true)}
              </td>
              <td className="p-2 text-right">{trade.shares.toFixed(2)}</td>
              <td
                className={cn(
                  "p-2 text-right font-tabular",
                  trade.pnl >= 0 ? "text-gain" : "text-loss"
                )}
              >
                {formatCurrency(trade.pnl, true)}
              </td>
              <td
                className={cn(
                  "p-2 text-right font-tabular",
                  trade.return_pct >= 0 ? "text-gain" : "text-loss"
                )}
              >
                {formatPercent(trade.return_pct)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
