import React from 'react';

const LoadingSpinner = ({ size = "default" }) => {
  const sizeClasses = {
    small: "w-12 h-12",
    default: "w-20 h-20",
    large: "w-32 h-32"
  };

  const innerSizeClasses = {
    small: "w-8 h-8",
    default: "w-16 h-16", 
    large: "w-24 h-24"
  };

  return (
    <div className="flex-col gap-4 w-full flex items-center justify-center">
      <div
        className={`${sizeClasses[size]} border-4 border-transparent text-[#333A2F] text-4xl animate-spin flex items-center justify-center border-t-[#333A2F] rounded-full`}
      >
        <div
          className={`${innerSizeClasses[size]} border-4 border-transparent text-red-400 text-2xl animate-spin flex items-center justify-center border-t-red-400 rounded-full`}
        ></div>
      </div>
    </div>
  );
};

export default LoadingSpinner; 