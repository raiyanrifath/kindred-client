import type { EventCategory } from "./constants";

export interface KindredEvent {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  thumbnailUrl: string;
  location: string;
  eventDate: string;
  creator: { id: string; name: string; email?: string };
  participantCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface JoinedEvent extends KindredEvent {
  joinedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PublicStats {
  upcomingEvents: number;
  totalEvents: number;
  volunteerSignups: number;
  members: number;
  communities: number;
}

export interface Participation {
  eventId: string;
  joined: boolean;
  joinedAt: string | null;
  isOrganizer: boolean;
  participantCount: number;
}

export interface Profile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  createdAt: string | null;
  stats: { eventsCreated: number; eventsJoined: number };
}

export interface EventInput {
  title: string;
  description: string;
  category: EventCategory;
  thumbnailUrl: string;
  location: string;
  eventDate: string; // ISO string
}
