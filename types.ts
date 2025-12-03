export interface DailyContent {
  daily_summary: string;
  email_subject: string;
  email_body: string;
  linkedin_post: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  SEARCHING = 'SEARCHING',
  GENERATING = 'GENERATING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface GroundingSource {
  title: string;
  uri: string;
}