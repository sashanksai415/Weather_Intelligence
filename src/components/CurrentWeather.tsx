import { ComponentType } from 'react';
import { 
  Sun, 
  Moon, 
  CloudSun, 
  CloudMoon, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  HelpCircle,
  Thermometer,
  Droplets,
  Wind,
  SunMedium,
  Sunrise,
  Sunset,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { motion } from 'motion/react';
import { GeocodingResult, WeatherResponse } from '../types';
import { getWeatherCondition, formatTime, getWindDirection } from '../utils/weatherUtils';

interface CurrentWeatherProps {
  weather: WeatherResponse;
  city: GeocodingResult;
}

// Map icon name string to Lucide component
const WeatherIconMap: Record<string, ComponentType<{ className?: string }>> = {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  HelpCircle,
};

export default function CurrentWeather({ weather, city }: CurrentWeatherProps) {
  const current = weather.current;
  const isDay = current.is_day === 1;
  const condition = getWeatherCondition(current.weather_code, isDay);
  const IconComponent = WeatherIconMap[condition.iconName] || HelpCircle;

  // Today's details from daily array (index 0)
  const todayMax = weather.daily.temperature_2m_max[0];
  const todayMin = weather.daily.temperature_2m_min[0];
  const todaySunrise = weather.daily.sunrise[0];
  const todaySunset = weather.daily.sunset[0];

  // Helper to get UV intensity level descriptor
  const getUVDescription = (uv: number) => {
    if (uv <= 2) return { label: 'Low', color: 'text-green-600 bg-green-50 border-green-100' };
    if (uv <= 5) return { label: 'Moderate', color: 'text-amber-600 bg-amber-50 border-amber-100' };
    if (uv <= 7) return { label: 'High', color: 'text-orange-600 bg-orange-50 border-orange-100' };
    if (uv <= 10) return { label: 'Very High', color: 'text-red-600 bg-red-50 border-red-100' };
    return { label: 'Extreme', color: 'text-purple-600 bg-purple-50 border-purple-100' };
  };

  const uvRating = getUVDescription(current.uv_index);

  return (
    <motion.section 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-3xl mx-auto px-4 mb-8"
      id="current-weather-section"
    >
      <div className={`relative overflow-hidden rounded-3xl border p-6 md:p-8 bg-gradient-to-br ${condition.bgGradient} shadow-sm transition-all duration-500`}>
        {/* Glow accent */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white/20 blur-3xl pointer-events-none" />

        {/* Location & Time */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10 mb-6">
          <div>
            <div className="flex items-baseline gap-2">
              <h2 className="font-sans font-bold text-3xl text-neutral-900 tracking-tight">
                {city.name}
              </h2>
              <span className="text-sm text-neutral-500 font-sans font-medium">
                {city.country}
              </span>
            </div>
            {city.admin1 && (
              <p className="text-xs text-neutral-500 font-sans mt-0.5">
                {city.admin1}, Coordinate: {city.latitude.toFixed(2)}°N, {city.longitude.toFixed(2)}°E
              </p>
            )}
          </div>
          <div className="text-left md:text-right">
            <span className="inline-block text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-neutral-900/5 text-neutral-700">
              Local Timezone: {city.timezone.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Main Temperature and Icon Display */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 py-2">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-white/85 backdrop-blur-md rounded-2xl shadow-xs border border-white/50 text-neutral-800">
              <IconComponent className="w-16 h-16 md:w-20 md:h-20" />
            </div>
            <div>
              <div className="flex items-start">
                <span className="font-sans font-extrabold text-6xl md:text-7xl text-neutral-900 tracking-tighter">
                  {current.temperature_2m.toFixed(0)}
                </span>
                <span className="text-2xl md:text-3xl font-sans font-semibold text-neutral-600 mt-1">
                  °C
                </span>
              </div>
              <p className={`font-sans font-bold text-lg md:text-xl ${condition.textColor} tracking-tight mt-1`}>
                {condition.label}
              </p>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-neutral-600 font-sans font-medium">
                <span className="flex items-center gap-0.5 text-orange-600">
                  <ArrowUp className="w-3.5 h-3.5" /> Max: {todayMax.toFixed(0)}°
                </span>
                <span className="w-1 h-1 rounded-full bg-neutral-300" />
                <span className="flex items-center gap-0.5 text-sky-600">
                  <ArrowDown className="w-3.5 h-3.5" /> Min: {todayMin.toFixed(0)}°
                </span>
              </div>
            </div>
          </div>

          {/* Quick Primary Stats */}
          <div className="flex flex-col gap-2 md:text-right border-t border-neutral-900/5 md:border-none pt-4 md:pt-0">
            <div className="text-sm font-sans text-neutral-500">
              Feels like <span className="font-bold text-neutral-800">{current.apparent_temperature.toFixed(0)}°C</span>
            </div>
            {current.precipitation > 0 && (
              <span className="inline-flex self-start md:self-end items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-100 text-blue-700">
                <CloudRain className="w-3.5 h-3.5" /> Precipitation: {current.precipitation} mm
              </span>
            )}
          </div>
        </div>

        {/* 6-Grid Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 mt-8 pt-6 border-t border-neutral-900/10 relative z-10">
          
          {/* Apparent Temp */}
          <div className="bg-white/60 backdrop-blur-xs p-3.5 rounded-2xl border border-white/40 shadow-2xs flex items-center gap-3">
            <div className="p-2 bg-neutral-100 rounded-xl text-neutral-600">
              <Thermometer className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] uppercase font-mono tracking-wider text-neutral-400">Apparent</span>
              <span className="font-sans font-bold text-neutral-800 text-sm">{current.apparent_temperature.toFixed(1)}°C</span>
            </div>
          </div>

          {/* Humidity */}
          <div className="bg-white/60 backdrop-blur-xs p-3.5 rounded-2xl border border-white/40 shadow-2xs flex items-center gap-3">
            <div className="p-2 bg-neutral-100 rounded-xl text-neutral-600">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] uppercase font-mono tracking-wider text-neutral-400">Humidity</span>
              <span className="font-sans font-bold text-neutral-800 text-sm">{current.relative_humidity_2m}%</span>
            </div>
          </div>

          {/* Wind */}
          <div className="bg-white/60 backdrop-blur-xs p-3.5 rounded-2xl border border-white/40 shadow-2xs flex items-center gap-3">
            <div className="p-2 bg-neutral-100 rounded-xl text-neutral-600">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] uppercase font-mono tracking-wider text-neutral-400">Wind Speed</span>
              <span className="font-sans font-bold text-neutral-800 text-sm">
                {current.wind_speed_10m.toFixed(1)} km/h <span className="text-xs font-medium text-neutral-500">({getWindDirection(current.wind_direction_10m)})</span>
              </span>
            </div>
          </div>

          {/* UV Index */}
          <div className="bg-white/60 backdrop-blur-xs p-3.5 rounded-2xl border border-white/40 shadow-2xs flex items-center gap-3">
            <div className="p-2 bg-neutral-100 rounded-xl text-neutral-600">
              <SunMedium className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] uppercase font-mono tracking-wider text-neutral-400">UV Index</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="font-sans font-bold text-neutral-800 text-sm">{current.uv_index.toFixed(1)}</span>
                <span className={`text-[10px] font-semibold font-sans px-1.5 py-0.5 rounded border ${uvRating.color}`}>
                  {uvRating.label}
                </span>
              </div>
            </div>
          </div>

          {/* Sunrise */}
          <div className="bg-white/60 backdrop-blur-xs p-3.5 rounded-2xl border border-white/40 shadow-2xs flex items-center gap-3">
            <div className="p-2 bg-neutral-100 rounded-xl text-amber-500">
              <Sunrise className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] uppercase font-mono tracking-wider text-neutral-400">Sunrise</span>
              <span className="font-sans font-bold text-neutral-800 text-sm">{formatTime(todaySunrise)}</span>
            </div>
          </div>

          {/* Sunset */}
          <div className="bg-white/60 backdrop-blur-xs p-3.5 rounded-2xl border border-white/40 shadow-2xs flex items-center gap-3">
            <div className="p-2 bg-neutral-100 rounded-xl text-indigo-500">
              <Sunset className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] uppercase font-mono tracking-wider text-neutral-400">Sunset</span>
              <span className="font-sans font-bold text-neutral-800 text-sm">{formatTime(todaySunset)}</span>
            </div>
          </div>

        </div>
      </div>
    </motion.section>
  );
}
