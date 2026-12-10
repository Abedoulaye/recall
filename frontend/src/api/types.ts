export interface User {
  id: number;
  username: string;
}

export interface Deck {
  id: number;
  name: string;
  card_count: number;
  created_at: string;
}

export interface Card {
  id: number;
  front: string;
  back: string;
  deck: number;
  created_at: string;
  ease: number;
  streak: number;
  gap: number;
  lapses: number;
  state: "new" | "learning" | "review";
  due_date: string | null;
}

export type Grade = "easy" | "good" | "hard" | "failed";

export interface NextCardResponse {
  card: Card | null;
  remaining_due: number;
  remaining_new: number;
}