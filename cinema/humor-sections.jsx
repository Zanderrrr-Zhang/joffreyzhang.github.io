/* ===== 本刊副刊 · Les Pages Amusantes ===== */
const hzSerif = "'Noto Serif SC', serif";
const hzDisplay = "'Playfair Display', serif";

/* === N° 15 迷影黑话翻译器 === */
function JargonTranslator() {
  const { useState } = React;
  const PAIRS = [
    { j: "场面调度极其出色", h: "我看懂了。真的。" },
    { j: "这就是海德格尔所提出的向死而生", h: "哲学书没白读，今天终于用上了" },
    { j: "每一次打破第四堵墙看向观众", h: "她看我的时候，我心虚地坐直了" },
    { j: "尽管叙事缓慢，但你总能捕捉到自己的生活", h: "我短暂地睡着了，醒来依然感动" },
    { j: "欧亨利式的结尾", h: "结尾没猜到。不服，但敬佩" },
    { j: "影片的片名就是麦高芬", h: "这个词一用出来，影评就完成了 80%" },
    { j: "只要能在大银幕上看侯导，任何片子都是满分", h: "评分系统已关机，现在是信仰在打分" },
    { j: "塔可夫斯基式的时间雕刻", h: "很长。非常长。但不许快进" },
  ];
  const [flipped, setFlipped] = useState({});
  const toggle = i => setFlipped(f => ({ ...f, [i]: !f[i] }));
  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        {PAIRS.map((p, i) => {
          const on = !!flipped[i];
          return (
            <button key={i} onClick={() => toggle(i)} style={{
              textAlign:'left', cursor:'pointer', fontFamily:'inherit', position:'relative',
              padding:'18px 20px 30px', minHeight:96,
              background: on ? 'color-mix(in oklch, var(--gold) 8%, var(--bg3))' : 'var(--bg3)',
              border:'1px solid ' + (on ? 'var(--gold)' : 'var(--border)'),
              borderLeft:'3px solid ' + (on ? 'var(--gold)' : 'var(--rule)'),
              transition:'all 0.3s',
            }}>
              <div style={{ fontSize:'0.64rem', letterSpacing:'0.2em', color: on ? 'var(--gold)' : 'var(--muted)', marginBottom:8, textTransform:'uppercase' }}>
                {on ? '诚实版 · Version honnête' : '原文 · 高级迷影语'}
              </div>
              <div style={{ fontFamily:hzSerif, fontSize:'0.95rem', lineHeight:1.7, color:'var(--text)', fontWeight: on ? 500 : 300, fontStyle: on ? 'normal' : 'italic' }}>
                {on ? p.h : '「' + p.j + '」'}
              </div>
              <div style={{ position:'absolute', right:12, bottom:8, fontSize:'0.62rem', color:'var(--muted)', letterSpacing:'0.1em' }}>
                {on ? '↺ 恢复体面' : '⇄ 点击翻译'}
              </div>
            </button>
          );
        })}
      </div>
      <div style={{ marginTop:18, padding:'14px 18px', background:'var(--bg3)', borderLeft:'3px solid var(--gold)', fontSize:'0.82rem', color:'var(--ink)', lineHeight:1.8 }}>
        本翻译器基于 168 条真实短评训练而成。<b style={{color:'var(--gold)'}}>免责声明：</b>翻译不代表本刊立场——毕竟本刊主人两种话都是真心的。
      </div>
    </div>
  );
}

/* === N° 16 读者来信 === */
function ReaderLetters() {
  const LETTERS = [
    { from: "一位打分严格的读者",
      q: "编辑先生：贵刊主人七年看片九百六十部，只舍得打出一颗一星。请问他是否已丧失愤怒的能力？",
      a: "并未。他只是把愤怒留给了枪版画质和不隔音的影厅。" },
    { from: "一位为爱情担忧的读者",
      q: "此人看了二百二十五部爱情片，平均分却全场最低（4.29）。请问他是否已对爱情失望？",
      a: "恰恰相反——他只是被《花样年华》抬高了门槛。此后每一部爱情片，都在替王家卫受过。" },
    { from: "一位关心他的读者",
      q: "听闻贵刊主人曾连续十天、每天看片不歇。请问他还有别的生活吗？",
      a: "本刊查证后确认：那十天正是他的生活。" },
    { from: "一位困惑的读者",
      q: "他看了十六部戈达尔，五星率却只有 19%。既然不那么爱，为何还一直看？",
      a: "他自己也在问。据悉这不是爱情，是一段长达十六部的学术关系。" },
  ];
  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>
      {LETTERS.map((l, i) => (
        <div key={i} style={{ background:'var(--bg2)', border:'1px solid var(--border)', padding:'24px 26px', boxShadow:'0 1px 0 var(--border), 0 14px 30px -22px rgba(40,20,10,0.35)' }}>
          <div style={{ fontSize:'0.64rem', letterSpacing:'0.24em', color:'var(--muted)', textTransform:'uppercase', marginBottom:12, display:'flex', justifyContent:'space-between' }}>
            <span>来信 N° {i + 1}</span>
            <span style={{ fontFamily:hzDisplay, fontStyle:'italic', textTransform:'none', letterSpacing:'0.02em' }}>Courrier des lecteurs</span>
          </div>
          <p style={{ fontFamily:hzSerif, fontWeight:300, fontSize:'0.92rem', lineHeight:1.85, color:'var(--ink)' }}>
            <span style={{ float:'left', fontFamily:hzDisplay, fontSize:'2.2rem', lineHeight:0.8, color:'var(--teal)', marginRight:6, marginTop:4 }}>“</span>
            {l.q}”
          </p>
          <div style={{ textAlign:'right', fontSize:'0.76rem', color:'var(--muted)', marginTop:8, fontFamily:hzSerif }}>—— {l.from}</div>
          <div style={{ marginTop:14, paddingTop:12, borderTop:'1px dashed var(--border)' }}>
            <span style={{ fontSize:'0.66rem', letterSpacing:'0.18em', color:'var(--gold)', textTransform:'uppercase', marginRight:10 }}>本刊回复</span>
            <span style={{ fontFamily:hzSerif, fontSize:'0.9rem', lineHeight:1.8, color:'var(--text)', fontWeight:500 }}>{l.a}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* === N° 17 影迷临床诊断书 === */
function DiagnosisReport() {
  const SYMPTOMS = [
    { s: "2021 年内吞服希区柯克 12 部", d: "悬念依赖症", note: "戒断反应：看非悬疑片时反复追问「然后呢」" },
    { s: "平均评分 4.35，五星率 45%", d: "重度好评癖", note: "打分器官长期高位运转，已失去三星以下的知觉" },
    { s: "960 部影片，仅打出 1 个一星", d: "差评功能萎缩", note: "愤怒中枢七年间仅有一次成功放电记录" },
    { s: "25–50 年前的老片评分最高（4.45）", d: "时间崇拜症", note: "对当季新片免疫力低下，须经影史确认方可入口" },
    { s: "七年结识 400 位导演，仍在扩张", d: "作者收集强迫症", note: "典型行为：看完一部立刻查全部作品年表" },
  ];
  return (
    <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', boxShadow:'0 1px 0 var(--border), 0 14px 30px -22px rgba(40,20,10,0.35)' }}>
      {/* 报告抬头 */}
      <div style={{ padding:'22px 32px 16px', borderBottom:'3px double var(--rule)', display:'flex', justifyContent:'space-between', alignItems:'baseline', flexWrap:'wrap', gap:8 }}>
        <div>
          <div style={{ fontFamily:hzSerif, fontWeight:700, fontSize:'1.25rem', color:'var(--text)' }}>临床迷影学观察报告</div>
          <div style={{ fontFamily:hzDisplay, fontStyle:'italic', fontSize:'0.78rem', color:'var(--muted)', marginTop:3 }}>Rapport clinique de cinéphilie</div>
        </div>
        <div style={{ fontSize:'0.7rem', color:'var(--muted)', letterSpacing:'0.12em', textAlign:'right', lineHeight:1.9 }}>
          受检者：豆瓣 165572071<br />观察期：2019.08 — 2026.09（共 2,586 天）
        </div>
      </div>
      {/* 症状表 */}
      <div style={{ padding:'20px 32px' }}>
        {SYMPTOMS.map((x, i) => (
          <div key={i} style={{ display:'grid', gridTemplateColumns:'22px 1.2fr 130px 1.4fr', gap:14, alignItems:'baseline', padding:'11px 0', borderBottom: i < SYMPTOMS.length - 1 ? '1px solid var(--border)' : 'none' }}>
            <span style={{ fontFamily:hzDisplay, fontStyle:'italic', fontSize:'0.8rem', color:'var(--muted)' }}>{String(i + 1).padStart(2, '0')}</span>
            <span style={{ fontFamily:hzSerif, fontSize:'0.88rem', color:'var(--ink)', fontWeight:300, lineHeight:1.6 }}>{x.s}</span>
            <span style={{ fontFamily:hzSerif, fontSize:'0.88rem', color:'var(--gold)', fontWeight:700 }}>{x.d}</span>
            <span style={{ fontSize:'0.78rem', color:'var(--muted)', lineHeight:1.6 }}>{x.note}</span>
          </div>
        ))}
      </div>
      {/* 一星耻辱柱 + 诊断结论 */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0, borderTop:'1px solid var(--border)' }}>
        <div style={{ padding:'22px 32px', borderRight:'1px solid var(--border)' }}>
          <div style={{ fontSize:'0.64rem', letterSpacing:'0.24em', color:'var(--muted)', textTransform:'uppercase', marginBottom:12 }}>附件 A · 全馆唯一一星</div>
          <div style={{ border:'1px solid var(--rule)', background:'var(--bg3)', padding:'18px 20px', textAlign:'center' }}>
            <div style={{ fontFamily:hzSerif, fontWeight:700, fontSize:'1.3rem', color:'var(--text)', letterSpacing:'0.06em' }}>《权力的游戏 第八季》</div>
            <div style={{ fontSize:'0.74rem', color:'var(--gold)', letterSpacing:'0.14em', margin:'8px 0 10px' }}>★☆☆☆☆</div>
            <div style={{ fontFamily:hzSerif, fontWeight:300, fontSize:'0.82rem', color:'var(--muted)', lineHeight:1.8 }}>七年，960 部，只有它做到了。<br />2019 年，一颗星，无短评——<br />连吐槽的力气都没有留下。</div>
          </div>
        </div>
        <div style={{ padding:'22px 32px', position:'relative' }}>
          <div style={{ fontSize:'0.64rem', letterSpacing:'0.24em', color:'var(--muted)', textTransform:'uppercase', marginBottom:12 }}>诊断结论与处方</div>
          <div style={{ fontFamily:hzSerif, fontSize:'0.88rem', color:'var(--ink)', lineHeight:2, fontWeight:300 }}>
            一、每月强制观看一部评分 6.0 以下的院线片，练习愤怒；<br />
            二、尝试给侯孝贤打四星（须在医护人员陪同下进行）；<br />
            三、继续观影。<b style={{ color:'var(--gold)', fontWeight:700 }}>本病无需治疗。</b>
          </div>
          <div style={{ position:'absolute', right:28, top:14, transform:'rotate(-9deg)', border:'3px solid var(--gold)', color:'var(--gold)', padding:'6px 14px', fontFamily:hzSerif, fontWeight:900, fontSize:'1.05rem', letterSpacing:'0.18em', opacity:0.85 }}>晚期迷影症</div>
          <div style={{ textAlign:'right', marginTop:16, fontFamily:hzDisplay, fontStyle:'italic', fontSize:'0.92rem', color:'var(--muted)' }}>签字：Dr. Cinéma — 本诊断不可逆，亦不受理上诉。</div>
        </div>
      </div>
    </div>
  );
}

/* === N° 18 最终判词 === */
function VerdictStamps() {
  const STAMPS = [
    { t: "作者论信徒", c: "var(--gold)", r: -4 },
    { t: "华语新电影之友", c: "var(--teal)", r: 3 },
    { t: "时间的信任者", c: "var(--rose)", r: -2 },
    { t: "希区柯克康复期", c: "var(--teal)", r: 5 },
    { t: "银河映像编外人员", c: "var(--gold)", r: -5 },
    { t: "默片也不放过", c: "var(--rose)", r: 2 },
    { t: "戈达尔学术伴侣", c: "var(--teal)", r: -3 },
    { t: "五星慈善家", c: "var(--gold)", r: 4 },
  ];
  return (
    <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', boxShadow:'0 1px 0 var(--border), 0 14px 30px -22px rgba(40,20,10,0.35)', padding:'40px 36px', textAlign:'center' }}>
      <div style={{ fontSize:'0.64rem', letterSpacing:'0.3em', color:'var(--muted)', textTransform:'uppercase', marginBottom:26 }}>护照查验 · 以下印章均有据可查</div>
      <div style={{ display:'flex', flexWrap:'wrap', gap:'18px 22px', justifyContent:'center', maxWidth:640, margin:'0 auto' }}>
        {STAMPS.map((s, i) => (
          <span key={i} style={{
            display:'inline-block', transform:'rotate(' + s.r + 'deg)',
            border:'2.5px solid ' + s.c, color:s.c, padding:'7px 16px',
            fontFamily:hzSerif, fontWeight:900, fontSize:'1rem', letterSpacing:'0.14em', opacity:0.8,
          }}>{s.t}</span>
        ))}
      </div>
      {/* 圆形骑缝章 */}
      <div style={{ margin:'34px auto 0', width:148, height:148, borderRadius:'50%', border:'3px double var(--gold)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:4, transform:'rotate(-7deg)', color:'var(--gold)', opacity:0.85 }}>
        <div style={{ fontSize:'0.56rem', letterSpacing:'0.26em' }}>CAHIER DU SPECTATEUR</div>
        <div style={{ fontFamily:hzSerif, fontWeight:900, fontSize:'1.15rem', letterSpacing:'0.1em' }}>无可救药</div>
        <div style={{ fontFamily:hzSerif, fontWeight:700, fontSize:'0.8rem', letterSpacing:'0.2em' }}>迷影认证</div>
        <div style={{ fontSize:'0.56rem', letterSpacing:'0.22em' }}>EST. 2019</div>
      </div>
      <p style={{ fontFamily:hzSerif, fontWeight:300, fontSize:'0.98rem', color:'var(--ink)', lineHeight:2, marginTop:30, maxWidth:560, marginLeft:'auto', marginRight:'auto' }}>
        综合判定：<b style={{ color:'var(--gold)', fontWeight:700 }}>无可救药的迷影者</b>（<i style={{ fontFamily:hzDisplay }}>Cinéphile incurable</i>）。
        <br />处置意见：不予矫正，继续观看。
      </p>
    </div>
  );
}

Object.assign(window, { JargonTranslator, ReaderLetters, DiagnosisReport, VerdictStamps });
