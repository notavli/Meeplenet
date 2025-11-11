export interface User {
    id?: number;
    username: string;
    email: string;
    password: string;
    birthday: Date | string; 
    bio?: string;
    avatar?: string; 
    imageProfile?: string;
    isFollowing?: boolean;
    hasBeenFollowed?: boolean;
    is_admin?: boolean;
  }
  
