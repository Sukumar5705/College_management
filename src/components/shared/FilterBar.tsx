import React from 'react';
import './FilterBar.css';

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface FilterBarProps {
  options: FilterOption[];
  activeValue: string;
  onChange: (value: string) => void;
  className?: string;
}

/** Status/category filter chips — used by Requests, Finance, Tickets. */
export const FilterBar: React.FC<FilterBarProps> = ({ options, activeValue, onChange, className = '' }) => (
  <div className={['filter-bar', className].filter(Boolean).join(' ')} role="tablist">
    {options.map((opt) => {
      const active = opt.value === activeValue;
      return (
        <button
          key={opt.value}
          type="button"
          role="tab"
          aria-selected={active}
          className={`filter-bar__chip ${active ? 'filter-bar__chip--active' : ''}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
          {typeof opt.count === 'number' && <span className="filter-bar__count">{opt.count}</span>}
        </button>
      );
    })}
  </div>
);

export default FilterBar;
