import React, { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

interface Cinema {
  id: number;
  name: string;
  address: string;
  lat?: number;
  lng?: number;
}

interface CinemaMapProps {
  cinemas: Cinema[];
  selectedCinema?: Cinema | null;
  className?: string;
  onSelectCinema?: (cinema: Cinema) => void;
}

export const CinemaMap: React.FC<CinemaMapProps> = ({
  cinemas,
  selectedCinema,
  className,
  onSelectCinema,
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const maptilerKey = import.meta.env.VITE_MAPTILER_KEY;
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: `https://api.maptiler.com/maps/streets-v2/style.json?key=${maptilerKey}`,
      center: [106.660172, 10.762622], // Default to TP.HCM
      zoom: 12,
    });

    map.current.addControl(new maplibregl.NavigationControl(), "top-right");

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [maptilerKey]);

  // Fly to selected cinema
  useEffect(() => {
    if (!map.current || !selectedCinema) return;
    if (selectedCinema.lat && selectedCinema.lng) {
      map.current.flyTo({
        center: [selectedCinema.lng, selectedCinema.lat],
        zoom: 15,
        essential: true,
        duration: 1200,
      });
    }
  }, [selectedCinema]);

  useEffect(() => {
    if (!map.current) return;

    const geocodeAddress = async (address: string): Promise<[number, number] | null> => {
      try {
        const searchAddress = `${address}, Việt Nam`;
        const response = await fetch(
          `https://api.maptiler.com/geocoding/${encodeURIComponent(searchAddress)}.json?key=${maptilerKey}&limit=1&country=vn`
        );
        const data = await response.json();
        if (data.features && data.features.length > 0) {
          return data.features[0].center;
        }
        return null;
      } catch (error) {
        console.error("Geocoding error:", error);
        return null;
      }
    };

    const updateMarkers = async () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];

      const newMarkers: maplibregl.Marker[] = [];

      for (const cinema of cinemas) {
        let coords: [number, number] | null = null;

        if (cinema.lat && cinema.lng) {
          coords = [cinema.lng, cinema.lat];
        } else {
          coords = await geocodeAddress(cinema.address);
        }

        if (coords && map.current) {
          const isSelected = selectedCinema?.id === cinema.id;
          const markerColor = isSelected ? "#FF6A1A" : "#081426";

          const popup = new maplibregl.Popup({ offset: 25, closeButton: false }).setHTML(
            `<div style="font-family: sans-serif; padding: 4px;">
              <h4 style="font-weight: 700; color: #0D1726; margin: 0 0 4px;">${cinema.name}</h4>
              <p style="font-size: 11px; color: #64748b; margin: 0;">${cinema.address}</p>
            </div>`
          );

          const marker = new maplibregl.Marker({ color: markerColor })
            .setLngLat(coords)
            .setPopup(popup)
            .addTo(map.current);

          marker.getElement().addEventListener("click", () => {
            onSelectCinema?.(cinema);
          });

          newMarkers.push(marker);
        }
      }
      markersRef.current = newMarkers;
    };

    updateMarkers();

    return () => {
      markersRef.current.forEach((marker) => marker.remove());
    };
  }, [cinemas, maptilerKey, selectedCinema, onSelectCinema]);

  return (
    <div
      ref={mapContainer}
      className={`w-full h-full rounded-2xl overflow-hidden border border-white/[0.1] shadow-2xl ${className}`}
    />
  );
};

export default CinemaMap;
