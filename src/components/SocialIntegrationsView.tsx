import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  KeyRound,
  Link2,
  Loader2,
  ShieldAlert,
  Unlink,
} from 'lucide-react';
import type { OAuthPlatformStatus } from '../types/segma';
import {
  disconnectOAuthPlatform,
  fetchOAuthPlatforms,
  getOAuthAuthorizeUrl,
} from '../services/api';

export const SocialIntegrationsView: React.FC = () => {
  const [platforms, setPlatforms] = useState<OAuthPlatformStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [expandedSetupId, setExpandedSetupId] = useState<string | null>(null);
  const [copiedUri, setCopiedUri] = useState<string | null>(null);

  const loadPlatforms = useCallback(async () => {
    try {
      setErrorMsg(null);
      const list = await fetchOAuthPlatforms();
      setPlatforms(list);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to fetch integration status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlatforms();
  }, [loadPlatforms]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        setConnectingId(null);
        loadPlatforms();
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        setConnectingId(null);
        setErrorMsg(event.data?.error || 'OAuth authorization was not completed.');
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [loadPlatforms]);

  const handleConnect = async (platform: OAuthPlatformStatus) => {
    setErrorMsg(null);
    if (!platform.configured) {
      setExpandedSetupId((prev) => (prev === platform.id ? null : platform.id));
      return;
    }

    setConnectingId(platform.id);
    try {
      const result = await getOAuthAuthorizeUrl(platform.id);
      if (result.error || !result.url) {
        setConnectingId(null);
        setExpandedSetupId(platform.id);
        setErrorMsg(result.error || 'Platform OAuth URL could not be generated.');
        return;
      }

      const popup = window.open(
        result.url,
        `segma_oauth_${platform.id}`,
        'width=620,height=720'
      );
      if (!popup) {
        setConnectingId(null);
        setErrorMsg('Popup blocked by browser. Allow popups for this site to complete OAuth authorization.');
      }
    } catch (err) {
      setConnectingId(null);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to start OAuth flow.');
    }
  };

  const handleDisconnect = async (platformId: string) => {
    setErrorMsg(null);
    try {
      await disconnectOAuthPlatform(platformId);
      await loadPlatforms();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to disconnect account.');
    }
  };

  const handleCopyUri = async (uri: string) => {
    try {
      await navigator.clipboard.writeText(uri);
      setCopiedUri(uri);
      setTimeout(() => setCopiedUri(null), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div className="space-y-6">
      {/* Open-Access vs Official OAuth Policy Banner */}
      <section className="y3k-surface rounded-xl p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-sky-400">
              Open Exploration · Official OAuth Required for Live Accounts
            </div>
            <h2 className="text-xl font-semibold text-white">Social Media Integrations</h2>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
              You can explore every integration, inspect required API scopes, and copy callback URLs without creating a SEGMA.AI account. Linking an actual social media profile always requires the platform&apos;s official OAuth 2.0 authorization — SEGMA.AI never simulates unauthenticated connections.
            </p>
          </div>
        </div>
      </section>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="y3k-surface h-48 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {platforms.map((platform) => {
            const isSetupExpanded = expandedSetupId === platform.id;
            const isConnecting = connectingId === platform.id;

            return (
              <div
                key={platform.id}
                className="y3k-surface flex flex-col justify-between rounded-xl p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs text-slate-400">{platform.providerLabel}</div>
                      <h3 className="mt-1 text-base font-semibold text-white">{platform.name}</h3>
                    </div>

                    {platform.connected ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 whitespace-nowrap">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        OAuth Authorized
                      </span>
                    ) : platform.configured ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 whitespace-nowrap">
                        <KeyRound className="h-3.5 w-3.5" />
                        Ready to Authorize
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 whitespace-nowrap">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Credentials Required
                      </span>
                    )}
                  </div>

                  <div className="mt-3 text-xs text-slate-400">
                    <span className="font-medium text-slate-300">Requested Scopes: </span>
                    <span className="font-mono text-[11px]">{platform.scopes.join(' · ')}</span>
                  </div>

                  {platform.connected && platform.connectedAt && (
                    <div className="mt-2 font-mono text-[11px] text-emerald-300/90 tabular-nums">
                      Authorized at {new Date(platform.connectedAt).toLocaleString()}
                    </div>
                  )}

                  {isSetupExpanded && (
                    <div className="mt-4 space-y-3 rounded-lg border border-white/[0.08] bg-[#0B0E14] p-4 text-xs">
                      <div className="font-medium text-white">
                        Official OAuth Configuration Required
                      </div>
                      <p className="leading-relaxed text-slate-400">
                        To authorize a real {platform.name} account, register an OAuth application with {platform.name} and add these server environment variables in Settings &gt; Secrets:
                      </p>
                      <div className="font-mono text-[11px] text-sky-300">
                        {platform.requiredEnvVars.join(' , ')}
                      </div>
                      <div>
                        <div className="text-slate-400">Authorized Redirect URI:</div>
                        <div className="mt-1 flex items-center justify-between gap-2 rounded border border-white/[0.08] bg-[#10141D] px-2.5 py-1.5">
                          <code className="truncate font-mono text-[11px] text-slate-200">
                            {platform.callbackUrl}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopyUri(platform.callbackUrl)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-400 hover:text-sky-300 shrink-0"
                          >
                            <Copy className="h-3 w-3" />
                            {copiedUri === platform.callbackUrl ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                      </div>
                      <a
                        href={platform.docsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-sky-400 hover:underline"
                      >
                        Open {platform.name} Developer Portal
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSetupId((prev) => (prev === platform.id ? null : platform.id))
                    }
                    className="text-xs font-medium text-slate-400 hover:text-white"
                  >
                    {isSetupExpanded ? 'Hide OAuth Details' : 'View OAuth Details'}
                  </button>

                  {platform.connected ? (
                    <button
                      type="button"
                      onClick={() => handleDisconnect(platform.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 whitespace-nowrap shrink-0"
                    >
                      <Unlink className="h-3.5 w-3.5" />
                      Disconnect
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleConnect(platform)}
                      disabled={isConnecting}
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        platform.configured
                          ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                          : 'border border-white/[0.12] bg-white/[0.05] text-slate-200 hover:bg-white/[0.1]'
                      }`}
                    >
                      {isConnecting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Authorizing...
                        </>
                      ) : platform.configured ? (
                        <>
                          <Link2 className="h-3.5 w-3.5" />
                          Connect via Official OAuth
                        </>
                      ) : (
                        <>
                          <KeyRound className="h-3.5 w-3.5" />
                          Configure Official OAuth
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
