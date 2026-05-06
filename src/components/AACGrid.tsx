import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Play, ChevronRight, ChevronLeft } from 'lucide-react';
import { DEFAULT_AAC_ITEMS, AAC_CATEGORIES } from '../constants';
import { generateSpeech, playPCM } from '../services/ai';

export function AACGrid() {
  const [speakingId, setSpeakingId] = React.useState<string | null>(null);
  const [activeCategory, setActiveCategory] = React.useState('essentials');

  const handleSpeakItem = async (item: typeof DEFAULT_AAC_ITEMS[0]) => {
    setSpeakingId(item.id);
    try {
      const base64Audio = await generateSpeech(item.label);
      if (base64Audio) {
        await playPCM(base64Audio);
      }
    } catch (error: any) {
      if (error.message === "QUOTA_EXCEEDED") {
        alert("The server is currently busy. Please wait a moment and try again.");
      } else {
        console.error("Playback failed:", error);
      }
    } finally {
      setSpeakingId(null);
    }
  };

  const filteredItems = DEFAULT_AAC_ITEMS.filter(i => i.category === activeCategory);

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Category Tabs */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar py-2 px-2">
        {AAC_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`
              px-8 py-4 rounded-[2rem] font-bold transition-all whitespace-nowrap text-lg
              ${activeCategory === cat.id 
                ? 'bg-slate-900 text-white shadow-xl scale-105' 
                : 'bg-white text-slate-500 border-2 border-slate-100 hover:border-slate-200'}
            `}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isSpeaking = speakingId === item.id;
            return (
              <motion.button
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => handleSpeakItem(item)}
                disabled={speakingId !== null}
                className={`
                  relative flex flex-col items-center justify-center gap-4 
                  p-8 rounded-[3rem] border-4 touch-card
                  transition-all duration-300 shadow-sm
                  ${item.color}
                  ${isSpeaking ? 'ring-8 ring-offset-4 ring-current opacity-80' : 'hover:shadow-2xl'}
                `}
              >
                <Icon size={64} strokeWidth={2.5} />
                <span className="font-extrabold text-xl pointer-events-none">{item.label}</span>
                
                {isSpeaking && (
                  <motion.div 
                    layoutId="active-glow"
                    className="absolute inset-0 bg-white/20 rounded-[2.8rem] animate-pulse"
                  />
                )}
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
