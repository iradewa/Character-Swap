import React from 'react';
import { CharacterGender } from '../types';

interface GenderSelectorProps {
    title: string;
    selected: CharacterGender;
    onSelect: (gender: CharacterGender) => void;
}

const GenderSelector: React.FC<GenderSelectorProps> = ({ title, selected, onSelect }) => {
    return (
        <div className="w-full flex flex-col items-center gap-4">
            <h3 className="text-lg font-semibold text-slate-700">{title}</h3>
            <div className="flex gap-4">
                <button
                    onClick={() => onSelect('pria')}
                    className={`px-8 py-3 rounded-xl font-semibold transition-all duration-200 ${selected === 'pria' ? 'bg-sky-500 text-white shadow-lg shadow-sky-200 transform -translate-y-0.5' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-sky-200'}`}
                >
                    Pria
                </button>
                <button
                    onClick={() => onSelect('wanita')}
                    className={`px-8 py-3 rounded-xl font-semibold transition-all duration-200 ${selected === 'wanita' ? 'bg-sky-500 text-white shadow-lg shadow-sky-200 transform -translate-y-0.5' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-sky-200'}`}
                >
                    Wanita
                </button>
            </div>
        </div>
    );
};

export default GenderSelector;