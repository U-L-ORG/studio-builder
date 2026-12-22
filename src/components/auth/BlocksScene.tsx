/** Decoration for the log-in page: a small site on the builder's squares, with its last block dragged into place. */
export function BlocksScene() {
  return (
    <div className="sb-scene" aria-hidden="true">
      <div className="sb-scene-page">
        <div className="sb-scene-block" data-at="nav">
          <i className="sb-scene-dot" />
          <i className="sb-scene-line" />
          <i className="sb-scene-line" />
          <i className="sb-scene-line" />
          <i className="sb-scene-pill" />
        </div>
        <div className="sb-scene-block" data-at="hero">
          <span className="sb-scene-headline">{"Built block\nby block."}</span>
          <i className="sb-scene-line" />
          <i className="sb-scene-line" data-short />
          <i className="sb-scene-pill" />
        </div>
        <div className="sb-scene-block" data-at="chart">
          {[34, 52, 44, 70, 60, 92].map((height, i) => (
            <i key={i} style={{ height: `${height}%` }} />
          ))}
        </div>
        <div className="sb-scene-block" data-at="people">
          {[1, 2, 3].map((n) => (
            <span key={n}>
              <i className="sb-scene-face" data-who={n} />
              <i className="sb-scene-line" />
            </span>
          ))}
        </div>
        <div className="sb-scene-block" data-at="form">
          <i className="sb-scene-input" />
          <i className="sb-scene-input" />
          <i className="sb-scene-pill" />
        </div>
        <div className="sb-scene-drop" />
        <div className="sb-scene-block" data-at="image">
          <svg viewBox="0 0 500 400" preserveAspectRatio="xMidYMid slice">
            <rect className="sky" width="500" height="400" />
            <circle className="sun" cx="352" cy="138" r="54" />
            <path className="far" d="M0 262 C90 190 150 178 230 236 S400 300 500 214 V400 H0Z" />
            <path className="near" d="M0 338 C120 262 220 288 310 326 S440 352 500 306 V400 H0Z" />
          </svg>
          <span className="sb-scene-select">
            <b>Image</b>
          </span>
          <svg className="sb-scene-cursor" viewBox="0 0 20 22">
            <path d="M2 2 L17 11 L10 12.5 L6.5 19 Z" />
          </svg>
        </div>
      </div>
    </div>
  );
}
