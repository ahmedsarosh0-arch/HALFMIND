import type { AppCategory } from '../types';

export interface CategoryHubConfig {
  slug: string;
  category: AppCategory;
  shortLabel: string;
  eyebrow: string;
  headline: string;
  lead: string;
  seoTitle: string;
  seoDescription: string;
  imageSrc?: string;
  imageAlt?: string;
  highlights: { title: string; detail: string }[];
  relatedSlugs: string[];
  featuredIds: string[];
}

export const CATEGORY_HUBS: CategoryHubConfig[] = [
  {
    slug: 'audio',
    category: 'Voice & Audio',
    shortLabel: 'Audio & Voice',
    eyebrow: 'Voice & Audio Landing Page',
    headline: 'Studio speech, voice cloning, and dubbing at 50% off.',
    lead: 'Compare leading AI voice generators for audiobooks, podcasts, multilingual dubbing, and real-time voice agents—complete with multi-tier plans and live API notes.',
    seoTitle: 'AI Voice & Audio Apps & 50% Off Plans – HalfMind',
    seoDescription:
      'Compare ElevenLabs, Cartesia, Murf AI, PlayHT, WellSaid Labs, and Voicemaker plans at 50% off official monthly pricing.',
    imageSrc: '/src/assets/images/cat_voice_audio_1798488031375.jpg',
    imageAlt: 'Studio condenser microphone beside a geometric acoustic panel',
    highlights: [
      {
        title: 'Best for narration & dubbing',
        detail: 'ElevenLabs delivers emotional prosody, instant cloning, and 30+ language dubbing.',
      },
      {
        title: 'Best for live agents',
        detail: 'Cartesia and Deepgram offer ultra-low-latency streaming speech APIs.',
      },
      {
        title: 'Best for teams & courses',
        detail: 'Murf AI and WellSaid Labs excel at slide sync and e-learning pronunciation.',
      },
    ],
    relatedSlugs: ['video', 'avatars', 'music'],
    featuredIds: ['elevenlabs', 'cartesia', 'murf', 'playht'],
  },
  {
    slug: 'video',
    category: 'Video & Cinema',
    shortLabel: 'Video',
    eyebrow: 'Video & Cinema Landing Page',
    headline: 'Direct cinematic AI video, edits, and shorts at half price.',
    lead: 'Explore camera-controlled video synthesis, physics-aware motion, script-based editors, and automatic clipping tools side by side.',
    seoTitle: 'AI Video & Cinema Apps & 50% Off Plans – HalfMind',
    seoDescription:
      'Compare Higgsfield, Runway, Kling AI, Sora, Google Veo, Descript, Pictory, and Fliki AI subscription plans at 50% off.',
    imageSrc: '/src/assets/images/cat_video_cinema_1798488030030.jpg',
    imageAlt: 'Anodized black cinema prime lens mounted on brushed aluminum rails',
    highlights: [
      {
        title: 'Best for camera control',
        detail: 'Higgsfield and Runway provide director presets, motion brushes, and VFX polish.',
      },
      {
        title: 'Best for realism & audio',
        detail: 'Kling AI, Sora, and Google Veo render fluid physics and synchronized sound.',
      },
      {
        title: 'Best for editing & repurposing',
        detail: 'Descript, OpusClip, and Pictory turn scripts and podcasts into finished cuts.',
      },
    ],
    relatedSlugs: ['avatars', 'audio', 'image'],
    featuredIds: ['higgsfield', 'runway', 'kling', 'sora'],
  },
  {
    slug: 'writing',
    category: 'Writing & Research',
    shortLabel: 'Writing',
    eyebrow: 'Writing & Research Landing Page',
    headline: 'Research assistants, long-form drafting, and editing at 50% off.',
    lead: 'Compare everyday AI assistants, citation-backed search engines, neural translators, grammar suites, and SEO copywriters across every monthly tier.',
    seoTitle: 'AI Writing & Research Apps & 50% Off Plans – HalfMind',
    seoDescription:
      'Compare ChatGPT, Claude, Gemini, Perplexity, Grammarly, Jasper, QuillBot, Copy.ai, and DeepL plans at 50% off official rates.',
    highlights: [
      {
        title: 'Best for deep reasoning & drafts',
        detail: 'Claude, ChatGPT, and Gemini lead long-context editing, coding, and synthesis.',
      },
      {
        title: 'Best for verified citations',
        detail: 'Perplexity and NotebookLM ground every answer in clickable source references.',
      },
      {
        title: 'Best for polish & marketing copy',
        detail: 'Grammarly, QuillBot, DeepL, and Jasper streamline everyday publishing workflows.',
      },
    ],
    relatedSlugs: ['seo', 'code', '3d'],
    featuredIds: ['claude', 'chatgpt', 'perplexity', 'grammarly'],
  },
  {
    slug: 'image',
    category: 'Image & Design',
    shortLabel: 'Image & Design',
    eyebrow: 'Image & Design Landing Page',
    headline: 'Photoreal images, vectors, upscalers, and stock assets at 50% off.',
    lead: 'Find the right creative suite for editorial art direction, crisp typography, SVG vector systems, Creative Cloud editing, and licensed stock libraries.',
    seoTitle: 'AI Image & Design Apps & 50% Off Plans – HalfMind',
    seoDescription:
      'Compare Midjourney, FLUX, Ideogram, Recraft, Magnific AI, Adobe Creative Cloud, and Freepik plans at 50% off.',
    imageSrc: '/src/assets/images/cat_image_design_1798488030844.jpg',
    imageAlt: 'Optical glass prisms and frosted acrylic sheets arranged on white paper',
    highlights: [
      {
        title: 'Best for art direction',
        detail: 'Midjourney and FLUX lead lighting fidelity, mood, and photorealism.',
      },
      {
        title: 'Best for text & vectors',
        detail: 'Ideogram nails embedded typography while Recraft outputs editable SVG vectors.',
      },
      {
        title: 'Best for full creative suites',
        detail: 'Adobe Creative Cloud, Freepik, and Envato cover retouching and stock libraries.',
      },
    ],
    relatedSlugs: ['video', '3d', 'avatars'],
    featuredIds: ['midjourney', 'flux', 'ideogram', 'recraft'],
  },
  {
    slug: 'avatars',
    category: 'Avatars & Presenters',
    shortLabel: 'Avatars',
    eyebrow: 'Avatars & Presenters Landing Page',
    headline: 'Digital spokespeople, lip-synced translation, and training video.',
    lead: 'Turn scripts and slide decks into natural presenter videos in dozens of languages—compare HeyGen, Synthesia, D-ID, Hedra, and Captions side by side.',
    seoTitle: 'AI Avatar & Presenter Apps & 50% Off Plans – HalfMind',
    seoDescription:
      'Compare HeyGen, Synthesia, D-ID, Hedra, and Captions pricing tiers and multi-language lip-sync plans at 50% off.',
    imageSrc: '/src/assets/images/cat_avatar_presenters_1798488030657.jpg',
    imageAlt: 'Minimalist studio octagonal softbox beside a reference monitor',
    highlights: [
      {
        title: 'Best for marketing & sales',
        detail: 'HeyGen shines with custom digital twins and natural video translation.',
      },
      {
        title: 'Best for enterprise L&D',
        detail: 'Synthesia pairs 230+ presenters with SCORM export and compliance controls.',
      },
      {
        title: 'Best for expressive characters',
        detail: 'Hedra and D-ID animate still portraits for dialogue and real-time agents.',
      },
    ],
    relatedSlugs: ['video', 'audio', 'image'],
    featuredIds: ['heygen', 'synthesia', 'did', 'hedra'],
  },
  {
    slug: 'music',
    category: 'Music & SFX',
    shortLabel: 'Music',
    eyebrow: 'Music & SFX Landing Page',
    headline: 'Full songs, original vocals, and stem exports at half price.',
    lead: 'Generate commercial-ready soundtracks, jingles, vocal demos, and separated stems with Suno and Udio—compare every plan at 50% off official rates.',
    seoTitle: 'AI Music & SFX Apps & 50% Off Plans – HalfMind',
    seoDescription:
      'Compare Suno and Udio monthly subscription plans, commercial rights, and credit allowances at 50% off official pricing.',
    highlights: [
      {
        title: 'Best for full-song speed',
        detail: 'Suno turns lyrics or prompts into complete radio-style tracks in seconds.',
      },
      {
        title: 'Best for producers & stems',
        detail: 'Udio excels at section inpainting, rich mixing texture, and WAV stem exports.',
      },
      {
        title: 'Commercial rights ready',
        detail: 'Upgrade to Pro or Premier tiers for cleared commercial publishing rights.',
      },
    ],
    relatedSlugs: ['audio', 'video', 'avatars'],
    featuredIds: ['suno', 'udio'],
  },
  {
    slug: 'code',
    category: 'Code & Agents',
    shortLabel: 'Code',
    eyebrow: 'Code & Agents Landing Page',
    headline: 'AI code editors, UI builders, and autonomous agents at 50% off.',
    lead: 'Ship software faster with repository-aware IDEs, prompt-to-React builders, and cloud dev workspaces—compare every monthly seat and usage tier.',
    seoTitle: 'AI Coding & Agent Apps & 50% Off Plans – HalfMind',
    seoDescription:
      'Compare Cursor, Windsurf, v0, Lovable, Bolt, GitHub Copilot, and Replit plans at 50% off official monthly pricing.',
    highlights: [
      {
        title: 'Best for daily engineering',
        detail: 'Cursor, Windsurf, and GitHub Copilot integrate directly into full codebases.',
      },
      {
        title: 'Best for instant UI & apps',
        detail: 'v0, Lovable, and Bolt turn product prompts into live web applications.',
      },
      {
        title: 'Best for zero-setup hosting',
        detail: 'Replit bundles editing, databases, and instant cloud deployment together.',
      },
    ],
    relatedSlugs: ['writing', '3d', 'seo'],
    featuredIds: ['cursor', 'windsurf', 'v0', 'github-copilot'],
  },
  {
    slug: 'seo',
    category: 'SEO & E-Commerce',
    shortLabel: 'SEO & E-Com',
    eyebrow: 'SEO & E-Commerce Landing Page',
    headline: 'Keyword research, audits, and Amazon seller tools at 50% off.',
    lead: 'Compare industry-standard SEO platforms, AI visibility trackers, YouTube growth suites, and Amazon seller analytics across Starter, Standard, and Pro plans.',
    seoTitle: 'SEO & E-Commerce Tools & 50% Off Plans – HalfMind',
    seoDescription:
      'Compare Semrush, Ahrefs, Surfer SEO, Moz Pro, vidIQ, Helium 10, Jungle Scout, and Keepa plans at 50% off.',
    highlights: [
      {
        title: 'Best for full SEO suites',
        detail: 'Semrush, Ahrefs, and Moz Pro cover backlinks, rank tracking, and site audits.',
      },
      {
        title: 'Best for content optimization',
        detail: 'Surfer SEO and KWFinder guide article outlines and long-tail keyword discovery.',
      },
      {
        title: 'Best for Amazon & YouTube',
        detail: 'Helium 10, Jungle Scout, Keepa, and vidIQ accelerate marketplace and channel growth.',
      },
    ],
    relatedSlugs: ['writing', 'code', '3d'],
    featuredIds: ['semrush', 'ahrefs', 'surfer-seo', 'helium-10'],
  },
  {
    slug: '3d',
    category: '3D & Productivity',
    shortLabel: '3D & Productivity',
    eyebrow: '3D & Productivity Landing Page',
    headline: 'Decks, meetings, 3D assets, and office suites at half price.',
    lead: 'Streamline workflows with AI note-takers, slide generators, automation engines, interactive 3D tools, Microsoft 365, and Canva Pro.',
    seoTitle: 'AI 3D & Productivity Apps & 50% Off Plans – HalfMind',
    seoDescription:
      'Compare Notion AI, Canva Pro, Gamma, Zapier, Fireflies, Meshy, Spline, and Microsoft 365 plans at 50% off.',
    highlights: [
      {
        title: 'Best for notes & automation',
        detail: 'Notion AI, Granola, Fireflies, and Zapier automate docs, calls, and triggers.',
      },
      {
        title: 'Best for decks & everyday work',
        detail: 'Gamma, Canva Pro, and Microsoft 365 cover slides, branding, and office apps.',
      },
      {
        title: 'Best for interactive 3D',
        detail: 'Meshy, Tripo, and Spline generate web-ready 3D meshes and scenes fast.',
      },
    ],
    relatedSlugs: ['image', 'code', 'writing'],
    featuredIds: ['canva-magic', 'notion-ai', 'zapier', 'spline'],
  },
  {
    slug: 'streaming',
    category: 'Streaming & VPN',
    shortLabel: 'Streaming & VPN',
    eyebrow: 'Streaming & VPN Landing Page',
    headline: 'Ad-free streaming, privacy VPNs, and passes at 50% off.',
    lead: 'Browse monthly streaming and VPN subscriptions including YouTube Premium, Netflix, Prime Video, NordVPN, and Surfshark—with converted PKR list rates included.',
    seoTitle: 'Streaming & VPN Subscriptions at 50% Off – HalfMind',
    seoDescription:
      'Compare YouTube Premium, Netflix, Prime Video, NordVPN, Surfshark, and IPTV monthly passes at 50% off.',
    highlights: [
      {
        title: 'Best for ad-free entertainment',
        detail: 'YouTube Premium, Netflix, and Prime Video keep video and music uninterrupted.',
      },
      {
        title: 'Best for privacy & security',
        detail: 'NordVPN, Surfshark, and ZenMate encrypt traffic across multiple devices.',
      },
      {
        title: 'Side-by-side PKR reference',
        detail: 'Every item shows both its 50% official USD price and 2× PKR→USD list rate.',
      },
    ],
    relatedSlugs: ['3d', 'audio', 'video'],
    featuredIds: ['youtube-premium', 'netflix-private', 'nordvpn', 'surfshark-vpn'],
  },
];

export function getHubBySlug(slug: string): CategoryHubConfig | undefined {
  return CATEGORY_HUBS.find((h) => h.slug === slug);
}

export function getHubByCategory(
  category: AppCategory
): CategoryHubConfig | undefined {
  return CATEGORY_HUBS.find((h) => h.category === category);
}
