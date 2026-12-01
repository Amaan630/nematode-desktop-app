// A segmented semicircle. Each action owns its label and icon; the slice count follows the registry.
class ActionFan {
  constructor(actions, choose, close, size) {
    this.actions = actions;
    this.choose = choose;
    this.onClose = close;
    this.size = size;
    this.element = document.createElement('div');
    this.element.className = 'action-fan';
    this.element.hidden = true;
    document.body.append(this.element);
    const hovered = e => {
      const item = document.elementFromPoint(e.clientX, e.clientY)?.closest('[role=menuitem]');
      return item && this.element.contains(item) ? item : null;
    };
    this.element.addEventListener('pointerdown', e => {
      if (!this.open || e.button !== 0 || !hovered(e)) return;
      e.preventDefault();
      document.activeElement?.blur();
      this.pointer = e.pointerId;
      this.element.setPointerCapture(e.pointerId);
      this.element.classList.add('tracking');
      hovered(e).classList.add('active');
    });
    this.element.addEventListener('pointermove', e => {
      if (e.pointerId !== this.pointer) return;
      this.element.querySelector('.active')?.classList.remove('active');
      hovered(e)?.classList.add('active');
    });
    this.element.addEventListener('pointerup', e => {
      if (e.pointerId !== this.pointer) return;
      const item = hovered(e);
      this.endPress();
      item?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    this.element.addEventListener('pointercancel', () => this.endPress());
    this.element.addEventListener('lostpointercapture', () => this.endPress());
    this.element.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); this.hide(); }
      const buttons = [...this.element.querySelectorAll('[role=menuitem]')], i = buttons.indexOf(document.activeElement);
      if (e.target.closest('[role=slider]')) return;
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
        e.preventDefault();
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1
          : (i + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
        buttons[next].focus();
      }
    });
  }

  endPress() {
    this.endSizePress?.();
    const pointer = this.pointer;
    this.pointer = null;
    this.element.classList.remove('tracking');
    this.element.querySelector('.active')?.classList.remove('active');
    if (pointer != null && this.element.hasPointerCapture(pointer)) this.element.releasePointerCapture(pointer);
  }

  get open() { return !this.element.hidden && !this.element.inert; }

  show(x, top, bottom) {
    this.endPress();
    clearTimeout(this.closeTimer);
    this.element.inert = false;
    const actions = this.actions(), radius = Math.max(this.size ? 124 : 120, actions.length * 38), cx = radius + 8;
    const extra = this.size ? 64 : 0, height = radius + 28 + extra;
    const below = top < height, cy = extra + (below ? 12 : radius + 16);
    this.element.style.width = `${cx*2}px`; this.element.style.height = `${height}px`;
    this.element.style.left = `${Math.max(16, Math.min(innerWidth - cx*2 - 16, x - cx))}px`;
    this.element.style.top = `${Math.max(16, Math.min(innerHeight - height - 16, below ? bottom : top - cy))}px`;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${cx*2} ${height}`);
    svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Character controls');
    // Animate vector transforms, not a CSS-scaled bitmap of the SVG (which blurs in WebKit).
    const spring = document.createElementNS(svg.namespaceURI, 'g');
    spring.setAttribute('transform', `translate(${cx} ${cy})`);
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    spring.innerHTML = `<g>${animate ? `<animateTransform attributeName="transform" type="scale"
      values=".18 .1;1.08 1.12;.98 .96;1 1" keyTimes="0;.46;.72;1" calcMode="spline" keySplines=".2 0 .3 1;.4 0 .6 1;.4 0 .6 1" dur=".28s" fill="freeze"/>
      <animate attributeName="opacity" values="0;1" dur=".12s" fill="freeze"/>` : ''}
      <g>${animate ? `<animateTransform attributeName="transform" type="rotate"
        values="-6;1;-.5;0" keyTimes="0;.46;.72;1" calcMode="spline" keySplines=".2 0 .3 1;.4 0 .6 1;.4 0 .6 1" dur=".28s" fill="freeze"/>` : ''}
        <g class="art" transform="translate(${-cx} ${-cy})"></g>
      </g></g>`;
    const art = spring.querySelector('.art');
    svg.append(spring);
    const menu=document.createElementNS(svg.namespaceURI,'g');
    menu.setAttribute('role','menu'); menu.setAttribute('aria-label','Together'); art.append(menu);
    actions.forEach((a, i) => {
      const angle = j => below ? Math.PI - Math.PI * j / actions.length : Math.PI + Math.PI * j / actions.length;
      const start = angle(i), end = angle(i + 1), mid = (start + end) / 2;
      // Smooth pen wobble in the geometry itself, so the stroke never breaks into filter pixels.
      const point = (r, t) => {
        r += 1.1 * Math.sin(5 * t) + .6 * Math.sin(9 * t);
        return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
      };
      const arc = (r, from, to) => {
        let path = '';
        const step = (to - from) / 8;
        for (let j = 0; j < 8; j++) {
          const t = from + j * step, u = t + step, p = point(r, t), q = point(r, u);
          const tangent = a => {
            const before = point(r, a - .001), after = point(r, a + .001);
            return after.map((v, k) => (v - before[k]) / .002);
          };
          const v = tangent(t), w = tangent(u);
          path += ` C${p.map((n, k) => n + v[k] * step / 3)} ${q.map((n, k) => n - w[k] * step / 3)} ${q}`;
        }
        return path;
      };
      const item = document.createElementNS(svg.namespaceURI, 'g');
      item.setAttribute('role', 'menuitem'); item.setAttribute('tabindex', '0'); item.setAttribute('aria-label', a.label);
      const ix = cx + (radius - 33) * Math.cos(mid), iy = cy + (radius - 33) * Math.sin(mid);
      item.innerHTML = `<path class="segment" d="M${point(radius, start)}${arc(radius, start, end)}
        Q${point(radius - 38, end + .012)} ${point(radius - 75, end)}${arc(radius - 75, end, start)}
        Q${point(radius - 38, start + .012)} ${point(radius, start)} Z"/>
        <g class="symbol" transform="translate(${ix - 12},${iy - 24})">${a.icon}</g>`;
      const label = document.createElementNS(svg.namespaceURI, 'text');
      label.setAttribute('x', ix); label.setAttribute('y', iy + 13);
      (a.lines || [a.label]).forEach((line, row) => {
        const span = document.createElementNS(svg.namespaceURI, 'tspan');
        span.setAttribute('x', ix); span.setAttribute('dy', row ? 14 : 0); span.textContent = line;
        label.append(span);
      });
      item.append(label);
      const select = () => { this.hide(); this.choose(a.id); };
      item.onclick = e => { if (e.detail === 0 && this.open) select(); };
      item.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(); } };
      menu.append(item);
    });
    if (this.size) art.append(this.sizeControl(svg.namespaceURI,cx-132));
    this.element.replaceChildren(svg);
    this.element.hidden = false;
    svg.setCurrentTime(0);
    this.element.querySelector('[role=menuitem]')?.focus({ preventScroll: true });
  }

  sizeControl(namespace, x) {
    const control=document.createElementNS(namespace,'g');
    control.setAttribute('transform',`translate(${x} 0)`);
    control.setAttribute('class','size-control');
    control.setAttribute('role','slider'); control.setAttribute('tabindex','0');
    control.setAttribute('aria-label','Character size'); control.setAttribute('aria-valuemin','.5');
    control.setAttribute('aria-valuemax','1.5');
    control.innerHTML=`<path class="paper" d="M16 3C72 1 117 4 163 2Q209 1 247 4Q259 5 260 17L259 40Q258 52 246 52C199 54 167 51 123 53Q63 54 17 51Q4 51 4 39L3 18Q3 5 16 3Z"/>
      <text class="size-label" x="22" y="33">Size</text>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path class="size-sign" d="M79 27Q83 26.5 87 27M224 27L234 27M229 22L229 32"/>
        <path class="size-track" d="M100 27C123 26 140 28 153 27S188 26 206 27"/>
        <path class="size-fill"/>
        <path class="size-center" d="M153 35L153 38"/>
        <g class="size-thumb"><path d="M0-10C7-11 11-6 10 0Q11 9 0 10Q-10 9-10 0C-11-6-7-11 0-10Z"/>
          <path class="grip" d="M-2.5-3L-2.5 2M2.5-3L2.5 2"/></g>
      </g><text class="size-value" y="48"/>`;
    const refresh=()=>{
      const value=this.size.get(), at=100+(value-.5)*106, label=`${Number(value.toFixed(2))}×`;
      control.setAttribute('aria-valuenow',value);
      control.setAttribute('aria-valuetext',`${label}${value===1?' (original size)':''}`);
      control.querySelector('.size-fill').setAttribute('d',`M100 27Q${(100+at)/2} 26.5 ${at} 27`);
      control.querySelector('.size-thumb').setAttribute('transform',`translate(${at} 27)`);
      const text=control.querySelector('.size-value'); text.setAttribute('x',at); text.textContent=label;
    };
    const set=value=>{this.size.set(Math.max(.5,Math.min(1.5,Math.round(value*100)/100)));refresh();};
    const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(control.getScreenCTM().inverse()).x;
    let pointer=null;
    control.addEventListener('pointerdown',e=>{
      if(e.button!==0 || !this.open)return;
      e.preventDefault();e.stopPropagation();control.focus({preventScroll:true});
      const at=local(e);
      if(at<70)return;
      if(at<94 || at>214){set(this.size.get()+(at<94?-.05:.05));return;}
      pointer=e.pointerId;control.setPointerCapture(pointer);set(.5+(at-100)/106);
    });
    control.addEventListener('pointermove',e=>{if(e.pointerId===pointer)set(.5+(local(e)-100)/106);});
    const end=()=>{const id=pointer;pointer=null;if(id!==null && control.hasPointerCapture(id))control.releasePointerCapture(id);};
    this.endSizePress=end;
    control.addEventListener('pointerup',end);control.addEventListener('pointercancel',end);
    control.addEventListener('lostpointercapture',end);
    control.addEventListener('keydown',e=>{
      const delta={ArrowLeft:-.05,ArrowDown:-.05,ArrowRight:.05,ArrowUp:.05};
      if(e.key in delta || ['Home','End'].includes(e.key)){
        e.preventDefault();set(e.key==='Home'?.5:e.key==='End'?1.5:this.size.get()+delta[e.key]);
      }
    });
    refresh();return control;
  }

  hide() {
    if (!this.open) return;
    this.endPress();
    this.element.inert = true;
    this.onClose();
    const svg = this.element.querySelector('svg');
    const scale = svg.querySelector('animateTransform[type="scale"]');
    if (!scale || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.element.hidden = true;
      return;
    }
    const rotate = svg.querySelector('animateTransform[type="rotate"]');
    const matrix = scale.parentNode.transform.animVal.getItem(0).matrix;
    const angle = rotate.parentNode.transform.animVal.getItem(0).angle;
    scale.setAttribute('values', `${matrix.a} ${matrix.d};1.04 1.06;.12 .04;0 0`);
    rotate.setAttribute('values', `${angle};2;-4;-6`);
    for (const animation of [scale, rotate]) {
      animation.setAttribute('keyTimes', '0;.2;.85;1');
      animation.setAttribute('keySplines', '.3 0 .6 1;.4 0 .7 1;.3 0 .7 1');
      animation.setAttribute('dur', '.18s');
      animation.beginElement();
    }
    svg.unpauseAnimations();
    this.closeTimer = setTimeout(() => { this.element.hidden = true; }, 180);
  }
}
