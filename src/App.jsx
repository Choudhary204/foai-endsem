import React, { useState, useEffect, useCallback } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { Rocket } from 'lucide-react';
import ThemeToggle from './components/ThemeToggle';
import ISSStats from './components/ISSStats';
import ISSMap from './components/ISSMap';
import SpeedChart from './components/SpeedChart';
import NewsDashboard from './components/NewsDashboard';
import Chatbot from './components/Chatbot';

import { fetchISSLocation, fetchPeopleInSpace, fetchPlaceName } from './services/issApi';
import { fetchNewsByCategory } from './services/newsApi';
import { calculateHaversineDistance, calculateSpeed } from './utils/haversine';
import { saveToStorage, getFromStorage, storageKeys } from './utils/localStorage';

function App() {
  const [issHistory, setIssHistory] = useState([]);
  const [astronauts, setAstronauts] = useState({ count: 0, names: [] });
  const [news, setNews] = useState([]);

  const [isIssLoading, setIsIssLoading] = useState(true);
  const [issError, setIssError] = useState(false);
  const [isNewsLoading, setIsNewsLoading] = useState(true);

  // --------------------------------------------------------
  // ISS Tracker Logic
  // --------------------------------------------------------
  const updateISSData = useCallback(async (showToast = false) => {
    try {
      setIsIssLoading(true);
      setIssError(false);

      const locData = await fetchISSLocation();
      const locationName = await fetchPlaceName(locData.latitude, locData.longitude);

      setIssHistory(prev => {
        let speed = 0;

        // If the API provided velocity directly (wheretheiss fallback), use it
        if (locData.velocity !== undefined) {
          speed = locData.velocity;
        }
        // Otherwise calculate using Haversine if we have at least 1 previous point (making 2 points total)
        else if (prev.length > 0) {
          const last = prev[prev.length - 1];
          const distKm = calculateHaversineDistance(last.lat, last.lon, locData.latitude, locData.longitude);
          const timeDiffSeconds = locData.timestamp - last.timestamp;
          speed = calculateSpeed(distKm, timeDiffSeconds);
        }

        const newPos = {
          lat: locData.latitude,
          lon: locData.longitude,
          timestamp: locData.timestamp,
          locationName,
          speed
        };
        const newHistory = [...prev, newPos].slice(-30); // Keep last 30 for chart
        return newHistory;
      });

      if (showToast) toast.success('ISS Location updated!');
    } catch (error) {
      console.error(error);
      setIssError(true);
      if (showToast) toast.error('Failed to update ISS data. Both APIs failed.');
    } finally {
      setIsIssLoading(false);
    }
  }, []);

  useEffect(() => {
    updateISSData();
    const interval = setInterval(() => updateISSData(false), 15000);
    return () => clearInterval(interval);
  }, [updateISSData]);

  useEffect(() => {
    const fetchAstronautsData = async () => {
      try {
        const data = await fetchPeopleInSpace();
        setAstronauts({
          count: data.count,
          names: data.people.map(p => p.name)
        });
      } catch (error) {
        console.error(error);
      }
    };
    fetchAstronautsData();
  }, []);

  // --------------------------------------------------------
  // News Logic
  // --------------------------------------------------------
  const fetchNews = useCallback(async (forceRefresh = false) => {
    try {
      setIsNewsLoading(true);

      if (!forceRefresh) {
        const cached = getFromStorage(storageKeys.NEWS_CACHE, true);
        if (cached) {
          setNews(cached);
          setIsNewsLoading(false);
          return;
        }
      }

      const [techNews, scienceNews] = await Promise.all([
        fetchNewsByCategory('technology', 5),
        fetchNewsByCategory('science', 5)
      ]);

      const combinedNews = [...techNews, ...scienceNews];
      setNews(combinedNews);
      saveToStorage(storageKeys.NEWS_CACHE, combinedNews);

      if (forceRefresh) toast.success('News updated!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch news from all sources.');
    } finally {
      setIsNewsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  // --------------------------------------------------------
  // Render Data Preparation
  // --------------------------------------------------------
  const currentISSData = issHistory.length > 0
    ? issHistory[issHistory.length - 1]
    : { lat: 0, lon: 0, speed: 0, locationName: 'Loading...', trackedCount: 0 };

  if (issHistory.length > 0) {
    currentISSData.trackedCount = issHistory.length;
  }

  // Pass necessary state to chatbot context
  const chatbotContext = {
    issData: currentISSData,
    astronauts: astronauts,
    newsData: news
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 transition-colors duration-300 font-sans">
      <Toaster position="top-center" />

      {/* Header */}
      <header className="bg-white dark:bg-slate-800 shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Rocket className="text-blue-600 dark:text-blue-400" size={28} />
            <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
              ISS Explorer
            </h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ISS Top Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <ISSStats
              issData={currentISSData}
              astronauts={astronauts}
              onRefresh={() => updateISSData(true)}
              isLoading={isIssLoading}
              error={issError}
            />
            <ISSMap history={issHistory.slice(-15)} /> {/* Last 15 for map trajectory */}
          </div>
          <div className="lg:col-span-1">
            {/* Chart waits until at least 2 points to draw */}
            <SpeedChart data={issHistory} />
          </div>
        </div>

        {/* News Section */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-8">
          <NewsDashboard
            articles={news}
            onRefresh={() => fetchNews(true)}
            isLoading={isNewsLoading}
          />
        </div>
      </main>

      {/* Floating Chatbot */}
      <Chatbot contextData={chatbotContext} />

    </div>
  );
}

export default App;
