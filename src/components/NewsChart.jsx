import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function NewsChart({ articles, onCategoryClick }) {
  // Count articles by source
  const sourceCount = articles.reduce((acc, article) => {
    acc[article.source] = (acc[article.source] || 0) + 1;
    return acc;
  }, {});

  const data = Object.keys(sourceCount).map(key => ({
    name: key,
    value: sourceCount[key]
  }));

  if (data.length === 0) return null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow h-64 flex flex-col">
      <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300 mb-2">News Sources Distribution</h3>
      <div className="flex-1 min-h-0 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={70}
              paddingAngle={5}
              dataKey="value"
              onClick={(data) => onCategoryClick && onCategoryClick(data.name)}
              className="cursor-pointer"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
              itemStyle={{ color: '#fff' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
