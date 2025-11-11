/**
 * Simple rate limiter for login attempts
 * Stores attempts in memory (consider Redis for production)
 */

class RateLimiter {
  constructor() {
    this.attempts = new Map();
    this.blacklist = new Map();

    // Clean up old entries every 10 minutes
    setInterval(() => this.cleanup(), 10 * 60 * 1000);
  }

  /**
   * Check if an IP/email is rate limited
   */
  isRateLimited(identifier) {
    const now = Date.now();

    // Check if blacklisted
    if (this.blacklist.has(identifier)) {
      const blacklistUntil = this.blacklist.get(identifier);
      if (now < blacklistUntil) {
        return {
          limited: true,
          remainingTime: Math.ceil((blacklistUntil - now) / 1000),
          message: `Too many failed attempts. Try again in ${Math.ceil((blacklistUntil - now) / 1000 / 60)} minutes.`
        };
      } else {
        this.blacklist.delete(identifier);
      }
    }

    const attempts = this.attempts.get(identifier) || [];

    // Remove attempts older than 15 minutes
    const recentAttempts = attempts.filter(time => now - time < 15 * 60 * 1000);

    // Allow up to 5 attempts in 15 minutes
    if (recentAttempts.length >= 5) {
      // Blacklist for 30 minutes after 5 failed attempts
      const blacklistUntil = now + (30 * 60 * 1000);
      this.blacklist.set(identifier, blacklistUntil);

      return {
        limited: true,
        remainingTime: 1800,
        message: 'Too many failed login attempts. Account temporarily locked for 30 minutes.'
      };
    }

    return { limited: false };
  }

  /**
   * Record a failed login attempt
   */
  recordAttempt(identifier) {
    const attempts = this.attempts.get(identifier) || [];
    attempts.push(Date.now());
    this.attempts.set(identifier, attempts);
  }

  /**
   * Clear attempts for a successful login
   */
  clearAttempts(identifier) {
    this.attempts.delete(identifier);
    this.blacklist.delete(identifier);
  }

  /**
   * Get remaining attempts before rate limit
   */
  getRemainingAttempts(identifier) {
    const now = Date.now();
    const attempts = this.attempts.get(identifier) || [];
    const recentAttempts = attempts.filter(time => now - time < 15 * 60 * 1000);
    return Math.max(0, 5 - recentAttempts.length);
  }

  /**
   * Clean up old entries
   */
  cleanup() {
    const now = Date.now();

    // Clean up old attempts
    for (const [identifier, attempts] of this.attempts.entries()) {
      const recentAttempts = attempts.filter(time => now - time < 15 * 60 * 1000);
      if (recentAttempts.length === 0) {
        this.attempts.delete(identifier);
      } else {
        this.attempts.set(identifier, recentAttempts);
      }
    }

    // Clean up expired blacklist entries
    for (const [identifier, blacklistUntil] of this.blacklist.entries()) {
      if (now >= blacklistUntil) {
        this.blacklist.delete(identifier);
      }
    }
  }

  /**
   * Get status for an identifier
   */
  getStatus(identifier) {
    const rateLimitCheck = this.isRateLimited(identifier);
    const remainingAttempts = this.getRemainingAttempts(identifier);

    return {
      isLimited: rateLimitCheck.limited,
      remainingAttempts,
      message: rateLimitCheck.message,
      remainingTime: rateLimitCheck.remainingTime
    };
  }
}

// Create a singleton instance
const rateLimiter = new RateLimiter();

export default rateLimiter;
