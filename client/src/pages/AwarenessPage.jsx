import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

const articles = {
  en: [
    ['Understanding payout statements', 'Compare your base pay, trips, incentives, penalties and deductions. Keep the original statement and review every amount marked for reconciliation.'],
    ['Incentives and deductions', 'An incentive is not guaranteed unless the listed conditions apply. A deduction should be matched to a visible reason before you decide any next step.'],
    ['Budgeting', 'Separate essential work costs from discretionary spending. Review weekly totals instead of only relying on daily balances.'],
    ['Emergency savings', 'Start with a small, repeatable amount. A separate emergency reserve can help with vehicle repairs or unexpected work interruptions.'],
    ['Financial record keeping', 'Retain payout screenshots and expense receipts privately. Add corrections without deleting the original OCR result.'],
    ['Payment safety', 'Never share passwords or OTP codes. Verify unexpected requests through a platform’s official support channel.'],
    ['Fraud awareness', 'Treat unsolicited payment promises, rushed transfers and unfamiliar links cautiously. This app does not determine fraud or legality.']
  ],
  hi: [
    ['पेआउट विवरण समझना', 'बेस पे, ट्रिप, इंसेंटिव, पेनल्टी और कटौती की तुलना करें। मूल स्टेटमेंट सुरक्षित रखें और असंतुलित राशि की समीक्षा करें।'],
    ['इंसेंटिव और कटौती', 'इंसेंटिव तभी मिलता है जब सूचीबद्ध शर्तें लागू हों। कटौती का स्पष्ट कारण देखकर ही आगे का कदम लें।'],
    ['बजट बनाना', 'ज़रूरी काम के खर्च को अन्य खर्च से अलग रखें। केवल रोज़ के नहीं, साप्ताहिक कुल की समीक्षा करें।'],
    ['आपातकालीन बचत', 'छोटी लेकिन नियमित राशि से शुरू करें। यह वाहन मरम्मत या काम बंद होने की स्थिति में सहायक हो सकती है।'],
    ['रिकॉर्ड रखना', 'पेआउट स्क्रीनशॉट और रसीदें सुरक्षित रखें। मूल OCR डेटा न हटाकर सुधार दर्ज करें।'],
    ['भुगतान सुरक्षा', 'पासवर्ड या OTP किसी से साझा न करें। संदिग्ध अनुरोध को आधिकारिक सपोर्ट चैनल से सत्यापित करें।'],
    ['धोखाधड़ी जागरूकता', 'अनपेक्षित ऑफर, जल्दबाज़ी और अनजान लिंक से सावधान रहें। यह ऐप धोखाधड़ी या वैधता तय नहीं करता।']
  ],
  kn: [
    ['ಪೇಔಟ್ ಹೇಳಿಕೆ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ', 'ಮೂಲ ವೇತನ, ಸವಾರಿಗಳು, ಪ್ರೋತ್ಸಾಹಗಳು, ದಂಡಗಳು ಮತ್ತು ಕಡಿತಗಳನ್ನು ಹೋಲಿಸಿ. ಮೂಲ ಹೇಳಿಕೆಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಇರಿಸಿ.'],
    ['ಪ್ರೋತ್ಸಾಹ ಮತ್ತು ಕಡಿತಗಳು', 'ಪಟ್ಟಿ ಮಾಡಿದ ನಿಯಮಗಳು ಅನ್ವಯವಾದರೆ ಮಾತ್ರ ಪ್ರೋತ್ಸಾಹ ಖಚಿತ. ಕಡಿತಕ್ಕೆ ಸ್ಪಷ್ಟ ಕಾರಣ ನೀಡಿ ಮತ್ತು ಪರಿಶೀಲಿಸಿ.'],
    ['ಬಜೆಟ್', 'ಅಗತ್ಯ ಕೆಲಸದ ಖರ್ಚು ಮತ್ತು ಇತರ ಖರ್ಚನ್ನು ಬೇರ್ಪಡಿಸಿ. ವಾರಾಂತ್ಯದಲ್ಲಿ ಒಟ್ಟು ಖರ್ಚು ಪರಿಶೀಲಿಸಿ.'],
    ['ತುರ್ತು ಉಳಿತಾಯ', 'ಚಿಕ್ಕ ಮತ್ತು ನಿಯಮಿತ ಮೊತ್ತದಿಂದ ಪ್ರಾರಂಭಿಸಿ. ವಾಹನ ದುರಸ್ತಿ ಅಥವಾ ಕೆಲಸದ ವಿರಾಮಕ್ಕೆ ಇದು ಸಹಾಯ ಮಾಡಬಹುದು.'],
    ['ದಾಖಲೆ ಸಂರಕ್ಷಣೆ', 'ಪೇಔಟ್ ಚಿತ್ರಗಳು ಮತ್ತು ರಸೀದಿಗಳನ್ನು privately ಇರಿಸಿ. ಮೂಲ OCR ಅನ್ನು ಉಳಿಸಿ ಮತ್ತು ತಿದ್ದುಪಡಿಯನ್ನು ಬೇರೆ ದಾಖಲಿಸಿ.'],
    ['ಪಾವತಿ ಸುರಕ್ಷತೆ', 'ಗುಪ್ತಪದ ಅಥವಾ OTP ಹಂಚಿಕೊಳ್ಳಬೇಡಿ. ಅನುಮಾನಿತ ವಿನಂತಿಯನ್ನು ಅಧಿಕೃತ ಬೆಂಬಲದ ಮೂಲಕ ಪರಿಶೀಲಿಸಿ.'],
    ['ಮೋಸದ ಅರಿವು', 'ಅನಿರೀಕ್ಷಿತ ಹಣದ ಒಪ್ಪಂದ, ತ್ವರಿತ ವರ್ಗಾವಣೆ ಮತ್ತು ಅಜ್ಞಾತ ಲಿಂಕ್‌ಗಳಿಗೆ सावधान. ಈ ಅಪ್ ಮೋಸ ಅಥವಾ ಕಾನೂನುಸ್ಥಿತಿಯನ್ನು ನಿರ್ಧರಿಸುವುದಿಲ್ಲ.']
  ]
};

export default function AwarenessPage() {
  const { language } = useLanguage();
  const [activeTitle, setActiveTitle] = useState(null);
  const [speechError, setSpeechError] = useState('');
  const speechSupported = typeof window !== 'undefined'
    && 'speechSynthesis' in window
    && 'SpeechSynthesisUtterance' in window;
  const localizedArticles = articles[language] || articles.en;

  useEffect(() => () => {
    if (speechSupported) window.speechSynthesis.cancel();
  }, [speechSupported]);

  function stopSpeaking() {
    if (speechSupported) window.speechSynthesis.cancel();
    setActiveTitle(null);
  }

  function speak(text, title) {
    if (!speechSupported) {
      setSpeechError('Voice playback is not supported by this browser. Try a current version of Chrome or Edge.');
      return;
    }
    const speech = window.speechSynthesis;
    speech.cancel();
    const voices = speech.getVoices();
    if (voices.length === 0) {
      setActiveTitle(null);
      setSpeechError('No speech voice is installed in this browser. Install a voice in your device speech settings, then reload.');
      return;
    }

    setSpeechError('');
    setActiveTitle(title);
    const utterance = new window.SpeechSynthesisUtterance(text);
    const requestedLanguage = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
    const languageCode = requestedLanguage.split('-')[0].toLowerCase();
    const matchingVoice = voices.find((voice) => voice.lang.toLowerCase() === requestedLanguage.toLowerCase())
      || voices.find((voice) => voice.lang.toLowerCase().startsWith(`${languageCode}-`));
    if (language !== 'en' && !matchingVoice) {
      setActiveTitle(null);
      setSpeechError(`No ${language === 'hi' ? 'Hindi' : 'Kannada'} speech voice is installed. Install that language's voice in your device speech settings, then reload.`);
      return;
    }

    utterance.voice = matchingVoice || voices.find((voice) => voice.default) || voices[0];
    utterance.lang = utterance.voice.lang;
    utterance.volume = 1;
    utterance.rate = 0.95;
    utterance.onend = () => setActiveTitle(null);
    utterance.onerror = (event) => {
      setActiveTitle(null);
      if (event.error !== 'canceled' && event.error !== 'interrupted') {
        setSpeechError('Voice playback could not start. Check your browser audio settings and try again.');
      }
    };
    speech.speak(utterance);
    speech.resume();
  }

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">Learn at your pace</p><h1>Financial Awareness</h1></div>
        <div className="awareness-voice-controls">
          <button type="button" className="primary-button" onClick={() => speak(localizedArticles.map(([title, text]) => `${title}. ${text}`).join('. '), 'all')} disabled={!speechSupported}>
            {activeTitle === 'all' ? 'Reading all tips…' : 'Listen to all tips'}
          </button>
          {activeTitle && <button type="button" className="secondary-button" onClick={stopSpeaking}>Stop</button>}
        </div>
      </div>
      {speechError && <p className="form-error" role="alert">{speechError}</p>}
      {!speechSupported && <p className="form-error" role="status">Voice playback is not supported by this browser. Try a current version of Chrome or Edge.</p>}
      <section className="awareness-grid">
        {localizedArticles.map(([title, text]) => (
          <article className="panel awareness-card" key={title}>
            <span className="awareness-icon">◎</span>
            <h2>{title}</h2>
            <p>{text}</p>
            <button
              type="button"
              className="secondary-button"
              onClick={() => activeTitle === title ? stopSpeaking() : speak(`${title}. ${text}`, title)}
              aria-pressed={activeTitle === title}
              disabled={!speechSupported}
            >
              {activeTitle === title ? 'Stop reading' : 'Listen'}
            </button>
          </article>
        ))}
      </section>
    </>
  );
}
