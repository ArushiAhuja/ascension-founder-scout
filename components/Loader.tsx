
import React from 'react';

const Loader: React.FC = () => {
  return (
    <svg
      width="50"
      height="50"
      viewBox="0 0 50 50"
      xmlns="http://www.w3.org/2000/svg"
      className="animate-spin"
    >
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        strokeWidth="5"
        stroke="rgba(0, 221, 255, 0.2)"
      />
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        strokeWidth="5"
        stroke="cyan"
        strokeDasharray="31.415, 94.247"
        strokeDashoffset="0"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default Loader;
