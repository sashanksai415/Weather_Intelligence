import { useState, useEffect } from 'react';
import { 
  CloudSun, 
  Loader2, 
  AlertTriangle, 
  Search, 
  RefreshCw,
  TrendingUp,
  MapPin,
  Calendar,
  Compass
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GeocodingResult, WeatherResponse } from './types';
import SearchHeader from './components/SearchHeader';
import CurrentWeather from './components/CurrentWeather';
import WeatherForecast from './components/WeatherForecast';
import TravelAdvice from './components/TravelAdvice';

const KYOTO_DEFAULT: GeocodingResult = {
  id: 1857910,
  name: 'Kyoto',
  latitude: 35.0116,
  longitude: 135.7681,
  timezone: 'Asia/Tokyo',
  country: 'Japan',
  country_code: 'JP'
};

export default function App() {
  // Restore current city or default to Kyoto
  const [currentCity, setCurrentCity] = useState<GeocodingResult | null>(() => {
    const saved = localStorage.getItem('aura_current_city');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return KYOTO_DEFAULT;
      }
    }
    return KYOTO_DEFAULT;
  });

  // Restore recent searches
  const [recentCities, setRecentCities] = useState<GeocodingResult[]>(() => {
    const saved = localStorage.getItem('aura_recent_cities');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [weatherData, setWeatherData] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fetch weather data for the current city
  const fetchWeather = async (city: GeocodingResult, isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,wind_speed_10m,wind_direction_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=${encodeURIComponent(
        city.timezone
      )}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to retrieve forecast data from weather server.');
      }
      
      const data: WeatherResponse = await response.json();
      setWeatherData(data);

      // Save to active city
      localStorage.setItem('aura_current_city', JSON.stringify(city));

      // Add to recent searches (prevent duplicates, limit to 5)
      setRecentCities((prev) => {
        const filtered = prev.filter((item) => item.id !== city.id);
        const updated = [city, ...filtered].slice(0, 5);
        localStorage.setItem('aura_recent_cities', JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      console.error('Error fetching weather:', err);
      setError('Could not download weather data. Please check your internet connection or try again later.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  // Run fetch on mount & when currentCity changes
  useEffect(() => {
    if (currentCity) {
      fetchWeather(currentCity);
    }
  }, [currentCity]);

  const handleSelectCity = (city: GeocodingResult) => {
    setCurrentCity(city);
  };

  const handleClearHistory = () => {
    localStorage.removeItem('aura_recent_cities');
    setRecentCities([]);
  };

  const handleRefresh = () => {
    if (currentCity) {
      fetchWeather(currentCity, true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-neutral-800 pb-16 flex flex-col font-sans" id="aura-weather-app">
      {/* Top Header & Navigation-less Search Bar */}
      <div className="pt-8 w-full">
        <SearchHeader
          onSelectCity={handleSelectCity}
          currentCity={currentCity}
          recentCities={recentCities}
          onClearHistory={handleClearHistory}
          onSearchError={setError}
        />
      </div>

      <main className="flex-1 w-full max-w-4xl mx-auto flex flex-col">
        <AnimatePresence mode="wait">
          {/* 1. Loading State */}
          {loading && (
            <motion.div
              key="loading-state"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex-1 flex flex-col items-center justify-center py-20 px-4"
              id="app-loading-state"
            >
              <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4 stroke-[1.5]" />
              <p className="font-sans font-medium text-neutral-600 text-sm tracking-tight animate-pulse">
                Fetching fresh weather coordinates & travel advisories...
              </p>
            </motion.div>
          )}

          {/* 2. Error State */}
          {!loading && error && (
            <motion.div
              key="error-state"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="px-4 py-8 max-w-lg mx-auto w-full text-center"
              id="app-error-state"
            >
              <div className="bg-white border border-red-100 rounded-3xl p-8 shadow-sm">
                <div className="w-14 h-14 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-red-100">
                  <AlertTriangle className="w-7 h-7" />
                </div>
                <h3 className="font-sans font-bold text-lg text-neutral-800 mb-2 tracking-tight">
                  No Weather Data Available
                </h3>
                <p className="text-sm text-neutral-500 font-sans leading-relaxed mb-6">
                  {error}
                </p>
                <div className="text-left bg-neutral-50 p-4 rounded-2xl border border-neutral-100 text-xs text-neutral-500 space-y-2">
                  <span className="block font-semibold text-neutral-700">Search Tips:</span>
                  <ul className="list-disc pl-4 space-y-1 font-sans">
                    <li>Check the spelling of the city (e.g., "Kyoto" instead of "Kiyoto").</li>
                    <li>Specify English names for international locations.</li>
                    <li>If you typed a country name, try a specific city name instead.</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {/* 3. Success State Display Weather */}
          {!loading && !error && weatherData && currentCity && (
            <motion.div
              key="weather-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-grow"
              id="app-weather-content"
            >
              {/* Quick Tab/Anchor Navigation inside single viewport (Optional Scroll Aids) */}
              <div className="w-full max-w-3xl mx-auto px-4 mb-4 flex items-center justify-between text-xs font-semibold text-neutral-400">
                <div className="flex gap-4">
                  <a href="#current-weather-section" className="hover:text-indigo-600 transition flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> Current
                  </a>
                  <a href="#weather-forecast-section" className="hover:text-indigo-600 transition flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> 7-Day Forecast
                  </a>
                  <a href="#travel-advice-section" className="hover:text-indigo-600 transition flex items-center gap-1">
                    <Compass className="w-3.5 h-3.5" /> Travel Advice
                  </a>
                </div>
                
                {/* Manual Refresh Trigger */}
                <button
                  type="button"
                  id="manual-refresh-btn"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="hover:text-indigo-600 disabled:opacity-50 transition flex items-center gap-1 py-1 px-2.5 bg-white border border-neutral-200 rounded-full text-neutral-500 shadow-3xs"
                >
                  <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin text-indigo-500' : ''}`} />
                  <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
                </button>
              </div>

              {/* Current Weather Widget */}
              <CurrentWeather weather={weatherData} city={currentCity} />

              {/* 7-Day Forecast Row-by-Row Layout */}
              <WeatherForecast weather={weatherData} />

              {/* Dynamic Packing and Outdoors Advisory Panel */}
              <TravelAdvice weather={weatherData} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Styled minimalistic page footer */}
      <footer className="w-full text-center py-8 text-xs text-neutral-400 border-t border-neutral-100 mt-12" id="app-footer">
        <p className="font-sans font-medium tracking-wide">
          AURA WEATHER & TRAVEL COMPANION
        </p>
        <p className="text-[10px] text-neutral-400 font-sans mt-1">
          WeatherData is sourced dynamically from <a href="https://open-meteo.com" target="_blank" rel="noreferrer" className="underline hover:text-indigo-500">Open-Meteo</a> under Creative Commons Attribution 4.0.
        </p>
      </footer>
    </div>
  );
}
