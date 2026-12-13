(function (window) {
    'use strict';

    const STORAGE_KEYS = {
        GOALS: 'inforce_portfolio_goals',
        THEME: 'inforce_portfolio_theme',
        AI_API_KEY: 'inforce_portfolio_ai_key'
    };

    const INITIAL_GOALS = [
        {
            id: 'goal-1',
            text: 'Оптимизация на структури от данни в C# (BenchmarkDotNet за алокация на памет)',
            completed: false
        },
        {
            id: 'goal-2',
            text: 'Архитектура на високотоварни микроуслуги с Java Spring Boot (REST API & VisualVM)',
            completed: false
        },
        {
            id: 'goal-3',
            text: 'Оптимизация на ниско ниво (Garbage Collector в .NET CLR и Luau VM)',
            completed: false
        }
    ];

    function getTheme() {
        return localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
    }

    function setTheme(theme) {
        localStorage.setItem(STORAGE_KEYS.THEME, theme);
    }

    function getGoals() {
        const stored = localStorage.getItem(STORAGE_KEYS.GOALS);
        if (!stored) {
            saveGoals([...INITIAL_GOALS]);
            return [...INITIAL_GOALS];
        }
        try {
            const parsed = JSON.parse(stored);
            return Array.isArray(parsed) ? parsed : [...INITIAL_GOALS];
        } catch (error) {
            saveGoals([...INITIAL_GOALS]);
            return [...INITIAL_GOALS];
        }
    }

    function saveGoals(goals) {
        localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
    }

    function normalizeGoalText(text) {
        return text.trim().toLowerCase().replace(/\s+/g, ' ');
    }

    function addGoalItem(text) {
        const trimmed = text.trim();
        if (trimmed.length === 0) {
            return { ok: false, error: 'Грешка: Текстът на целта не може да бъде празен.' };
        }
        if (trimmed.length > 1000) {
            return { ok: false, error: 'Грешка: Текстът е твърде дълъг (максимум 1000 символа).' };
        }

        const currentGoals = getGoals();
        const normalized = normalizeGoalText(trimmed);
        const exists = currentGoals.some((g) => normalizeGoalText(g.text) === normalized);

        if (exists) {
            return { ok: false, error: 'Грешка: Тази учебна цел вече съществува в списъка.' };
        }

        const newGoal = {
            id: 'goal-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            text: trimmed,
            completed: false
        };

        currentGoals.push(newGoal);
        saveGoals(currentGoals);
        return { ok: true, goal: newGoal, goals: currentGoals };
    }

    function getUserApiKey() {
        return sessionStorage.getItem(STORAGE_KEYS.AI_API_KEY) || '';
    }

    function setUserApiKey(key) {
        const cleaned = key.trim();
        if (cleaned) {
            sessionStorage.setItem(STORAGE_KEYS.AI_API_KEY, cleaned);
        } else {
            sessionStorage.removeItem(STORAGE_KEYS.AI_API_KEY);
        }
    }

    window.PortfolioStorage = {
        getTheme,
        setTheme,
        getGoals,
        saveGoals,
        addGoalItem,
        getUserApiKey,
        setUserApiKey
    };
})(window);
