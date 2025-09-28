
import React, { useState, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import { LawBranch } from '../types';
import { LAW_BRANCHES } from '../constants';
import { LoadingSpinner } from './LoadingSpinner';

interface SetupScreenProps {
  onStart: (branch: LawBranch, title: string, author: string) => void;
  ai: GoogleGenAI;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({ onStart, ai }) => {
  const [branch, setBranch] = useState<LawBranch>(LAW_BRANCHES[0]);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleSuggestTitle = useCallback(async () => {
    setIsSuggesting(true);
    setSuggestions([]);
    try {
      const prompt = `Sugiere 3 títulos académicos e innovadores para una tesis de licenciatura en ${branch}, en español. Los títulos deben ser formales y específicos. Responde únicamente con los 3 títulos, cada uno en una línea nueva, sin numeración ni introducciones.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const text = response.text;
      const suggestedTitles = text.split('\n').filter(t => t.trim() !== '');
      setSuggestions(suggestedTitles);
    } catch (error) {
      console.error('Error suggesting title:', error);
      alert('No se pudieron generar sugerencias. Por favor, inténtelo de nuevo.');
    } finally {
      setIsSuggesting(false);
    }
  }, [ai, branch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && author.trim()) {
      onStart(branch, title, author);
    } else {
      alert('Por favor, complete el título de la tesis y su nombre completo.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-gray-700 p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-8 md:p-12 space-y-8 transform transition-all hover:scale-105 duration-300">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800">Asistente de Tesis de Derecho</h1>
          <p className="text-gray-600 mt-2">Comencemos a estructurar tu proyecto final.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="author" className="block text-sm font-medium text-gray-700 mb-1">Tu Nombre Completo</label>
            <input
              id="author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Ej: Ana Sofía Rodríguez"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          <div>
            <label htmlFor="branch" className="block text-sm font-medium text-gray-700 mb-1">1. Selecciona la Rama del Derecho</label>
            <select
              id="branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value as LawBranch)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition"
            >
              {LAW_BRANCHES.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">2. Ingresa el Título de tu Tesis</label>
            <textarea
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Escribe el título aquí o genera sugerencias"
              rows={3}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={handleSuggestTitle}
              disabled={isSuggesting}
              className="px-6 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isSuggesting ? <LoadingSpinner /> : 'Sugerir Título con IA'}
            </button>
          </div>

          {suggestions.length > 0 && (
            <div className="space-y-3 p-4 bg-gray-50 rounded-md">
              <h3 className="font-semibold text-gray-700">Sugerencias:</h3>
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setTitle(s)}
                  className="w-full text-left p-3 bg-white rounded-md hover:bg-indigo-50 shadow-sm border border-gray-200 transition"
                >
                  <p className="text-sm text-gray-800">{s}</p>
                </button>
              ))}
            </div>
          )}

          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition disabled:bg-indigo-400"
            disabled={!title.trim() || !author.trim()}
          >
            Comenzar a Escribir Tesis
          </button>
        </form>
      </div>
    </div>
  );
};
