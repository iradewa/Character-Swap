import React, { useState, useCallback } from 'react';
import { CharacterPosition, CharacterGender } from './types';
import { swapCharacters, getSwapPrompt } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import CharacterSelector from './components/CharacterSelector';
import GenderSelector from './components/GenderSelector';
import Spinner from './components/Spinner';
import PromptModal from './components/PromptModal';

const App: React.FC = () => {
    const [mainImage, setMainImage] = useState<string | null>(null);
    const [referenceImage, setReferenceImage] = useState<string | null>(null);
    const [selectedCharacter, setSelectedCharacter] = useState<CharacterPosition>('kiri');
    const [targetGender, setTargetGender] = useState<CharacterGender>('pria');
    const [referenceGender, setReferenceGender] = useState<CharacterGender>('wanita');
    const [additionalPrompt, setAdditionalPrompt] = useState<string>('');
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [isPromptModalOpen, setIsPromptModalOpen] = useState<boolean>(false);
    
    // resetKey is used to force re-mounting of child components like ImageUploader
    // to clear their internal state (file previews)
    const [resetKey, setResetKey] = useState<number>(0);
    
    const handleReset = useCallback(() => {
        if (window.confirm("Are you sure you want to reset all data and start over?")) {
            setMainImage(null);
            setReferenceImage(null);
            setSelectedCharacter('kiri');
            setTargetGender('pria');
            setReferenceGender('wanita');
            setAdditionalPrompt('');
            setGeneratedImage(null);
            setIsLoading(false);
            setError(null);
            setResetKey(prev => prev + 1);
        }
    }, []);

    const handleConfirmGenerate = useCallback(async () => {
        if (!mainImage || !referenceImage) {
            setError("Please upload both a main and a reference image.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        try {
            const result = await swapCharacters(
                mainImage, 
                referenceImage, 
                selectedCharacter, 
                targetGender, 
                referenceGender,
                additionalPrompt
            );
            setGeneratedImage(result);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("An unknown error occurred.");
            }
        } finally {
            setIsLoading(false);
            setIsPromptModalOpen(false);
        }
    }, [mainImage, referenceImage, selectedCharacter, targetGender, referenceGender, additionalPrompt]);
    
    const handleOpenPromptModal = () => {
        if (!mainImage || !referenceImage) {
            setError("Please upload both a main and a reference image.");
            return;
        }
        setError(null);
        setIsPromptModalOpen(true);
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-10">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-blue-600 drop-shadow-sm">
                        Gemini Photo Character Swap
                    </h1>
                    <p className="mt-3 text-lg text-slate-600">
                        Replace a character in your photo using AI.
                    </p>
                </header>

                <main>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        <ImageUploader 
                            key={`main-${resetKey}`}
                            title="1. Upload Main Photo" 
                            onImageUpload={setMainImage} 
                        />
                        <ImageUploader 
                            key={`ref-${resetKey}`}
                            title="2. Upload Reference Photo" 
                            onImageUpload={setReferenceImage} 
                        />
                    </div>

                    <div className="flex flex-col items-center justify-center gap-8 mb-8 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                        <CharacterSelector selected={selectedCharacter} onSelect={setSelectedCharacter} />
                        <GenderSelector 
                            title="4. Gender of character to replace"
                            selected={targetGender}
                            onSelect={setTargetGender}
                        />
                        <GenderSelector 
                            title="5. Gender of reference character"
                            selected={referenceGender}
                            onSelect={setReferenceGender}
                        />

                        <div className="w-full max-w-2xl flex flex-col items-center gap-4">
                            <h3 className="text-lg font-semibold text-slate-700">6. Instruksi Tambahan (Opsional)</h3>
                            <textarea
                                className="w-full p-4 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 transition-all outline-none resize-none text-slate-700 bg-slate-50 focus:bg-white"
                                rows={3}
                                placeholder="Contoh: Ubah warna baju menjadi merah, pastikan ekspresi tersenyum..."
                                value={additionalPrompt}
                                onChange={(e) => setAdditionalPrompt(e.target.value)}
                            />
                        </div>
                        
                        <div className="flex gap-4 w-full max-w-md justify-center mt-4">
                            <button
                                onClick={handleReset}
                                disabled={isLoading}
                                className="px-8 py-3 rounded-xl border border-red-200 text-red-500 font-medium hover:bg-red-50 hover:text-red-600 transition-colors duration-200"
                            >
                                Reset All
                            </button>
                            <button
                                onClick={handleOpenPromptModal}
                                disabled={!mainImage || !referenceImage || isLoading}
                                className="flex-1 inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-bold rounded-xl text-white bg-sky-500 hover:bg-sky-600 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-sky-200 hover:shadow-sky-300 transform hover:-translate-y-0.5"
                            >
                                {isLoading ? <Spinner /> : 'Generate Image'}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="text-center bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-8">
                            <p><strong>Error:</strong> {error}</p>
                        </div>
                    )}

                    {isLoading && (
                         <div className="text-center p-8 bg-white rounded-xl shadow-sm border border-slate-100">
                            <p className="text-xl font-medium text-sky-600 animate-pulse">✨ AI is working its magic... Please wait.</p>
                        </div>
                    )}
                    
                    {generatedImage && (
                        <div className="mt-10 animate-fade-in">
                            <h2 className="text-3xl font-bold text-center mb-8 text-slate-800">Result</h2>
                            <div className="flex justify-center">
                                <div className="w-full max-w-3xl bg-white p-3 rounded-2xl shadow-2xl border border-slate-100">
                                    <img src={generatedImage} alt="Generated result" className="w-full h-auto rounded-xl" />
                                </div>
                            </div>
                        </div>
                    )}

                </main>
                
                <PromptModal
                    isOpen={isPromptModalOpen}
                    prompt={getSwapPrompt(selectedCharacter, targetGender, referenceGender, additionalPrompt)}
                    onConfirm={handleConfirmGenerate}
                    onCancel={() => setIsPromptModalOpen(false)}
                    isLoading={isLoading}
                />
            </div>
        </div>
    );
};

export default App;
