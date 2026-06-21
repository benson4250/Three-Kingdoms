// 征戰關卡選擇元件 (C:\Users\benson\Desktop\三國\src\components\Campaign.jsx)
import React, { useState } from 'react';
import { ArrowLeft, Swords, Lock, Scroll, Coins, Apple, Sparkles } from 'lucide-react';
import { CAMPAIGN_STAGES, HEROES_DB } from '../game/Data';

export default function Campaign({ gameState, onStartBattle, onBack }) {
  const { state } = gameState;
  const [selectedStageId, setSelectedStageId] = useState(1);

  const activeStage = CAMPAIGN_STAGES.find(s => s.id === selectedStageId) || CAMPAIGN_STAGES[0];

  const handleStart = () => {
    // 檢查是否有部署武將，沒有部署不能出征！
    if (state.formation.length === 0) {
      alert('請先在「校場佈陣」中上陣至少一位武將！');
      return;
    }
    onStartBattle(activeStage);
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 flex flex-col gap-6 select-none">
      
      {/* 頂部導航 */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <button onClick={onBack} className="btn-wood px-4 py-2 flex items-center gap-2 text-xs">
          <ArrowLeft size={14} /> 返回主城
        </button>
        <h2 className="text-2xl font-bold title-gold flex items-center gap-2">
          <Swords className="text-red-500" /> 征戰沙場 (Campaign)
        </h2>
        <div className="text-xs text-zinc-500">主線進度: 關卡 {state.campaignStage}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* 左側：關卡列表 */}
        <div className="glass-panel china-border p-6 bg-zinc-900/40 flex flex-col gap-3 max-h-[420px] overflow-y-auto">
          <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-2">征戰章節：群雄逐鹿</h3>
          
          {CAMPAIGN_STAGES.map(stage => {
            const isUnlocked = stage.id <= state.campaignStage;
            const isSelected = selectedStageId === stage.id;

            return (
              <button
                key={stage.id}
                onClick={() => isUnlocked && setSelectedStageId(stage.id)}
                disabled={!isUnlocked}
                className={`w-full p-4 rounded-lg border text-left flex items-center justify-between transition-all ${
                  isSelected 
                    ? 'bg-red-950/20 border-red-800 shadow-md shadow-red-950/30 scale-[1.02]' 
                    : isUnlocked 
                      ? 'bg-zinc-900 border-zinc-800 hover:border-zinc-750'
                      : 'bg-zinc-950/50 border-zinc-900 opacity-55 cursor-not-allowed'
                }`}
              >
                <div>
                  <div className="font-bold text-white text-sm flex items-center gap-1.5">
                    {stage.id}. {stage.name}
                    {stage.id < state.campaignStage && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-500 font-normal">已通關</span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500 mt-1">戰力評估: {stage.enemyPower}</div>
                </div>
                {!isUnlocked && <Lock size={14} className="text-zinc-600" />}
              </button>
            );
          })}
        </div>

        {/* 右側：選定關卡詳情與敵軍佈陣 */}
        <div className="glass-panel china-border p-6 bg-zinc-900/60 md:col-span-2 flex flex-col justify-between min-h-[380px]">
          <div>
            <div className="border-b border-zinc-850 pb-3">
              <h3 className="text-xl font-bold text-red-400 flex items-center gap-2">
                ⚔️ {activeStage.name}
              </h3>
              <p className="text-zinc-400 text-xs mt-2 leading-relaxed">{activeStage.desc}</p>
            </div>

            {/* 敵方陣容 */}
            <div className="my-6">
              <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-3">敵方守軍配置</h4>
              <div className="flex flex-wrap gap-4">
                {activeStage.enemies.map((enemy, index) => {
                  const dbHero = HEROES_DB[enemy.id];
                  if (!dbHero) return null;

                  return (
                    <div key={index} className="bg-zinc-950/80 rounded-lg border border-zinc-850 p-3 flex items-center gap-3 w-44">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border ${
                        dbHero.rarity === 'SSR' ? 'bg-amber-950/40 border-amber-500 text-amber-400' :
                        dbHero.rarity === 'SR' ? 'bg-purple-950/40 border-purple-500 text-purple-400' :
                        'bg-blue-950/40 border-blue-500 text-blue-400'
                      }`}>
                        {dbHero.name}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">{dbHero.name}</div>
                        <div className="text-[10px] text-zinc-500 mt-0.5">
                          Lv.{enemy.level} | {
                            dbHero.soldierType === 'infantry' ? '步兵' :
                            dbHero.soldierType === 'cavalry' ? '騎兵' :
                            dbHero.soldierType === 'shieldman' ? '盾兵' :
                            dbHero.soldierType === 'spearman' ? '槍兵' : '弓兵'
                          }
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 獎勵預覽 */}
            <div>
              <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-3">首通/通關獎勵</h4>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-1 text-xs">
                  <Coins size={14} className="text-amber-500" />
                  <span className="text-zinc-400">黃金:</span>
                  <span className="font-bold text-amber-400">+{activeStage.rewardGold}</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Apple size={14} className="text-emerald-500" />
                  <span className="text-zinc-400">糧草:</span>
                  <span className="font-bold text-emerald-400">+{activeStage.rewardFood}</span>
                </div>
                {activeStage.rewardScrolls > 0 && (
                  <div className="flex items-center gap-1 text-xs">
                    <Scroll size={14} className="text-purple-400" />
                    <span className="text-zinc-400">招募令:</span>
                    <span className="font-bold text-purple-400">+{activeStage.rewardScrolls}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 出征按鈕 */}
          <button
            onClick={handleStart}
            className="w-full py-3.5 btn-gold mt-6 flex items-center justify-center gap-2 text-base font-bold shadow-lg"
          >
            <Swords size={20} className="animate-pulse" />
            督師出征，攻打關卡！
          </button>

        </div>

      </div>

    </div>
  );
}
