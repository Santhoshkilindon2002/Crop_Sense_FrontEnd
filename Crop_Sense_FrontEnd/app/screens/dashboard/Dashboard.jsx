import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  cropSeasonData,
  marketPrices,
  farmingAlerts,
  soilData,
  getWeatherLabel,
  getDayName,
} from "./cropData";

/* ─── animation variants ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};
const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const scaleIn = {
  hidden: { opacity: 0, scale: 0.88 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.45, ease: "easeOut" } },
};

/* ─── colour palette ─── */
const C = {
  green: "#2d6a4f",
  greenLt: "#52b788",
  greenBg: "rgba(45,106,79,0.10)",
  amber: "#e9742b",
  amberBg: "rgba(233,116,43,0.12)",
  sky: "#0ea5e9",
  skyBg: "rgba(14,165,233,0.12)",
  violet: "#7c3aed",
  violetBg: "rgba(124,58,237,0.12)",
  red: "#dc2626",
  bg: "#f0f4f0",
  card: "#ffffff",
  border: "#d4e6d9",
  text: "#1a2e22",
  muted: "#6b7f72",
};

/* ─── reusable components ─── */
const Card = ({ children, style = {}, className = "" }) => (
  <div
    className={className}
    style={{
      background: C.card,
      borderRadius: 18,
      border: `1px solid ${C.border}`,
      padding: "20px 22px",
      boxShadow: "0 2px 16px rgba(45,106,79,0.07)",
      ...style,
    }}
  >
    {children}
  </div>
);

const SectionTitle = ({ icon, title, sub }) => (
  <div style={{ marginBottom: 16 }}>
    <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.text, display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ fontSize: 20 }}>{icon}</span>{title}
    </h2>
    {sub && <p style={{ margin: "2px 0 0 28px", fontSize: 12, color: C.muted }}>{sub}</p>}
  </div>
);

const StatPill = ({ label, value, icon, color = C.green, bg }) => (
  <motion.div
    variants={scaleIn}
    style={{
      display: "flex",
      alignItems: "center",
      gap: 10,
      background: bg || `${color}18`,
      borderRadius: 14,
      padding: "12px 16px",
      border: `1px solid ${color}30`,
      flex: "1 1 140px",
    }}
  >
    <span style={{ fontSize: 26 }}>{icon}</span>
    <div>
      <p style={{ margin: 0, fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</p>
      <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color }}>{value}</p>
    </div>
  </motion.div>
);

const RadialGauge = ({ value, max, label, color }) => {
  const pct = Math.min(value / max, 1);
  const r = 28;
  const circ = 2 * Math.PI * r;
  const dash = pct * circ;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <svg width={72} height={72} viewBox="0 0 72 72">
        <circle cx={36} cy={36} r={r} fill="none" stroke={`${color}20`} strokeWidth={7} />
        <motion.circle
          cx={36} cy={36} r={r} fill="none"
          stroke={color} strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={`${circ}`}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          style={{ transformOrigin: "50% 50%", transform: "rotate(-90deg)" }}
        />
        <text x={36} y={40} textAnchor="middle" fontSize={13} fontWeight={800} fill={color}>{value}</text>
      </svg>
      <p style={{ margin: 0, fontSize: 11, color: C.muted, textAlign: "center", fontWeight: 600 }}>{label}</p>
    </div>
  );
};

/* ─── main component ─── */
export const Dashboard = () => {
  const [weather, setWeather] = useState(null);
  const [weatherToday, setWeatherToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState("Fetching location…");
  const [time, setTime] = useState(new Date());
  const [activeTab, setActiveTab] = useState("overview"); // overview | soil | market

  const month = new Date().getMonth() + 1;
  const season = cropSeasonData[month];

  /* clock */
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  /* weather */
  const getWeather = async (lat, lng) => {
    try {
      const [wRes, gRes] = await Promise.all([
        fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
          `&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum,uv_index_max` +
          `&hourly=relativehumidity_2m,soil_moisture_0_1cm` +
          `&current_weather=true&timezone=auto`
        ),
        fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`),
      ]);
      const data = await wRes.json();
      const gData = await gRes.json();
      setWeather(data);
      setWeatherToday(data.current_weather);
      const addr = gData.address;
      setLocation(`${addr.village || addr.town || addr.city || "Your Farm"}, ${addr.state || ""}`);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => getWeather(coords.latitude, coords.longitude),
        () => { setLoading(false); setLocation("Location unavailable"); }
      );
    }
  }, []);

  const searchGoogle = (query) => {
    window.open(`https://www.google.com/search?q=${query}`, "_blank");
  };

  /* derived weather */
  const todayCode = weatherToday?.weathercode ?? 0;
  const weatherInfo = getWeatherLabel(todayCode);
  const humidity = weather?.hourly?.relativehumidity_2m?.[new Date().getHours()] ?? "—";
  const soilMoisture = weather?.hourly?.soil_moisture_0_1cm?.[new Date().getHours()];
  const uvIndex = weather?.daily?.uv_index_max?.[0] ?? "—";
  const rainfall = weather?.daily?.precipitation_sum?.[0] ?? "—";

  const priorityColor = { high: C.red, medium: C.amber, low: C.green };
  const priorityBg = { high: "#dc262612", medium: C.amberBg, low: C.greenBg };

  /* ── layout ── */
  return (
    <div
      style={{
        minHeight: "100vh",
        background: C.bg,
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        color: C.text,
        padding: "0 0 40px",
      }}
    >
      {/* ── HEADER ── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          background: `linear-gradient(135deg, ${C.green} 0%, #1b4332 100%)`,
          padding: "18px 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          boxShadow: "0 4px 24px rgba(45,106,79,0.25)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            style={{ fontSize: 36 }}
          >🌿</motion.div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#fff", letterSpacing: -0.5 }}>
              CropSense Dashboard
            </h1>
            <p style={{ margin: 0, fontSize: 12, color: "#a7f3d0", marginTop: 2 }}>📍 {location}</p>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#fff", letterSpacing: "0.05em" }}>
            {time.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </p>
          <p style={{ margin: 0, fontSize: 12, color: "#a7f3d0" }}>
            {time.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      </motion.div>

      {/* ── TABS ── */}
      <div style={{ display: "flex", gap: 6, padding: "18px 24px 0", flexWrap: "wrap" }}>
        {[
          { id: "overview", label: "🌾 Overview" },
          { id: "soil", label: "🧪 Soil Health" },
          { id: "market", label: "📈 Market Prices" },
        ].map((tab) => (
          <motion.button
            key={tab.id}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "8px 18px",
              borderRadius: 30,
              border: "none",
              cursor: "pointer",
              fontWeight: 700,
              fontSize: 13,
              background: activeTab === tab.id ? C.green : "#e4ede6",
              color: activeTab === tab.id ? "#fff" : C.muted,
              boxShadow: activeTab === tab.id ? "0 2px 12px rgba(45,106,79,0.25)" : "none",
              transition: "all 0.2s",
            }}
          >
            {tab.label}
          </motion.button>
        ))}
      </div>
      <button onClick={() => searchGoogle("crop disease rice")}>
        Search Google
      </button>
      <div style={{ padding: "16px 24px" }}>
        <AnimatePresence mode="wait">

          {/* ═══════════ OVERVIEW TAB ═══════════ */}
          {activeTab === "overview" && (
            <motion.div key="overview" variants={staggerContainer} initial="hidden" animate="show" exit={{ opacity: 0 }}>

              {/* Row 1 – Current Weather Hero + Season Crops */}
              <div style={{ display: "flex", gap: 16, marginBottom: 16, flexWrap: "wrap" }}>

                {/* Weather Hero */}
                <motion.div variants={fadeUp} style={{ flex: "1 1 300px" }}>
                  <div
                    style={{
                      borderRadius: 24,
                      background: weatherInfo.gradient,
                      color: "#fff",
                      boxShadow: "0 8px 40px rgba(0,0,0,0.18)",
                      position: "relative",
                      overflow: "hidden",
                      minHeight: 220,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    {/* Animated background blobs */}
                    <motion.div
                      animate={{ scale: [1, 1.18, 1], x: [0, 10, 0], y: [0, -8, 0] }}
                      transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
                      style={{
                        position: "absolute", width: 200, height: 200,
                        borderRadius: "50%", background: "rgba(255,255,255,0.10)",
                        top: -60, right: -60, pointerEvents: "none",
                      }}
                    />
                    <motion.div
                      animate={{ scale: [1, 1.12, 1], x: [0, -8, 0], y: [0, 10, 0] }}
                      transition={{ repeat: Infinity, duration: 9, ease: "easeInOut", delay: 2 }}
                      style={{
                        position: "absolute", width: 130, height: 130,
                        borderRadius: "50%", background: "rgba(255,255,255,0.07)",
                        bottom: -40, left: -30, pointerEvents: "none",
                      }}
                    />

                    {/* Top section */}
                    <div style={{ padding: "22px 24px 0" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <p style={{ margin: 0, fontSize: 11, fontWeight: 700, opacity: 0.75, textTransform: "uppercase", letterSpacing: 1.5 }}>
                            📍 Current Weather
                          </p>
                          {loading ? (
                            <motion.p
                              animate={{ opacity: [0.5, 1, 0.5] }}
                              transition={{ repeat: Infinity, duration: 1.4 }}
                              style={{ margin: "10px 0 0", fontSize: 18, fontWeight: 700 }}
                            >
                              Fetching weather…
                            </motion.p>
                          ) : (
                            <div style={{ display: "flex", alignItems: "flex-start", gap: 4, marginTop: 6 }}>
                              <span style={{ fontSize: 64, fontWeight: 900, lineHeight: 1, letterSpacing: -2 }}>
                                {weatherToday ? Math.round(weatherToday.temperature) : "—"}
                              </span>
                              <span style={{ fontSize: 24, fontWeight: 700, marginTop: 10 }}>°C</span>
                            </div>
                          )}
                          {!loading && (
                            <p style={{ margin: "4px 0 0", fontSize: 15, fontWeight: 600, opacity: 0.92 }}>
                              {weatherInfo.label}
                            </p>
                          )}
                        </div>
                        {/* Pulsing weather icon */}
                        <motion.div
                          animate={{ scale: [1, 1.12, 1], rotate: [0, 5, -5, 0] }}
                          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                          style={{ fontSize: 70, lineHeight: 1, filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.2))" }}
                        >
                          {weatherInfo.icon}
                        </motion.div>
                      </div>
                    </div>

                    {/* Divider */}
                    <div style={{ margin: "16px 24px 0", height: 1, background: "rgba(255,255,255,0.25)" }} />

                    {/* Bottom stat chips */}
                    <div style={{ display: "flex", gap: 8, padding: "14px 24px 22px", flexWrap: "wrap" }}>
                      {[
                        { icon: "💨", label: "Wind", value: `${weatherToday?.windspeed ?? "—"} km/h` },
                        { icon: "💧", label: "Humidity", value: `${humidity}%` },
                        { icon: "🌧️", label: "Rainfall", value: `${rainfall} mm` },
                        { icon: "☀️", label: "UV Index", value: `${uvIndex}` },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          style={{
                            flex: "1 1 70px",
                            background: "rgba(255,255,255,0.18)",
                            backdropFilter: "blur(8px)",
                            borderRadius: 12,
                            padding: "8px 10px",
                            border: "1px solid rgba(255,255,255,0.28)",
                            textAlign: "center",
                          }}
                        >
                          <p style={{ margin: 0, fontSize: 16 }}>{stat.icon}</p>
                          <p style={{ margin: "2px 0 0", fontSize: 12, fontWeight: 800 }}>{stat.value}</p>
                          <p style={{ margin: 0, fontSize: 10, opacity: 0.75, fontWeight: 600 }}>{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Season Crop Recommendations */}
                <motion.div variants={fadeUp} style={{ flex: "1 1 300px" }}>
                  <Card style={{ height: "100%", boxSizing: "border-box" }}>
                    <SectionTitle icon={season.icon} title={`${season.season} Season`} sub={`Best crops to sow this month (April)`} />
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {season.crops.map((crop, i) => (
                        <motion.span
                          key={crop}
                          initial={{ opacity: 0, scale: 0.7 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.07 }}
                          whileHover={{ scale: 1.08, background: C.green, color: "#fff" }}
                          style={{
                            padding: "6px 14px",
                            borderRadius: 30,
                            fontSize: 13,
                            fontWeight: 700,
                            background: C.greenBg,
                            color: C.green,
                            border: `1px solid ${C.border}`,
                            cursor: "default",
                            transition: "all 0.18s",
                            display: "inline-block",
                          }}
                        >
                          🌱 {crop}
                        </motion.span>
                      ))}
                    </div>
                    <div style={{
                      marginTop: 14, padding: "10px 14px",
                      background: C.amberBg, borderRadius: 12,
                      border: `1px solid ${C.amber}30`,
                    }}>
                      <p style={{ margin: 0, fontSize: 12, color: C.amber, fontWeight: 600 }}>
                        💡 Pro Tip: Zaid crops like watermelon and muskmelon thrive with consistent irrigation in April heat.
                      </p>
                    </div>
                  </Card>
                </motion.div>
              </div>

              {/* Row 2 – Quick Stats Pills */}
              <motion.div variants={fadeUp} style={{ marginBottom: 16 }}>
                <Card>
                  <SectionTitle icon="📊" title="Live Farm Stats" sub="Real-time environmental readings" />
                  <motion.div
                    variants={staggerContainer}
                    initial="hidden" animate="show"
                    style={{ display: "flex", flexWrap: "wrap", gap: 10 }}
                  >
                    <StatPill icon="🌡️" label="Temperature" value={weatherToday ? `${Math.round(weatherToday.temperature)}°C` : "—"} color={C.amber} />
                    <StatPill icon="💧" label="Humidity" value={`${humidity}%`} color={C.sky} />
                    <StatPill icon="🌱" label="Soil Moisture" value={soilMoisture != null ? `${(soilMoisture * 100).toFixed(0)}%` : "—"} color={C.green} />
                    <StatPill icon="☀️" label="UV Index" value={uvIndex} color={C.violet} />
                    <StatPill icon="💨" label="Wind Speed" value={weatherToday ? `${weatherToday.windspeed} km/h` : "—"} color={C.sky} />
                    <StatPill icon="🌧️" label="Rainfall Today" value={`${rainfall} mm`} color={C.sky} />
                  </motion.div>
                </Card>
              </motion.div>

              {/* Row 3 – 7-Day Forecast */}
              <motion.div variants={fadeUp} style={{ marginBottom: 16 }}>
                <Card>
                  <SectionTitle icon="📅" title="7-Day Forecast" sub="Plan your field operations ahead" />
                  {loading ? (
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.4 }}
                      style={{ textAlign: "center", padding: "20px 0", color: C.muted }}>
                      Loading forecast…
                    </motion.div>
                  ) : (
                    <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 6 }}>
                      {weather?.daily?.time.map((date, i) => {
                        const info = getWeatherLabel(weather.daily.weathercode[i]);
                        const isToday = i === 0;
                        return (
                          <motion.div
                            key={date}
                            variants={scaleIn}
                            whileHover={{ y: -4, boxShadow: "0 8px 24px rgba(45,106,79,0.18)" }}
                            style={{
                              minWidth: 86,
                              borderRadius: 16,
                              padding: "14px 10px",
                              textAlign: "center",
                              border: `1px solid ${isToday ? C.green : C.border}`,
                              background: isToday ? C.greenBg : "#f8fbf8",
                              flexShrink: 0,
                              cursor: "default",
                              transition: "box-shadow 0.2s",
                            }}
                          >
                            <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 700, color: isToday ? C.green : C.muted, textTransform: "uppercase" }}>
                              {getDayName(date)}
                            </p>
                            <p style={{ margin: "0 0 6px", fontSize: 26 }}>{info.icon}</p>
                            <p style={{ margin: "0 0 4px", fontSize: 11, color: C.muted, fontWeight: 600 }}>{info.label}</p>
                            <p style={{ margin: 0, fontSize: 12, fontWeight: 800, color: C.text }}>
                              {Math.round(weather.daily.temperature_2m_max[i])}° / {Math.round(weather.daily.temperature_2m_min[i])}°
                            </p>
                            <p style={{ margin: "4px 0 0", fontSize: 11, color: C.sky }}>
                              🌧️ {weather.daily.precipitation_sum[i]} mm
                            </p>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              </motion.div>

              {/* Row 4 – Farming Alerts */}
              <motion.div variants={fadeUp}>
                <Card>
                  <SectionTitle icon="🔔" title="Farm Alerts & Tasks" sub="Action items for today" />
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {farmingAlerts.map((alert, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08 }}
                        whileHover={{ x: 4 }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "12px 16px",
                          borderRadius: 12,
                          background: priorityBg[alert.priority],
                          border: `1px solid ${priorityColor[alert.priority]}25`,
                        }}
                      >
                        <span style={{ fontSize: 22, flexShrink: 0 }}>{alert.icon}</span>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: C.text, flex: 1 }}>{alert.message}</p>
                        <span style={{
                          padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 800,
                          textTransform: "uppercase", letterSpacing: 0.5,
                          background: priorityColor[alert.priority],
                          color: "#fff",
                          flexShrink: 0,
                        }}>
                          {alert.priority}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          )}

          {/* ═══════════ SOIL HEALTH TAB ═══════════ */}
          {activeTab === "soil" && (
            <motion.div key="soil" variants={staggerContainer} initial="hidden" animate="show" exit={{ opacity: 0 }}>

              <motion.div variants={fadeUp} style={{ marginBottom: 16 }}>
                <Card>
                  <SectionTitle icon="🧪" title="Soil Health Report" sub="Indicators for your primary field" />
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "space-around", marginTop: 8 }}>
                    <RadialGauge value={soilData.moisture} max={100} label="Moisture %" color={C.sky} />
                    <RadialGauge value={soilData.ph * 10} max={140} label={`pH ${soilData.ph}`} color={C.green} />
                    <RadialGauge value={soilData.nitrogen} max={80} label="N (kg/ha)" color={C.greenLt} />
                    <RadialGauge value={soilData.phosphorus} max={60} label="P (kg/ha)" color={C.amber} />
                    <RadialGauge value={soilData.potassium} max={300} label="K (kg/ha)" color={C.violet} />
                  </div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp} style={{ marginBottom: 16 }}>
                <Card>
                  <SectionTitle icon="📋" title="Soil Analysis Summary" sub="Actionable insights based on current readings" />
                  {[
                    { label: "Moisture Level", value: `${soilData.moisture}%`, status: "optimal", tip: "Soil moisture is in the ideal range (60–80%). No irrigation needed today.", color: C.green },
                    { label: "Soil pH", value: soilData.ph, status: "optimal", tip: "pH 6.8 is slightly acidic – perfect for most Kharif and Rabi crops.", color: C.green },
                    { label: "Nitrogen (N)", value: `${soilData.nitrogen} kg/ha`, status: "low", tip: "Nitrogen is below optimal. Consider top-dressing with urea (46-0-0).", color: C.amber },
                    { label: "Phosphorus (P)", value: `${soilData.phosphorus} kg/ha`, status: "low", tip: "Apply DAP or SSP to boost P levels before next sowing.", color: C.amber },
                    { label: "Potassium (K)", value: `${soilData.potassium} kg/ha`, status: "good", tip: "K levels are adequate. Maintain with MOP during flowering stage.", color: C.green },
                  ].map((row, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }}
                      style={{
                        display: "flex", alignItems: "flex-start", gap: 14,
                        padding: "12px 0",
                        borderBottom: i < 4 ? `1px solid ${C.border}` : "none",
                      }}
                    >
                      <div style={{
                        width: 10, height: 10, borderRadius: "50%",
                        background: row.color, flexShrink: 0, marginTop: 4,
                      }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>{row.label}</p>
                          <span style={{
                            padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700,
                            background: `${row.color}18`, color: row.color,
                          }}>{row.value}</span>
                        </div>
                        <p style={{ margin: "3px 0 0", fontSize: 12, color: C.muted }}>{row.tip}</p>
                      </div>
                    </motion.div>
                  ))}
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card style={{ background: `linear-gradient(135deg, ${C.green}15, ${C.greenLt}10)` }}>
                  <SectionTitle icon="🌾" title="Crop Suitability for Current Soil" />
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                    {[
                      { crop: "Wheat", suit: "Excellent", color: C.green },
                      { crop: "Maize", suit: "Good", color: C.greenLt },
                      { crop: "Soybean", suit: "Good", color: C.greenLt },
                      { crop: "Mustard", suit: "Fair", color: C.amber },
                      { crop: "Rice", suit: "Fair", color: C.amber },
                      { crop: "Watermelon", suit: "Excellent", color: C.green },
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        whileHover={{ scale: 1.05 }}
                        style={{
                          padding: "10px 16px", borderRadius: 12, border: `1px solid ${item.color}30`,
                          background: `${item.color}12`, display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                        }}
                      >
                        <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>🌿 {item.crop}</p>
                        <p style={{ margin: 0, fontSize: 11, color: item.color, fontWeight: 700 }}>{item.suit}</p>
                      </motion.div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          )}

          {/* ═══════════ MARKET PRICES TAB ═══════════ */}
          {activeTab === "market" && (
            <motion.div key="market" variants={staggerContainer} initial="hidden" animate="show" exit={{ opacity: 0 }}>

              <motion.div variants={fadeUp} style={{ marginBottom: 16 }}>
                <div style={{
                  background: `linear-gradient(135deg, ${C.violet} 0%, #4f46e5 100%)`,
                  borderRadius: 18, padding: "18px 24px", color: "#fff",
                }}>
                  <p style={{ margin: "0 0 4px", fontSize: 12, opacity: 0.8, textTransform: "uppercase", letterSpacing: 1 }}>Market Intelligence</p>
                  <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800 }}>📈 Mandi Prices Today</h2>
                  <p style={{ margin: 0, fontSize: 12, opacity: 0.75 }}>
                    Indicative MSP & mandi rates · Last updated: {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long" })}
                  </p>
                </div>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card>
                  <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                    {/* Header */}
                    <div style={{
                      display: "grid", gridTemplateColumns: "2fr 1.5fr 1fr 1fr",
                      padding: "8px 12px 12px",
                      fontSize: 11, fontWeight: 800, color: C.muted,
                      textTransform: "uppercase", letterSpacing: 0.5,
                      borderBottom: `2px solid ${C.border}`,
                    }}>
                      <span>Crop</span><span>Price</span><span>Change</span><span>Unit</span>
                    </div>
                    {marketPrices.map((item, i) => (
                      <motion.div
                        key={item.crop}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                        whileHover={{ background: C.greenBg }}
                        style={{
                          display: "grid", gridTemplateColumns: "2fr 1.5fr 1fr 1fr",
                          padding: "14px 12px",
                          borderBottom: i < marketPrices.length - 1 ? `1px solid ${C.border}` : "none",
                          borderRadius: 10,
                          alignItems: "center",
                          transition: "background 0.15s",
                          cursor: "default",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span style={{ fontSize: 22 }}>{item.icon}</span>
                          <span style={{ fontWeight: 700, fontSize: 14, color: C.text }}>{item.crop}</span>
                        </div>
                        <span style={{ fontWeight: 800, fontSize: 16, color: C.text }}>
                          ₹{item.price.toLocaleString("en-IN")}
                        </span>
                        <motion.span
                          animate={item.change !== 0 ? { y: [0, -2, 0] } : {}}
                          transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }}
                          style={{
                            fontWeight: 700, fontSize: 13,
                            color: item.change > 0 ? "#16a34a" : item.change < 0 ? C.red : C.muted,
                          }}
                        >
                          {item.change > 0 ? `▲ +${item.change}%` : item.change < 0 ? `▼ ${item.change}%` : "— 0%"}
                        </motion.span>
                        <span style={{ fontSize: 12, color: C.muted }}>{item.unit}</span>
                      </motion.div>
                    ))}
                  </div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp} style={{ marginTop: 16 }}>
                <Card style={{ background: C.amberBg, border: `1px solid ${C.amber}30` }}>
                  <SectionTitle icon="💡" title="Smart Selling Tips" />
                  {[
                    "Soybean prices are trending up — consider holding stock for another 2 weeks.",
                    "Mustard prices dipped slightly. If storage is available, wait for Apr 20 peak.",
                    "Wheat MSP fixed at ₹2,275/qtl – register on e-NAM portal for direct sales.",
                  ].map((tip, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.1 }}
                      style={{ margin: "0 0 8px", fontSize: 13, color: C.text, paddingLeft: 14, borderLeft: `3px solid ${C.amber}` }}
                    >
                      {tip}
                    </motion.p>
                  ))}
                </Card>
              </motion.div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};