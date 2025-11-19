// UnifiedGitHubFeed.js
import React, { useState, useEffect } from 'react';
import styles from './UnifiedGitHubFeed.module.css';

// Import language logos
import jsLogo from '../../images/logos/javascript.svg';
import tsLogo from '../../images/logos/typescript.svg';
import pythonLogo from '../../images/logos/python.svg';
import htmlLogo from '../../images/logos/html.svg';
import cssLogo from '../../images/logos/css.svg';
import reactLogo from '../../images/logos/react.svg';
import solidityLogo from '../../images/logos/solidity.svg';

const UnifiedGitHubFeed = () => {
  const [feedItems, setFeedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const GITHUB_TOKEN = process.env.REACT_APP_GITHUB_TOKEN;
  const GITHUB_USERNAME = 'tdeu';

  // Debug logging
  useEffect(() => {
    testGitHubToken();
    fetchUnifiedFeed();
  }, []);

  // Test token validity
  const testGitHubToken = async () => {
    console.log('🔍 Test Token button clicked!');
    
    if (!GITHUB_TOKEN) {
      console.log('❌ No GitHub token found');
      return false;
    }
    
    console.log('🔑 Testing token:', GITHUB_TOKEN.substring(0, 8) + '...');
    
    try {
      const response = await fetch('https://api.github.com/user', {
        headers: {
          'Authorization': `token ${GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });
      
      console.log('📡 API Response status:', response.status, response.statusText);
      
      if (response.ok) {
        const user = await response.json();
        console.log('✅ Token is valid for user:', user.login);
        return true;
      } else {
        const errorText = await response.text();
        console.error('❌ Token validation failed:', response.status, response.statusText, errorText);
        return false;
      }
    } catch (err) {
      console.error('💥 Error testing token:', err);
      return false;
    }
  };

  useEffect(() => {
    testGitHubToken();
    fetchUnifiedFeed();
  }, []);

  const fetchUnifiedFeed = async () => {
    try {
      setLoading(true);

      // Fetch user repositories sorted by most recently updated
      const reposResponse = await fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`,
        {
          headers: GITHUB_TOKEN ? {
            'Authorization': `token ${GITHUB_TOKEN}`,
            'Accept': 'application/vnd.github.v3+json'
          } : {
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      if (!reposResponse.ok) {
        const errorText = await reposResponse.text();
        console.error('GitHub API response:', reposResponse.status, reposResponse.statusText, errorText);

        if (reposResponse.status === 403) {
          throw new Error('GitHub API rate limit exceeded. Please try again later or add a GitHub token.');
        } else if (reposResponse.status === 401) {
          throw new Error('GitHub API unauthorized. Please check your token is valid and has the correct permissions (public_repo, read:user).');
        } else if (reposResponse.status === 404) {
          throw new Error('GitHub user not found. Please check the username.');
        } else if (reposResponse.status >= 500) {
          throw new Error('GitHub API server error. Please try again later.');
        } else {
          throw new Error(`GitHub API error: ${reposResponse.status} ${reposResponse.statusText}`);
        }
      }

      const repos = await reposResponse.json();

      // Process repositories and create unified feed items
      const processedItems = await processRepos(repos);

      console.log(`📊 Processed ${processedItems.length} items from GitHub repos`);

      // Sort by date and limit to 5 most recent items
      const sortedItems = processedItems
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
        .slice(0, 5);

      console.log(`🎯 Displaying ${sortedItems.length} items in the feed (last 6 months)`);

      setFeedItems(sortedItems);
    } catch (err) {
      console.error('Error fetching unified feed:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const processRepos = async (repos) => {
    const items = [];
    const maxItems = 5; // Show only 5 repos

    // Calculate date 6 months ago
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    let processedCount = 0;

    for (const repo of repos) {
      // Skip the portfolio website repo
      if (repo.full_name === 'tdeu/tl-dr') {
        continue;
      }

      // Check if repo was updated within last 6 months
      const updatedDate = new Date(repo.updated_at);

      // Skip if older than 6 months or we've hit max items
      if (updatedDate < sixMonthsAgo || processedCount >= maxItems) {
        continue;
      }

      try {
        // Get repository languages
        const languagesResponse = await fetch(
          `https://api.github.com/repos/${repo.full_name}/languages`,
          {
            headers: GITHUB_TOKEN ? {
              'Authorization': `token ${GITHUB_TOKEN}`,
              'Accept': 'application/vnd.github.v3+json'
            } : {
              'Accept': 'application/vnd.github.v3+json'
            }
          }
        );

        let languages = [];
        if (languagesResponse.ok) {
          const languagesData = await languagesResponse.json();
          // Convert languages object to array and sort by bytes (most used first)
          languages = Object.entries(languagesData)
            .sort(([,a], [,b]) => b - a)
            .map(([lang]) => lang);
        } else {
          // Fallback to primary language if languages API fails
          languages = repo.language ? [repo.language] : [];
        }

        // Extract repo name without username
        const repoName = repo.full_name ? repo.full_name.split('/')[1] : repo.name;

        const item = {
          id: `${repo.full_name}-${repo.updated_at}`,
          type: 'code',
          name: repoName,
          full_name: repo.full_name,
          description: repo.description || '',
          updated_at: repo.updated_at,
          html_url: repo.html_url,
          languages: languages,
          private: repo.private,
          commit_message: 'Updated repository',
          stars: repo.stargazers_count,
          forks: repo.forks_count
        };

        items.push(item);
        processedCount++;
      } catch (err) {
        console.error(`Error processing repo ${repo.full_name}:`, err);
      }
    }

    return items;
  };

  const extractArticleTitle = (commitMessage) => {
    // Extract article title from commit message
    // Patterns: "Add article: Title", "Article: Title", "New article: Title"
    const patterns = [
      /(?:add|new|update)\s+article\s*:\s*(.+)/i,
      /article\s*:\s*(.+)/i,
      /(?:add|new|update)\s+(.+\.md)/i
    ];

    for (const pattern of patterns) {
      const match = commitMessage.match(pattern);
      if (match) {
        return match[1].replace('.md', '').trim();
      }
    }

    return commitMessage;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const getLanguageDisplay = (language) => {
    // Map of language names to their actual logo imports
    const languageLogos = {
      JavaScript: jsLogo,
      TypeScript: tsLogo,
      Python: pythonLogo,
      HTML: htmlLogo,
      CSS: cssLogo,
      React: reactLogo,
      Vue: null,
      Java: null,
      'C++': null,
      C: null,
      PHP: null,
      Ruby: null,
      Go: null,
      Rust: null,
      Swift: null,
      Kotlin: null,
      'C#': null,
      Solidity: solidityLogo
    };
    
    // Fallback icons if logos aren't available
    const fallbackIcons = {
      JavaScript: 'JS',
      TypeScript: 'TS',
      Python: 'Py',
      HTML: 'HTML',
      CSS: 'CSS',
      React: '⚛️',
      Vue: 'Vue',
      Java: 'Java',
      'C++': 'C++',
      C: 'C',
      PHP: 'PHP',
      Ruby: 'Ruby',
      Go: 'Go',
      Rust: 'Rust',
      Swift: 'Swift',
      Kotlin: 'Kt',
      'C#': 'C#',
      Solidity: 'Sol'
    };
    
    const logoFile = languageLogos[language];
    const fallback = fallbackIcons[language] || language;
    
    return {
      logoFile,
      fallback,
      hasLogo: !!logoFile
    };
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading latest activity...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <h2 className={styles.title}>Innovation Lab</h2>
        <p className={styles.subtitle}>
          Latest experiments and side projects
        </p>
        <div className={styles.error}>
          <p>Error: {error}</p>
          <p style={{ fontSize: '0.9rem', marginTop: '1rem', opacity: 0.8 }}>
            {!GITHUB_TOKEN && (
              <>
                💡 <strong>Tip:</strong> Add a GitHub token to your environment variables 
                (REACT_APP_GITHUB_TOKEN) to avoid rate limiting and access private repositories.
              </>
            )}
            {GITHUB_TOKEN && error.includes('401') && (
              <>
                🔑 <strong>Token Issue:</strong> Your GitHub token appears to be invalid or expired. 
                Please check the console for debugging info and regenerate your token.
              </>
            )}
          </p>
          <button 
            onClick={fetchUnifiedFeed} 
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '8px',
              color: 'white',
              cursor: 'pointer',
              marginRight: '1rem'
            }}
          >
            Try Again
          </button>
          <button 
            onClick={testGitHubToken} 
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '8px',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            Test Token
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Innovation Lab</h2>
      <p className={styles.subtitle}>
        Latest experiments and side projects
      </p>
      
      <div className={styles.feedList}>
        {feedItems.map((item) => {
          console.log('Feed item data:', {
            name: item.name,
            full_name: item.full_name,
            description: item.description,
            html_url: item.html_url
          });
          return (
          <div key={item.id} className={styles.feedItem}>
            <div className={styles.itemHeader}>
              <div className={styles.itemInfo}>
                <h3 className={styles.itemName}>
                  {item.type === 'article' && item.article_title ? (
                    <span className={styles.articleTitle}>{item.article_title}</span>
                  ) : (
                    <>
                      {item.private ? (
                        <span
                          className={styles.itemLink}
                          style={{ fontSize: '1.2rem', fontWeight: 'bold', cursor: 'default' }}
                        >
                          {item.name || 'Repository'} <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>(Private)</span>
                        </span>
                      ) : (
                        <a
                          href={`${item.html_url}#readme`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.itemLink}
                          style={{ fontSize: '1.2rem', fontWeight: 'bold' }}
                        >
                          {item.name || 'Repository'}
                        </a>
                      )}
                      {item.commit_message && item.commit_message !== 'Updated repository' && (
                        <span className={styles.commitMessage}> - Latest: {item.commit_message}</span>
                      )}
                    </>
                  )}
                </h3>
                {item.description && (
                  <p className={styles.description}>{item.description}</p>
                )}
              </div>
              
              <div className={styles.itemMeta}>
                {item.languages && item.languages.length > 0 && (
                  <div className={styles.language}>
                    {item.languages.slice(0, 3).map((lang) => (
                      <span 
                        key={lang} 
                        className={styles.languageTag}
                      >
                        {lang}
                      </span>
                    ))}
                    {item.languages.length > 3 && (
                      <span className={styles.languageTag}>+{item.languages.length - 3}</span>
                    )}
                  </div>
                )}
                <span className={styles.date}>
                  Updated on: {formatDate(item.updated_at)}
                </span>
              </div>
            </div>
          </div>
        );
        })}
      </div>
    </div>
  );
};

export default UnifiedGitHubFeed;