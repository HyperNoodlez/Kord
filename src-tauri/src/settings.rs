use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "kebab-case")]
pub enum TranscriptionEngine {
    WhisperLocal,
    OpenaiCloud,
    GroqCloud,
}

impl Default for TranscriptionEngine {
    fn default() -> Self {
        Self::WhisperLocal
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "kebab-case")]
pub enum LlmProvider {
    Openai,
    Anthropic,
    Gemini,
    Ollama,
    Custom,
}

impl Default for LlmProvider {
    fn default() -> Self {
        Self::Openai
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "kebab-case")]
pub enum PromptMode {
    Clean,
    Technical,
    Formal,
    Casual,
    Code,
    Verbatim,
    Raw,
    Custom,
}

impl Default for PromptMode {
    fn default() -> Self {
        Self::Clean
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "kebab-case")]
pub enum PasteMethod {
    CtrlV,
    CtrlShiftV,
    ShiftInsert,
    TypeOut,
}

impl Default for PasteMethod {
    fn default() -> Self {
        Self::CtrlV
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "kebab-case")]
pub enum HotkeyMode {
    Toggle,
    PushToTalk,
}

impl Default for HotkeyMode {
    fn default() -> Self {
        Self::Toggle
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "kebab-case")]
pub enum Theme {
    System,
    Light,
    Dark,
}

impl Default for Theme {
    fn default() -> Self {
        Self::System
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(default)]
pub struct Settings {
    // Audio
    pub input_device: Option<String>,

    // Transcription
    pub transcription_engine: TranscriptionEngine,
    pub whisper_model: String,
    pub openai_api_key: Option<String>,
    pub groq_api_key: Option<String>,
    pub language: String,

    // LLM
    pub llm_provider: LlmProvider,
    pub llm_model: String,
    pub llm_api_key: Option<String>,
    pub llm_base_url: Option<String>,
    pub prompt_mode: PromptMode,
    pub custom_system_prompt: Option<String>,

    // Paste
    pub paste_method: PasteMethod,
    pub paste_delay_ms: u64,
    pub auto_submit: bool,

    // Hotkey
    pub hotkey: String,
    pub hotkey_mode: HotkeyMode,

    // General
    pub theme: Theme,
    pub launch_at_startup: bool,

    // Vocabulary (custom words for better transcription)
    pub vocabulary: Vec<String>,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            input_device: None,
            transcription_engine: TranscriptionEngine::default(),
            whisper_model: "base".to_string(),
            openai_api_key: None,
            groq_api_key: None,
            language: "en".to_string(),
            llm_provider: LlmProvider::default(),
            llm_model: "gpt-4o-mini".to_string(),
            llm_api_key: None,
            llm_base_url: None,
            prompt_mode: PromptMode::default(),
            custom_system_prompt: None,
            paste_method: PasteMethod::default(),
            paste_delay_ms: 100,
            auto_submit: false,
            hotkey: "Alt+Space".to_string(),
            hotkey_mode: HotkeyMode::default(),
            theme: Theme::default(),
            launch_at_startup: false,
            vocabulary: Vec::new(),
        }
    }
}

impl Settings {
    pub fn load(app: &tauri::AppHandle) -> Self {
        use tauri_plugin_store::StoreExt;

        let store = match app.store("settings.json") {
            Ok(s) => s,
            Err(_) => return Self::default(),
        };

        if let Some(val) = store.get("settings") {
            if let Ok(settings) = serde_json::from_value(val.clone()) {
                return settings;
            }
        }

        Self::default()
    }

    pub fn save(&self, app: &tauri::AppHandle) -> anyhow::Result<()> {
        use tauri_plugin_store::StoreExt;

        let store = app.store("settings.json")?;
        let val = serde_json::to_value(self)?;
        store.set("settings", val);
        store.save()?;
        Ok(())
    }
}
