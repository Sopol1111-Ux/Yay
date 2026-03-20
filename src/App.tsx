/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, ReactNode, useCallback } from 'react';
import { 
  Settings, 
  Users, 
  Code, 
  Download, 
  Sparkles, 
  Gamepad2, 
  Shield, 
  Sword, 
  Clock, 
  Maximize, 
  EyeOff, 
  Zap, 
  ChevronRight,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AddonConfig, DEFAULT_CONFIG } from './types';
import { generateCreativeMechanics, generateManifest, generateFunctions } from './services/geminiService';

export default function App() {
  const [config, setConfig] = useState<AddonConfig>(DEFAULT_CONFIG);
  const [activeTab, setActiveTab] = useState<'rules' | 'roles' | 'preview'>('rules');
  const [theme, setTheme] = useState('Classic');
  const [suggestions, setSuggestions] = useState<{ name: string; description: string }[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const handleGenerateSuggestions = async () => {
    setLoadingSuggestions(true);
    const result = await generateCreativeMechanics(theme);
    setSuggestions(result);
    setLoadingSuggestions(false);
  };

  const updateRules = useCallback((key: keyof typeof config.rules, value: any) => {
    setConfig(prev => ({
      ...prev,
      rules: { ...prev.rules, [key]: value }
    }));
  }, []);

  return (
    <div className="min-h-screen bg-[#1e1e1e] text-[#e0e0e0] font-sans selection:bg-[#3e8e41] selection:text-white">
      {/* Header */}
      <header className="border-b border-[#333] bg-[#252525] p-6 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#3e8e41] rounded-lg flex items-center justify-center shadow-[0_4px_0_#2d6a30]">
              <Gamepad2 className="text-white w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Hide & Seek <span className="text-[#3e8e41]">Add-on Creator</span></h1>
              <p className="text-sm text-[#888]">Minecraft Bedrock Edition Tool</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setActiveTab('preview')}
              className="flex items-center gap-2 px-4 py-2 bg-[#333] hover:bg-[#444] rounded-md transition-colors font-medium text-sm border border-[#444]"
            >
              <Code size={18} />
              Preview Code
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-[#3e8e41] hover:bg-[#4caf50] text-white rounded-md transition-all shadow-[0_4px_0_#2d6a30] active:translate-y-1 active:shadow-none font-bold text-sm">
              <Download size={18} />
              Export .mcaddon
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <nav className="lg:col-span-3 space-y-2">
          <NavButton 
            active={activeTab === 'rules'} 
            onClick={() => setActiveTab('rules')} 
            icon={<Settings size={20} />} 
            label="Game Rules" 
            description="Timers & Boundaries"
          />
          <NavButton 
            active={activeTab === 'roles'} 
            onClick={() => setActiveTab('roles')} 
            icon={<Users size={20} />} 
            label="Player Roles" 
            description="Abilities & Items"
          />
          <NavButton 
            active={activeTab === 'preview'} 
            onClick={() => setActiveTab('preview')} 
            icon={<Code size={20} />} 
            label="Export Preview" 
            description="Manifest & Functions"
          />

          <div className="mt-8 p-4 bg-[#252525] rounded-xl border border-[#333]">
            <div className="flex items-center gap-2 mb-3 text-[#3e8e41]">
              <Sparkles size={18} />
              <h3 className="font-bold text-sm uppercase tracking-wider">AI Assistant</h3>
            </div>
            <p className="text-xs text-[#888] mb-4 leading-relaxed">
              Let Gemini suggest creative mechanics based on your theme.
            </p>
            <input 
              type="text" 
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="e.g. Haunted Forest"
              className="w-full bg-[#1a1a1a] border border-[#333] rounded-md px-3 py-2 text-sm mb-3 focus:outline-none focus:border-[#3e8e41] transition-colors"
            />
            <button 
              onClick={handleGenerateSuggestions}
              disabled={loadingSuggestions}
              className="w-full py-2 bg-[#3e8e41]/10 hover:bg-[#3e8e41]/20 text-[#3e8e41] border border-[#3e8e41]/30 rounded-md text-xs font-bold transition-all disabled:opacity-50"
            >
              {loadingSuggestions ? 'Generating...' : 'Get Creative Ideas'}
            </button>

            {suggestions.length > 0 && (
              <div className="mt-4 space-y-3">
                {suggestions.map((s, i) => (
                  <div key={i} className="p-2 bg-[#1a1a1a] rounded border border-[#333] text-xs">
                    <div className="font-bold text-[#3e8e41] mb-1">{s.name}</div>
                    <div className="text-[#aaa] leading-tight">{s.description}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Content Area */}
        <div className="lg:col-span-9">
          <AnimatePresence mode="wait">
            {activeTab === 'rules' && (
              <motion.div 
                key="rules"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <SectionHeader title="Game Rules" icon={<Settings className="text-[#3e8e41]" />} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <ConfigCard 
                    icon={<Clock className="text-blue-400" />}
                    title="Seeker Wait Time"
                    description="Seconds seekers must wait before starting."
                  >
                    <div className="flex items-center gap-4">
                      <input 
                        type="range" min="5" max="120" step="5"
                        value={config.rules.seekerWaitTime}
                        onChange={(e) => updateRules('seekerWaitTime', parseInt(e.target.value))}
                        className="flex-1 accent-[#3e8e41]"
                      />
                      <span className="font-mono text-xl text-white w-12">{config.rules.seekerWaitTime}s</span>
                    </div>
                  </ConfigCard>

                  <ConfigCard 
                    icon={<Clock className="text-purple-400" />}
                    title="Game Duration"
                    description="Total match time in minutes."
                  >
                    <div className="flex items-center gap-4">
                      <input 
                        type="range" min="2" max="30" step="1"
                        value={config.rules.gameDuration}
                        onChange={(e) => updateRules('gameDuration', parseInt(e.target.value))}
                        className="flex-1 accent-[#3e8e41]"
                      />
                      <span className="font-mono text-xl text-white w-12">{config.rules.gameDuration}m</span>
                    </div>
                  </ConfigCard>

                  <ConfigCard 
                    icon={<Shield className="text-emerald-400" />}
                    title="Hider Lives"
                    description="Number of times a hider can be hit."
                  >
                    <div className="flex items-center gap-4">
                      <input 
                        type="range" min="1" max="10" step="1"
                        value={config.rules.hiderLives}
                        onChange={(e) => updateRules('hiderLives', parseInt(e.target.value))}
                        className="flex-1 accent-[#3e8e41]"
                      />
                      <span className="font-mono text-xl text-white w-12">{config.rules.hiderLives}</span>
                    </div>
                  </ConfigCard>

                  <ConfigCard 
                    icon={<Sword className="text-red-400" />}
                    title="Combat Radius"
                    description="Distance for proximity-based tag (blocks)."
                  >
                    <div className="flex items-center gap-4">
                      <input 
                        type="range" min="1" max="5" step="0.5"
                        value={config.rules.combatRadius}
                        onChange={(e) => updateRules('combatRadius', parseFloat(e.target.value))}
                        className="flex-1 accent-[#3e8e41]"
                      />
                      <span className="font-mono text-xl text-white w-12">{config.rules.combatRadius}</span>
                    </div>
                  </ConfigCard>

                  <ConfigCard 
                    icon={<Info className="text-yellow-400" />}
                    title="Sound Radius"
                    description="Distance for proximity warning sound."
                  >
                    <div className="flex items-center gap-4">
                      <input 
                        type="range" min="5" max="30" step="1"
                        value={config.rules.proximitySoundRadius}
                        onChange={(e) => updateRules('proximitySoundRadius', parseInt(e.target.value))}
                        className="flex-1 accent-[#3e8e41]"
                      />
                      <span className="font-mono text-xl text-white w-12">{config.rules.proximitySoundRadius}</span>
                    </div>
                  </ConfigCard>
                </div>
              </motion.div>
            )}

            {activeTab === 'roles' && (
              <motion.div 
                key="roles"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <SectionHeader title="Player Roles" icon={<Users className="text-[#3e8e41]" />} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Hider Role */}
                  <div className="bg-[#252525] rounded-2xl border border-[#333] overflow-hidden">
                    <div className="bg-[#3e8e41]/10 p-6 border-b border-[#333] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Shield className="text-[#3e8e41]" />
                        <h3 className="text-xl font-bold text-white">Hider</h3>
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest text-[#3e8e41]">Defensive</span>
                    </div>
                    <div className="p-6 space-y-6">
                      <div>
                        <label className="text-xs font-bold text-[#888] uppercase mb-2 block">Abilities</label>
                        <div className="flex flex-wrap gap-2">
                          {config.hider.abilities.map((a, i) => (
                            <span key={i} className="px-3 py-1 bg-[#1a1a1a] border border-[#333] rounded-full text-xs text-[#ccc]">{a}</span>
                          ))}
                          <button className="px-3 py-1 border border-dashed border-[#444] rounded-full text-xs text-[#666] hover:border-[#3e8e41] hover:text-[#3e8e41] transition-colors">+ Add</button>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-[#888] uppercase mb-2 block">Starting Items</label>
                        <div className="space-y-2">
                          {config.hider.items.map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-2 bg-[#1a1a1a] rounded border border-[#333] text-sm">
                              <span>{item}</span>
                              <button className="text-red-400/50 hover:text-red-400">×</button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Seeker Role */}
                  <div className="bg-[#252525] rounded-2xl border border-[#333] overflow-hidden">
                    <div className="bg-red-500/10 p-6 border-b border-[#333] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Sword className="text-red-500" />
                        <h3 className="text-xl font-bold text-white">Seeker</h3>
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest text-red-500">Offensive</span>
                    </div>
                    <div className="p-6 space-y-6">
                      <div>
                        <label className="text-xs font-bold text-[#888] uppercase mb-2 block">Abilities</label>
                        <div className="flex flex-wrap gap-2">
                          {config.seeker.abilities.map((a, i) => (
                            <span key={i} className="px-3 py-1 bg-[#1a1a1a] border border-[#333] rounded-full text-xs text-[#ccc]">{a}</span>
                          ))}
                          <button className="px-3 py-1 border border-dashed border-[#444] rounded-full text-xs text-[#666] hover:border-red-500 hover:text-red-500 transition-colors">+ Add</button>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-[#888] uppercase mb-2 block">Starting Items</label>
                        <div className="space-y-2">
                          {config.seeker.items.map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-2 bg-[#1a1a1a] rounded border border-[#333] text-sm">
                              <span>{item}</span>
                              <button className="text-red-400/50 hover:text-red-400">×</button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'preview' && (
              <motion.div 
                key="preview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <SectionHeader title="Export Preview" icon={<Code className="text-[#3e8e41]" />} />
                
                <div className="grid grid-cols-1 gap-6">
                  <div className="bg-[#1a1a1a] rounded-xl border border-[#333] overflow-hidden">
                    <div className="bg-[#252525] px-4 py-2 border-b border-[#333] flex items-center justify-between">
                      <span className="text-xs font-mono text-[#888]">manifest.json</span>
                      <button className="text-[#3e8e41] text-xs hover:underline">Copy</button>
                    </div>
                    <pre className="p-6 text-sm font-mono text-[#3e8e41] overflow-x-auto">
                      {generateManifest(config.name, config.description)}
                    </pre>
                  </div>

                  <div className="bg-[#1a1a1a] rounded-xl border border-[#333] overflow-hidden">
                    <div className="bg-[#252525] px-4 py-2 border-b border-[#333] flex items-center justify-between">
                      <span className="text-xs font-mono text-[#888]">functions/game_logic.mcfunction</span>
                      <button className="text-[#3e8e41] text-xs hover:underline">Copy</button>
                    </div>
                    <pre className="p-6 text-sm font-mono text-[#aaa] overflow-x-auto">
                      {generateFunctions(config.rules)}
                    </pre>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="max-w-7xl mx-auto p-8 border-t border-[#333] mt-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 text-[#666]">
            <Info size={20} />
            <p className="text-sm">This tool generates standard Minecraft Bedrock Edition behavior pack structures.</p>
          </div>
          <div className="flex gap-6 text-[#666] text-sm">
            <a href="#" className="hover:text-[#3e8e41] transition-colors">Documentation</a>
            <a href="#" className="hover:text-[#3e8e41] transition-colors">Support</a>
            <a href="#" className="hover:text-[#3e8e41] transition-colors">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function NavButton({ active, onClick, icon, label, description }: { active: boolean, onClick: () => void, icon: ReactNode, label: string, description: string }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all border ${
        active 
          ? 'bg-[#3e8e41]/10 border-[#3e8e41]/50 text-white' 
          : 'bg-transparent border-transparent text-[#888] hover:bg-[#252525] hover:text-[#ccc]'
      }`}
    >
      <div className={`${active ? 'text-[#3e8e41]' : 'text-[#666]'}`}>
        {icon}
      </div>
      <div className="text-left">
        <div className="font-bold text-sm leading-none mb-1">{label}</div>
        <div className="text-[10px] uppercase tracking-wider opacity-60">{description}</div>
      </div>
      {active && <ChevronRight size={16} className="ml-auto text-[#3e8e41]" />}
    </button>
  );
}

function SectionHeader({ title, icon }: { title: string, icon: ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-2">
      <div className="p-2 bg-[#252525] rounded-lg border border-[#333]">
        {icon}
      </div>
      <h2 className="text-3xl font-bold text-white tracking-tight">{title}</h2>
    </div>
  );
}

function ConfigCard({ icon, title, description, children }: { icon: ReactNode, title: string, description: string, children: ReactNode }) {
  return (
    <div className="bg-[#252525] p-6 rounded-2xl border border-[#333] space-y-4 hover:border-[#444] transition-colors">
      <div className="flex items-start gap-4">
        <div className="p-2 bg-[#1a1a1a] rounded-lg border border-[#333]">
          {icon}
        </div>
        <div>
          <h3 className="font-bold text-white leading-none mb-1">{title}</h3>
          <p className="text-xs text-[#888]">{description}</p>
        </div>
      </div>
      <div className="pt-2">
        {children}
      </div>
    </div>
  );
}

function Toggle({ icon, label, checked, onChange }: { icon: ReactNode, label: string, checked: boolean, onChange: (v: boolean) => void }) {
  return (
    <button 
      onClick={() => onChange(!checked)}
      className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
        checked 
          ? 'bg-[#3e8e41]/5 border-[#3e8e41]/30 text-white' 
          : 'bg-[#252525] border-[#333] text-[#888]'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={checked ? 'text-[#3e8e41]' : 'text-[#666]'}>{icon}</div>
        <span className="font-bold text-sm">{label}</span>
      </div>
      <div className={`w-10 h-5 rounded-full relative transition-colors ${checked ? 'bg-[#3e8e41]' : 'bg-[#444]'}`}>
        <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${checked ? 'left-6' : 'left-1'}`} />
      </div>
    </button>
  );
}
