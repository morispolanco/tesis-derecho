import React, { useState, useCallback, useMemo } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Thesis, ThesisItem, GenerationStatus, Section, Chapter, Reference, VerificationStatus } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { TOTAL_WORD_TARGET } from '../constants';

interface WritingScreenProps {
  thesis: Thesis;
  ai: GoogleGenAI;
  updateSection: (
    path: { chapterIndex?: number; sectionIndex: number },
    updates: Partial<Section>
  ) => void;
}

const ProgressBar: React.FC<{ value: number; max: number }> = ({ value, max }) => {
  const percentage = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
      <div
        className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
        style={{ width: `${percentage}%` }}
      ></div>
    </div>
  );
};

const VerificationIcon: React.FC<{ status: VerificationStatus }> = ({ status }) => {
    switch (status) {
        case 'verified':
            return <span title="Verificada" className="text-green-500">✅</span>;
        case 'unverified':
            return <span title="No se pudo verificar" className="text-red-500">❌</span>;
        case 'verifying':
            return <span className="w-4 h-4"><LoadingSpinner /></span>;
        default:
            return <span title="Pendiente de verificación" className="text-gray-400">❔</span>;
    }
}

export const WritingScreen: React.FC<WritingScreenProps> = ({ thesis, ai, updateSection }) => {
  const [activePath, setActivePath] = useState<{ chapterIndex?: number; sectionIndex: number }>({ sectionIndex: 0 });

  const flatSections = useMemo(() => {
    const sections: { path: { chapterIndex?: number; sectionIndex: number }; section: Section }[] = [];
    thesis.structure.forEach((item, itemIndex) => {
      if ('sections' in item) {
        item.sections.forEach((sec, secIndex) => {
          sections.push({ path: { chapterIndex: itemIndex, sectionIndex: secIndex }, section: sec });
        });
      } else {
        sections.push({ path: { sectionIndex: itemIndex }, section: item as Section });
      }
    });
    return sections;
  }, [thesis.structure]);
  
  const currentItem = useMemo(() => {
      if (activePath.chapterIndex !== undefined) {
          const chapter = thesis.structure[activePath.chapterIndex] as Chapter;
          return chapter.sections[activePath.sectionIndex];
      }
      return thesis.structure[activePath.sectionIndex] as Section;
  }, [thesis, activePath]);

  const currentIndex = flatSections.findIndex(s => 
      s.path.chapterIndex === activePath.chapterIndex && s.path.sectionIndex === activePath.sectionIndex
  );

  const handleGenerate = useCallback(async () => {
    const currentSection = currentItem;
    if (!currentSection) return;

    updateSection(activePath, { content: '', references: [], status: GenerationStatus.Generating });

    const contextContent = flatSections
        .slice(0, currentIndex)
        .map(s => `## ${s.section.title}\n${s.section.content}`)
        .join('\n\n');

    const prompt = `
Eres un académico experto en Derecho, especializado en ${thesis.branch}. Estás escribiendo una tesis de licenciatura en español titulada "${thesis.title}" para un estudiante llamado ${thesis.author}.

La tarea actual es escribir la sección: "${currentSection.title}".
Descripción de la sección: "${currentSection.description}".

Considera el siguiente contexto de las secciones ya escritas para mantener la coherencia (si existe):
---
${contextContent.slice(-5000)}
---

Instrucciones:
1.  Escribe un texto académico, bien estructurado y con un lenguaje formal y preciso, apropiado para una tesis en Guatemala.
2.  La sección debe tener una extensión aproximada de ${currentSection.wordTarget} palabras.
3.  **CRÍTICO Y OBLIGATORIO**: Debes usar la herramienta de Google Search para encontrar y citar fuentes **reales y verificables** (doctrina, jurisprudencia, legislación). Las referencias deben ser precisas.
4.  Formatea la salida en Markdown. No incluyas el título de la sección en el cuerpo del texto, solo el contenido.
5.  El contenido debe ser original, analítico y no simplemente una copia de textos legales.
6.  Al final de tu respuesta, después de todo el contenido, añade una sección titulada "Referencias APA:" seguida de una lista de las fuentes que utilizaste, cada una en una nueva línea y formateada en estilo APA 7.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                tools: [{googleSearch: {}}],
            }
        });

        const text = response.text;
        const [content, sources] = text.split("Referencias APA:");
        const referencesText = sources ? sources.split('\n').filter(ref => ref.trim() !== '') : [];
        
        const newReferences: Reference[] = [...new Set(referencesText)].map(ref => ({ text: ref, status: 'pending' }));
        updateSection(activePath, { content: content.trim(), status: GenerationStatus.Completed, references: newReferences });
    } catch (error) {
      console.error('Error generating content:', error);
      updateSection(activePath, { content: `Error al generar contenido: ${error instanceof Error ? error.message : String(error)}`, status: GenerationStatus.Error, references: [] });
    }
  }, [ai, thesis, activePath, updateSection, flatSections, currentIndex, currentItem]);

  const handleVerifyReference = useCallback(async (refIndex: number) => {
    const reference = currentItem.references[refIndex];
    if (!reference || reference.status === 'verifying') return;

    const updatedReferences = [...currentItem.references];
    updatedReferences[refIndex] = { ...reference, status: 'verifying' };
    updateSection(activePath, { references: updatedReferences });

    const verificationPrompt = `
    Actúa como un bibliotecario de investigación experto. Verifica si la siguiente referencia bibliográfica en formato APA 7 corresponde a una publicación real y accesible. Utiliza la búsqueda para confirmar su existencia en bases de datos académicas, catálogos de editoriales o repositorios confiables.

    Referencia a verificar: "${reference.text}"

    Responde ÚNICAMENTE con una de las siguientes dos palabras:
    - VERIFIED: Si encuentras evidencia clara de que la publicación existe.
    - UNVERIFIED: Si no puedes encontrar evidencia o sospechas que es incorrecta/inventada.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: verificationPrompt,
            config: {
                tools: [{googleSearch: {}}],
            }
        });
        const result = response.text.trim();
        const finalStatus: VerificationStatus = result.includes('VERIFIED') ? 'verified' : 'unverified';

        const finalReferences = [...currentItem.references];
        finalReferences[refIndex] = { ...reference, status: finalStatus };
        updateSection(activePath, { references: finalReferences });

    } catch (error) {
        console.error('Error verifying reference:', error);
        const errorReferences = [...currentItem.references];
        errorReferences[refIndex] = { ...reference, status: 'pending' }; // Revert on error
        updateSection(activePath, { references: errorReferences });
    }
  }, [ai, activePath, updateSection, currentItem]);

  const handleVerifyAll = () => {
    currentItem.references.forEach((ref, index) => {
        if(ref.status === 'pending') {
            handleVerifyReference(index);
        }
    });
  }

  const navigate = (direction: number) => {
      const newIndex = currentIndex + direction;
      if(newIndex >= 0 && newIndex < flatSections.length) {
          setActivePath(flatSections[newIndex].path);
      }
  }

  const exportToMarkdown = () => {
    let markdownContent = `# ${thesis.title}\n\n`;
    markdownContent += `**Autor:** ${thesis.author}\n`;
    markdownContent += `**Rama del Derecho:** ${thesis.branch}\n\n---\n\n`;

    let allVerifiedReferences: string[] = [];

    thesis.structure.forEach(item => {
      if ('sections' in item) {
        markdownContent += `## ${item.title}\n\n`;
        item.sections.forEach(sec => {
          markdownContent += `### ${sec.title}\n\n${sec.content}\n\n---\n\n`;
          sec.references.forEach(ref => {
            if(ref.status === 'verified') {
                allVerifiedReferences.push(ref.text);
            }
          })
        });
      } else {
        const section = item as Section;
        markdownContent += `## ${section.title}\n\n${section.content}\n\n---\n\n`;
        section.references.forEach(ref => {
            if(ref.status === 'verified') {
                allVerifiedReferences.push(ref.text);
            }
          })
      }
    });

    markdownContent += `## Bibliografía\n\n`;
    if (allVerifiedReferences.length > 0) {
        const sortedReferences = [...new Set(allVerifiedReferences)].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));
        sortedReferences.forEach(ref => {
            markdownContent += `- ${ref}\n`;
        });
    } else {
        markdownContent += `(No se han incluido referencias verificadas en esta tesis).\n`;
    }

    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${thesis.title.replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const completedSections = flatSections.filter(s => s.section.status === GenerationStatus.Completed).length;

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-1/4 bg-gray-800 text-white p-6 overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Estructura de la tesis</h2>
        <nav>
          <ul>
            {thesis.structure.map((item, itemIndex) => (
              <li key={item.id} className="my-2">
                {('sections' in item) ? (
                  <div>
                    <h3 className="font-semibold text-gray-300">{item.title}</h3>
                    <ul className="ml-4 mt-1 border-l border-gray-600">
                      {item.sections.map((sec, secIndex) => (
                        <li key={sec.id}>
                          <button onClick={() => setActivePath({ chapterIndex: itemIndex, sectionIndex: secIndex})} className={`w-full text-left px-2 py-1 rounded ${activePath.chapterIndex === itemIndex && activePath.sectionIndex === secIndex ? 'bg-indigo-600' : 'hover:bg-gray-700'}`}>
                            {sec.status === GenerationStatus.Completed ? '✅' : '📝'} {sec.title}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <button onClick={() => setActivePath({ sectionIndex: itemIndex })} className={`w-full text-left px-2 py-1 rounded font-semibold ${activePath.chapterIndex === undefined && activePath.sectionIndex === itemIndex ? 'bg-indigo-600' : 'hover:bg-gray-700'}`}>
                    {item.status === GenerationStatus.Completed ? '✅' : '📝'} {item.title}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="w-3/4 flex flex-col">
        <header className="bg-white shadow-md p-4 z-10">
          <h1 className="text-2xl font-bold truncate" title={thesis.title}>{thesis.title}</h1>
          <div className="flex justify-between items-center mt-2">
            <div className="text-sm text-gray-600">
              <p>Progreso: {completedSections} / {flatSections.length} secciones</p>
              <p>Conteo de palabras: ~{thesis.wordCount.toLocaleString('es')} / {TOTAL_WORD_TARGET.toLocaleString('es')}</p>
            </div>
             <button onClick={exportToMarkdown} disabled={completedSections < flatSections.length} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed">
              Exportar a Markdown
            </button>
          </div>
          <div className="mt-4">
             <ProgressBar value={thesis.wordCount} max={TOTAL_WORD_TARGET} />
          </div>
        </header>

        <div className="flex-grow p-8 overflow-y-auto bg-gray-100">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-2 text-gray-800">{currentItem.title}</h2>
            <p className="text-gray-600 italic mb-6">{currentItem.description}</p>
            
            <div className="flex items-center gap-4 my-6">
                <button onClick={() => navigate(-1)} disabled={currentIndex === 0} className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 disabled:opacity-50">
                    Anterior
                </button>
                <button
                    onClick={handleGenerate}
                    disabled={currentItem.status === GenerationStatus.Generating}
                    className="flex-1 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center justify-center gap-2"
                >
                    {currentItem.status === GenerationStatus.Generating && <LoadingSpinner />}
                    {currentItem.status === GenerationStatus.Completed ? 'Volver a Generar Sección' : 'Generar Sección con IA'}
                </button>
                 <button onClick={() => navigate(1)} disabled={currentIndex === flatSections.length - 1} className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 disabled:opacity-50">
                    Siguiente
                </button>
            </div>

            <article className="prose prose-lg max-w-none mt-8 border-t pt-8">
               {currentItem.status === GenerationStatus.Generating ? (
                   <div className="text-center text-gray-500">
                       <LoadingSpinner />
                       <p className="mt-2">Generando contenido... Esto puede tardar unos momentos.</p>
                   </div>
               ) : (
                   <div dangerouslySetInnerHTML={{ __html: currentItem.content.replace(/\n/g, '<br />') }} />
               )}
            </article>

            {currentItem.references && currentItem.references.length > 0 && (
                <div className="mt-8 border-t pt-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold text-gray-700">Referencias de esta sección</h3>
                        <button onClick={handleVerifyAll} className="text-sm px-3 py-1 bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200">
                            Verificar Todas
                        </button>
                    </div>
                    <ul className="space-y-3">
                        {currentItem.references.map((ref, index) => (
                            <li key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-md">
                                <button onClick={() => handleVerifyReference(index)} className="mt-1">
                                    <VerificationIcon status={ref.status} />
                                </button>
                                <p className="text-sm text-gray-800 flex-1">{ref.text}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};