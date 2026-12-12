export interface ShortVideo {
  id: string;
  title: string;
  description: string;
  views: string;
  category: string;
  youtubeId: string; // YouTube Shorts Video ID (e.g., "Sg_GleFqU7M")
  styleTags: string[]; // e.g. ["Seamless Match Cut", "Fast-Paced", "Sound Design"]
  aspectRatio: "9:16";
  duration: string; // e.g. "0:58"; shown on the thumbnail
  creator?: string;
}

export interface LongVideo {
  id: string;
  title: string;
  description: string;
  youtubeId: string; // e.g. "dQw4w9WgXcQ"
  client: string;
  duration: string; // e.g. "5:05"; shown on the thumbnail
  category: string;
  tags: string[]; // e.g. ["Commercial", "Color Grading", "Multi-Cam"]
  creator?: string;
}

export interface ActiveVideo {
  id: string;
  youtubeId: string;
  title: string;
  description: string;
  ratio: "9:16" | "16:9";
}

export interface SocialLink {
  id: string;
  platform: "YouTube" | "Tiktok" | "Instagram" | "LinkedIn" | "Fiverr" | "Upwork" | "Email";
  url: string;
  label: string;
}

export interface ContactFormState {
  name: string;
  email: string;
  message: string;
}
