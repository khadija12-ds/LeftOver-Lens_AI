const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
async function request(path, options={}) {
  const response = await fetch(`${API_BASE}${path}`, {headers:{'Content-Type':'application/json', ...(options.headers||{})}, ...options});
  const data = await response.json().catch(()=>({detail:'Server returned an unreadable response'}));
  if (!response.ok) throw new Error(data.detail || `Request failed (${response.status})`);
  return data;
}
export const api = {
  health: () => request('/health'),
  predict: (payload) => request('/api/predict',{method:'POST',body:JSON.stringify(payload)}),
  chat: (question) => request('/api/chat',{method:'POST',body:JSON.stringify({question})})
};