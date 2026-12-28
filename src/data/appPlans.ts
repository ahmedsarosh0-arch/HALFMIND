import type { AiApp, AppCategory, AppPlan } from '../types';
import { getHalfPriceUsd } from './officialPricing';

interface RawPlan {
  id: string;
  name: string;
  billingNote: string;
  officialMonthlyUsd: number | null;
  features: string[];
  recommended?: boolean;
}

function finalizePlans(appId: string, rawPlans: RawPlan[]): AppPlan[] {
  return rawPlans.map((plan) => ({
    id: `${appId}__${plan.id}`,
    name: plan.name,
    billingNote: plan.billingNote,
    officialMonthlyUsd: plan.officialMonthlyUsd,
    halfMonthlyUsd:
      typeof plan.officialMonthlyUsd === 'number' && plan.officialMonthlyUsd > 0
        ? getHalfPriceUsd(plan.officialMonthlyUsd)
        : plan.officialMonthlyUsd,
    features: plan.features,
    recommended: plan.recommended,
  }));
}

/**
 * Researched multi-tier monthly plans (US list prices, 2026) for flagship AI apps
 * and high-demand catalog products. Paid tiers are automatically listed at 50% off.
 */
const EXPLICIT_PLANS: Record<string, RawPlan[]> = {
  elevenlabs: [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'Monthly reset',
      officialMonthlyUsd: 0,
      features: ['10,000 credits/mo', 'Non-commercial use', 'Core TTS & SFX preview'],
    },
    {
      id: 'starter',
      name: 'Starter',
      billingNote: 'Monthly ($5/mo annual)',
      officialMonthlyUsd: 6,
      features: ['30,000 credits/mo', 'Commercial license', 'Instant voice cloning'],
    },
    {
      id: 'creator',
      name: 'Creator',
      billingNote: 'Monthly ($18.33/mo annual)',
      officialMonthlyUsd: 22,
      recommended: true,
      features: ['121,000 credits/mo', 'Professional voice cloning', '192 kbps audio output'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly ($82.50/mo annual)',
      officialMonthlyUsd: 99,
      features: ['600,000 credits/mo', '44.1 kHz PCM API output', 'Higher concurrency'],
    },
    {
      id: 'scale',
      name: 'Scale',
      billingNote: 'Monthly ($249/mo annual)',
      officialMonthlyUsd: 299,
      features: ['1.8M credits/mo', '3 team seats included', '3 Pro voice clones'],
    },
  ],
  heygen: [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'Trial tier',
      officialMonthlyUsd: 0,
      features: ['Up to 3 short videos/mo', '720p watermarked export', 'Stock avatar previews'],
    },
    {
      id: 'creator',
      name: 'Creator',
      billingNote: 'Monthly ($24/mo annual)',
      officialMonthlyUsd: 29,
      recommended: true,
      features: ['600 credits/mo', '1080p watermark-free export', 'Videos up to 30 minutes'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Starting tier',
      officialMonthlyUsd: 49,
      features: ['1,000+ credits/mo', '4K video export', 'Priority avatar engines'],
    },
    {
      id: 'business',
      name: 'Business',
      billingNote: 'Monthly (+$20/extra seat)',
      officialMonthlyUsd: 149,
      features: ['1,500 credits/mo', '60-min videos & SCORM', 'Shared team workspace'],
    },
  ],
  higgsfield: [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'Starter allowance',
      officialMonthlyUsd: 0,
      features: ['Limited starter credits', 'Camera preset testing', 'Watermarked exports'],
    },
    {
      id: 'starter',
      name: 'Starter',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 19,
      features: ['Monthly generation credits', '50+ camera moves', 'No watermark'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 39,
      recommended: true,
      features: ['Expanded credit pool', 'Character consistency', 'Priority video queue'],
    },
    {
      id: 'studio',
      name: 'Studio',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 79,
      features: ['High-volume renders', 'Parallel generation jobs', 'Full commercial rights'],
    },
  ],
  runway: [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'One-time grant',
      officialMonthlyUsd: 0,
      features: ['125 one-time credits', 'Watermarked previews', 'Basic editor tools'],
    },
    {
      id: 'standard',
      name: 'Standard',
      billingNote: 'Monthly ($12/mo annual)',
      officialMonthlyUsd: 15,
      features: ['625 credits/mo', '5 parallel generations', '4K upscale, no watermark'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly ($28/mo annual)',
      officialMonthlyUsd: 35,
      recommended: true,
      features: ['2,250 credits/mo', '15 parallel generations', 'Custom voices & brand kits'],
    },
    {
      id: 'max',
      name: 'Max',
      billingNote: 'Monthly ($76/mo annual)',
      officialMonthlyUsd: 95,
      features: ['9,500 credits/mo', 'ProRes/HDR exports', '1-month credit rollover'],
    },
  ],
  midjourney: [
    {
      id: 'basic',
      name: 'Basic',
      billingNote: 'Monthly ($8/mo annual)',
      officialMonthlyUsd: 10,
      features: ['3.3 hrs Fast GPU (~200 imgs)', '3 concurrent jobs', 'General commercial terms'],
    },
    {
      id: 'standard',
      name: 'Standard',
      billingNote: 'Monthly ($24/mo annual)',
      officialMonthlyUsd: 30,
      recommended: true,
      features: ['15 hrs Fast GPU (~900 imgs)', 'Unlimited Relax Mode', '3 concurrent fast jobs'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly ($48/mo annual)',
      officialMonthlyUsd: 60,
      features: ['30 hrs Fast GPU (~1,800 imgs)', 'Unlimited Relax + Stealth Mode', '12 concurrent fast jobs'],
    },
    {
      id: 'mega',
      name: 'Mega',
      billingNote: 'Monthly ($96/mo annual)',
      officialMonthlyUsd: 120,
      features: ['60 hrs Fast GPU (~3,600 imgs)', 'Unlimited Relax + Stealth Mode', 'Max queue throughput'],
    },
  ],
  cursor: [
    {
      id: 'free',
      name: 'Hobby',
      billingNote: 'Free forever',
      officialMonthlyUsd: 0,
      features: ['Limited agent & chat runs', 'Default autocomplete', 'Local IDE workflows'],
    },
    {
      id: 'plus',
      name: 'Plus',
      billingNote: 'Monthly ($80/yr annual)',
      officialMonthlyUsd: 8,
      features: ['Base weekly agent pool', 'Native coding models', 'Fast inline Tab edits'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 20,
      recommended: true,
      features: ['Higher fast request quota', 'Multi-file autonomous edits', 'Codebase semantic index'],
    },
    {
      id: 'premium',
      name: 'Premium',
      billingNote: 'Monthly ($300/yr annual)',
      officialMonthlyUsd: 30,
      features: ['4× usage pool', 'Cloud agents & Bugbot reviews', 'Multi-model routing'],
    },
    {
      id: 'super',
      name: 'Super',
      billingNote: 'Monthly ($1,000/yr annual)',
      officialMonthlyUsd: 100,
      features: ['15× usage pool', 'Peak-load priority access', 'Heavy agent workflows'],
    },
    {
      id: 'ultra',
      name: 'Ultra',
      billingNote: 'Monthly ($2,000/yr annual)',
      officialMonthlyUsd: 200,
      features: ['50× usage pool', 'Early feature previews', 'Maximum throughput'],
    },
  ],
  claude: [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'Daily allowance',
      officialMonthlyUsd: 0,
      features: ['Everyday chat & writing', 'Web, desktop & mobile', 'Core model access'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly ($17/mo annual)',
      officialMonthlyUsd: 20,
      recommended: true,
      features: ['Expanded usage limits', 'Projects & Artifacts', 'Claude Code & research'],
    },
    {
      id: 'team',
      name: 'Team Standard',
      billingNote: 'Per seat ($20/mo annual)',
      officialMonthlyUsd: 25,
      features: ['Shared team workspaces', 'Central billing & controls', 'Higher per-seat limits'],
    },
    {
      id: 'max-5x',
      name: 'Max (5×)',
      billingNote: 'Monthly only',
      officialMonthlyUsd: 100,
      features: ['5× Pro usage allowance', 'Priority peak access', 'Heavy coding sessions'],
    },
    {
      id: 'max-20x',
      name: 'Ultra / Max (20×)',
      billingNote: 'Monthly only',
      officialMonthlyUsd: 200,
      features: ['20× Pro usage allowance', 'Maximum personal capacity', 'Early model rollouts'],
    },
  ],
  chatgpt: [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'Daily limits',
      officialMonthlyUsd: 0,
      features: ['Standard chat access', 'Limited file & image tasks', 'Web & mobile apps'],
    },
    {
      id: 'go',
      name: 'Go',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 8,
      features: ['Higher upload limits', 'More image generations', 'Expanded memory'],
    },
    {
      id: 'plus',
      name: 'Plus',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 20,
      recommended: true,
      features: ['Full model picker & reasoning', 'Deep Research & Voice Mode', 'Sora & Codex access'],
    },
    {
      id: 'business',
      name: 'Business',
      billingNote: 'Per seat ($20/mo annual)',
      officialMonthlyUsd: 25,
      features: ['Shared GPTs & workspace', 'Admin console controls', 'No training on team data'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 200,
      features: ['High weekly reasoning caps', 'Ultrafast response mode', 'Priority compute'],
    },
  ],
  gemini: [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'Standard account',
      officialMonthlyUsd: 0,
      features: ['Core Gemini chat', 'Mobile & web access', 'Basic Workspace links'],
    },
    {
      id: 'pro',
      name: 'Google AI Pro',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 20,
      recommended: true,
      features: ['Expanded Pro reasoning', 'Deep Research & Veo access', '2 TB Google One storage'],
    },
    {
      id: 'ultra',
      name: 'Google AI Ultra',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 249.99,
      features: ['Highest Veo & reasoning limits', 'Priority experimental tools', 'Expanded cloud storage'],
    },
  ],
  sora: [
    {
      id: 'plus',
      name: 'ChatGPT Plus',
      billingNote: 'Monthly bundle',
      officialMonthlyUsd: 20,
      recommended: true,
      features: ['Bundled with ChatGPT Plus', 'Storyboard & loop tools', '720p–1080p clips'],
    },
    {
      id: 'pro',
      name: 'ChatGPT Pro',
      billingNote: 'Monthly bundle',
      officialMonthlyUsd: 200,
      features: ['Higher generation quota', '1080p widescreen priority', 'Watermark-free downloads'],
    },
  ],
  kling: [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'Monthly credits',
      officialMonthlyUsd: 0,
      features: ['Starter monthly credits', 'Standard queue access', 'Watermarked output'],
    },
    {
      id: 'standard',
      name: 'Standard',
      billingNote: 'Monthly renewal',
      officialMonthlyUsd: 10,
      recommended: true,
      features: ['660 credits/mo', 'Watermark removal', '1080p HD clips'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly renewal',
      officialMonthlyUsd: 37,
      features: ['3,000 credits/mo', 'Faster priority queue', 'Extended clip lengths'],
    },
    {
      id: 'premier',
      name: 'Premier',
      billingNote: 'Monthly renewal',
      officialMonthlyUsd: 92,
      features: ['8,000 credits/mo', 'Commercial studio output', 'Max parallel jobs'],
    },
  ],
  suno: [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'Daily credits',
      officialMonthlyUsd: 0,
      features: ['~10 songs per day', 'Non-commercial use', 'Shared queue'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly ($8/mo annual)',
      officialMonthlyUsd: 10,
      recommended: true,
      features: ['2,500 credits/mo (~500 songs)', 'Commercial rights', 'Priority generation'],
    },
    {
      id: 'premier',
      name: 'Premier',
      billingNote: 'Monthly ($24/mo annual)',
      officialMonthlyUsd: 30,
      features: ['10,000 credits/mo (~2,000 songs)', 'Commercial rights', 'Highest throughput'],
    },
  ],
  semrush: [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'Demo limits',
      officialMonthlyUsd: 0,
      features: ['1 demo project', '10 daily reports', 'Basic keyword previews'],
    },
    {
      id: 'seo',
      name: 'SEO',
      billingNote: 'Monthly ($117.33/mo annual)',
      officialMonthlyUsd: 139,
      recommended: true,
      features: ['Up to 5 websites', '500 tracked keywords', 'Full site & backlink audits'],
    },
    {
      id: 'starter',
      name: 'Starter (SEO + AI)',
      billingNote: 'Monthly ($165.17/mo annual)',
      officialMonthlyUsd: 199,
      features: ['SEO toolkit included', '50 daily AI prompt tracks', 'ChatGPT & Perplexity visibility'],
    },
    {
      id: 'pro-plus',
      name: 'Pro+ (SEO + AI)',
      billingNote: 'Monthly ($248.17/mo annual)',
      officialMonthlyUsd: 299,
      features: ['Up to 15 websites', '1,500 tracked keywords', '100 daily AI prompts'],
    },
    {
      id: 'advanced',
      name: 'Advanced',
      billingNote: 'Monthly ($455.67/mo annual)',
      officialMonthlyUsd: 549,
      features: ['Up to 40 websites', '5,000 tracked keywords', 'API & agency reporting'],
    },
  ],
  ahrefs: [
    {
      id: 'free',
      name: 'Webmaster Free',
      billingNote: 'Verified sites',
      officialMonthlyUsd: 0,
      features: ['Site Explorer for own domains', 'Site Audit health checks', 'Basic web analytics'],
    },
    {
      id: 'starter',
      name: 'Starter',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 29,
      features: ['50 tracked keywords', '200 monthly credits', 'Core research tools'],
    },
    {
      id: 'lite',
      name: 'Lite',
      billingNote: 'Monthly ($107.50/mo annual)',
      officialMonthlyUsd: 129,
      recommended: true,
      features: ['750 tracked keywords', '100k crawl credits', '5 projects included'],
    },
    {
      id: 'standard',
      name: 'Standard',
      billingNote: 'Monthly ($207.50/mo annual)',
      officialMonthlyUsd: 249,
      features: ['2,000 tracked keywords', '500k crawl credits', 'Content & Batch Analysis'],
    },
    {
      id: 'advanced',
      name: 'Advanced',
      billingNote: 'Monthly ($374/mo annual)',
      officialMonthlyUsd: 449,
      features: ['5,000 tracked keywords', '1.5M crawl credits', 'Looker Studio connector'],
    },
  ],
  'pictory-ai': [
    {
      id: 'starter',
      name: 'Starter',
      billingNote: 'Monthly ($25/mo annual)',
      officialMonthlyUsd: 29,
      features: ['1 user & 1 brand kit', '~30 video minutes/mo', 'Auto-captions & stock media'],
    },
    {
      id: 'professional',
      name: 'Professional',
      billingNote: 'Monthly ($35/mo annual)',
      officialMonthlyUsd: 59,
      recommended: true,
      features: ['5 brand kits', 'Enhanced AI voiceovers', '3× credit allocation'],
    },
    {
      id: 'teams',
      name: 'Teams',
      billingNote: 'Monthly ($119/mo annual)',
      officialMonthlyUsd: 199,
      features: ['Shared workspaces', 'Up to 10 brand kits', 'Multi-user permissions'],
    },
  ],
  'jasper-ai': [
    {
      id: 'creator',
      name: 'Creator',
      billingNote: 'Monthly ($39/mo annual)',
      officialMonthlyUsd: 49,
      features: ['1 user seat', '1 brand voice', 'Browser extension & SEO mode'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly ($59/mo annual)',
      officialMonthlyUsd: 69,
      recommended: true,
      features: ['Advanced Canvas editor', 'Up to 2 brand voices', 'Campaign workflows & art'],
    },
    {
      id: 'business',
      name: 'Business',
      billingNote: 'Per team estimate',
      officialMonthlyUsd: 199,
      features: ['Unlimited brand voices', 'Custom AI agents & API', 'Team governance controls'],
    },
  ],
  'adobe-creative-cloud': [
    {
      id: 'photography',
      name: 'Photography',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 19.99,
      features: ['Photoshop & Lightroom', '20 GB–1 TB cloud storage', 'Generative Fill credits'],
    },
    {
      id: 'standard',
      name: 'CC Standard',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 54.99,
      features: ['20+ desktop & web apps', 'Photoshop, Illustrator, Premiere', 'Standard Firefly quota'],
    },
    {
      id: 'pro',
      name: 'Creative Cloud Pro',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 69.99,
      recommended: true,
      features: ['All apps + expanded Firefly', '100 GB cloud storage', 'Adobe Fonts & Portfolio'],
    },
  ],
  'moz-pro': [
    {
      id: 'starter',
      name: 'Starter',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 49,
      features: ['1 tracked site', '50 tracked keywords', 'Basic crawl & link checks'],
    },
    {
      id: 'standard',
      name: 'Standard',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 99,
      features: ['3 tracked sites', '300 tracked keywords', 'On-demand page audits'],
    },
    {
      id: 'medium',
      name: 'Medium',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 179,
      recommended: true,
      features: ['10 tracked sites', '1,500 tracked keywords', 'Branded reporting'],
    },
    {
      id: 'large',
      name: 'Large',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 299,
      features: ['25 tracked sites', '3,000 tracked keywords', 'Priority crawl capacity'],
    },
  ],
  'surfer-seo': [
    {
      id: 'discovery',
      name: 'Discovery',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 59,
      features: ['Content Editor starter quota', 'Keyword research basics', 'SEO audit briefs'],
    },
    {
      id: 'standard',
      name: 'Standard',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 119,
      recommended: true,
      features: ['15+ content editor docs', 'SERP audits & outlines', 'Google Docs & WordPress sync'],
    },
    {
      id: 'scale',
      name: 'Scale',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 219,
      features: ['Expanded editor quota', '5 team seats', 'AI optimization add-ons'],
    },
  ],
  'helium-10': [
    {
      id: 'starter',
      name: 'Starter',
      billingNote: 'Monthly ($29/mo annual)',
      officialMonthlyUsd: 39,
      features: ['Xray Chrome extension', 'Limited Cerebro & Magnet', 'Product tracking basics'],
    },
    {
      id: 'platinum',
      name: 'Platinum',
      billingNote: 'Monthly ($99/mo annual)',
      officialMonthlyUsd: 129,
      recommended: true,
      features: ['Full keyword research suite', 'Alerts & listing builder', 'Multi-marketplace access'],
    },
    {
      id: 'diamond',
      name: 'Diamond',
      billingNote: 'Monthly ($229/mo annual)',
      officialMonthlyUsd: 279,
      features: ['PPC Adtomic automation', 'Multi-user team seats', 'Highest data limits'],
    },
  ],
  vyond: [
    {
      id: 'essential',
      name: 'Essential',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 58,
      features: ['720p animated exports', 'Core character builder', 'Vyond watermark included'],
    },
    {
      id: 'starter',
      name: 'Starter',
      billingNote: 'Monthly ($58/mo annual)',
      officialMonthlyUsd: 99,
      recommended: true,
      features: ['1080p watermark-free', 'Full template library', 'Commercial export rights'],
    },
    {
      id: 'professional',
      name: 'Professional',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 179,
      features: ['Team collaboration', 'Shared brand fonts & assets', 'Priority support'],
    },
  ],
  'fliki-ai': [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'Monthly credits',
      officialMonthlyUsd: 0,
      features: ['5 minutes audio/video', '720p watermarked export', 'Core voice selection'],
    },
    {
      id: 'standard',
      name: 'Standard',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 28,
      recommended: true,
      features: ['180 minutes/mo', '1080p watermark-free', 'Ultra-realistic voices'],
    },
    {
      id: 'premium',
      name: 'Premium',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 88,
      features: ['600 minutes/mo', 'Voice cloning & API', 'Up to 30-min videos'],
    },
  ],
  'wellsaid-labs': [
    {
      id: 'starter',
      name: 'Starter',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 19,
      features: ['Entry download quota', 'Studio voice previews', 'MP3 export'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 49,
      recommended: true,
      features: ['Expanded monthly clips', 'Commercial licensing', 'WAV & emphasis controls'],
    },
    {
      id: 'team',
      name: 'Team',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 99,
      features: ['Shared team library', 'Brand voice governance', 'Priority support'],
    },
  ],
  grammarly: [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'Core grammar',
      officialMonthlyUsd: 0,
      features: ['Grammar & spelling checks', 'Basic tone detection', '100 AI prompts/mo'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly ($12/mo annual)',
      officialMonthlyUsd: 30,
      recommended: true,
      features: ['Full-sentence rewrites', 'Plagiarism & AI checks', '2,000 AI prompts/mo'],
    },
    {
      id: 'business',
      name: 'Business / Team',
      billingNote: 'Per seat monthly',
      officialMonthlyUsd: 45,
      features: ['Shared style guides', 'Brand tone analytics', 'Centralized admin controls'],
    },
  ],
  perplexity: [
    {
      id: 'free',
      name: 'Free',
      billingNote: 'Daily allowance',
      officialMonthlyUsd: 0,
      features: ['Unlimited quick searches', 'Limited Pro queries/day', 'Inline source links'],
    },
    {
      id: 'pro',
      name: 'Pro',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 20,
      recommended: true,
      features: ['300+ Pro searches/day', 'Deep Research reports', 'Multi-model picker & Spaces'],
    },
    {
      id: 'max',
      name: 'Max',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: 200,
      features: ['Unlimited Labs & Research', 'Priority frontier models', 'Heavy analyst usage'],
    },
  ],
};

const CATEGORY_PLAN_TEMPLATES: Record<
  AppCategory,
  {
    starterFeatures: string[];
    proFeatures: string[];
    teamFeatures: string[];
  }
> = {
  'Voice & Audio': {
    starterFeatures: ['Standard monthly voice quota', 'Commercial MP3 exports', 'Core voice library'],
    proFeatures: ['Expanded generation credits', 'Higher audio quality & cloning', 'Priority rendering'],
    teamFeatures: ['Multi-seat team workspace', 'Shared pronunciation glossary', 'Priority support & API'],
  },
  'Video & Cinema': {
    starterFeatures: ['Monthly video credit pool', '1080p watermark-free export', 'Core motion controls'],
    proFeatures: ['3× generation credits', '4K / priority render queue', 'Brand kit & extended clips'],
    teamFeatures: ['Shared production workspace', 'Parallel render jobs', 'Commercial team licensing'],
  },
  'Avatars & Presenters': {
    starterFeatures: ['Monthly presenter minutes', '1080p export, no watermark', 'Stock avatar templates'],
    proFeatures: ['Expanded avatar minutes', 'Custom twin & lip-sync dubbing', '4K studio export'],
    teamFeatures: ['Collaborative team folders', 'SCORM / localization tools', 'Admin & brand controls'],
  },
  'Image & Design': {
    starterFeatures: ['Monthly fast generation quota', 'Commercial asset license', 'Standard canvas tools'],
    proFeatures: ['Higher speed & credit pool', 'Private mode & upscaling', 'Custom styles & palettes'],
    teamFeatures: ['Shared brand style library', 'Multi-seat permissions', 'Priority queue access'],
  },
  'Music & SFX': {
    starterFeatures: ['Monthly track credits', 'Commercial release rights', 'Standard audio download'],
    proFeatures: ['High-volume song quota', 'WAV & separated stem export', 'Priority synthesis'],
    teamFeatures: ['Studio team seats', 'Shared audio project library', 'Extended commercial terms'],
  },
  'Writing & Research': {
    starterFeatures: ['Higher daily message quota', 'Document & PDF analysis', 'Core model access'],
    proFeatures: ['Deep Research & long context', 'Saved projects & custom tone', 'Priority speed'],
    teamFeatures: ['Shared knowledge workspace', 'Admin billing & controls', 'Higher per-seat caps'],
  },
  'Code & Agents': {
    starterFeatures: ['Fast autocomplete & chat', 'Repository indexing', 'Desktop & CLI support'],
    proFeatures: ['Multi-file autonomous edits', 'Higher fast agent requests', 'Premium model routing'],
    teamFeatures: ['Shared team billing & caps', 'Code review automations', 'SSO & policy controls'],
  },
  '3D & Productivity': {
    starterFeatures: ['Expanded personal workspace', 'High-res export formats', 'Core automation quota'],
    proFeatures: ['Priority generation speed', 'Custom embeds & templates', 'Advanced integrations'],
    teamFeatures: ['Shared team boards', 'Role-based permissions', 'Dedicated workspace limits'],
  },
  'SEO & E-Commerce': {
    starterFeatures: ['Tracked keywords & audits', 'Core research reports', 'Browser extension access'],
    proFeatures: ['Expanded site & crawl limits', 'Competitor & backlink insights', 'Scheduled reporting'],
    teamFeatures: ['Multi-user agency seats', 'White-label client exports', 'Highest data quotas'],
  },
  'Streaming & VPN': {
    starterFeatures: ['Ad-free single-device access', 'Standard HD streaming / servers', 'Monthly renewal'],
    proFeatures: ['Multi-device / 4K support', 'Offline downloads / fast routes', 'Priority reliability'],
    teamFeatures: ['Household / multi-seat bundle', 'Shared account management', 'Extended coverage'],
  },
};

/** Extracts a secondary price mentioned in notes, e.g., "Pro is $49/mo" or "Starter is $29/mo". */
function extractMentionedTier(note?: string): { name: string; price: number } | null {
  if (!note) return null;
  const match = note.match(
    /\b(Starter|Basic|Lite|Standard|Plus|Pro\+?|Creator|Premium|Team|Teams|Enterprise|Guru|Discovery|Essential)\s+(?:is|plan\s+is|tier)?\s*~?\$(\d+(?:\.\d{1,2})?)\/mo/i
  );
  if (!match) return null;
  const price = Number(match[2]);
  if (!Number.isFinite(price) || price <= 0) return null;
  return { name: match[1], price };
}

function roundCleanOfficialPrice(raw: number): number {
  if (raw < 12) return Math.round(raw);
  if (raw < 50) return Math.round(raw);
  if (raw < 120) return Math.round(raw / 5) * 5;
  return Math.round(raw / 10) * 10;
}

/**
 * Guarantees every app (flagship, PKR catalog package, and user-submitted)
 * has a complete multi-tier plan ladder at 50% off official monthly pricing.
 */
export function buildPlansForApp(app: AiApp): AppPlan[] {
  const explicit = EXPLICIT_PLANS[app.id];
  if (explicit && explicit.length > 0) {
    return finalizePlans(app.id, explicit);
  }

  const tpl = CATEGORY_PLAN_TEMPLATES[app.category];
  const baseOfficial = app.officialPriceUsd;
  const baseName = app.officialPlanName ?? (app.hasFreeTier ? 'Starter' : 'Standard');
  const note = app.officialPriceNote ?? 'Monthly billing';

  // Free / Open-source apps (ComfyUI, FLUX, NotebookLM, etc.)
  if (baseOfficial === 0) {
    return finalizePlans(app.id, [
      {
        id: 'free',
        name: app.isOpenSource ? 'Open Source' : 'Free',
        billingNote: 'Free forever',
        officialMonthlyUsd: 0,
        features: [app.freeTierSummary, ...app.features.slice(0, 2)],
        recommended: true,
      },
      {
        id: 'cloud-pro',
        name: 'Managed Pro / Cloud',
        billingNote: 'Optional hosted tier',
        officialMonthlyUsd: 20,
        features: tpl.proFeatures,
      },
      {
        id: 'team',
        name: 'Team / Studio',
        billingNote: 'Optional shared seat',
        officialMonthlyUsd: 49,
        features: tpl.teamFeatures,
      },
    ]);
  }

  // Usage-based / API-only apps (e.g., Deepgram)
  if (baseOfficial === null || baseOfficial === undefined) {
    return finalizePlans(app.id, [
      {
        id: 'sandbox',
        name: 'Free Credits',
        billingNote: 'Try API first',
        officialMonthlyUsd: 0,
        features: [app.freeTierSummary, 'No monthly commitment', 'Full API documentation'],
      },
      {
        id: 'starter-pack',
        name: 'Starter Credit Pack',
        billingNote: 'Monthly equivalent',
        officialMonthlyUsd: 20,
        recommended: true,
        features: tpl.starterFeatures,
      },
      {
        id: 'growth-pack',
        name: 'Growth Credit Pack',
        billingNote: 'Monthly equivalent',
        officialMonthlyUsd: 60,
        features: tpl.proFeatures,
      },
      {
        id: 'scale-pack',
        name: 'Scale Credit Pack',
        billingNote: 'Monthly equivalent',
        officialMonthlyUsd: 150,
        features: tpl.teamFeatures,
      },
    ]);
  }

  const tiers: RawPlan[] = [];

  if (app.hasFreeTier) {
    tiers.push({
      id: 'free',
      name: 'Free',
      billingNote: 'Starter tier',
      officialMonthlyUsd: 0,
      features: [app.freeTierSummary],
    });
  }

  // Check if the official note names a second tier (cheaper or pricier)
  const mentioned = extractMentionedTier(app.officialPriceNote);
  const hasDifferentMention =
    mentioned && Math.abs(mentioned.price - baseOfficial) >= 2;

  if (hasDifferentMention && mentioned.price < baseOfficial) {
    tiers.push({
      id: mentioned.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: mentioned.name,
      billingNote: 'Official entry tier',
      officialMonthlyUsd: mentioned.price,
      features: tpl.starterFeatures,
    });
    tiers.push({
      id: 'listed',
      name: baseName,
      billingNote: note,
      officialMonthlyUsd: baseOfficial,
      recommended: true,
      features: tpl.proFeatures,
    });
    const teamPrice = roundCleanOfficialPrice(baseOfficial * 2.2);
    tiers.push({
      id: 'team',
      name: app.category === 'Streaming & VPN' ? 'Family / Multi-Device' : 'Team / Agency',
      billingNote: 'Multi-seat monthly',
      officialMonthlyUsd: teamPrice,
      features: tpl.teamFeatures,
    });
  } else if (hasDifferentMention && mentioned.price > baseOfficial) {
    tiers.push({
      id: 'listed',
      name: baseName,
      billingNote: note,
      officialMonthlyUsd: baseOfficial,
      features: tpl.starterFeatures,
    });
    tiers.push({
      id: mentioned.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: mentioned.name,
      billingNote: 'Official upgraded tier',
      officialMonthlyUsd: mentioned.price,
      recommended: true,
      features: tpl.proFeatures,
    });
    const teamPrice = roundCleanOfficialPrice(mentioned.price * 2);
    tiers.push({
      id: 'team',
      name: app.category === 'Streaming & VPN' ? 'Family / Multi-Device' : 'Team / Agency',
      billingNote: 'Multi-seat monthly',
      officialMonthlyUsd: teamPrice,
      features: tpl.teamFeatures,
    });
  } else {
    // Standard 3 paid tiers centered on the verified official monthly price
    tiers.push({
      id: 'listed',
      name: baseName,
      billingNote: note,
      officialMonthlyUsd: baseOfficial,
      recommended: !app.hasFreeTier,
      features: tpl.starterFeatures,
    });
    const proPrice = roundCleanOfficialPrice(baseOfficial * 1.9);
    tiers.push({
      id: 'pro',
      name: app.category === 'Streaming & VPN' ? '4K / Plus' : 'Pro',
      billingNote: 'Monthly billing',
      officialMonthlyUsd: proPrice,
      recommended: app.hasFreeTier,
      features: tpl.proFeatures,
    });
    const teamPrice = roundCleanOfficialPrice(baseOfficial * 3.2);
    tiers.push({
      id: 'team',
      name: app.category === 'Streaming & VPN' ? 'Family / Multi-Device' : 'Team / Studio',
      billingNote: 'Multi-seat monthly',
      officialMonthlyUsd: teamPrice,
      features: tpl.teamFeatures,
    });
  }

  return finalizePlans(app.id, tiers);
}
