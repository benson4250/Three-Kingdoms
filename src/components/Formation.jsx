// 校場佈陣元件 (C:\Users\benson\Desktop\三國\src\components\Formation.jsx)
import React, { useState } from 'react';
import { ArrowLeft, Users, Trash2, Swords, Sparkles, Plus, AlertCircle } from 'lucide-react';
import { HEROES_DB } from '../game/Data';

export default function Formation({ gameState, updateFormation, onBack }) {
  const { state } = gameState;
  const [selectedHeroId, setSelectedHeroId] = useState(null);

  // 取得解鎖武將的名冊
  const unlockedKeys = Object.keys(state.unlockedHeroes);

  // 計算目前陣容戰力
  const calculatePower = () => {
    let power = 0;
    state.formation.forEach(slot => {
      const heroInfo = HEROES_DB[slot.heroId];
      if (!heroInfo) return;
      const saveHero = state.unlockedHeroes[slot.heroId];
      const level = saveHero?.level || 1;
      const lvlMult = 1 + (level - 1) * 0.1;
      
      const hPower = (heroInfo.hp * lvlMult) * 0.1 + (heroInfo.atk * lvlMult) * 2 + (heroInfo.def * lvlMult) * 3;
      power += Math.round(hPower);
    });
    return power;
  };

  // 移除陣容中的某位武將
  const handleRemoveHero = (heroId) => {
    const nextFormation = state.formation.filter(f => f.heroId !== heroId);
    updateFormation(nextFormation);
  };

  // 點擊網格格子進行部署
  const handleCellClick = (x, y) => {
    if (!selectedHeroId) {
      // 如果格子有武將，點擊可直接移出陣容
      const existing = state.formation.find(f => f.gridX === x && f.gridY === y);
      if (existing) {
        handleRemoveHero(existing.heroId);
      }
      return;
    }

    // 檢查武將是否已部署在別的格子
    const otherCell = state.formation.find(f => f.heroId === selectedHeroId);
    let nextFormation = [...state.formation];

    if (otherCell) {
      // 移出原來的格子
      nextFormation = nextFormation.filter(f => f.heroId !== selectedHeroId);
    }

    // 檢查目標格子是否有武將，有的話先移出
    nextFormation = nextFormation.filter(f => !(f.gridX === x && f.gridY === y));

    // 檢查陣容上限 (最多 5 位武將出戰)
    if (nextFormation.length >= 5 && !otherCell) {
      alert('上陣武將已達上限！(最多 5 人出征)');
      setSelectedHeroId(null);
      return;
    }

    // 新增部署
    nextFormation.push({
      heroId: selectedHeroId,
      gridX: x,
      gridY: y
    });

    updateFormation(nextFormation);
    setSelectedHeroId(null); // 重置選取狀態
  };

  // 一鍵清空
  const handleClearAll = () => {
    updateFormation([]);
  };

  // 一鍵上陣 (依武將等級從高到低排)
  const handleAutoDeploy = () => {
    const sortedHeroes = unlockedKeys
      .map(k => ({ id: k, level: state.unlockedHeroes[k].level }))
      .sort((a, b) => b.level - a.level)
      .slice(0, 5); // 最多 5 個

    const newFormation = [];
    const positions = [
      { x: 0, y: 1 }, // 中前
      { x: 0, y: 2 }, // 中後
      { x: 1, y: 0 }, // 上前
      { x: 1, y: 3 }, // 下後
      { x: 2, y: 1 }  // 後排中
    ];

    sortedHeroes.forEach((h, i) => {
      if (positions[i]) {
        newFormation.push({
          heroId: h.id,
          gridX: positions[i].x,
          gridY: positions[i].y
        });
      }
    });

    updateFormation(newFormation);
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 flex flex-col gap-6 select-none">
      
      {/* 頂部導航 */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <button onClick={onBack} className="btn-wood px-4 py-2 flex items-center gap-2 text-xs">
          <ArrowLeft size={14} /> 返回主城
        </button>
        <h2 className="text-2xl font-bold title-gold flex items-center gap-2">
          <Users className="text-yellow-500" /> 校場排兵佈陣
        </h2>
        <div className="flex items-center gap-4 bg-zinc-950/80 px-4 py-2 rounded-lg border border-zinc-800">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            軍隊戰力:
            <span className="font-bold text-yellow-400 ml-1 text-sm">{calculatePower().toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 border-l border-zinc-800 pl-4">
            上陣人數:
            <span className="font-bold text-white ml-1 text-sm">{state.formation.length} / 5</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* 左側：備選武將池 */}
        <div className="glass-panel china-border p-6 bg-zinc-900/40 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-zinc-400">解鎖將領 (點擊選定佈署)</h3>
            <span className="text-[10px] text-zinc-500">已部署有標記</span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[360px] grid grid-cols-2 gap-3 pr-1">
            {unlockedKeys.map(heroId => {
              const saveHero = state.unlockedHeroes[heroId];
              const dbHero = HEROES_DB[heroId];
              if (!dbHero) return null;

              const isDeployed = state.formation.some(f => f.heroId === heroId);
              const isSelected = selectedHeroId === heroId;

              return (
                <button
                  key={heroId}
                  onClick={() => setSelectedHeroId(isSelected ? null : heroId)}
                  className={`p-3 rounded-lg border text-center transition-all relative ${
                    isSelected 
                      ? 'bg-amber-950/20 border-amber-500 scale-[1.02] shadow-md shadow-amber-950/30' 
                      : isDeployed 
                        ? 'bg-zinc-950/60 border-zinc-800/80 opacity-70'
                        : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  {isDeployed && (
                    <span className="absolute top-1 right-1 text-[9px] px-1 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                      已上陣
                    </span>
                  )}
                  <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs border-2 ${
                    dbHero.rarity === 'SSR' ? 'bg-amber-950/40 border-amber-500 text-amber-400' :
                    dbHero.rarity === 'SR' ? 'bg-purple-950/40 border-purple-500 text-purple-400' :
                    'bg-blue-950/40 border-blue-500 text-blue-400'
                  }`}>
                    {dbHero.name}
                  </div>
                  <div className="font-bold text-xs text-white mt-2">{dbHero.name}</div>
                  <div className="text-[9px] text-zinc-500 mt-0.5">Lv.{saveHero.level}</div>
                </button>
              );
            })}
          </div>

          <div className="border-t border-zinc-850 pt-4 flex gap-2">
            <button onClick={handleAutoDeploy} className="flex-1 py-2 btn-wood text-xs flex items-center justify-center gap-1">
              <Sparkles size={12} /> 一鍵上陣
            </button>
            <button onClick={handleClearAll} className="py-2 px-3 btn-wood text-xs text-red-400 border-red-900/30 hover:border-red-900/60 flex items-center justify-center gap-1">
              <Trash2 size={12} /> 清空
            </button>
          </div>
        </div>

        {/* 右側：3x4 佈陣網格 */}
        <div className="glass-panel china-border p-6 bg-zinc-900/60 md:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              🛡️ 前線陣地 (3 x 4 戰略網格)
            </h3>
            <p className="text-zinc-500 text-xs mt-1">
              【玩法說明】選取左側將領，點擊右方格子部署。再次點擊已部署將領可移出。前排 (左側) 適合盾兵/步兵承傷，後排 (右側) 適合弓兵輸出。
            </p>
          </div>

          {/* 3行 x 4列 網格 (格左前、格右後) */}
          <div className="grid grid-cols-4 gap-4 my-8 max-w-lg mx-auto w-full">
            {/* columns: gridX 0, 1, 2, 3. rows: gridY 0, 1, 2 */}
            {Array.from({ length: 3 }).map((_, y) => (
              <React.Fragment key={y}>
                {Array.from({ length: 4 }).map((_, x) => {
                  const cellHero = state.formation.find(f => f.gridX === x && f.gridY === y);
                  const heroInfo = cellHero ? HEROES_DB[cellHero.heroId] : null;
                  const saveHero = cellHero ? state.unlockedHeroes[cellHero.heroId] : null;

                  return (
                    <button
                      key={`${x}-${y}`}
                      onClick={() => handleCellClick(x, y)}
                      className={`h-24 formation-cell relative ${
                        cellHero ? 'occupied' : ''
                      } ${selectedHeroId ? 'hover:bg-amber-950/10 hover:border-amber-500/50' : ''}`}
                    >
                      {cellHero ? (
                        <div className="flex flex-col items-center justify-center text-center p-1 w-full h-full">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border ${
                            heroInfo.rarity === 'SSR' ? 'bg-amber-950/40 border-amber-500 text-amber-400' :
                            heroInfo.rarity === 'SR' ? 'bg-purple-950/40 border-purple-500 text-purple-400' :
                            'bg-blue-950/40 border-blue-500 text-blue-400'
                          }`}>
                            {heroInfo.name}
                          </div>
                          <div className="text-[10px] text-white font-bold mt-1.5">{heroInfo.name}</div>
                          <span className="text-[9px] px-1 rounded bg-zinc-950 text-zinc-400 border border-zinc-800 mt-0.5 scale-90">
                            {heroInfo.soldierType === 'infantry' && '步'}
                            {heroInfo.soldierType === 'cavalry' && '騎'}
                            {heroInfo.soldierType === 'shieldman' && '盾'}
                            {heroInfo.soldierType === 'spearman' && '槍'}
                            {heroInfo.soldierType === 'archer' && '弓'}
                            {saveHero ? ` L.${saveHero.level}` : ''}
                          </span>
                        </div>
                      ) : (
                        <div className="text-zinc-600 flex flex-col items-center gap-1 scale-90">
                          <Plus size={16} />
                          <span className="text-[9px] text-zinc-500">
                            {x === 0 ? '前鋒' : x === 1 ? '中堅' : x === 2 ? '後衛' : '大本營'}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-zinc-500 bg-zinc-950/40 p-3 rounded-lg border border-zinc-850">
            <AlertCircle size={14} className="text-amber-500 shrink-0" />
            <span>佈陣將在出征時生效。合理的站位能最大化觸發兵種剋制，例如使用長槍兵在前排阻擊敵方騎兵。</span>
          </div>

        </div>

      </div>

    </div>
  );
}
