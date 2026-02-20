import React from 'react';

interface PromptModalProps {
    isOpen: boolean;
    prompt: string;
    onConfirm: () => void;
    onCancel: () => void;
    isLoading: boolean;
}

const PromptModal: React.FC<PromptModalProps> = ({ isOpen, prompt, onConfirm, onCancel, isLoading }) => {
    if (!isOpen) {
        return null;
    }

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900 bg-opacity-40 backdrop-blur-sm transition-opacity"
            aria-modal="true"
            role="dialog"
        >
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full m-4 transform transition-all border border-slate-100">
                <div className="p-8">
                    <h2 className="text-2xl font-bold text-slate-800 mb-4">Confirm Prompt</h2>
                    <div className="max-h-60 overflow-y-auto bg-slate-50 p-5 rounded-xl border border-slate-200 mb-8">
                        <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{prompt}</p>
                    </div>
                    <div className="flex justify-end gap-4">
                        <button
                            onClick={onCancel}
                            disabled={isLoading}
                            className="px-6 py-3 rounded-xl font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-800 transition-colors duration-200 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onConfirm}
                            disabled={isLoading}
                            className="px-8 py-3 rounded-xl font-semibold text-white bg-sky-500 hover:bg-sky-600 transition-all duration-200 disabled:opacity-50 shadow-lg shadow-sky-100"
                        >
                            {isLoading ? 'Generating...' : 'Confirm & Generate'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PromptModal;