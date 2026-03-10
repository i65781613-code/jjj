import React, { useState, useEffect } from 'react';
import { configApi } from '../services/api';

interface SettingsProps {
  onClose: () => void;
}

const SettingsPage: React.FC<SettingsProps> = ({ onClose }) => {
  const [keys, setKeys] = useState({ GEMINI_API_KEY: '', DEEPSEEK_API_KEY: '' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    configApi.get().then(config => {
      setKeys({
        GEMINI_API_KEY: config.GEMINI_API_KEY || '',
        DEEPSEEK_API_KEY: config.DEEPSEEK_API_KEY || '',
      });
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await configApi.save(keys);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error("Failed to save config", error);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setKeys({ ...keys, [e.target.name]: e.target.value });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 font-mono">
      <div className="bg-gray-300 text-black p-4 border-2 border-t-white border-l-white border-r-gray-500 border-b-gray-500 w-full max-w-md">
        <h2 className="text-lg font-bold mb-4 text-center">Настройки API</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="GEMINI_API_KEY" className="block mb-1">
              Gemini API Key
            </label>
            <input
              type="password"
              id="GEMINI_API_KEY"
              name="GEMINI_API_KEY"
              value={keys.GEMINI_API_KEY}
              onChange={handleChange}
              className="w-full px-2 py-1 bg-white border-2 border-t-gray-500 border-l-gray-500 border-r-white border-b-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="DEEPSEEK_API_KEY" className="block mb-1">
              DeepSeek API Key
            </label>
            <input
              type="password"
              id="DEEPSEEK_API_KEY"
              name="DEEPSEEK_API_KEY"
              value={keys.DEEPSEEK_API_KEY}
              onChange={handleChange}
              className="w-full px-2 py-1 bg-white border-2 border-t-gray-500 border-l-gray-500 border-r-white border-b-white focus:outline-none"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-between items-center">
          <button
            onClick={onClose}
            className="px-4 py-1 text-black bg-gray-300 border-2 border-t-white border-l-white border-r-gray-500 border-b-gray-500 active:border-t-gray-500 active:border-l-gray-500 active:border-r-white active:border-b-white"
          >
            Закрыть
          </button>
          <div className="flex items-center space-x-4">
            {saved && <span className="text-green-700">Сохранено!</span>}
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-1 text-black bg-gray-300 border-2 border-t-white border-l-white border-r-gray-500 border-b-gray-500 active:border-t-gray-500 active:border-l-gray-500 active:border-r-white active:border-b-white disabled:opacity-50"
            >
              {saving ? '...' : 'Сохранить'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;