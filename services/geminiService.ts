
import { GoogleGenAI } from "@google/genai";
import {
  SYSTEM_PROMPT_1,
  SYSTEM_PROMPT_EXTRACT,
} from "../constants";
import type { FounderProfile, GroundingSource } from "../types";
import { CUSTOM_SEARCH_API_KEY } from '../config';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const MODEL_NAME = 'gemini-2.5-flash';
const CX = '843fa49207e6947d6'; // Google Programmable Search Engine ID

export const optimizeQuery = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_PROMPT_1,
    }
  });
  return response.text.trim();
};

interface SearchResult {
  title: string;
  link: string;
  snippet: string;
}

const programmableSearch = async (query: string): Promise<SearchResult[]> => {
  const API_KEY = CUSTOM_SEARCH_API_KEY;
  if (!API_KEY) {
    throw new Error("Missing API Key for Google Programmable Search");
  }
  const url = `https://www.googleapis.com/customsearch/v1?key=${API_KEY}&cx=${CX}&q=${encodeURIComponent(query)}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData?.error?.message || response.statusText;
      throw new Error(`Google Search API request failed with status ${response.status}: ${errorMessage}`);
    }
    const data = await response.json();
    if (data.error) {
       throw new Error(`Google Search API Error: ${data.error.message}`);
    }
    return data.items?.map((item: any) => ({
      title: item.title,
      link: item.link,
      snippet: item.snippet,
    })) || [];
  } catch (error) {
    console.error("Programmable Search failed:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to execute search: ${error.message}`);
    }
    throw new Error("An unknown error occurred during the programmable search.");
  }
};

export const extractFounderProfiles = async (optimizedQuery: string): Promise<{ profiles: FounderProfile[], groundingSources: GroundingSource[] }> => {
  const searchResults = await programmableSearch(optimizedQuery);

  if (searchResults.length === 0) {
    return { profiles: [], groundingSources: [] };
  }

  const searchResultsText = searchResults
    .map(r => `Title: ${r.title}\nLink: ${r.link}\nSnippet: ${r.snippet}`)
    .join('\n\n---\n\n');

  const promptForGemini = `Here are the Google Search results for the query "${optimizedQuery}":\n\n${searchResultsText}`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: promptForGemini,
    config: {
      systemInstruction: SYSTEM_PROMPT_EXTRACT,
    },
  });

  const groundingSources: GroundingSource[] = searchResults.map(r => ({ web: { uri: r.link, title: r.title } }));

  let jsonString = response.text.trim();
  if (jsonString.startsWith('```json')) {
    jsonString = jsonString.slice(7, -3).trim();
  } else if (jsonString.startsWith('```')) {
    jsonString = jsonString.slice(3, -3).trim();
  }

  try {
    const profiles: FounderProfile[] = JSON.parse(jsonString);
    return { profiles, groundingSources };
  } catch (error) {
    console.error("Failed to parse JSON for profiles:", error, "Raw response:", jsonString);
    throw new Error("Received invalid JSON from the API during profile extraction.");
  }
};
