export const TRANSCRIPTION_ENGINES = [
  { value: "whisper-local", label: "Whisper (Local)", description: "Offline, private, requires model download" },
  { value: "openai-cloud", label: "OpenAI Whisper", description: "Fast, accurate, requires API key" },
  { value: "groq-cloud", label: "Groq Whisper", description: "Very fast, free tier available" },
] as const;

export const LLM_PROVIDERS = [
  { value: "openai", label: "OpenAI", description: "GPT-4o, GPT-4o-mini" },
  { value: "anthropic", label: "Anthropic", description: "Claude Sonnet, Haiku" },
  { value: "gemini", label: "Google Gemini", description: "Gemini 2.0 Flash" },
  { value: "ollama", label: "Ollama (Local)", description: "Llama, Mistral, etc." },
  { value: "custom", label: "Custom", description: "Any OpenAI-compatible API" },
] as const;

export const PROMPT_MODES = [
  { value: "clean", label: "Clean", description: "Remove filler words, fix grammar" },
  { value: "technical", label: "Technical", description: "Precise technical language" },
  { value: "formal", label: "Formal", description: "Professional, business tone" },
  { value: "casual", label: "Casual", description: "Friendly, conversational" },
  { value: "code", label: "Code", description: "Structured coding request" },
  { value: "verbatim", label: "Verbatim", description: "Minimal cleanup only" },
  { value: "raw", label: "Raw", description: "No LLM processing" },
  { value: "custom", label: "Custom", description: "Your own system prompt" },
] as const;

export const PASTE_METHODS = [
  { value: "ctrl-v", label: "Ctrl+V", description: "Standard paste (Cmd+V on macOS)" },
  { value: "ctrl-shift-v", label: "Ctrl+Shift+V", description: "Paste without formatting" },
  { value: "shift-insert", label: "Shift+Insert", description: "Alternative paste" },
  { value: "type-out", label: "Type Out", description: "Type character by character" },
] as const;

export const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "it", label: "Italian" },
  { value: "pt", label: "Portuguese" },
  { value: "ja", label: "Japanese" },
  { value: "ko", label: "Korean" },
  { value: "zh", label: "Chinese" },
  { value: "ru", label: "Russian" },
  { value: "ar", label: "Arabic" },
  { value: "hi", label: "Hindi" },
] as const;
