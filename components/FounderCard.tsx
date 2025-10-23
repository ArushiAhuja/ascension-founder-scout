import React from 'react';
import type { FounderProfile } from '../types';

interface FounderCardProps {
  profile: FounderProfile;
}

const LinkedInIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-cyan-400">
        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
    </svg>
);


const FounderCard: React.FC<FounderCardProps> = ({ profile }) => {
  const getFullUrl = (url: string): string => {
    if (!url || url.trim() === '') {
      return '';
    }
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return `https://${url}`;
  };

  const linkedInUrl = getFullUrl(profile.linkedin_url);
  const isLinkValid = !!linkedInUrl;


  return (
    <div className="bg-gray-800/50 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-6 shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-cyan-500/20">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-bold text-white">{profile.full_name}</h3>
        {isLinkValid ? (
          <a
            href={linkedInUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors"
            aria-label={`View ${profile.full_name}'s LinkedIn Profile`}
          >
            <LinkedInIcon />
            <span>Profile</span>
          </a>
        ) : (
          <div className="flex items-center gap-2 text-gray-500 cursor-not-allowed" title="LinkedIn profile not available">
            <LinkedInIcon />
            <span>Profile N/A</span>
          </div>
        )}
      </div>
      <div className="space-y-4 text-gray-300">
        <div>
          <h4 className="font-semibold text-cyan-400/80 text-sm">Summary</h4>
          <p className="text-sm">{profile.summary}</p>
        </div>
        <div>
          <h4 className="font-semibold text-cyan-400/80 text-sm">Current Role</h4>
          <p className="text-sm">{profile.current_work}</p>
        </div>
        <div>
          <h4 className="font-semibold text-cyan-400/80 text-sm">Education</h4>
          <p className="text-sm">{profile.education}</p>
        </div>
        <div>
          <h4 className="font-semibold text-red-400/80 text-sm">Red Flags Analysis</h4>
          <p className="text-sm text-red-300">{profile.red_flags}</p>
        </div>
      </div>
    </div>
  );
};

export default FounderCard;
