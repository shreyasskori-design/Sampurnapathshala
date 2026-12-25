/** Draws country outlines from Natural Earth (public domain) into public/shapes, and the marker positions into src/content/shapes.json. */
import fs from "node:fs";
import { geoArea, geoDistance, geoCentroid, geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import { places } from "../src/content/geo";

const topology = JSON.parse(fs.readFileSync("node_modules/world-atlas/countries-50m.json", "utf8")) as Topology;
const world = feature(topology, topology.objects.countries as GeometryCollection);
const shapes: Record<string, { x: number; y: number }> = {};
for (const [slug, place] of Object.entries(places)) {
  const country = world.features.find((f) => f.id === place.id);
  if (!country) { console.warn("No outline for", slug); continue; }
  const polygons = country.geometry.type === "MultiPolygon" ? country.geometry.coordinates : country.geometry.type === "Polygon" ? [country.geometry.coordinates] : [];
  const parts = polygons.map((coordinates) => ({ type: "Polygon" as const, coordinates }));
  const main = parts.reduce((a, b) => (geoArea(b) > geoArea(a) ? b : a));
  const reach = slug === "united-states" ? 0.42 : slug === "new-zealand" ? 0.2 : slug === "canada" ? 1 : slug === "france" ? 0.14 : 0.35;
  const near = parts.filter((p) => geoDistance(geoCentroid(p), geoCentroid(main)) < reach && (geoArea(p) > geoArea(main) * 0.002));
  const shape = { type: "MultiPolygon" as const, coordinates: near.map((p) => p.coordinates) };
  const centre = geoCentroid(main);
  const projection = geoMercator().rotate([-centre[0], 0]).fitExtent([[10, 10], [390, 390]], shape);
  if (["canada", "united-states"].includes(slug)) projection.precision(0.5);
  const d = (geoPath(projection)(shape) ?? "").replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n) * 2) / 2));
  const [x, y] = projection([place.lon, place.lat])!;
  fs.writeFileSync(`public/shapes/${slug}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><path d="${d}"/></svg>`);
  shapes[slug] = { x: Math.round(x) / 4, y: Math.round(y) / 4 };
}
fs.writeFileSync("src/content/shapes.json", JSON.stringify(shapes));
console.log(Object.keys(shapes).length, "outlines written");
