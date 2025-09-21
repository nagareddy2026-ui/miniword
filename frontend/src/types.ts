// Document type
export interface Document {
  id: number;
  title: string;
  content: string;
  updated: string; // ISO date string (YYYY-MM-DD)
}

// User type
export interface User {
  email: string;
  password: string;
}
