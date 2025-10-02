import React from "react";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  message?: string;
  fullScreen?: boolean;
}

const sizeClasses = {
  sm: "h-4 w-4",
  md: "h-8 w-8",
  lg: "h-12 w-12",
  xl: "h-16 w-16",
};

export function LoadingSpinner({
  size = "md",
  message,
  fullScreen = false,
}: LoadingSpinnerProps) {
  const spinner = (
    <>
      <div
        className={`animate-spin rounded-full border-b-2 border-accent-orange ${sizeClasses[size]}`}
      ></div>
      {message && <p className="mt-4 text-text-secondary text-sm">{message}</p>}
    </>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-primary-bg bg-opacity-50 z-50">
        <div className="text-center">{spinner}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center">{spinner}</div>
  );
}

export function LoadingSkeleton({
  count = 1,
  height = "h-24",
}: {
  count?: number;
  height?: string;
}) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`animate-pulse bg-primary-card rounded-lg ${height}`}
        ></div>
      ))}
    </div>
  );
}
