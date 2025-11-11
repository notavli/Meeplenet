export interface Session {
  id: number;
  name: string;
  game_id: number;
  session_location: string;
  session_date: string;
  creator_id: number;
  creator?: {
    id: number;
    username: string;
  };
  invitedUsers?: Array<{
    id: number;
    username: string;
  }>;
  game?: {
    id: number;
    name: string;
  };
}