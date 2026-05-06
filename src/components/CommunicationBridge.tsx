import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Loader2, Sparkles, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { AudioRecorder, transcribeAudio } from '../services/transcription';
import { generateVisualCards, type VisualCard, generateSpeech, playPCM } from '../services/ai';

export function CommunicationBridge() {
  const [isRecording, setIsRecording] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [micStatus, setMicStatus] = React.useState<'unknown' | 'ready' | 'blocked'>('unknown');
  const [cards, setCards] = React.useState<VisualCard[]>([]);
  const recorderRef = React.useRef<AudioRecorder>(new AudioRecorder());

  // Check mic permission on mount
  React.useEffect(() => {
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'microphone' as any }).then((status) => {
        setMicStatus(status.state === 'granted' ? 'ready' : status.state === 'denied' ? 'blocked' : 'unknown');
        status.onchange = () => {
          setMicStatus(status.state === 'granted' ? 'ready' : status.state === 'denied' ? 'blocked' : 'unknown');
        };
      });
    }
  }, []);

  const startRecording = async () => {
    try {
      await recorderRef.current.start();
      setIsRecording(true);
      setMicStatus('ready');
    } catch (err) {
      setMicStatus('blocked');
      console.error("Mic access failed", err);
    }
  };

  const stopRecording = async () => {
    setIsRecording(false);
    setIsProcessing(true);
    
    try {
      const audioBlob = await recorderRef.current.stop();
      const text = await transcribeAudio(audioBlob);
      
      if (text && text.trim().length > 1) {
        const generated = await generateVisualCards(text);
        const newCards: VisualCard[] = generated.map(c => ({
          id: Math.random().toString(36).substr(2, 9),
          text: c.text,
          imageUrl: c.imageUrl,
          timestamp: Date.now()
        }));
        setCards(prev => [...newCards, ...prev].slice(0, 20));
      }
    } catch (err) {
      console.error("Processing failed", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleButtonClick = async (text: string) => {
    // Basic speech for button feedback
    const base64Audio = await generateSpeech(text);
    if (base64Audio) playPCM(base64Audio);
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto px-4">
      {/* Mic Status Banner */}
      <AnimatePresence>
        {micStatus === 'blocked' && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="bg-red-50 text-red-600 p-4 rounded-3xl flex items-center gap-3 font-bold border-2 border-red-100"
          >
            <AlertCircle />
            <span>Microphone is blocked. Please fix this in browser settings to use See Mode.</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recording Control */}
      <div className="flex flex-col items-center gap-4 py-8 bg-white rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border-2 border-slate-50 relative overflow-hidden">
        {/* Sensory wave effect during recording */}
        {isRecording && (
          <motion.div 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 4, opacity: 0.1 }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute bg-orange-400 w-64 h-64 rounded-full pointer-events-none"
          />
        )}

        <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-700 z-10">
          <Sparkles className="text-orange-400" /> Listen & See
        </h2>
        <p className="text-slate-500 text-center max-w-xs px-4 font-medium z-10">
          Say something clearly. I'll transform your words into magic cards.
        </p>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isProcessing}
          className={`
            z-10 w-32 h-32 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300
            ${isRecording 
              ? 'bg-red-500 text-white' 
              : isProcessing 
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-orange-500 text-white ring-8 ring-orange-100'
            }
          `}
        >
          {isProcessing ? (
            <Loader2 className="animate-spin" size={48} />
          ) : isRecording ? (
            <div className="relative">
              <MicOff size={48} />
              <motion.div className="absolute inset-0 bg-white/20 rounded-full animate-ping" />
            </div>
          ) : (
            <Mic size={48} />
          )}
        </motion.button>
        
        <div className="flex items-center gap-2 z-10">
          {micStatus === 'ready' && <CheckCircle2 size={14} className="text-green-500" />}
          <span className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">
            {isRecording ? "Listening..." : isProcessing ? "Thinking..." : micStatus === 'ready' ? "Ready to hear you" : "Tap to start"}
          </span>
        </div>
      </div>
      
      {/* Visual Result Stream */}
      <div className="relative group">
        <div className="flex flex-wrap justify-center gap-4 pb-20">
          <AnimatePresence mode="popLayout">
            {cards.map((card) => (
              <motion.div
                key={card.id}
                layout
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="w-56 bg-white rounded-[2rem] p-4 shadow-xl border-2 border-slate-50 flex flex-col items-center gap-4 relative"
              >
                <div className="aspect-square w-full rounded-2xl overflow-hidden bg-slate-50">
                  <img 
                    src={card.imageUrl} 
                    alt={card.text} 
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span className="text-center font-bold text-slate-700 leading-tight text-lg">
                  {card.text}
                </span>

                {card.buttons && card.buttons.length > 0 && (
                  <div className="flex flex-wrap gap-2 justify-center w-full">
                    {card.buttons.map((btn, i) => (
                      <button
                        key={i}
                        onClick={() => handleButtonClick(btn)}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-slate-700 transition-colors"
                      >
                        {btn}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
