// 開局武將選擇元件 (C:\Users\benson\Desktop\三國\src\components\GeneralSelection.jsx)
import React, { useState } from 'react';
import { Shield, Swords, Heart, Sparkles, User, Sword } from 'lucide-react';
import { HEROES_DB } from '../game/Data';

export default function GeneralSelection({ onSelect }) {
  const [selectedId, setSelectedId] = useState('liubei');

  const candidates = [
    {
      id: 'liubei',
      title: '仁義之君',
      slogan: '「以德服人，匡扶漢室！」',
      heroInfo: HEROES_DB.liubei,
      color: 'border-emerald-500',
      glow: 'shadow-emerald-900/40',
      banner: 'bg-emerald-950/40'
    },
    {
      id: 'caocao',
      title: '亂世梟雄',
      slogan: '「寧我負人，休人負我！」',
      heroInfo: HEROES_DB.caocao,
      color: 'border-purple-500',
      glow: 'shadow-purple-900/40',
      banner: 'bg-purple-950/40'
    },
    {
      id: 'sunquan',
      title: '江東霸主',
      slogan: '「承父兄之志，據江東之險！」',
      heroInfo: HEROES_DB.sunquan,
      color: 'border-blue-500',
      glow: 'shadow-blue-900/40',
      banner: 'bg-blue-950/40'
    }
  ];

  const current = candidates.find(c => c.id === selectedId);

  return (
    <div className="min-height-screen flex flex-col items-center justify-center p-6 text-center select-none" style={{ minHeight: '90vh' }}>
      <div className="max-w-4xl w-full glass-panel china-border p-8 flex flex-col md:flex-row gap-8 items-stretch">
        
        {/* 左側選人清單 */}
        <div className="flex-1 flex flex-col justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold title-gold mb-2 flex items-center justify-center gap-2">
              <Sparkles className="text-yellow-400" />
              天下大亂，群雄並起
            </h1>
            <p className="text-gray-400 text-sm mb-6">主公，漢室衰微，黎民塗炭。請選擇您的志向與核心武將，舉兵逐鹿中原！</p>
            
            <div className="flex flex-col gap-4">
              {candidates.map(c => {
                const isSelected = selectedId === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`w-full text-left p-4 rounded-lg border transition-all duration-300 flex items-center justify-between ${
                      isSelected 
                        ? `bg-amber-950/30 border-amber-500 ${c.glow} scale-[1.02]` 
                        : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg border-2 ${
                        c.id === 'liubei' ? 'border-emerald-500 text-emerald-400 bg-emerald-950/40' :
                        c.id === 'caocao' ? 'border-purple-500 text-purple-400 bg-purple-950/40' :
                        'border-blue-500 text-blue-400 bg-blue-950/40'
                      }`}>
                        {c.heroInfo.name[0]}
                      </div>
                      <div>
                        <div className="font-bold text-lg text-white flex items-center gap-2">
                          {c.heroInfo.name} 
                          <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">SSR</span>
                        </div>
                        <div className="text-xs text-amber-500/80 font-semibold">{c.title}</div>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 italic">{c.heroInfo.faction}軍勢</span>
                  </button>
                );
              })}
            </div>
          </div>
          
          <button
            onClick={() => onSelect(selectedId)}
            className="w-full py-4 btn-gold text-lg flex items-center justify-center gap-2 font-bold shadow-lg"
          >
            <Sword size={20} />
            舉兵開局，起召天下！
          </button>
        </div>

        {/* 右側武將詳情 */}
        <div className="w-full md:w-96 bg-zinc-900/60 rounded-xl border border-zinc-800/80 p-6 flex flex-col justify-between china-border">
          {current && (
            <div className="flex flex-col h-full justify-between gap-4">
              <div className="text-center">
                <div className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center font-black text-4xl border-4 shadow-xl mb-4 ${
                  current.id === 'liubei' ? 'border-emerald-500 text-emerald-400 bg-emerald-950/30 glow-ssr' :
                  current.id === 'caocao' ? 'border-purple-500 text-purple-400 bg-purple-950/30 glow-ssr' :
                  'border-blue-500 text-blue-400 bg-blue-950/30 glow-ssr'
                }`}>
                  {current.heroInfo.name}
                </div>
                <div className="text-sm italic text-amber-400/90 mb-4">{current.slogan}</div>
                <p className="text-xs text-zinc-400 leading-relaxed bg-zinc-950/50 p-3 rounded-lg border border-zinc-800">
                  {current.heroInfo.description}
                </p>
              </div>

              {/* 武將屬性 */}
              <div className="grid grid-cols-3 gap-2 text-center my-2">
                <div className="bg-zinc-950/60 p-2 rounded border border-zinc-800/50">
                  <div className="text-xs text-zinc-500 flex items-center justify-center gap-1"><Heart size={12} className="text-red-500" /> 生命</div>
                  <div className="font-bold text-sm text-red-400">{current.heroInfo.hp}</div>
                </div>
                <div className="bg-zinc-950/60 p-2 rounded border border-zinc-800/50">
                  <div className="text-xs text-zinc-500 flex items-center justify-center gap-1"><Swords size={12} className="text-yellow-500" /> 武力</div>
                  <div className="font-bold text-sm text-yellow-400">{current.heroInfo.atk}</div>
                </div>
                <div className="bg-zinc-950/60 p-2 rounded border border-zinc-800/50">
                  <div className="text-xs text-zinc-500 flex items-center justify-center gap-1"><Shield size={12} className="text-blue-500" /> 防禦</div>
                  <div className="font-bold text-sm text-blue-400">{current.heroInfo.def}</div>
                </div>
              </div>

              {/* 兵種與技能 */}
              <div className="flex flex-col gap-3 text-left">
                <div className="flex items-center justify-between text-xs border-b border-zinc-800/50 pb-2">
                  <span className="text-zinc-500">統領兵種</span>
                  <span className="font-bold text-white px-2 py-0.5 rounded bg-zinc-800">
                    {current.heroInfo.soldierType === 'infantry' && '步兵'}
                    {current.heroInfo.soldierType === 'cavalry' && '騎兵'}
                    {current.heroInfo.soldierType === 'shieldman' && '盾兵'}
                    {current.heroInfo.soldierType === 'spearman' && '槍兵'}
                    {current.heroInfo.soldierType === 'archer' && '弓兵'}
                  </span>
                </div>
                <div className="bg-amber-950/10 border border-amber-900/30 p-3 rounded-lg">
                  <div className="text-xs font-bold text-amber-400 mb-1 flex items-center gap-1">
                    <Sparkles size={12} /> 專屬大招：{current.heroInfo.skill.name}
                  </div>
                  <div className="text-[11px] text-zinc-300 leading-normal">
                    {current.heroInfo.skill.desc}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
