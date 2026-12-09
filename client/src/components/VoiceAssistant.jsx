import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';

const copy = {
  en: {
    title: 'Chat & Voice Assistant', launcher: 'Chat + Voice', placeholder: 'Type a message or ask a question...', listening: 'Listening...',
    help: 'Type a message below or tap the microphone to speak. Ask a financial question, or say “dashboard summary” for a local summary.',
    summaryLoading: 'Checking your latest records...', unsupported: 'Voice recognition is not supported here. You can use the text box instead.',
    microphoneDenied: 'Microphone access is blocked. Open this app in Chrome or Edge, allow Microphone for http://127.0.0.1:5173 in the site settings, then reload.',
    noSpeech: 'I did not hear speech. Check your microphone and try again.',
    microphoneUnavailable: 'No microphone is available. Connect or enable a microphone, then try again.',
    voiceError: 'Voice input could not start. Check your microphone permissions and try again.',
    startConversation: 'Start voice conversation', stopConversation: 'End voice conversation',
    voiceModeReady: 'Speak when ready. I will answer aloud.', speaking: 'Assistant is speaking...',
    fallback: 'I can help with that. Try asking a general financial question.',
    consent: 'I agree to send my question, recent chat and my own record summary to AI; spoken text may be sent to Azure Speech.',
    consentRequired: 'Please check the consent box before sending a question to the AI provider.',
    thinking: 'Thinking...', send: 'Send message'
  },
  hi: {
    title: 'चैट और आवाज़ सहायक', launcher: 'चैट + आवाज़', placeholder: 'संदेश लिखें या प्रश्न पूछें...', listening: 'सुन रहा हूँ...',
    help: 'नीचे संदेश लिखें या बोलने के लिए माइक्रोफ़ोन दबाएँ। वित्तीय प्रश्न पूछें या “डैशबोर्ड सारांश” कहें।',
    summaryLoading: 'हाल के रिकॉर्ड देख रहा हूँ...', unsupported: 'यह ब्राउज़र आवाज़ पहचान का समर्थन नहीं करता। टेक्स्ट बॉक्स का उपयोग करें।',
    microphoneDenied: 'माइक्रोफ़ोन की अनुमति बंद है। ऐप को Chrome या Edge में खोलें, साइट सेटिंग में http://127.0.0.1:5173 के लिए माइक्रोफ़ोन की अनुमति दें और पेज फिर से लोड करें।',
    noSpeech: 'आवाज़ सुनाई नहीं दी। माइक्रोफ़ोन जाँचकर फिर कोशिश करें।',
    microphoneUnavailable: 'माइक्रोफ़ोन उपलब्ध नहीं है। माइक्रोफ़ोन कनेक्ट या चालू करके फिर कोशिश करें।',
    voiceError: 'आवाज़ इनपुट शुरू नहीं हो सका। माइक्रोफ़ोन अनुमति जाँचकर फिर कोशिश करें।',
    startConversation: 'आवाज़ में बातचीत शुरू करें', stopConversation: 'आवाज़ में बातचीत बंद करें',
    voiceModeReady: 'तैयार होने पर बोलें। मैं आवाज़ में जवाब दूँगा/दूँगी।', speaking: 'सहायक बोल रहा है...',
    fallback: 'मैं आपकी मदद कर सकता हूँ। सामान्य वित्तीय प्रश्न पूछें।',
    consent: 'मैं अपना प्रश्न, चैट और अपने रिकॉर्ड का सारांश AI को भेजने की सहमति देता/देती हूँ। बोले गए पाठ के लिए Azure Speech इस्तेमाल हो सकता है।',
    consentRequired: 'AI प्रदाता को प्रश्न भेजने से पहले सहमति बॉक्स चुनें।',
    thinking: 'सोच रहा हूँ...', send: 'संदेश भेजें'
  },
  kn: {
    title: 'ಚಾಟ್ ಮತ್ತು ಧ್ವನಿ ಸಹಾಯಕ', launcher: 'ಚಾಟ್ + ಧ್ವನಿ', placeholder: 'ಸಂದೇಶ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಪ್ರಶ್ನೆ ಕೇಳಿ...', listening: 'ಕೇಳುತ್ತಿದೆ...',
    help: 'ಕೆಳಗೆ ಸಂದೇಶ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಲು ಮೈಕ್ರೊಫೋನ್ ಒತ್ತಿ. ಆರ್ಥಿಕ ಪ್ರಶ್ನೆ ಕೇಳಿ ಅಥವಾ “ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಸಾರಾಂಶ” ಎಂದು ಹೇಳಿ.',
    summaryLoading: 'ಇತ್ತೀಚಿನ ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದೆ...', unsupported: 'ಈ ಬ್ರೌಸರ್ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆಯನ್ನು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ. ಪಠ್ಯ ಬಾಕ್ಸ್ ಬಳಸಿ.',
    microphoneDenied: 'ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಈ ಆ್ಯಪ್ ಅನ್ನು Chrome ಅಥವಾ Edge ನಲ್ಲಿ ತೆರೆಯಿರಿ, ಸೈಟ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ http://127.0.0.1:5173 ಗೆ ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿಸಿ, ನಂತರ ಪುಟವನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ.',
    noSpeech: 'ಮಾತು ಕೇಳಿಸಲಿಲ್ಲ. ಮೈಕ್ರೊಫೋನ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    microphoneUnavailable: 'ಮೈಕ್ರೊಫೋನ್ ಲಭ್ಯವಿಲ್ಲ. ಮೈಕ್ರೊಫೋನ್ ಸಂಪರ್ಕಿಸಿ ಅಥವಾ ಸಕ್ರಿಯಗೊಳಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    voiceError: 'ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಪ್ರಾರಂಭವಾಗಲಿಲ್ಲ. ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    startConversation: 'ಧ್ವನಿ ಸಂಭಾಷಣೆ ಪ್ರಾರಂಭಿಸಿ', stopConversation: 'ಧ್ವನಿ ಸಂಭಾಷಣೆ ನಿಲ್ಲಿಸಿ',
    voiceModeReady: 'ಸಿದ್ಧವಾದಾಗ ಮಾತನಾಡಿ. ನಾನು ಧ್ವನಿಯಲ್ಲಿ ಉತ್ತರಿಸುತ್ತೇನೆ.', speaking: 'ಸಹಾಯಕ ಮಾತನಾಡುತ್ತಿದೆ...',
    fallback: 'ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಸಾಮಾನ್ಯ ಆರ್ಥಿಕ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ.',
    consent: 'ನನ್ನ ಪ್ರಶ್ನೆ, ಚಾಟ್ ಮತ್ತು ನನ್ನ ದಾಖಲೆಗಳ ಸಾರಾಂಶವನ್ನು AI ಗೆ ಕಳುಹಿಸಲು ಒಪ್ಪುತ್ತೇನೆ. ಮಾತಿನ ಪಠ್ಯಕ್ಕೆ Azure Speech ಬಳಸಬಹುದು.',
    consentRequired: 'AI ಪೂರೈಕೆದಾರರಿಗೆ ಪ್ರಶ್ನೆ ಕಳುಹಿಸುವ ಮೊದಲು ಒಪ್ಪಿಗೆ ಆಯ್ಕೆಮಾಡಿ.',
    thinking: 'ಯೋಚಿಸುತ್ತಿದೆ...', send: 'ಸಂದೇಶ ಕಳುಹಿಸಿ'
  }
};

export default function VoiceAssistant() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const text = copy[language];
  const recognitionRef = useRef(null);
  const microphonePermissionRef = useRef('unknown');
  const voiceConversationRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const processRequestRef = useRef(null);
  const startListeningRef = useRef(null);
  const audioRef = useRef(null);
  const utteranceRef = useRef(null);
  const [speechActive, setSpeechActive] = useState(false);
  const [voiceConversation, setVoiceConversation] = useState(false);

  useEffect(() => {
    processRequestRef.current = processRequest;
    startListeningRef.current = startListening;
  });

  useEffect(() => {
    let permissionStatus;
    let active = true;
    const updatePermission = () => {
      microphonePermissionRef.current = permissionStatus.state;
    };

    if (navigator.permissions?.query) {
      navigator.permissions.query({ name: 'microphone' }).then((status) => {
        if (!active) return;
        permissionStatus = status;
        updatePermission();
        permissionStatus.addEventListener('change', updatePermission);
      }).catch(() => {
        microphonePermissionRef.current = 'unknown';
      });
    }

    return () => {
      active = false;
      permissionStatus?.removeEventListener('change', updatePermission);
    };
  }, []);

  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return undefined;
    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.onresult = (event) => processRequestRef.current(event.results[0][0].transcript);
    recognition.onend = () => setListening(false);
    recognition.onerror = (event) => {
      setListening(false);
      if (event.error === 'no-speech' && voiceConversationRef.current) {
        window.setTimeout(() => {
          if (voiceConversationRef.current) startListeningRef.current?.();
        }, 500);
        return;
      }
      const errorMessage = event.error === 'not-allowed' || event.error === 'service-not-allowed'
        ? copy[language].microphoneDenied
        : event.error === 'no-speech'
          ? copy[language].noSpeech
          : event.error === 'audio-capture'
            ? copy[language].microphoneUnavailable
            : event.error === 'aborted'
              ? ''
              : copy[language].voiceError;
      voiceConversationRef.current = false;
      setVoiceConversation(false);
      if (errorMessage) addMessage('', errorMessage);
    };
    recognitionRef.current = recognition;
    return () => recognition.stop();
  }, [language]);

  async function speak(response) {
    if (!('speechSynthesis' in window)) {
      if (voiceConversationRef.current) {
        voiceConversationRef.current = false;
        setVoiceConversation(false);
        addMessage('', text.unsupported);
      }
      return;
    }
    window.speechSynthesis.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (consent) {
      try {
        const { data } = await api.post('/speech/synthesize', { text: response, language }, { responseType: 'blob' });
        const audio = new Audio(URL.createObjectURL(data));
        audioRef.current = audio;
        audio.onended = () => {
          URL.revokeObjectURL(audio.src);
          audioRef.current = null;
          setSpeechActive(false);
          continueVoiceConversation();
        };
        await audio.play();
        setSpeechActive(true);
        return;
      } catch {
        setSpeechActive(false);
        continueVoiceConversation();
      }
    }
    const utterance = new SpeechSynthesisUtterance(response);
    utterance.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
    utterance.onstart = () => setSpeechActive(true);
    utterance.onend = () => {
      setSpeechActive(false);
      continueVoiceConversation();
    };
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }

  function toggleSpeech() {
    if (audioRef.current) {
      if (audioRef.current.paused) audioRef.current.play();
      else audioRef.current.pause();
      return;
    }
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    else window.speechSynthesis.pause();
  }

  function stopSpeech() {
    window.speechSynthesis?.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      URL.revokeObjectURL(audioRef.current.src);
      audioRef.current = null;
    }
    utteranceRef.current = null;
    setSpeechActive(false);
  }

  useEffect(() => () => {
    window.speechSynthesis?.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      URL.revokeObjectURL(audioRef.current.src);
    }
  }, []);

  function addMessage(request, response) {
    setMessages((current) => [...current.slice(-5), { request, response }]);
  }

  function continueVoiceConversation() {
    if (!voiceConversationRef.current) return;
    window.setTimeout(() => {
      if (voiceConversationRef.current) startListening();
    }, 500);
  }

  async function processRequest(rawRequest) {
    const request = rawRequest.trim();
    if (!request) return;
    setInput('');
    const normalized = request.toLowerCase();
    let response = text.fallback;

    const routes = [
      ['dashboard', '/', ['dashboard', 'डैशबोर्ड', 'ಡ್ಯಾಶ್']],
      ['decoder', '/decoder', ['payout', 'decoder', 'पेआउट', 'ಪೇಔಟ್']],
      ['expenses', '/expenses', ['expense', 'expenses', 'खर्च', 'ಖರ್ಚ']],
      ['savings', '/savings', ['saving', 'savings', 'बचत', 'ಉಳಿತಾಯ']],
      ['calendar', '/calendar', ['calendar', 'कैलेंडर', 'ಕ್ಯಾಲೆಂಡರ್']],
      ['wallet', '/wallet', ['wallet', 'income wallet', 'वॉलेट', 'ವಾಲೆಟ್']],
      ['dispute', '/dispute', ['dispute', 'clarification', 'विवाद', 'ವಿವಾದ']],
      ['awareness', '/awareness', ['awareness', 'learn', 'जागरूकता', 'ಜಾಗೃತಿ']]
    ];

    if (normalized.includes('help') || normalized.includes('मदद') || normalized.includes('ಸಹಾಯ')) {
      response = text.help;
    } else if (normalized.includes('summary') || normalized.includes('सारांश') || normalized.includes('ಸಾರಾಂಶ')) {
      response = text.summaryLoading;
      addMessage(request, response);
      speak(response);
      try {
        const [payoutResult, expenseResult] = await Promise.all([api.get('/payouts'), api.get('/expenses')]);
        const income = payoutResult.data.payouts.reduce((sum, item) => sum + (item.displayedPayoutPaise || 0), 0);
        const expenses = expenseResult.data.expenses.reduce((sum, item) => sum + item.amountPaise, 0);
        response = language === 'hi'
          ? `कुल आय ${(income / 100).toLocaleString('en-IN')} रुपये, कुल खर्च ${(expenses / 100).toLocaleString('en-IN')} रुपये और शुद्ध राशि ${((income - expenses) / 100).toLocaleString('en-IN')} रुपये है।`
          : language === 'kn'
            ? `ಒಟ್ಟು ಆದಾಯ ${(income / 100).toLocaleString('en-IN')} ರೂಪಾಯಿ, ಒಟ್ಟು ಖರ್ಚು ${(expenses / 100).toLocaleString('en-IN')} ರೂಪಾಯಿ ಮತ್ತು ನಿವ್ವಳ ಮೊತ್ತ ${((income - expenses) / 100).toLocaleString('en-IN')} ರೂಪಾಯಿ.`
            : `Your recorded income is ₹${(income / 100).toLocaleString('en-IN')}, expenses are ₹${(expenses / 100).toLocaleString('en-IN')}, and net earnings are ₹${((income - expenses) / 100).toLocaleString('en-IN')}.`;
      } catch {
        response = language === 'hi' ? 'अभी रिकॉर्ड पढ़े नहीं जा सके।' : language === 'kn' ? 'ನಿಮ್ಮ ದಾಖಲೆಗಳನ್ನು ಈಗ ಓದಲಾಗಲಿಲ್ಲ.' : 'I could not load the records right now.';
      }
      setMessages((current) => [...current.slice(0, -1), { request, response }]);
      speak(response);
      return;
    } else {
      const openIntent = /\b(open|go to|show|navigate to|take me to)\b|खोल|दिखा|ತೆರೆ|ತೋರಿಸ/i.test(normalized);
      const match = routes.find(([, , aliases]) => aliases.some((alias) => normalized === alias || (openIntent && normalized.includes(alias))));
      if (match) {
        navigate(match[1]);
        response = language === 'hi' ? `${match[0]} खुल रहा है।` : language === 'kn' ? `${match[0]} ತೆರೆಯುತ್ತಿದೆ.` : `Opening ${match[0]}.`;
      } else {
        if (!consent) {
          addMessage(request, text.consentRequired);
          speak(text.consentRequired);
          return;
        }

        const pendingId = crypto.randomUUID();
        const history = messages
          .filter((message) => message.request && message.response && message.response !== text.thinking)
          .flatMap((message) => [
            { role: 'user', content: message.request },
            { role: 'assistant', content: message.response }
          ])
          .slice(-8);
        setMessages((current) => [...current.slice(-5), { id: pendingId, request, response: text.thinking }]);
        setSending(true);
        try {
          const { data } = await api.post('/assistant/chat', { message: request, history, language, consent: true });
          response = data.reply;
        } catch (error) {
          response = error.response?.data?.message || text.fallback;
        } finally {
          setSending(false);
        }
        setMessages((current) => current.map((message) => message.id === pendingId ? { ...message, response } : message));
        speak(response);
        return;
      }
    }
    addMessage(request, response);
    speak(response);
  }

  function startListening() {
    if (!recognitionRef.current) {
      const response = text.unsupported;
      addMessage('', response);
      speak(response);
      return false;
    }
    if (microphonePermissionRef.current === 'denied') {
      addMessage('', text.microphoneDenied);
      return false;
    }
    try {
      recognitionRef.current.start();
      setListening(true);
      return true;
    } catch {
      setListening(false);
      addMessage('', text.voiceError);
      return false;
    }
  }

  function toggleVoiceConversation() {
    if (voiceConversationRef.current) {
      voiceConversationRef.current = false;
      setVoiceConversation(false);
      recognitionRef.current?.stop();
      setListening(false);
      stopSpeech();
      return;
    }

    voiceConversationRef.current = true;
    setVoiceConversation(true);
    if (!startListening()) {
      voiceConversationRef.current = false;
      setVoiceConversation(false);
    }
  }

  function closeAssistant() {
    if (voiceConversationRef.current) toggleVoiceConversation();
    setOpen(false);
  }

  function submitText(event) {
    event.preventDefault();
    if (input.trim()) processRequest(input);
  }

  return (
    <div className={`voice-assistant ${open ? 'open' : ''}`}>
      {open && (
        <section className="voice-panel" id="assistant-chat-panel" aria-label={text.title}>
          <header><div><span className="voice-status-dot"/><strong>{text.title}</strong></div><button type="button" aria-label="Close assistant" onClick={closeAssistant}>×</button></header>
          <div className="voice-messages" aria-live="polite">
            {messages.length === 0 && <p className="voice-empty">{text.help}</p>}
            {messages.map((message, index) => (
              <div className="voice-message" key={`${message.request}-${index}`}>
                {message.request && <span className="user-message">{message.request}</span>}
                <span className="assistant-message">{message.response}</span>
              </div>
            ))}
          </div>
          <label className="ai-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />{text.consent}</label>
          <div className="voice-mode-control">
            <button type="button" className={`secondary-button ${voiceConversation ? 'voice-mode-active' : ''}`} onClick={toggleVoiceConversation}>
              {voiceConversation ? text.stopConversation : text.startConversation}
            </button>
            {voiceConversation && <span role="status">{speechActive ? text.speaking : listening ? text.listening : sending ? text.thinking : text.voiceModeReady}</span>}
          </div>
          {speechActive && <div className="speech-controls"><button type="button" className="secondary-button" onClick={toggleSpeech}>Pause / resume speech</button><button type="button" className="secondary-button" onClick={stopSpeech}>Stop</button></div>}
          <form onSubmit={submitText} className="voice-input-row">
            <input value={input} onChange={(event) => setInput(event.target.value)} placeholder={text.placeholder} aria-label={text.placeholder} disabled={sending || voiceConversation}/>
            <button type="submit" aria-label={text.send} disabled={sending || voiceConversation || !input.trim()}>{sending ? '…' : '↑'}</button>
            <button type="button" className={listening ? 'listening' : ''} onClick={startListening} aria-label={listening ? text.listening : 'Start voice input'} title={listening ? text.listening : 'Start voice input'} disabled={sending || listening || voiceConversation}>◉</button>
          </form>
        </section>
      )}
      <button type="button" className="voice-fab" aria-label={open ? 'Close assistant' : text.launcher} aria-expanded={open} aria-controls="assistant-chat-panel" onClick={() => open ? closeAssistant() : setOpen(true)}>
        <span aria-hidden="true">{listening ? '●' : '◉'}</span><strong>{text.launcher}</strong>
      </button>
    </div>
  );
}
