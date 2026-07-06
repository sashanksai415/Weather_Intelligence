import { TravelAdviceData, WeatherResponse } from '../types';

export interface WeatherCondition {
  label: string;
  iconName: string;
  bgGradient: string;
  textColor: string;
}

export function getWeatherCondition(code: number, isDay: boolean = true): WeatherCondition {
  // WMO Weather interpretation codes (WW)
  // https://open-meteo.com/en/docs
  switch (code) {
    case 0:
      return {
        label: 'Clear Sky',
        iconName: isDay ? 'Sun' : 'Moon',
        bgGradient: isDay 
          ? 'from-amber-50 to-orange-100 border-amber-200' 
          : 'from-slate-900 to-indigo-950 border-indigo-900',
        textColor: isDay ? 'text-amber-800' : 'text-indigo-200',
      };
    case 1:
      return {
        label: 'Mainly Clear',
        iconName: isDay ? 'CloudSun' : 'CloudMoon',
        bgGradient: isDay 
          ? 'from-sky-50 to-amber-50 border-sky-100' 
          : 'from-slate-800 to-slate-950 border-slate-700',
        textColor: isDay ? 'text-sky-800' : 'text-slate-300',
      };
    case 2:
      return {
        label: 'Partly Cloudy',
        iconName: isDay ? 'CloudSun' : 'CloudMoon',
        bgGradient: isDay 
          ? 'from-slate-50 to-blue-50 border-slate-200' 
          : 'from-slate-800 to-slate-900 border-slate-700',
        textColor: isDay ? 'text-slate-800' : 'text-slate-300',
      };
    case 3:
      return {
        label: 'Overcast',
        iconName: 'Cloud',
        bgGradient: 'from-zinc-100 to-zinc-200 border-zinc-300',
        textColor: 'text-zinc-800',
      };
    case 45:
    case 48:
      return {
        label: code === 45 ? 'Foggy' : 'Depositing Rime Fog',
        iconName: 'CloudFog',
        bgGradient: 'from-slate-100 to-zinc-200 border-zinc-300',
        textColor: 'text-slate-700',
      };
    case 51:
    case 53:
    case 55:
      return {
        label: code === 51 ? 'Light Drizzle' : code === 53 ? 'Moderate Drizzle' : 'Dense Drizzle',
        iconName: 'CloudDrizzle',
        bgGradient: 'from-blue-50 to-slate-100 border-blue-100',
        textColor: 'text-blue-800',
      };
    case 56:
    case 57:
      return {
        label: 'Freezing Drizzle',
        iconName: 'CloudSnow',
        bgGradient: 'from-blue-100 to-zinc-100 border-blue-200',
        textColor: 'text-blue-900',
      };
    case 61:
      return {
        label: 'Light Rain',
        iconName: 'CloudRain',
        bgGradient: 'from-blue-50 to-blue-100 border-blue-200',
        textColor: 'text-blue-800',
      };
    case 63:
      return {
        label: 'Moderate Rain',
        iconName: 'CloudRain',
        bgGradient: 'from-blue-100 to-sky-200 border-blue-300',
        textColor: 'text-blue-950',
      };
    case 65:
      return {
        label: 'Heavy Rain',
        iconName: 'CloudRain',
        bgGradient: 'from-blue-200 to-indigo-200 border-blue-400',
        textColor: 'text-indigo-950',
      };
    case 66:
    case 67:
      return {
        label: 'Freezing Rain',
        iconName: 'CloudSnow',
        bgGradient: 'from-slate-200 to-blue-200 border-blue-300',
        textColor: 'text-blue-950',
      };
    case 71:
      return {
        label: 'Light Snowfall',
        iconName: 'CloudSnow',
        bgGradient: 'from-blue-50 to-zinc-50 border-blue-100',
        textColor: 'text-slate-700',
      };
    case 73:
      return {
        label: 'Moderate Snowfall',
        iconName: 'CloudSnow',
        bgGradient: 'from-blue-100 to-slate-100 border-blue-200',
        textColor: 'text-slate-800',
      };
    case 75:
      return {
        label: 'Heavy Snowfall',
        iconName: 'CloudSnow',
        bgGradient: 'from-blue-100 to-indigo-100 border-blue-300',
        textColor: 'text-slate-900',
      };
    case 77:
      return {
        label: 'Snow Grains',
        iconName: 'CloudSnow',
        bgGradient: 'from-slate-100 to-zinc-100 border-slate-200',
        textColor: 'text-slate-800',
      };
    case 80:
    case 81:
    case 82:
      return {
        label: 'Rain Showers',
        iconName: 'CloudRain',
        bgGradient: 'from-sky-100 to-indigo-100 border-sky-300',
        textColor: 'text-indigo-900',
      };
    case 85:
    case 86:
      return {
        label: 'Snow Showers',
        iconName: 'CloudSnow',
        bgGradient: 'from-sky-50 to-indigo-50 border-sky-200',
        textColor: 'text-indigo-950',
      };
    case 95:
      return {
        label: 'Thunderstorm',
        iconName: 'CloudLightning',
        bgGradient: 'from-slate-300 to-zinc-400 border-slate-500',
        textColor: 'text-slate-950',
      };
    case 96:
    case 99:
      return {
        label: 'Thunderstorm with Hail',
        iconName: 'CloudLightning',
        bgGradient: 'from-slate-400 to-neutral-500 border-slate-600',
        textColor: 'text-neutral-950',
      };
    default:
      return {
        label: 'Unknown Weather',
        iconName: 'HelpCircle',
        bgGradient: 'from-zinc-50 to-zinc-100 border-zinc-200',
        textColor: 'text-zinc-800',
      };
  }
}

export function generateTravelAdvice(weather: WeatherResponse): TravelAdviceData {
  const daily = weather.daily;
  const current = weather.current;

  // Compile overall statistics for the 7 days
  const tempsMax = daily.temperature_2m_max;
  const tempsMin = daily.temperature_2m_min;
  const precProbs = daily.precipitation_probability_max;
  const precSums = daily.precipitation_sum;
  const uvMaxs = daily.uv_index_max;
  const windsMax = daily.wind_speed_10m_max;
  const codes = daily.weather_code;

  const avgMaxTemp = tempsMax.reduce((sum, val) => sum + val, 0) / tempsMax.length;
  const absoluteMaxTemp = Math.max(...tempsMax);
  const absoluteMinTemp = Math.min(...tempsMin);
  const maxRainProb = Math.max(...precProbs);
  const totalRainSum = precSums.reduce((sum, val) => sum + val, 0);
  const maxUV = Math.max(...uvMaxs);
  const maxWind = Math.max(...windsMax);

  // Initialize recommendation structures
  const packingList = new Set<string>();
  const recommendedActivities = new Set<string>();
  const restrictedActivities = new Set<string>();
  const tips = new Set<string>();
  let alertLevel: 'normal' | 'caution' | 'warning' = 'normal';

  // Core packing logic based on temperature segments
  if (absoluteMaxTemp >= 30) {
    packingList.add('Lightweight, loose linen or cotton clothing');
    packingList.add('Breathable sandals or light sneakers');
    packingList.add('Wide-brimmed sun hat or cap');
    packingList.add('High protection sunscreen (SPF 50+)');
    packingList.add('Polarized sunglasses');
    packingList.add('Reusable insulated water bottle');
    packingList.add('Swimwear & beach towel');
  } else if (absoluteMaxTemp >= 22) {
    packingList.add('T-shirts, shorts, and light trousers');
    packingList.add('Comfortable walking shoes');
    packingList.add('Sunglasses');
    packingList.add('Sunscreen');
    packingList.add('Light sweater or cardigan for cooler evenings');
  } else if (absoluteMaxTemp >= 14) {
    packingList.add('Long-sleeve shirts and light sweaters');
    packingList.add('Comfortable jeans or chinos');
    packingList.add('Light jacket or trench coat');
    packingList.add('Versatile layering garments');
    packingList.add('Supportive sneakers or casual boots');
  } else if (absoluteMaxTemp >= 5) {
    packingList.add('Medium-weight coat or puffer jacket');
    packingList.add('Cozy woolen sweaters or fleece pullovers');
    packingList.add('Thermal underwear / base layers');
    packingList.add('Scarf, light gloves, and a beanie');
    packingList.add('Warm socks & sturdy insulated boots');
  } else {
    // Cold / Freezing (< 5°C)
    packingList.add('Heavy winter parka or thermal down coat');
    packingList.add('Premium thermal base layers (tops & bottoms)');
    packingList.add('Fleece or heavy wool sweaters');
    packingList.add('Thick windproof gloves or mittens');
    packingList.add('Fleece-lined beanie or ear muffs');
    packingList.add('Insulated thermal scarf');
    packingList.add('Thick woolen hiking socks');
    packingList.add('Waterproof, insulated winter boots with good grip');
  }

  // Large day-night temperature fluctuation advice
  const maxFluctuation = Math.max(...tempsMax.map((max, idx) => max - tempsMin[idx]));
  if (maxFluctuation > 12) {
    packingList.add('Versatile layers (zip-ups, cardigans)');
    tips.add('Day-to-night temperature swings are significant. Always carry a versatile layer (like a light jacket or sweater) when heading out for the day.');
  }

  // Precipitation & Water advice
  const rainDaysCount = codes.filter(code => (code >= 51 && code <= 67) || (code >= 80 && code <= 82)).length;
  const snowDaysCount = codes.filter(code => (code >= 71 && code <= 77) || (code >= 85 && code <= 86)).length;
  const stormDaysCount = codes.filter(code => code >= 95 && code <= 99).length;

  if (maxRainProb >= 50 || totalRainSum > 5) {
    packingList.add('Compact, sturdy windproof umbrella');
    packingList.add('Waterproof raincoat or shell jacket');
    packingList.add('Waterproof or quick-dry footwear');
    
    if (totalRainSum > 20) {
      tips.add('Persistent moderate-to-heavy rain is forecasted. Consider carrying a spare pair of socks in your day pack.');
    } else {
      tips.add('Scattered rain is possible. Keeping a travel-friendly umbrella or a packable raincoat handy is highly recommended.');
    }
  }

  if (snowDaysCount > 0) {
    packingList.add('Waterproof winter boots with deep tread');
    packingList.add('Lip balm with moisturizer and wind protection');
    packingList.add('Hand warmers / heat packs');
    tips.add('Snowfall is expected. Watch your step as sidewalks and steps may be icy. Sturdy footwear with solid traction is a must.');
  }

  // UV Index considerations
  if (maxUV >= 6) {
    packingList.add('Broad-spectrum sunscreen (SPF 30+)');
    packingList.add('UV-protection sunglasses');
    tips.add(`UV index is high (reaching up to ${maxUV.toFixed(1)}). Apply sunscreen before heading out, reapply every 2 hours, and try to find shade during peak solar hours (11 AM to 3 PM).`);
  }

  // Wind considerations
  if (maxWind >= 30) {
    packingList.add('Wind-resistant outer shell jacket');
    tips.add('Gusty winds are expected this week. Secure loose belongings, avoid using fragile umbrellas, and be cautious of lightweight headwear blowing away.');
  }

  // Alert Level & Heavy Storm Conditions
  if (stormDaysCount > 0) {
    alertLevel = 'caution';
    recommendedActivities.add('Museums & historical indoor venues');
    recommendedActivities.add('Art gallery touring');
    recommendedActivities.add('Cozy local cafes & bakeries');
    recommendedActivities.add('Shopping malls or department stores');
    
    restrictedActivities.add('Mountain hiking & trail climbs');
    restrictedActivities.add('Open-water boating / water sports');
    restrictedActivities.add('Golfing or outdoor sports tournaments');
    restrictedActivities.add('Beach picnics & sunbathing');
    
    tips.add('Thunderstorms are forecasted. Seek sturdy indoor shelter immediately if you hear thunder, and avoid open outdoor areas or standing under isolated trees.');
  }

  if (maxWind >= 45 || absoluteMinTemp < -10 || absoluteMaxTemp > 38) {
    alertLevel = 'warning';
  } else if (maxRainProb >= 70 || absoluteMinTemp < 0 || absoluteMaxTemp > 33 || maxUV >= 9 || maxWind >= 28) {
    alertLevel = 'caution';
  }

  // Activities Logic
  const isPleasantAndDry = maxRainProb < 40 && absoluteMaxTemp >= 16 && absoluteMaxTemp <= 29 && stormDaysCount === 0;
  const isHotAndDry = maxRainProb < 30 && absoluteMaxTemp >= 30 && stormDaysCount === 0;
  const isVeryCold = absoluteMaxTemp < 6;

  if (isPleasantAndDry) {
    recommendedActivities.add('Outdoor walking & city sightseeing tours');
    recommendedActivities.add('Hiking in local nature reserves');
    recommendedActivities.add('Renting bicycles or taking scenic rides');
    recommendedActivities.add('Picnics in botanical gardens or public parks');
    recommendedActivities.add('Alfresco dining & open-air cafes');
    
    restrictedActivities.add('Staying cooped up indoors all day!');
  } else if (isHotAndDry) {
    recommendedActivities.add('Beach swimming & lounging');
    recommendedActivities.add('Water parks & coastal boat excursions');
    recommendedActivities.add('Early morning walks or evening sunset spots');
    recommendedActivities.add('Indoor museums & shopping centers during peak midday heat');
    
    restrictedActivities.add('Strenuous hiking during midday hours (11 AM - 4 PM)');
    restrictedActivities.add('Long exposure to direct sunlight without shade');
    restrictedActivities.add('Leaving pets or valuables in parked vehicles');
  } else if (isVeryCold) {
    recommendedActivities.add('Visiting historic indoor sites');
    recommendedActivities.add('Art museum exploration');
    recommendedActivities.add('Cozying up by fireplaces in coffee shops');
    recommendedActivities.add('Ice skating rinks (if available)');
    recommendedActivities.add('Indoor cooking classes or local workshops');
    
    restrictedActivities.add('Extended walking tours without multiple warm-up breaks');
    restrictedActivities.add('Camping or long distance trails without professional winter gear');
    restrictedActivities.add('Wearing single layers without thermal insulation');
  } else {
    // Moderate / Rainy / Variable
    recommendedActivities.add('Indoor historical landmarks & cathedrals');
    recommendedActivities.add('Interactive science centers & aquariums');
    recommendedActivities.add('Exploring covered markets & arcades');
    recommendedActivities.add('Attending theater performances or movies');
    recommendedActivities.add('Café hopping and culinary tours');
    
    restrictedActivities.add('Climbing wet/muddy mountain trails');
    restrictedActivities.add('Theme parks with uncovered rides');
    restrictedActivities.add('Outdoor theatrical plays or picnics');
  }

  // Create summary text based on the metrics
  let summary = '';
  if (stormDaysCount > 0) {
    summary = `Expect stormy conditions this week with active thunderstorms on some days. Temperatures will range from ${absoluteMinTemp.toFixed(0)}°C to ${absoluteMaxTemp.toFixed(0)}°C. Raincoats, umbrellas, and indoor-oriented plans are highly advised.`;
  } else if (snowDaysCount > 0) {
    summary = `A wintery week is ahead with snow in the forecast and chilly temperatures dipping down to ${absoluteMinTemp.toFixed(0)}°C. Make sure to pack heavy winter coats, gloves, and reliable insulated footwear. Great for seeing the city under a blanket of snow!`;
  } else if (rainDaysCount >= 4) {
    summary = `A quite wet week is ahead, with rain expected on most days. Temperatures remain mild, ranging from ${absoluteMinTemp.toFixed(0)}°C to ${absoluteMaxTemp.toFixed(0)}°C. Focus on indoor cultural experiences like museums, cozy local bistros, and galleries.`;
  } else if (isHotAndDry) {
    summary = `Glorious hot and sunny weather is expected this week, peaking at ${absoluteMaxTemp.toFixed(0)}°C. Perfect for beaches, swimming, and summer vibes! Keep sunscreen, sunglasses, and water at the top of your packing list.`;
  } else if (isPleasantAndDry) {
    summary = `Absolutely beautiful weather is forecasted this week! Expect pleasant, mild, and dry conditions with comfortable highs averaging around ${avgMaxTemp.toFixed(0)}°C. It is the ultimate week for outdoor exploration, walking tours, and dining outside.`;
  } else if (isVeryCold) {
    summary = `A very cold, crisp week lies ahead, with temperatures staying below ${absoluteMaxTemp.toFixed(0)}°C and dipping as low as ${absoluteMinTemp.toFixed(0)}°C. Dress in multiple warm thermal layers to comfortably enjoy winter-themed city walking or indoor sightseeing.`;
  } else {
    summary = `Expect variable weather this week with a mix of cloudy days, sunny intervals, and a ${maxRainProb}% chance of light rain. High temperatures will top out around ${absoluteMaxTemp.toFixed(0)}°C, with overnight lows near ${absoluteMinTemp.toFixed(0)}°C. Layering up is your best strategy.`;
  }

  return {
    summary,
    packingList: Array.from(packingList),
    recommendedActivities: Array.from(recommendedActivities),
    restrictedActivities: Array.from(restrictedActivities),
    tips: Array.from(tips),
    alertLevel,
  };
}

export function formatDayName(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatTime(timeStr: string): string {
  const date = new Date(timeStr);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export function getWindDirection(deg: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(deg / 22.5) % 16;
  return directions[index];
}
