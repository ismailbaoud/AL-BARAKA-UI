/**
 * Development Environment Configuration
 *
 * This file contains environment-specific configuration for development.
 * The Angular build system will use this file when running `ng serve` or `ng build`.
 */

export const environment = {
  /**
   * Production flag
   * Set to false for development environment
   */
  production: false,

  /**
   * API Base URL
   * Base URL for all backend API calls
   * Points to local development server
   */
  apiUrl: "http://localhost:8082",

  /**
   * Authentication endpoints
   */
  auth: {
    loginUrl: "http://localhost:8082/auth/login",
    registerUrl: "http://localhost:8082/auth/register",
  },

  /**
   * Application name
   */
  appName: "Albaraka Banking",

  /**
   * Enable debug mode
   * Enabled in development for debugging
   */
  enableDebug: true,

  /**
   * File upload configuration
   */
  upload: {
    maxFileSize: 10485760, // 10MB in bytes
    allowedFileTypes: [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/jpg",
    ],
    allowedExtensions: [".pdf", ".jpg", ".jpeg", ".png"],
  },

  /**
   * Session configuration
   */
  session: {
    tokenKey: "token",
    userKey: "user",
    rememberMeKey: "remember_me",
  },
};
