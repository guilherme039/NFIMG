import React, { useState } from 'react';
import { performSearch } from '../services/geminiService';
import { SearchResult } from '../types';
import { Button } from './Button';
import { Search, ExternalLink, Globe, Database, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export const SearchAssistant: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    setCopied(false);

    try {
      const data = await performSearch(query);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to perform search.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (result?.text) {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto w-full">
      <div className="bg-panel rounded-2xl shadow-2xl shadow-black/50 border border-white/5 overflow-hidden backdrop-blur-md">
        <div className="p-6 border-b border-white/5 bg-white/[0.02]">
          <h2 className="text-xl font-bold text-white flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <Globe className="w-5 h-5 text-neon-blue" />
            </div>
            Grounded Intelligence
          </h2>
          <p className="text-sm text-slate-400 mt-2 font-light">
            Query the global network for real-time data.
          </p>
        </div>

        <div className="p-8">
          <form onSubmit={handleSearch} className="relative mb-8 group">
             <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl opacity-20 group-hover:opacity-40 blur transition duration-500"></div>
             <div className="relative flex bg-[#0A0A0F] rounded-xl border border-white/10 p-1.5 items-center">
                <Search className="w-5 h-5 text-slate-500 ml-3" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Access global database..."
                  className="flex-1 bg-transparent border-none px-4 py-2.5 text-white focus:ring-0 outline-none placeholder:text-slate-600"
                />
                <Button type="submit" isLoading={isLoading} className="rounded-lg px-6" variant="primary">
                  Query
                </Button>
             </div>
          </form>

          {error && (
            <div className="p-4 bg-red-950/20 text-red-400 rounded-lg border border-red-500/30 mb-6">
              {error}
            </div>
          )}

          {/* Loading Skeleton */}
          {isLoading && (
            <div className="space-y-8 animate-pulse">
              <div className="space-y-4">
                <div className="h-2 bg-white/10 rounded w-3/4"></div>
                <div className="h-2 bg-white/10 rounded w-full"></div>
                <div className="h-2 bg-white/10 rounded w-5/6"></div>
                <div className="h-2 bg-white/10 rounded w-4/5"></div>
              </div>
              <div className="border-t border-white/5 pt-6">
                <div className="h-3 w-24 bg-white/10 rounded mb-4"></div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="h-14 bg-white/5 rounded border border-white/5"></div>
                  <div className="h-14 bg-white/5 rounded border border-white/5"></div>
                </div>
              </div>
            </div>
          )}

          {/* Results */}
          {!isLoading && result && (
            <div className="space-y-8 animate-fade-in relative">
              
              {/* Copy Button Header */}
              <div className="flex justify-end">
                 <button 
                   onClick={handleCopy}
                   className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 transition-all group"
                 >
                   {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 group-hover:text-neon-cyan" />}
                   {copied ? <span className="text-green-400">Copied</span> : 'Copy Text'}
                 </button>
              </div>

              {/* Markdown Content */}
              <div className="prose prose-invert prose-slate max-w-none prose-headings:text-white prose-a:text-neon-cyan prose-strong:text-white -mt-4">
                <ReactMarkdown>{result.text}</ReactMarkdown>
              </div>

              {/* Sources Grid */}
              {result.sources.length > 0 && (
                <div className="border-t border-white/5 pt-6">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Database className="w-3 h-3" /> Data Sources
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {result.sources.map((source, idx) => (
                      <a
                        key={idx}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-3 p-3 rounded-lg bg-[#0A0A0F] hover:bg-white/5 border border-white/5 hover:border-neon-cyan/30 transition-all group relative overflow-hidden"
                      >
                        <div className="mt-0.5 p-1 rounded bg-white/5 group-hover:bg-cyan-500/20 transition-colors">
                          <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-neon-cyan" />
                        </div>
                        <div className="min-w-0 relative z-10">
                          <p className="text-sm font-medium text-slate-300 truncate group-hover:text-white transition-colors">
                            {source.title || "Encrypted Source"}
                          </p>
                          <p className="text-xs text-slate-600 truncate font-mono group-hover:text-cyan-500/70 transition-colors">
                            {source.uri}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};