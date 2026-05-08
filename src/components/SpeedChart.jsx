import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function SpeedChart({ data }) {
  // Filter out the initial 0 speed state for better chart visualization
  const chartData = data.filter(d => d.speed > 0).map(d => ({
    time: new Date(d.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    speed: Math.round(d.speed)
  }));

  if (chartData.length < 2) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/30 rounded-xl">
        Waiting for more data points to draw chart...
      </div>
    );
  }

  return (
    <div className="h-64 w-full bg-white dark:bg-slate-800 rounded-xl p-4 shadow">
      <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300 mb-4">Speed History (km/h)</h3>
      <ResponsiveContainer width="100%" height="80%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
          <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickMargin={10} />
          <YAxis domain={['auto', 'auto']} stroke="#94a3b8" fontSize={12} width={60} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
            itemStyle={{ color: '#38bdf8' }}
          />
          <Line 
            type="monotone" 
            dataKey="speed" 
            stroke="#3b82f6" 
            strokeWidth={3}
            dot={{ r: 4, strokeWidth: 2 }}
            activeDot={{ r: 6 }}
            animationDuration={500}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
