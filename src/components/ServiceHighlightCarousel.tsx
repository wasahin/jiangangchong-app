import { useEffect, useState } from 'react';
import premiumWashCare from '@/assets/highlights/premium-wash-care.webp.asset.json';
import herbalWashCare from '@/assets/highlights/herbal-wash-care.webp.asset.json';

type HighlightSlide = {
  id: string;
  title: string;
  alt: string;
  image: string;
};

// Add future campaign artwork here; rotation, controls and enlarged previews stay unchanged.
const HIGHLIGHTS: HighlightSlide[] = [
  {
    id: 'premium-wash-care',
    title: '清爽精致洗',
    alt: '清爽精致洗，升级进口戴维斯香波，九大功能香波精准解决毛发问题',
    image: premiumWashCare.url,
  },
  {
    id: 'herbal-wash-care',
    title: '天然草本驱虫香波',
    alt: '天然草本驱虫香波，草本驱虫科技与七日香气防护盾',
    image: herbalWashCare.url,
  },
];

const ROTATION_MS = 5000;

export function ServiceHighlightCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const current = HIGHLIGHTS[active] ?? HIGHLIGHTS[0]!;

  useEffect(() => {
    if (paused || zoomImage || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActive((index) => (index + 1) % HIGHLIGHTS.length);
    }, ROTATION_MS);
    return () => window.clearInterval(timer);
  }, [paused, zoomImage]);

  useEffect(() => {
    if (!zoomImage) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoomImage(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [zoomImage]);

  return (
    <section
      className="service-highlights"
      aria-roledescription="carousel"
      aria-label="精洗护理推介"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
    >
      <div className="service-highlight-header">
        <div className="service-highlight-title-group">
          <span className="brand-paw-tag">
            <span className="brand-paw-tag-icon" aria-hidden="true" />
            精洗推介
          </span>
          <p className="service-highlight-kicker">CARE SELECTION</p>
        </div>
        <div className="service-highlight-arrows">
          <button
            type="button"
            aria-label="上一张推介"
            onClick={() => setActive((active - 1 + HIGHLIGHTS.length) % HIGHLIGHTS.length)}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="下一张推介"
            onClick={() => setActive((active + 1) % HIGHLIGHTS.length)}
          >
            →
          </button>
        </div>
      </div>

      <button
        type="button"
        className="service-highlight-frame"
        aria-label={`放大查看：${current.title}`}
        onClick={() => setZoomImage(current.image)}
      >
        {HIGHLIGHTS.map((slide, index) => (
          <img
            key={slide.id}
            src={slide.image}
            alt={index === active ? slide.alt : ''}
            aria-hidden={index !== active}
            className={`service-highlight-image ${index === active ? 'is-active' : ''}`}
            draggable={false}
          />
        ))}
        <span className="service-highlight-zoom" aria-hidden="true">⤢</span>
      </button>

      <div className="service-highlight-footer">
        <p aria-live="polite">{current.title}</p>
        <div className="service-highlight-dots" role="group" aria-label="选择精洗推介">
          {HIGHLIGHTS.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`显示第${index + 1}张：${slide.title}`}
              aria-current={active === index}
              onClick={() => setActive(index)}
            >
              <span />
            </button>
          ))}
        </div>
      </div>

      {zoomImage && (
        <div
          className="service-highlight-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${current.title}大图`}
          onClick={() => setZoomImage(null)}
        >
          <img src={zoomImage} alt={current.alt} />
          <button type="button" aria-label="关闭推介大图" onClick={() => setZoomImage(null)}>×</button>
        </div>
      )}
    </section>
  );
}
