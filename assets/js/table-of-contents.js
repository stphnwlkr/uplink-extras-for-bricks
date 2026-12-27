(() => {
if (window.UplinkTableOfContents) { window.uplinkTocInit?.(); return; }
/* ============================================
   Uplink Table of Contents, adapted from the supplied Etch component
   ============================================ */

class UplinkTableOfContents {
  static DEFAULT_HEADINGS = "h2, h3";
  static DEFAULT_MIN = 2;
  static DEFAULT_LABEL = "Table of contents";
  static DEFAULT_BREAKPOINT = 768;
  static CLOSE_LABEL = "Close";
  static PILL_LABEL = "Contents";
  // Hover intent, so passing the cursor to the scrollbar doesn't flash the panel
  static OPEN_DELAY = 80;
  // Grace period for crossing the gap between rail and panel
  static CLOSE_DELAY = 200;
  // px of scroll before a heading's landing spot where it already counts as current
  static ACTIVE_BUFFER = 24;
  static REBUILD_DELAY = 150;
  static SCROLL_SETTLE = 150;

  static _WATCHED = [
    "data-content",
    "data-headings",
    "data-exclude",
    "data-offset",
    "data-title",
    "data-min",
    "data-layout",
    "data-breakpoint",
    "data-marker",
    "data-numbered",
    "data-update-hash",
    "data-pill-label",
    "data-nav-label",
  ];
  static _idCounter = 0;

  entries = [];
  _originalMargins = new Map();
  active = null;
  isOpen = false;
  _hover = false;
  _pinned = false;
  _locked = null;
  _styled = [];
  _generatedIds = new Set();
  _signature = null;
  _needsMeasure = false;
  _scrollPadding = 0;
  _lineCenters = [];
  _raf = null;
  _openTimer = null;
  _closeTimer = null;
  _unlockTimer = null;
  _rebuildTimer = null;
  _mql = null;

  constructor(root) {
    this.root = typeof root === "string" ? document.querySelector(root) : root;
    if (!this.root) {
      console.warn("[UplinkTableOfContents] Root element not found:", root);
      return;
    }
    if (this.root._upxToc) return;
    this.root._upxToc = this;

    this._uid = ++UplinkTableOfContents._idCounter;
    this._authorLabel = this.root.getAttribute("aria-label");
    if (this.root.localName !== "nav") {
      this.root.setAttribute("role", "navigation");
    }

    this._buildShell();
    this._bindEvents();
    this.refresh();
    this._scrollToInitialHash();
  }

  // Reveal only while the content containers are on screen
  _observeInView() {
    this._viewObserver?.disconnect();
    if (!("IntersectionObserver" in window) || !this._containers?.length) {
      this.root.setAttribute("data-in-view", "");
      return;
    }
    const visible = new Set();
    this._viewObserver = new IntersectionObserver((entries) => {
      for (const en of entries) {
        en.isIntersecting ? visible.add(en.target) : visible.delete(en.target);
      }
      if (visible.size) {
        this.root.setAttribute("data-in-view", "");
      } else {
        if (this.isOpen) this.close();
        this.root.removeAttribute("data-in-view");
      }
    });
    for (const el of this._containers) this._viewObserver.observe(el);
  }

  // --- Public API ---

  /** Re-read every data attribute and rebuild. */
  refresh() {
    const { content, headings, exclude, title } = this.root.dataset;

    this._containers = this._resolveContainers(content);
    this._levels = UplinkTableOfContents._parseLevels(headings);
    this._exclude = UplinkTableOfContents._validSelector(exclude, "data-exclude");

    this._contentObserver.disconnect();
    this._observeInView();
    for (const el of this._containers) {
      this._contentObserver.observe(el, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }

    this._label = this._authorLabel || title || this.root.dataset.navLabel || UplinkTableOfContents.DEFAULT_LABEL;
    // Desktop only shows an explicit title. The mobile sheet always has one.
    this.title.textContent = title || this._label;
    this.title.hidden = !title;
    this.root.setAttribute("aria-label", this._label);
    this.rail?.setAttribute("aria-label", this._label);

    this._watchBreakpoint();
    this._signature = null;
    this._build();
    this._updatePill();
  }

  open() {
    this._pinned = true;
    this._sync();
  }

  close() {
    clearTimeout(this._openTimer);
    clearTimeout(this._closeTimer);
    this._pinned = false;
    this._hover = false;
    this._sync();
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  /** Scroll to a heading by id. */
  scrollTo(target) {
    const entry =
      typeof target === "string"
        ? this.entries.find((e) => e.id === target)
        : target;
    if (!entry) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this._lockTo(entry);
    entry.heading.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
    if (this._flag("updateHash")) {
      history.replaceState(history.state, "", `#${encodeURIComponent(entry.id)}`);
    }
    this._focusHeading(entry.heading);
  }

  destroy() {
    this.rail?.removeEventListener("click", this._onRailClick);
    this.pill?.removeEventListener("click", this._onPillClick);
    this.closeButton?.removeEventListener("click", this._onCloseClick);
    this.list?.removeEventListener("click", this._onLinkClick);
    this._viewObserver?.disconnect();
    this.root.removeAttribute("data-in-view");
    this._rootObserver.disconnect();
    this._contentObserver.disconnect();
    this.root.removeEventListener("pointerenter", this._onPointerEnter);
    this.root.removeEventListener("pointerleave", this._onPointerLeave);
    this.root.removeEventListener("focusin", this._onFocusIn);
    this.root.removeEventListener("focusout", this._onFocusOut);
    document.removeEventListener("keydown", this._onKeydown);
    document.removeEventListener("pointerdown", this._onOutsidePointer);
    window.removeEventListener("scroll", this._onScroll);
    window.removeEventListener("resize", this._onResize);
    this._mql?.removeEventListener("change", this._onModeChange);
    for (const t of [
      this._openTimer,
      this._closeTimer,
      this._unlockTimer,
      this._rebuildTimer,
    ]) {
      clearTimeout(t);
    }
    cancelAnimationFrame(this._raf);
    for (const h of this._styled) {
      const original = this._originalMargins.get(h);
      if (original?.value) h.style.setProperty("scroll-margin-top", original.value, original.priority);
      else h.style.removeProperty("scroll-margin-top");
    }

    if (this._hydrated) {
      this.list.replaceChildren();
      this.rail?.replaceChildren(this.marker);
    } else {
      this.root.replaceChildren();
    }
    this.root.removeAttribute("data-state");
    this.root.removeAttribute("data-mode");
    this.root.style.removeProperty("--toc-pill-w");
    this.root.style.removeProperty("--toc-pill-h");
    this.root.hidden = false;
    if (this._authorLabel === null) this.root.removeAttribute("aria-label");
    delete this.root._upxToc;
  }

  // --- Structure ---

  _buildShell() {
    // Hydrate authored markup (e.g. Etch blocks) when present
    const q = (sel) => this.root.querySelector(sel);
    // Rail and pill are each optional (output per the layout mode prop)
    if ((q(".upx-toc__rail") || q(".upx-toc__pill")) && q(".upx-toc__panel") && q(".upx-toc__list")) {
      this._hydrated = true;
      this.rail = q(".upx-toc__rail");
      this.pill = q(".upx-toc__pill");
      this.panel = q(".upx-toc__panel");
      this.title = q(".upx-toc__title");
      this.list = q(".upx-toc__list");
      this.closeButton = q(".upx-toc__close");
      this.pillLabel = q(".upx-toc__pill-label");
      this.ringFill = q(".upx-toc__ring-fill");
      this.marker =
        q(".upx-toc__marker") ||
        UplinkTableOfContents._el("span", "upx-toc__marker", { "aria-hidden": "true" });
      this.panel.id = `upx-toc-panel-${this._uid}`;
      for (const b of [this.rail, this.pill]) {
        b?.setAttribute("type", "button");
        b?.setAttribute("aria-expanded", "false");
        b?.setAttribute("aria-controls", this.panel.id);
      }
      this.closeButton?.setAttribute("type", "button");
      if (this.closeButton && !this.closeButton.hasAttribute("aria-label")) {
        this.closeButton.setAttribute("aria-label", UplinkTableOfContents.CLOSE_LABEL);
      }
      this.list.setAttribute("role", "list");
      this.list.replaceChildren();
      this.root.dataset.state = "closed";
      return;
    }
    const el = UplinkTableOfContents._el;
    this.rail = el("button", "upx-toc__rail", {
      type: "button",
      "aria-expanded": "false",
    });
    this.panel = el("div", "upx-toc__panel", { id: `upx-toc-panel-${this._uid}` });
    this.title = el("p", "upx-toc__title");
    this.list = el("ol", "upx-toc__list", { role: "list" });
    this.marker = el("span", "upx-toc__marker", { "aria-hidden": "true" });

    // Mobile: a pill that opens the panel as a bottom sheet
    this.pill = el("button", "upx-toc__pill", {
      type: "button",
      "aria-expanded": "false",
      "aria-controls": this.panel.id,
    });
    this.pillLabel = el("span", "upx-toc__pill-label");
    this.pillLabel.textContent = UplinkTableOfContents.PILL_LABEL;
    // Scroll progress ring, label, chevron
    this.pill.innerHTML =
      '<svg class="upx-toc__ring" viewBox="0 0 20 20" aria-hidden="true"><circle class="upx-toc__ring-track" cx="10" cy="10" r="8"/><circle class="upx-toc__ring-fill" cx="10" cy="10" r="8" pathLength="1"/></svg>';
    this.ringFill = this.pill.querySelector(".upx-toc__ring-fill");
    this.pill.append(this.pillLabel);
    this.pill.insertAdjacentHTML(
      "beforeend",
      '<svg class="upx-toc__pill-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 10l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    );

    this.closeButton = el("button", "upx-toc__close", {
      type: "button",
      "aria-label": UplinkTableOfContents.CLOSE_LABEL,
    });
    this.closeButton.innerHTML =
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    const header = el("div", "upx-toc__header");
    header.append(this.title, this.closeButton);

    this.rail.setAttribute("aria-controls", this.panel.id);
    // Scales as one piece while the panel's clip grows around it
    this.sheet = el("div", "upx-toc__sheet");
    this.sheet.append(header, this.list);
    this.panel.append(this.sheet);
    this.root.replaceChildren(this.rail, this.pill, this.panel);
    this.root.dataset.state = "closed";
  }

  _bindEvents() {
    this.root.addEventListener("pointerenter", this._onPointerEnter);
    this.root.addEventListener("pointerleave", this._onPointerLeave);
    this.root.addEventListener("focusin", this._onFocusIn);
    this.root.addEventListener("focusout", this._onFocusOut);
    this.rail?.addEventListener("click", this._onRailClick);
    this.pill?.addEventListener("click", this._onPillClick);
    // iOS Safari only applies :active when the element listens for touches
    this.pill?.addEventListener("touchstart", () => {}, { passive: true });
    this.closeButton.addEventListener("touchstart", () => {}, { passive: true });
    this.closeButton.addEventListener("click", this._onCloseClick);
    this.list.addEventListener("click", this._onLinkClick);
    document.addEventListener("keydown", this._onKeydown);
    document.addEventListener("pointerdown", this._onOutsidePointer);
    window.addEventListener("scroll", this._onScroll, { passive: true });
    window.addEventListener("resize", this._onResize, { passive: true });

    // Live props: the builder edits data attributes in place
    this._rootObserver = new MutationObserver(() => this.refresh());
    this._rootObserver.observe(this.root, {
      attributes: true,
      attributeFilter: UplinkTableOfContents._WATCHED,
    });
    this._contentObserver = new MutationObserver(this._onContentMutation);
  }

  _resolveContainers(selector) {
    if (!selector) return [document.querySelector("main") || document.body];
    if (!UplinkTableOfContents._validSelector(selector, "data-content")) return [];
    const found = [...document.querySelectorAll(selector)];
    if (!found.length) {
      console.warn(`[UplinkTableOfContents] Nothing matches data-content="${selector}"`);
    }
    return found;
  }

  _collectHeadings() {
    if (!this._containers.length) return [];
    const selector = this._levels.map((l) => `h${l}`).join(",");
    return [...document.querySelectorAll(selector)].filter(
      (h) =>
        this._containers.some((c) => c.contains(h)) &&
        !this.root.contains(h) &&
        !h.closest('[data-toc-ignore]:not([data-toc-ignore="false"])') &&
        !(this._exclude && h.closest(this._exclude)) &&
        h.textContent.trim() !== "" &&
        h.getClientRects().length > 0,
    );
  }

  _build() {
    const headings = this._collectHeadings();

    // Depth comes from the outline, not the tag, so a skipped
    // level (h2 then h4) still indents one step
    const stack = [];
    const entries = headings.map((heading) => {
      const level = Number(heading.localName[1]);
      while (stack.length && stack[stack.length - 1] >= level) stack.pop();
      const depth = stack.length;
      stack.push(level);

      const text = heading.textContent.replace(/\s+/g, " ").trim();
      if (!heading.id) {
        heading.id = this._uniqueId(text);
        this._generatedIds.add(heading.id);
      }
      return { heading, level, depth, text, id: heading.id };
    });

    // Skip re-rendering when nothing visible changed, so hover and
    // keyboard focus inside the panel survive unrelated content edits
    const signature = entries
      .map((e) => `${e.depth}|${e.id}|${e.text}`)
      .join("\n");
    if (signature === this._signature) {
      entries.forEach((e, i) => {
        e.link = this.entries[i].link;
        e.line = this.entries[i].line;
      });
      const activeIndex = this.entries.indexOf(this.active);
      this.entries = entries;
      this.active = entries[activeIndex] ?? null;
    } else {
      this._signature = signature;
      this._render(entries);
    }

    const min = parseInt(this.root.dataset.min, 10);
    this.root.hidden =
      entries.length <
      Math.max(1, Number.isFinite(min) ? min : UplinkTableOfContents.DEFAULT_MIN);
    if (this.root.hidden) this.close();

    this._needsMeasure = true;
    this._scheduleUpdate();
  }

  _render(entries) {
    const el = UplinkTableOfContents._el;
    const hadFocus = this.panel.contains(document.activeElement);
    const lists = [this.list];
    let lastItem = null;

    this.list.replaceChildren();
    this.rail?.replaceChildren();

    for (const entry of entries) {
      if (entry.depth === lists.length) {
        const nested = el("ol", "upx-toc__sublist", { role: "list" });
        lastItem.append(nested);
        lists.push(nested);
      }
      lists.length = entry.depth + 1;

      const item = el("li", "upx-toc__item", { "data-level": entry.level });
      // Top level vs nested rows get their own classes
      entry.link = el("a", entry.depth ? "upx-toc__link upx-toc__link--sub" : "upx-toc__link", { href: `#${encodeURIComponent(entry.id)}` });
      entry.link.textContent = entry.text;
      item.append(entry.link);
      lists[entry.depth].append(item);
      lastItem = item;

      entry.line = el("span", "upx-toc__line");
      entry.line.style.setProperty("--depth", entry.depth);
      this.rail?.append(entry.line);
    }
    this.rail?.append(this.marker);

    this.entries = entries;
    this.active = null;
    this._locked = null;
    if (hadFocus) this._trigger?.focus();
  }

  // data-offset wins, then --toc-offset, then whatever the page's CSS already
  // sets. Re-read on resize so a breakpoint can change the variable.
  _applyOffset() {
    const offset =
      UplinkTableOfContents._toLength(this.root.dataset.offset) ||
      UplinkTableOfContents._toLength(
        getComputedStyle(this.root).getPropertyValue("--toc-offset"),
      );
    for (const h of this._styled) {
      const original = this._originalMargins.get(h);
      if (original?.value) h.style.setProperty("scroll-margin-top", original.value, original.priority);
      else h.style.removeProperty("scroll-margin-top");
    }
    this._styled = offset ? this.entries.map((e) => e.heading) : [];
    for (const h of this._styled) {
      if (!this._originalMargins.has(h)) this._originalMargins.set(h, {
        value: h.style.getPropertyValue("scroll-margin-top"),
        priority: h.style.getPropertyPriority("scroll-margin-top"),
      });
      h.style.scrollMarginTop = offset;
    }
  }

  _uniqueId(text) {
    const base = UplinkTableOfContents._slugify(text) || `section-${this._uid}`;
    let id = base;
    for (let n = 2; document.getElementById(id); n++) id = `${base}-${n}`;
    return id;
  }

  // --- Scroll spy ---

  _measure() {
    this._applyOffset();
    this._scrollPadding =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      0;
    for (const e of this.entries) {
      e.margin = parseFloat(getComputedStyle(e.heading).scrollMarginTop) || 0;
    }
    this._lineCenters = this.entries.map(
      (e) => e.line.offsetTop + e.line.offsetHeight / 2,
    );
    this._measureMorph();
  }

  _scheduleUpdate() {
    if (this._raf) return;
    this._raf = requestAnimationFrame(() => {
      this._raf = null;
      if (this._needsMeasure) {
        this._needsMeasure = false;
        this._measure();
      }
      this._update();
    });
  }

  _update() {
    const n = this.entries.length;
    if (!n) return;
    const scrollY = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    // Set on the ring itself so only it restyles on scroll
    this.ringFill?.style.setProperty(
      "--progress",
      max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0,
    );
    if (max <= 0) {
      if (!this._locked) this._setActive(null);
      this._moveMarker(null, 0);
      return;
    }

    // The scroll position where each heading lands under the offset
    const stops = this.entries.map(
      (e) =>
        scrollY +
        e.heading.getBoundingClientRect().top -
        this._scrollPadding -
        e.margin,
    );

    // Headings near the end of the page can't scroll up that far. Spread
    // them over the last stretch of scroll so each one still gets a turn.
    const k = stops.findIndex((s) => s > max);
    if (k !== -1) {
      const from = k > 0 ? stops[k - 1] : 0;
      for (let j = k; j < n; j++) {
        stops[j] = from + ((max - from) * (j - k + 1)) / (n - k);
      }
    }

    if (!this._locked) {
      let current = -1;
      while (
        current + 1 < n &&
        stops[current + 1] <= scrollY + UplinkTableOfContents.ACTIVE_BUFFER
      ) {
        current++;
      }
      this._setActive(this.entries[current] ?? null);
    }
    this._moveMarker(stops, scrollY);
  }

  // Rests on a line through most of its section, then gets pulled to the next
  _moveMarker(stops, scrollY) {
    const ys = this._lineCenters;
    let y = ys[0] ?? 0;

    if (stops && scrollY > stops[0]) {
      let i = stops.length - 1;
      while (i > 0 && stops[i] > scrollY) i--;
      const next = stops[i + 1];
      const t =
        next === undefined
          ? 0
          : Math.min(1, (scrollY - stops[i]) / (next - stops[i] || 1));
      y = ys[i] + ((ys[i + 1] ?? ys[i]) - ys[i]) * UplinkTableOfContents._gravity(t);
    }
    this.marker.style.setProperty("--y", `${y}px`);
  }

  _setActive(entry) {
    if (entry === this.active) return;
    this.active?.link.removeAttribute("aria-current");
    this.active?.line.removeAttribute("data-active");
    this.active = entry;
    entry?.link.setAttribute("aria-current", "true");
    entry?.line.setAttribute("data-active", "");
    this._updatePill();
  }

  _updatePill() {
    const current = this.active?.text;
    const label = this.root.dataset.pillLabel || UplinkTableOfContents.PILL_LABEL;
    if (this.pillLabel) this.pillLabel.textContent = label;
    // Visible text leads the accessible name, current section follows
    this.pill?.setAttribute("aria-label", current ? `${label}, ${current}` : label);
  }

  // The panel's closed clip matches the pill
  _measureMorph() {
    if (!this._isMobile || !this.pill) return;
    this.root.style.setProperty("--toc-pill-w", `${this.pill.offsetWidth}px`);
    this.root.style.setProperty("--toc-pill-h", `${this.pill.offsetHeight}px`);
  }

  // Stagger order starts at the first row in view, so rows scrolled
  // into the middle of a long list don't wait on ones above them
  _setStagger() {
    const top = this.list.getBoundingClientRect().top;
    const links = this.entries.map((e) => e.link);
    const first = Math.max(
      0,
      links.findIndex((l) => l.getBoundingClientRect().bottom > top),
    );
    links.forEach((l, i) => l.style.setProperty("--i", Math.max(0, i - first) + 1));
  }

  // Hold the clicked heading as current until the scroll settles,
  // otherwise short sections get skipped past on the way
  _lockTo(entry) {
    this._setActive(entry);
    this._locked = entry;
    this._armUnlock();
  }

  _armUnlock() {
    clearTimeout(this._unlockTimer);
    this._unlockTimer = setTimeout(() => {
      this._locked = null;
    }, UplinkTableOfContents.SCROLL_SETTLE);
  }

  _onScroll = () => {
    if (this._locked) this._armUnlock();
    this._scheduleUpdate();
  };

  _onResize = () => {
    this._needsMeasure = true;
    this._scheduleUpdate();
  };

  _onContentMutation = (records) => {
    // Our own rendering, when the TOC sits inside the content
    if (records.every((r) => this.root.contains(r.target))) return;
    clearTimeout(this._rebuildTimer);
    this._rebuildTimer = setTimeout(
      () => this._build(),
      UplinkTableOfContents.REBUILD_DELAY,
    );
  };

  _scrollToInitialHash() {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    // The browser already handled ids that existed before we ran
    if (!this._generatedIds.has(id)) return;
    const entry = this.entries.find((e) => e.id === id);
    if (!entry) return;
    this._measure();
    entry.heading.scrollIntoView({ block: "start" });
    this._lockTo(entry);
  }

  _focusHeading(heading) {
    if (!heading.hasAttribute("tabindex")) {
      heading.setAttribute("tabindex", "-1");
      heading.addEventListener(
        "blur",
        () => heading.removeAttribute("tabindex"),
        { once: true },
      );
    }
    heading.focus({ preventScroll: true });
  }

  // --- Open state ---

  _sync() {
    const open = (this._hover || this._pinned) && !this.root.hidden;
    if (open === this.isOpen) return;
    // Content may have changed since the last measure
    if (open) this._measureMorph();
    this.isOpen = open;
    this.root.dataset.state = open ? "open" : "closed";
    this.rail?.setAttribute("aria-expanded", String(open));
    this.pill?.setAttribute("aria-expanded", String(open));
    if (open) {
      this._revealActive();
      if (this._isMobile) this._setStagger();
    }
  }

  _revealActive() {
    const link = this.active?.link;
    // The sheet scrolls its list, the desktop panel scrolls itself
    const scroller = this._isMobile ? this.list : this.panel;
    if (!link || scroller.scrollHeight <= scroller.clientHeight) return;
    const offset =
      link.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop;
    scroller.scrollTop =
      offset - (scroller.clientHeight - link.offsetHeight) / 2;
  }

  _onPointerEnter = (e) => {
    if (e.pointerType !== "mouse" || this._isMobile) return;
    clearTimeout(this._closeTimer);
    clearTimeout(this._openTimer);
    this._openTimer = setTimeout(() => {
      this._hover = true;
      this._sync();
    }, UplinkTableOfContents.OPEN_DELAY);
  };

  _onPointerLeave = (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(this._openTimer);
    this._closeTimer = setTimeout(() => {
      this._hover = false;
      this._sync();
    }, UplinkTableOfContents.CLOSE_DELAY);
  };

  // Hover-open plus a click pins it. A click while pinned closes it.
  _onRailClick = () => {
    if (this._pinned) this.close();
    else this.open();
  };

  // The sheet covers the pill, so focus moves into it on open
  _onPillClick = () => {
    if (this.isOpen) {
      this.close();
      return;
    }
    this.open();
    const link = this.active?.link ?? this.list.querySelector(".upx-toc__link");
    link?.focus({ preventScroll: true });
  };

  _onCloseClick = () => {
    this.close();
    this.pill?.focus();
  };

  // Keyboard focus inside the panel keeps it open if the mouse wanders off
  _onFocusIn = (e) => {
    if (this.isOpen && this.panel.contains(e.target)) this._pinned = true;
  };

  _onFocusOut = (e) => {
    if (this.root.contains(e.relatedTarget)) return;
    this._pinned = false;
    this._sync();
  };

  _onKeydown = (e) => {
    if (e.key !== "Escape" || !this.isOpen) return;
    const focusInside = this.panel.contains(document.activeElement);
    this.close();
    if (focusInside) this._trigger?.focus();
  };

  _onOutsidePointer = (e) => {
    if (!this.isOpen) return;
    // The mobile scrim is the root's ::before, so a tap on it targets the root
    const onScrim = e.target === this.root;
    if (!onScrim && this.root.contains(e.target)) return;
    const focusInside = this.panel.contains(document.activeElement);
    this.close();
    if (onScrim && focusInside) this.pill?.focus();
  };

  // --- Mobile mode ---

  get _isMobile() {
    return this.root.dataset.mode === "mobile";
  }

  get _trigger() {
    return (this._isMobile ? this.pill : this.rail) || this.pill || this.rail;
  }

  _watchBreakpoint() {
    // data-layout: "rail" and "pill" skip the breakpoint entirely
    const layout = this.root.dataset.layout;
    if (layout === "rail" || layout === "pill") {
      this._mql?.removeEventListener("change", this._onModeChange);
      this._mql = null;
      this._forcedMode = layout === "pill" ? "mobile" : "desktop";
      this._onModeChange();
      return;
    }
    this._forcedMode = null;
    const bp = parseInt(this.root.dataset.breakpoint, 10);
    const px = Number.isFinite(bp) ? bp : UplinkTableOfContents.DEFAULT_BREAKPOINT;
    this._mql?.removeEventListener("change", this._onModeChange);
    this._mql = px > 0 ? window.matchMedia(`(max-width: ${px - 0.02}px)`) : null;
    this._mql?.addEventListener("change", this._onModeChange);
    this._onModeChange();
  }

  _onModeChange = () => {
    const mode =
      this._forcedMode || (this._mql?.matches ? "mobile" : "desktop");
    if (mode === this.root.dataset.mode) return;
    this.close();
    this.root.dataset.mode = mode;
    this._needsMeasure = true;
    this._scheduleUpdate();
  };

  _onLinkClick = (e) => {
    const link = e.target.closest(".upx-toc__link");
    if (!link || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const entry = this.entries.find((en) => en.link === link);
    if (!entry) return;

    e.preventDefault();
    this._pinned = false;
    this._sync();
    this.scrollTo(entry);
  };

  // --- Helpers ---

  // data-* flag: present and not "false"
  _flag(name) {
    const v = this.root.dataset[name];
    return v !== undefined && v !== "false";
  }

  static _el(tag, className, attrs = {}) {
    const el = document.createElement(tag);
    el.className = className;
    for (const [name, value] of Object.entries(attrs)) {
      el.setAttribute(name, value);
    }
    return el;
  }

  // Linear, so the marker tracks scroll freely with no notch snapping
  static _gravity(t) {
    return Math.min(1, Math.max(0, t));
  }

  // "h2, h3" · "2,3" · "h2-h4" · "h2 h3"
  static _parseLevels(value) {
    const raw = value?.trim() || UplinkTableOfContents.DEFAULT_HEADINGS;
    const levels = new Set();
    for (const token of raw.replace(/\s*-\s*/g, "-").split(/[\s,]+/)) {
      const m = token.match(/^h?([1-6])(?:-h?([1-6]))?$/i);
      if (!m) continue;
      const a = Number(m[1]);
      const b = Number(m[2] ?? m[1]);
      for (let l = Math.min(a, b); l <= Math.max(a, b); l++) levels.add(l);
    }
    if (!levels.size) {
      console.warn(
        `[UplinkTableOfContents] Couldn't read data-headings="${value}", using "${UplinkTableOfContents.DEFAULT_HEADINGS}"`,
      );
      return UplinkTableOfContents._parseLevels(UplinkTableOfContents.DEFAULT_HEADINGS);
    }
    return [...levels].sort();
  }

  static _validSelector(selector, attr) {
    if (!selector) return null;
    try {
      document.querySelector(selector);
      return selector;
    } catch {
      console.warn(`[UplinkTableOfContents] Invalid ${attr} selector: "${selector}"`);
      return null;
    }
  }

  // Bare numbers are px, anything else passes through ("5rem", "var(--header-height)")
  static _toLength(value) {
    const v = value?.trim();
    if (!v) return "";
    return /^-?\d*\.?\d+$/.test(v) ? `${v}px` : v;
  }

  static _slugify(text) {
    return text
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .normalize("NFC")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "");
  }

  static init(selector = ".upx-toc") {
    return [...document.querySelectorAll(selector)].map(
      (el) => el._upxToc ?? new UplinkTableOfContents(el),
    );
  }
}

window.UplinkTableOfContents = UplinkTableOfContents;

const instances = new Set();
window.uplinkTocInit = () => {
  for (const instance of instances) {
    if (!instance.root.isConnected || !instance.root.contains(instance.panel)) {
      // Preserve a newly rendered PHP shell before disposing the old instance.
      const replacement = instance.root.isConnected ? [...instance.root.childNodes] : null;
      instance.destroy();
      if (replacement) instance.root.replaceChildren(...replacement);
      instances.delete(instance);
    }
  }
  for (const instance of UplinkTableOfContents.init()) instances.add(instance);
};
const boot = () => {
  window.uplinkTocInit();
  const observer = new MutationObserver((records) => {
    if (records.some((record) => [...record.addedNodes, ...record.removedNodes].some((node) =>
      node.nodeType === 1 && (node.matches('.upx-toc, .upx-toc__panel') || node.querySelector('.upx-toc, .upx-toc__panel'))
    ))) window.uplinkTocInit();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  document.addEventListener('bricks/ajax/load_page/completed', window.uplinkTocInit);
  document.addEventListener('bricks/ajax/pagination/completed', window.uplinkTocInit);
  document.addEventListener('bricks/ajax/query_result/displayed', window.uplinkTocInit);
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
else boot();
})();
