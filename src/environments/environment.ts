/**
 * Production Environment Configuration
 *
 * This file contains environment-specific configuration for production.
 * The Angular build system will use this file when running `ng build --configuration production`.
 */

export const environment = {
  /**
   * Production flag
   * Set to true for production environment
   */
  production: true,

  /**
   * API Base URL
   * Base URL for all backend API calls
   * Update this to match your production backend server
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
   * Disabled in production for security and performance
   */
  enableDebug: false,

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
