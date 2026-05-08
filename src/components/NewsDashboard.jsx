import React, { useState, useMemo } from 'react';
import { Search, Filter, RefreshCw } from 'lucide-react';
import NewsCard from './NewsCard';
import NewsChart from './NewsChart';

export default function NewsDashboard({ articles, onRefresh, isLoading }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date' or 'source'
  const [filterSource, setFilterSource] = useState(null);

  const filteredAndSortedArticles = useMemo(() => {
    let result = [...articles];

    // Filter by search
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(a => 
        a.title.toLowerCase().includes(lowerSearch) || 
        a.description.toLowerCase().includes(lowerSearch)
      );
    }

    // Filter by source (from chart click)
    if (filterSource) {
      result = result.filter(a => a.source === filterSource);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.date) - new Date(a.date);
      } else {
        return a.source.localeCompare(b.source);
      }
    });

    return result;
  }, [articles, searchTerm, sortBy, filterSource]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-800 p-4 rounded-xl shadow">
        <h2 className="text-xl font-bold flex items-center gap-2">Latest News</h2>
        
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search news..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="py-2 pl-3 pr-8 bg-slate-100 dark:bg-slate-700 rounded-lg text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="date">Sort by Date</option>
            <option value="source">Sort by Source</option>
          </select>

          <button 
            onClick={onRefresh}
            disabled={isLoading}
            className={`p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800/50 transition ${isLoading ? 'animate-spin' : ''}`}
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          {filterSource && (
            <div className="mb-4 flex items-center gap-2">
              <span className="text-sm text-slate-500">Filtered by: <strong>{filterSource}</strong></span>
              <button onClick={() => setFilterSource(null)} className="text-xs text-red-500 hover:underline">Clear Filter</button>
            </div>
          )}
          
          {isLoading && articles.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white dark:bg-slate-800 rounded-xl h-80 animate-pulse"></div>
              ))}
            </div>
          ) : filteredAndSortedArticles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedArticles.map((article, idx) => (
                <NewsCard key={`${article.id}-${idx}`} article={article} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">No news articles found matching your criteria.</div>
          )}
        </div>
        
        <div className="lg:col-span-1 space-y-6">
          <NewsChart articles={articles} onCategoryClick={setFilterSource} />
        </div>
      </div>
    </div>
  );
}
