export const fetchMenuFromGroq = async (restaurantName: string) => {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{
        role: 'user',
        content: `Generate a realistic menu for a restaurant called "${restaurantName}" in Kochi, India.
        Respond ONLY with a JSON array, no markdown, no extra text.
        Format: [{ "id": 1, "name": "...", "price": 99, "description": "...", "veg": true }]
        Include 12 items appropriate for the restaurant type.`
      }],
      temperature: 0.7,
    })
  });

  const data = await response.json();

  if (!data.choices || !data.choices[0]) {
    console.error('Groq API error response:', JSON.stringify(data));
    throw new Error(data.error?.message || 'Groq API returned an unexpected response');
  }

  const text = data.choices[0].message.content;
  const cleaned = text.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
};