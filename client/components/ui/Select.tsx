import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  children: React.ReactNode;
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  helperText,
  className = '',
  id,
  children,
  ...props
}) => {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="space-y-1">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-text-primary"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full px-3 py-2 bg-primary-card border border-border-subtle rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-orange focus:border-accent-orange transition-colors ${error ? 'border-accent-red ring-1 ring-accent-red' : ''
          } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p className="text-sm text-accent-red">{error}</p>
      )}
      {helperText && !error && (
        <p className="text-sm text-text-muted">{helperText}</p>
      )}
    </div>
  );
};
