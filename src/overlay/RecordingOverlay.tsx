import { useState, useEffect, useRef, useCallback } from "react";
import { listen } from "@tauri-apps/api/event";
import { invoke } from "@tauri-apps/api/core";
import { Mic, Loader2, Sparkles, Copy, Send, X, Edit3, Check, Eye } from "lucide-react";

type OverlayPhase = "recording" | "transcribing" | "optimizing" | "ready" | "error" | "idle";

interface OptimizationResult {
  raw_transcript: string;
  optimized_prompt: string;
  mode: string;
  provider: string | null;
}

function RecordingOverlay() {
  const [phase, setPhase] = useState<OverlayPhase>("idle");
  const [micLevel, setMicLevel] = useState({ rms: 0, peak: 0 });
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [editedText, setEditedText] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const unlisten: (() => void)[] = [];

    listen<string>("overlay-state", (event) => {
      const state = event.payload as OverlayPhase;
      setPhase(state);
      if (state === "recording") {
        setResult(null);
        setEditedText("");
        setIsEditing(false);
        setShowRaw(false);
        setError(null);
      }
    }).then((u) => unlisten.push(u));

    listen<{ rms: number; peak: number }>("mic-level", (event) => {
      setMicLevel(event.payload);
    }).then((u) => unlisten.push(u));

    listen<OptimizationResult>("transcription-complete", (event) => {
      setResult(event.payload);
      setEditedText(event.payload.optimized_prompt);
      setPhase("ready");
    }).then((u) => unlisten.push(u));

    listen<string>("recording-error", (event) => {
      setError(event.payload);
      setPhase("error");
    }).then((u) => unlisten.push(u));

    return () => {
      unlisten.forEach((u) => u());
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (phase !== "ready") return;

      if (e.key === "Enter" && !e.shiftKey && !isEditing) {
        e.preventDefault();
        handlePaste();
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleDismiss();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [phase, isEditing, editedText]);

  const handlePaste = useCallback(async () => {
    try {
      await invoke("paste_text", { text: editedText });
    } catch (e) {
      console.error("Paste failed:", e);
    }
  }, [editedText]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(editedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback
      const { writeText } = await import("@tauri-apps/plugin-clipboard-manager");
      await writeText(editedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }, [editedText]);

  const handleDismiss = useCallback(async () => {
    setPhase("idle");
    // Tell backend to hide overlay
    try {
      const { getCurrentWindow } = await import("@tauri-apps/api/window");
      await getCurrentWindow().hide();
    } catch {
      // ignore
    }
  }, []);

  const toggleEdit = useCallback(() => {
    if (isEditing && textareaRef.current) {
      setEditedText(textareaRef.current.value);
    }
    setIsEditing(!isEditing);
  }, [isEditing]);

  // Auto-focus textarea when editing
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  if (phase === "idle") {
    return null;
  }

  return (
    <div className="overlay-container">
      {/* Recording phase */}
      {phase === "recording" && (
        <div className="overlay-card recording">
          <WaveformBars rms={micLevel.rms} peak={micLevel.peak} />
          <div className="overlay-status">
            <Mic size={16} className="status-icon recording-pulse" />
            <span>Listening...</span>
          </div>
          <div className="overlay-hint">Press hotkey again to stop</div>
        </div>
      )}

      {/* Processing phases */}
      {(phase === "transcribing" || phase === "optimizing") && (
        <div className="overlay-card processing">
          <div className="overlay-status">
            <Loader2 size={16} className="status-icon spin" />
            <span>{phase === "transcribing" ? "Transcribing..." : "Optimizing prompt..."}</span>
          </div>
        </div>
      )}

      {/* Error */}
      {phase === "error" && (
        <div className="overlay-card error-card">
          <div className="overlay-status">
            <X size={16} className="status-icon error-icon" />
            <span>{error || "Something went wrong"}</span>
          </div>
          <button className="overlay-btn ghost" onClick={handleDismiss}>
            Dismiss
          </button>
        </div>
      )}

      {/* Ready - show result */}
      {phase === "ready" && result && (
        <div className="overlay-card ready">
          <div className="result-header">
            <div className="result-badge">
              <Sparkles size={12} />
              <span>{result.mode}</span>
            </div>
            <div className="result-actions-top">
              {result.raw_transcript !== result.optimized_prompt && (
                <button
                  className="icon-btn"
                  onClick={() => setShowRaw(!showRaw)}
                  title={showRaw ? "Show optimized" : "Show raw transcript"}
                >
                  <Eye size={14} />
                </button>
              )}
              <button
                className="icon-btn"
                onClick={toggleEdit}
                title={isEditing ? "Done editing" : "Edit prompt"}
              >
                {isEditing ? <Check size={14} /> : <Edit3 size={14} />}
              </button>
            </div>
          </div>

          <div className="result-content">
            {isEditing ? (
              <textarea
                ref={textareaRef}
                className="result-textarea"
                defaultValue={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                rows={4}
              />
            ) : (
              <p className="result-text">
                {showRaw ? result.raw_transcript : editedText}
              </p>
            )}
          </div>

          <div className="result-actions">
            <button className="overlay-btn primary" onClick={handlePaste}>
              <Send size={14} />
              Paste
            </button>
            <button className="overlay-btn secondary" onClick={handleCopy}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button className="overlay-btn ghost" onClick={handleDismiss}>
              <X size={14} />
            </button>
          </div>

          <div className="overlay-hint">Enter to paste, Esc to dismiss</div>
        </div>
      )}

      <style>{overlayStyles}</style>
    </div>
  );
}

function WaveformBars({ rms, peak }: { rms: number; peak: number }) {
  // Generate 8 bars with varying heights based on audio level
  const bars = Array.from({ length: 8 }, (_, i) => {
    const variance = Math.sin(Date.now() / 200 + i * 0.8) * 0.15;
    const base = rms * 3 + variance;
    const height = Math.max(0.08, Math.min(1, base + (i % 2 === 0 ? peak * 0.1 : 0)));
    return height;
  });

  // Force re-render for animation
  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="waveform">
      {bars.map((height, i) => (
        <div
          key={i}
          className="waveform-bar"
          style={{
            height: `${height * 100}%`,
            animationDelay: `${i * 0.05}s`,
          }}
        />
      ))}
    </div>
  );
}

const overlayStyles = `
  .overlay-container {
    width: 100vw;
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    padding: 16px;
  }

  .overlay-card {
    background: rgba(28, 28, 30, 0.92);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    padding: 20px 24px;
    width: 100%;
    max-width: 400px;
    box-shadow: 0 24px 48px rgba(0, 0, 0, 0.4);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    animation: fadeIn 0.15s ease-out;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: scale(0.96); }
    to { opacity: 1; transform: scale(1); }
  }

  .overlay-status {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #f5f5f7;
    font-size: 14px;
    font-weight: 500;
  }

  .status-icon { color: var(--color-primary-light, #a371f7); }
  .error-icon { color: #ff453a; }

  .recording-pulse {
    animation: pulse 1.2s ease-in-out infinite;
    color: #ff453a;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }

  .spin { animation: spin 1s linear infinite; }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .overlay-hint {
    font-size: 11px;
    color: #a1a1a6;
    text-align: center;
  }

  /* Waveform */
  .waveform {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    height: 48px;
    width: 100%;
  }

  .waveform-bar {
    width: 6px;
    min-height: 4px;
    background: linear-gradient(to top, #8250dc, #a371f7);
    border-radius: 3px;
    transition: height 80ms ease-out;
  }

  /* Result */
  .result-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }

  .result-badge {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    color: #a371f7;
    background: rgba(130, 80, 220, 0.15);
    padding: 2px 8px;
    border-radius: 6px;
    text-transform: capitalize;
  }

  .result-actions-top {
    display: flex;
    gap: 4px;
  }

  .icon-btn {
    background: none;
    border: none;
    color: #a1a1a6;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    transition: all 0.15s;
  }
  .icon-btn:hover { color: #f5f5f7; background: rgba(255,255,255,0.08); }

  .result-content {
    width: 100%;
    max-height: 120px;
    overflow-y: auto;
  }

  .result-text {
    color: #f5f5f7;
    font-size: 14px;
    line-height: 1.5;
    margin: 0;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .result-textarea {
    width: 100%;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 8px;
    color: #f5f5f7;
    font-size: 14px;
    line-height: 1.5;
    padding: 8px 10px;
    resize: vertical;
    font-family: inherit;
    outline: none;
  }
  .result-textarea:focus {
    border-color: #8250dc;
    box-shadow: 0 0 0 2px rgba(130, 80, 220, 0.2);
  }

  .result-actions {
    display: flex;
    gap: 8px;
    width: 100%;
  }

  .overlay-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    border: none;
    cursor: pointer;
    transition: all 0.15s;
  }

  .overlay-btn.primary {
    background: #8250dc;
    color: #fff;
    flex: 1;
    justify-content: center;
  }
  .overlay-btn.primary:hover { background: #9461ed; }

  .overlay-btn.secondary {
    background: rgba(255, 255, 255, 0.08);
    color: #f5f5f7;
    border: 1px solid rgba(255, 255, 255, 0.12);
  }
  .overlay-btn.secondary:hover { background: rgba(255, 255, 255, 0.14); }

  .overlay-btn.ghost {
    background: none;
    color: #a1a1a6;
    padding: 8px;
  }
  .overlay-btn.ghost:hover { color: #f5f5f7; background: rgba(255, 255, 255, 0.06); }

  .ready { align-items: stretch; }
`;

export default RecordingOverlay;
