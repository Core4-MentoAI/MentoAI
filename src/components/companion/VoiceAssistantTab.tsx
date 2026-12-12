import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, Mic, MicOff, Send } from 'lucide-react';
import { VOICE_EXAMPLES, VoiceLanguage } from '../../data/academicCompanionMock';

type VoiceState =
  | 'Ready to Listen'
  | 'Listening'
  | 'Converting Speech to Text'
  | 'Preparing Response'
  | 'Response Ready';

export const VoiceAssistantTab: React.FC = () => {
  const [language, setLanguage] = useState<VoiceLanguage>('English');
  const [voiceState, setVoiceState] = useState<VoiceState>('Ready to Listen');
  const [transcription, setTranscription] = useState('');
  const [response, setResponse] = useState('');
  const [routeHint, setRouteHint] = useState('');

  const examples = VOICE_EXAMPLES[language];

  const handleStartListening = () => {
    const sample = examples[0];
    setVoiceState('Listening');
    setResponse('');
    setTimeout(() => {
      setVoiceState('Converting Speech to Text');
      setTimeout(() => {
        setTranscription(sample.sampleQuestion);
        setVoiceState('Preparing Response');
        setTimeout(() => {
          setResponse(sample.sampleResponse);
          setRouteHint(sample.routeHint);
          setVoiceState('Response Ready');
        }, 650);
      }, 650);
    }, 850);
  };

  const handleSelectExample = (ex: (typeof examples)[number]) => {
    setTranscription(ex.sampleQuestion);
    setResponse(ex.sampleResponse);
    setRouteHint(ex.routeHint);
    setVoiceState('Response Ready');
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-500 dark:bg-white/10 dark:text-slate-300">
          Frontend UI Demonstration · No real speech recognition or TTS
        </span>
        <h3 className="font-display text-2xl font-bold">Talk to MentoAI</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Ask questions naturally using your voice and interact with MentoAI in your preferred
          language.
        </p>
      </div>

      {/* Language Selector */}
      <div className="flex items-center justify-center gap-2">
        <Globe className="h-4 w-4 text-[#007BA7]" />
        {(['English', 'Hindi', 'Odia'] as VoiceLanguage[]).map((lang) => (
          <button
            key={lang}
            type="button"
            onClick={() => {
              setLanguage(lang);
              setVoiceState('Ready to Listen');
              setTranscription('');
              setResponse('');
              setRouteHint('');
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors ${
              language === lang
                ? 'border-[#007BA7] bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                : 'border-slate-200 text-slate-600 dark:border-white/15 dark:text-slate-300'
            }`}
          >
            {lang}
          </button>
        ))}
      </div>

      {/* Microphone Stage */}
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center space-y-5 dark:border-white/10 dark:bg-[#111111]">
        <div className="relative flex items-center justify-center">
          {voiceState === 'Listening' && (
            <motion.span
              animate={{ scale: [1, 1.45, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              className="absolute h-24 w-24 rounded-full bg-[#FF4D8D]/40"
            />
          )}
          <button
            type="button"
            onClick={
              voiceState === 'Listening'
                ? () => setVoiceState('Ready to Listen')
                : handleStartListening
            }
            aria-label={voiceState === 'Listening' ? 'Stop Listening' : 'Start Listening'}
            className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 transition-all ${
              voiceState === 'Listening'
                ? 'border-[#FF4D8D] bg-[#FF4D8D] text-white shadow-[0_0_30px_rgba(255,77,141,0.6)]'
                : 'border-[#007BA7] bg-[#111D26] text-white hover:bg-[#007BA7]'
            }`}
          >
            {voiceState === 'Listening' ? (
              <MicOff className="h-7 w-7" />
            ) : (
              <Mic className="h-7 w-7 text-[#FF4D8D]" />
            )}
          </button>
        </div>

        <p className="text-xs font-semibold text-[#007BA7] dark:text-[#00A8E8]">{voiceState}</p>

        {/* Editable Transcription + Text Fallback */}
        <div className="text-left space-y-2">
          <label className="block text-xs font-semibold">
            Recognized Text (editable) / Text Fallback
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={transcription}
              onChange={(e) => setTranscription(e.target.value)}
              placeholder={`Try a sample ${language} question or type here...`}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-white/15 dark:bg-white/5"
            />
            <button
              type="button"
              onClick={() => {
                if (!transcription.trim()) return;
                setResponse(
                  `Sample response in ${language}: "${transcription}" — check the relevant MentoAI tab for structured details.`
                );
                setRouteHint('Study Assistant');
                setVoiceState('Response Ready');
              }}
              className="btn-midnight-cerulean px-4 py-2 text-xs"
            >
              <Send className="h-3.5 w-3.5 text-[#FF4D8D]" />
              Ask
            </button>
          </div>
        </div>

        {/* Assistant Response */}
        {response && (
          <div className="rounded-2xl border border-[#007BA7]/30 bg-[#007BA7]/5 p-4 text-left space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#007BA7] dark:text-[#38BDF8]">
                MentoAI Sample Response ({language})
              </span>
              {routeHint && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                  Suggested section: {routeHint}
                </span>
              )}
            </div>
            <p className="leading-relaxed text-slate-700 dark:text-slate-200">{response}</p>
          </div>
        )}
      </div>

      {/* Multilingual Quick Examples */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-500">
          Predefined {language} Examples (Click to Preview)
        </p>
        <div className="flex flex-wrap gap-2">
          {examples.map((ex) => (
            <button
              key={ex.sampleQuestion}
              type="button"
              onClick={() => handleSelectExample(ex)}
              className="btn-secondary-clean px-3.5 py-1.5 text-xs"
            >
              <span className="text-[#FF4D8D] font-semibold">{ex.label}:</span>{' '}
              {ex.sampleQuestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
