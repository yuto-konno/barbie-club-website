import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { places, typeNames } from "./places";
import styles from "./WorldMap.module.css";

const keys = Object.keys(places);
const REGION = [
  [62, -40],
  [172, 44],
]; // Pakistan to Vanuatu, Korea to Adelaide

// Country fill colours, matched to each country's `t` property in countries.json
const colours = {
  sea: "#e9edf1",
  land: "#ffffff",
  hover: "#f1f1f1",
  border: "#d6d6d6",
  pres: "#fbd0c9",
  ev: "#d3e1fb",
  com: "#fde9a8",
  home: "#e2e2e2",
};

function WorldMap() {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});
  const [selected, setSelected] = useState(null);
  const [tooltip, setTooltip] = useState(null);
  const [zoomedOut, setZoomedOut] = useState(false);

  const flyTo = (key) => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({ center: places[key].lngLat, zoom: Math.max(map.getZoom(), 3.8), speed: 1.1, essential: true });
  };

  // Picking the same place again closes it
  const pick = (key) => {
    const next = selected === key ? null : key;
    setSelected(next);
    if (next) flyTo(next);
  };
  const pickRef = useRef(pick);

  // The pins and country clicks are set up once, so they call the latest `pick` through this ref
  useEffect(() => {
    pickRef.current = pick;
  });

  useEffect(() => {
    const map = new maplibregl.Map({
      container: containerRef.current,
      attributionControl: false,
      cooperativeGestures: true, // scrolling the page doesn't zoom the map by accident
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      maxZoom: 6.5,
      minZoom: 0.6,
      center: [115, 5],
      zoom: 2,
      style: {
        version: 8,
        projection: { type: "globe" },
        sources: { countries: { type: "geojson", data: "/countries.json", generateId: true } },
        layers: [
          { id: "sea", type: "background", paint: { "background-color": colours.sea } },
          {
            id: "land",
            type: "fill",
            source: "countries",
            paint: {
              "fill-color": [
                "match",
                ["get", "t"],
                "pres",
                colours.pres,
                "ev",
                colours.ev,
                "com",
                colours.com,
                "home",
                colours.home,
                ["case", ["boolean", ["feature-state", "hover"], false], colours.hover, colours.land],
              ],
            },
          },
          {
            id: "border",
            type: "line",
            source: "countries",
            paint: { "line-color": colours.border, "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.4, 5, 1.2] },
          },
        ],
      },
    });
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: "Natural Earth" }));

    map.on("load", () => {
      map.fitBounds(REGION, { padding: 24, duration: 0 });

      // One pin per place: a coloured drop with the name beside it
      for (const key of keys) {
        const place = places[key];
        const el = document.createElement("button");
        el.type = "button";
        el.className = [
          styles.pin,
          styles[place.type],
          place.type !== "pres" && styles.small,
          place.labelLeft && styles.left,
          place.labelBelow && styles.below,
        ]
          .filter(Boolean)
          .join(" ");
        el.setAttribute("aria-label", `${place.label || place.name}: read more`);
        el.innerHTML = `<svg viewBox="-11 -30 22 31" aria-hidden="true"><path d="M0 0C-4-7-10-11-10-18a10 10 0 1 1 20 0c0 7-6 11-10 18z"/><circle cx="0" cy="-18" r="4" fill="#fff"/></svg><span>${place.label || place.name}</span>`;
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          pickRef.current(key);
        });
        markersRef.current[key] = el;
        new maplibregl.Marker({ element: el, anchor: "bottom" }).setLngLat(place.lngLat).addTo(map);
      }
    });

    // Hide the smaller labels when zoomed far out, so they don't pile up
    const onZoom = () => setZoomedOut(map.getZoom() < 2.6);
    map.on("zoom", onZoom);

    // Hovering a country lightens it and shows its name
    let hovered = null;
    map.on("mousemove", "land", (e) => {
      const feature = e.features[0];
      if (hovered !== null) map.setFeatureState({ source: "countries", id: hovered }, { hover: false });
      hovered = feature.id;
      map.setFeatureState({ source: "countries", id: hovered }, { hover: true });
      map.getCanvas().style.cursor = feature.properties.k ? "pointer" : "";
      setTooltip({ name: feature.properties.n, x: e.point.x, y: e.point.y });
    });
    map.on("mouseleave", "land", () => {
      if (hovered !== null) map.setFeatureState({ source: "countries", id: hovered }, { hover: false });
      hovered = null;
      map.getCanvas().style.cursor = "";
      setTooltip(null);
    });
    map.on("movestart", () => setTooltip(null));
    map.on("click", "land", (e) => {
      const key = e.features[0].properties.k;
      if (key && places[key]) pickRef.current(key);
    });

    return () => map.remove();
  }, []);

  // Highlights the chosen pin
  useEffect(() => {
    for (const [key, el] of Object.entries(markersRef.current)) el.classList.toggle(styles.on, key === selected);
  }, [selected]);

  const zoom = (how) => {
    const map = mapRef.current;
    if (!map) return;
    if (how === "in") map.zoomIn();
    if (how === "out") map.zoomOut();
    if (how === "region") map.fitBounds(REGION, { padding: 24, duration: 900 });
    if (how === "world") map.flyTo({ center: [100, 15], zoom: 1.1, essential: true });
  };

  const place = selected && places[selected];
  const presented = keys.filter((k) => places[k].type === "pres").length;

  return (
    <section className={styles.section}>
      <h2>Where our barbie has travelled</h2>
      <div className={styles.grid}>
        <div>
          <div className={`${styles.box} ${zoomedOut ? styles.far : ""}`}>
            <div className={styles.map} ref={containerRef} />
            <div className={styles.zoom}>
              <button type="button" aria-label="Zoom in" onClick={() => zoom("in")}>
                +
              </button>
              <button type="button" aria-label="Zoom out" onClick={() => zoom("out")}>
                −
              </button>
            </div>
            <div className={styles.views}>
              <button type="button" onClick={() => zoom("region")}>
                Our region
              </button>
              <button type="button" onClick={() => zoom("world")}>
                Whole world
              </button>
            </div>
            {tooltip && (
              <div className={styles.tooltip} style={{ left: tooltip.x, top: tooltip.y }}>
                {tooltip.name}
              </div>
            )}
          </div>
          <p className={styles.hint}>Tap a pin to meet a culture. Zoom with two fingers, or Ctrl + scroll.</p>
          <div className={styles.legend}>
            {Object.entries(typeNames).map(([type, name]) => (
              <span key={type}>
                <i className={`${styles.dot} ${styles[type]}`} />
                {name}
              </span>
            ))}
          </div>
          <div className={styles.chips}>
            {keys.map((k) => (
              <button
                type="button"
                key={k}
                className={`${styles.chip} ${selected === k ? styles.chipOn : ""}`}
                onClick={() => pick(k)}
              >
                <i className={`${styles.dot} ${styles[places[k].type]}`} />
                {places[k].name.split(",")[0]}
              </button>
            ))}
          </div>
        </div>

        <aside className={styles.panel} aria-live="polite">
          {place ? (
            <>
              <span className={`${styles.type} ${styles[place.type]}`}>{typeNames[place.type]}</span>
              <p className={styles.hello}>{place.hello}</p>
              <h3>{place.name}</h3>
              <p>{place.text}</p>
            </>
          ) : (
            <>
              <h3>Tap a pin</h3>
              <div className={styles.stats}>
                <div>
                  <b>{presented}</b>
                  <span>cultures presented</span>
                </div>
                <div>
                  <b>{keys.length - 1}</b>
                  <span>countries on the map</span>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}

export default WorldMap;
