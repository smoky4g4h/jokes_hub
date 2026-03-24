/**
 * DOM Elements Selection
 */

// Theme Toggle Logic
const themeToggle = document.getElementById('theme-toggle');
const currentTheme = localStorage.getItem('theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

// Set initial theme
if (currentTheme === 'dark' || (!currentTheme && prefersDark)) {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggle.textContent = '☀️';
} else {
    document.documentElement.setAttribute('data-theme', 'light');
    themeToggle.textContent = '🌙';
}

themeToggle.addEventListener('click', () => {
    let theme = document.documentElement.getAttribute('data-theme');
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
        themeToggle.textContent = '🌙';
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        themeToggle.textContent = '☀️';
    }
});

// 1. Dog Finder Elements
const btnDog = document.getElementById('btn-dog');
const dogResult = document.getElementById('dog-result');
const dogError = document.getElementById('dog-error');

// 2. Joke Generator Elements
const btnJoke = document.getElementById('btn-joke');
const jokeResult = document.getElementById('joke-result');
const jokeError = document.getElementById('joke-error');

// 3. Random User Elements
const btnUser = document.getElementById('btn-user');
const userResult = document.getElementById('user-result');
const userError = document.getElementById('user-error');

// 4. JSONPlaceholder Elements
const btnJson = document.getElementById('btn-json');
const jsonSelect = document.getElementById('json-select');
const jsonResult = document.getElementById('json-result');
const jsonError = document.getElementById('json-error');

/**
 * Helper Functions for UI State Management
 */

// Show loading spinner and hide errors
function showLoading(resultEl, errorEl) {
    errorEl.textContent = '';
    errorEl.style.display = 'none';
    resultEl.innerHTML = `
        <div class="spinner"></div>
        <p class="loading-text">Loading fresh data...</p>
    `;
}

// Show error message and clear result area
function showError(errorEl, resultEl, message) {
    resultEl.innerHTML = '';
    errorEl.textContent = message;
    errorEl.style.display = 'block';
}

/**
 * 1. DOG FINDER LOGIC
 * Fetches a random dog image from Dog CEO API
 */
async function fetchDog() {
    showLoading(dogResult, dogError);
    try {
        const response = await fetch('https://dog.ceo/api/breeds/image/random');
        if (!response.ok) throw new Error('Failed to fetch dog image');

        const data = await response.json();
        const imageUrl = data.message;

        // Extract breed name from the image URL intelligently
        const urlParts = imageUrl.split('/');
        const breedIndex = urlParts.indexOf('breeds');

        let breedName = 'Unknown Breed';
        if (breedIndex !== -1 && breedIndex + 1 < urlParts.length) {
            const breedPath = urlParts[breedIndex + 1];
            // Normalize path (e.g., hound-afghan -> Afghan Hound)
            breedName = breedPath.split('-')
                .reverse()
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
        }

        dogResult.innerHTML = `
            <img src="${imageUrl}" alt="A beautiful ${breedName}" class="dog-img">
            <h3 class="breed-name">${breedName}</h3>
            <button id="btn-copy-dog" class="btn btn-secondary">Copy Image URL 📋</button>
        `;

        // Add Copy to Clipboard functionality
        document.getElementById('btn-copy-dog').addEventListener('click', () => {
            navigator.clipboard.writeText(imageUrl).then(() => {
                const copyBtn = document.getElementById('btn-copy-dog');
                copyBtn.textContent = 'Copied! ✅';
                setTimeout(() => {
                    copyBtn.textContent = 'Copy Image URL 📋';
                }, 2000); // Revert back after 2s
            });
        });

    } catch (err) {
        showError(dogError, dogResult, '🐶 Oops! Could not fetch a dog right now. Please try again.');
    }
}
btnDog.addEventListener('click', fetchDog);

/**
 * 2. JOKE GENERATOR LOGIC
 * Fetches a random joke from Official Joke API
 */
async function fetchJoke() {
    showLoading(jokeResult, jokeError);
    try {
        const response = await fetch('https://v2.jokeapi.dev/joke/Any?type=twopart&safe-mode');
        if (!response.ok) throw new Error('Failed to fetch joke');

        const data = await response.json();

        jokeResult.innerHTML = `
            <p class="joke-setup">${data.setup}</p>
            <p class="joke-punchline">${data.delivery}</p>
        `;

        // Update button text to encourage more fetches
        btnJoke.textContent = 'Next Joke ➡️';

    } catch (err) {
        showError(jokeError, jokeResult, '😂 The jokes are currently unavailable. Try again later!');
    }
}
btnJoke.addEventListener('click', fetchJoke);

/**
 * 3. RANDOM USER PROFILE LOGIC
 * Fetches a random user from Random User API
 */
async function fetchUser() {
    showLoading(userResult, userError);
    try {
        const response = await fetch('https://randomuser.me/api/');
        if (!response.ok) throw new Error('Failed to fetch user');

        const data = await response.json();
        const user = data.results[0];

        const fullName = `${user.name.first} ${user.name.last}`;

        userResult.innerHTML = `
            <div class="user-profile">
                <img src="${user.picture.large}" alt="${fullName}" class="user-img">
                <h3 class="user-name">${fullName}</h3>
                <div class="user-details">
                    <p>✉️ <span>${user.email}</span></p>
                    <p>📍 <span>${user.location.country}</span></p>
                    <p>🎂 <span>Age: ${user.dob.age}</span></p>
                    <p>📞 <span>${user.phone}</span></p>
                </div>
            </div>
        `;
    } catch (err) {
        showError(userError, userResult, '👤 Could not generate a user profile properly. Give it another shot!');
    }
}
btnUser.addEventListener('click', fetchUser);

/**
 * 4. DATA GRAB BAG LOGIC
 * Fetches different mocked data (Posts, Comments, Albums, Photos) parameterized by length limit 5
 */
async function fetchJson() {
    showLoading(jsonResult, jsonError);
    const type = jsonSelect.value;

    try {
        const response = await fetch(`https://jsonplaceholder.typicode.com/${type}?_limit=5`);
        if (!response.ok) throw new Error(`Failed to fetch ${type}`);

        const data = await response.json();

        let html = '<ul class="json-list">';

        data.forEach(item => {
            html += '<li class="json-item">';
            // Dynamically render the item format based on the selected endpoint mapping
            if (type === 'posts') {
                html += `<h4>${item.title}</h4><p>${item.body}</p>`;
            } else if (type === 'comments') {
                html += `<h4>${item.name}</h4><p>✉️ ${item.email}</p><p style="margin-top:0.5rem;">${item.body}</p>`;
            } else if (type === 'albums') {
                html += `<h4>💿 ${item.title}</h4>`;
            } else if (type === 'photos') {
                html += `
                    <div class="photo-item">
                        <img src="${item.thumbnailUrl}" alt="${item.title}">
                        <h4>${item.title}</h4>
                    </div>
                `;
            }
            html += '</li>';
        });

        html += '</ul>';
        jsonResult.innerHTML = html;

    } catch (err) {
        showError(jsonError, jsonResult, `📦 Failed to fetch ${type} data. Endpoint might be busy.`);
    }
}
btnJson.addEventListener('click', fetchJson);
