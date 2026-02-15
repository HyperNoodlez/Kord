import { invoke } from "@tauri-apps/api/core";

// Audio commands
export interface AudioDevice {
  name: string;
  is_default: boolean;
}

export interface StopRecordingResult {
  raw_transcript: string;
  optimized_prompt: string;
  mode: string;
  duration_secs: number;
}

export const listAudioDevices = () =>
  invoke<AudioDevice[]>("list_audio_devices");

export const startRecording = () => invoke<void>("start_recording");

export const stopRecording = () =>
  invoke<StopRecordingResult>("stop_recording");

export const getRecordingState = () => invoke<boolean>("get_recording_state");

// Transcription commands
export interface WhisperModel {
  name: string;
  size_mb: number;
  downloaded: boolean;
}

export interface DownloadProgress {
  model: string;
  downloaded_bytes: number;
  total_bytes: number;
  progress: number;
}

export const listWhisperModels = () =>
  invoke<WhisperModel[]>("list_whisper_models");

export const downloadWhisperModel = (name: string) =>
  invoke<void>("download_whisper_model", { name });

export const getDownloadProgress = () =>
  invoke<DownloadProgress | null>("get_download_progress");

export const transcribe = (audioSamples: number[], sampleRate: number) =>
  invoke<string>("transcribe", { audioSamples, sampleRate });

// LLM commands
export interface OptimizationResult {
  raw_transcript: string;
  optimized_prompt: string;
  mode: string;
  provider: string | null;
}

export const optimizePrompt = (transcript: string) =>
  invoke<OptimizationResult>("optimize_prompt", { transcript });

export const testLlmConnection = () =>
  invoke<string>("test_llm_connection");

export const listOllamaModels = (baseUrl?: string) =>
  invoke<string[]>("list_ollama_models", { baseUrl });

// Settings commands
export interface Settings {
  input_device: string | null;
  transcription_engine: string;
  whisper_model: string;
  openai_api_key: string | null;
  groq_api_key: string | null;
  language: string;
  llm_provider: string;
  llm_model: string;
  llm_api_key: string | null;
  llm_base_url: string | null;
  prompt_mode: string;
  custom_system_prompt: string | null;
  paste_method: string;
  paste_delay_ms: number;
  auto_submit: boolean;
  hotkey: string;
  hotkey_mode: string;
  theme: string;
  launch_at_startup: boolean;
  vocabulary: string[];
}

export const getSettings = () => invoke<Settings>("get_settings");

export const saveSettings = (settings: Settings) =>
  invoke<void>("save_settings", { settings });

export const resetSettings = () => invoke<Settings>("reset_settings");

// History commands
export interface HistoryEntry {
  id: string;
  raw_transcript: string;
  optimized_prompt: string | null;
  prompt_mode: string;
  llm_provider: string | null;
  duration_secs: number;
  created_at: string;
}

export const getHistory = (limit?: number, offset?: number) =>
  invoke<HistoryEntry[]>("get_history", { limit, offset });

export const deleteHistoryEntry = (id: string) =>
  invoke<void>("delete_history_entry", { id });

export const clearHistory = () => invoke<void>("clear_history");

// Clipboard commands
export const pasteText = (text: string) =>
  invoke<void>("paste_text", { text });
