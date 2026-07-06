# Aura Weather & Travel Advisor

A clean, modern, and highly polished Weather Intelligence & Travel Advisory application designed to help travelers plan their packing lists and daily itineraries based on real-time atmospheric data.

---

## 🌟 Key Features

- **Dynamic Location Geocoding**: Search for any city worldwide with instant search suggestions and administrative area matching.
- **7-Day Interactive Forecast**: Detailed daily breakdown featuring an intuitive, color-scaled temperature spectrum visualizer (inspired by high-end weather applications).
- **Practical Travel & Packing Advisor**: Generates customized clothing checklists, recommended outdoor activities, and caution alerts based on comprehensive meteorological parameters (including wind, UV index, precipitation, and extreme shifts).
- **Responsive Fluid Layout**: Fully optimized for both desktop views and touch-friendly mobile devices.
- **Client-Side Persistence**: Stores recent searches locally to facilitate fast, repeated access.

---

## 🔌 External APIs Utilized

This application relies entirely on free, high-performance, and privacy-respecting weather and location APIs provided by **Open-Meteo**:

1. **[Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)**  
   Translates search input text into precise coordinates (latitude, longitude, timezone, and country code) to fetch corresponding weather variables.
   
2. **[Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs)**  
   Delivers current weather metrics (apparent temperature, humidity, UV index, wind velocity) and continuous 7-day forecasts containing precipitation probability, daily UV maximums, and sunrise/sunset times.

---

## 🚀 Deployment Instructions

The repository is configured for automated, continuous deployment directly from **GitHub** to **Cloudflare Pages**.

### Cloudflare Pages Configuration Settings:

When setting up or updating your project inside the Cloudflare Pages dashboard, apply the following build configuration:

| Configuration Setting | Value |
| :--- | :--- |
| **Framework Preset** | `Vite` |
| **Build Command** | `npm run build` |
| **Build Output Directory** | `dist` |
| **Root Directory** | `/` (Project Root) |

With this setup, every commit pushed to the primary branch will automatically trigger a fresh, optimized production build and deploy it live to your Cloudflare Pages URL.
