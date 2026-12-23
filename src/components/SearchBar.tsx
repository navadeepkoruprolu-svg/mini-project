import {Search, X} from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search textbooks, calculators, laptops, headphones...',
  onSubmit,
  className = '',
}: SearchBarProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className={`relative flex items-center ${className}`}
    >
      <Search className="pointer-events-none absolute left-4 size-4 text-cyan-glow" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search campus items"
        className="w-full rounded-xl bg-void-2/85 py-3.5 pr-10 pl-11 text-sm text-white ring-1 ring-white/15 backdrop-blur-md transition outline-none placeholder:text-regolith/45 focus:ring-cyan-glow"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 rounded-md p-1 text-regolith/60 transition hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" />
        </button>
      )}
    </form>
  );
}
