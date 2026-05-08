import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default Leaflet icon not loading properly in some Vite builds
// We use a custom DivIcon which uses HTML instead of relying on external image paths
const customIconHtml = `
  <div style="background-color: white; border-radius: 50%; padding: 2px; box-shadow: 0 0 5px rgba(0,0,0,0.5);">
    <img src="https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg" style="width: 30px; height: 30px;" />
  </div>
`;

const issIcon = L.divIcon({
  html: customIconHtml,
  className: 'custom-iss-icon',
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function ISSMap({ history }) {
  if (!history || history.length === 0) return <div className="h-64 flex items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse">Loading Map...</div>;

  const currentPos = history[history.length - 1];
  const positions = history.map(h => [h.lat, h.lon]);

  return (
    <div className="h-[400px] w-full rounded-lg overflow-hidden shadow-lg z-0 relative">
      <MapContainer center={[currentPos.lat, currentPos.lon]} zoom={4} className="h-full w-full bg-[#a3c2df] dark:bg-[#1e293b]">
        {/* Added fallback background color in case tiles fail to load */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater center={[currentPos.lat, currentPos.lon]} />
        <Polyline positions={positions} color="red" weight={2} opacity={0.7} />
        <Marker position={[currentPos.lat, currentPos.lon]} icon={issIcon}>
          <Tooltip permanent direction="top" offset={[0, -20]}>
            <div className="text-center text-slate-800">
              <p className="font-bold">ISS</p>
              <p className="text-xs">{currentPos.lat.toFixed(2)}, {currentPos.lon.toFixed(2)}</p>
              {currentPos.speed > 0 && <p className="text-xs">{currentPos.speed.toFixed(0)} km/h</p>}
            </div>
          </Tooltip>
        </Marker>
      </MapContainer>
    </div>
  );
}
