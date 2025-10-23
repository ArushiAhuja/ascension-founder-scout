import { ReactElement } from "react";

export interface FounderProfile {
  full_name: string;
  linkedin_url: string;
  education: string;
  current_work: string;
  summary: string;
  red_flags: string;
}

export interface GroundingSource {
  web?: {
    uri?: string;
    title?: string;
  };
}
