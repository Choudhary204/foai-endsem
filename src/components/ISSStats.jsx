import React from 'react';
import { RefreshCw, MapPin, Navigation, Users, Activity } from 'lucide-react';

export default function ISSStats({ issData, astronauts, onRefresh, isLoading, error }) {
  if (error) {
    return (
      <div className="p-6 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-xl shadow">
        <p className="font-bold mb-2">Error connecting to ISS API</p>
        <button onClick={onRefresh} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition">
          <RefreshCw size={16} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 relative overflow-hidden">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Navigation className="text-blue-500" /> Live ISS Telemetry
        </h2>
        <button 
          onClick={onRefresh} 
          disabled={isLoading}
          className={`p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ${isLoading ? 'animate-spin opacity-50' : ''}`}
          title="Manual Refresh"
        >
          <RefreshCw size={20} />
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-700/50">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1"><MapPin size={14}/> Coordinates</p>
          <p className="font-mono font-bold text-lg">{issData.lat.toFixed(4)}°, {issData.lon.toFixed(4)}°</p>
          <p className="text-xs text-slate-400 mt-1 truncate" title={issData.locationName}>{issData.locationName}</p>
        </div>
        
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-700/50">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1"><Activity size={14}/> Speed</p>
          <p className="font-mono font-bold text-lg text-green-600 dark:text-green-400">
            {issData.speed > 0 ? `${issData.speed.toLocaleString(undefined, {maximumFractionDigits: 0})} km/h` : 'Calculating...'}
          </p>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-700/50">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Tracked Points</p>
          <p className="font-mono font-bold text-lg">{issData.trackedCount}</p>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-700/50">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1"><Users size={14}/> Crew</p>
          <p className="font-mono font-bold text-lg">{astronauts.count} <span className="text-xs font-sans font-normal text-slate-500 ml-1">in space</span></p>
        </div>
      </div>
    </div>
  );
}
