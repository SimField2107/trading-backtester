"use client";

import { useEffect, useRef } from "react";
import {
  createChart,
  ColorType,
  IChartApi,
  ISeriesApi,
  CandlestickData,
  Time,
  CandlestickSeries,
  createSeriesMarkers,
  ISeriesMarkersPluginApi,
} from "lightweight-charts";
import { colors, chartColors } from "@/lib/theme/tokens";
import type { OHLCBar, Trade } from "@/lib/api/types";

interface PriceChartProps {
  data: OHLCBar[];
  trades?: Trade[];
  height?: number;
}

export function PriceChart({ data, trades, height = 400 }: PriceChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const markersRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: colors.panel },
        textColor: colors.textMuted,
        fontFamily: "JetBrains Mono, monospace",
      },
      grid: {
        vertLines: { color: colors.chartGrid },
        horzLines: { color: colors.chartGrid },
      },
      crosshair: {
        vertLine: {
          color: colors.chartCrosshair,
          labelBackgroundColor: colors.panel,
        },
        horzLine: {
          color: colors.chartCrosshair,
          labelBackgroundColor: colors.panel,
        },
      },
      timeScale: {
        borderColor: colors.border,
        timeVisible: true,
      },
      rightPriceScale: {
        borderColor: colors.border,
      },
      width: containerRef.current.clientWidth,
      height,
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: chartColors.candleUp,
      downColor: chartColors.candleDown,
      borderUpColor: chartColors.candleUp,
      borderDownColor: chartColors.candleDown,
      wickUpColor: chartColors.candleUp,
      wickDownColor: chartColors.candleDown,
    });

    const markers = createSeriesMarkers(candleSeries, []);

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    markersRef.current = markers;

    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      markers.detach();
      chart.remove();
    };
  }, [height]);

  useEffect(() => {
    if (!candleSeriesRef.current || !data.length) return;

    const candleData: CandlestickData<Time>[] = data.map((bar) => ({
      time: bar.time as Time,
      open: bar.open,
      high: bar.high,
      low: bar.low,
      close: bar.close,
    }));

    candleSeriesRef.current.setData(candleData);
    chartRef.current?.timeScale().fitContent();
  }, [data]);

  useEffect(() => {
    if (!markersRef.current) return;

    if (!trades?.length) {
      markersRef.current.setMarkers([]);
      return;
    }

    const markerData = trades.flatMap((trade) => [
      {
        time: trade.entry_date as Time,
        position: "belowBar" as const,
        color: chartColors.candleUp,
        shape: "arrowUp" as const,
        text: "Buy",
      },
      {
        time: trade.exit_date as Time,
        position: "aboveBar" as const,
        color: chartColors.candleDown,
        shape: "arrowDown" as const,
        text: "Sell",
      },
    ]);

    markersRef.current.setMarkers(markerData);
  }, [trades]);

  return (
    <div
      ref={containerRef}
      className="w-full rounded-lg overflow-hidden"
      style={{ height }}
    />
  );
}
