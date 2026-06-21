// 兵營與兵種升級元件 (C:\Users\benson\Desktop\三國\src\components\Barracks.jsx)
import React, { useState } from 'react';
import { ArrowLeft, Coins, Apple, Shield, ChevronUp, Swords, Heart } from 'lucide-react';
import { SOLDIER_TYPES } from '../game/Data';

export default function Barracks({ gameState, upgradeBarracks, onBack }) {
  const { state } = gameState;
  const [selectedSoldier, setSelectedSoldier] = useState('infantry');

  const currentLvl = state.barracksLevels[selectedSoldier] || 1;
  const costGold = currentLvl * 1500;
  const costFood = currentLvl * 1200;

  const currentInfo = SOLDIER_TYPES[selectedSoldier];

  // 計算當前與下級屬性
  const getStats = (level) => {
    const mult = 1 + (level - 1) * 0.08;
    return {
      hp: Math.round(currentInfo.hp * mult),
      atk: Math.round(currentInfo.atk * mult),
      def: Math.round(currentInfo.def * mult)
    };
  };

  const currentStats = getStats(currentLvl);
  const nextStats = getStats(currentLvl + 1);

  const canUpgrade = state.gold >= costGold && state.food >= costFood;

  return (
    <div className="w-full max-w-5xl mx-auto p-4 flex flex-col gap-6 select-none">
      
      {/* 頂部導航與資源 */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <button onClick={onBack} className="btn-wood px-4 py-2 flex items-center gap-2 text-xs">
          <ArrowLeft size={14} /> 返回主城
        </button>
        <h2 className="text-2xl font-bold title-gold flex items-center gap-2">
          <Shield className="text-yellow-500" /> 軍備大營與兵營
        </h2>
        <div className="flex items-center gap-4 bg-zinc-950/80 px-4 py-2 rounded-lg border border-zinc-800">
          <div className="flex items-center gap-1.5 text-xs">
            <Coins size={14} className="text-amber-400" />
            <span className="text-zinc-400">黃金:</span>
            <span className="font-bold text-amber-400">{state.gold.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs border-l border-zinc-800 pl-4">
            <Apple size={14} className="text-emerald-400" />
            <span className="text-zinc-400">糧草:</span>
            <span className="font-bold text-emerald-400">{state.food.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* 左側：兵種選擇清單 */}
        <div className="glass-panel china-border p-6 bg-zinc-900/40 flex flex-col gap-3">
          <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-2">兵種選擇</h3>
          
          {Object.keys(SOLDIER_TYPES).map(key => {
            const level = state.barracksLevels[key] || 1;
            const item = SOLDIER_TYPES[key];
            const isSelected = selectedSoldier === key;

            return (
              <button
                key={key}
                onClick={() => setSelectedSoldier(key)}
                className={`w-full p-4 rounded-lg border text-left flex items-center justify-between transition-all ${
                  isSelected 
                    ? 'bg-amber-950/20 border-amber-500 shadow-md shadow-amber-950/30 scale-[1.02]' 
                    : 'bg-zinc-900 border-zinc-800 hover:border-zinc-750'
                }`}
              >
                <div>
                  <div className="font-bold text-white text-base">{item.name}</div>
                  <div className="text-xs text-zinc-500 mt-1">{item.description.substring(0, 15)}...</div>
                </div>
                <div className="text-xs px-2.5 py-1 rounded bg-zinc-950 border border-zinc-800 font-bold text-yellow-400">
                  Lv. {level}
                </div>
              </button>
            );
          })}
        </div>

        {/* 右側：兵種詳情與訓練升級 */}
        <div className="glass-panel china-border p-6 bg-zinc-900/60 md:col-span-2 flex flex-col justify-between gap-6">
          <div>
            <div className="flex justify-between items-center border-b border-zinc-850 pb-3">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  ⚔️ {currentInfo.name}訓練所
                </h3>
                <p className="text-zinc-500 text-xs mt-1">{currentInfo.description}</p>
              </div>
              <div className="text-right">
                <span className="text-xs text-zinc-500">訓練所等級</span>
                <div className="text-2xl font-black text-amber-400">Lv. {currentLvl}</div>
              </div>
            </div>

            {/* 屬性增益對比 */}
            <div className="grid grid-cols-3 gap-4 my-6">
              <div className="bg-zinc-950/60 p-4 rounded-lg border border-zinc-850 text-center">
                <Heart className="text-red-500 mx-auto mb-2" size={20} />
                <div className="text-xs text-zinc-500">生命值</div>
                <div className="font-bold text-base text-zinc-200 mt-1">{currentStats.hp}</div>
                <div className="text-xs text-yellow-500 mt-0.5">升級後: {nextStats.hp}</div>
              </div>

              <div className="bg-zinc-950/60 p-4 rounded-lg border border-zinc-850 text-center">
                <Swords className="text-yellow-500 mx-auto mb-2" size={20} />
                <div className="text-xs text-zinc-500">攻擊力</div>
                <div className="font-bold text-base text-zinc-200 mt-1">{currentStats.atk}</div>
                <div className="text-xs text-yellow-500 mt-0.5">升級後: {nextStats.atk}</div>
              </div>

              <div className="bg-zinc-950/60 p-4 rounded-lg border border-zinc-850 text-center">
                <Shield className="text-blue-500 mx-auto mb-2" size={20} />
                <div className="text-xs text-zinc-500">防禦力</div>
                <div className="font-bold text-base text-zinc-200 mt-1">{currentStats.def}</div>
                <div className="text-xs text-yellow-500 mt-0.5">升級後: {nextStats.def}</div>
              </div>
            </div>

            {/* 兵種相克說明 */}
            <div className="bg-zinc-950/50 p-4 rounded-lg border border-zinc-850">
              <h4 className="text-xs font-bold text-yellow-400/90 mb-2 uppercase tracking-wide">⚔️ 兵種相克提示</h4>
              <ul className="text-xs text-zinc-400 space-y-1.5 list-disc list-inside">
                {selectedSoldier === 'spearman' && (
                  <>
                    <li>剋制 <span className="text-yellow-500 font-bold">騎兵</span>，造成 1.6 倍傷害。</li>
                    <li>略微被 <span className="text-blue-500 font-bold">盾兵</span> 壓制，僅造成 0.8 倍傷害。</li>
                  </>
                )}
                {selectedSoldier === 'cavalry' && (
                  <>
                    <li>剋制 <span className="text-purple-500 font-bold">弓兵</span> 與 <span className="text-green-500 font-bold">步兵</span>，造成 1.3 ~ 1.6 倍傷害。</li>
                    <li>被 <span className="text-red-500 font-bold">槍兵</span> 完剋，衝鋒會被槍兵格擋，傷害僅 0.6 倍。</li>
                  </>
                )}
                {selectedSoldier === 'archer' && (
                  <>
                    <li>遠程火力。剋制 <span className="text-green-500 font-bold">步兵</span> 與 <span className="text-red-500 font-bold">槍兵</span>，造成 1.3 倍傷害。</li>
                    <li>對 <span className="text-blue-500 font-bold">盾兵</span> 的重盾收效甚微，僅能造成 0.4 倍傷害。</li>
                  </>
                )}
                {selectedSoldier === 'shieldman' && (
                  <>
                    <li>高防盾牆。剋制 <span className="text-purple-500 font-bold">弓兵</span>，格擋 60% 遠程箭矢傷害。</li>
                    <li>移動速度較慢，需與步兵、騎兵配合掩護。</li>
                  </>
                )}
                {selectedSoldier === 'infantry' && (
                  <>
                    <li>萬用步卒。剋制 <span className="text-red-500 font-bold">槍兵</span> 與 <span className="text-blue-500 font-bold">盾兵</span>，造成 1.2 倍傷害。</li>
                    <li>懼怕 <span className="text-yellow-500 font-bold">騎兵</span> 踐踏與衝鋒。</li>
                  </>
                )}
              </ul>
            </div>
          </div>

          {/* 升級操作 */}
          <div className="border-t border-zinc-850 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-zinc-400">
              訓練升級消耗：
              <span className={`font-semibold ml-1 ${state.gold >= costGold ? 'text-amber-500' : 'text-red-500'}`}>
                黃金 {costGold.toLocaleString()}
              </span>
              <span className="mx-2">|</span>
              <span className={`font-semibold ${state.food >= costFood ? 'text-emerald-500' : 'text-red-500'}`}>
                糧草 {costFood.toLocaleString()}
              </span>
            </div>

            <button
              onClick={() => {
                const res = upgradeBarracks(selectedSoldier);
                if (res.success) {
                  alert(`升級成功！我軍【${currentInfo.name}】的屬性得到了加強！`);
                } else {
                  alert(`升級失敗：${res.reason}`);
                }
              }}
              disabled={!canUpgrade}
              className="w-full sm:w-auto px-6 py-2.5 btn-gold flex items-center justify-center gap-1.5 font-bold"
            >
              <ChevronUp size={16} /> 訓練加強士兵
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
