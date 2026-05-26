"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import type { Strategy } from "@/lib/api/types";

interface ParamPanelProps {
  strategy: Strategy | undefined;
  params: Record<string, number | string>;
  onChange: (params: Record<string, number | string>) => void;
}

export function ParamPanel({ strategy, params, onChange }: ParamPanelProps) {
  if (!strategy) {
    return (
      <p className="text-sm text-muted-foreground">Select a strategy first</p>
    );
  }

  const schema = strategy.params_schema;
  const properties = schema.properties || {};
  const propKeys = Object.keys(properties);

  if (propKeys.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No parameters for this strategy
      </p>
    );
  }

  const handleChange = (key: string, value: number | string) => {
    onChange({ ...params, [key]: value });
  };

  return (
    <div className="space-y-4">
      {propKeys.map((key) => {
        const prop = properties[key];
        const value = params[key] ?? prop.default ?? 0;

        if (prop.type === "integer" || prop.type === "number") {
          const min = prop.minimum ?? 0;
          const max = prop.maximum ?? 1000;
          const numValue = typeof value === "number" ? value : Number(value);

          return (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor={key} className="text-sm">
                  {prop.title || key}
                </Label>
                <span className="text-sm font-mono font-tabular text-muted-foreground">
                  {numValue}
                </span>
              </div>
              <Slider
                id={key}
                min={min}
                max={max}
                step={prop.type === "integer" ? 1 : 0.01}
                value={[numValue]}
                onValueChange={(v) => handleChange(key, Array.isArray(v) ? v[0] : v)}
                className="py-2"
              />
            </div>
          );
        }

        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>{prop.title || key}</Label>
            <Input
              id={key}
              value={String(value)}
              onChange={(e) => handleChange(key, e.target.value)}
              className="font-mono"
            />
          </div>
        );
      })}
    </div>
  );
}
