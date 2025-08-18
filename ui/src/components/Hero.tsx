import React, { useState } from 'react';
import { AlertCircle, Monitor, Smartphone } from 'lucide-react';
import SimpleLoadingSpinner from './SimpleLoadingSpinner';
import { PromptInputBox } from './ui/ai-prompt-box';

interface HeroProps {
  onError?: (error: string) => void;
}

const Hero: React.FC<HeroProps> = ({ onError }) => {
  const [liveSessions, setLiveSessions] = useState<any[]>([]);
  const [isStartingBrowsers, setIsStartingBrowsers] = useState(false);
  const [error, setError] = useState('');
  const [isValid, setIsValid] = useState(true);

  // Handle AI chat messages
  const handleAIChatMessage = (message: string, parameters?: { useMemory: boolean; deviceType: 'mobile' | 'desktop' }, sessionIds?: string[]) => {
    console.log('AI Chat Message:', message);
    console.log('Parameters:', parameters);
    console.log('Session IDs:', sessionIds);
    
    // Clear any previous errors
    setError('');
    setIsValid(true);
    
    // Convert session IDs to session objects for iframe display
    if (sessionIds && sessionIds.length > 0) {
      const deviceType = parameters?.deviceType || 'desktop';
      const sessions = sessionIds.map((sessionId, index) => ({
        session_id: sessionId,
        device_type: deviceType,
        live_url: `https://live.anchorbrowser.io?sessionId=${sessionId}`,
        index: index + 1
      }));
      setLiveSessions(sessions);
      setIsStartingBrowsers(false);
    } else {
      // Handle other types of messages (search, think, etc.)
      console.log('Processing AI message:', message);
    }
  };

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 md:px-8">
          {/* Hero Title Module - Hide during testing */}
          {!isStartingBrowsers && liveSessions.length === 0 && (
            <div className="text-center mb-8 md:mb-12 pt-4 md:pt-24">
              <h1 className="text-5xl sm:text-6xl md:text-6xl lg:text-7xl xl:text-7xl font-bold mb-4 md:mb-6 leading-tight">
                <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  SuperAgent
                </span>
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed px-4">
              1 Task → ∞ Agents
              </p>
            </div>
          )}

          {/* Test Details Display - Show during testing */}
          {(isStartingBrowsers || liveSessions.length > 0) && (
            <div className="mb-8">
              <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-xl rounded-2xl border border-gray-700/30 shadow-2xl p-4 md:p-6">
                {/* Header with title and cancel button */}
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl md:text-2xl font-bold text-white">
                    Running Test
                  </h2>
                </div>
              </div>
            </div>
          )}

          {/* Loading State - Show spinner while starting browsers */}
          {isStartingBrowsers ? (
            <div className="min-h-[400px] flex items-center justify-center">
              <SimpleLoadingSpinner message="Starting browsers..." />
            </div>
          ) : liveSessions.length > 0 ? (
            <div className="mb-8">
              {/* Live Browser Sessions Display */}
              <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-xl rounded-3xl border border-gray-700/30 shadow-2xl p-6">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-white mb-2">Live Browser Sessions</h3>
                  <p className="text-gray-300">Watch your website being tested in real-time</p>
                </div>
                
                {(() => {
                  // Group sessions by device type
                  const desktopSessions = liveSessions.filter((session: any) => session.device_type.toLowerCase() === 'desktop');
                  const mobileSessions = liveSessions.filter((session: any) => session.device_type.toLowerCase() === 'mobile');
                  
                  return (
                    <div className="space-y-6">
                      {/* Desktop Sessions */}
                      {desktopSessions.length > 0 && (
                        <div>
                          <h4 className="text-lg font-semibold text-blue-400 mb-3 flex items-center gap-2">
                            <Monitor className="w-5 h-5" />
                            Desktop Sessions
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {desktopSessions.map((session: any, index: number) => (
                              <div key={session.session_id} className="bg-gray-800/50 rounded-xl border border-gray-600/30 overflow-hidden">
                                <div className="bg-gray-700/50 p-3 border-b border-gray-600/30">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-gray-200">
                                      Desktop {index + 1}
                                    </span>
                                    <div className="flex items-center space-x-2">
                                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                      <span className="text-xs text-gray-400">Live</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="relative" style={{ paddingBottom: '75%' }}>
                                  <iframe 
                                    src={session.live_url}
                                    sandbox="allow-same-origin allow-scripts"
                                    style={{
                                      border: '0px',
                                      display: 'block',
                                      width: '100%',
                                      height: '100%',
                                      position: 'absolute',
                                      top: '0px',
                                      left: '0px',
                                      pointerEvents: 'none'
                                    }}
                                    className="rounded-b-xl"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Mobile Sessions */}
                      {mobileSessions.length > 0 && (
                        <div>
                          <h4 className="text-lg font-semibold text-purple-400 mb-3 flex items-center gap-2">
                            <Smartphone className="w-5 h-5" />
                            Mobile Sessions
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {mobileSessions.map((session: any, index: number) => (
                              <div key={session.session_id} className="bg-gray-800/50 rounded-xl border border-gray-600/30 overflow-hidden">
                                <div className="bg-gray-700/50 p-3 border-b border-gray-600/30">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-gray-200">
                                      Mobile {index + 1}
                                    </span>
                                    <div className="flex items-center space-x-2">
                                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                      <span className="text-xs text-gray-400">Live</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="relative" style={{ paddingBottom: '75%' }}>
                                  <iframe 
                                    src={session.live_url}
                                    sandbox="allow-same-origin allow-scripts"
                                    style={{
                                      border: '0px',
                                      display: 'block',
                                      width: '100%',
                                      height: '100%',
                                      position: 'absolute',
                                      top: '0px',
                                      left: '0px',
                                      pointerEvents: 'none'
                                    }}
                                    className="rounded-b-xl"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : (
            <>
              {/* AI Chat Interface - Replace the 3 cards */}
              <div className="flex justify-center items-center mb-16 md:mb-24">
                <div className="w-full max-w-2xl">
                    
                    <PromptInputBox 
                      onSend={handleAIChatMessage}
                      placeholder="What can we do for you today?"
                      className="w-full"
                    />
                </div>
              </div>
            </>
          )}

          {/* Error Module */}
          {!isValid && (
            <div className="mt-8 bg-gradient-to-br from-red-900/40 to-red-800/40 backdrop-blur-xl rounded-3xl p-8 border border-red-500/30 shadow-2xl">
              <div className="flex items-center justify-center space-x-4 text-red-400">
                <AlertCircle className="h-6 w-6 flex-shrink-0" />
                <span className="font-medium">
                  {error || 'Please enter a valid website URL to continue'}
                </span>
              </div>
            </div>
          )}
    </div>
  );
};

export default Hero;