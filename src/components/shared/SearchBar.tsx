import React from 'react';
import './SearchBar.css';

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChange, placeholder = 'Search', onClear, className = '' }) => (
  <div className={['search-bar', className].filter(Boolean).join(' ')}>
    <span className="search-bar__icon" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    </span>
    <input
      className="search-bar__input"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      aria-label={placeholder}
    />
    {value && (
      <button type="button" className="search-bar__clear" aria-label="Clear search" onClick={onClear ?? (() => onChange(''))}>
        ×
      </button>
    )}
  </div>
);

export default SearchBar;
