export const storageKeys = {
  NEWS_CACHE: 'iss_news_cache',
  CHAT_HISTORY: 'iss_chat_history',
  THEME: 'theme',
};

// 15 minutes in milliseconds
const CACHE_EXPIRATION = 15 * 60 * 1000;

export const saveToStorage = (key, data) => {
  try {
    const item = {
      data,
      timestamp: Date.now()
    };
    localStorage.setItem(key, JSON.stringify(item));
  } catch (error) {
    console.error('Error saving to localStorage', error);
  }
};

export const getFromStorage = (key, checkExpiration = false) => {
  try {
    const itemStr = localStorage.getItem(key);
    if (!itemStr) return null;

    const item = JSON.parse(itemStr);
    
    if (checkExpiration && item.timestamp) {
      if (Date.now() - item.timestamp > CACHE_EXPIRATION) {
        localStorage.removeItem(key);
        return null;
      }
    }
    
    return item.data;
  } catch (error) {
    console.error('Error reading from localStorage', error);
    return null;
  }
};

export const clearStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Error clearing localStorage', error);
  }
};
