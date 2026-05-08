import axios from 'axios';

const HF_TOKEN = import.meta.env.VITE_AI_TOKEN;
const MODEL_URL = 'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2';

export const askChatbot = async (message, contextData) => {
  console.log("HF token exists:", Boolean(HF_TOKEN));
  
  if (!HF_TOKEN) {
    throw new Error('AI token is missing. Please add VITE_AI_TOKEN in your .env file and restart the dev server.');
  }

  const { issData, astronauts, newsData } = contextData;
  
  // Format ISS Dashboard Data
  const dashboardContext = {
    issLocation: {
      latitude: issData?.lat || 'Unavailable',
      longitude: issData?.lon || 'Unavailable',
      locationName: issData?.locationName || 'Unavailable',
      speed: issData?.speed > 0 ? `${issData.speed} km/h` : 'Calculating...',
      trackedPoints: issData?.trackedCount || 0
    },
    astronauts: {
      total: astronauts?.count || 0,
      names: astronauts?.names || []
    },
    news: {
      totalArticles: newsData?.length || 0,
      articles: (newsData || []).map(n => ({
        title: n.title,
        source: n.source,
        date: n.date,
        description: n.description
      }))
    }
  };

  console.log("Sending chatbot context:", dashboardContext);

  const systemPrompt = `You are an ISS Dashboard AI Assistant.
You can answer ONLY using the dashboard data below.
If the answer is not available in dashboard data, say:
"I can only answer questions based on the current ISS and news dashboard data."

Dashboard Data:
${JSON.stringify(dashboardContext, null, 2)}`;

  const prompt = `<s>[INST] ${systemPrompt}\n\nUser Question:\n${message}\n\nAnswer:\n[/INST]`;

  try {
    const response = await axios.post(
      MODEL_URL,
      { 
        inputs: prompt, 
        parameters: { 
          max_new_tokens: 180, 
          temperature: 0.2,
          return_full_text: false 
        } 
      },
      { 
        headers: { 
          'Authorization': `Bearer ${HF_TOKEN}`,
          'Content-Type': 'application/json'
        } 
      }
    );
    
    console.log("HF response:", response.data);

    if (response.data && response.data[0] && response.data[0].generated_text) {
      return response.data[0].generated_text.trim();
    }
    throw new Error('Invalid AI response');
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) {
        throw new Error('Invalid Hugging Face token. Please check VITE_AI_TOKEN.');
      }
      if (error.response.status === 503) {
        throw new Error('AI model is loading. Please try again in a few seconds.');
      }
    }
    
    // For other errors, log it but show generic message
    console.error('AI Service Error:', error);
    throw new Error('AI service is temporarily unavailable.');
  }
};
