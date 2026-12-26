// Page CSS shared by the 3D explainers (class prefix v3-). Each page adds its own
// legend colours (.sw-*) and any extras.
export const PAGE_CSS = `
:root{--mono:var(--or-font)}
*{box-sizing:border-box}
.v3-page{width:min(1160px,100% - 36px);margin:var(--or-s7) auto var(--or-s8)}
.v3-top{margin-bottom:var(--or-s6)}
button{font:inherit}
button:focus-visible,.v3-canvas:focus-visible{outline:3px solid var(--or-teal-deep);outline-offset:3px}
.v3-figure{margin:0 auto;max-width:820px}
.v3-plate{background:var(--or-surface);border:1px solid var(--or-line);border-radius:var(--or-radius);padding:14px 14px 10px;box-shadow:var(--or-shadow)}
.v3-corners{display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;padding:2px 7px 8px;font-size:var(--or-fs-xs);color:var(--or-muted)}
.v3-corner[data-corner="fig"]{font:700 var(--or-fs-xs)/1 var(--mono)}
.v3-corner[data-corner="title"]{font-weight:650;color:var(--or-ink)}
.v3-corner[data-corner="hint"]{font-size:var(--or-fs-xs)}
.v3-stage{position:relative;border-radius:14px;overflow:hidden}
.v3-canvas{display:block;width:100%;height:auto;aspect-ratio:var(--v3-aspect,1/1.05);cursor:grab;border-radius:14px}
.v3-canvas:active{cursor:grabbing}
.v3-fallback-svg{display:block;width:100%;height:auto}
.v3-fallback-note{margin:0 4px 8px;font-size:var(--or-fs-xs);color:var(--or-muted)}
.no-webgl .v3-controls,.no-webgl .v3-stage-copy,.no-webgl .v3-help,.no-webgl .v3-readout,.no-webgl [data-corner="hint"]{display:none}
.v3-readout{margin:8px 4px 0;min-height:1.6em;font-size:var(--or-fs-sm);color:var(--or-muted)}
.v3-readout.is-on{color:var(--or-ink);font-weight:650}
.v3-why{font-weight:400}
.v3-caption{margin:12px 4px 4px;font-size:var(--or-fs-xs);color:var(--or-text);line-height:1.55}
.v3-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:14px 2px 0}
.v3-seg{display:inline-flex;border:1px solid var(--or-line);border-radius:var(--or-radius-sm);overflow:hidden;background:var(--or-surface)}
.v3-seg button{font:650 var(--or-fs-xs)/1 var(--mono);padding:10px 12px;border:0;border-right:1px solid var(--or-line);background:transparent;color:var(--or-text);cursor:pointer;white-space:nowrap}
.v3-seg button,.v3-action{min-height:44px}
.v3-seg button:last-child{border-right:0}
.v3-seg button[aria-pressed="true"]{background:var(--or-ink);color:var(--or-surface)}
.v3-action{border:1px solid var(--or-line);background:var(--or-surface);color:var(--or-muted);border-radius:var(--or-radius-sm);padding:9px 14px;font-size:var(--or-fs-xs);font-weight:650;cursor:pointer}
.v3-action:hover,.v3-seg button:hover{filter:brightness(.96)}
.v3-help{margin:10px 2px;color:var(--or-muted);font-size:var(--or-fs-xs)}
.v3-legend{display:flex;flex-wrap:wrap;gap:7px 16px;padding:11px 2px 4px;border-top:1px solid var(--or-line);font-size:var(--or-fs-xs);color:var(--or-text)}
.v3-key{display:inline-flex;align-items:center;gap:7px;white-space:nowrap}
.sw{width:17px;height:7px;border-radius:4px;display:inline-block;flex:none}
.v3-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:26px 0 0}
.v3-cards article{background:var(--or-surface);border:1px solid var(--or-line);border-radius:var(--or-radius);padding:15px 17px}
.v3-cards h3{margin:0 0 5px;font-size:var(--or-fs-sm);color:var(--or-ink)}
.v3-cards p{margin:0;font-size:var(--or-fs-sm);color:var(--or-text)}
.v3-cards .v3-warn{background:var(--or-page)}
.v3-note{margin:24px 2px 0;padding-top:14px;border-top:1px solid var(--or-line);color:var(--or-muted);font-size:var(--or-fs-xs)}
@media (max-width:960px){.v3-cards{grid-template-columns:repeat(2,1fr)}}
@media (max-width:720px){
  .v3-page{width:min(100% - 22px,620px);margin:24px auto 52px}
  .v3-plate{padding:10px 8px 8px}
  .v3-corners{gap:8px;padding:1px 3px 7px}
  .v3-corner[data-corner="hint"]{display:none}
  .v3-views{width:100%;display:flex}
  .v3-views button{flex:1;padding:10px 4px;font-size:var(--or-fs-xs)}
  .v3-action{flex:1}
  .v3-cards{grid-template-columns:1fr;gap:10px}
}
.v3-stage-copy{margin:12px 2px 4px;max-width:720px;color:var(--or-ink);font-size:var(--or-fs-sm);min-height:3.2em}
`;
