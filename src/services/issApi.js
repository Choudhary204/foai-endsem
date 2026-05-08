import axios from 'axios';

const ISS_NOW_URL = 'http://api.open-notify.org/iss-now.json';
const FALLBACK_ISS_URL = 'https://api.wheretheiss.at/v1/satellites/25544';
const ASTROS_URL = 'http://api.open-notify.org/astros.json';
const REVERSE_GEOCODE_URL = 'https://nominatim.openstreetmap.org/reverse';

export const fetchISSLocation = async () => {
  let normalizedData = null;
  let selectedApi = null;

  try {
    // Primary API
    const response = await axios.get(ISS_NOW_URL);
    if (response.data.message === 'success') {
      normalizedData = {
        latitude: parseFloat(response.data.iss_position.latitude),
        longitude: parseFloat(response.data.iss_position.longitude),
        timestamp: response.data.timestamp
      };
      selectedApi = 'open-notify';
    } else {
      throw new Error('Primary API success flag missing');
    }
  } catch (error) {
    console.warn('Primary ISS API failed, trying fallback...', error.message);
    try {
      // Fallback API
      const fallbackResponse = await axios.get(FALLBACK_ISS_URL);
      normalizedData = {
        latitude: parseFloat(fallbackResponse.data.latitude),
        longitude: parseFloat(fallbackResponse.data.longitude),
        timestamp: fallbackResponse.data.timestamp,
        velocity: parseFloat(fallbackResponse.data.velocity)
      };
      selectedApi = 'wheretheiss';
    } catch (fallbackError) {
      console.error('Both primary and fallback ISS APIs failed.', fallbackError);
      throw new Error('Failed to fetch ISS location from all sources');
    }
  }

  console.log('Selected ISS API:', selectedApi);
  console.log('Normalized ISS Data:', normalizedData);
  return normalizedData;
};

export const fetchPeopleInSpace = async () => {
  try {
    const response = await axios.get(ASTROS_URL);
    if (response.data.message === 'success') {
      return {
        count: response.data.number,
        people: response.data.people
      };
    }
    throw new Error('Failed to fetch people in space');
  } catch (error) {
    console.error('Error fetching astronauts:', error);
    throw error;
  }
};

export const fetchPlaceName = async (lat, lon) => {
  try {
    const response = await axios.get(REVERSE_GEOCODE_URL, {
      params: {
        lat,
        lon,
        format: 'json',
        zoom: 10,
        addressdetails: 1
      },
      headers: {
        'Accept-Language': 'en'
      }
    });

    if (response.data && response.data.display_name) {
      return response.data.address.city || 
             response.data.address.state || 
             response.data.address.country || 
             'Unknown Area';
    }
    return 'Ocean / Unknown Area';
  } catch (error) {
    console.warn('Error in reverse geocoding:', error.message);
    return 'Ocean / Unknown Area';
  }
};
