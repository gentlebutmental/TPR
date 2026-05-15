// =============================================================
// MEDIA LIBRARY (prototype)
//
// Curated list of images already shipping under /public/images.
// Future production: a real media library will live behind the
// FastAPI backend with S3/CloudFront (or Cloudinary) storage.
// See /docs/backend-implementation-guide.md for the plan.
// =============================================================

export const MEDIA_LIBRARY = [
  {
    src: "/images/hero.jpg",
    label: "Kathmandu skyline (default)",
    tags: ["national", "kathmandu", "skyline"],
  },
  {
    src: "/images/parliament.jpg",
    label: "Federal Parliament",
    tags: ["national", "parliament", "politics"],
  },
  {
    src: "/images/durbar-square.jpg",
    label: "Hanumandhoka Durbar Square",
    tags: ["national", "heritage", "kathmandu"],
  },
  {
    src: "/images/security.jpg",
    label: "Security personnel — disaster scene",
    tags: ["disaster", "security", "monsoon"],
  },
  {
    src: "/images/gathering.jpg",
    label: "Public gathering",
    tags: ["public", "rally", "sports"],
  },
  {
    src: "/images/flag-himalayas.jpg",
    label: "Nepal flag with Himalayas",
    tags: ["national", "flag", "himalayas"],
  },
  {
    src: "/images/flag-closeup.jpg",
    label: "Nepal flag close-up",
    tags: ["national", "flag"],
  },
  {
    src: "/images/himalayas.jpg",
    label: "Himalayan range",
    tags: ["international", "himalayas", "mountains"],
  },
  {
    src: "/images/mountain-range.jpg",
    label: "Mountain range — northern border",
    tags: ["international", "diplomacy", "border"],
  },
];

export const findInLibrary = (src) =>
  MEDIA_LIBRARY.find((m) => m.src === src) || null;
