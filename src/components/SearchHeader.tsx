import { useState, useEffect, useRef, FormEvent } from 'react';
import { Search, MapPin, X, History, CloudSun, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GeocodingResult } from '../types';

interface SearchHeaderProps {
  onSelectCity: (city: GeocodingResult) => void;
  currentCity: GeocodingResult | null;
  recentCities: GeocodingResult[];
  onClearHistory: () => void;
  onSearchError: (error: string | null) => void;
}

export default function SearchHeader({
  onSelectCity,
  currentCity,
  recentCities,
  onClearHistory,
  onSearchError,
}: SearchHeaderProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced API fetch for suggestions
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      onSearchError(null);
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            query
          )}&count=6&language=en&format=json`
        );
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
          setSuggestions(data.results);
        } else {
          setSuggestions([]);
        }
      } catch (err) {
        console.error('Error fetching city suggestions:', err);
      } finally {
        setIsLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query, onSearchError]);

  const handleSelect = (city: GeocodingResult) => {
    onSelectCity(city);
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
  };

  const handleSearchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (query.trim().length === 0) return;

    setIsLoading(true);
    onSearchError(null);
    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          query
        )}&count=1&language=en&format=json`
      );
      const data = await response.json();

      if (data.results && data.results.length > 0) {
        handleSelect(data.results[0]);
      } else {
        onSearchError(`"${query}" not found. Please double-check the spelling.`);
      }
    } catch (err) {
      onSearchError('Network error. Please check your internet connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <header className="w-full max-w-3xl mx-auto mb-8 px-4" id="app-search-header">
      <div className="flex items-center justify-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-tr from-sky-500 to-indigo-600 rounded-xl text-white shadow-md">
          <CloudSun className="w-8 h-8" />
        </div>
        <div>
          <h1 className="font-sans font-bold text-2xl tracking-tight text-neutral-900 md:text-3xl">
            Aura Weather
          </h1>
          <p className="text-xs font-mono text-neutral-500 tracking-wider uppercase">
            Forecast & Travel Companion
          </p>
        </div>
      </div>

      {/* Search Input Box */}
      <div className="relative" ref={dropdownRef}>
        <form onSubmit={handleSearchSubmit} className="relative z-10">
          <div className="relative flex items-center bg-white border border-neutral-200 rounded-2xl shadow-sm transition-all duration-300 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 focus-within:shadow-md">
            <div className="pl-4 text-neutral-400">
              <Search className="w-5 h-5" />
            </div>
            
            <input
              id="city-search-input"
              type="text"
              placeholder="Search for a city... (e.g. Kyoto, Paris, Vancouver)"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              className="w-full py-4 pl-3 pr-10 bg-transparent text-neutral-800 placeholder-neutral-400 focus:outline-none text-base font-sans"
            />

            <div className="absolute right-4 flex items-center gap-2">
              {isLoading && (
                <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
              )}
              {!isLoading && query && (
                <button
                  type="button"
                  id="clear-search-btn"
                  onClick={() => {
                    setQuery('');
                    setSuggestions([]);
                  }}
                  className="p-1 hover:bg-neutral-100 rounded-full text-neutral-400 hover:text-neutral-600 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Search Autocomplete Dropdown */}
        <AnimatePresence>
          {isOpen && (suggestions.length > 0 || (query.trim().length >= 2 && !isLoading)) && (
            <motion.div
              id="search-suggestions-dropdown"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 right-0 mt-2 bg-white border border-neutral-200 rounded-2xl shadow-xl z-50 overflow-hidden"
            >
              {suggestions.length > 0 ? (
                <ul className="divide-y divide-neutral-100">
                  {suggestions.map((city) => (
                    <li key={city.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(city)}
                        className="w-full px-5 py-3 text-left hover:bg-indigo-50/50 flex items-center gap-3 transition group"
                      >
                        <MapPin className="w-4 h-4 text-neutral-400 group-hover:text-indigo-500 transition-colors" />
                        <div className="flex-1">
                          <span className="font-medium text-neutral-800 text-sm group-hover:text-indigo-900 transition-colors">
                            {city.name}
                          </span>
                          {city.admin1 && (
                            <span className="text-xs text-neutral-400 ml-2">
                              {city.admin1}
                            </span>
                          )}
                          <span className="text-xs font-mono font-medium text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded ml-2 group-hover:bg-indigo-100/50">
                            {city.country_code || city.country}
                          </span>
                        </div>
                        <span className="text-xs text-neutral-400 font-sans italic">
                          {city.country}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-5 text-center text-sm text-neutral-500 font-sans">
                  No matching cities found. Keep typing or try another name.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Recent Searches */}
      {recentCities.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-2 mt-4 text-xs"
          id="recent-searches-container"
        >
          <span className="flex items-center gap-1 text-neutral-400 py-1 font-sans">
            <History className="w-3.5 h-3.5" /> Recent:
          </span>
          <div className="flex flex-wrap gap-1.5 flex-1 items-center">
            {recentCities.map((city) => (
              <button
                key={city.id}
                type="button"
                id={`recent-city-${city.id}`}
                onClick={() => onSelectCity(city)}
                className={`px-3 py-1 bg-white border rounded-full text-neutral-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/20 shadow-xs transition flex items-center gap-1 ${
                  currentCity?.id === city.id ? 'border-indigo-500 text-indigo-600 bg-indigo-50/30' : 'border-neutral-200'
                }`}
              >
                <span>{city.name}</span>
                <span className="text-[10px] text-neutral-400 uppercase font-mono">
                  {city.country_code}
                </span>
              </button>
            ))}
            <button
              type="button"
              id="clear-history-btn"
              onClick={onClearHistory}
              className="text-[10px] font-medium text-neutral-400 hover:text-red-500 hover:underline transition ml-auto pl-2 py-1"
            >
              Clear History
            </button>
          </div>
        </motion.div>
      )}
    </header>
  );
}
