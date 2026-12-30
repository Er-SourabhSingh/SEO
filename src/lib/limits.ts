/** Platform limits. Update here when a platform changes them. */
export const LIMITS = {
  youtube: { title: 100, titleVisible: 70, description: 5000, tags: 500, hashtags: 15 },
  // Instagram announced a 5-hashtag cap for posts and Reels in December 2025.
  instagram: { caption: 2200, captionVisible: 125, bio: 150, hashtags: 5 },
} as const;
