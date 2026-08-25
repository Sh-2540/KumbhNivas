import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Logo } from '../components/Logo';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 bg-[#FCFAF7]">
      <Logo
        variant="stacked"
        className="h-24 w-auto object-contain mx-auto mb-6"
        alt="KumbhNivas"
      />
      <h1 className="font-heading font-bold text-2xl text-[#1F2937]">Page Not Found</h1>
      <p className="text-xs text-[#78716C] mt-2 max-w-sm">
        The KumbhNivas page you are looking for might have been moved or does not exist.
      </p>
      <Link
        to="/"
        className="mt-6 px-6 py-2.5 bg-[#C85A17] text-white rounded-full text-xs font-bold shadow-xs hover:bg-[#B34D10]"
      >
        Return to Home
      </Link>
    </div>
  );
};
