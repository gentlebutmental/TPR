// =============================================================
// SITE DATA — Single source of truth for the prototype.
// Edit anything here (text, articles, categories, FB posts, links)
// and it will update across the entire site.
// =============================================================

export const site = {
  name: "The Political Review",
  tagline: "Nepal. Politics. Perspective.",
  description:
    "A Facebook-first Nepali political publication delivering sharp analysis, foreign-affairs reporting and unfiltered opinion from Kathmandu and beyond.",
  founder: "Ramesh K. Bista",
  founderImage: "/images/ramesh-bista.jpg",
  email: "editor@politicalreview.np",
  phone: "+977 9801 234 567",
  address: "Thamel, Kathmandu, Nepal",
  facebookUrl: "https://facebook.com/",
  twitterUrl: "https://x.com/",
  youtubeUrl: "https://youtube.com/",
  instagramUrl: "https://instagram.com/",
};

// Thin gold top bar
export const topBarLinks = [
  { label: "Articles", href: "/articles" },
  { label: "Economy", href: "/category/economy" },
  { label: "Foreign Affairs", href: "/category/foreign-affairs" },
  { label: "Opinion", href: "/category/opinion" },
];

// Main navigation tabs
export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Articles", href: "/articles" },
  { label: "The Influencer", href: "/about" },
  { label: "Multimedia", href: "/category/multimedia" },
  { label: "Community", href: "/category/community" },
  { label: "Facebook", href: "/facebook" },
];

export const categories = [
  {
    slug: "politics",
    name: "Politics",
    description:
      "Federal politics, parliament, party coalitions and the people shaping Nepal's agenda.",
  },
  {
    slug: "economy",
    name: "Economy",
    description:
      "Federal budgets, fiscal policy, remittances and the cost of living in today's Nepal.",
  },
  {
    slug: "foreign-affairs",
    name: "Foreign Affairs",
    description:
      "Nepal's diplomacy with India, China and the world — borders, treaties and trade.",
  },
  {
    slug: "opinion",
    name: "Opinion",
    description:
      "Sharp commentary and editorial perspective from our columnists and guest writers.",
  },
  {
    slug: "multimedia",
    name: "Multimedia",
    description:
      "Video essays, livestream replays and visual long-reads. Facebook now, YouTube support later.",
  },
  {
    slug: "community",
    name: "Community",
    description:
      "Reader letters, town-hall debates and the conversation in our Facebook community.",
  },
];

// -------------------------------------------------------------
// ARTICLES — slug must be unique. category must match a slug above.
// -------------------------------------------------------------
export const articles = [
  {
    slug: "analyzing-the-new-federal-budget",
    title: "Analyzing the New Federal Budget: Who Wins and Who Loses?",
    excerpt:
      "Nepal's finance minister tabled an ambitious budget this week. We break down which sectors gain, which lose, and what the macroeconomic signals really mean for ordinary Nepalis.",
    category: "economy",
    author: "Ramesh K. Bista",
    date: "June 18, 2025",
    readTime: "9 min read",
    image: "/images/hero.jpg",
    featured: true,
    breaking: true,
    body: [
      "The federal budget tabled in Singha Durbar this week is being sold as the most ambitious in a decade. Look closer and a different picture emerges — one of clear winners, predictable losers, and a fiscal arithmetic that quietly assumes another bumper remittance year.",
      "Allocations to infrastructure rose, but capital expenditure has historically underspent by nearly 30%. The agriculture envelope, by contrast, looks generous on paper but is heavily back-loaded into the final quarter — a familiar pattern in Kathmandu.",
      "Three senior officials, speaking on background, conceded that the revenue projections rest on optimistic customs assumptions and a continued Indian rupee tailwind. \"If the rupee weakens or remittances slow even slightly, the math doesn't hold,\" one said.",
      "What follows is a sector-by-sector reading of the budget, the politics behind it, and the questions the opposition has yet to ask in plenary.",
    ],
  },
  {
    slug: "nepal-china-border-issues",
    title: "Nepal-China Border Issues: What Is Really Happening in Humla?",
    excerpt:
      "Reports of disputed pillars, missing markers and quiet diplomatic exchanges along the northern border. We separate the facts from the political theatre.",
    category: "foreign-affairs",
    author: "Sushma Rai",
    date: "June 17, 2025",
    readTime: "7 min read",
    image: "/images/mountain-range.jpg",
    featured: false,
    body: [
      "For two years, the Humla border question has lived in the gap between official denial and persistent local testimony. This week, a parliamentary subcommittee was finally granted access to the area.",
      "What its members saw — and what they were not shown — tells a story about how Kathmandu prefers to manage its most sensitive frontier.",
    ],
  },
  {
    slug: "nepal-coalition-on-the-brink",
    title: "The Coalition Is On the Brink. Again.",
    excerpt:
      "Behind the choreographed press conferences, the ruling coalition is fraying over portfolio allocations and constitutional amendments. Inside the latest crisis.",
    category: "politics",
    author: "Ramesh K. Bista",
    date: "June 16, 2025",
    readTime: "6 min read",
    image: "/images/parliament.jpg",
    featured: false,
    body: [
      "Coalition arithmetic in Nepal has always been performance art. This week's near-collapse, however, exposed something more durable than the usual horse-trading.",
      "The constitutional amendment proposal at the centre of the dispute would shift the balance between centre and province in ways neither partner has fully reckoned with.",
    ],
  },
  {
    slug: "opinion-the-influencer-and-the-institution",
    title: "Opinion: The Influencer and the Institution",
    excerpt:
      "Why a Facebook page with two million followers is now a more accountable political actor than half the parties in parliament — and what that says about Nepal in 2025.",
    category: "opinion",
    author: "Ramesh K. Bista",
    date: "June 15, 2025",
    readTime: "5 min read",
    image: "/images/durbar-square.jpg",
    featured: false,
    body: [
      "The institutions promised to hold. They have held — for the people who built them. Everyone else is on a Facebook feed.",
      "This is not a counsel of despair. It is the opposite. The most consequential political work of this generation will not happen in marble committee rooms. It will happen in 9 p.m. livestreams and in the comment threads underneath them.",
    ],
  },
  {
    slug: "kathmandu-after-the-monsoon",
    title: "Kathmandu After the Monsoon: A City That Forgets",
    excerpt:
      "Every year the same flooding, the same promises, the same forgetting. A long-form on the political economy of Kathmandu's drainage.",
    category: "opinion",
    author: "Anjali Shrestha",
    date: "June 14, 2025",
    readTime: "8 min read",
    image: "/images/gathering.jpg",
    featured: false,
    body: [
      "There is a particular kind of municipal amnesia that settles over the valley each November. We followed three contracts to find out where it begins.",
    ],
  },
  {
    slug: "south-asia-quiet-rearmament",
    title: "South Asia's Quiet Rearmament",
    excerpt:
      "From Delhi to Dhaka, defence budgets are climbing at a pace not seen in two decades. Where does Nepal sit — and what are the choices it cannot avoid?",
    category: "foreign-affairs",
    author: "Sushma Rai",
    date: "June 13, 2025",
    readTime: "6 min read",
    image: "/images/flag-himalayas.jpg",
    featured: false,
    body: [
      "The neighbourhood is rearming. Nepal's foreign-policy doctrine of \"equidistance\" was written for a quieter region. The numbers, the contracts, and the political coalitions making this moment possible.",
    ],
  },
  {
    slug: "the-protest-economy",
    title: "The Protest Economy: Who Funds the Streets?",
    excerpt:
      "How modern Nepali movements are funded, organised and amplified — and what that means for the next election cycle.",
    category: "community",
    author: "Anjali Shrestha",
    date: "June 12, 2025",
    readTime: "5 min read",
    image: "/images/security.jpg",
    featured: false,
    body: [
      "Every march has a balance sheet. We followed three of them for a month, from Maitighar to Baneshwor.",
    ],
  },
  {
    slug: "the-map-is-changing",
    title: "The Map Is Changing: A Visual Essay on the Himalayan Frontier",
    excerpt:
      "Six border friction points, three trade routes, one mountain range quietly reordering itself. A multimedia long-read.",
    category: "multimedia",
    author: "Visual Desk",
    date: "June 11, 2025",
    readTime: "4 min watch",
    image: "/images/himalayas.jpg",
    featured: false,
    body: [
      "A six-minute video essay tracing how the maps in textbooks no longer match the maps in foreign-ministry briefing rooms.",
    ],
  },
  {
    slug: "singha-durbar-after-dark",
    title: "Singha Durbar After Dark",
    excerpt:
      "What actually happens in the building after the press packs up — and why the most important work in Nepali politics is rarely on camera.",
    category: "politics",
    author: "Ramesh K. Bista",
    date: "June 10, 2025",
    readTime: "7 min read",
    image: "/images/parliament.jpg",
    featured: false,
    body: [
      "The corridors change at 9 p.m. The cameras leave. The real meetings begin.",
    ],
  },
  {
    slug: "why-facebook-still-wins-in-nepal",
    title: "Why Facebook Still Wins For Nepali Political Audiences",
    excerpt:
      "Everyone says the platform is dying. The data from Nepal says otherwise — at least for the audiences that decide elections here.",
    category: "opinion",
    author: "Ramesh K. Bista",
    date: "June 9, 2025",
    readTime: "6 min read",
    image: "/images/flag-closeup.jpg",
    featured: false,
    body: [
      "The audience that votes in Nepal is not the audience on TikTok. Here is what the engagement data actually looks like in 2025.",
    ],
  },
];

// -------------------------------------------------------------
// FACEBOOK MOCK DATA
// -------------------------------------------------------------
export const facebookPosts = [
  {
    id: "fb-1",
    type: "video",
    title: "LIVE: Decoding the federal budget — line by line, right now.",
    timeAgo: "2 hours ago",
    likes: 12400,
    comments: 1820,
    shares: 3450,
    image: "/images/parliament.jpg",
  },
  {
    id: "fb-2",
    type: "post",
    title:
      "They told you the budget was about growth. Read page 142 on customs duty. It isn't.",
    timeAgo: "6 hours ago",
    likes: 24800,
    comments: 4120,
    shares: 9870,
    image: "/images/hero.jpg",
  },
  {
    id: "fb-3",
    type: "video",
    title: "Foreign Affairs Quick Take: What Humla actually looks like.",
    timeAgo: "1 day ago",
    likes: 8900,
    comments: 940,
    shares: 2210,
    image: "/images/mountain-range.jpg",
  },
  {
    id: "fb-4",
    type: "post",
    title:
      "Subscribers — the Sunday brief just went out. Three things you missed this week.",
    timeAgo: "2 days ago",
    likes: 5400,
    comments: 410,
    shares: 880,
    image: "/images/flag-closeup.jpg",
  },
  {
    id: "fb-5",
    type: "video",
    title: "FULL DEBATE REPLAY: One hour with Sushma Rai. No edits, no spin.",
    timeAgo: "3 days ago",
    likes: 31200,
    comments: 6700,
    shares: 11200,
    image: "/images/security.jpg",
  },
  {
    id: "fb-6",
    type: "post",
    title: "You sent in 4,000 questions this week. Tonight, I answer the top ten.",
    timeAgo: "4 days ago",
    likes: 9800,
    comments: 2310,
    shares: 1640,
    image: "/images/durbar-square.jpg",
  },
];

export const facebookVideos = [
  {
    id: "v-1",
    title: "The Coalition That Wouldn't Hold",
    duration: "18:42",
    views: "482K",
    image: "/images/parliament.jpg",
  },
  {
    id: "v-2",
    title: "LIVE From Maitighar Mandala",
    duration: "42:11",
    views: "1.2M",
    image: "/images/gathering.jpg",
  },
  {
    id: "v-3",
    title: "Foreign Affairs Brief — Asar",
    duration: "12:08",
    views: "318K",
    image: "/images/flag-himalayas.jpg",
  },
  {
    id: "v-4",
    title: "What The Budget Actually Says",
    duration: "24:55",
    views: "701K",
    image: "/images/hero.jpg",
  },
];

export const communityReactions = [
  {
    id: "c-1",
    name: "Sabita K.",
    location: "Pokhara",
    text: "Finally a journalist who reads the bills before commenting. Shared with my whole tole.",
  },
  {
    id: "c-2",
    name: "Dipendra G.",
    location: "Biratnagar",
    text: "Your foreign-affairs coverage is the only thing I trust on Facebook anymore.",
  },
  {
    id: "c-3",
    name: "Pratima T.",
    location: "Kathmandu",
    text: "The 9pm livestreams have become a household ritual in our flat. Thank you, dai.",
  },
];

export const trendingTopics = [
  { tag: "Federal Budget", count: 1240 },
  { tag: "Singha Durbar", count: 980 },
  { tag: "Nepal-China Border", count: 762 },
  { tag: "Remittances", count: 654 },
  { tag: "Coalition", count: 511 },
  { tag: "Foreign Policy", count: 402 },
  { tag: "Free Speech", count: 388 },
  { tag: "Election 2027", count: 341 },
];

export const footerLinks = {
  Home: [
    { label: "Home", href: "/" },
    { label: "Articles", href: "/articles" },
    { label: "The Influencer", href: "/about" },
    { label: "Facebook Updates", href: "/facebook" },
  ],
  Articles: [
    { label: "Politics", href: "/category/politics" },
    { label: "Economy", href: "/category/economy" },
    { label: "Foreign Affairs", href: "/category/foreign-affairs" },
    { label: "Opinion", href: "/category/opinion" },
    { label: "Community", href: "/category/community" },
  ],
};

// Helpers
export const getArticleBySlug = (slug) =>
  articles.find((a) => a.slug === slug) || null;
export const getArticlesByCategory = (slug) =>
  articles.filter((a) => a.category === slug);
export const getCategoryBySlug = (slug) =>
  categories.find((c) => c.slug === slug) || null;
export const getFeaturedArticle = () =>
  articles.find((a) => a.featured) || articles[0];
export const getLatestArticles = (n = 6) =>
  articles.filter((a) => !a.featured).slice(0, n);
