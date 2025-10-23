/**
 * IMPORTANT: API Keys Configuration
 * --------------------------------
 * This file centralizes access to your API keys.
 * 
 * - GEMINI_API_KEY: Sourced from secure environment variables for the Gemini API.
 * - CUSTOM_SEARCH_API_KEY: Your key for the Google Programmable Search API.
 */

export const GEMINI_API_KEY = process.env.API_KEY || process.env.GEMINI_API_KEY;

// Provided key for the Google Programmable Search (Custom Search JSON API).
export const CUSTOM_SEARCH_API_KEY = 'AIzaSyDgUtcOW8OsTD7G5wL7jgjIZQ0SmiVycnM';

if (!GEMINI_API_KEY) {
    // This allows the app to load but Gemini API calls will fail.
    console.error("CRITICAL: Missing GEMINI_API_KEY in environment variables.");
}
