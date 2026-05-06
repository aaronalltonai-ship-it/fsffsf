/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, Eye, Settings2, Sparkles } from 'lucide-react';
import { AACGrid } from './components/AACGrid';
import { CommunicationBridge } from './components/CommunicationBridge';

type Tab = 'speak' | 'see';

export default function App() {
  const [activeTab, setActiveTab] = React.useState<Tab>('speak');

  return (
    <div className="min-h-screen bg-[#FDFCF9] font-sans selection:bg-orange-100 pb-20">
      {/* Dynamic Header */}
      <header className="px-6 py-8 flex items-center justify-between pointer-events-none sticky top-0 bg-[#FDFCF9]/80 backdrop-blur-xl z-50">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-200">
            <Sparkles className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">VisualBridge</h1>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-none">AI Communication Helper</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'speak' ? (
            <motion.section
              key="speak"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="px-2"
            >
              <div className="px-6 mb-2">
                <h2 className="text-3xl font-bold text-slate-800">I want to say...</h2>
                <p className="text-slate-500 font-medium">Tap a picture to speak for you</p>
              </div>
              <AACGrid />
            </motion.section>
          ) : (
            <motion.section
              key="see"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <CommunicationBridge />
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Bottom Navigation */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-sm h-20 bg-slate-900 rounded-[2.5rem] shadow-2xl flex items-center px-2 py-2 group z-50">
        <button
          onClick={() => setActiveTab('speak')}
          className={`
            flex-1 h-full rounded-[2rem] flex flex-col items-center justify-center gap-1 transition-all duration-300
            ${activeTab === 'speak' ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}
          `}
        >
          <MessageCircle size={24} />
          <span className="text-[10px] font-bold uppercase tracking-widest">My Voice</span>
        </button>
        
        <button
          onClick={() => setActiveTab('see')}
          className={`
            flex-1 h-full rounded-[2rem] flex flex-col items-center justify-center gap-1 transition-all duration-300
            ${activeTab === 'see' ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}
          `}
        >
          <Eye size={24} />
          <span className="text-[10px] font-bold uppercase tracking-widest">See Mode</span>
        </button>
      </nav>

      {/* Aesthetic Background Accents */}
      <div className="fixed top-[15%] left-0 -translate-x-1/2 w-64 h-64 bg-orange-100 rounded-full blur-[100px] pointer-events-none opacity-50" />
      <div className="fixed bottom-[10%] right-0 translate-x-1/2 w-96 h-96 bg-blue-100 rounded-full blur-[120px] pointer-events-none opacity-40" />
    </div>
  );
}
