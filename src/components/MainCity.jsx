// 主城經營模擬畫面 (C:\Users\benson\Desktop\三國\src\components\MainCity.jsx)
import React, { useState, useEffect } from 'react';
import { Shield, Coins, Apple, Scroll, ChevronUp, Users, Sword, Home, Award } from 'lucide-react';

export default function MainCity({ gameState, goldRate, foodRate, storageCap, getPendingIncome, claimIdleIncome, upgradePalace, onNavigate }) {
  const [pending, setPending] = useState({ gold: 0, food: 0 });

  // 定期刷新放置收益顯示
  useEffect(() => {
    const updatePending = () => {
      setPending(getPendingIncome());
    };
    updatePending();
    const interval = setInterval(updatePending, 1000);
    return () => clearInterval(interval);
  }, [gameState.lastHarvest, gameState.palaceLevel]);

  const { state } = gameState;
  const upgradeGoldCost = state.palaceLevel * 4000;
  const upgradeFoodCost = state.palaceLevel * 3000;

  const canUpgrade = state.gold >= upgradeGoldCost && state.food >= upgradeFoodCost;

  const handleHarvest = () => {
    const res = claimIdleIncome();
    if (res.success) {
      alert(`成功收穫離線收益！獲得黃金 +${res.gold}，糧草 +${res.food}`);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 flex flex-col gap-6 select-none">
      
      {/* 頂部資源看板 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel china-border p-4 flex items-center justify-between bg-zinc-950/40">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500 border border-amber-500/20">
              <Coins size={20} />
            </div>
            <div>
              <div className="text-xs text-zinc-500">國庫黃金</div>
              <div className="text-lg font-bold text-amber-400">{state.gold.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div className="glass-panel china-border p-4 flex items-center justify-between bg-zinc-950/40">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500 border border-emerald-500/20">
              <Apple size={20} />
            </div>
            <div>
              <div className="text-xs text-zinc-500">軍屯糧草</div>
              <div className="text-lg font-bold text-emerald-400">{state.food.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div className="glass-panel china-border p-4 flex items-center justify-between bg-zinc-950/40">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg text-purple-500 border border-purple-500/20">
              <Scroll size={20} />
            </div>
            <div>
              <div className="text-xs text-zinc-500">招募令</div>
              <div className="text-lg font-bold text-purple-400">{state.scrolls}</div>
            </div>
          </div>
        </div>

        <div className="glass-panel china-border p-4 flex items-center justify-between bg-zinc-950/40">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-500/10 rounded-lg text-yellow-500 border border-yellow-500/20">
              <Home size={20} />
            </div>
            <div>
              <div className="text-xs text-zinc-500">府衙等級</div>
              <div className="text-lg font-bold text-yellow-400">Lv. {state.palaceLevel}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 中部：府衙大殿與掛機收益 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* 府衙升級 */}
        <div className="md:col-span-2 glass-panel china-border p-6 flex flex-col justify-between gap-6 bg-gradient-to-br from-zinc-900/60 to-zinc-950/80">
          <div>
            <h2 className="text-xl font-bold title-gold mb-2 flex items-center gap-2">
              <Home size={22} className="text-yellow-500" />
              主城府衙大殿
            </h2>
            <p className="text-zinc-400 text-xs leading-relaxed">
              府衙是領地的核心建築。升級府衙能提升資源 passive 產出效率與最大容量儲存。
            </p>
            <div className="grid grid-cols-2 gap-4 mt-4 bg-zinc-950/50 p-4 rounded-lg border border-zinc-800/80">
              <div>
                <div className="text-xs text-zinc-500">當前產出效率</div>
                <div className="text-sm font-semibold text-zinc-300 mt-1">黃金: +{goldRate}/分 (+1/秒)</div>
                <div className="text-sm font-semibold text-zinc-300">糧草: +{foodRate}/分</div>
              </div>
              <div>
                <div className="text-xs text-zinc-500">下級預估產出</div>
                <div className="text-sm font-semibold text-yellow-500 mt-1">黃金: +{(state.palaceLevel + 1) * 60}/分</div>
                <div className="text-sm font-semibold text-yellow-500">糧草: +{(state.palaceLevel + 1) * 50}/分</div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-800/80 pt-4">
            <div className="text-xs text-zinc-400 self-start sm:self-center">
              升級消耗：
              <span className={`font-semibold ml-1 ${state.gold >= upgradeGoldCost ? 'text-amber-500' : 'text-red-500'}`}>
                黃金 {upgradeGoldCost.toLocaleString()}
              </span>
              <span className="mx-2">|</span>
              <span className={`font-semibold ${state.food >= upgradeFoodCost ? 'text-emerald-500' : 'text-red-500'}`}>
                糧草 {upgradeFoodCost.toLocaleString()}
              </span>
            </div>
            
            <button
              onClick={() => {
                const res = upgradePalace();
                if (res.success) {
                  alert('主城府衙升級成功！產量與容量已提升！');
                } else {
                  alert(`升級失敗：${res.reason}`);
                }
              }}
              disabled={!canUpgrade}
              className="w-full sm:w-auto px-6 py-2.5 btn-gold flex items-center justify-center gap-2"
            >
              <ChevronUp size={16} />
              升級府衙
            </button>
          </div>
        </div>

        {/* 離線收益領取 */}
        <div className="glass-panel china-border p-6 flex flex-col justify-between bg-zinc-900/60 text-center">
          <div>
            <h3 className="text-lg font-bold text-amber-400 mb-2">軍屯離線物資</h3>
            <p className="text-zinc-500 text-xs">出征在外，後方軍屯仍源源不絕產出黃金與糧草。</p>
            
            {/* 動態流光圓環 */}
            <div className="my-6 relative w-32 h-32 mx-auto rounded-full border-4 border-dashed border-yellow-500/20 flex flex-col items-center justify-center bg-zinc-950/80 shadow-inner">
              <Coins className="text-amber-400 animate-bounce mb-1" size={24} />
              <div className="text-sm font-bold text-white">+{pending.gold}</div>
              <div className="text-xs text-emerald-400">+{pending.food}</div>
            </div>
            <div className="text-[11px] text-zinc-500">儲存上限: {storageCap.toLocaleString()} (滿載需 {(storageCap / (goldRate / 60) / 60).toFixed(1)} 小時)</div>
          </div>

          <button
            onClick={handleHarvest}
            disabled={pending.gold === 0 && pending.food === 0}
            className="w-full py-2.5 btn-wood text-sm mt-4 disabled:opacity-50"
          >
            收穫屯糧與稅收
          </button>
        </div>
      </div>

      {/* 下部：領地分區（各功能模組入口） */}
      <div>
        <h3 className="text-sm font-bold text-zinc-500 mb-3 uppercase tracking-wider">領地分區</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          
          <button
            onClick={() => onNavigate('tavern')}
            className="glass-panel china-border p-5 text-left flex flex-col justify-between hover:scale-[1.03] transition-all bg-zinc-900/40 border-purple-500/10 hover:border-purple-500/30 group"
          >
            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-lg w-fit group-hover:bg-purple-500/20">
              <Scroll size={22} />
            </div>
            <div className="mt-4">
              <h4 className="font-bold text-white group-hover:text-purple-400 transition-colors">招賢館</h4>
              <p className="text-zinc-500 text-xs mt-1">招攬天下名將、謀士，SSR 關羽、呂布等您統御。</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('barracks')}
            className="glass-panel china-border p-5 text-left flex flex-col justify-between hover:scale-[1.03] transition-all bg-zinc-900/40 border-emerald-500/10 hover:border-emerald-500/30 group"
          >
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg w-fit group-hover:bg-emerald-500/20">
              <Shield size={22} />
            </div>
            <div className="mt-4">
              <h4 className="font-bold text-white group-hover:text-emerald-400 transition-colors">兵營與裝備鋪</h4>
              <p className="text-zinc-500 text-xs mt-1">升級槍、騎、步、盾、弓兵種屬性，強化統軍實力。</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('formation')}
            className="glass-panel china-border p-5 text-left flex flex-col justify-between hover:scale-[1.03] transition-all bg-zinc-900/40 border-yellow-500/10 hover:border-yellow-500/30 group"
          >
            <div className="p-3 bg-yellow-500/10 text-yellow-400 rounded-lg w-fit group-hover:bg-yellow-500/20">
              <Users size={22} />
            </div>
            <div className="mt-4">
              <h4 className="font-bold text-white group-hover:text-yellow-400 transition-colors">校場佈陣</h4>
              <p className="text-zinc-500 text-xs mt-1">調配 3x4 陣位，利用兵種剋制與技能組合謀定後動。</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('campaign')}
            className="glass-panel china-border p-5 text-left flex flex-col justify-between hover:scale-[1.03] transition-all bg-zinc-900/40 border-rose-500/10 hover:border-rose-500/30 group"
          >
            <div className="p-3 bg-rose-500/10 text-rose-400 rounded-lg w-fit group-hover:bg-rose-500/20">
              <Sword size={22} />
            </div>
            <div className="mt-4">
              <h4 className="font-bold text-white group-hover:text-rose-400 transition-colors">征戰沙場</h4>
              <p className="text-zinc-500 text-xs mt-1">進攻黃巾、虎牢關、赤壁等關卡，贏取豐厚戰賞。</p>
            </div>
          </button>

        </div>
      </div>
      
    </div>
  );
}
