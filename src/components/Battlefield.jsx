// Canvas 即時自走棋戰鬥畫面與渲染元件 (C:\Users\benson\Desktop\三國\src\components\Battlefield.jsx)
import React, { useEffect, useRef, useState } from 'react';
import { initBattle, updateBattle, BATTLE_WIDTH, BATTLE_HEIGHT } from '../game/GameEngine';
import { Swords, ArrowLeft, FastForward, SkipForward, CheckCircle, XCircle } from 'lucide-react';

export default function Battlefield({ gameState, stage, finishCampaignStage, onBack }) {
  const { state: playerState } = gameState;
  const canvasRef = useRef(null);
  
  // 戰鬥狀態
  const [battleState, setBattleState] = useState(null);
  const [speed, setSpeed] = useState(1); // 1x, 2x, 4x
  const [battleLogs, setBattleLogs] = useState([]);
  
  // 用於 requestAnimationFrame 參考
  const requestRef = useRef(null);
  const previousTimeRef = useRef(null);
  const battleStateRef = useRef(null);

  // 初始化戰鬥
  useEffect(() => {
    const initial = initBattle(
      playerState.formation,
      stage.enemies,
      Object.keys(playerState.unlockedHeroes).reduce((acc, k) => {
        acc[k] = playerState.unlockedHeroes[k].level;
        return acc;
      }, {}),
      playerState.barracksLevels
    );
    
    setBattleState(initial);
    battleStateRef.current = initial;
    setBattleLogs(initial.logs);
    previousTimeRef.current = undefined;

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [stage, playerState]);

  // 實時更新與繪製
  useEffect(() => {
    const loop = (time) => {
      if (!battleStateRef.current || battleStateRef.current.status !== 'fighting') {
        return;
      }

      if (previousTimeRef.current !== undefined) {
        const rawDt = time - previousTimeRef.current;
        // 防抖，避免背景切換導致巨大 dt
        const dt = Math.min(rawDt, 100); 
        
        // 根據攻速倍數更新戰場狀態
        const multipliedDt = dt * speed;
        const nextState = updateBattle({ ...battleStateRef.current }, multipliedDt);
        
        battleStateRef.current = nextState;
        setBattleState(nextState);
        if (nextState.logs.length > battleLogs.length) {
          setBattleLogs([...nextState.logs]);
        }
      }

      previousTimeRef.current = time;

      // 繪製戰場
      drawBattlefield();

      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(requestRef.current);
  }, [speed, battleLogs]);

  // 渲染戰地 Canvas
  const drawBattlefield = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const bState = battleStateRef.current;
    if (!bState) return;

    // 1. 繪製沙石戰地背景
    ctx.fillStyle = '#1e1a15'; // 暗黃沙土色
    ctx.fillRect(0, 0, BATTLE_WIDTH, BATTLE_HEIGHT);

    // 繪製背景古風地磚或地裂紋理
    ctx.fillStyle = '#26201a';
    for (let i = 0; i < 20; i++) {
      const bx = (i * 97) % BATTLE_WIDTH;
      const by = (i * 131) % BATTLE_HEIGHT;
      ctx.fillRect(bx, by, 60, 10);
      ctx.fillRect(bx + 15, by + 10, 30, 8);
    }

    // 戰場中線
    ctx.strokeStyle = 'rgba(214, 175, 55, 0.08)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(BATTLE_WIDTH / 2, 0);
    ctx.lineTo(BATTLE_WIDTH / 2, BATTLE_HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. 繪製單位 (士兵與武將)
    const aliveUnits = bState.units.filter(u => u.hp > 0);
    
    // 先畫士兵，再畫武將，確保武將蓋在上面
    const sortedUnits = [...aliveUnits].sort((a, b) => (a.isHero ? 1 : 0) - (b.isHero ? 1 : 0));

    sortedUnits.forEach(u => {
      const radius = u.isHero ? 18 : 8;

      // 繪製光環或Buff底圈
      const isInvuln = u.effects.some(e => e.type === 'invulnerable');
      const isStunned = u.effects.some(e => e.type === 'stun');

      if (isInvuln) {
        ctx.beginPath();
        ctx.arc(u.x, u.y, radius + 4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.6)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 繪製主體圓圈
      ctx.beginPath();
      ctx.arc(u.x, u.y, radius, 0, Math.PI * 2);
      
      if (u.isHero) {
        // 武將顏色依照稀有度
        ctx.fillStyle = 
          u.rarity === 'SSR' ? '#d4af37' : // 金黃色
          u.rarity === 'SR' ? '#a855f7' :  // 紫色
          '#3b82f6';                       // 藍色
        ctx.strokeStyle = u.side === 'player' ? '#22c55e' : '#ef4444';
        ctx.lineWidth = 3;
      } else {
        // 士兵顏色依照兵種
        ctx.fillStyle = 
          u.soldierType === 'infantry' ? '#52525b' :  // 步兵暗灰
          u.soldierType === 'shieldman' ? '#1f2937' : // 盾兵深灰
          u.soldierType === 'cavalry' ? '#b45309' :   // 騎兵紅褐
          u.soldierType === 'spearman' ? '#0891b2' :  // 槍兵青藍
          '#ea580c';                                  // 弓兵橘黃
        ctx.strokeStyle = u.side === 'player' ? '#22c55e' : '#ef4444';
        ctx.lineWidth = 1.5;
      }
      ctx.fill();
      ctx.stroke();

      // 繪製武將單字頭像
      if (u.isHero) {
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 12px Noto Sans TC, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(u.name[0], u.x, u.y);
      }

      // 3. 繪製血條與怒氣條
      const barW = radius * 2;
      const barH = 3;
      const bx = u.x - radius;
      const by = u.y - radius - 8;

      // 血條背景
      ctx.fillStyle = '#444';
      ctx.fillRect(bx, by, barW, barH);
      // 當前血條
      const hpPct = Math.max(0, u.hp / u.maxHp);
      ctx.fillStyle = u.side === 'player' ? '#22c55e' : '#ef4444';
      ctx.fillRect(bx, by, barW * hpPct, barH);

      // 武將怒氣條
      if (u.isHero) {
        const rx = bx;
        const ry = by + 4;
        ctx.fillStyle = '#222';
        ctx.fillRect(rx, ry, barW, barH - 1);
        const ragePct = (u.rage || 0) / 100;
        ctx.fillStyle = '#3b82f6'; // 怒氣藍色
        ctx.fillRect(rx, ry, barW * ragePct, barH - 1);
      }

      // 眩暈氣泡
      if (isStunned) {
        ctx.fillStyle = 'rgba(168, 85, 247, 0.7)';
        ctx.font = '8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💫', u.x, u.y - radius - 14);
      }
    });

    // 4. 繪製遠程箭矢彈道 (Projectiles)
    bState.projectiles.forEach(proj => {
      ctx.beginPath();
      // 繪製拋物線箭矢，模擬射箭效果
      // 計算拋物線高度
      const startTargetDist = Math.sqrt((proj.x - proj.startX) ** 2 + (proj.y - proj.startY) ** 2);
      const arcH = Math.sin(proj.progress * Math.PI) * 45; // 彈道最高 45px
      
      ctx.arc(proj.x, proj.y - arcH, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();

      // 箭尾小軌跡
      ctx.beginPath();
      ctx.moveTo(proj.x - 3, proj.y - arcH + 2);
      ctx.lineTo(proj.x, proj.y - arcH);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // 5. 繪製技能特效
    bState.effects.forEach(eff => {
      if (eff.type === 'damage_text' || eff.type === 'heal_text') {
        // 傷害/治療飄字
        ctx.fillStyle = eff.color;
        ctx.font = 'black 12px sans-serif';
        ctx.textAlign = 'center';
        // 浮動效果
        const elapsed = 800 - eff.duration;
        const fy = eff.y - (elapsed * 0.03);
        ctx.fillText(eff.text, eff.x, fy);
      }

      if (eff.type === 'skill_cast_text') {
        // 武將大招文字浮現
        ctx.fillStyle = eff.color;
        ctx.font = 'black bold 15px Noto Sans TC, sans-serif';
        ctx.textAlign = 'center';
        const elapsed = 1200 - eff.duration;
        const fy = eff.y - (elapsed * 0.015);
        ctx.fillText(eff.text, eff.x, fy);
      }

      if (eff.type === 'slash_wave') {
        // 刀光特效
        ctx.strokeStyle = eff.color;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(eff.startX, eff.startY);
        ctx.quadraticCurveTo(
          (eff.startX + eff.endX) / 2 + 30, (eff.startY + eff.endY) / 2 - 40,
          eff.endX, eff.endY
        );
        ctx.stroke();
      }

      if (eff.type === 'circle_shockwave') {
        // 震波特效
        ctx.strokeStyle = eff.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        // 隨時間擴散
        const maxR = eff.radius;
        const currentR = maxR * (1 - eff.duration / 600);
        ctx.arc(eff.x, eff.y, currentR, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (eff.type === 'lightning_bolt') {
        // 落雷特效
        ctx.strokeStyle = eff.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(eff.x, 0);
        // 畫鋸齒狀閃電
        const segments = 5;
        let cy = 0;
        let cx = eff.x;
        for (let i = 1; i < segments; i++) {
          cy += BATTLE_HEIGHT / segments;
          cx += (Math.random() - 0.5) * 40;
          ctx.lineTo(cx, cy);
        }
        ctx.lineTo(eff.x, eff.y);
        ctx.stroke();
      }

      if (eff.type === 'full_screen_glow') {
        // 全屏光效
        ctx.fillStyle = eff.color;
        ctx.fillRect(0, 0, BATTLE_WIDTH, BATTLE_HEIGHT);
      }

      if (eff.type === 'shield_dome') {
        // 護盾罩
        ctx.strokeStyle = eff.color;
        ctx.fillStyle = eff.color.replace(')', ', 0.1)').replace('rgb', 'rgba');
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(eff.x, eff.y, eff.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (eff.type === 'heart_love') {
        // 魅惑愛心
        ctx.fillStyle = '#ec4899';
        ctx.font = '12px sans-serif';
        ctx.fillText('❤️', eff.x, eff.y);
      }

      if (eff.type === 'revive_ring') {
        // 廖化復活光環
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(eff.x, eff.y, 25, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (eff.type === 'fire_storm') {
        // 火燒赤壁流星火球
        ctx.fillStyle = '#f97316';
        for (let i = 0; i < 5; i++) {
          const fx = BATTLE_WIDTH / 2 + 50 + (i * 70) + (Math.random() - 0.5) * 30;
          const fy = BATTLE_HEIGHT - (eff.duration * 0.2) % BATTLE_HEIGHT;
          ctx.beginPath();
          ctx.arc(fx, fy, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
  };

  // 跳過戰鬥 (自動運算至結果)
  const handleSkipBattle = () => {
    if (!battleStateRef.current || battleStateRef.current.status !== 'fighting') return;

    let tempState = { ...battleStateRef.current };
    
    // 以 30ms 每幀的模擬速度快速跑完戰鬥，上限防死循環
    let steps = 0;
    const maxSteps = 2000; // 最多跑 60 秒模擬
    while (tempState.status === 'fighting' && steps < maxSteps) {
      tempState = updateBattle(tempState, 30);
      steps++;
    }

    battleStateRef.current = tempState;
    setBattleState(tempState);
    setBattleLogs(tempState.logs);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    
    // 手動重繪最終畫面
    drawBattlefield();
  };

  // 領取獎勵並返回
  const handleClaimRewards = () => {
    finishCampaignStage(stage.id);
    onBack();
  };

  if (!battleState) return <div className="text-center p-8">戰場初始化中...</div>;

  return (
    <div className="w-full max-w-5xl mx-auto p-4 flex flex-col gap-4 select-none">
      
      {/* 頂部戰鬥控制與資訊 */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <h3 className="text-lg font-bold title-gold flex items-center gap-2">
          ⚔️ 正在攻打：{stage.name}
        </h3>
        
        {battleState.status === 'fighting' && (
          <div className="flex gap-2">
            <button
              onClick={() => setSpeed(prev => prev === 1 ? 2 : prev === 2 ? 4 : 1)}
              className="px-3 py-1.5 btn-wood text-xs flex items-center gap-1 font-bold"
            >
              <FastForward size={14} className={speed > 1 ? 'text-yellow-400' : ''} />
              倍速: {speed}x
            </button>
            <button
              onClick={handleSkipBattle}
              className="px-3 py-1.5 btn-wood text-xs flex items-center gap-1 font-bold text-yellow-400 border-yellow-900/30"
            >
              <SkipForward size={14} />
              跳過戰鬥
            </button>
          </div>
        )}

        {battleState.status !== 'fighting' && (
          <button onClick={onBack} className="btn-wood px-4 py-1.5 text-xs">
            返回
          </button>
        )}
      </div>

      {/* 戰鬥 Canvas & 側邊戰線紀錄 */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch">
        
        {/* Canvas 畫布 */}
        <div className="flex-1 bg-zinc-950 rounded-xl overflow-hidden border-2 border-zinc-800 relative shadow-inner">
          <canvas
            ref={canvasRef}
            width={BATTLE_WIDTH}
            height={BATTLE_HEIGHT}
            className="w-full aspect-[800/450]"
          />

          {/* 戰鬥結束彈窗疊加 */}
          {battleState.status !== 'fighting' && (
            <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center text-center p-6 backdrop-blur-sm animate-fade-in">
              {battleState.status === 'player_win' ? (
                <div className="flex flex-col items-center gap-4 max-w-sm">
                  <CheckCircle size={64} className="text-yellow-400 animate-bounce" />
                  <h2 className="text-3xl font-black title-gold">捷報！大獲全勝</h2>
                  <p className="text-zinc-400 text-xs">將軍神機妙算，敵軍已潰不成軍！收穫戰利品物資：</p>
                  
                  {/* 戰利品 */}
                  <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg w-full grid grid-cols-3 gap-2 text-xs">
                    <div className="flex flex-col items-center gap-1 text-amber-400">
                      <span>黃金</span>
                      <span className="font-bold">+{stage.rewardGold}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1 text-emerald-400">
                      <span>糧草</span>
                      <span className="font-bold">+{stage.rewardFood}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1 text-purple-400">
                      <span>招募令</span>
                      <span className="font-bold">+{stage.rewardScrolls}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleClaimRewards}
                    className="w-full py-2.5 btn-gold text-sm font-bold flex items-center justify-center gap-1"
                  >
                    班師回朝，領取戰賞
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 max-w-sm">
                  <XCircle size={64} className="text-red-500 animate-pulse" />
                  <h2 className="text-3xl font-black text-red-500">敗北！主帥撤退</h2>
                  <p className="text-zinc-400 text-xs leading-relaxed">
                    此役不利，我軍已暫且退防。主公切莫氣餒，可前往 **招賢館** 提升武將、在 **兵營** 加強士兵，或在 **佈陣** 中重新配置剋制關係再戰！
                  </p>
                  <button
                    onClick={onBack}
                    className="w-full py-2.5 btn-wood text-sm font-bold"
                  >
                    返回重整旗鼓
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 戰地紀錄 log */}
        <div className="w-full lg:w-72 glass-panel china-border p-4 bg-zinc-950/80 flex flex-col justify-between max-h-[300px] lg:max-h-none">
          <h4 className="text-xs font-bold text-zinc-400 border-b border-zinc-850 pb-2 flex items-center gap-1.5">
            <Swords size={12} /> 戰地快報
          </h4>
          <div className="flex-1 overflow-y-auto my-3 text-[10px] space-y-2 leading-relaxed pr-1 max-h-[160px] lg:max-h-[340px]">
            {battleLogs.length > 0 ? (
              battleLogs.map((log, i) => (
                <div
                  key={i}
                  className={`p-1.5 rounded border ${
                    log.includes('★') 
                      ? 'bg-yellow-500/5 border-yellow-500/10 text-yellow-300' 
                      : log.includes('被動') 
                        ? 'bg-purple-500/5 border-purple-500/10 text-purple-300'
                        : 'bg-zinc-900/30 border-zinc-850 text-zinc-400'
                  }`}
                >
                  {log}
                </div>
              ))
            ) : (
              <div className="text-zinc-600 text-center mt-8">等待雙方交鋒...</div>
            )}
          </div>
          <div className="text-[9px] text-zinc-500 text-center border-t border-zinc-850 pt-2">
            戰事時間: {(battleState.timeElapsed / 1000).toFixed(1)} 秒
          </div>
        </div>

      </div>

    </div>
  );
}
