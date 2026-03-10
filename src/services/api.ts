import axios from 'axios';
import { Message } from '../types';

const api = axios.create({
  baseURL: '/api',
});

export const fileApi = {
  list: (path = '') => api.get('/files', { params: { path } }).then(res => res.data),
  read: (path: string) => api.get('/files/read', { params: { path } }).then(res => res.data),
  save: (filename: string, content: string) => api.post('/files/save', { filename, content }),
  delete: (path: string) => api.delete('/files', { params: { path } }),
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const configApi = {
  get: () => api.get('/config').then(res => res.data),
  save: (config: { GEMINI_API_KEY?: string; DEEPSEEK_API_KEY?: string }) => 
    api.post('/config', config),
};

export const chatApi = {
  sendMessage: (provider: string, model: string, messages: Message[], persona?: string) => 
    api.post<{ response: string; fileContextInjected: string | null }>('/chat', { provider, model, messages, persona }).then(res => res.data),
};