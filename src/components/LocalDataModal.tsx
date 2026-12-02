import React, { useRef, useState } from 'react';
import { Download, HardDrive, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import type { SegmaWorkspaceState } from '../types/segma';
import { exportWorkspaceJson } from '../services/storage';

interface LocalDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspace: SegmaWorkspaceState;
  onClearAll: () => void;
  onResetStarter: () => void;
  onImportJson: (raw: string) => void;
}

export const LocalDataModal: React.FC<LocalDataModalProps> = ({
  isOpen,
  onClose,
  workspace,
  onClearAll,
  onResetStarter,
  onImportJson,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    const json = exportWorkspaceJson(workspace);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `segma-ai-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({ type: 'ok', text: 'Workspace backup exported as JSON.' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onImportJson(text);
      setStatusMsg({ type: 'ok', text: 'Workspace backup imported to local storage.' });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not import JSON file.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="local-data-modal-title"
    >
      <div className="y3k-surface-elevated w-full max-w-lg rounded-xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.04] text-sky-400">
              <HardDrive className="h-5 w-5" />
            </div>
            <div>
              <h2 id="local-data-modal-title" className="text-lg font-semibold text-white">
                Device-Local Storage
              </h2>
              <p className="text-xs text-slate-400">
                Open-access browser persistence · No account required
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
            aria-label="Close storage dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <p className="text-sm leading-relaxed text-slate-300">
            SEGMA.AI saves your campaigns, trend reports, competitor audits, evaluations, and agent history directly in this browser&apos;s local storage. Cloud sync is not active, so saved items remain specific to this device and browser.
          </p>

          <div className="grid grid-cols-2 gap-3 rounded-lg border border-white/[0.08] bg-[#0B0E14] p-4 sm:grid-cols-4">
            <div>
              <div className="text-xs text-slate-400">Campaigns</div>
              <div className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
                {workspace.campaigns.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Trends</div>
              <div className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
                {workspace.trendReports.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Competitors</div>
              <div className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
                {workspace.competitorReports.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Evaluations</div>
              <div className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
                {workspace.evaluations.length}
              </div>
            </div>
          </div>

          {statusMsg && (
            <div
              className={`rounded-lg border px-3.5 py-2.5 text-xs ${
                statusMsg.type === 'ok'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.05] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.1] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON Backup
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.05] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.1] whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => {
                onResetStarter();
                setConfirmClear(false);
                setStatusMsg({ type: 'ok', text: 'Starter sample campaigns restored.' });
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.05] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.1] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Starter Data
            </button>
          </div>

          <div className="border-t border-white/[0.08] pt-4">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear All Local Data
              </button>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3">
                <span className="text-xs text-rose-200">
                  Remove all saved campaigns, reports, and agent history from this browser?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-md border border-white/[0.12] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.06] whitespace-nowrap shrink-0"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                      setStatusMsg({ type: 'ok', text: 'All local browser data has been cleared.' });
                    }}
                    className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500 whitespace-nowrap shrink-0"
                  >
                    Confirm Clear
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
