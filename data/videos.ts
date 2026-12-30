export interface BrandVideo {
  title: string;
  description: string;
  src: string;
  poster: string;
}

/** Brand videos shown on the home page. Files live in public/videos. */
export const brandVideos: BrandVideo[] = [
  {
    title: "Welcome to Lucky Aigbe & Partners",
    description: "A short introduction to our team and the work we do.",
    src: "/videos/lap-intro-1.mp4",
    poster: "/videos/poster-1.jpg",
  },
  {
    title: "Visit our office",
    description: "Take a look at our office and find us with ease.",
    src: "/videos/lap-intro-2.mp4",
    poster: "/videos/poster-2.jpg",
  },
];

export interface LeadershipVideo {
  name: string;
  role: string;
  description: string;
  src: string;
  poster: string;
}

/** Leadership introductions shown on the About page. */
export const leadershipVideos: LeadershipVideo[] = [
  {
    name: "Lucky Aigbekan",
    role: "Principal Partner, Lucky Aigbe & Partners",
    description: "A message from our principal partner about the firm and how we work with clients.",
    src: "/videos/leadership-principal.mp4",
    poster: "/videos/leadership-principal-poster.jpg",
  },
  {
    name: "Christian Ogbonna",
    role: "Kano Branch Manager, Lucky Aigbe & Partners",
    description: "A short introduction from one of our branch managers.",
    src: "/videos/leadership-partner.mp4",
    poster: "/videos/leadership-partner-poster.jpg",
  },
];