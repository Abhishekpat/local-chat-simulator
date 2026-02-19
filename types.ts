export interface Message {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
  created_at?: string;
}

export interface User {
  username: string;
}
