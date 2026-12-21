(function (window) {
    'use strict';

    let goals = [];
    let currentFilter = 'all';

    const goalForm = document.getElementById('goal-form');
    const goalInput = document.getElementById('goal-input');
    const errorMessage = document.getElementById('error-message');
    const goalsList = document.getElementById('goals-list');
    const emptyState = document.getElementById('empty-state');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const clearAllBtn = document.getElementById('clear-all-btn');

    const statTotal = document.getElementById('stat-total');
    const statCompleted = document.getElementById('stat-completed');
    const statPercent = document.getElementById('stat-percent');
    const progressBarFill = document.getElementById('progress-bar-fill');

    function initTracker() {
        if (!goalForm) return "Error: No goal form found.";
        goals = window.PortfolioStorage.getGoals();
        bindEvents();
        render();
    }

    function handleAddGoal(text) {
        const result = window.PortfolioStorage.addGoalItem(text);
        if (!result.ok) {
            showError(result.error);
            return "Error: Couldn't add goal.";
        }
        hideError();
        goals = result.goals;
        goalInput.value = '';
        render();
    }

    function toggleGoalStatus(id) {
        const target = goals.find((g) => g.id === id);
        if (!target) return "Error: No target found to toggle.";
        target.completed = !target.completed;
        window.PortfolioStorage.saveGoals(goals);
        render();
    }

    function deleteGoal(id) {
        const target = goals.find((g) => g.id === id);
        if (!target) return "Error: No target found to delete.";

        if (confirm(`Сигурни ли сте, че искате да изтриете целта:\n"${target.text}"?`)) {
            goals = goals.filter((g) => g.id !== id);
            window.PortfolioStorage.saveGoals(goals);
            render();
        }
    }

    function clearAllGoals() {
        if (goals.length === 0) return "Error: No goals found.";
        if (confirm('Сигурни ли сте, че искате да изтриете ВСИЧКИ учебни цели?')) {
            goals = [];
            window.PortfolioStorage.saveGoals(goals);
            render();
        }
    }

    function createGoalElement(goal) {
        const li = document.createElement('li');
        li.className = `goal-item ${goal.completed ? 'completed' : ''}`;
        li.setAttribute('data-id', goal.id);

        const contentDiv = document.createElement('div');
        contentDiv.className = 'goal-content';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'goal-checkbox';
        checkbox.checked = goal.completed;
        checkbox.addEventListener('change', () => toggleGoalStatus(goal.id));

        const textSpan = document.createElement('span');
        textSpan.className = 'goal-text';
        textSpan.textContent = goal.text;

        contentDiv.appendChild(checkbox);
        contentDiv.appendChild(textSpan);

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-danger btn-sm';
        deleteBtn.textContent = 'Изтрий';
        deleteBtn.addEventListener('click', () => deleteGoal(goal.id));

        li.appendChild(contentDiv);
        li.appendChild(deleteBtn);

        return li;
    }

    function updateStats() {
        const total = goals.length;
        const completed = goals.filter((g) => g.completed).length;
        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

        statTotal.textContent = total;
        statCompleted.textContent = completed;
        statPercent.textContent = `${percentage}%`;
        progressBarFill.style.width = `${percentage}%`;
    }

    function renderList() {
        goalsList.innerHTML = '';

        const filtered = goals.filter((g) => {
            if (currentFilter === 'active') return !g.completed;
            if (currentFilter === 'completed') return g.completed;
            return true;
        });

        if (filtered.length === 0) {
            emptyState.classList.remove('hidden');
            if (goals.length === 0) {
                emptyState.textContent = 'Все още няма добавени учебни цели. Добавете първата си цел от формата по-горе!';
            } else if (currentFilter === 'active') {
                emptyState.textContent = 'Няма активни учебни цели.';
            } else {
                emptyState.textContent = 'Няма завършени учебни цели.';
            }
            return;
        }

        emptyState.classList.add('hidden');
        filtered.forEach((goal) => {
            goalsList.appendChild(createGoalElement(goal));
        });
    }

    function render() {
        updateStats();
        renderList();
    }

    function showError(msg) {
        errorMessage.textContent = msg;
        errorMessage.classList.remove('hidden');
    }

    function hideError() {
        errorMessage.textContent = '';
        errorMessage.classList.add('hidden');
    }

    function bindEvents() {
        goalForm.addEventListener('submit', function (e) {
            e.preventDefault();
            handleAddGoal(goalInput.value);
        });

        goalInput.addEventListener('input', function () {
            if (!errorMessage.classList.contains('hidden')) {
                hideError();
            }
        });

        filterBtns.forEach((btn) => {
            btn.addEventListener('click', function () {
                filterBtns.forEach((b) => b.classList.remove('active'));
                this.classList.add('active');
                currentFilter = this.getAttribute('data-filter');
                renderList();
            });
        });

        clearAllBtn.addEventListener('click', clearAllGoals);
    }

    document.addEventListener('DOMContentLoaded', initTracker);
})(window);
