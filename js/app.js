function updateSpeechLang(lang) {
  AppState.speechLang = lang;
  saveState();
  showToast(`Voice language set to ${lang}`, 'info');
}

function toggleTTS(forceBool) {
  AppState.ttsEnabled = typeof forceBool === 'boolean' ? forceBool : !AppState.ttsEnabled;
  saveState();

  const btn = document.getElementById('tts-toggle-btn');
  if (btn) {
    btn.classList.toggle('text-teal-600', AppState.ttsEnabled);
    btn.classList.toggle('text-slate-400', !AppState.ttsEnabled);
  }
  showToast(AppState.ttsEnabled ? 'AI Voice Output Enabled' : 'AI Voice Output Muted', 'info');
}

function replayLastAIResponse() {
  if (AppState.lastAIResponse) {
    VoiceService.speak(AppState.lastAIResponse);
  } else {
    const lastAi = [...AppState.chatHistory].reverse().find((m) => m.sender === 'ai');
    if (lastAi) VoiceService.speak(lastAi.text);
  }
}

function repeatLastUserCommand() {
  if (AppState.lastUserUtterance) {
    sendUserUtterance(AppState.lastUserUtterance);
  } else {
    showToast('No previous command to repeat.', 'info');
  }
}

function handleChatTextSubmit() {
  const input = document.getElementById('chat-text-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  sendUserUtterance(text);
}

function handleChatTextareaKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    handleChatTextSubmit();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const langSelect = document.getElementById('speech-lang-select');
  if (langSelect && AppState.speechLang) {
    langSelect.value = AppState.speechLang;
  }
  renderAll();
});