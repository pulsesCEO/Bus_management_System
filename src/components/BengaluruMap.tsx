// src/components/BengaluruMap.tsx
import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// --- FIX LEAFLET DEFAULT ICON ---
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

const busIcon = new L.DivIcon({
  className: 'custom-bus-icon',
  html: `<div style="background-color: #0ea5e9; color: white; padding: 4px 8px; border-radius: 20px; font-weight: bold; font-size: 12px; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">🚌</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

interface BengaluruMapProps {
  mode: 'fleet' | 'route' | 'mini';
  buses?: any[];
  selectedBusId?: string;
  onSelectBus?: (busId: string) => void;
  routeStops?: any[];       
  corridorLabel?: string;   
  stopsCountLabel?: string; 
  miniCaption?: string;     
  className?: string;       
}

// Controller to auto-fly to selected bus OR route stops
const MapController = ({ buses, selectedBusId, routeStops, mode }: { buses: any[], selectedBusId?: string, routeStops?: any[], mode: string }) => {
  const map = useMap();
  
  useEffect(() => {
    if (mode === 'fleet') {
      const selectedBus = buses.find(b => b.id === selectedBusId || b.code === selectedBusId);
      if (selectedBus && selectedBus.rawLat) {
        map.flyTo([selectedBus.rawLat, selectedBus.rawLng], 14);
      } else if (buses.length > 0 && buses[0].rawLat) {
        map.flyTo([buses[0].rawLat, buses[0].rawLng], 12);
      }
    } else if (mode === 'route' && routeStops && routeStops.length > 0) {
      // Fly to the first stop that has valid coordinates
      const firstValidStop = routeStops.find(s => s.lat && s.lng);
      if (firstValidStop) {
        map.flyTo([firstValidStop.lat, firstValidStop.lng], 12);
      }
    }
  }, [selectedBusId, buses, routeStops, mode, map]);

  return null;
};

export const BengaluruMap: React.FC<BengaluruMapProps> = ({
  mode, 
  buses = [], 
  selectedBusId, 
  onSelectBus,
  routeStops = [],     
  corridorLabel,       
  stopsCountLabel,     
  miniCaption,         
  className = '',      
}) => {
  const defaultCenter: [number, number] = [12.9716, 77.5946]; 
  const firstActiveBus = buses.find(b => b.rawLat && b.rawLng);
  
  let initialCenter = defaultCenter;
  if (mode === 'fleet' && firstActiveBus) {
    initialCenter = [firstActiveBus.rawLat, firstActiveBus.rawLng];
  } else if (mode === 'route' && routeStops.length > 0 && routeStops[0].lat) {
    initialCenter = [routeStops[0].lat, routeStops[0].lng];
  }

  return (
    <div className={`relative w-full min-h-[400px] rounded-xl overflow-hidden border border-slate-200 ${className}`}>
      <MapContainer center={initialCenter as [number, number]} zoom={13} style={{ height: '100%', width: '100%', zIndex: 0 }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController buses={buses} selectedBusId={selectedBusId} routeStops={routeStops} mode={mode} />

        {/* --- RENDER LIVE BUSES (Fleet Mode) --- */}
        {mode === 'fleet' && buses.map((bus) => {
          if (!bus.rawLat || !bus.rawLng) return null; 
          return (
            <Marker key={bus.id} position={[bus.rawLat, bus.rawLng]} icon={busIcon}
              eventHandlers={{ click: () => onSelectBus?.(bus.id) }}>
              <Popup>
                <strong>{bus.regNo}</strong><br/>
                Speed: {bus.speedKmh} km/h<br/>
                Status: {bus.status}
              </Popup>
            </Marker>
          );
        })}

        {/* --- RENDER ROUTE STOPS (Route Mode) --- */}
        {mode === 'route' && routeStops.map((stop) => {
          // Skip rendering if the stop doesn't have valid GPS coordinates
          if (!stop.lat || !stop.lng) return null; 
          
          // Create a custom numbered icon for the stop
          const stopIcon = new L.DivIcon({
            className: 'custom-stop-icon',
            html: `<div style="background-color: ${stop.isTerminal ? '#f59e0b' : '#0F172A'}; color: ${stop.isTerminal ? '#000' : '#fff'}; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">${stop.order}</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          return (
            <Marker key={stop.id} position={[stop.lat, stop.lng]} icon={stopIcon}>
              <Popup>
                <strong>Stop {stop.order}: {stop.name}</strong><br/>
                {stop.landmark}<br/>
                Time: {stop.pickupTime}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      
      {/* Live Badge for Fleet Mode */}
      {mode === 'fleet' && (
        <div className="absolute top-3 right-3 z-[1000] bg-white px-3 py-1 rounded-full shadow-md border border-slate-200 text-xs font-bold text-red-500 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> LIVE
        </div>
      )}

      {/* Route Mode Bottom Bar */}
      {mode === 'route' && (
        <div className="absolute bottom-3 left-3 right-3 z-[1000] flex justify-between items-center bg-white/90 backdrop-blur p-2 rounded-lg border border-slate-200 shadow-sm pointer-events-none">
          <span className="text-xs font-semibold text-slate-800">{corridorLabel}</span>
          <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded">{stopsCountLabel}</span>
        </div>
      )}
    </div>
  );
};