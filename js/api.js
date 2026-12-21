(function (window) {
    'use strict';

    const searchForm = document.getElementById('github-search-form');
    const usernameInput = document.getElementById('github-username');
    const languageFilter = document.getElementById('language-filter');
    const statusBox = document.getElementById('api-status');
    const errorBox = document.getElementById('api-error');
    const profileContainer = document.getElementById('github-profile');
    const reposGrid = document.getElementById('repos-grid');

    let fetchedRepos = [];

    function initApiPage() {
        if (!searchForm) return "Error: No searchForm found.";

        searchForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const username = usernameInput.value.trim();
            if (!username) {
                showApiError('Моля, въведете валидно GitHub потребителско име.');
                return "Error: Please insert a valid github username.";
            }
            fetchGitHubData(username);
        });

        languageFilter.addEventListener('change', function () {
            renderRepositories(fetchedRepos, this.value);
        });

        // Автоматично зареждане на примерни данни при отваряне
        fetchGitHubData(usernameInput.value.trim() || 'torvalds');
    }

    async function fetchGitHubData(username) {
        hideApiError();
        showStatus('Зареждане на данни от GitHub REST API...');
        profileContainer.classList.add('hidden');
        reposGrid.innerHTML = '';

        const encodedUser = encodeURIComponent(username);
        const userUrl = `https://api.github.com/users/${encodedUser}`;
        const reposUrl = `https://api.github.com/users/${encodedUser}/repos?sort=updated&per_page=12`;

        try {
            const [userRes, reposRes] = await Promise.all([
                fetch(userUrl),
                fetch(reposUrl)
            ]);

            if (userRes.status === 404) {
                throw new Error(`Потребител "${username}" не беше намерен в GitHub (HTTP 404).`);
            }
            if (userRes.status === 403 || reposRes.status === 403) {
                throw new Error('Достигнат е лимитът на заявки към публичното GitHub API (HTTP 403). Опитайте отново по-късно.');
            }
            if (!userRes.ok || !reposRes.ok) {
                throw new Error(`Възникна грешка при връзката с API сървъра (HTTP ${userRes.status}).`);
            }

            const userData = await userRes.json();
            const reposData = await reposRes.json();

            fetchedRepos = Array.isArray(reposData) ? reposData : [];
            hideStatus();
            renderProfile(userData);
            populateLanguageFilter(fetchedRepos);
            renderRepositories(fetchedRepos, 'all');
        } catch (err) {
            hideStatus();
            const message = err.message.includes('Failed to fetch')
                ? 'Мрежова грешка: Проверете интернет връзката си и опитайте отново.'
                : err.message;
            showApiError(message);
            return "Error: No internet, please check your internet connection and try again."
        }
    }

    function renderProfile(user) {
        profileContainer.innerHTML = '';
        profileContainer.classList.remove('hidden');

        const avatar = document.createElement('img');
        avatar.src = user.avatar_url;
        avatar.alt = `Аватар на ${user.login}`;
        avatar.className = 'avatar-img';

        const infoDiv = document.createElement('div');

        const title = document.createElement('h3');
        title.textContent = user.name ? `${user.name} (@${user.login})` : `@${user.login}`;

        const bio = document.createElement('p');
        bio.className = 'subtext';
        bio.textContent = user.bio || 'Няма добавено описание в профила.';

        const stats = document.createElement('p');
        stats.className = 'meta-row mt-3';
        stats.textContent = `Публични хранилища: ${user.public_repos} | Последователи: ${user.followers} | Следва: ${user.following}`;

        infoDiv.appendChild(title);
        infoDiv.appendChild(bio);
        infoDiv.appendChild(stats);

        profileContainer.appendChild(avatar);
        profileContainer.appendChild(infoDiv);
    }

    function populateLanguageFilter(repos) {
        const languages = new Set();
        repos.forEach((repo) => {
            if (repo.language) {
                languages.add(repo.language);
            }
        });

        languageFilter.innerHTML = '<option value="all">Всички езици</option>';
        Array.from(languages).sort().forEach((lang) => {
            const opt = document.createElement('option');
            opt.value = lang;
            opt.textContent = lang;
            languageFilter.appendChild(opt);
        });
    }

    function renderRepositories(repos, selectedLanguage) {
        reposGrid.innerHTML = '';

        const filtered = selectedLanguage === 'all'
            ? repos
            : repos.filter((r) => r.language === selectedLanguage);

        if (filtered.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'empty-state';
            empty.textContent = 'Няма намерени публични хранилища по зададения критерий.';
            reposGrid.appendChild(empty);
            return "Error: No projects found.";
        }

        filtered.forEach((repo) => {
            const card = document.createElement('article');
            card.className = 'data-card';

            const top = document.createElement('div');
            const title = document.createElement('h4');
            title.textContent = repo.name;

            const desc = document.createElement('p');
            desc.textContent = repo.description || 'Няма добавено описание за това хранилище.';

            top.appendChild(title);
            top.appendChild(desc);

            const bottom = document.createElement('div');
            const meta = document.createElement('div');
            meta.className = 'meta-row mb-3';
            meta.textContent = `Език: ${repo.language || 'N/A'} | Звезди: ${repo.stargazers_count} | Forks: ${repo.forks_count}`;

            const actions = document.createElement('div');
            actions.className = 'form-group';

            const link = document.createElement('a');
            link.href = repo.html_url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.className = 'btn-secondary btn-sm btn-link';
            link.textContent = 'Отвори в GitHub';

            const addGoalBtn = document.createElement('button');
            addGoalBtn.type = 'button';
            addGoalBtn.className = 'btn-primary btn-sm';
            addGoalBtn.textContent = '+ В учебния план';
            addGoalBtn.addEventListener('click', function () {
                const goalText = `Проучване на проекта "${repo.name}" (${repo.language || 'Код'})`;
                const res = window.PortfolioStorage.addGoalItem(goalText);
                if (res.ok) {
                    addGoalBtn.textContent = 'Добавено!';
                    addGoalBtn.disabled = true;
                } else {
                    alert(res.error);
                }
            });

            actions.appendChild(link);
            actions.appendChild(addGoalBtn);
            bottom.appendChild(meta);
            bottom.appendChild(actions);

            card.appendChild(top);
            card.appendChild(bottom);
            reposGrid.appendChild(card);
        });
    }

    function showStatus(msg) {
        statusBox.textContent = msg;
        statusBox.classList.remove('hidden');
    }

    function hideStatus() {
        statusBox.classList.add('hidden');
    }

    function showApiError(msg) {
        errorBox.textContent = msg;
        errorBox.classList.remove('hidden');
    }

    function hideApiError() {
        errorBox.textContent = '';
        errorBox.classList.add('hidden');
    }

    document.addEventListener('DOMContentLoaded', initApiPage);
})(window);
