import React from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';

interface ErrorModalProps {
  isOpen: boolean;
  error: string;
  onRetry?: () => void;
  onClose: () => void;
}

const ErrorModal: React.FC<ErrorModalProps> = ({ isOpen, error, onRetry, onClose }) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={handleBackdropClick}
      />
      
      {/* Modal */}
      <div className="relative z-10 w-full max-w-md mx-4 bg-gradient-to-br from-red-900/95 to-red-800/95 backdrop-blur-xl border border-red-500/50 rounded-3xl shadow-2xl shadow-red-500/20 animate-in zoom-in-95 duration-200">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-red-800/50 hover:bg-red-700/50 flex items-center justify-center transition-colors duration-200 z-20"
        >
          <X size={16} className="text-red-200" />
        </button>

        {/* Content */}
        <div className="p-8">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center relative">
              <AlertTriangle className="w-8 h-8 text-red-300" />
              <div className="absolute inset-0 rounded-full border-2 border-red-400/30 animate-pulse" />
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-red-100 text-center mb-4">
            Test Failed
          </h2>

          {/* Message */}
          <p className="text-red-200 text-center leading-relaxed mb-8">
            {error}
          </p>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            {onRetry && (
              <button
                onClick={onRetry}
                className="flex items-center justify-center gap-3 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white px-6 py-4 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/25"
              >
                <RefreshCw size={20} />
                Retry Test
              </button>
            )}
            
            <button
              onClick={onClose}
              className="flex items-center justify-center gap-3 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 hover:text-white px-6 py-4 rounded-xl font-medium transition-all duration-300 border border-slate-600/30 hover:border-slate-500/50"
            >
              <X size={20} />
              Back to Home
            </button>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
          <div className="absolute top-4 right-12 w-8 h-8 bg-gradient-to-r from-red-400/20 to-orange-400/20 rounded-full blur-md animate-pulse" />
          <div className="absolute bottom-8 left-8 w-6 h-6 bg-gradient-to-r from-red-300/15 to-pink-300/15 rounded-full blur-sm animate-pulse delay-1000" />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ErrorModal;