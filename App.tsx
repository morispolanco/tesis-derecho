import React, { useState, useCallback, useMemo } from 'react';
import { GoogleGenAI } from '@google/genai';
import { SetupScreen } from './components/SetupScreen';
import { WritingScreen } from './components/WritingScreen';
import {
  Thesis,
  Section,
  Chapter,
  GenerationStatus,
  LawBranch,
} from './types';
import { THESIS_TEMPLATE } from './constants';

const App: React.FC = () => {
  const [thesis, setThesis] = useState<Thesis | null>(null);
  const [error, setError] = useState<string>('');

  const ai = useMemo(() => {
    if (!process.env.API_KEY) {
      setError("API Key for Gemini is not configured.");
      return null;
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }, []);

  const handleStartThesis = (
    branch: LawBranch,
    title: string,
    author: string
  ) => {
    const initialStructure = THESIS_TEMPLATE.map((item) => {
      if ('sections' in item) {
        return {
          ...item,
          sections: item.sections.map((sec) => ({
            ...sec,
            content: '',
            status: GenerationStatus.Pending,
            references: [],
          })),
        };
      }
      return {
        ...item,
        content: '',
        status: GenerationStatus.Pending,
        references: [],
      };
    });

    setThesis({
      branch,
      title,
      author,
      structure: initialStructure,
      wordCount: 0,
    });
  };

  const updateSection = useCallback((
    path: { chapterIndex?: number; sectionIndex: number },
    updates: Partial<Section>
  ) => {
    setThesis((prevThesis) => {
      if (!prevThesis) return null;

      const newStructure = JSON.parse(JSON.stringify(prevThesis.structure));
      let targetSection: Section;

      if (path.chapterIndex !== undefined) {
        const chapter = newStructure[path.chapterIndex] as Chapter;
        targetSection = chapter.sections[path.sectionIndex];
        chapter.sections[path.sectionIndex] = { ...targetSection, ...updates };
      } else {
        targetSection = newStructure[path.sectionIndex] as Section;
        newStructure[path.sectionIndex] = { ...targetSection, ...updates };
      }
      
      const updatedThesis = {
        ...prevThesis,
        structure: newStructure,
      };

      if (updates.content !== undefined) {
        const totalWords = updatedThesis.structure.reduce((acc, item) => {
            if ('sections' in item) {
                return acc + item.sections.reduce((chapAcc, sec) => chapAcc + (sec.content?.split(/\s+/).filter(Boolean).length || 0), 0);
            }
            return acc + (item.content?.split(/\s+/).filter(Boolean).length || 0);
        }, 0);
        updatedThesis.wordCount = totalWords;
      }


      return updatedThesis;
    });
  }, []);
  
  if (!ai) {
    return (
      <div className="flex items-center justify-center h-screen bg-red-100 text-red-800">
        <div className="text-center p-8 bg-white rounded-lg shadow-md">
          <h1 className="text-2xl font-bold mb-4">Error de Configuración</h1>
          <p>{error || "La clave de API para Gemini no está disponible. Asegúrese de que la variable de entorno process.env.API_KEY esté configurada."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {thesis ? (
        <WritingScreen
          thesis={thesis}
          ai={ai}
          updateSection={updateSection}
        />
      ) : (
        <SetupScreen onStart={handleStartThesis} ai={ai} />
      )}
    </div>
  );
};

export default App;