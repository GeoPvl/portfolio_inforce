(function (window) {
    'use strict';

    const aiForm = document.getElementById('ai-coach-form');
    const focusSelect = document.getElementById('ai-focus-area');
    const levelSelect = document.getElementById('ai-skill-level');
    const customTopicInput = document.getElementById('ai-custom-topic');
    const apiKeyInput = document.getElementById('ai-api-key');
    const saveKeyBtn = document.getElementById('save-key-btn');
    const keyStatus = document.getElementById('key-status');

    const aiError = document.getElementById('ai-error');
    const aiLoading = document.getElementById('ai-loading');
    const recommendationsGrid = document.getElementById('ai-recommendations');
    const quizContainer = document.getElementById('ai-quiz-container');

    const KNOWLEDGE_BASE_URL = './knowledge_base/knowledge-base.json';
    let knowledgeBase = null;

    async function loadKnowledgeBase() {
        if (knowledgeBase) return knowledgeBase;

        const response = await fetch(KNOWLEDGE_BASE_URL);
        if (!response.ok) {
            throw new Error(`Неуспешно зареждане на базата знания (HTTP ${response.status}).`);
        }

        knowledgeBase = await response.json();
        return knowledgeBase;
    }

    async function initAiPage() {
        if (!aiForm) return "Error: No AI Form found.";

        const savedKey = window.PortfolioStorage.getUserApiKey();
        if (savedKey && apiKeyInput) {
            apiKeyInput.value = savedKey;
            showKeyStatus('Активен е ключ за текущата браузър сесия (не се записва в кода).');
        }

        if (saveKeyBtn) {
            saveKeyBtn.addEventListener('click', function () {
                window.PortfolioStorage.setUserApiKey(apiKeyInput.value);
                if (apiKeyInput.value.trim()) {
                    showKeyStatus('Ключът е запазен само временно в sessionStorage за тази сесия.');
                } else {
                    showKeyStatus('Ключът е изчистен. Използва се вграденият локален AI аналитичен режим.');
                }
            });
        }

        aiForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const area = focusSelect.value;
            const level = levelSelect.value;
            const customTopic = customTopicInput.value.trim();

            await generateAiPlan(area, level, customTopic);
        });

        try {
            await loadKnowledgeBase();
        } catch (err) {
            showAiError(`Предупреждение: ${err.message}`);
        }
    }

    async function generateAiPlan(area, level, customTopic) {
        hideAiError();
        recommendationsGrid.innerHTML = '';
        quizContainer.innerHTML = '';
        aiLoading.classList.remove('hidden');

        const userKey = window.PortfolioStorage.getUserApiKey();

        try {
            let planData;
            if (userKey) {
                planData = await fetchExternalOpenAiPlan(userKey, area, level, customTopic);
            } else {
                // Симулация на асинхронна обработка чрез локален интелигентен генератор
                await new Promise((resolve) => setTimeout(resolve, 450));
                planData = await buildSmartLocalPlan(area, level, customTopic);
            }

            aiLoading.classList.add('hidden');
            renderRecommendations(planData.recommendations);
            renderQuiz(planData.quiz);
        } catch (err) {
            aiLoading.classList.add('hidden');
            showAiError(`Грешка при AI заявката: ${err.message}. Превключете към вградения режим, като изчистите ключа.`);
        }
    }

    async function fetchExternalOpenAiPlan(apiKey, area, level, customTopic) {
        const currentGoals = window.PortfolioStorage.getGoals().map((g) => g.text).join('; ');
        const prompt = [
            'Ти си ментор по софтуерно инженерство. Отговори само на български език в чист JSON формат без markdown.',
            `Област: ${area}, Ниво: ${level}, Допълнителна тема: ${customTopic || 'няма'}.`,
            `Текущи цели на кандидата: ${currentGoals || 'няма'}.`,
            'Върни JSON със структура: {"recommendations":[{"title":"...","step":"..."},{"title":"...","step":"..."}],"quiz":{"question":"...","options":["...","...","..."],"correctIndex":0,"explanation":"..."}}'
        ].join(' ');

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.5
            })
        });

        if (!response.ok) {
            throw new Error(`API сървърът върна статус ${response.status}`);
        }

        const data = await response.json();
        const rawText = data.choices[0].message.content.trim();
        return JSON.parse(rawText);
    }

    async function buildSmartLocalPlan(area, level, customTopic) {
        const kb = await loadKnowledgeBase();
        const selected = kb[area] || kb.architecture;
        const recs = selected.recommendations.map((item) => ({
            title: `${item.title} [${level}]`,
            step: item.step
        }));

        if (customTopic) {
            recs.unshift({
                title: `Персонализирана цел: ${customTopic} (${level})`,
                step: `Създайте минимален работещ прототип по темата "${customTopic}", измерете производителността и документирайте резултатите в README.`
            });
        }

        const chosenQuiz = selected.recommendations[0].quiz;
        return {
            recommendations: recs,
            quiz: chosenQuiz
        };
    }

    function renderRecommendations(items) {
        items.forEach((rec) => {
            const card = document.createElement('article');
            card.className = 'data-card';

            const top = document.createElement('div');
            const title = document.createElement('h4');
            title.textContent = rec.title;

            const step = document.createElement('p');
            step.textContent = `Препоръчана стъпка: ${rec.step}`;

            top.appendChild(title);
            top.appendChild(step);

            const addBtn = document.createElement('button');
            addBtn.type = 'button';
            addBtn.className = 'btn-primary btn-sm';
            addBtn.textContent = '+ Добави към учебния план';
            addBtn.addEventListener('click', function () {
                const res = window.PortfolioStorage.addGoalItem(rec.title);
                if (res.ok) {
                    addBtn.textContent = 'Добавено в Начало!';
                    addBtn.disabled = true;
                } else {
                    alert(res.error);
                }
            });

            card.appendChild(top);
            card.appendChild(addBtn);
            recommendationsGrid.appendChild(card);
        });
    }

    function renderQuiz(quiz) {
        if (!quiz) return "Error: No Quiz found.";

        const panel = document.createElement('div');
        panel.className = 'panel';

        const heading = document.createElement('h3');
        heading.textContent = `Бърз технически тест: ${quiz.question}`;

        const optionsDiv = document.createElement('div');
        optionsDiv.className = 'quiz-options';

        const feedback = document.createElement('div');
        feedback.className = 'status-banner info hidden mt-3';

        quiz.options.forEach((optText, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'quiz-option';
            btn.textContent = `${idx + 1}. ${optText}`;

            btn.addEventListener('click', function () {
                const allBtns = optionsDiv.querySelectorAll('.quiz-option');
                allBtns.forEach((b, i) => {
                    b.disabled = true;
                    if (i === quiz.correctIndex) {
                        b.classList.add('correct');
                    }
                });

                if (idx === quiz.correctIndex) {
                    feedback.className = 'status-banner success mt-3';
                    feedback.textContent = `Верен отговор! ${quiz.explanation}`;
                } else {
                    btn.classList.add('wrong');
                    feedback.className = 'error-message mt-3';
                    feedback.textContent = `Грешен отговор. ${quiz.explanation}`;
                }
            });

            optionsDiv.appendChild(btn);
        });

        panel.appendChild(heading);
        panel.appendChild(optionsDiv);
        panel.appendChild(feedback);
        quizContainer.appendChild(panel);
    }

    function showKeyStatus(msg) {
        keyStatus.textContent = msg;
        keyStatus.classList.remove('hidden');
    }

    function showAiError(msg) {
        aiError.textContent = msg;
        aiError.classList.remove('hidden');
    }

    function hideAiError() {
        aiError.textContent = '';
        aiError.classList.add('hidden');
    }

    document.addEventListener('DOMContentLoaded', initAiPage);
})(window);
