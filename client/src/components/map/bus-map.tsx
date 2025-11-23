import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import type { Bus, BusLocation, Stop } from "@shared/schema";
import busMarkerImage from "@assets/generated_images/Yellow_school_bus_map_marker_15a99b54.png";

interface BusMapProps {
  buses: Bus[];
  busLocations: BusLocation[];
  stops?: Stop[];
  center?: [number, number];
  zoom?: number;
  selectedBusId?: string | null;
  onBusClick?: (busId: string) => void;
  className?: string;
}

export function BusMap({
  buses,
  busLocations,
  stops = [],
  center = [40.7128, -74.0060],
  zoom = 12,
  selectedBusId,
  onBusClick,
  className = "h-full w-full",
}: BusMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const stopMarkersRef = useRef<Map<string, L.CircleMarker>>(new Map());

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView(center, zoom);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    const busIcon = L.icon({
      iconUrl: busMarkerImage,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      popupAnchor: [0, -20],
    });

    busLocations.forEach((location) => {
      const bus = buses.find((b) => b.id === location.busId);
      if (!bus) return;

      let marker = markersRef.current.get(location.busId);

      if (!marker) {
        marker = L.marker([location.lat, location.lng], { icon: busIcon })
          .addTo(mapRef.current!)
          .bindPopup(`
            <div class="font-sans">
              <div class="font-semibold text-base mb-1">Bus ${bus.number}</div>
              <div class="text-sm text-gray-600">Speed: ${location.speed.toFixed(1)} mph</div>
              <div class="text-sm text-gray-600">Status: ${bus.status}</div>
            </div>
          `);

        if (onBusClick) {
          marker.on("click", () => onBusClick(bus.id));
        }

        markersRef.current.set(location.busId, marker);
      } else {
        marker.setLatLng([location.lat, location.lng]);
        marker.setPopupContent(`
          <div class="font-sans">
            <div class="font-semibold text-base mb-1">Bus ${bus.number}</div>
            <div class="text-sm text-gray-600">Speed: ${location.speed.toFixed(1)} mph</div>
            <div class="text-sm text-gray-600">Status: ${bus.status}</div>
          </div>
        `);
      }

      if (selectedBusId === location.busId) {
        marker.openPopup();
        mapRef.current!.setView([location.lat, location.lng], 14);
      }
    });

    const currentBusIds = new Set(busLocations.map((l) => l.busId));
    markersRef.current.forEach((marker, busId) => {
      if (!currentBusIds.has(busId)) {
        marker.remove();
        markersRef.current.delete(busId);
      }
    });
  }, [busLocations, buses, selectedBusId, onBusClick]);

  useEffect(() => {
    if (!mapRef.current) return;

    stops.forEach((stop) => {
      let marker = stopMarkersRef.current.get(stop.id);

      if (!marker) {
        marker = L.circleMarker([stop.lat, stop.lng], {
          radius: 8,
          fillColor: "#3b82f6",
          color: "#ffffff",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8,
        })
          .addTo(mapRef.current!)
          .bindPopup(`
            <div class="font-sans">
              <div class="font-semibold text-base mb-1">${stop.name}</div>
              <div class="text-sm text-gray-600">Scheduled: ${stop.scheduledTime}</div>
            </div>
          `);

        stopMarkersRef.current.set(stop.id, marker);
      }
    });

    const currentStopIds = new Set(stops.map((s) => s.id));
    stopMarkersRef.current.forEach((marker, stopId) => {
      if (!currentStopIds.has(stopId)) {
        marker.remove();
        stopMarkersRef.current.delete(stopId);
      }
    });
  }, [stops]);

  return <div ref={mapContainerRef} className={className} data-testid="map-container" />;
}
