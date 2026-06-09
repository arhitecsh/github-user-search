class UserManager {
    constructor() {
        this.searchForm = document.querySelector("[data-search-form]")
        this.searchInput = document.querySelector("[data-search-input]")
        this.infoContainer = document.querySelector("[data-user-info-container]")
        this.reposContainer = document.querySelector("[data-repos-container]")
        this.userData = {}
        this.reposData = []

        this.GITHUB_API = "https://api.github.com/users/"
        this.bindEvents()
    }

    async searchUserAsync() {
        try {
            const userName = this.searchInput.value.trim();
            if (!userName) return;

            this.showLoading();

            const userResponse = await fetch(`${this.GITHUB_API}${userName}`)
            if (!userResponse.ok) throw new Error('not found')
            this.userData = await userResponse.json()

            const reposResponse = await fetch(this.userData.repos_url)
            if (!reposResponse.ok) throw new Error('could not find repos')
            this.reposData = await reposResponse.json()

            console.log(this.reposData)
            this.renderUser()
            this.renderRepos()

            this.hideLoading();

        } catch (error) {
            this.infoContainer.innerHTML = `<p class='error-message'>${error.message}</p>`
            this.hideLoading();
        }
    }

    bindEvents() {
        this.searchForm.addEventListener("submit", (e) => {
            e.preventDefault()
            this.searchUserAsync()
        })
    }

    renderUser() {
        this.infoContainer.innerHTML = `
            <div>
                <img src="${this.userData.avatar_url}" alt="${this.userData.login}">
                <span>${this.userData.name || this.userData.login}</span>
                <p>${this.userData.bio || 'no bio'}</p>
            </div>
            `
    }

    renderRepos() {
        if (!this.reposData.length) {
            this.reposContainer.innerHTML = `<p class='error-message'>no repositories found</p>`;
            return;
        }

        const reposHTML = this.reposData
            .slice(0, 5)
            .map((repo, index) => `
                <div class="repo" style="animation-delay: ${index * 0.1}s">
                    <h3 style="font-size: 1rem; color: #0969da; margin-bottom: 6px;">${repo.name}</h3>
                    <p style="font-size: 0.875rem; color: #57606a;">${repo.description || 'No description'}</p>
                    <div style="margin-top: 8px; font-size: 0.75rem; color: #6e7781;">
                        ${repo.language ? `<span>📝 ${repo.language}</span>` : ''}
                        ${repo.stargazers_count > 0 ? `<span> ⭐ ${repo.stargazers_count}</span>` : ''}
                    </div>
                </div>
            `)
            .join('');

        this.reposContainer.innerHTML = reposHTML;
    }

    showLoading() {
        this.infoContainer.innerHTML = `
            <div style="display: flex; justify-content: center; align-items: center; padding: 40px;">
                <div class="loading"></div>
            </div>
        `;
        this.reposContainer.innerHTML = '';
    }

    hideLoading() {
    }
}

new UserManager()