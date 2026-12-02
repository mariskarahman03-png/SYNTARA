import React, { useRef, useState } from 'react';
import { Bot, Check, Copy, Loader2, Send, Trash2 } from 'lucide-react';
import type { AgentMessage, Campaign } from '../types/segma';
import { sendAgentMessage } from '../services/api';

interface AgentViewProps {
  messages: AgentMessage[];
  campaigns: Campaign[];
  onAppendMessages: (newMessages: AgentMessage[]) => void;
  onClearMessages: () => void;
}

const STARTER_PROMPTS = [
  'Audit my saved campaigns and suggest the highest-leverage hook improvement.',
  'Draft a 5-day launch sequence for Instagram Reels and X Threads.',
  'Compare B2B LinkedIn authority posts vs. short-form TikTok demos for my top campaign.',
  'Give me 4 contrarian opening lines to test against competitor noise.',
];

export const AgentView: React.FC<AgentViewProps> = ({
  messages,
  campaigns,
  onAppendMessages,
  onClearMessages,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userMsg: AgentMessage = {
      id: `msg_${Date.now()}_u`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    const conversation = [...messages, userMsg];
    onAppendMessages([userMsg]);
    setInput('');
    setLoading(true);

    setTimeout(() => {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);

    try {
      const res = await sendAgentMessage({
        messages: conversation.map((m) => ({ role: m.role, text: m.text })),
        workspaceContext: {
          campaignCount: campaigns.length,
          campaigns: campaigns.map((c) => ({
            id: c.id,
            title: c.title,
            brandName: c.brandName,
            status: c.status,
            goal: c.goal,
            channels: c.channels,
            coreAngle: c.coreAngle,
          })),
        },
      });

      const assistantMsg: AgentMessage = {
        id: `msg_${Date.now()}_a`,
        role: 'assistant',
        text: res.reply || 'No response generated.',
        createdAt: new Date().toISOString(),
      };
      onAppendMessages([assistantMsg]);
      setTimeout(() => {
        scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'SEGMA AI Agent request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Context & Prompt Library */}
      <aside className="y3k-surface rounded-xl p-5 xl:col-span-4 space-y-5">
        <div className="border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2.5">
            <Bot className="h-5 w-5 text-sky-400" />
            <h2 className="text-base font-semibold text-white">SEGMA AI Agent</h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Context-aware marketing strategist connected to your {campaigns.length} locally saved campaign{campaigns.length === 1 ? '' : 's'}.
          </p>
        </div>

        <div>
          <div className="text-xs font-medium text-slate-400">Quick Strategy Prompts</div>
          <div className="mt-2.5 space-y-2">
            {STARTER_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => sendPrompt(prompt)}
                disabled={loading}
                className="w-full rounded-lg border border-white/[0.08] bg-[#0B0E14] p-3 text-left text-xs leading-relaxed text-slate-300 transition-colors hover:border-sky-400/40 hover:text-white disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-white/[0.08] pt-4">
          <button
            type="button"
            onClick={onClearMessages}
            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.08] hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reset Conversation
          </button>
        </div>
      </aside>

      {/* Conversation Canvas */}
      <section className="y3k-surface flex h-[640px] flex-col rounded-xl xl:col-span-8">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-white">Strategy Thread</h3>
            <p className="text-xs text-slate-400">
              Saved locally in browser · Open access
            </p>
          </div>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {messages.length} messages
          </span>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-sky-500/15 border border-sky-400/30 text-white'
                    : 'border border-white/[0.08] bg-[#0B0E14] text-slate-200'
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-4 text-[11px] text-slate-400">
                  <span className="font-medium">
                    {msg.role === 'user' ? 'You' : 'SEGMA AI Agent'}
                  </span>
                  {msg.role === 'assistant' && (
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 text-slate-400 hover:text-white"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
                <div className="whitespace-pre-wrap text-[13px] leading-relaxed">{msg.text}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
              Synthesizing campaign response...
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>

        {errorMsg && (
          <div className="mx-5 mb-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="flex items-center gap-3 border-t border-white/[0.08] p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask SEGMA AI Agent to refine hooks, write ad copy, or plan a launch..."
            className="flex-1 rounded-lg border border-white/[0.1] bg-[#0B0E14] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </section>
    </div>
  );
};
