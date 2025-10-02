import React from "react";
import Link from "next/link";
import { LucideIcon, ArrowRight } from "lucide-react";

interface QuickActionButtonProps {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

export function QuickActionButton({
  title,
  description,
  href,
  icon: Icon,
}: QuickActionButtonProps) {
  return (
    <Link
      href={href}
      className="group p-4 bg-primary-elevated rounded-lg border border-border-subtle hover:border-accent-orange transition-all hover:shadow-md"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 bg-accent-orange/10 rounded-lg group-hover:bg-accent-orange/20 transition-colors">
          <Icon className="h-5 w-5 text-accent-orange" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-text-primary group-hover:text-accent-orange transition-colors">
            {title}
          </h4>
          <p className="text-xs text-text-secondary mt-1">{description}</p>
        </div>
        <ArrowRight className="h-4 w-4 text-text-muted group-hover:text-accent-orange transition-colors" />
      </div>
    </Link>
  );
}
