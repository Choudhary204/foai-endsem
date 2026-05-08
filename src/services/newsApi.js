import axios from 'axios';

const NEWS_API_KEY = import.meta.env.VITE_NEWS_API_KEY;
const PRIMARY_URL = 'https://newsapi.org/v2/top-headlines';
const FALLBACK_URL = 'https://api.spaceflightnewsapi.net/v4/articles/';

export const fetchNewsByCategory = async (category = 'technology', pageSize = 5) => {
  let normalizedArticles = [];
  let selectedApi = null;

  try {
    if (!NEWS_API_KEY) {
      throw new Error('News API key is missing');
    }
    // Try Primary API
    const response = await axios.get(PRIMARY_URL, {
      params: {
        category,
        language: 'en',
        pageSize,
        apiKey: NEWS_API_KEY
      }
    });

    if (response.data.status === 'ok') {
      normalizedArticles = response.data.articles.map((article) => ({
        id: article.url,
        title: article.title,
        source: article.source.name,
        author: article.author || 'Unknown',
        date: article.publishedAt,
        image: article.urlToImage || 'https://via.placeholder.com/400x200?text=No+Image',
        description: article.description || 'No description available.',
        url: article.url,
        category
      }));
      selectedApi = 'NewsAPI';
    } else {
      throw new Error('Primary News API returned non-ok status');
    }
  } catch (error) {
    console.warn(`Primary News API failed for ${category}, trying fallback Spaceflight News...`, error.message);
    try {
      // Fallback API (doesn't explicitly support standard categories like 'technology', so we just fetch generic space news and map it to the requested category bucket to maintain dashboard structure)
      const fallbackResponse = await axios.get(FALLBACK_URL, {
        params: {
          limit: pageSize,
          // Add a small offset based on category to ensure we get different articles for 'technology' vs 'science'
          offset: category === 'science' ? pageSize : 0 
        }
      });
      
      if (fallbackResponse.data && fallbackResponse.data.results) {
        normalizedArticles = fallbackResponse.data.results.map((article) => ({
          id: article.id.toString(),
          title: article.title,
          source: article.news_site,
          author: 'Unknown',
          date: article.published_at,
          image: article.image_url || 'https://via.placeholder.com/400x200?text=No+Image',
          description: article.summary || 'No description available.',
          url: article.url,
          category // Attach the original requested category to keep dashboard UI consistent
        }));
        selectedApi = 'SpaceflightNewsAPI';
      } else {
        throw new Error('Invalid fallback response structure');
      }
    } catch (fallbackError) {
      console.error('Both primary and fallback News APIs failed.', fallbackError);
      throw new Error('Failed to fetch news from all sources');
    }
  }

  console.log(`Selected News API for ${category}:`, selectedApi);
  console.log(`Normalized News Articles Count (${category}):`, normalizedArticles.length);
  return normalizedArticles;
};
