/**
 * Profile Picture URL Helper
 * Utility functions for debugging and testing profile picture URLs
 */

class ProfilePictureHelper {
  
  /**
   * Analyze a profile picture URL and determine its type
   * @param {string} url - The profile picture URL to analyze
   * @returns {object} Analysis result
   */
  static analyzeUrl(url) {
    if (!url) {
      return {
        type: 'empty',
        valid: false,
        reason: 'URL is null or empty'
      };
    }

    if (url.startsWith('data:')) {
      return {
        type: 'base64',
        valid: true,
        reason: 'Data URI (Base64 encoded image)',
        shouldProcess: false
      };
    }

    if (url.startsWith('http://') || url.startsWith('https://')) {
      const domain = this.extractDomain(url);
      return {
        type: 'external',
        valid: true,
        reason: `External URL from ${domain}`,
        domain: domain,
        isOAuth: this.isOAuthDomain(domain),
        shouldProcess: false
      };
    }

    return {
      type: 'local',
      valid: true,
      reason: 'Local filename that needs prefixing',
      shouldProcess: true
    };
  }

  /**
   * Extract domain from URL
   * @param {string} url 
   * @returns {string} Domain name
   */
  static extractDomain(url) {
    try {
      return new URL(url).hostname;
    } catch {
      return 'unknown';
    }
  }

  /**
   * Check if domain is from a known OAuth provider
   * @param {string} domain 
   * @returns {boolean}
   */
  static isOAuthDomain(domain) {
    const oauthDomains = [
      'lh3.googleusercontent.com',  // Google
      'graph.facebook.com',         // Facebook
      'scontent.cdninstagram.com',  // Instagram
      'media.licdn.com',            // LinkedIn
      'pbs.twimg.com',              // Twitter
      'platform-lookaside.fbsbx.com' // Facebook CDN
    ];
    
    return oauthDomains.some(oauthDomain => 
      domain === oauthDomain || domain.endsWith('.' + oauthDomain)
    );
  }

  /**
   * Test the profileService.getProfilePictureUrl function
   * @param {function} getProfilePictureUrl - The function to test
   * @returns {object} Test results
   */
  static testFunction(getProfilePictureUrl) {
    const testCases = [
      {
        input: null,
        expected: null,
        description: 'Null input'
      },
      {
        input: '',
        expected: null,
        description: 'Empty string'
      },
      {
        input: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ',
        expected: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ',
        description: 'Base64 data URI'
      },
      {
        input: 'https://lh3.googleusercontent.com/a/ACg8ocJnzIubKxBQ3KvNHzqBmVabIUwIxJfiPbeB9oPwDUGww2-8F7jD=s96-c',
        expected: 'https://lh3.googleusercontent.com/a/ACg8ocJnzIubKxBQ3KvNHzqBmVabIUwIxJfiPbeB9oPwDUGww2-8F7jD=s96-c',
        description: 'Google OAuth URL'
      },
      {
        input: 'http://example.com/image.jpg',
        expected: 'http://example.com/image.jpg',
        description: 'External HTTP URL'
      },
      {
        input: 'profile_123.jpg',
        expected: true, // Should contain local prefix
        description: 'Local filename'
      }
    ];

    const results = testCases.map(test => {
      const result = getProfilePictureUrl(test.input);
      let passed;
      
      if (test.description === 'Local filename') {
        // For local files, just check that it contains the prefix
        passed = result && result.includes('/uploads/profile-pictures/') && result.includes(test.input);
      } else {
        passed = result === test.expected;
      }

      return {
        ...test,
        actual: result,
        passed
      };
    });

    return {
      totalTests: results.length,
      passedTests: results.filter(r => r.passed).length,
      failedTests: results.filter(r => !r.passed).length,
      results
    };
  }

  /**
   * Log detailed analysis of a profile picture URL
   * @param {string} url 
   * @param {string} context - Where this URL is being used
   */
  static debugUrl(url, context = 'Unknown') {
    const analysis = this.analyzeUrl(url);
    
    console.group(`🖼️ Profile Picture Debug - ${context}`);
    console.log('📊 URL:', url);
    console.log('🔍 Type:', analysis.type);
    console.log('✅ Valid:', analysis.valid);
    console.log('💭 Reason:', analysis.reason);
    
    if (analysis.domain) {
      console.log('🌐 Domain:', analysis.domain);
      console.log('🔐 OAuth:', analysis.isOAuth ? '✅ Yes' : '❌ No');
    }
    
    console.log('⚙️ Should Process:', analysis.shouldProcess ? '✅ Yes' : '❌ No');
    console.groupEnd();
    
    return analysis;
  }
}

// Export for use in browser console or testing
if (typeof window !== 'undefined') {
  window.ProfilePictureHelper = ProfilePictureHelper;
}

export default ProfilePictureHelper;