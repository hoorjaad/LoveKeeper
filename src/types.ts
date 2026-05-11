/**
 * LoreKeeper Core Types
 */

export interface Character {
  id: string;
  name: string;
  role: string; // e.g., Protagonist, Supporting, Antagonist
  description: string;
  characteristics: string[];
  avatarUrl?: string;
  aliases: string[];
}

export interface Location {
  id: string;
  name: string;
  description: string;
  significance: string;
  imageUrl?: string;
}

export interface Relationship {
  id: string;
  sourceId: string; // Character ID
  targetId: string; // Character ID
  type: string; // e.g., Family, Enemy, Romance, Rival
  description: string;
}

export interface Project {
  id: string;
  title: string;
  author?: string;
  description: string;
  coverUrl?: string;
  updatedAt: any;
  characters: Character[];
  locations: Location[];
  relationships: Relationship[];
}

export interface ExtractionResult {
  characters: Partial<Character>[];
  locations: Partial<Location>[];
  relationships: Partial<Relationship>[];
}
