import React from "react";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { Card } from "./ui/card";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeType?: "positive" | "negative" | "warning" | "neutral";
  icon: LucideIcon;
  color?: "green" | "blue" | "orange" | "red" | "purple";
  subtitle?: string;
  onClick?: () => void;
}

const colorClasses = {
  green: "text-green-500 bg-green-100",
  blue: "text-blue-500 bg-blue-100",
  orange: "text-orange-500 bg-orange-100",
  red: "text-red-500 bg-red-100",
  purple: "text-purple-500 bg-purple-100",
};

export function StatsCard({
  title,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  color = "blue",
  subtitle,
  onClick,
}: StatsCardProps) {
  const showChange = change !== undefined && change !== 0;

  return (
    <div
      className={`bg-primary-card rounded-lg border border-border-subtle p-6 ${
        onClick ? "cursor-pointer hover:shadow-lg transition-shadow" : ""
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-text-secondary">{title}</p>
          <p className="text-2xl font-bold text-text-primary mt-1">{value}</p>

          {subtitle && (
            <p className="text-xs text-text-muted mt-1">{subtitle}</p>
          )}

          {showChange && (
            <div className="flex items-center mt-2">
              {changeType === "positive" && (
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              )}
              {changeType === "negative" && (
                <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
              )}
              <span
                className={`text-sm font-medium ${
                  changeType === "positive"
                    ? "text-green-500"
                    : changeType === "negative"
                      ? "text-red-500"
                      : changeType === "warning"
                        ? "text-orange-500"
                        : "text-text-secondary"
                }`}
              >
                {change > 0 ? "+" : ""}
                {change.toFixed(1)}%
              </span>
            </div>
          )}
        </div>
        <div
          className={`h-12 w-12 rounded-full flex items-center justify-center ${colorClasses[color]}`}
        >
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}
