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

    const KNOWLEDGE_BASE = {
        csharp: {
            recommendations: [
                {
                    title: 'Анализ на паметта с Span<T> и Memory<T>',
                    step: 'Напишете малък бенчмарк с BenchmarkDotNet, сравняващ string.Substring() спрямо ReadOnlySpan<char>.Slice().',
                    quiz: {
                        question: 'Кое е основното предимство на Span<T> в C#?',
                        options: [
                            'Позволява работа с непрекъсната памет без допълнителни heap алокации',
                            'Автоматично сериализира обекти в JSON формат',
                            'Заменя изцяло Garbage Collector в .NET'
                        ],
                        correctIndex: 0,
                        explanation: 'Span<T> е ref struct, който предоставя безопасен достъп до памет без заделяне на нови обекти в heap-а.'
                    }
                },
                {
                    title: 'Асинхронно програмиране (async/await & ValueTask)',
                    step: 'Създайте метод с кеширан резултат и измерете разликата между Task<T> и ValueTask<T>.',
                    quiz: {
                        question: 'Кога е подходящо да използваме ValueTask<T> вместо Task<T>?',
                        options: [
                            'Когато операцията често завършва синхронно и искаме да избегнем алокация на Task обект',
                            'Винаги, когато извикваме външно REST API',
                            'Когато искаме да изчакаме един и същи Task множество пъти едновременно'
                        ],
                        correctIndex: 0,
                        explanation: 'ValueTask<T> избягва алокацията в heap при синхронно завършване, но не бива да се await-ва повече от веднъж.'
                    }
                }
            ]
        },
        java: {
            recommendations: [
                {
                    title: 'REST API архитектура със Spring Boot и DTO валидация',
                    step: 'Изградете Controller + Service + Repository слоеве с @Valid и глобален @ControllerAdvice за грешки.',
                    quiz: {
                        question: 'Каква е ролята на @RestControllerAdvice в Spring Boot?',
                        options: [
                            'Централизира обработката на изключения и връща структурирани HTTP отговори',
                            'Ускорява SQL заявките към базата данни',
                            'Генерира автоматично HTML шаблони'
                        ],
                        correctIndex: 0,
                        explanation: '@RestControllerAdvice прихваща изключения от контролерите и връща консистентен JSON отговор за грешка.'
                    }
                },
                {
                    title: 'Многонишковост и ExecutorService в Java',
                    step: 'Симулирайте паралелна обработка на 100 задачи с FixedThreadPool и профилирайте нишките във VisualVM.',
                    quiz: {
                        question: 'Защо използваме ThreadPool вместо да създаваме нов Thread за всяка задача?',
                        options: [
                            'Преизползва съществуващи нишки и ограничава разхода на памет и CPU при превключване на контекста',
                            'Премахва нуждата от синхронизация на споделени данни',
                            'Позволява на Java да работи без JVM'
                        ],
                        correctIndex: 0,
                        explanation: 'Създаването на нишки е скъпа операция; ThreadPool преизползва нишките и контролира натоварването.'
                    }
                }
            ]
        },
        luau: {
            recommendations: [
                {
                    title: 'Оптимизация на таблици и метатаблици в Luau',
                    step: 'Тествайте предварително алокиране на масиви с table.create() спрямо динамично разширяване.',
                    quiz: {
                        question: 'Какво прави функцията table.create(count, value) в Luau?',
                        options: [
                            'Предварително заделя памет за масив с фиксиран размер и избягва многократно преоразмеряване',
                            'Създава криптирана база данни',
                            'Изтрива всички метатаблици в скрипта'
                        ],
                        correctIndex: 0,
                        explanation: 'Предварителното заделяне на капацитет намалява rehash операциите и натоварването върху GC.'
                    }
                },
                {
                    title: 'Сигурна клиент-сървър архитектура и валидация',
                    step: 'Приложете rate-limiting и проверка на типовете на сървъра за всички входящи мрежови събития.',
                    quiz: {
                        question: 'Къде трябва да се извършва окончателната проверка на данните в мултиплейър игра?',
                        options: [
                            'Винаги на сървъра, защото клиентските данни могат да бъдат манипулирани',
                            'Само на клиента за по-бърза реакция',
                            'В CSS файла на интерфейса'
                        ],
                        correctIndex: 0,
                        explanation: 'Сървърът е единственият доверен източник на истина (Server Authority).'
                    }
                }
            ]
        },
        architecture: {
            recommendations: [
                {
                    title: 'Разделяне на отговорностите (Separation of Concerns)',
                    step: 'Разделете логиката за достъп до данни (Storage/API), бизнес правилата и манипулацията на DOM в отделни модули.',
                    quiz: {
                        question: 'Защо разделяме HTML, CSS и JavaScript в отделни файлове и модули?',
                        options: [
                            'Подобрява четимостта, улеснява поддръжката, кеширането и повторното използване на кода',
                            'Задължително е, иначе браузърът отказва да зареди страницата',
                            'Прави променливите в JavaScript глобални по подразбиране'
                        ],
                        correctIndex: 0,
                        explanation: 'Чистото разделяне на структура, стил и поведение прави кода лесен за тестване и разширяване.'
                    }
                },
                {
                    title: 'Сигурна работа с външни API и ключове',
                    step: 'Използвайте променливи на средата на сървъра или потребителски въведен ключ в sessionStorage, без да качвате ключове в GitHub.',
                    quiz: {
                        question: 'Защо не бива да записваме таен API ключ директно във frontend кода в GitHub?',
                        options: [
                            'Всеки потребител или бот може да прочете ключа и да злоупотреби с квотата ви',
                            'JavaScript не поддържа текстови низове по-дълги от 20 символа',
                            'GitHub автоматично изтрива всички .js файлове'
                        ],
                        correctIndex: 0,
                        explanation: 'Frontend кодът е публично достъпен в браузъра, затова тайните ключове никога не трябва да се хардкодват в него.'
                    }
                }
            ]
        }
    };

    function initAiPage() {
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
                planData = buildSmartLocalPlan(area, level, customTopic);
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

    function buildSmartLocalPlan(area, level, customTopic) {
        const selected = KNOWLEDGE_BASE[area] || KNOWLEDGE_BASE.architecture;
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
