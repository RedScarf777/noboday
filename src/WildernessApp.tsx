import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Copy } from "lucide-react";

const works = [
  { orientation: "landscape", title: "国风动画《狐桃桃与老神仙》系列", role: "编剧", result: "央视上线项目", image: "/hutaotao-poster.webp", link: "https://v.qq.com/x/cover/mzc00200tt3iwq7.html", tone: "vermilion" },
  { orientation: "landscape", title: "喜马拉雅音频故事《山猫神捕》", role: "编剧/策划", result: "项目评分 9.6 分，170 万播放", image: "/mountain-cat-poster.webp", link: "https://www.ximalaya.com/album/77642883", tone: "blue" },
  { orientation: "landscape", title: "文史教育自媒体（百万粉丝）", role: "项目主笔/文史播客策划", result: "百万级播放，重塑历史叙事", image: "/history-account-poster.webp", link: "https://v.douyin.com/18Yz33k7DWA", tone: "ink" },
  { orientation: "landscape", title: "海底小纵队学海探秘之超级探险家", role: "编剧", result: "专注动物与地理科普", image: "/super-explorer-poster.webp", link: "https://v.youku.com/v_show/id_XNjQzMjQ2MjI2MA==.html?spm=a2hkm.8166622.PhoneSokuProgram_1.dchapters_1&s=eaaf6adc35504c11a2a9", tone: "sky" },
  { orientation: "portrait", title: "省级科普影片／非遗展陈", role: "内容策划/现场调研", result: "让传统文化在现代空间呼吸", image: "/exhibition-poster.webp", link: "https://mp.weixin.qq.com/s/ZUYAoHh1fPoW93qwn6oo_A", tone: "sand" },
  { orientation: "landscape", title: "纪录短片《山间候鸟》", role: "导演/策划", result: "独立纪录片探索", image: "/mountain-birds-poster.webp", link: "https://www.xinpianchang.com/a11740933?from=webShare&channel=copyLink", tone: "slate" },
  { orientation: "landscape", title: "安全教育主题系列动画《森林救援队》", role: "编剧/策划", result: "AIGC动画项目", image: "/forest-rescue-poster.webp", link: "https://v.qq.com/x/cover/mzc003a3n8k2fz2/z3296gxi797.html", tone: "green" },
];

const paths = [
  { year: "2020", title: "确立方向", brief: "大学期间参加电影频道（CCTV-6）的优创短片计划，成功入围。", detail: ["原创作品《白日梦梦》获官方支持，成功斩获组委会 10 万元资金扶持，正式踏入影视行业。", "我担任导演及编剧，负责原剧本改编、现场拍摄及制作统筹工作。"] },
  { year: "2022", title: "项目进阶", brief: "经历过从剧本到成片的完整链路，熟悉协作逻辑，不纸上谈兵。", detail: ["曾深度参与《海底小纵队》《狐桃桃与老神仙》等知名 IP 的全流程创作，作品涵盖院线电影、腾讯/优酷上线剧集及喜马拉雅音频故事。", "同时，我能将叙事能力跨界应用于文旅与科普领域，负责过中国非遗馆、省科学技术馆等多个国家级及省级展馆的剧本策划与内容落地。"] },
  { year: "2025", title: "内容主笔", brief: "在互联网摸爬滚打过，懂大众传播，也懂怎么调动情绪。", detail: ["在短视频与知识付费领域，我曾深度操盘百万级文史教育账号，担任幕后主笔，产出过多条百万播放、高互动的爆款内容，对开篇节奏与完播留存有较成熟的把控。", "我不只负责前端引流，更具备将碎片化内容“产品化”的能力。通过设计深度文学大纲，我配合团队完成了从短视频引流到视频/音频课程开发的全链路闭环，并策划、参与创作了《少年中国史》系列睡前播客。"] },
  { year: "2026", title: "AI+编剧", brief: "AI时代，尝试一些新工具，探索叙事新可能", detail: ["作为 AI 工具的深度使用者，我正在积极探索将 AI 融入前期策划、角色设定与剧本创作的工作流。这种探索不仅提升了开发效率，更让我思考如何利用新技术重构故事形态。", "目前，我独立负责少儿动画及科普项目的核心编剧工作，覆盖从前期资料研究、故事架构到分镜设计及后续修改的全流程，推动项目从创意开发到成稿交付。"] },
];

const anchors = [
  { id: "about", label: "关于" },
  { id: "works", label: "作品" },
  { id: "path", label: "路径" },
  { id: "contact", label: "联系" },
];

function moveSpotlight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--pointer-x", `${event.clientX - bounds.left}px`);
  event.currentTarget.style.setProperty("--pointer-y", `${event.clientY - bounds.top}px`);
}

function InkTrailCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    type InkPoint = { x: number; y: number; born: number; size: number };
    const points: InkPoint[] = [];
    let lastPoint: { x: number; y: number } | null = null;
    let frame: number | null = null;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const addPoint = (x: number, y: number) => {
      points.push({ x, y, born: performance.now(), size: 1.1 + Math.random() * 1.6 });
      if (points.length > 260) points.splice(0, points.length - 260);
    };

    const onMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const next = { x: event.clientX, y: event.clientY };
      if (lastPoint) {
        const distance = Math.hypot(next.x - lastPoint.x, next.y - lastPoint.y);
        const steps = Math.max(1, Math.min(32, Math.floor(distance / 7)));
        for (let index = 1; index <= steps; index += 1) {
          const progress = index / steps;
          addPoint(lastPoint.x + (next.x - lastPoint.x) * progress, lastPoint.y + (next.y - lastPoint.y) * progress);
        }
      } else addPoint(next.x, next.y);
      lastPoint = next;
      if (frame === null) frame = window.requestAnimationFrame(draw);
    };
    const resetTrail = (event: globalThis.PointerEvent) => {
      if (event.relatedTarget === null) lastPoint = null;
    };

    const draw = (now: number) => {
      frame = null;
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      context.fillStyle = "rgb(37, 58, 54)";
      for (let index = points.length - 1; index >= 0; index -= 1) {
        const point = points[index];
        const age = now - point.born;
        if (age > 500) {
          points.splice(index, 1);
          continue;
        }
        const fade = age < 100 ? 1 : 1 - (age - 100) / 400;
        context.beginPath();
        context.globalAlpha = Math.max(0, fade) * .18;
        context.arc(point.x, point.y, point.size + age / 900, 0, Math.PI * 2);
        context.fill();
      }
      if (points.length) frame = window.requestAnimationFrame(draw);
      else lastPoint = null;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerout", resetTrail);
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", resetTrail);
    };
  }, []);

  return <canvas ref={canvasRef} className="ink-trail-canvas" aria-hidden="true" />;
}

export default function WildernessApp() {
  const [activePath, setActivePath] = useState(0);
  const [activeWork, setActiveWork] = useState(0);
  const [workView, setWorkView] = useState<"gallery" | "index">("gallery");
  const [activeSection, setActiveSection] = useState("top");
  const [copied, setCopied] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const worksRef = useRef<HTMLElement>(null);
  const focusedCoverRef = useRef<HTMLAnchorElement>(null);
  const focusCoverOnChange = useRef<"scroll" | "preserve" | null>(null);
  const swipe = useRef<{ id: number; x: number; y: number; dragging: boolean; width: number } | null>(null);
  const suppressClickUntil = useRef(0);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: .25 });
  const heroY = useTransform(heroProgress, [0, 1], [0, 50]);
  const current = paths[activePath];
  const normalizedWorkIndex = ((activeWork % works.length) + works.length) % works.length;
  const selectedWork = works[normalizedWorkIndex];

  useEffect(() => {
    const sections = [heroRef.current, ...anchors.map(({ id }) => document.getElementById(id))];
    let frame: number | null = null;
    let active = "";
    const updateSection = () => {
      frame = null;
      const readingLine = window.innerHeight * .38;
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let next = atBottom ? "contact" : "top";
      if (!atBottom && window.scrollY > 1) {
        for (const section of sections) {
          if (section && section.getBoundingClientRect().top <= readingLine) next = section.id;
        }
      }
      if (next !== active) {
        active = next;
        setActiveSection(next);
      }
    };
    const scheduleUpdate = () => {
      if (frame === null) frame = window.requestAnimationFrame(updateSection);
    };
    updateSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    if (!focusCoverOnChange.current || workView !== "gallery") return;
    const shouldScroll = focusCoverOnChange.current === "scroll";
    focusCoverOnChange.current = null;
    if (shouldScroll) worksRef.current?.scrollIntoView({ block: "start" });
    focusedCoverRef.current?.focus({ preventScroll: true });
  }, [activeWork, workView]);

  const copyWechat = async () => {
    await navigator.clipboard?.writeText("RedScarf777");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const beginWorkSwipe = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    const width = focusedCoverRef.current?.clientWidth || event.currentTarget.clientWidth;
    swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false, width };
    suppressClickUntil.current = 0;
  };

  const moveWorkSwipe = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current;
    if (!start || start.id !== event.pointerId) return;
    const deltaX = event.clientX - start.x;
    const deltaY = Math.abs(event.clientY - start.y);
    const stage = event.currentTarget;
    if (!start.dragging) {
      if (deltaY > 12 && deltaY > Math.abs(deltaX)) {
        swipe.current = null;
        return;
      }
      if (Math.abs(deltaX) < 12 || Math.abs(deltaX) < deltaY * 1.25) return;
      start.dragging = true;
      stage.setPointerCapture(event.pointerId);
      stage.dataset.dragging = "";
    }
    if (!reducedMotion) {
      const limit = start.width * .48;
      const shift = Math.max(-limit, Math.min(limit, deltaX * .88));
      stage.style.setProperty("--gallery-drag", `${shift}px`);
    }
  };

  const finishWorkSwipe = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const start = swipe.current;
    if (!start || start.id !== event.pointerId) return;
    swipe.current = null;
    const stage = event.currentTarget;
    delete stage.dataset.dragging;
    stage.style.removeProperty("--gallery-drag");
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    if (!start.dragging || cancelled) return;
    suppressClickUntil.current = performance.now() + 400;
    const deltaX = event.clientX - start.x;
    if (Math.abs(deltaX) >= Math.max(33, Math.min(58, start.width * .12))) setActiveWork(previous => previous + (deltaX < 0 ? 1 : -1));
  };

  const navigateGallery = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    if (event.target === focusedCoverRef.current) focusCoverOnChange.current = "preserve";
    setActiveWork(previous => previous + (event.key === "ArrowRight" ? 1 : -1));
  };

  const turnPathPage = () => {
    if (!window.matchMedia("(max-width: 620px)").matches) return;
    setActivePath(previous => (previous + 1) % paths.length);
  };

  const selectWork = (index: number) => {
    setActiveWork(previous => {
      const current = ((previous % works.length) + works.length) % works.length;
      let distance = index - current;
      if (distance > works.length / 2) distance -= works.length;
      if (distance < -works.length / 2) distance += works.length;
      return previous + distance;
    });
  };

  return (
    <main className="wilderness-page">
      <InkTrailCanvas />
      <motion.div className="journey-progress" style={{ scaleX: progress }} />
      <nav className="trail-nav" aria-label="页面导航"><a href="#top" className="trail-mark"><span>哞</span>的故事宇宙</a><div>{anchors.map(({ id, label }) => <a key={id} href={`#${id}`} className={activeSection === id ? "is-current" : ""} aria-current={activeSection === id ? "location" : undefined}>{label}</a>)}</div></nav>
      <section id="top" ref={heroRef} className="wild-hero" onPointerMove={event => { if (reducedMotion || event.pointerType !== "mouse") return; moveSpotlight(event); const bounds = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty("--hero-depth-x", `${((event.clientX - bounds.left) / bounds.width - .5) * 18}px`); event.currentTarget.style.setProperty("--hero-depth-y", `${((event.clientY - bounds.top) / bounds.height - .5) * 12}px`); }} onPointerLeave={event => { event.currentTarget.style.setProperty("--hero-depth-x", "0px"); event.currentTarget.style.setProperty("--hero-depth-y", "0px"); }}>
        <motion.div className="wild-hero-scene" style={reducedMotion ? undefined : { y: heroY }} aria-hidden="true"><div className="wild-hero-image" /><div className="hero-cloud-drift" /><div className="hero-foreground-breathe" /></motion.div><div className="hero-pointer-light" /><div className="hero-contours" aria-hidden="true"><i /><i /><i /></div>
        <motion.div initial={reducedMotion ? false : { opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }} className="cliff-inscription">
          <div className="story-title" aria-label="写故事的人"><svg viewBox="0 0 620 160" aria-hidden="true"><motion.text x="310" y="118" textAnchor="middle" className="story-title-stroke" initial={reducedMotion ? false : { strokeDashoffset: 1800 }} animate={{ strokeDashoffset: 0 }} transition={{ duration: 1.85, ease: [0.22, 1, 0.36, 1], delay: .2 }}>写故事的人</motion.text><motion.text x="310" y="118" textAnchor="middle" className="story-title-fill" initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .7, delay: 1.35 }}>写故事的人</motion.text></svg></div><motion.p className="mobile-hero-subtitle" initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: 1.65 }}>THE STORYTELLER</motion.p>
        </motion.div>
      </section>

      <section id="about" className="camp-section section-space"><div className="page-shell camp-layout">
        <motion.article initial={reducedMotion ? false : { opacity: .82, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .25 }} transition={{ duration: .75 }} className="scroll-note" onPointerMove={moveSpotlight}>
          <span className="note-spotlight" /><h2>关于我</h2><p><strong className="about-lead">00后小登，INFJ</strong>这几年折腾的东西比较杂：拍过创投里的独立短片，做过热门 IP 的动画剧集；在喜马拉雅写过儿童故事，也主笔过播放千万的视频文案。偶尔也会跑跑线下，为不说话的非遗做好表达。</p><blockquote>哞的一声就在键盘上开犁！</blockquote><img className="idea-bear" src="/自嘲熊有主意了.gif" alt="自嘲熊有主意了" loading="lazy" decoding="async" />
        </motion.article>
        <div className="featured-works">{[
          { orientation: "landscape", title: "院线电影《海底小纵队：海啸大危机》", image: "/octonauts-poster.webp", tags: ["累计3300万票房", "编剧"], link: "https://v.youku.com/v_show/id_XNjQ4NDY5OTMwOA==.html?spm=a2hkm.8166622.PhoneSokuProgram_1.dplaybutton&s=deaa218d0a024029ab36" },
          { orientation: "landscape", title: "创投短片《白日梦梦》", image: "/daydream-poster.webp", tags: ["电影频道优创计划扶持", "导演、编剧"], link: "https://www.xinpianchang.com/a11616353?from=webShare&channel=copyLink" },
        ].map((item, index) => <motion.a key={item.title} href={item.link} target="_blank" rel="noopener noreferrer" onPointerMove={moveSpotlight} initial={reducedMotion ? false : { opacity: .82, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .3 }} transition={{ duration: .7, delay: index * .12 }} className={`monolith ${item.orientation}`}><span className="monolith-light" /><div className="monolith-window"><img src={item.image} alt={item.title} loading="lazy" decoding="async" /></div><div className="monolith-copy"><h3>{item.title}</h3><div className="monolith-tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div></motion.a>)}</div>
      </div></section>

      <section id="works" ref={worksRef} className="coordinates-section section-space"><div className="page-shell"><header className="section-heading work-heading"><h2>快码加编</h2><div className="work-view-switch" role="group" aria-label="作品浏览方式"><button type="button" className={workView === "gallery" ? "active" : ""} aria-pressed={workView === "gallery"} onClick={() => setWorkView("gallery")}>封面</button><button type="button" className={workView === "index" ? "active" : ""} aria-pressed={workView === "index"} onClick={() => setWorkView("index")}>目录</button></div></header>
        {workView === "gallery" ? <div className="fan-gallery" role="group" aria-roledescription="轮播" aria-label="作品封面流" onKeyDown={navigateGallery}>
          <div className="fan-stage"
            onPointerDown={beginWorkSwipe}
            onPointerMove={moveWorkSwipe}
            onPointerUp={event => finishWorkSwipe(event)}
            onPointerCancel={event => finishWorkSwipe(event, true)}
            onPointerLeave={event => { if (!swipe.current?.dragging) finishWorkSwipe(event, true); }}
            onLostPointerCapture={event => { if (event.target === event.currentTarget) finishWorkSwipe(event, true); }}
            onClickCapture={event => {
              if (event.detail === 0 || performance.now() > suppressClickUntil.current) return;
              event.preventDefault();
              event.stopPropagation();
              suppressClickUntil.current = 0;
            }}>
            {Array.from({ length: 7 }, (_, slot) => {
              const offset = slot - 3;
              const virtualIndex = activeWork + offset;
              const index = ((virtualIndex % works.length) + works.length) % works.length;
              const work = works[index];
              const offsetClass = offset < 0 ? `n${Math.abs(offset)}` : `p${offset}`;
              const poster = <img src={work.image} alt="" loading="lazy" decoding="async" draggable={false} />;
              return <div key={virtualIndex} className={`fan-card fan-offset-${offsetClass} tone-${work.tone}`}>
                {offset === 0 ? (
                  <a ref={focusedCoverRef} className="fan-card-image" href={work.link} target="_blank" rel="noopener noreferrer" aria-label={`打开${work.title}`} draggable={false}>{poster}</a>
                ) : (
                  <button className="fan-card-image" type="button" tabIndex={-1} aria-label={`切换到${work.title}`} onClick={() => setActiveWork(virtualIndex)}>{poster}</button>
                )}
              </div>;
            })}
          </div>
          <div className="fan-card-meta">
            <div aria-live="polite" aria-atomic="true">
              <motion.div key={selectedWork.title} className="fan-meta-copy" initial={reducedMotion ? false : { opacity: .66 }} animate={{ opacity: 1 }} transition={{ duration: .2 }}>
                <h3>{selectedWork.title}</h3>
                <div className="fan-meta-facts"><span><b>ROLE</b><em>{selectedWork.role}</em></span><span><b>POSITION</b><em>{selectedWork.result}</em></span></div>
              </motion.div>
            </div>
            <div className="fan-controls">
              <button type="button" aria-label="上一部作品" onClick={() => setActiveWork(previous => previous - 1)}><ArrowLeft size={17} /></button>
              <div>{works.map((item, index) => <button key={item.title} type="button" aria-label={`切换到${item.title}`} aria-current={normalizedWorkIndex === index ? "true" : undefined} className={normalizedWorkIndex === index ? "active" : ""} onClick={() => selectWork(index)} />)}</div>
              <button type="button" aria-label="下一部作品" onClick={() => setActiveWork(previous => previous + 1)}><ArrowRight size={17} /></button>
            </div>
          </div>
        </div> : <motion.div className="work-index" initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .28 }} aria-label="作品目录">{works.map((work, index) => <button type="button" key={work.title} className="work-index-card" onClick={() => { focusCoverOnChange.current = "scroll"; selectWork(index); setWorkView("gallery"); }} aria-label={`查看${work.title}`}><span className="work-index-image"><img src={work.image} alt="" loading="lazy" decoding="async" /></span><span className="work-index-title">{work.title}</span><span className="work-index-role">{work.role}</span></button>)}</motion.div>}
      </div></section>

      <section id="path" className="path-section section-space"><div className="page-shell path-shell"><header className="section-heading path-heading"><h2>成长路径</h2></header><div className="map-panel">
        <div className="year-flags"><motion.span className="year-progress" animate={{ height: `${(activePath / (paths.length - 1)) * 100}%` }} transition={{ duration: .45, ease: "easeOut" }} />{paths.map((item, index) => <button key={item.year} type="button" onClick={() => setActivePath(index)} aria-pressed={activePath === index} className={activePath === index ? "active" : ""}><i /><span><strong>{item.year}</strong><small>{item.title}</small></span></button>)}</div>
        <AnimatePresence mode="wait"><motion.article key={current.year} initial={{ opacity: 0, y: 24, rotate: -.4 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: -18, rotate: .4 }} transition={{ duration: .42, ease: [0.22, 1, 0.36, 1] }} className="route-scroll" onClick={turnPathPage}><h4>{current.brief}</h4>{current.detail.map(text => <p key={text}>{text}</p>)}</motion.article></AnimatePresence>
      </div></div></section>

      <footer id="contact" className="cliff-footer"><div className="stars" /><div className="shooting-star" /><div className="page-shell footer-content"><motion.div className="footer-call" initial={{ opacity: 0, y: 34 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .45 }} transition={{ duration: .72, ease: [0.22, 1, 0.36, 1] }}><h2>有个好故事<br />想聊聊？</h2></motion.div><motion.div className="contact-stone" initial={{ opacity: 0, y: 38 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .4 }} transition={{ duration: .78, delay: .12, ease: [0.22, 1, 0.36, 1] }}><div className="avatar-space"><img src="/momo-avatar.webp" alt="哞哞头像" loading="lazy" decoding="async" /></div><div className="contact-copy"><p>微信</p><strong>RedScarf777</strong></div><button type="button" aria-label={copied ? "微信号已复制" : "复制微信号"} onClick={copyWechat} className={copied ? "copied" : ""}>{copied ? <Check size={18} /> : <Copy size={18} />}</button></motion.div></div><div className="cliff-edge" /></footer>
    </main>
  );
}
