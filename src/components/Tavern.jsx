// 招賢館（抽卡與武將升級介面）(C:\Users\benson\Desktop\三國\src\components\Tavern.jsx)
import React, { useState } from 'react';
import { ArrowLeft, Scroll, Coins, Sparkles, ChevronUp, RefreshCw } from 'lucide-react';
import { HEROES_DB } from '../game/Data';

export default function Tavern({ gameState, recruitHero, upgradeHero, onBack }) {
  const { state } = gameState;
  const [recruitResults, setRecruitResults] = useState([]); // 存放抽卡結果
  const [flippedIndices, setFlippedIndices] = useState([]); // 已翻轉卡片 index
  const [selectedHeroDetail, setSelectedHeroDetail] = useState(null);

  // 抽卡執行
  const handleRecruit = (useScroll, count = 1) => {
    // 檢查資源是否足夠
    if (useScroll && state.scrolls < count) {
      alert('招募令不足！');
      return;
    }
    if (!useScroll && state.gold < 2000 * count) {
      alert('黃金不足！');
      return;
    }

    const results = [];
    for (let i = 0; i < count; i++) {
      const res = recruitHero(useScroll);
      if (res.success) {
        results.push(res);
      } else {
        alert(`招募出錯：${res.reason}`);
        return;
      }
    }

    setRecruitResults(results);
    setFlippedIndices([]); // 重置翻牌狀態
  };

  const handleFlipCard = (index) => {
    if (flippedIndices.includes(index)) return;
    setFlippedIndices(prev => [...prev, index]);
  };

  const handleFlipAll = () => {
    const indices = recruitResults.map((_, i) => i);
    setFlippedIndices(indices);
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 flex flex-col gap-6 select-none">
      
      {/* 導航與資源列 */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <button onClick={onBack} className="btn-wood px-4 py-2 flex items-center gap-2 text-xs">
          <ArrowLeft size={14} /> 返回主城
        </button>
        <h2 className="text-2xl font-bold title-gold flex items-center gap-2">
          <Sparkles className="text-yellow-400" /> 招賢館 (Tavern)
        </h2>
        <div className="flex items-center gap-4 bg-zinc-950/80 px-4 py-2 rounded-lg border border-zinc-800">
          <div className="flex items-center gap-1.5 text-xs">
            <Coins size={14} className="text-amber-400" />
            <span className="text-zinc-400">黃金:</span>
            <span className="font-bold text-amber-400">{state.gold.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs border-l border-zinc-800 pl-4">
            <Scroll size={14} className="text-purple-400" />
            <span className="text-zinc-400">招募令:</span>
            <span className="font-bold text-purple-400">{state.scrolls}</span>
          </div>
        </div>
      </div>

      {/* 抽卡召募按鈕與公告區 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* 招募操作區 */}
        <div className="glass-panel china-border p-6 bg-zinc-900/40 flex flex-col justify-between gap-6 md:col-span-1">
          <div>
            <h3 className="text-base font-bold text-yellow-500 mb-2">尋訪天下名將</h3>
            <p className="text-zinc-400 text-xs leading-relaxed mb-4">
              使用黃金或招募令，可尋訪三國英雄。抽到重複武將時，會自動轉化為等級上限突破，最高可升至 50 級！
            </p>
            <div className="space-y-2 text-xs text-zinc-500 bg-zinc-950/50 p-3 rounded border border-zinc-800">
              <div className="flex justify-between"><span>SSR 名將機率:</span><span className="text-amber-400 font-bold">6%</span></div>
              <div className="flex justify-between"><span>SR 猛將機率:</span><span className="text-purple-400 font-bold">24%</span></div>
              <div className="flex justify-between"><span>R 良將機率:</span><span className="text-blue-400 font-bold">70%</span></div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={() => handleRecruit(true, 1)}
              className="py-3 btn-gold text-sm flex items-center justify-center gap-2"
            >
              <Scroll size={16} /> 招募令單抽 (消耗 1)
            </button>
            <button
              onClick={() => handleRecruit(false, 1)}
              className="py-3 btn-wood text-sm flex items-center justify-center gap-2"
            >
              <Coins size={16} /> 黃金單抽 (消耗 2000)
            </button>
            <div className="border-t border-zinc-850 my-1"></div>
            <button
              onClick={() => handleRecruit(true, 5)}
              className="py-3 btn-gold text-sm flex items-center justify-center gap-2"
            >
              <Scroll size={16} /> 招募令五連抽 (消耗 5)
            </button>
          </div>
        </div>

        {/* 抽卡結果展示區 (Flippable Cards) */}
        <div className="glass-panel china-border p-6 bg-zinc-900/60 md:col-span-2 flex flex-col justify-between items-center min-h-[350px]">
          {recruitResults.length > 0 ? (
            <div className="w-full flex flex-col justify-between h-full gap-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-zinc-500">點擊卡牌進行翻轉 reveal，或點右側按鈕全開</span>
                <button onClick={handleFlipAll} className="btn-wood px-3 py-1 text-xs flex items-center gap-1">
                  <RefreshCw size={12} /> 一鍵全開
                </button>
              </div>

              {/* 卡牌格 */}
              <div className="flex flex-wrap justify-center gap-4 py-4">
                {recruitResults.map((res, i) => {
                  const isFlipped = flippedIndices.includes(i);
                  const colorClass = 
                    res.hero.rarity === 'SSR' ? 'border-amber-500 text-amber-400 shadow-amber-900/40 glow-ssr' :
                    res.hero.rarity === 'SR' ? 'border-purple-500 text-purple-400 shadow-purple-900/40 glow-sr' :
                    'border-blue-500 text-blue-400 shadow-blue-900/20 glow-r';

                  return (
                    <div key={i} className="card-container" style={{ width: '130px', height: '180px' }}>
                      <div
                        onClick={() => handleFlipCard(i)}
                        className={`card-flipper cursor-pointer ${isFlipped ? 'flipped' : ''}`}
                      >
                        {/* 背面 */}
                        <div className="card-back border-zinc-700">
                          <Scroll size={32} className="text-amber-500/30 animate-pulse" />
                        </div>
                        {/* 正面 */}
                        <div className={`card-front p-3 flex flex-col justify-between text-center ${colorClass}`}>
                          <div>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 uppercase font-black tracking-wider">
                              {res.hero.rarity}
                            </span>
                            <div className="font-black text-xl mt-3">{res.hero.name}</div>
                            <div className="text-[10px] text-zinc-500 mt-1">{res.hero.faction}軍勢</div>
                          </div>
                          
                          <div className="text-[10px] bg-zinc-950/70 py-1 rounded text-zinc-400">
                            {res.isNew ? (
                              <span className="text-green-400 font-bold">新召募!</span>
                            ) : (
                              <span>重複(突破+1)</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="text-center text-xs text-zinc-500">
                點擊招募按鈕可開啟新的一輪招募。
              </div>
            </div>
          ) : (
            <div className="my-auto flex flex-col items-center gap-3 text-zinc-600">
              <Scroll size={64} className="stroke-[1] opacity-50" />
              <div className="text-sm">主公尚未進行尋訪，請選擇左側招募方案。</div>
            </div>
          )}
        </div>
      </div>

      {/* 武將名冊管理與升級區 */}
      <div className="glass-panel china-border p-6 bg-zinc-900/40">
        <h3 className="text-lg font-bold title-gold mb-4 flex items-center gap-2">
          武將名冊 ({Object.keys(state.unlockedHeroes).length} / {Object.keys(HEROES_DB).length})
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 武將列表 */}
          <div className="md:col-span-2 max-h-[300px] overflow-y-auto border border-zinc-850 rounded-lg p-2 bg-zinc-950/30 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.keys(state.unlockedHeroes).map(heroId => {
              const saveHero = state.unlockedHeroes[heroId];
              const dbHero = HEROES_DB[heroId];
              if (!dbHero) return null;

              const isSelected = selectedHeroDetail?.id === heroId;
              const rarityColor = 
                dbHero.rarity === 'SSR' ? 'border-amber-500 text-amber-400' :
                dbHero.rarity === 'SR' ? 'border-purple-500 text-purple-400' :
                'border-blue-500 text-blue-400';

              return (
                <button
                  key={heroId}
                  onClick={() => setSelectedHeroDetail({ ...dbHero, ...saveHero })}
                  className={`p-3 rounded-lg border text-center transition-all ${
                    isSelected 
                      ? 'bg-amber-950/20 border-amber-500 scale-[1.02] shadow-md shadow-amber-950/50' 
                      : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center font-bold text-sm border-2 ${
                    dbHero.rarity === 'SSR' ? 'bg-amber-950/40 border-amber-500 text-amber-400' :
                    dbHero.rarity === 'SR' ? 'bg-purple-950/40 border-purple-500 text-purple-400' :
                    'bg-blue-950/40 border-blue-500 text-blue-400'
                  }`}>
                    {dbHero.name}
                  </div>
                  <div className="font-bold text-xs text-white mt-2">{dbHero.name}</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">等級: {saveHero.level}</div>
                </button>
              );
            })}
          </div>

          {/* 右側：選定武將升級面版 */}
          <div className="md:col-span-1 bg-zinc-950/80 rounded-lg border border-zinc-800 p-4 flex flex-col justify-between min-h-[300px]">
            {selectedHeroDetail ? (
              <div className="flex flex-col h-full justify-between gap-4">
                <div>
                  <div className="flex justify-between items-center">
                    <span className={`text-[10px] px-2 py-0.5 rounded bg-zinc-900 border font-bold ${
                      selectedHeroDetail.rarity === 'SSR' ? 'border-amber-500 text-amber-400' :
                      selectedHeroDetail.rarity === 'SR' ? 'border-purple-500 text-purple-400' :
                      'border-blue-500 text-blue-400'
                    }`}>
                      {selectedHeroDetail.rarity}
                    </span>
                    <span className="text-xs text-zinc-500">{selectedHeroDetail.faction}軍勢</span>
                  </div>
                  <h4 className="text-xl font-bold text-white mt-2">{selectedHeroDetail.name}</h4>
                  <p className="text-[11px] text-zinc-500 mt-1 italic">「{selectedHeroDetail.description}」</p>
                  
                  <div className="grid grid-cols-2 gap-2 mt-4 bg-zinc-900/60 p-3 rounded text-xs border border-zinc-800/80">
                    <div><span className="text-zinc-500">等級：</span><span className="font-bold text-white">Lv. {selectedHeroDetail.level}</span></div>
                    <div><span className="text-zinc-500">兵種：</span><span className="font-bold text-white">{
                      selectedHeroDetail.soldierType === 'infantry' ? '步兵' :
                      selectedHeroDetail.soldierType === 'cavalry' ? '騎兵' :
                      selectedHeroDetail.soldierType === 'shieldman' ? '盾兵' :
                      selectedHeroDetail.soldierType === 'spearman' ? '槍兵' : '弓兵'
                    }</span></div>
                    <div className="col-span-2 border-t border-zinc-800/50 my-1"></div>
                    <div><span className="text-zinc-500">初始生命：</span><span className="font-bold text-red-400">{Math.round(selectedHeroDetail.hp * (1 + (selectedHeroDetail.level - 1)*0.1))}</span></div>
                    <div><span className="text-zinc-500">初始武力：</span><span className="font-bold text-yellow-400">{Math.round(selectedHeroDetail.atk * (1 + (selectedHeroDetail.level - 1)*0.1))}</span></div>
                  </div>
                </div>

                <div className="border-t border-zinc-850 pt-4 flex flex-col gap-2">
                  <div className="text-[11px] text-zinc-500 flex justify-between">
                    <span>升級消耗：</span>
                    <span>
                      黃金 <span className={`${state.gold >= selectedHeroDetail.level * 400 ? 'text-amber-500' : 'text-red-500'}`}>{selectedHeroDetail.level * 400}</span>
                      {' '}/ 糧草 <span className={`${state.food >= selectedHeroDetail.level * 300 ? 'text-emerald-500' : 'text-red-500'}`}>{selectedHeroDetail.level * 300}</span>
                    </span>
                  </div>
                  
                  <button
                    onClick={() => {
                      const res = upgradeHero(selectedHeroDetail.id);
                      if (res.success) {
                        // 重新加載詳情
                        setSelectedHeroDetail(prev => ({
                          ...prev,
                          level: prev.level + 1
                        }));
                      } else {
                        alert(`升級失敗：${res.reason}`);
                      }
                    }}
                    disabled={selectedHeroDetail.level >= 50 || state.gold < selectedHeroDetail.level * 400 || state.food < selectedHeroDetail.level * 300}
                    className="w-full py-2 btn-gold flex items-center justify-center gap-1.5 text-xs font-bold"
                  >
                    <ChevronUp size={14} /> 武將突破升級
                  </button>
                </div>
              </div>
            ) : (
              <div className="my-auto text-center text-zinc-600 text-xs">
                請在左側名冊點選一位將領，進行查看與養成。
              </div>
            )}
          </div>

        </div>
      </div>
      
    </div>
  );
}
