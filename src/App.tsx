import React, { useState, useEffect, useRef } from 'react';
import { fileApi, chatApi } from './services/api';
import { Message } from './types';
import SettingsPage from './components/Settings';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [provider, setProvider] = useState('gemini');
  const [model, setModel] = useState('gemini-1.5-flash-latest');
  const [persona, setPersona] = useState('Помощник');
  const [files, setFiles] = useState<any[]>([]);
  const [currentPath, setCurrentPath] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [fileContent, setFileContent] = useState<{ name: string; content: string } | null>(null);
  const [fileSaving, setFileSaving] = useState(false);
  const [fileSaved, setFileSaved] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const retroButton = "px-4 py-1 text-black bg-gray-300 border-2 border-t-white border-l-white border-r-gray-500 border-b-gray-500 active:border-t-gray-500 active:border-l-gray-500 active:border-r-white active:border-b-white focus:outline-none";
  const retroInputClass = "w-full px-2 py-1 bg-white border-2 border-t-gray-500 border-l-gray-500 border-r-white border-b-white focus:outline-none";

  useEffect(() => {
    fetchFiles();
  }, [currentPath]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (persona === 'Кодер') {
      setProvider('deepseek');
      setModel('deepseek-coder');
    } else {
      setProvider('gemini');
      setModel('gemini-1.5-flash-latest');
    }
  }, [persona]);

  const fetchFiles = async (path = '') => {
    try {
      const fileList = await fileApi.list(path);
      setFiles(fileList);
      setCurrentPath(path);
    } catch (error) {
      console.error("Error fetching files:", error);
    }
  };

  const handleSendMessage = async () => {
    if (input.trim() === '') return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const { response, fileContextInjected } = await chatApi.sendMessage(provider, model, [...messages, userMessage], persona);
      let assistantMessage = response;
      if (fileContextInjected) {
        assistantMessage = `**Файл ${fileContextInjected} был автоматически прочитан и добавлен в контекст.**\n\n${response}`;
      }
      setMessages(prev => [...prev, { role: 'assistant', content: assistantMessage }]);
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || error.message || "An unknown error occurred.";
      setMessages(prev => [...prev, { role: 'assistant', content: `Ошибка: ${errorMsg}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileClick = async (file: any) => {
    if (file.isDirectory) {
      fetchFiles(file.path);
    } else {
      try {
        const content = await fileApi.read(file.path);
        setFileContent({ name: file.name, content });
      } catch (error) {
        console.error("Error reading file:", error);
      }
    }
  };

  const handleSaveFile = async () => {
    if (!fileContent) return;
    setFileSaving(true);
    setFileSaved(false);
    try {
      await fileApi.save(fileContent.name, fileContent.content);
      setFileSaved(true);
      setTimeout(() => setFileSaved(false), 2000);
    } catch (error) {
      console.error("Error saving file:", error);
    } finally {
      setFileSaving(false);
    }
  };

  const handleDeleteFile = async (filePath: string) => {
    if (window.confirm('Вы уверены, что хотите удалить этот файл?')) {
      try {
        await fileApi.delete(filePath);
        fetchFiles(currentPath);
      } catch (error) {
        console.error("Error deleting file:", error);
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        await fileApi.upload(file);
        fetchFiles(currentPath);
      } catch (error) {
        console.error("Error uploading file:", error);
      }
    }
  };

  const goBack = () => {
    const parentPath = currentPath.split('/').slice(0, -1).join('/');
    fetchFiles(parentPath);
  };

  return (
    <div className="font-mono bg-gray-300 text-black h-screen flex flex-col">
      {showSettings && <SettingsPage onClose={() => setShowSettings(false)} />}
      {fileContent && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-40">
          <div className="bg-gray-300 text-black p-4 border-2 border-t-white border-l-white border-r-gray-500 border-b-gray-500 w-full max-w-3xl h-3/4 flex flex-col">
            <h3 className="text-lg font-bold mb-2">{fileContent.name}</h3>
            <textarea
              value={fileContent.content}
              onChange={(e) => setFileContent({ ...fileContent, content: e.target.value })}
              className="flex-grow w-full p-2 bg-white border-2 border-t-gray-500 border-l-gray-500 border-r-white border-b-white focus:outline-none resize-none"
            />
            <div className="mt-4 flex justify-between items-center">
              <button onClick={() => setFileContent(null)} className={retroButton}>Закрыть</button>
              <div className="flex items-center space-x-4">
                {fileSaved && <span className="text-green-700">Сохранено!</span>}
                <button onClick={handleSaveFile} disabled={fileSaving} className={`${retroButton} disabled:opacity-50`}>
                  {fileSaving ? '...' : 'Сохранить'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <header className="flex-shrink-0 p-2 border-b-2 border-gray-500 flex justify-between items-center">
        <h1 className="text-xl font-bold">AI Sentinel</h1>
        <div className="flex items-center space-x-4">
          <select value={persona} onChange={e => setPersona(e.target.value)} className={retroInputClass}>
            <option>Помощник</option>
            <option>Кодер</option>
            <option>Аналитик</option>
          </select>
          <button onClick={() => setShowSettings(true)} className={retroButton}>Настройки</button>
        </div>
      </header>

      <div className="flex-grow flex h-full overflow-hidden">
        <div className="w-1/4 flex-shrink-0 border-r-2 border-gray-500 flex flex-col">
          <div className="p-2 border-b-2 border-gray-500 flex justify-between">
            <h2 className="font-bold">Файлы</h2>
            <div>
              <button onClick={() => fileInputRef.current?.click()} className={retroButton}>+</button>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
            </div>
          </div>
          <div className="flex-grow overflow-y-auto p-2">
            {currentPath && <div className="pb-2"><button onClick={goBack} className={retroButton}>..</button></div>}
            {files.map(file => (
              <div key={file.name} className="flex items-center justify-between p-1 hover:bg-blue-700 hover:text-white" onDoubleClick={() => handleFileClick(file)}>
                <div className="flex items-center truncate cursor-pointer" onClick={() => handleFileClick(file)}>
                  <span className="mr-2">{file.isDirectory ? '[DIR]' : '[FILE]'}</span>
                  <span className="truncate">{file.name}</span>
                </div>
                {!file.isDirectory && (
                  <button onClick={(e) => { e.stopPropagation(); handleDeleteFile(file.path); }} className="px-2 text-red-500 hover:text-red-700">X</button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="w-3/4 flex flex-col h-full">
          <div ref={messagesEndRef} className="flex-grow p-4 overflow-y-auto space-y-4">
            {messages.map((msg, index) => (
              <div key={index} className={`p-2 w-fit max-w-xl ${msg.role === 'user' ? 'ml-auto bg-blue-200 border-2 border-blue-300' : 'mr-auto bg-white border-2 border-gray-400'}`}>
                <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: msg.content.replace(/\n/g, '<br />') }}></div>
              </div>
            ))}
            {loading && <div className="mr-auto">...</div>}
          </div>

          <div className="flex-shrink-0 p-4 border-t-2 border-gray-500">
            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className={retroInputClass}
                placeholder={`Cообщение (${persona})...`}
              />
              <button onClick={handleSendMessage} disabled={loading} className={`${retroButton} disabled:opacity-50`}>
                {loading ? '...' : 'Отправить'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;