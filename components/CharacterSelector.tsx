import React from 'react';
import { CharacterPosition } from '../types';

interface CharacterSelectorProps {
    selected: CharacterPosition;
    onSelect: (position: CharacterPosition) => void;
}

const CharacterSelector: React.FC<CharacterSelectorProps> = ({ selected, onSelect }) => {
    return (
        <div className="w-full flex flex-col items-center gap-4">
             <h3 className="text-lg font-semibold text-slate-700">3. Pilih posisi karakter yang akan diganti</h3>
            <div className="flex gap-4">
                <button
                    onClick={() => onSelect('kiri')}
                    className={`px-8 py-3 rounded-xl font-semibold transition-all duration-200 ${selected === 'kiri' ? 'bg-sky-500 text-white shadow-lg shadow-sky-200 transform -translate-y-0.5' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-sky-200'}`}
                >
                    Karakter Kiri
                </button>
                <button
                    onClick={() => onSelect('kanan')}
                    className={`px-8 py-3 rounded-xl font-semibold transition-all duration-200 ${selected === 'kanan' ? 'bg-sky-500 text-white shadow-lg shadow-sky-200 transform -translate-y-0.5' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-sky-200'}`}
                >
                    Karakter Kanan
                </button>
            </div>
        </div>
    );
};

export default CharacterSelector;