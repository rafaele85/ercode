import { useState, useEffect } from 'react';
import { loadInputHistory, saveInputHistory } from './historyStorage.js';

export const useInputHistory = (projectRoot: string) => {
    const [history, setHistory] = useState<string[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [draft, setDraft] = useState('');

    useEffect(() => {
        setHistory(loadInputHistory(projectRoot));
    }, [projectRoot]);

    const addToHistory = (value: string) => {
        if (value.trim()) {
            const newHistory = [...history, value];
            setHistory(newHistory);
            saveInputHistory(projectRoot, newHistory);
        }
        setHistoryIndex(-1);
        setDraft('');
    };

    const navigateUp = (currentInput: string): string => {
        if (history.length === 0) {
            return currentInput;
        }

        if (historyIndex === -1) {
            setDraft(currentInput);
            setHistoryIndex(history.length - 1);
            return history[history.length - 1];
        }

        if (historyIndex > 0) {
            setHistoryIndex(historyIndex - 1);
            return history[historyIndex - 1];
        }

        return history[0];
    };

    const navigateDown = (): string => {
        if (historyIndex === -1) {
            return draft;
        }

        if (historyIndex < history.length - 1) {
            setHistoryIndex(historyIndex + 1);
            return history[historyIndex + 1];
        }

        setHistoryIndex(-1);
        return draft;
    };

    return { addToHistory, navigateUp, navigateDown };
};