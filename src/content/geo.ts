/** Real coordinates. "id" is the ISO 3166-1 numeric code used by the Natural Earth map data. */
export const ORIGIN = { city: "Bengaluru", lon: 77.59, lat: 12.97 };
export type Place = { id: string; city: string; lon: number; lat: number };
export const places: Record<string, Place> = {
  "united-kingdom": { id: "826", city: "London", lon: -0.13, lat: 51.51 },
  "united-states": { id: "840", city: "New York", lon: -74.0, lat: 40.71 },
  canada: { id: "124", city: "Toronto", lon: -79.38, lat: 43.65 },
  australia: { id: "036", city: "Sydney", lon: 151.21, lat: -33.87 },
  "new-zealand": { id: "554", city: "Auckland", lon: 174.76, lat: -36.85 },
  germany: { id: "276", city: "Berlin", lon: 13.4, lat: 52.52 },
  france: { id: "250", city: "Paris", lon: 2.35, lat: 48.86 },
  ireland: { id: "372", city: "Dublin", lon: -6.26, lat: 53.35 },
  italy: { id: "380", city: "Rome", lon: 12.5, lat: 41.9 },
  netherlands: { id: "528", city: "Amsterdam", lon: 4.9, lat: 52.37 },
  spain: { id: "724", city: "Madrid", lon: -3.7, lat: 40.42 },
  sweden: { id: "752", city: "Stockholm", lon: 18.07, lat: 59.33 },
  finland: { id: "246", city: "Helsinki", lon: 24.94, lat: 60.17 },
  denmark: { id: "208", city: "Copenhagen", lon: 12.57, lat: 55.68 },
  switzerland: { id: "756", city: "Zurich", lon: 8.54, lat: 47.37 },
  austria: { id: "040", city: "Vienna", lon: 16.37, lat: 48.21 },
  belgium: { id: "056", city: "Brussels", lon: 4.35, lat: 50.85 },
  poland: { id: "616", city: "Warsaw", lon: 21.01, lat: 52.23 },
  singapore: { id: "702", city: "Singapore", lon: 103.82, lat: 1.35 },
  malaysia: { id: "458", city: "Kuala Lumpur", lon: 101.69, lat: 3.14 },
  japan: { id: "392", city: "Tokyo", lon: 139.69, lat: 35.69 },
  "south-korea": { id: "410", city: "Seoul", lon: 126.98, lat: 37.57 },
  "united-arab-emirates": { id: "784", city: "Dubai", lon: 55.27, lat: 25.2 },
  lithuania: { id: "440", city: "Vilnius", lon: 25.28, lat: 54.69 },
  cyprus: { id: "196", city: "Nicosia", lon: 33.38, lat: 35.19 },
  "czech-republic": { id: "203", city: "Prague", lon: 14.44, lat: 50.08 },
  hungary: { id: "348", city: "Budapest", lon: 19.04, lat: 47.5 },
  malta: { id: "470", city: "Valletta", lon: 14.51, lat: 35.9 },
  mauritius: { id: "480", city: "Port Louis", lon: 57.5, lat: -20.16 },
  china: { id: "156", city: "Beijing", lon: 116.4, lat: 39.9 },
  vietnam: { id: "704", city: "Hanoi", lon: 105.85, lat: 21.03 },
  norway: { id: "578", city: "Oslo", lon: 10.75, lat: 59.91 },
};
/** Great-circle distance in kilometres, rounded to the nearest 10. */
export function distanceFromHome(p: { lon: number; lat: number }) {
  const r = Math.PI / 180;
  const h = Math.sin(((p.lat - ORIGIN.lat) * r) / 2) ** 2 + Math.cos(ORIGIN.lat * r) * Math.cos(p.lat * r) * Math.sin(((p.lon - ORIGIN.lon) * r) / 2) ** 2;
  return Math.round((12742 * Math.asin(Math.sqrt(h))) / 10) * 10;
}
