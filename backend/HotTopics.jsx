import React, { useState, useEffect } from 'react';
import './HotTopics.css'; // You'll need to create this CSS file

/**
 * Hot Topics Component - React Version
 *
 * This component fetches and displays trending questions from the backend API
 * Based on the Zhihu-style design
 */

const API_BASE_URL = 'http://localhost:3000/v1';

// Format numbers for display
const formatNumber = (num) => {
  if (num >= 10000) {
    return Math.floor(num / 10000) + ' 万';
  }
  return num.toString();
};

// Calculate metrics based on question data
const calculateMetrics = (question) => {
  const baseViews = (question.answerCount || 0) * 15000;
  const baseFollows = (question.answerCount || 0) * 150;

  return {
    views: formatNumber(baseViews + Math.floor(Math.random() * 100000)),
    follows: formatNumber(baseFollows + Math.floor(Math.random() * 500)),
    answers: question.answerCount || 0
  };
};

// Question Item Component
const QuestionItem = ({ question, index }) => {
  const rank = index + 1;
  const rankClass = rank <= 3 ? `rank-${rank}` : '';
  const metrics = calculateMetrics(question);

  return (
    <div className="question-item">
      <span className={`question-rank ${rankClass}`}>{rank}</span>
      <div className="question-content">
        <a href={`/questions/${question.id}`} className="question-title">
          {question.title}
        </a>
        <div className="question-meta">
          <span>{metrics.views} 浏览</span>
          <span>·</span>
          <span>{metrics.follows} 关注</span>
          <span>·</span>
          <span>{metrics.answers} 回答</span>
        </div>
        {question.topics && question.topics.length > 0 && (
          <div className="topic-tags">
            {question.topics.map((topic, idx) => (
              <a
                key={idx}
                href={`/topics/${encodeURIComponent(topic)}`}
                className="topic-tag"
              >
                {topic}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Main Hot Topics Component
const HotTopics = ({ limit = 10, autoRefresh = false }) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('default'); // 'default', 'answers', 'date'

  // Fetch questions from API
  const fetchQuestions = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/questions?limit=${limit}&offset=0`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setQuestions(data.data || []);
    } catch (err) {
      console.error('Error fetching questions:', err);
      setError(`无法加载问题列表: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Fetch questions on mount
  useEffect(() => {
    fetchQuestions();
  }, [limit]);

  // Auto-refresh setup
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(fetchQuestions, 5 * 60 * 1000); // 5 minutes
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  // Sort questions
  const getSortedQuestions = () => {
    const sorted = [...questions];

    switch (sortBy) {
      case 'answers':
        return sorted.sort((a, b) => (b.answerCount || 0) - (a.answerCount || 0));
      case 'date':
        return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      default:
        return sorted;
    }
  };

  const sortedQuestions = getSortedQuestions();

  return (
    <section className="content-section" id="hot-topics">
      <div className="section-header">
        <h2 className="section-title">近期热点</h2>
        <div className="section-controls">
          <button
            className={sortBy === 'default' ? 'active' : ''}
            onClick={() => setSortBy('default')}
          >
            默认
          </button>
          <button
            className={sortBy === 'answers' ? 'active' : ''}
            onClick={() => setSortBy('answers')}
          >
            热度
          </button>
          <button
            className={sortBy === 'date' ? 'active' : ''}
            onClick={() => setSortBy('date')}
          >
            最新
          </button>
          <button onClick={fetchQuestions}>
            🔄 刷新
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      <div className="question-list">
        {loading ? (
          <div className="loading">正在加载热点问题...</div>
        ) : sortedQuestions.length === 0 ? (
          <p className="no-data">暂无热点问题</p>
        ) : (
          sortedQuestions.map((question, index) => (
            <QuestionItem key={question.id} question={question} index={index} />
          ))
        )}
      </div>

      <a href="/questions" className="section-more">
        查看全部<span className="highlight">热点</span>问题 →
      </a>
    </section>
  );
};

export default HotTopics;


// ============================================
// Example Usage in App.js
// ============================================

/**
 * Example usage:
 *
 * import HotTopics from './components/HotTopics';
 *
 * function App() {
 *   return (
 *     <div className="App">
 *       <HotTopics limit={10} autoRefresh={true} />
 *     </div>
 *   );
 * }
 */


// ============================================
// Alternative: Authenticated Version
// ============================================

export const AuthenticatedHotTopics = ({ accessToken, limit = 10 }) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPersonalizedFeed = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/feed?limit=${limit}`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setQuestions(data.data || []);
    } catch (err) {
      console.error('Error fetching personalized feed:', err);
      setError(`无法加载个性化推荐: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchPersonalizedFeed();
    }
  }, [accessToken, limit]);

  // Rest of the component is similar to HotTopics
  return (
    <section className="content-section" id="hot-topics">
      <div className="section-header">
        <h2 className="section-title">为你推荐</h2>
      </div>

      {error && <div className="error-message">⚠️ {error}</div>}

      <div className="question-list">
        {loading ? (
          <div className="loading">正在加载推荐内容...</div>
        ) : questions.length === 0 ? (
          <p className="no-data">暂无推荐内容</p>
        ) : (
          questions.map((question, index) => (
            <QuestionItem key={question.id} question={question} index={index} />
          ))
        )}
      </div>

      <a href="/feed" className="section-more">
        查看更多推荐 →
      </a>
    </section>
  );
};


// ============================================
// Custom Hook Version
// ============================================

export const useQuestions = (limit = 10) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchQuestions = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/questions?limit=${limit}&offset=0`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setQuestions(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [limit]);

  return { questions, loading, error, refetch: fetchQuestions };
};

/**
 * Usage:
 *
 * const MyComponent = () => {
 *   const { questions, loading, error, refetch } = useQuestions(10);
 *
 *   if (loading) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error}</div>;
 *
 *   return (
 *     <div>
 *       {questions.map(q => <div key={q.id}>{q.title}</div>)}
 *       <button onClick={refetch}>Refresh</button>
 *     </div>
 *   );
 * };
 */
