import React, { useState, useEffect } from 'react';
import { CharacterPreset, getCharacters } from '../services/nsfwService';
import { User, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';

interface CharacterSelectorProps {
    selectedCharacter: string;
    onSelect: (character: string) => void;
}

export const CharacterSelector: React.FC<CharacterSelectorProps> = ({ selectedCharacter, onSelect }) => {
    const [characters, setCharacters] = useState<CharacterPreset[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCharacters();
    }, []);

    const loadCharacters = async () => {
        try {
            const chars = await getCharacters();
            setCharacters(chars);
        } catch (error) {
            console.error('Erro ao carregar personagens:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <label className="text-xs font-bold text-neon-cyan uppercase tracking-widest ml-1 flex items-center gap-2">
                <User className="w-3 h-3" />
                Personagem
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {characters.map((char) => (
                    <button
                        key={char.nome}
                        onClick={() => onSelect(char.nome)}
                        className={clsx(
                            "relative p-4 rounded-xl border-2 transition-all duration-300 group",
                            selectedCharacter === char.nome
                                ? "border-cyan-500 bg-cyan-500/10 shadow-[0_0_20px_-5px_rgba(34,211,238,0.5)]"
                                : "border-white/10 bg-[#0A0A0F] hover:border-cyan-500/50 hover:bg-cyan-500/5"
                        )}
                    >
                        <div className="flex flex-col items-center gap-2">
                            <div className={clsx(
                                "w-12 h-12 rounded-full flex items-center justify-center transition-all",
                                selectedCharacter === char.nome
                                    ? "bg-cyan-500/20 text-cyan-400"
                                    : "bg-white/5 text-slate-500 group-hover:bg-cyan-500/10 group-hover:text-cyan-500"
                            )}>
                                {char.nome === 'Custom' ? (
                                    <Sparkles className="w-6 h-6" />
                                ) : (
                                    <User className="w-6 h-6" />
                                )}
                            </div>

                            <div className="text-center">
                                <div className={clsx(
                                    "font-bold text-sm",
                                    selectedCharacter === char.nome ? "text-cyan-400" : "text-white"
                                )}>
                                    {char.nome}
                                </div>
                                <div className="text-xs text-slate-500 mt-1 line-clamp-2">
                                    {char.descricao}
                                </div>
                            </div>
                        </div>

                        {selectedCharacter === char.nome && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-cyan-500 rounded-full flex items-center justify-center">
                                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            </div>
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
};
