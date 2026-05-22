const alignMap: Record<string, { h: 'MIN' | 'CENTER' | 'MAX'; v: 'MIN' | 'CENTER' | 'MAX' }> = {
  'top-left':       { h: 'MIN',    v: 'MIN' },
  'top-center':     { h: 'CENTER', v: 'MIN' },
  'top-right':      { h: 'MAX',    v: 'MIN' },
  'center-left':    { h: 'MIN',    v: 'CENTER' },
  'center-center':  { h: 'CENTER', v: 'CENTER' },
  'center-right':   { h: 'MAX',    v: 'CENTER' },
  'bottom-left':    { h: 'MIN',    v: 'MAX' },
  'bottom-center':  { h: 'CENTER', v: 'MAX' },
  'bottom-right':   { h: 'MAX',    v: 'MAX' },
};

const posX = { MIN: 0, CENTER: 0.5, MAX: 1 } as const;
const posY = { MIN: 0, CENTER: 0.5, MAX: 1 } as const;

figma.on('run', ({ command }: RunEvent) => {
  const selection = figma.currentPage.selection;
  const align = alignMap[command];

  if (!align) return figma.closePlugin();

  if (selection.length === 0) {
    figma.notify('Select at least one layer');
    figma.closePlugin();
    return;
  }

  for (const node of selection) {
    const parent = node.parent;
    if (!parent || !('width' in parent) || !('height' in parent)) continue;
    if (!('constraints' in node)) continue;

    node.x = (parent.width - node.width) * posX[align.h];
    node.y = (parent.height - node.height) * posY[align.v];

    const c = node.constraints;
    node.constraints = {
      horizontal: canSet(c.horizontal) ? align.h : c.horizontal,
      vertical: canSet(c.vertical) ? align.v : c.vertical,
    };
  }

  figma.closePlugin();
});

function canSet(value: ConstraintType): boolean {
  return value !== 'SCALE' && value !== 'STRETCH';
}
