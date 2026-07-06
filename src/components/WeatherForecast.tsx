import { useState, ComponentType } from 'react';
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
  ChevronDown,
  ChevronUp,
  Droplets,
  Wind,
  SunMedium,
  Sunrise,
  Sunset
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { WeatherResponse } from '../types';
import { getWeatherCondition, formatDayName, formatTime } from '../utils/weatherUtils';

interface WeatherForecastProps {
  weather: WeatherResponse;
}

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

export default function WeatherForecast({ weather }: WeatherForecastProps) {
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  
  const daily = weather.daily;
  const daysCount = daily.time.length;

  // Calculate global min and max temperatures across the 7 days to scale our visual temperature bars
  const globalMin = Math.min(...daily.temperature_2m_min);
  const globalMax = Math.max(...daily.temperature_2m_max);
  const tempRange = globalMax - globalMin || 1; // Avoid divide by zero

  const toggleDay = (index: number) => {
    if (expandedDay === index) {
      setExpandedDay(null);
    } else {
      setExpandedDay(index);
    }
  };

  return (
    <motion.section 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="w-full max-w-3xl mx-auto px-4 mb-8"
      id="weather-forecast-section"
    >
      <div className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs">
        <h3 className="font-sans font-bold text-lg text-neutral-800 mb-5 tracking-tight flex items-center justify-between">
          <span>7-Day Weather Forecast</span>
          <span className="text-xs font-mono text-neutral-400 font-normal">Click a day to view details</span>
        </h3>

        <div className="flex flex-col gap-2">
          {Array.from({ length: daysCount }).map((_, idx) => {
            const dateStr = daily.time[idx];
            const code = daily.weather_code[idx];
            const maxTemp = daily.temperature_2m_max[idx];
            const minTemp = daily.temperature_2m_min[idx];
            const prob = daily.precipitation_probability_max[idx];
            const condition = getWeatherCondition(code, true);
            const Icon = WeatherIconMap[condition.iconName] || HelpCircle;
            const isExpanded = expandedDay === idx;

            // Calculate temperature range offsets for the custom visual range bar
            const minPercent = ((minTemp - globalMin) / tempRange) * 100;
            const maxPercent = ((maxTemp - globalMin) / tempRange) * 100;
            const barWidth = maxPercent - minPercent;

            return (
              <div 
                key={dateStr}
                id={`forecast-day-row-${idx}`}
                className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                  isExpanded 
                    ? 'border-indigo-200 bg-indigo-50/10 shadow-xs' 
                    : 'border-neutral-100 bg-white hover:border-neutral-200 hover:bg-neutral-50/30'
                }`}
              >
                {/* Header/Summary Card Row */}
                <button
                  type="button"
                  onClick={() => toggleDay(idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left focus:outline-none"
                >
                  {/* Day Info */}
                  <div className="w-28 md:w-32 flex-shrink-0">
                    <span className="block font-sans font-semibold text-neutral-800 text-sm md:text-base">
                      {idx === 0 ? 'Today' : formatDayName(dateStr).split(',')[0]}
                    </span>
                    <span className="block text-xs text-neutral-400 font-sans mt-0.5">
                      {formatDayName(dateStr).split(',')[1]}
                    </span>
                  </div>

                  {/* Weather Status & Icon */}
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`p-2 rounded-xl bg-gradient-to-tr ${condition.bgGradient} border border-opacity-30 flex-shrink-0`}>
                      <Icon className={`w-5 h-5 ${condition.textColor}`} />
                    </div>
                    <div className="hidden sm:block">
                      <span className="block font-sans font-medium text-neutral-700 text-sm">
                        {condition.label}
                      </span>
                      {prob > 0 && (
                        <span className="block text-[11px] font-sans font-semibold text-sky-600">
                          {prob}% precipitation chance
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Apple Weather Style Temp Range Bar */}
                  <div className="hidden md:flex items-center gap-3 w-48 flex-shrink-0">
                    <span className="text-xs font-mono font-bold text-neutral-400 text-right w-8">
                      {minTemp.toFixed(0)}°
                    </span>
                    <div className="relative flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                      <div 
                        className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-400"
                        style={{
                          left: `${minPercent}%`,
                          width: `${Math.max(barWidth, 4)}%` // minimum 4% width for visibility
                        }}
                      />
                    </div>
                    <span className="text-xs font-mono font-bold text-neutral-700 text-left w-8">
                      {maxTemp.toFixed(0)}°
                    </span>
                  </div>

                  {/* Mobile Compact Temps */}
                  <div className="md:hidden flex items-center gap-2 text-sm font-semibold">
                    <span className="text-neutral-400">{minTemp.toFixed(0)}°</span>
                    <span className="text-neutral-300">/</span>
                    <span className="text-neutral-800">{maxTemp.toFixed(0)}°</span>
                  </div>

                  {/* Chevron Toggle */}
                  <div className="text-neutral-400 flex-shrink-0">
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-indigo-500" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {/* Expanded details container */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden border-t border-neutral-100/50 bg-neutral-50/30"
                    >
                      <div className="px-5 pb-5 pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-sans">
                        {/* Precipitation Probability */}
                        <div className="bg-white p-3 rounded-xl border border-neutral-100 shadow-3xs flex items-center gap-2.5">
                          <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                            <Droplets className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="block text-[10px] text-neutral-400 uppercase font-mono tracking-wider">Rain Prob.</span>
                            <span className="font-bold text-neutral-700">{daily.precipitation_probability_max[idx]}%</span>
                          </div>
                        </div>

                        {/* Max Wind */}
                        <div className="bg-white p-3 rounded-xl border border-neutral-100 shadow-3xs flex items-center gap-2.5">
                          <div className="p-1.5 bg-slate-50 text-slate-600 rounded-lg">
                            <Wind className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="block text-[10px] text-neutral-400 uppercase font-mono tracking-wider">Max Wind</span>
                            <span className="font-bold text-neutral-700">{daily.wind_speed_10m_max[idx].toFixed(1)} km/h</span>
                          </div>
                        </div>

                        {/* Max UV Index */}
                        <div className="bg-white p-3 rounded-xl border border-neutral-100 shadow-3xs flex items-center gap-2.5">
                          <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
                            <SunMedium className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="block text-[10px] text-neutral-400 uppercase font-mono tracking-wider">Max UV</span>
                            <span className="font-bold text-neutral-700">{daily.uv_index_max[idx].toFixed(1)}</span>
                          </div>
                        </div>

                        {/* Sun Schedule */}
                        <div className="bg-white p-3 rounded-xl border border-neutral-100 shadow-3xs flex flex-col justify-center gap-1">
                          <div className="flex items-center gap-2 text-neutral-600">
                            <Sunrise className="w-3.5 h-3.5 text-amber-500" />
                            <span>Rise: <strong className="text-neutral-700">{formatTime(daily.sunrise[idx])}</strong></span>
                          </div>
                          <div className="flex items-center gap-2 text-neutral-600">
                            <Sunset className="w-3.5 h-3.5 text-indigo-500" />
                            <span>Set: <strong className="text-neutral-700">{formatTime(daily.sunset[idx])}</strong></span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
