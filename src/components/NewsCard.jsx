import React from 'react';
import { ExternalLink, Clock } from 'lucide-react';

export default function NewsCard({ article }) {
  const formattedDate = new Date(article.date).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow hover:shadow-lg transition flex flex-col h-full border border-slate-100 dark:border-slate-700">
      <img 
        src={article.image} 
        alt={article.title} 
        className="w-full h-48 object-cover"
        onError={(e) => { e.target.src = 'https://via.placeholder.com/400x200?text=News' }}
      />
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mb-2">
          <span className="font-semibold text-blue-600 dark:text-blue-400">{article.source}</span>
          <span className="flex items-center gap-1"><Clock size={12} /> {formattedDate}</span>
        </div>
        <h3 className="font-bold text-lg leading-tight mb-2 line-clamp-2">{article.title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 line-clamp-3 flex-1">
          {article.description}
        </p>
        <a 
          href={article.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition mt-auto"
        >
          Read Full Article <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
}
