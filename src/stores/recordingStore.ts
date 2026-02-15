import { create } from "zustand";
import * as api from "../lib/tauri";

export type RecordingPhase =
  | "idle"
  | "recording"
  | "transcribing"
  | "optimizing"
  | "ready"
  | "error";

interface RecordingState {
  phase: RecordingPhase;
  micLevel: { rms: number; peak: number };
  rawTranscript: string;
  optimizedPrompt: string;
  editedPrompt: string;
  error: string | null;
  durationSecs: number;

  setPhase: (phase: RecordingPhase) => void;
  setMicLevel: (rms: number, peak: number) => void;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<void>;
  setResult: (raw: string, optimized: string, duration: number) => void;
  setEditedPrompt: (text: string) => void;
  setError: (error: string) => void;
  reset: () => void;
}

const useRecordingStore = create<RecordingState>((set) => ({
  phase: "idle",
  micLevel: { rms: 0, peak: 0 },
  rawTranscript: "",
  optimizedPrompt: "",
  editedPrompt: "",
  error: null,
  durationSecs: 0,

  setPhase: (phase) => set({ phase }),
  setMicLevel: (rms, peak) => set({ micLevel: { rms, peak } }),

  startRecording: async () => {
    try {
      set({ phase: "recording", error: null, rawTranscript: "", optimizedPrompt: "", editedPrompt: "" });
      await api.startRecording();
    } catch (e) {
      set({ phase: "error", error: String(e) });
    }
  },

  stopRecording: async () => {
    try {
      set({ phase: "transcribing" });
      const result = await api.stopRecording();
      set({
        phase: "ready",
        rawTranscript: result.raw_transcript,
        optimizedPrompt: result.optimized_prompt,
        editedPrompt: result.optimized_prompt,
        durationSecs: result.duration_secs,
      });
    } catch (e) {
      set({ phase: "error", error: String(e) });
    }
  },

  setResult: (raw, optimized, duration) =>
    set({
      rawTranscript: raw,
      optimizedPrompt: optimized,
      editedPrompt: optimized,
      durationSecs: duration,
      phase: "ready",
    }),

  setEditedPrompt: (text) => set({ editedPrompt: text }),
  setError: (error) => set({ phase: "error", error }),
  reset: () =>
    set({
      phase: "idle",
      micLevel: { rms: 0, peak: 0 },
      rawTranscript: "",
      optimizedPrompt: "",
      editedPrompt: "",
      error: null,
      durationSecs: 0,
    }),
}));

export default useRecordingStore;
