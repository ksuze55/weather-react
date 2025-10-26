export type GeoResult = {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
};

export type GeoResponse = { results?: GeoResult[] };

export type WeatherResponse = {
  current_weather: {
    temperature: number;
    windspeed: number;
    weathercode: number;
    time: string; // ISO datetime
  };
  daily?: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
};

const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

export async function geocodeCity(city: string): Promise<GeoResult | null> {
  const res = await fetch(`${GEO_API}?name=${encodeURIComponent(city)}&count=1`);
  if (!res.ok) throw new Error("Failed to geocode city");
  const data: GeoResponse = await res.json();
  return data.results?.[0] || null;
}

export async function getWeather(
  lat: number,
  lon: number,
  units: "metric" | "imperial"
) {
  const tempUnit = units === "imperial" ? "fahrenheit" : "celsius";
  const windUnit = units === "imperial" ? "mph" : "m/s";
  const url =
    `${WEATHER_API}?latitude=${lat}&longitude=${lon}` +
    `&current_weather=true&daily=temperature_2m_max,temperature_2m_min` +
    `&timezone=auto&temperature_unit=${tempUnit}&windspeed_unit=${windUnit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch weather");
  return res.json() as Promise<WeatherResponse>;
}
