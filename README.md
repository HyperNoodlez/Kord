# Kord by OpenVoice

Open-source voice-to-LLM prompt interface. Speak naturally, get a polished prompt, paste it anywhere.

Kord captures your voice, transcribes it locally or via cloud APIs, optimizes the transcript into a clean LLM prompt using your choice of AI provider, and auto-pastes the result into whatever application you're using.

Inspired by [SuperWhisper](https://superwhisper.com/) and [Willow](https://willowvoice.com/) — but free, open-source, and cross-platform.

## How It Works

```
Speak → Transcribe → Optimize → Paste
```

1. **Press a hotkey** (default: `Alt+Space`) — a floating overlay appears and starts recording
2. **Speak your prompt** — see a live waveform visualization
3. **Press the hotkey again** — recording stops, audio is transcribed and optimized
4. **Review the result** — edit if needed, then paste into any app with one click

## Features

- **Voice-to-Prompt Pipeline** — Transcribes speech and refines it into a clear, well-structured prompt
- **Hybrid Transcription** — Local via [whisper.cpp](https://github.com/ggerganov/whisper.cpp) (private, offline) or cloud via OpenAI/Groq APIs
- **Multiple LLM Providers** — OpenAI, Anthropic Claude, Google Gemini, Ollama (local), or any OpenAI-compatible API
- **Prompt Modes** — Clean, Technical, Formal, Casual, Code, Verbatim, Raw, or Custom
- **Floating Overlay** — Non-intrusive overlay with waveform, status indicators, and inline editing
- **Auto-Paste** — Automatically pastes the optimized prompt into your focused application
- **Cross-Platform** — Linux, macOS, and Windows
- **Privacy-First** — Local transcription and local LLMs (via Ollama) mean your voice data never leaves your machine
- **Transcription History** — Browse, search, and re-use past transcriptions
- **Custom Vocabulary** — Add domain-specific words for better transcription accuracy

## Tech Stack

- **Desktop Framework**: [Tauri v2](https://v2.tauri.app/) (Rust + WebView)
- **Frontend**: React 19, TypeScript, Tailwind CSS v4
- **Audio**: cpal (cross-platform audio capture)
- **Local STT**: whisper.cpp via whisper-rs
- **State Management**: Zustand
- **Database**: SQLite (transcription history)

## Installation

### Pre-built Binaries

> Coming soon — check [Releases](../../releases) for the latest builds.

### Build from Source

#### Prerequisites

- [Rust](https://rustup.rs/) (1.70+)
- [Node.js](https://nodejs.org/) (18+)
- System dependencies (see below)

#### Linux (Fedora/RHEL)

```bash
sudo dnf install gtk3-devel webkit2gtk4.1-devel alsa-lib-devel openssl-devel gcc gcc-c++ cmake
```

#### Linux (Ubuntu/Debian)

```bash
sudo apt install libgtk-3-dev libwebkit2gtk-4.1-dev libasound2-dev libssl-dev build-essential cmake
```

#### macOS

```bash
xcode-select --install
```

#### Build

```bash
git clone https://github.com/shivgarge/Kord.git
cd Kord
npm install
npm run tauri build
```

The built application will be in `src-tauri/target/release/bundle/`.

#### Development

```bash
npm run tauri dev
```

## Configuration

### Transcription Engine

| Engine | Privacy | Speed | Accuracy | Cost |
|--------|---------|-------|----------|------|
| Whisper Local (tiny) | Offline | Fast | Good | Free |
| Whisper Local (base) | Offline | Medium | Better | Free |
| Whisper Local (small) | Offline | Slower | Great | Free |
| OpenAI Whisper | Cloud | Fast | Excellent | API key |
| Groq Whisper | Cloud | Very fast | Excellent | API key |

### LLM Providers

| Provider | Models | Cost | Notes |
|----------|--------|------|-------|
| OpenAI | GPT-4o, GPT-4o-mini | API key | Fast, high quality |
| Anthropic | Claude Sonnet, Haiku | API key | Excellent prompt understanding |
| Google Gemini | Gemini 2.0 Flash | API key | Fast and free tier |
| Ollama | Llama, Mistral, etc. | Free (local) | Full privacy, runs on your machine |
| Custom | Any model | Varies | Any OpenAI-compatible API endpoint |

### Prompt Modes

- **Clean** — Remove filler words, fix grammar, preserve intent
- **Technical** — Precise technical language with clear requirements
- **Formal** — Professional, business-appropriate tone
- **Casual** — Friendly and conversational
- **Code** — Structured coding task with language and constraints
- **Verbatim** — Minimal cleanup, stay close to original wording
- **Raw** — No LLM processing, just the raw transcript
- **Custom** — Write your own system prompt

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Alt+Space` | Start/stop recording (configurable) |
| `Enter` | Paste optimized prompt (when overlay shows result) |
| `Escape` | Dismiss overlay |

## Project Structure

```
Kord/
├── src-tauri/          # Rust backend (Tauri v2)
│   └── src/
│       ├── audio/      # Mic capture, resampling, VAD, visualization
│       ├── transcription/ # Whisper local + cloud STT engines
│       ├── llm/        # LLM client, prompt optimizer, templates
│       ├── clipboard/  # Cross-platform paste simulation
│       └── commands/   # Tauri IPC command handlers
├── src/                # React frontend
│   ├── overlay/        # Floating recording overlay
│   ├── components/     # Settings UI, history, base components
│   ├── stores/         # Zustand state management
│   └── lib/            # Tauri API wrappers, constants, utilities
└── ...
```

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Make your changes
4. Run `cargo clippy` and `npm run lint` to check for issues
5. Submit a pull request

## License

[MIT](LICENSE)
