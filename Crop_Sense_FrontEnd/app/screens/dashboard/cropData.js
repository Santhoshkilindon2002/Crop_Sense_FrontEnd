// Crop recommendations by month (Indian agricultural calendar)
export const cropSeasonData = {
  1:  { season: "Rabi", crops: ["Wheat", "Mustard", "Gram", "Peas", "Barley"], icon: "🌾" },
  2:  { season: "Rabi", crops: ["Wheat", "Mustard", "Gram", "Sunflower","Lentils"], icon: "🌾" },
  3:  { season: "Rabi (Harvest)", crops: ["Wheat", "Gram", "Mustard", "Barley"], icon: "🌾" },
  4:  { season: "Zaid (Summer)", crops: ["Watermelon", "Muskmelon", "Cucumber", "Pumpkin", "Bitter Gourd"], icon: "🍉" },
  5:  { season: "Zaid (Summer)", crops: ["Watermelon", "Muskmelon", "Moong", "Groundnut", "Summer Maize"], icon: "🌱" },
  6:  { season: "Kharif (Sowing)", crops: ["Rice", "Maize", "Soybean", "Cotton", "Groundnut"], icon: "🌧️" },
  7:  { season: "Kharif", crops: ["Rice", "Maize", "Soybean", "Sugarcane", "Cotton"], icon: "🌿" },
  8:  { season: "Kharif", crops: ["Rice", "Maize", "Green Gram", "Black Gram", "Jowar"], icon: "🌿" },
  9:  { season: "Kharif (Late)", crops: ["Rice", "Maize", "Sesame", "Soybean", "Arhar"], icon: "🌿" },
  10: { season: "Rabi (Sowing)", crops: ["Wheat", "Mustard", "Gram", "Barley", "Lentils"], icon: "🌾" },
  11: { season: "Rabi", crops: ["Wheat", "Mustard", "Gram", "Peas", "Potato"], icon: "🌾" },
  12: { season: "Rabi", crops: ["Wheat", "Gram", "Mustard", "Cabbage", "Cauliflower"], icon: "❄️" },
};

// Market prices for common crops (₹ per quintal - indicative)
export const marketPrices = [
  { crop: "Wheat",      price: 2275,  change: +1.2,  icon: "🌾", unit: "₹/qtl" },
  { crop: "Rice",       price: 2183,  change: -0.5,  icon: "🍚", unit: "₹/qtl" },
  { crop: "Maize",      price: 1870,  change: +2.1,  icon: "🌽", unit: "₹/qtl" },
  { crop: "Soybean",    price: 4600,  change: +0.8,  icon: "🫘", unit: "₹/qtl" },
  { crop: "Mustard",    price: 5650,  change: -1.3,  icon: "🌿", unit: "₹/qtl" },
  { crop: "Cotton",     price: 6620,  change: +0.3,  icon: "☁️", unit: "₹/qtl" },
  { crop: "Groundnut",  price: 6377,  change: +1.7,  icon: "🥜", unit: "₹/qtl" },
  { crop: "Sugarcane",  price: 315,   change: 0,     icon: "🎋", unit: "₹/qtl" },
];

// Farming tasks / alerts
export const farmingAlerts = [
  { type: "task",    priority: "high",   message: "Apply fertilizer to wheat fields – optimal window this week", icon: "💊" },
  { type: "alert",   priority: "medium", message: "Pest warning: Aphid activity reported in nearby districts", icon: "🐛" },
  { type: "task",    priority: "medium", message: "Irrigation scheduled – check drip system pressure", icon: "💧" },
  { type: "info",    priority: "low",    message: "Government subsidy alert: PM Kisan disbursement due Apr 15", icon: "🏛️" },
  { type: "weather", priority: "high",   message: "Heavy rain expected in 3 days – delay sowing if planned", icon: "⛈️" },
];

// Soil health indicators (mock data – in production, link to IoT sensors)
export const soilData = {
  moisture:    68,   // %
  ph:          6.8,  // pH
  nitrogen:    42,   // kg/ha
  phosphorus:  28,   // kg/ha
  potassium:   195,  // kg/ha
};

export const getWeatherLabel = (code) => {
  if (code === 0) return { label: "Clear Sky", icon: "☀️", gradient: "linear-gradient(135deg, #f6d365 0%, #fda085 100%)" };
  if ([1,2,3].includes(code)) return { label: "Partly Cloudy", icon: "⛅", gradient: "linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)" };
  if ([45,48].includes(code)) return { label: "Foggy", icon: "🌫️", gradient: "linear-gradient(135deg, #c9d6df 0%, #52616b 100%)" };
  if ([51,53,55].includes(code)) return { label: "Drizzle", icon: "🌦️", gradient: "linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)" };
  if ([61,63,65].includes(code)) return { label: "Rainy", icon: "🌧️", gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)" };
  if ([71,73,75].includes(code)) return { label: "Snow", icon: "🌨️", gradient: "linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)" };
  if (code === 95) return { label: "Thunderstorm", icon: "⛈️", gradient: "linear-gradient(135deg, #373b44 0%, #4286f4 100%)" };
  return { label: "Unknown", icon: "🌡️", gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" };
};

export const getDayName = (dateStr) => {
  const d = new Date(dateStr);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return "Today";
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  return d.toLocaleDateString("en-IN", { weekday: "short" });
};
