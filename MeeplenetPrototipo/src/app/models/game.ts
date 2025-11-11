export interface Game {
  id: number;
  name: string;
  img: string;
  min_player: number;
  max_player: number;
  playingtime: number;
  rating: number;
  category_id: number;
  category_name?: string;
}
