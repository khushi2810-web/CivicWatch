const VoiceService = (() => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isListening = false;

  function setVoiceUIState(state, message = '') {
    const badge = document.getElementById('voice-state-badge');
    const waveform = document.getElementById('voice-waveform');
    const micBtn = document.getElementById('main-mic-btn');
    const micLabel = document.getElementById('main-mic-label');
    const interimEl = document.getElementById('live-interim-transcript');

    if (!badge || !micBtn) return;

    micBtn.classList.remove('mic-listening', 'mic-pulse');
    waveform.classList.add('hidden');

    if (state === 'listening') {
      badge.className = 'inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700';
      badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping"></span> Listening';
      waveform.classList.remove('hidden');
      micBtn.classList.add('mic-listening');
      micLabel.textContent = 'Listening... Tap to Stop';
      if (message) interimEl.textContent = message;
    } else if (state === 'processing') {
      badge.className = 'inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800';
      badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse"></span> Processing';
      micBtn.classList.add('mic-pulse');
      micLabel.textContent = 'Analyzing Civic Intent...';
    } else if (state === 'speaking') {
      badge.className = 'inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800';
      badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-teal-600 animate-pulse"></span> Speaking';
      waveform.classList.remove('hidden');
      micBtn.classList.add('mic-pulse');
      micLabel.textContent = 'AI Speaking — Tap to Interrupt';
    } else {
      badge.className = 'inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700';
      badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-slate-500"></span> Idle';
      micBtn.classList.add('mic-pulse');
      micLabel.textContent = 'Tap to Speak — Speak Now';
      interimEl.textContent = '';
    }
  }

  function showVoiceError(msg) {
    const banner = document.getElementById('voice-error-banner');
    const textEl = document.getElementById('voice-error-msg');
    if (banner && textEl) {
      textEl.textContent = msg;
      banner.classList.remove('hidden');
    }
  }

  function hideVoiceError() {
    const banner = document.getElementById('voice-error-banner');
    if (banner) banner.classList.add('hidden');
  }

  function startListening() {
    hideVoiceError();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (!SpeechRecognition) {
      showVoiceError('Speech recognition is not supported in this browser. Please use Chrome/Edge or type below.');
      return;
    }

    try {
      recognition = new SpeechRecognition();
      recognition.lang = AppState.speechLang || 'en-IN';
      recognition.interimResults = true;
      recognition.continuous = false;

      let finalTranscript = '';

      recognition.onstart = () => {
        isListening = true;
        setVoiceUIState('listening', 'Speak your civic issue or command...');
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += piece + ' ';
          } else {
            interim += piece;
          }
        }
        const interimEl = document.getElementById('live-interim-transcript');
        if (interimEl) interimEl.textContent = (finalTranscript + interim).trim();
      };

      recognition.onerror = (event) => {
        isListening = false;
        setVoiceUIState('idle');
        if (event.error === 'not-allowed') {
          showVoiceError('Microphone permission denied. Enable mic access in browser settings or type below.');
        } else if (event.error === 'no-speech') {
          showVoiceError('No speech detected. Tap the mic and speak clearly.');
        } else {
          showVoiceError(`Voice input interrupted (${event.error}). You can also type your message below.`);
        }
      };

      recognition.onend = () => {
        isListening = false;
        const cleaned = finalTranscript.trim();
        if (cleaned) {
          setVoiceUIState('processing');
          sendUserUtterance(cleaned);
        } else {
          setVoiceUIState('idle');
        }
      };

      recognition.start();
    } catch (err) {
      isListening = false;
      setVoiceUIState('idle');
      showVoiceError('Could not start microphone. Please type your complaint below.');
    }
  }

  function stopListening() {
    if (recognition && isListening) {
      recognition.stop();
    }
    isListening = false;
    setVoiceUIState('idle');
  }

  function toggleListening() {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }

  function speak(text) {
    AppState.lastAIResponse = text;
    if (!AppState.ttsEnabled || !('speechSynthesis' in window)) {
      setVoiceUIState('idle');
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = AppState.speechLang || 'en-IN';
      utterance.rate = 1.02;

      utterance.onstart = () => setVoiceUIState('speaking');
      utterance.onend = () => setVoiceUIState('idle');
      utterance.onerror = () => setVoiceUIState('idle');

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      setVoiceUIState('idle');
    }
  }

  return {
    toggleListening,
    startListening,
    stopListening,
    speak,
    setVoiceUIState
  };
})();