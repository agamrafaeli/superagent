import React, { useState, useRef } from 'react';
import Hero from './components/Hero';
import ErrorModal from './components/ErrorModal';

function App() {
  const heroSectionRef = useRef<HTMLDivElement>(null);
  const [testError, setTestError] = useState<string | null>(null);

  const handleTestError = (error: string) => {
    setTestError(error);
  };

  const handleCloseError = () => {
    setTestError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-purple-900/50 overflow-x-hidden relative flex flex-col">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500/10 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>
      {/* Header with logo */}
      <div className="flex justify-between items-center w-full pl-2 pr-2 md:px-6 pt-6 mb-24 relative z-10">
      </div>
      <main className="flex-1">
          <>
            <div ref={heroSectionRef}>
              <Hero 
                onError={handleTestError}
              />
            </div>
          </>
      </main>
     {/* <OrgoFooter /> */}


     {/* Error Modal */}
     <ErrorModal 
       isOpen={!!testError}
       error={testError || ''}
       onClose={handleCloseError}
     />
    </div>
  );
}

export default App;