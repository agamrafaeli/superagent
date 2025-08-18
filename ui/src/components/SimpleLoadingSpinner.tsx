import React from 'react';

interface SimpleLoadingSpinnerProps {
  message?: string;
}

const SimpleLoadingSpinner: React.FC<SimpleLoadingSpinnerProps> = ({ message = "Starting browsers..." }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] p-4">
      <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
      <p className="text-white text-sm mt-3">{message}</p>
    </div>
  );
};

export default SimpleLoadingSpinner;