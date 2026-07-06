import { useState } from 'react';
import { 
  Briefcase, 
  Compass, 
  Ban, 
  Lightbulb, 
  AlertTriangle, 
  CheckCircle2, 
  AlertCircle, 
  Check, 
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';
import { WeatherResponse } from '../types';
import { generateTravelAdvice } from '../utils/weatherUtils';

interface TravelAdviceProps {
  weather: WeatherResponse;
}

export default function TravelAdvice({ weather }: TravelAdviceProps) {
  const advice = generateTravelAdvice(weather);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const togglePackingItem = (item: string) => {
    setCheckedItems(prev => ({
      ...prev,
      [item]: !prev[item]
    }));
  };

  // Helper to get alert level styling
  const getAlertBannerDetails = (level: 'normal' | 'caution' | 'warning') => {
    switch (level) {
      case 'warning':
        return {
          containerClass: 'bg-red-50 border-red-200 text-red-900',
          icon: <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />,
          title: 'Weather Warning',
          sub: 'Severe weather conditions forecasted. Please adjust travel schedules and exercise extreme care.',
        };
      case 'caution':
        return {
          containerClass: 'bg-amber-50 border-amber-200 text-amber-900',
          icon: <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />,
          title: 'Weather Advisory',
          sub: 'Variable or inclement conditions ahead. Review recommendations to ensure a safe and comfortable trip.',
        };
      default:
        return {
          containerClass: 'bg-indigo-50/50 border-indigo-100 text-indigo-900',
          icon: <Sparkles className="w-5 h-5 text-indigo-600 flex-shrink-0" />,
          title: 'Ideal Conditions',
          sub: 'Favorable travel conditions overall. Perfect for outdoor sightseeing and exploration!',
        };
    }
  };

  const alertDetails = getAlertBannerDetails(advice.alertLevel);

  return (
    <motion.section 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="w-full max-w-3xl mx-auto px-4 mb-12"
      id="travel-advice-section"
    >
      <div className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs overflow-hidden relative">
        <h3 className="font-sans font-bold text-lg text-neutral-800 mb-5 tracking-tight">
          Practical Travel & Packing Advisor
        </h3>

        {/* Dynamic Weather Summary and Warning Flag */}
        <div className={`p-4 border rounded-2xl flex gap-3.5 items-start mb-6 ${alertDetails.containerClass}`}>
          {alertDetails.icon}
          <div>
            <h4 className="font-sans font-bold text-sm tracking-tight">
              {alertDetails.title}
            </h4>
            <p className="text-xs text-neutral-600 mt-0.5 font-sans leading-relaxed">
              {advice.summary}
            </p>
            <p className="text-[10px] text-neutral-500 font-sans mt-1 font-medium">
              {alertDetails.sub}
            </p>
          </div>
        </div>

        {/* Packing List & Activities Split */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Packing Checklist */}
          <div className="bg-neutral-50/40 border border-neutral-100 p-5 rounded-2xl">
            <h4 className="font-sans font-bold text-sm text-neutral-800 mb-4 flex items-center gap-2">
              <Briefcase className="w-4.5 h-4.5 text-indigo-500" />
              <span>Interactive Packing List</span>
            </h4>
            <p className="text-xs text-neutral-400 mb-3 font-sans">
              Tap items to cross them off your checklist as you pack:
            </p>
            <ul className="flex flex-col gap-2.5">
              {advice.packingList.map((item) => {
                const isChecked = !!checkedItems[item];
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => togglePackingItem(item)}
                      className="w-full text-left flex items-start gap-3 group focus:outline-none"
                    >
                      <div className={`w-4 h-4 rounded mt-0.5 border flex items-center justify-center transition ${
                        isChecked 
                          ? 'bg-indigo-600 border-indigo-600 text-white' 
                          : 'bg-white border-neutral-300 group-hover:border-indigo-400'
                      }`}>
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className={`text-xs font-sans leading-tight transition ${
                        isChecked 
                          ? 'text-neutral-400 line-through decoration-neutral-300' 
                          : 'text-neutral-700'
                      }`}>
                        {item}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Activities & Outing Advice */}
          <div className="flex flex-col gap-5">
            
            {/* Recommended Activities */}
            <div className="bg-emerald-50/20 border border-emerald-100/40 p-4 rounded-2xl">
              <h4 className="font-sans font-bold text-sm text-neutral-800 mb-3 flex items-center gap-2">
                <Compass className="w-4.5 h-4.5 text-emerald-600" />
                <span className="text-emerald-900">Recommended Activities</span>
              </h4>
              <ul className="flex flex-col gap-2">
                {advice.recommendedActivities.map((activity) => (
                  <li key={activity} className="flex gap-2 items-start text-xs font-sans text-neutral-600 leading-snug">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span>{activity}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Restricted Activities */}
            {advice.restrictedActivities.length > 0 && (
              <div className="bg-rose-50/20 border border-rose-100/40 p-4 rounded-2xl">
                <h4 className="font-sans font-bold text-sm text-neutral-800 mb-3 flex items-center gap-2">
                  <Ban className="w-4.5 h-4.5 text-rose-600" />
                  <span className="text-rose-900">Activities to Limit / Postpone</span>
                </h4>
                <ul className="flex flex-col gap-2">
                  {advice.restrictedActivities.map((activity) => (
                    <li key={activity} className="flex gap-2 items-start text-xs font-sans text-neutral-600 leading-snug">
                      <div className="w-1.5 h-1.5 rounded-full bg-rose-400 flex-shrink-0 mt-1.5" />
                      <span>{activity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        </div>

        {/* Helpful Tips Bottom Banner */}
        {advice.tips.length > 0 && (
          <div className="mt-6 pt-5 border-t border-neutral-100">
            <h4 className="font-sans font-bold text-sm text-neutral-800 mb-3 flex items-center gap-2">
              <Lightbulb className="w-4.5 h-4.5 text-amber-500" />
              <span>Traveler Safety & Convenience Tips</span>
            </h4>
            <div className="flex flex-col gap-2.5">
              {advice.tips.map((tip, idx) => (
                <div key={idx} className="bg-amber-50/30 p-3 rounded-xl border border-amber-100/20 text-xs font-sans text-neutral-600 leading-relaxed">
                  {tip}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </motion.section>
  );
}
