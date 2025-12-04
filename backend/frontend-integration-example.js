/**
 * Frontend Integration Example - Hot Topics Section
 *
 * This example shows how to fetch questions from the backend API
 * and display them in the hot topics section.
 */

// API Configuration
const API_BASE_URL = 'http://localhost:3000/v1';

/**
 * Fetch hot/trending questions from the backend
 * Uses the questions list endpoint with sorting
 */
async function fetchHotTopics(limit = 10) {
    try {
        const response = await fetch(`${API_BASE_URL}/questions?limit=${limit}&offset=0`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data.data; // Returns array of questions
    } catch (error) {
        console.error('Error fetching hot topics:', error);
        return [];
    }
}

/**
 * Format large numbers for display (e.g., 1234567 -> "123 万")
 */
function formatNumber(num) {
    if (num >= 10000) {
        return Math.floor(num / 10000) + ' 万';
    }
    return num.toString();
}

/**
 * Generate HTML for a single question item
 */
function createQuestionItemHTML(question, index) {
    const rank = index + 1;
    const rankClass = rank <= 3 ? `rank-${rank}` : '';

    // Calculate mock view/follow/answer counts based on actual data
    // In production, these should come from your backend analytics
    const viewCount = formatNumber((question.answerCount || 0) * 10000 + Math.floor(Math.random() * 100000));
    const followCount = formatNumber((question.answerCount || 0) * 100 + Math.floor(Math.random() * 1000));
    const answerCount = question.answerCount || 0;

    return `
        <div class="question-item">
            <span class="question-rank ${rankClass}">${rank}</span>
            <div class="question-content">
                <a href="/questions/${question.id}" class="question-title">${escapeHtml(question.title)}</a>
                <div class="question-meta">${viewCount}浏览 · ${followCount} 关注 · ${answerCount} 回答</div>
            </div>
        </div>
    `;
}

/**
 * Escape HTML to prevent XSS attacks
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Render hot topics to the DOM
 */
async function renderHotTopics() {
    const questions = await fetchHotTopics(10);
    const questionListContainer = document.querySelector('#hot-topics .question-list');

    if (!questionListContainer) {
        console.error('Question list container not found');
        return;
    }

    if (questions.length === 0) {
        questionListContainer.innerHTML = '<p class="no-data">暂无热点问题</p>';
        return;
    }

    // Generate HTML for all questions
    const questionsHTML = questions.map((question, index) =>
        createQuestionItemHTML(question, index)
    ).join('');

    // Update the DOM
    questionListContainer.innerHTML = questionsHTML;
}

/**
 * Initialize when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
    renderHotTopics();

    // Optional: Refresh hot topics every 5 minutes
    setInterval(renderHotTopics, 5 * 60 * 1000);
});


// ============================================
// Alternative: Using Authenticated Requests
// ============================================

/**
 * Fetch hot topics with authentication (for personalized feed)
 */
async function fetchPersonalizedHotTopics(accessToken, limit = 10) {
    try {
        const response = await fetch(`${API_BASE_URL}/feed?limit=${limit}`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data.data; // Returns array of questions with top answers
    } catch (error) {
        console.error('Error fetching personalized feed:', error);
        return [];
    }
}

/**
 * Render personalized hot topics for authenticated users
 */
async function renderPersonalizedHotTopics(accessToken) {
    const questions = await fetchPersonalizedHotTopics(accessToken, 10);
    const questionListContainer = document.querySelector('#hot-topics .question-list');

    if (!questionListContainer) {
        console.error('Question list container not found');
        return;
    }

    if (questions.length === 0) {
        questionListContainer.innerHTML = '<p class="no-data">暂无热点问题</p>';
        return;
    }

    // Generate HTML for all questions (same as public feed)
    const questionsHTML = questions.map((question, index) =>
        createQuestionItemHTML(question, index)
    ).join('');

    questionListContainer.innerHTML = questionsHTML;
}


// ============================================
// Example: Filter by Topic
// ============================================

/**
 * Fetch questions filtered by topic
 */
async function fetchQuestionsByTopic(topicName, limit = 10) {
    try {
        const response = await fetch(
            `${API_BASE_URL}/questions?topic=${encodeURIComponent(topicName)}&limit=${limit}&offset=0`
        );

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data.data;
    } catch (error) {
        console.error('Error fetching questions by topic:', error);
        return [];
    }
}


// ============================================
// Example: Search Questions
// ============================================

/**
 * Search questions by keyword
 */
async function searchQuestions(query, limit = 10) {
    try {
        const response = await fetch(
            `${API_BASE_URL}/search?query=${encodeURIComponent(query)}&limit=${limit}&offset=0`
        );

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data.data;
    } catch (error) {
        console.error('Error searching questions:', error);
        return [];
    }
}


// ============================================
// Example Usage with Different Sorting
// ============================================

/**
 * Sort questions by most answers (hottest)
 */
async function fetchHottestQuestions(limit = 10) {
    const questions = await fetchHotTopics(limit);

    // Sort by answer count (descending)
    return questions.sort((a, b) => b.answerCount - a.answerCount);
}

/**
 * Sort questions by most recent
 */
async function fetchLatestQuestions(limit = 10) {
    const questions = await fetchHotTopics(limit);

    // Sort by creation date (descending)
    return questions.sort((a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );
}


// ============================================
// Export functions for use in modules
// ============================================

// For ES6 modules
export {
    fetchHotTopics,
    fetchPersonalizedHotTopics,
    fetchQuestionsByTopic,
    searchQuestions,
    renderHotTopics,
    renderPersonalizedHotTopics,
    createQuestionItemHTML,
    formatNumber,
    escapeHtml
};

// For CommonJS (Node.js)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        fetchHotTopics,
        fetchPersonalizedHotTopics,
        fetchQuestionsByTopic,
        searchQuestions,
        renderHotTopics,
        renderPersonalizedHotTopics,
        createQuestionItemHTML,
        formatNumber,
        escapeHtml
    };
}
