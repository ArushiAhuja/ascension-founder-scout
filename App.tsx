import React, { useState, useCallback } from 'react';
import { optimizeQuery, extractFounderProfiles } from './services/geminiService';
import type { FounderProfile, GroundingSource } from './types';
import FounderCard from './components/FounderCard';
import Loader from './components/Loader';

enum ScoutStatus {
  IDLE = "Awaiting Discovery Prompt...",
  OPTIMIZING = "Status: Optimizing search query...",
  SCOUTING = "Status: Scouting for founders via Programmable Search...",
  ANALYZING = "Status: Analyzing results and extracting founder profiles...",
  COMPLETE = "Scouting Protocol Complete.",
  ERROR = "An error occurred during the scouting protocol."
}

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [status, setStatus] = useState<string>(ScoutStatus.IDLE);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [results, setResults] = useState<FounderProfile[]>([]);
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleInitiateScouting = useCallback(async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setResults([]);
    setSources([]);
    setError(null);

    try {
      // Step 1: Query Optimization
      setStatus(ScoutStatus.OPTIMIZING);
      const optimized = await optimizeQuery(prompt);

      // Step 2: Search and Extract in one go
      setStatus(ScoutStatus.SCOUTING);
      const { profiles, groundingSources } = await extractFounderProfiles(optimized);
      
      setStatus(ScoutStatus.ANALYZING);

      const uniqueSources = Array.from(new Map(groundingSources.map(s => [s.web?.uri, s])).values())
        .filter(s => s.web?.uri);

      setResults(profiles);
      setSources(uniqueSources);
      setStatus(ScoutStatus.COMPLETE);

    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Error: ${errorMessage}. Please check the console for more details.`);
      setStatus(ScoutStatus.ERROR);
    } finally {
      setIsLoading(false);
    }
  }, [prompt, isLoading]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/40 to-gray-900 p-4 sm:p-8 text-white">
      <div className="max-w-7xl mx-auto">
        
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-wider text-cyan-400 drop-shadow-[0_0_10px_rgba(0,255,255,0.3)]">
            Ascension Founder Scout
          </h1>
          <p className="text-gray-400 mt-2">VC Analyst Interface powered by Gemini</p>
        </header>

        <main className="flex flex-col items-center gap-8">
          <div className="w-full max-w-3xl bg-gray-800/50 p-6 rounded-xl shadow-2xl border border-cyan-500/20 backdrop-blur-md">
            <div className="space-y-4">
              <div>
                <label htmlFor="discovery-prompt" className="block text-lg font-semibold mb-2 text-cyan-300">
                  Enter Discovery Prompt
                </label>
                <textarea
                  id="discovery-prompt"
                  rows={5}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., 'founders who previously worked at Google, are now in stealth mode, and are based in the Bay Area.'"
                  className="w-full p-3 bg-gray-900/70 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-300 placeholder-gray-500"
                  disabled={isLoading}
                />
              </div>
            </div>
            <button
              onClick={handleInitiateScouting}
              disabled={isLoading || !prompt.trim()}
              className="mt-6 w-full py-3 px-6 text-lg font-bold rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transform transition-all duration-300 hover:scale-105 disabled:scale-100 flex items-center justify-center gap-3"
            >
              {isLoading ? 'Scouting...' : 'Initiate Protocol'}
            </button>
          </div>
          
          <div className="w-full max-w-5xl text-center min-h-[50px] flex items-center justify-center">
            {isLoading && (
              <div className="flex flex-col items-center gap-4">
                  <Loader />
                  <p className="text-cyan-300 animate-pulse">{status}</p>
              </div>
            )}
            {!isLoading && error && (
                <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-lg w-full">
                    <p className="font-bold">{status}</p>
                    <p>{error}</p>
                </div>
            )}
             {!isLoading && !error && results.length === 0 && (
                <p className="text-gray-500">{status}</p>
            )}
          </div>

          {results.length > 0 && !isLoading && (
            <div className="w-full max-w-7xl animate-fade-in">
              <div className="text-center mb-8 bg-gray-800/50 p-4 rounded-xl shadow-lg border border-cyan-500/20 backdrop-blur-md">
                <h2 className="text-3xl font-bold text-cyan-400">Scouting Protocol Complete.</h2>
                <p className="text-gray-300 mt-2">
                  Found <span className="font-bold text-white">{results.length}</span> potential founders. Details below:
                </p>
              </div>

              {sources.length > 0 && (
                 <div className="mb-8 p-4 rounded-xl bg-gray-800/50 border border-cyan-500/20">
                    <h3 className="text-lg font-semibold text-cyan-300 mb-2">Sources</h3>
                    <div className="flex flex-wrap gap-2">
                        {sources.map((source, index) => source.web?.uri && (
                            <a 
                                key={index} 
                                href={source.web.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm bg-gray-700/50 hover:bg-cyan-900/50 text-cyan-400 px-3 py-1 rounded-full transition-colors"
                            >
                                {source.web.title || new URL(source.web.uri).hostname}
                            </a>
                        ))}
                    </div>
                 </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map((profile, index) => (
                  <FounderCard key={profile.linkedin_url || index} profile={profile} />
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
