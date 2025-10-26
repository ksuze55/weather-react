import { useEffect, useState } from "react";
import "./App.css";
import { geocodeCity, getWeather, type WeatherResponse } from "./api";

type Units = "metric" | "imperial";

export default function App() {
  const [input, setInput] = useState("San Francisco");
  const [city, setCity] = useState("San Francisco");
  const [units, setUnits] = useState<Units>("metric");
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadCityWeather(name: string) {
    try {
      setLoading(true);
      setError(null);
      const geo = await geocodeCity(name);
      if (!geo) throw new Error("City not found");
      const data = await getWeather(geo.latitude, geo.longitude, units);
      setCity(geo.name);
      setWeather(data);
    } catch (err: any) {
      setError(err.message || "Failed to load weather");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }

  async function loadMyLocation() {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const data = await getWeather(
            pos.coords.latitude,
            pos.coords.longitude,
            units
          );
          setCity("My Location");
          setWeather(data);
          setError(null);
        } catch (err: any) {
          setError(err.message || "Failed to load geolocation weather");
          setWeather(null);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
  }

  useEffect(() => {
    // initial load + reload on units change
    loadCityWeather(city);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [units]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = input.trim();
    if (q) loadCityWeather(q);
  }

  const tempSuffix = units === "metric" ? "C" : "F";
  const windSuffix = units === "metric" ? "m/s" : "mph";

  return (
    <div className="wrap">
      <header className="top">
        <h1>Weather • Open-Meteo</h1>
        <div className="right">
          <button
            className={units === "metric" ? "chip active" : "chip"}
            onClick={() => setUnits("metric")}
          >
            °C
          </button>
          <button
            className={units === "imperial" ? "chip active" : "chip"}
            onClick={() => setUnits("imperial")}
          >
            °F
          </button>
        </div>
      </header>

      <form className="search" onSubmit={submit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search city (e.g., Tokyo)"
          aria-label="City search"
        />
        <button type="submit">Search</button>
        <button type="button" className="ghost" onClick={loadMyLocation}>
          Use my location
        </button>
      </form>

      {loading && <div className="panel">Loading…</div>}
      {error && <div className="panel error">⚠ {error}</div>}

      {weather && !loading && !error && (
        <>
          <section className="panel current">
            <h2>{city}</h2>
            <p className="big">
              {Math.round(weather.current_weather.temperature)}°{tempSuffix}
            </p>
            <p className="muted">
              Wind {weather.current_weather.windspeed} {windSuffix}
            </p>
            <p className="muted">
              {new Date(weather.current_weather.time).toLocaleString()}
            </p>
          </section>

          {weather.daily && (
            <section className="panel">
              <h3>5-Day Forecast</h3>
              <div className="grid">
                {weather.daily.time.slice(0, 5).map((date, i) => (
                  <article key={date} className="card">
                    <p className="muted">{new Date(date).toDateString()}</p>
                    <p className="big">
                      {Math.round(weather.daily!.temperature_2m_max[i])}° /{" "}
                      {Math.round(weather.daily!.temperature_2m_min[i])}°
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
