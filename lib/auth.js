import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { logger } from "./logger";

// Require JWT_SECRET to be set - fail fast if missing
const JWT_SECRET = process.env.JWT_SECRET;

const SALT_ROUNDS = 10;

export const auth = {
  /**
   * Hash a password using bcrypt
   */
  hashPassword: async (password) => {
    try {
      const salt = await bcrypt.genSalt(SALT_ROUNDS);
      const hashedPassword = await bcrypt.hash(password, salt);
      return hashedPassword;
    } catch (error) {
      logger.error("Error hashing password", error);
      throw new Error("Failed to hash password");
    }
  },

  /**
   * Compare a plain password with a hashed password
   */
  comparePassword: async (password, hashedPassword) => {
    try {
      const isMatch = await bcrypt.compare(password, hashedPassword);
      return isMatch;
    } catch (error) {
      logger.error("Error comparing passwords", error);
      throw new Error("Failed to compare passwords");
    }
  },

  /**
   * Generate a JWT token
   */
  generateToken: (user) => {
    try {
      const payload = {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      };

      const token = jwt.sign(payload, JWT_SECRET, {
        expiresIn: "24h",
        issuer: "clinical-management-system",
        audience: "clinical-users",
      });

      return token;
    } catch (error) {
      logger.error("Error generating token", error);
      throw new Error("Failed to generate token");
    }
  },

  /**
   * Verify a JWT token
   */
  verifyToken: (token) => {
    try {
      const decoded = jwt.verify(token, JWT_SECRET, {
        issuer: "clinical-management-system",
        audience: "clinical-users",
      });
      return { valid: true, payload: decoded };
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        return { valid: false, error: "Token expired" };
      } else if (error.name === "JsonWebTokenError") {
        return { valid: false, error: "Invalid token" };
      }
      return { valid: false, error: "Token verification failed" };
    }
  },

  /**
   * Decode a JWT token without verification (use cautiously)
   */
  decodeToken: (token) => {
    try {
      const decoded = jwt.decode(token);
      return decoded;
    } catch (error) {
      logger.error("Error decoding token", error);
      return null;
    }
  },

  /**
   * Generate a refresh token (longer expiration)
   */
  generateRefreshToken: (user) => {
    try {
      const payload = {
        userId: user.id,
        type: "refresh",
      };

      const token = jwt.sign(payload, JWT_SECRET, {
        expiresIn: "7d",
        issuer: "clinical-management-system",
        audience: "clinical-users",
      });

      return token;
    } catch (error) {
      logger.error("Error generating refresh token", error);
      throw new Error("Failed to generate refresh token");
    }
  },
};

export default auth;
