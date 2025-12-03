import React, { useState } from 'react';
import { Header } from './components/Header';
import { ContentCard } from './components/ContentCard';
import { generateDailyContent } from './services/geminiService';
import { DailyContent, AppStatus, GroundingSource } from './types';
import { 
  Sparkles, 
  Mail, 
  Linkedin, 
  FileText, 
  Loader2, 
  AlertCircle,
  Search,
  PenTool,
  ExternalLink
} from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [content, setContent] = useState<DailyContent | null>(null);
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setStatus(AppStatus.SEARCHING);
    setError(null);
    setContent(null);
    setSources([]);

    try {
      // Small artificial delay for searching phase to show UI state if API is super fast, 
      // but mostly to allow React to render the SEARCHING state before the heavy async op starts.
      await new Promise(resolve => setTimeout(resolve, 500)); 
      
      const { content: generatedContent, sources: searchSources } = await generateDailyContent();
      
      setStatus(AppStatus.GENERATING);
      // Simulate "Thinking" or processing briefly for UX transition
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setContent(generatedContent);
      setSources(searchSources);
      setStatus(AppStatus.COMPLETE);
    } catch (err) {
      console.error(err);
      setError("Unable to generate content. Please check your connection and try again.");
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Intro / Action Section */}
        <div className="mb-8 bg-white rounded-2xl p-8 shadow-sm border border-slate-200 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Good morning, De'Andre!</h2>
            <p className="text-slate-600">
              Ready to grow your sales? Let's find today's top Ford & Lincoln stories and turn them into opportunities.
            </p>
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={status === AppStatus.SEARCHING || status === AppStatus.GENERATING}
            className={`
              relative px-6 py-3 rounded-xl font-semibold text-white shadow-md transition-all
              flex items-center gap-2 min-w-[200px] justify-center
              ${status === AppStatus.IDLE || status === AppStatus.COMPLETE || status === AppStatus.ERROR
                ? 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg active:scale-95' 
                : 'bg-blue-400 cursor-not-allowed'}
            `}
          >
            {status === AppStatus.IDLE || status === AppStatus.COMPLETE || status === AppStatus.ERROR ? (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Generate Briefing</span>
              </>
            ) : (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{status === AppStatus.SEARCHING ? 'Searching Web...' : 'Drafting Content...'}</span>
              </>
            )}
          </button>
        </div>

        {/* Error State */}
        {status === AppStatus.ERROR && (
          <div className="mb-8 p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Progress Indicators (Only visible during loading) */}
        {(status === AppStatus.SEARCHING || status === AppStatus.GENERATING) && (
          <div className="max-w-xl mx-auto mb-12 mt-12 space-y-4">
            <div className={`flex items-center gap-3 p-4 rounded-lg border transition-all duration-300 ${status === AppStatus.SEARCHING ? 'bg-white border-blue-400 shadow-md scale-105' : 'bg-slate-50 border-slate-200 opacity-50'}`}>
              <div className={`p-2 rounded-full ${status === AppStatus.SEARCHING ? 'bg-blue-100 text-blue-600' : 'bg-slate-200 text-slate-500'}`}>
                {status === AppStatus.SEARCHING ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Scouring the Web</h3>
                <p className="text-sm text-slate-500">Finding the latest Ford & Lincoln news...</p>
              </div>
            </div>

            <div className={`flex items-center gap-3 p-4 rounded-lg border transition-all duration-300 ${status === AppStatus.GENERATING ? 'bg-white border-purple-400 shadow-md scale-105' : 'bg-slate-50 border-slate-200 opacity-50'}`}>
              <div className={`p-2 rounded-full ${status === AppStatus.GENERATING ? 'bg-purple-100 text-purple-600' : 'bg-slate-200 text-slate-500'}`}>
                 {status === AppStatus.GENERATING ? <Loader2 className="w-5 h-5 animate-spin" /> : <PenTool className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Crafting Your Message</h3>
                <p className="text-sm text-slate-500">Writing custom emails and posts for you...</p>
              </div>
            </div>
          </div>
        )}

        {/* Results Grid */}
        {content && status === AppStatus.COMPLETE && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Daily Summary - Full Width */}
            <div className="w-full">
              <ContentCard
                title="Daily Intelligence Summary"
                icon={<FileText className="w-5 h-5 text-indigo-600" />}
                content={content.daily_summary}
                isMarkdown={true}
                colorTheme="indigo"
                className="min-h-[200px]"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Email Draft */}
              <div className="h-full">
                <ContentCard
                  title="Ready-to-Send Email"
                  icon={<Mail className="w-5 h-5 text-blue-600" />}
                  content={`Subject: ${content.email_subject}\n\n${content.email_body}`}
                  colorTheme="blue"
                  className="h-[500px]"
                />
              </div>

              {/* LinkedIn Post */}
              <div className="h-full">
                <ContentCard
                  title="LinkedIn Post Draft"
                  icon={<Linkedin className="w-5 h-5 text-sky-700" />}
                  content={content.linkedin_post}
                  className="h-[500px]"
                />
              </div>
            </div>

            {/* Sources Footer */}
            {sources.length > 0 && (
              <div className="mt-8 pt-6 border-t border-slate-200">
                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Sources Used</h4>
                <div className="flex flex-wrap gap-2">
                  {sources.slice(0, 5).map((source, idx) => (
                    <a 
                      key={idx}
                      href={source.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-600 hover:text-blue-600 hover:border-blue-300 transition-colors"
                    >
                      <span className="truncate max-w-[150px]">{source.title}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© {new Date().getFullYear()} LB Smith Ford Assistant. Created for De'Andre.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
