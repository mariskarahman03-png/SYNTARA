import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_TEXT = 'gemini-4-hydrogen';

function getAI(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getAppUrl(req: express.Request): string {
  const envUrl = process.env.APP_URL;
  if (envUrl && envUrl !== 'MY_APP_URL') {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function extractJsonBlock(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim());
    }
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Could not parse structured JSON from AI response.');
  }
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 500, message: msg };
  }
  if (msg.includes('PERMISSION_DENIED') || msg.includes('403') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit or quota reached. Please wait briefly and try again.',
    };
  }
  return { status: 500, message: msg || 'Unexpected AI processing error.' };
}

type OAuthPlatformId = 'x' | 'meta' | 'linkedin' | 'tiktok' | 'youtube';

interface PlatformSpec {
  id: OAuthPlatformId;
  name: string;
  providerLabel: string;
  authUrl: string;
  tokenUrl: string;
  clientIdEnv: string;
  clientSecretEnv: string;
  scopes: string[];
  docsUrl: string;
}

const OAUTH_PLATFORMS: Record<OAuthPlatformId, PlatformSpec> = {
  x: {
    id: 'x',
    name: 'X (Twitter)',
    providerLabel: 'X OAuth 2.0',
    authUrl: 'https://twitter.com/i/oauth2/authorize',
    tokenUrl: 'https://api.twitter.com/2/oauth2/token',
    clientIdEnv: 'X_CLIENT_ID',
    clientSecretEnv: 'X_CLIENT_SECRET',
    scopes: ['tweet.read', 'users.read', 'offline.access'],
    docsUrl: 'https://developer.x.com/en/portal/dashboard',
  },
  meta: {
    id: 'meta',
    name: 'Instagram & Meta',
    providerLabel: 'Meta Graph OAuth',
    authUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
    clientIdEnv: 'META_CLIENT_ID',
    clientSecretEnv: 'META_CLIENT_SECRET',
    scopes: ['instagram_basic', 'instagram_manage_insights', 'pages_show_list'],
    docsUrl: 'https://developers.facebook.com/apps/',
  },
  linkedin: {
    id: 'linkedin',
    name: 'LinkedIn',
    providerLabel: 'LinkedIn Marketing OAuth',
    authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
    clientIdEnv: 'LINKEDIN_CLIENT_ID',
    clientSecretEnv: 'LINKEDIN_CLIENT_SECRET',
    scopes: ['r_liteprofile', 'r_organization_social', 'rw_organization_admin'],
    docsUrl: 'https://www.linkedin.com/developers/apps',
  },
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    providerLabel: 'TikTok Login Kit v2',
    authUrl: 'https://www.tiktok.com/v2/auth/authorize/',
    tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
    clientIdEnv: 'TIKTOK_CLIENT_KEY',
    clientSecretEnv: 'TIKTOK_CLIENT_SECRET',
    scopes: ['user.info.basic', 'video.list'],
    docsUrl: 'https://developers.tiktok.com/apps/',
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    providerLabel: 'Google / YouTube OAuth 2.0',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    clientIdEnv: 'YOUTUBE_CLIENT_ID',
    clientSecretEnv: 'YOUTUBE_CLIENT_SECRET',
    scopes: ['https://www.googleapis.com/auth/youtube.readonly', 'https://www.googleapis.com/auth/yt-analytics.readonly'],
    docsUrl: 'https://console.cloud.google.com/apis/credentials',
  },
};

interface OAuthConnection {
  platform: OAuthPlatformId;
  connectedAt: string;
  scope: string;
  tokenType: string;
}

const pendingOAuthStates = new Map<string, { platform: OAuthPlatformId; codeVerifier?: string; expiresAt: number }>();
const activeConnections = new Map<OAuthPlatformId, OAuthConnection>();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // 1. AI Campaign Planner
  app.post('/api/ai/plan-campaign', async (req, res) => {
    try {
      const {
        brandName,
        productOrOffer,
        targetAudience,
        goal,
        budget,
        durationWeeks,
        channels,
        tone,
      } = req.body ?? {};

      if (!brandName || !productOrOffer) {
        return res.status(400).json({ error: 'Brand name and product or offer are required.' });
      }

      const ai = getAI();
      const prompt = `Create a comprehensive, high-converting social media campaign strategy for:
Brand: ${brandName}
Product/Offer: ${productOrOffer}
Target Audience: ${targetAudience || 'Early-adopter digital consumers'}
Primary Objective: ${goal || 'Brand Awareness & Qualified Leads'}
Budget: ${budget || '$5,000'}
Duration: ${durationWeeks || 4} weeks
Preferred Channels: ${Array.isArray(channels) && channels.length ? channels.join(', ') : 'Instagram, TikTok, X, LinkedIn'}
Brand Voice / Tone: ${tone || 'Sharp, futuristic, credible, outcome-driven'}

Return concrete, specific hooks, actionable weekly milestones, realistic KPI projections, and ready-to-publish copy angles tailored to each selected channel.`;

      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              campaignTitle: { type: Type.STRING },
              strategySummary: { type: Type.STRING },
              coreAngle: { type: Type.STRING },
              keyHooks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hook: { type: Type.STRING },
                    channel: { type: Type.STRING },
                    format: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                  },
                },
              },
              contentPillars: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    pillar: { type: Type.STRING },
                    sharePercent: { type: Type.INTEGER },
                    examples: { type: Type.STRING },
                  },
                },
              },
              weeklySchedule: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    week: { type: Type.STRING },
                    focus: { type: Type.STRING },
                    deliverables: { type: Type.STRING },
                  },
                },
              },
              projectedKPIs: {
                type: Type.OBJECT,
                properties: {
                  estimatedReach: { type: Type.STRING },
                  targetEngagementRate: { type: Type.STRING },
                  targetCTR: { type: Type.STRING },
                  projectedConversions: { type: Type.STRING },
                },
              },
              sampleCopy: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    channel: { type: Type.STRING },
                    headline: { type: Type.STRING },
                    body: { type: Type.STRING },
                    cta: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = extractJsonBlock(response.text || '{}');
      return res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // 2. Trend Analysis (with Google Search grounding)
  app.post('/api/ai/trends', async (req, res) => {
    try {
      const { niche, region, timeframe, platforms } = req.body ?? {};
      if (!niche) {
        return res.status(400).json({ error: 'Industry or niche is required for trend analysis.' });
      }

      const ai = getAI();
      const prompt = `Analyze current and emerging social media trends for the "${niche}" sector.
Region focus: ${region || 'Global'}
Timeframe: ${timeframe || 'Current quarter (2026)'}
Target Platforms: ${Array.isArray(platforms) && platforms.length ? platforms.join(', ') : 'TikTok, Instagram, X, YouTube, LinkedIn'}

Return ONLY valid JSON with this exact structure (no extra commentary outside JSON):
{
  "executiveOverview": "2-3 sentence synthesis of the current cultural and algorithmic shift in this niche.",
  "trends": [
    {
      "title": "Specific trend name",
      "platform": "Primary platform",
      "momentum": "Rising" | "Peaking" | "Emerging",
      "velocityLabel": "+42% YoY" or "High Breakout",
      "summary": "Why this is resonating now.",
      "creativeFormat": "Exact video/post format to replicate",
      "campaignHook": "Ready-to-use hook line for a brand in this niche"
    }
  ],
  "hashtagsAndKeywords": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6"],
  "formatShifts": [
    { "shift": "Short title", "guidance": "What to stop doing vs. start doing" }
  ]
}
Provide 4 to 5 distinct, grounded trends.`;

      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const parsed = extractJsonBlock(response.text || '{}') as Record<string, unknown>;
      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = rawChunks
        .map((c) => c.web)
        .filter((w): w is { uri: string; title: string } => Boolean(w?.uri))
        .slice(0, 6);

      return res.json({ ...parsed, sources });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // 3. Competitor Analysis (with Google Search grounding)
  app.post('/api/ai/competitors', async (req, res) => {
    try {
      const { brandName, niche, competitors, focusArea } = req.body ?? {};
      if (!niche || !competitors) {
        return res.status(400).json({ error: 'Niche and at least one competitor are required.' });
      }

      const ai = getAI();
      const prompt = `Conduct a sharp social media competitive intelligence audit.
Our Brand: ${brandName || 'Emerging Challenger Brand'}
Market Niche: ${niche}
Competitors to Analyze: ${competitors}
Audit Focus: ${focusArea || 'Content strategy, messaging angles, audience gaps, and engagement drivers'}

Return ONLY valid JSON matching this schema:
{
  "landscapeSummary": "2-3 sentence strategic assessment of the competitive field.",
  "competitorProfiles": [
    {
      "name": "Competitor name",
      "primaryChannels": "e.g. Instagram, TikTok, LinkedIn",
      "positioningAngle": "Core brand narrative",
      "contentCadence": "Estimated posting frequency & primary formats",
      "strengths": "What they execute well",
      "vulnerabilities": "Where audience fatigue or messaging gaps exist"
    }
  ],
  "whiteSpaceOpportunities": [
    {
      "opportunity": "Specific untapped positioning or format gap",
      "actionPlay": "Exact counter-campaign tactic for our brand",
      "targetChannel": "Best channel to win this gap"
    }
  ],
  "counterHooks": ["Hook 1", "Hook 2", "Hook 3"]
}`;

      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const parsed = extractJsonBlock(response.text || '{}') as Record<string, unknown>;
      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = rawChunks
        .map((c) => c.web)
        .filter((w): w is { uri: string; title: string } => Boolean(w?.uri))
        .slice(0, 6);

      return res.json({ ...parsed, sources });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // 4. AI Campaign Evaluation
  app.post('/api/ai/evaluate-campaign', async (req, res) => {
    try {
      const { campaign } = req.body ?? {};
      if (!campaign || !campaign.title) {
        return res.status(400).json({ error: 'Campaign details are required for evaluation.' });
      }

      const ai = getAI();
      const prompt = `Evaluate this social media campaign brief critically as a senior growth & creative director:
Title: ${campaign.title}
Brand: ${campaign.brandName || 'Unspecified'}
Objective: ${campaign.goal || 'Unspecified'}
Target Audience: ${campaign.targetAudience || 'Unspecified'}
Budget: ${campaign.budget || 'Unspecified'}
Channels: ${Array.isArray(campaign.channels) ? campaign.channels.join(', ') : 'Unspecified'}
Core Angle / Notes: ${campaign.coreAngle || campaign.notes || 'None provided'}
Hooks: ${JSON.stringify(campaign.keyHooks || [])}
Sample Copy: ${JSON.stringify(campaign.sampleCopy || [])}

Provide an honest, diagnostic evaluation covering strategic clarity, hook strength, channel fit, conversion path, creative differentiation, and risk checks, plus concrete rewritten hooks.`;

      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallScore: { type: Type.INTEGER },
              readinessTier: { type: Type.STRING },
              executiveSummary: { type: Type.STRING },
              dimensions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    score: { type: Type.INTEGER },
                    status: { type: Type.STRING },
                    observation: { type: Type.STRING },
                    recommendation: { type: Type.STRING },
                  },
                },
              },
              riskChecks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    risk: { type: Type.STRING },
                    severity: { type: Type.STRING },
                    mitigation: { type: Type.STRING },
                  },
                },
              },
              rewrittenHooks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    channel: { type: Type.STRING },
                    improvedHook: { type: Type.STRING },
                    whyItWorks: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = extractJsonBlock(response.text || '{}');
      return res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // 5. Campaign Performance & Engagement AI Diagnostics
  app.post('/api/ai/analyze-performance', async (req, res) => {
    try {
      const { campaignTitle, metrics, timeframe } = req.body ?? {};
      if (!metrics) {
        return res.status(400).json({ error: 'Performance metrics payload is required.' });
      }

      const ai = getAI();
      const prompt = `Analyze these social campaign performance metrics for "${campaignTitle || 'Active Portfolio'}" (${timeframe || 'Last 30 days'}):
${JSON.stringify(metrics, null, 2)}

Provide concise diagnostic findings: strongest efficiency driver, primary conversion or engagement bottleneck, channel reallocation advice, and 3 immediate optimization experiments.`;

      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headlineFinding: { type: Type.STRING },
              topDriver: { type: Type.STRING },
              primaryBottleneck: { type: Type.STRING },
              reallocationAdvice: { type: Type.STRING },
              experiments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    action: { type: Type.STRING },
                    expectedImpact: { type: Type.STRING },
                    channel: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = extractJsonBlock(response.text || '{}');
      return res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // 6. SEGMA AI Agent (Multi-turn conversational strategist)
  app.post('/api/ai/agent', async (req, res) => {
    try {
      const { messages, workspaceContext } = req.body ?? {};
      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Conversation messages are required.' });
      }

      const ai = getAI();
      const systemInstruction = `You are SEGMA AI Agent, an elite social media strategist, creative director, and growth analyst inside the SEGMA.AI Open-Access Workspace.
Be concise, concrete, and immediately actionable. Never ask the user to log in or create an account. All campaigns live locally in the user's browser workspace unless connected via official social OAuth.
Current local workspace context:
${JSON.stringify(workspaceContext || {}, null, 2)}

Format responses cleanly with clear headings or numbered action steps when useful. Provide ready-to-paste copy, hooks, or campaign adjustments tailored to the user's saved campaigns.`;

      const contents = messages.map((m: { role: string; text: string }) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      }));

      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      return res.json({ reply: response.text || '' });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // 7. Social Media Integration Official OAuth Routes
  app.get('/api/oauth/platforms', (req, res) => {
    const appUrl = getAppUrl(req);
    const platforms = (Object.values(OAUTH_PLATFORMS) as PlatformSpec[]).map((spec) => {
      const clientId = process.env[spec.clientIdEnv];
      const clientSecret = process.env[spec.clientSecretEnv];
      const configured = Boolean(clientId && clientSecret);
      const connection = activeConnections.get(spec.id);

      return {
        id: spec.id,
        name: spec.name,
        providerLabel: spec.providerLabel,
        configured,
        connected: Boolean(connection),
        connectedAt: connection?.connectedAt ?? null,
        callbackUrl: `${appUrl}/api/oauth/${spec.id}/callback`,
        requiredEnvVars: [spec.clientIdEnv, spec.clientSecretEnv],
        scopes: spec.scopes,
        docsUrl: spec.docsUrl,
      };
    });

    res.json({ platforms });
  });

  app.get('/api/oauth/:platform/url', (req, res) => {
    const platformId = req.params.platform as OAuthPlatformId;
    const spec = OAUTH_PLATFORMS[platformId];
    if (!spec) {
      return res.status(404).json({ error: 'Unsupported social platform.' });
    }

    const clientId = process.env[spec.clientIdEnv];
    const clientSecret = process.env[spec.clientSecretEnv];
    const appUrl = getAppUrl(req);
    const callbackUrl = `${appUrl}/api/oauth/${spec.id}/callback`;

    if (!clientId || !clientSecret) {
      return res.status(400).json({
        error: `Official ${spec.name} OAuth credentials (${spec.clientIdEnv} and ${spec.clientSecretEnv}) are not configured on the server.`,
        requiredEnvVars: [spec.clientIdEnv, spec.clientSecretEnv],
        callbackUrl,
        docsUrl: spec.docsUrl,
      });
    }

    const state = crypto.randomBytes(24).toString('hex');
    const codeVerifier = crypto.randomBytes(32).toString('base64url');
    const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');

    pendingOAuthStates.set(state, {
      platform: spec.id,
      codeVerifier,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    const params = new URLSearchParams({
      response_type: 'code',
      redirect_uri: callbackUrl,
      scope: spec.scopes.join(' '),
      state,
    });

    if (spec.id === 'tiktok') {
      params.set('client_key', clientId);
    } else {
      params.set('client_id', clientId);
    }

    if (spec.id === 'x') {
      params.set('code_challenge', codeChallenge);
      params.set('code_challenge_method', 'S256');
    }

    if (spec.id === 'youtube') {
      params.set('access_type', 'offline');
      params.set('prompt', 'consent');
    }

    return res.json({ url: `${spec.authUrl}?${params.toString()}` });
  });

  app.get(['/api/oauth/:platform/callback', '/api/oauth/:platform/callback/'], async (req, res) => {
    const platformId = req.params.platform as OAuthPlatformId;
    const spec = OAUTH_PLATFORMS[platformId];
    const { code, state, error, error_description } = req.query as Record<string, string | undefined>;

    if (!spec) {
      return res.status(404).send('Unsupported platform.');
    }

    if (error) {
      return res.status(400).send(`
        <html><body style="background:#090B10;color:#F8FAFC;font-family:sans-serif;padding:32px;">
          <h2>Authorization Declined</h2>
          <p>${String(error_description || error)}</p>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', platform: ${JSON.stringify(platformId)}, error: ${JSON.stringify(error_description || error)} }, '*');
              setTimeout(() => window.close(), 1500);
            }
          </script>
        </body></html>
      `);
    }

    const pending = state ? pendingOAuthStates.get(state) : undefined;
    if (!code || !pending || pending.platform !== platformId || pending.expiresAt < Date.now()) {
      return res.status(400).send('Invalid or expired OAuth state/code.');
    }
    pendingOAuthStates.delete(state!);

    const clientId = process.env[spec.clientIdEnv];
    const clientSecret = process.env[spec.clientSecretEnv];
    const callbackUrl = `${getAppUrl(req)}/api/oauth/${spec.id}/callback`;

    if (!clientId || !clientSecret) {
      return res.status(400).send('OAuth credentials missing on server.');
    }

    try {
      const bodyParams = new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: callbackUrl,
      });

      const headers: Record<string, string> = {
        'Content-Type': 'application/x-www-form-urlencoded',
      };

      if (spec.id === 'x') {
        const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
        headers['Authorization'] = `Basic ${basic}`;
        if (pending.codeVerifier) {
          bodyParams.set('code_verifier', pending.codeVerifier);
        }
      } else if (spec.id === 'tiktok') {
        bodyParams.set('client_key', clientId);
        bodyParams.set('client_secret', clientSecret);
      } else {
        bodyParams.set('client_id', clientId);
        bodyParams.set('client_secret', clientSecret);
      }

      const tokenResp = await fetch(spec.tokenUrl, {
        method: 'POST',
        headers,
        body: bodyParams.toString(),
      });

      if (!tokenResp.ok) {
        const errText = await tokenResp.text();
        throw new Error(`Token exchange failed (${tokenResp.status}): ${errText}`);
      }

      const tokenData = (await tokenResp.json()) as { scope?: string; token_type?: string };

      activeConnections.set(spec.id, {
        platform: spec.id,
        connectedAt: new Date().toISOString(),
        scope: tokenData.scope || spec.scopes.join(' '),
        tokenType: tokenData.token_type || 'Bearer',
      });

      res.cookie(`segma_oauth_${spec.id}`, 'authorized', {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.send(`
        <html>
          <body style="background:#090B10;color:#F8FAFC;font-family:sans-serif;padding:32px;">
            <h2>${spec.name} Authorized</h2>
            <p>OAuth authorization succeeded. This window will close automatically.</p>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', platform: ${JSON.stringify(spec.id)} }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
          </body>
        </html>
      `);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'OAuth exchange failed.';
      return res.status(500).send(`
        <html><body style="background:#090B10;color:#F8FAFC;font-family:sans-serif;padding:32px;">
          <h2>OAuth Token Exchange Error</h2>
          <p>${msg}</p>
        </body></html>
      `);
    }
  });

  app.post('/api/oauth/:platform/disconnect', (req, res) => {
    const platformId = req.params.platform as OAuthPlatformId;
    if (!OAUTH_PLATFORMS[platformId]) {
      return res.status(404).json({ error: 'Unsupported social platform.' });
    }
    activeConnections.delete(platformId);
    res.clearCookie(`segma_oauth_${platformId}`, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
    });
    return res.json({ disconnected: true, platform: platformId });
  });

  // Vite middleware in dev, static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SEGMA.AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
