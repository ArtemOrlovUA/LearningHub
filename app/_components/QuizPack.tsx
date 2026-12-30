import css from './QuizPack.module.css';

const wobble = (i: number, k: number) => {
  const v = Math.sin(i * 91.7 + k) * 43758.5;
  return v - Math.floor(v) - 0.5;
};

const SHEETS = Array.from({ length: 14 }, (_, i) => {
  const c = 150 + i * 5;
  return {
    background: `rgb(${c} ${c - 4} ${c - 12})`,
    transform: `translate3d(${(wobble(i, 1) * 7).toFixed(1)}px, ${(wobble(i, 2) * 7).toFixed(1)}px, ${i * 6}px) rotateZ(${(wobble(i, 3) * 2.4).toFixed(2)}deg)`,
  };
});

/** A pack of paper with the name of the quiz on top. Put `tilt` on a parent to make it turn. */
export default function QuizPack({ name, note }: { name: string; note?: string }) {
  return (
    <div className={css.stage} aria-hidden="true">
      <div className={`${css.pack} solid`}>
        <div className={css.glow} />
        <div className={css.shadow} />
        {SHEETS.map((style, i) => (
          <div key={i} className={`sheet ${css.edge}`} style={style} />
        ))}
        <div key={name} className={`sheet ${css.edge} ${css.cover}`}>
          <span
            className={css.name}
            style={{ fontSize: name.length > 34 ? 22 : name.length > 16 ? 28 : 40 }}>
            {name}
          </span>
          {note && <span className="text-[15px] text-ink-soft">{note}</span>}
        </div>
      </div>
    </div>
  );
}
