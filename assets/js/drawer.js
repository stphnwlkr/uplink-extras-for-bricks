(() => {
"use strict";

class Drawer {
  static DEFAULT_DURATION = 0.5;
  static DEFAULT_EASING = "cubic-bezier(0.32,0.72,0,1)";
  static SPRING_EASE = "cubic-bezier(0.175, 1.4, 0.4, 1)";
  static VELOCITY_THRESHOLD = 0.8;
  static MIN_CLOSE_DURATION = 0.2;
  static CLOSE_THRESHOLD = 0.25;
  static SCROLL_LOCK_TIMEOUT = 100;
  static NESTED_DISPLACEMENT = 16;
  static SNAP_COMMIT_THRESHOLD = 0.15;
  static SNAP_CATCH_THRESHOLD = 0.9;

  static _openStack = [];
  static _scrollLockCount = 0;
  static _lockStrategy = "none";
  static _liveRegion = null;
  static _isolationStates = new Map();
  static _isolationObserver = null;
  static _idCounter = 0;
  static _FOCUSABLE =
    'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), details > summary:first-of-type, iframe, object, embed, [contenteditable="true"], audio[controls], video[controls], [tabindex]:not([tabindex="-1"])';
  static _INHERITED_PROPS = [
    "--drawer-radius",
    "--drawer-inset",
    "--drawer-max-width",
  ];

  get _isInBuilder() {
    return this.portal?.dataset.builder === "true";
  }

  isOpen = false;
  isDragging = false;
  isAllowedToDrag = false;
  pointerStart = 0;
  dragStartTime = null;
  lastTimeDragPrevented = null;
  openTime = null;
  drawerHeight = 0;
  drawerWidth = 0;
  _closeTimeout = null;
  _nestedTimer = null;
  _nestedParent = null;
  _triggerEl = null;
  _currentTranslate = 0;
  _lastOpacity = -1;
  _pointerStartXY = null;
  _wasBeyondThePoint = false;
  _hadSelection = false;
  _nestedDragCache = null;
  _snapPoints = [];
  _activeSnapIndex = -1;
  _hasSnapPoints = false;
  _snapButtons = null;
  _snapObserver = null;
  _snapRefreshFrame = 0;
  _snapAnimUntil = 0;
  _snapRefreshPending = false;
  _scrollHandoff = false;
  _handoffStart = null;
  _resizeRaf = null;

  constructor(portal, opts = {}) {
    this._initialized = false;

    const requestedPortal =
      typeof portal === "string" ? document.querySelector(portal) : portal;
    this.portal = requestedPortal?.matches?.(".upx-drawer")
      ? requestedPortal.closest(".upx-drawer__wrapper")
      : requestedPortal;
    if (!this.portal) {
      console.warn("[Drawer] Portal element not found:", portal);
      return;
    }
    if (this.portal._drawer) return this.portal._drawer;
    this.portal._drawer = this;
    this.drawerId = this.portal.dataset.drawerId || this.portal.id || "";

    this.drawerEl = this.portal.querySelector(".upx-drawer");
    this.overlayEl = this.portal.querySelector(".upx-drawer__overlay");
    if (!this.drawerEl) {
      console.warn("[Drawer] Missing .upx-drawer inside portal:", portal);
      return;
    }
    this.drawerEl._drawer = this;
    if (!this.overlayEl) {
      console.warn(
        "[Drawer] Missing .upx-drawer__overlay inside portal:",
        portal,
      );
      return;
    }

    this._opener = null;
    this._closer = null;
    if (!this._isInBuilder) {
      this._opener = this._bindClickList(
        this.portal.dataset.openedBy,
        document,
        () => this.open(),
        "trigger",
      );
      this._closer = this._bindClickList(
        this.portal.dataset.closedBy,
        this.drawerEl,
        () => this.close(),
        "close",
      );
      this._nativeTriggers = this._bindNativeTriggers();

      if (this._opener) {
        for (const t of this._opener.nodes) {
          t.setAttribute("aria-expanded", "false");
          if (this.drawerId) t.setAttribute("aria-controls", this.drawerId);
        }
      }

      if (
        this.portal.dataset.closeOnAnchor !== undefined &&
        this.portal.dataset.closeOnAnchor !== "false"
      ) {
        this._onAnchorClick = (e) => {
          const link = e.target.closest("a[href]");
          if (!link || !this.drawerEl.contains(link)) return;
          const href = link.getAttribute("href");
          if (href && href.charAt(0) === "#") {
            // Sever nested links first — otherwise a child's close calls
            // _onNestedOpenChange on the parent, writing an inline transform
            // that overrides the parent's own close animation.
            for (const d of Drawer._openStack) {
              d._nestedParent = null;
              if (d._nestedTimer) {
                clearTimeout(d._nestedTimer);
                d._nestedTimer = null;
              }
            }
            for (const d of [...Drawer._openStack]) d.close();
          }
        };
        this.drawerEl.addEventListener("click", this._onAnchorClick);
      }

      // An internal button may omit the target ID. A button elsewhere on the
      // page must name this drawer, including when it lives in another drawer.
      const internalSnapButtons = Array.from(
        this.drawerEl.querySelectorAll("[data-snap-to]"),
      ).filter(
        (el) =>
          el.closest(".upx-drawer") === this.drawerEl &&
          (!el.dataset.uplinkDrawerTarget ||
            el.dataset.uplinkDrawerTarget === this.drawerId),
      );
      const targetedSnapButtons = this.drawerId
        ? Array.from(
            document.querySelectorAll("[data-snap-to][data-uplink-drawer-target]"),
          ).filter((el) => el.dataset.uplinkDrawerTarget === this.drawerId)
        : [];
      this._snapButtons = [
        ...new Set([...internalSnapButtons, ...targetedSnapButtons]),
      ];
      for (const btn of this._snapButtons) {
        btn.addEventListener("click", this._onSnapButtonClick);
      }
    }

    // CSS-var-driven timing read lazily on first open to avoid a style calc per drawer at load
    this._cssVarsRead = false;
    this._duration = Drawer.DEFAULT_DURATION;
    this._easing = Drawer.DEFAULT_EASING;

    const parentSheet = this.portal.closest(".upx-drawer");

    this.opts = Object.assign(
      {
        dismissible: true,
        handleOnly: this.portal.dataset.handleOnly === "true",
        passive:
          this.portal.dataset.passive !== undefined &&
          this.portal.dataset.passive !== "false",
        noDrag: this.portal.dataset.noDrag === "true",
        direction: this.drawerEl.dataset.direction || "bottom",
        nested: parentSheet !== null,
        scrollLockTimeout: Drawer.SCROLL_LOCK_TIMEOUT,
        closeThreshold: Drawer.CLOSE_THRESHOLD,
        onOpen: null,
        onClose: null,
        onDrag: null,
        onRelease: null,
      },
      opts,
    );

    if (opts.onOpen || opts.onClose || opts.onDrag || opts.onRelease) {
      console.warn(
        "[Drawer] onOpen/onClose/onDrag/onRelease callbacks are deprecated. Listen for the drawer:open / drawer:close / drawer:drag / drawer:release events on the wrapper instead.",
      );
    }

    this.direction = this.opts.direction;
    this._isVertical = this.direction === "top" || this.direction === "bottom";
    this._dirMult =
      this.direction === "bottom" || this.direction === "right" ? 1 : -1;
    this._transformPrefix = this._isVertical
      ? "translate3d(0,"
      : "translate3d(";
    this._transformSuffix = this._isVertical ? "px,0)" : "px,0,0)";

    this.isPassive = this.opts.passive;
    this.noDrag = this.opts.noDrag;

    if (this.noDrag && this.isPassive && !this.portal.dataset.closedBy) {
      console.warn(
        "[Drawer] Passive + no-drag with no data-closed-by — drawer cannot be closed by the user",
        this.portal,
      );
    }

    if (this.isPassive) {
      this.opts.dismissible = true;
      this.opts.nested = false;
    }

    // If nested inside another drawer's DOM, relocate to body so the overlay covers the full viewport
    if (parentSheet) {
      this._inheritCustomProperties(parentSheet);
      document.body.appendChild(this.portal);
    }

    this._initAttributes();

    // Bricks builder: editor toggle is the only control; skip drag/ESC/overlay/keyboard wiring.
    if (this._isInBuilder) {
      this._setupEditorToggle();
      this._initialized = true;
      if (this.portal.dataset.editorToggle === "true") this.open();
      return;
    }

    this.portal.removeAttribute("data-editor-toggle");
    this._bindEvents();

    if (
      this.portal.dataset.autoOpen !== undefined &&
      this.portal.dataset.autoOpen !== "false"
    ) {
      const reshow = this.portal.dataset.autoOpenReshow || "every-visit";
      const reshowDelayMs = Drawer._parseDuration(
        this.portal.dataset.autoOpenReshowDelay,
      );
      const id = this.drawerId;

      if (!id && reshow !== "every-visit") {
        console.warn("[Drawer] Persistence requires an id on the wrapper");
      }
      if (!id || Drawer._shouldShow(id, reshow, reshowDelayMs)) {
        const delay = parseFloat(this.portal.dataset.autoOpenDelay) || 0;
        this._autoOpenTimer = setTimeout(() => this.open(), delay * 1000);
      }
    }

    this._initialized = true;
  }

  // --- Static helpers ---

  static _getTranslate(el, dir) {
    if (!el) return null;
    const isVert = dir === "top" || dir === "bottom";
    const style = window.getComputedStyle(el);
    const transform = style.transform || style.webkitTransform;
    let mat = transform.match(/^matrix3d\((.+)\)$/);
    if (mat) return parseFloat(mat[1].split(", ")[isVert ? 13 : 12]);
    mat = transform.match(/^matrix\((.+)\)$/);
    return mat ? parseFloat(mat[1].split(", ")[isVert ? 5 : 4]) : null;
  }

  static _dampenValue(v) {
    return 8 * (Math.log(v + 1) - 2);
  }

  static _storageKey(id, suffix) {
    return `uplink-extras-bricks-${suffix}-${id}`;
  }

  static _getTimestamp(id, suffix) {
    try {
      const val = localStorage.getItem(Drawer._storageKey(id, suffix));
      return val ? parseInt(val, 10) : null;
    } catch {
      return null;
    }
  }

  static _setTimestamp(id, suffix) {
    try {
      localStorage.setItem(Drawer._storageKey(id, suffix), Date.now());
    } catch {}
  }

  // "30s" | "2h" | "7d"; bare numbers default to hours for backwards compat
  static _parseDuration(str) {
    if (!str) return 0;
    const match = String(str)
      .trim()
      .match(/^(\d*\.?\d+)\s*([shd]?)$/i);
    if (!match) return 0;
    const multipliers = { s: 1000, h: 3600000, d: 86400000, "": 3600000 };
    return parseFloat(match[1]) * multipliers[match[2].toLowerCase()];
  }

  // every-visit: always | once: first time only | until-dismissed: until user closes | after-delay: re-show after delay
  static _shouldShow(id, reshow, reshowDelayMs) {
    if (reshow === "every-visit") return true;
    if (reshow === "once") return Drawer._getTimestamp(id, "seen") === null;
    if (reshow === "until-dismissed")
      return Drawer._getTimestamp(id, "dismissed") === null;
    if (reshow === "after-delay") {
      const dismissedAt = Drawer._getTimestamp(id, "dismissed");
      return (
        dismissedAt === null || Date.now() - dismissedAt >= (reshowDelayMs || 0)
      );
    }
    return true;
  }

  static _announce(message) {
    if (!Drawer._liveRegion) {
      Drawer._liveRegion = document.createElement("div");
      Drawer._liveRegion.setAttribute("aria-live", "polite");
      Drawer._liveRegion.setAttribute("aria-atomic", "true");
      // Inline styles so the component doesn't depend on a consumer's .sr-only class
      Drawer._liveRegion.style.cssText =
        "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;";
      document.body.appendChild(Drawer._liveRegion);
      Drawer._syncModalIsolation();
    }
    Drawer._liveRegion.textContent = "";
    setTimeout(() => {
      Drawer._liveRegion.textContent = message;
    }, 50);
  }

  static _swallowClick(e) {
    e.stopPropagation();
    e.preventDefault();
  }
  static _preventDefault(e) {
    e.preventDefault();
  }

  static _axisTransform(isVertical, translate, scale) {
    const position = isVertical
      ? `0, ${translate}px, 0`
      : `${translate}px, 0, 0`;
    return scale == null
      ? `translate3d(${position})`
      : `scale(${scale}) translate3d(${position})`;
  }

  static _restoreModalIsolation() {
    for (const [element, state] of Drawer._isolationStates) {
      if (state.hadInert) element.setAttribute("inert", "");
      else element.removeAttribute("inert");

      if (state.ariaHidden === null) element.removeAttribute("aria-hidden");
      else element.setAttribute("aria-hidden", state.ariaHidden);
    }
    Drawer._isolationStates.clear();
  }

  static _isolateElement(element) {
    if (
      !element ||
      element === Drawer._liveRegion ||
      ["SCRIPT", "STYLE", "LINK"].includes(element.tagName)
    ) {
      return;
    }

    if (!Drawer._isolationStates.has(element)) {
      Drawer._isolationStates.set(element, {
        hadInert: element.hasAttribute("inert"),
        ariaHidden: element.getAttribute("aria-hidden"),
      });
    }

    element.setAttribute("inert", "");
    element.setAttribute("aria-hidden", "true");
  }

  static _syncModalIsolation() {
    Drawer._restoreModalIsolation();

    const top = [...Drawer._openStack]
      .reverse()
      .find((drawer) => drawer.isOpen && !drawer.isPassive);

    if (!top?.portal || !document.body.contains(top.portal)) {
      Drawer._isolationObserver?.disconnect();
      Drawer._isolationObserver = null;
      return;
    }

    let current = top.portal;
    while (current && current !== document.body) {
      const parent = current.parentElement;
      if (!parent) break;
      for (const sibling of parent.children) {
        if (sibling !== current) Drawer._isolateElement(sibling);
      }
      current = parent;
    }

    if (!Drawer._isolationObserver) {
      Drawer._isolationObserver = new MutationObserver(() =>
        Drawer._syncModalIsolation(),
      );
      Drawer._isolationObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }
  }

  // --- Instance helpers ---

  _bindClickList(selector, scope, handler, label) {
    if (!selector) return null;
    let nodes = [];
    try {
      nodes = Array.from(scope.querySelectorAll(selector));
    } catch (error) {
      console.warn(`[Drawer] Invalid ${label} selector: ${selector}`, error);
      return null;
    }
    if (nodes.length === 0) {
      console.warn(
        `[Drawer] No ${label} elements found for selector: ${selector}`,
      );
      return null;
    }
    for (const n of nodes) n.addEventListener("click", handler);
    return { nodes, handler };
  }

  _unbindClickList(list) {
    if (!list) return;
    for (const n of list.nodes) n.removeEventListener("click", list.handler);
  }

  _bindNativeTriggers() {
    const id = this.drawerId;
    const escapedId = id && window.CSS?.escape ? window.CSS.escape(id) : id;
    const targeted = escapedId
      ? Array.from(
          document.querySelectorAll(
            `[data-uplink-drawer-target="${escapedId}"][data-uplink-drawer-action]`,
          ),
        )
      : [];
    const internal = Array.from(
      this.drawerEl.querySelectorAll(
        '[data-uplink-drawer-action="close"]:not([data-uplink-drawer-target])',
      ),
    ).filter((node) => node.closest(".upx-drawer") === this.drawerEl);
    const nodes = [...new Set([...targeted, ...internal])].filter(
      (node) => !node.hasAttribute("data-snap-to"),
    );
    const handler = (event) => {
      const action = event.currentTarget.dataset.uplinkDrawerAction;
      if (action === "open") this.open();
      else if (action === "close") this.close();
      else if (action === "toggle") this.isOpen ? this.close() : this.open();
    };

    for (const node of nodes) node.addEventListener("click", handler);

    return {
      nodes,
      handler,
      openers: nodes.filter((node) =>
        ["open", "toggle"].includes(node.dataset.uplinkDrawerAction),
      ),
    };
  }

  _setTriggerExpanded(expanded) {
    const nodes = [
      ...(this._opener?.nodes || []),
      ...(this._nativeTriggers?.openers || []),
    ];
    for (const trigger of new Set(nodes)) {
      trigger.setAttribute("aria-expanded", String(expanded));
      if (this.drawerId) trigger.setAttribute("aria-controls", this.drawerId);
    }
  }

  _inheritCustomProperties(parentSheet) {
    const parentStyles = getComputedStyle(parentSheet);
    for (const prop of Drawer._INHERITED_PROPS) {
      const value = parentStyles.getPropertyValue(prop).trim();
      if (value) this.drawerEl.style.setProperty(prop, value);
    }
  }

  _ownSnapEls() {
    return Array.from(this.drawerEl.querySelectorAll("[data-snap-point]")).filter(
      (el) => el.closest(".upx-drawer") === this.drawerEl,
    );
  }

  _collectSnapPoints(drawerRect) {
    this._snapPoints = [];
    this._hasSnapPoints = false;
    if (!this._isVertical) return;

    const els = this._ownSnapEls();
    if (els.length === 0) return;

    const dim = this.drawerHeight;
    const heights = new Set();

    for (const el of els) {
      const r = el.getBoundingClientRect();
      const scroll =
        this._bodyEl && el !== this._bodyEl && this._bodyEl.contains(el)
          ? this._bodyEl.scrollTop
          : 0;
      const offsetTop = r.top - drawerRect.top + scroll;
      const visible =
        el.dataset.snapPoint === "top" ? offsetTop : offsetTop + r.height;
      const clamped = Math.max(0, Math.min(dim, visible));
      if (clamped > 0 && clamped < dim) heights.add(Math.round(clamped));
    }

    if (heights.size === 0) return;
    heights.add(dim);
    this._snapPoints = [...heights].sort((a, b) => a - b);
    this._hasSnapPoints = true;
  }

  _ensureCssVarsRead() {
    if (this._cssVarsRead) return;
    this._cssVarsRead = true;
    const cs = getComputedStyle(this.drawerEl);
    this._duration =
      parseFloat(cs.getPropertyValue("--drawer-duration")) ||
      Drawer.DEFAULT_DURATION;
    this._easing =
      cs.getPropertyValue("--drawer-easing").trim() || Drawer.DEFAULT_EASING;
  }

  _clearInlineStyles() {
    const ds = this.drawerEl.style;
    ds.transform = "";
    ds.transition = "";
    ds.opacity = "";
    const os = this.overlayEl.style;
    os.transform = "";
    os.transition = "";
    os.opacity = "";
    this._currentTranslate = 0;
    this._lastOpacity = -1;

    // If a child drawer is open on top of us, re-apply the nested scale we just wiped
    const stackIdx = Drawer._openStack.indexOf(this);
    if (stackIdx !== -1 && stackIdx < Drawer._openStack.length - 1) {
      Drawer._openStack[stackIdx + 1]._onNestedOpenChange(this, true);
    }
  }

  _initAttributes() {
    this.drawerEl.setAttribute("data-state", "closed");
    this.drawerEl.setAttribute("aria-hidden", "true");
    this.drawerEl.setAttribute("inert", "");

    if (this.isPassive) {
      this.drawerEl.setAttribute("role", "region");
    } else {
      this.drawerEl.setAttribute("role", "dialog");
      this.drawerEl.setAttribute("aria-modal", "true");
    }
    this.drawerEl.setAttribute("tabindex", "-1");

    const explicitLabel = this.portal.dataset.ariaLabel;
    const heading = this.drawerEl.querySelector("h1, h2, h3, h4, h5, h6");
    if (explicitLabel) {
      this.drawerEl.setAttribute("aria-label", explicitLabel);
    } else if (heading) {
      if (!heading.id) heading.id = `upx-drawer-title-${++Drawer._idCounter}`;
      this.drawerEl.setAttribute("aria-labelledby", heading.id);
    } else {
      this.drawerEl.setAttribute(
        "aria-label",
        this.isPassive ? "Notification" : "Dialog",
      );
    }

    this._handleEl = this.drawerEl.querySelector(".upx-drawer__handle-wrapper");
    if (this._handleEl) {
      this._handleEl.setAttribute(
        "aria-label",
        "Drawer handle — drag to resize or close",
      );
    }
    this._bodyEl = this.drawerEl.querySelector(".upx-drawer__body");
    this.overlayEl.setAttribute("aria-hidden", "true");
  }

  _setupSnapSlider() {
    if (!this._handleEl) return;
    this._handleEl.setAttribute("role", "slider");
    this._handleEl.setAttribute("tabindex", "0");
    this._handleEl.setAttribute("aria-orientation", "vertical");
    this._handleEl.setAttribute("aria-valuemin", "0");
    this._handleEl.setAttribute(
      "aria-valuemax",
      String(this._snapPoints.length - 1),
    );
    this._handleEl.setAttribute(
      "aria-valuenow",
      String(this._activeSnapIndex),
    );
    this._handleEl.setAttribute(
      "aria-valuetext",
      `Position ${this._activeSnapIndex + 1} of ${this._snapPoints.length}`,
    );
    this._handleEl.setAttribute(
      "aria-label",
      "Drawer size — use arrow keys to resize, Escape to close",
    );
    this._handleEl.addEventListener("keydown", this._onHandleKeyDown);
  }

  _teardownSnapSlider() {
    if (!this._handleEl) return;
    this._handleEl.removeAttribute("role");
    this._handleEl.removeAttribute("tabindex");
    this._handleEl.removeAttribute("aria-orientation");
    this._handleEl.removeAttribute("aria-valuemin");
    this._handleEl.removeAttribute("aria-valuemax");
    this._handleEl.removeAttribute("aria-valuenow");
    this._handleEl.removeAttribute("aria-valuetext");
    this._handleEl.setAttribute(
      "aria-label",
      "Drawer handle — drag to resize or close",
    );
    this._handleEl.removeEventListener("keydown", this._onHandleKeyDown);
  }

  _onHandleKeyDown = (e) => {
    if (!this._hasSnapPoints) return;
    const last = this._snapPoints.length - 1;
    const grow = this._dirMult === 1 ? "ArrowUp" : "ArrowDown";
    const shrink = this._dirMult === 1 ? "ArrowDown" : "ArrowUp";

    let next = this._activeSnapIndex;
    if (e.key === grow) next = Math.min(last, next + 1);
    else if (e.key === shrink) next = next - 1;
    else if (e.key === "Home") next = this._dirMult === 1 ? 0 : last;
    else if (e.key === "End") next = this._dirMult === 1 ? last : 0;
    else return;

    e.preventDefault();
    if (next < 0) {
      this.close();
      return;
    }
    if (next !== this._activeSnapIndex) this._animateToSnap(next);
  };

  _onSnapButtonClick = (e) => {
    if (!this._hasSnapPoints || !this.isOpen) return;
    const dir = e.currentTarget.dataset.snapTo;
    const last = this._snapPoints.length - 1;
    let next = this._activeSnapIndex;
    if (dir === "next") next = Math.min(last, next + 1);
    else if (dir === "previous") next = Math.max(0, next - 1);
    else if (dir === "first") next = 0;
    else if (dir === "last") next = last;
    else if (dir === "toggle") next = next >= last ? 0 : next + 1;
    else return;
    if (next !== this._activeSnapIndex) this._animateToSnap(next);
  };

  // Reflect each snap button's availability at the current position so SR and
  // keyboard users can tell when "next"/"previous" is a dead end (it no-ops there).
  _updateSnapButtons() {
    if (!this._snapButtons || !this._hasSnapPoints) return;
    const atTop = this._activeSnapIndex >= this._snapPoints.length - 1;
    const atBottom = this._activeSnapIndex <= 0;
    for (const btn of this._snapButtons) {
      const dir = btn.dataset.snapTo;
      if (dir === "toggle") {
        btn.setAttribute("aria-disabled", "false");
        btn.setAttribute("aria-expanded", String(atTop));
        continue;
      }
      const disabled =
        ((dir === "next" || dir === "last") && atTop) ||
        ((dir === "previous" || dir === "first") && atBottom);
      btn.setAttribute("aria-disabled", String(disabled));
    }
  }

  _teardownSnapButtons() {
    if (!this._snapButtons) return;
    for (const btn of this._snapButtons) {
      btn.removeAttribute("aria-disabled");
      if (btn.dataset.snapTo === "toggle") btn.removeAttribute("aria-expanded");
    }
  }

  // Snap-point drawers: body scrolls only at the topmost snap. At lower snaps, native
  // touch scroll would otherwise eat the drag gesture meant to expand to the next snap.
  _updateBodyScrollLock() {
    if (!this._bodyEl || !this._hasSnapPoints) return;
    const atTop = this._activeSnapIndex === this._snapPoints.length - 1;
    if (atTop) {
      this._bodyEl.style.overflowY = "";
      this._bodyEl.style.touchAction = "pan-y";
    } else {
      this._bodyEl.style.overflowY = "hidden";
      this._bodyEl.style.touchAction = "";
      this._bodyEl.scrollTop = 0;
    }
  }

  // --- Public API ---

  open() {
    if (!this._initialized || !this.drawerEl || !this.overlayEl) return;

    this._ensureCssVarsRead();

    if (this._isInBuilder) {
      this._applyEditorState(true);
      return;
    }

    // Close animation in flight: cancel it (scroll already locked, listeners still bound)
    if (this._closeTimeout) {
      clearTimeout(this._closeTimeout);
      this._closeTimeout = null;
    } else {
      if (!this.isPassive) this._lockScroll();
      this._bindGlobalListeners();
    }

    this.portal.style.pointerEvents = "";

    if (!this.isPassive) this._triggerEl = document.activeElement;
    this.isOpen = true;
    this.openTime = performance.now();
    this.drawerEl.removeAttribute("aria-hidden");
    this.drawerEl.removeAttribute("inert");

    this._clearInlineStyles();
    this.portal.classList.add("upx-drawer__wrapper--visible");

    // Reflow so the hidden state renders before we transition to open. `void` survives minifiers
    void this.drawerEl.offsetHeight;

    this.drawerEl.setAttribute("data-state", "open");
    if (!this.isPassive) this.overlayEl.setAttribute("data-state", "open");

    const r = this.drawerEl.getBoundingClientRect();
    this.drawerHeight = r.height || 0;
    this.drawerWidth = r.width || 0;

    this._collectSnapPoints(r);
    if (this._hasSnapPoints) {
      this._positionAtSnap(0);
      this._setupSnapSlider();
    }
    this._observeSnapContent();

    this._focusableCache = this._getFocusable();

    if (!this.isPassive) {
      if (this.opts.nested && Drawer._openStack.length > 0) {
        this._nestedParent = Drawer._openStack[Drawer._openStack.length - 1];
        this._onNestedOpenChange(this._nestedParent, true);
      }
      Drawer._openStack.push(this);
      Drawer._syncModalIsolation();
      this._moveFocusInside();
    }

    if (this.drawerId && this.portal.dataset.autoOpenReshow === "once") {
      Drawer._setTimestamp(this.drawerId, "seen");
    }

    // Dialogs are announced natively via role="dialog" + focus move; only passive
    // notifications need the live region since they don't take focus.
    if (this.isPassive) {
      const label = this.drawerEl.getAttribute("aria-labelledby");
      const heading = label ? document.getElementById(label) : null;
      Drawer._announce(
        heading ? heading.textContent : "Notification displayed",
      );
    }

    this._setTriggerExpanded(true);
    this.drawerEl.dispatchEvent(
      new CustomEvent("drawer:open", { bubbles: true }),
    );
    this.opts.onOpen?.();
  }

  close(durationOverride) {
    if (!this._initialized || !this.isOpen || !this.drawerEl) return;

    if (this._isInBuilder) {
      this._applyEditorState(false);
      return;
    }

    this._cancelDrag();
    this.isOpen = false;
    this._focusableCache = null;

    // A child closing right before us scheduled a "lock final state" timer that would
    // freeze the computed translate mid-close. Cancel it before it fires.
    if (this._nestedTimer) {
      clearTimeout(this._nestedTimer);
      this._nestedTimer = null;
    }

    const duration = durationOverride ?? this._duration;
    if (durationOverride != null) {
      this.drawerEl.style.transition = `transform ${duration}s ${this._easing}`;
      this.overlayEl.style.transition = `opacity ${duration}s ${this._easing}`;
    } else {
      this.drawerEl.style.transition = "";
      this.overlayEl.style.transition = "";
    }

    // Reflow so browser sees current inline position before CSS animates to closed
    void this.drawerEl.offsetHeight;

    this.drawerEl.setAttribute("data-state", "closed");
    this.drawerEl.setAttribute("aria-hidden", "true");
    this.drawerEl.setAttribute("inert", "");
    if (!this.isPassive) this.overlayEl.setAttribute("data-state", "closed");

    // Let pointer events pass through during close so users can grab the drawer underneath
    // in a nested stack without waiting for the animation
    this.portal.style.pointerEvents = "none";

    this.drawerEl.style.transform = "";
    this.overlayEl.style.opacity = "";
    this._currentTranslate = 0;
    this._lastOpacity = -1;
    this._activeSnapIndex = -1;
    this._hasSnapPoints = false;
    this._unobserveSnapContent();
    this._teardownSnapSlider();
    this._teardownSnapButtons();
    if (this._bodyEl) {
      this._bodyEl.style.overflowY = "";
      this._bodyEl.style.touchAction = "";
    }

    if (!this.isPassive) {
      const wasTopModal =
        Drawer._openStack[Drawer._openStack.length - 1] === this;
      if (this._nestedParent) {
        const parent = this._nestedParent;
        this._onNestedOpenChange(parent, false, duration);
        setTimeout(() => parent._flushSnapRefresh(), duration * 1000 + 20);
        this._nestedParent = null;
      }
      const stackIdx = Drawer._openStack.indexOf(this);
      if (stackIdx !== -1) Drawer._openStack.splice(stackIdx, 1);
      Drawer._syncModalIsolation();
      if (
        wasTopModal &&
        this._triggerEl &&
        typeof this._triggerEl.focus === "function"
      ) {
        this._triggerEl.focus({ preventScroll: true });
        this._triggerEl = null;
      }
    }

    this._closeTimeout = setTimeout(() => {
      this._closeTimeout = null;
      this.portal.classList.remove("upx-drawer__wrapper--visible");
      this.portal.style.pointerEvents = "";
      this._clearInlineStyles();
      if (!this.isPassive) this._unlockScroll();
      this._unbindGlobalListeners();
    }, duration * 1000);

    if (this.drawerId && this.portal.hasAttribute("data-auto-open")) {
      const freq = this.portal.dataset.autoOpenReshow || "every-visit";
      if (freq === "until-dismissed" || freq === "after-delay") {
        Drawer._setTimestamp(this.drawerId, "dismissed");
      }
    }

    this._setTriggerExpanded(false);
    // Dialog close is conveyed by focus returning to the trigger; only passive needs announcing.
    if (this.isPassive) Drawer._announce("Notification dismissed");
    this.drawerEl.dispatchEvent(
      new CustomEvent("drawer:close", { bubbles: true }),
    );
    this.opts.onClose?.();
  }

  destroy() {
    if (!this._initialized) return;
    if (this._autoOpenTimer) {
      clearTimeout(this._autoOpenTimer);
      this._autoOpenTimer = null;
    }
    if (this._closeTimeout) {
      clearTimeout(this._closeTimeout);
      this._closeTimeout = null;
    }
    if (this._nestedTimer) {
      clearTimeout(this._nestedTimer);
      this._nestedTimer = null;
    }
    if (this._editorToggleObserver) {
      this._editorToggleObserver.disconnect();
      this._editorToggleObserver = null;
    }
    if (this.isOpen) this.close();
    this._unobserveSnapContent();
    this._unbindClickList(this._opener);
    this._unbindClickList(this._closer);
    this._unbindClickList(this._nativeTriggers);
    this._opener = null;
    this._closer = null;
    this._nativeTriggers = null;
    if (this._snapButtons) {
      for (const btn of this._snapButtons) {
        btn.removeEventListener("click", this._onSnapButtonClick);
      }
      this._snapButtons = null;
    }
    if (this._onAnchorClick) {
      this.drawerEl.removeEventListener("click", this._onAnchorClick);
      this._onAnchorClick = null;
    }
    this._unbindEvents();
    delete this.portal._drawer;
    delete this.drawerEl._drawer;
    this._initialized = false;
  }

  // --- Event handlers ---

  _onOverlayClick = (e) => {
    e.stopPropagation();
    if (this.opts.dismissible && !this.isPassive) this.close();
  };

  _onKeyDown = (e) => {
    // ESC closes the topmost drawer only
    if (e.key === "Escape" && this.opts.dismissible && !this.isPassive) {
      const stack = Drawer._openStack;
      if (stack.length === 0 || stack[stack.length - 1] === this) this.close();
      return;
    }
    if (e.key === "Tab" && !this.isPassive) this._trapFocus(e);
  };

  _onResize = () => {
    if (this._resizeRaf) return;
    this._resizeRaf = requestAnimationFrame(() => {
      this._resizeRaf = null;
      if (this._isCoveredByNestedChild()) {
        this._snapRefreshPending = true;
        return;
      }
      const r = this.drawerEl.getBoundingClientRect();
      this.drawerHeight = r.height || 0;
      this.drawerWidth = r.width || 0;
      if (this._hasSnapPoints && !this.isDragging) {
        const previousIndex = this._activeSnapIndex;
        this._collectSnapPoints(r);
        if (!this._hasSnapPoints) return;
        const index = Math.min(
          Math.max(previousIndex, 0),
          this._snapPoints.length - 1,
        );
        this.drawerEl.style.transition = "none";
        this._positionAtSnap(index);
      }
    });
  };

  _observeSnapContent() {
    if (!this._isVertical || typeof ResizeObserver === "undefined") return;
    const snapEls = this._ownSnapEls();
    if (snapEls.length === 0) return;
    if (!this._snapObserver) {
      this._snapObserver = new ResizeObserver(() => this._queueSnapRefresh());
      this._snapObserver.observe(this.drawerEl);
    }
    if (this._bodyEl) {
      for (const child of this._bodyEl.children) this._snapObserver.observe(child);
    }
    for (const el of snapEls) this._snapObserver.observe(el);
  }

  _unobserveSnapContent() {
    this._snapObserver?.disconnect();
    this._snapObserver = null;
    if (this._snapRefreshFrame) {
      cancelAnimationFrame(this._snapRefreshFrame);
      this._snapRefreshFrame = 0;
    }
    if (this._resizeRaf) {
      cancelAnimationFrame(this._resizeRaf);
      this._resizeRaf = null;
    }
    this._snapRefreshPending = false;
  }

  _isCoveredByNestedChild() {
    return Drawer._openStack.some((drawer) => drawer._nestedParent === this);
  }

  _queueSnapRefresh() {
    if (this._snapRefreshFrame) return;
    this._snapRefreshFrame = requestAnimationFrame(() => {
      this._snapRefreshFrame = 0;
      if (!this.isOpen || this._closeTimeout) return;
      if (this.isDragging || this._isCoveredByNestedChild()) {
        this._snapRefreshPending = true;
        return;
      }
      this.refreshSnapPoints();
    });
  }

  _flushSnapRefresh() {
    if (!this._snapRefreshPending) return;
    this._snapRefreshPending = false;
    this._queueSnapRefresh();
  }

  // Recalculate snap positions after content changes without moving to a different stop.
  refreshSnapPoints() {
    if (!this._initialized || !this.isOpen || !this.drawerEl) return;
    if (!this._isVertical || this._isInBuilder) return;
    if (this.isDragging || this._isCoveredByNestedChild()) {
      this._snapRefreshPending = true;
      return;
    }
    this._snapRefreshPending = false;
    this._observeSnapContent();

    const hadSnaps = this._hasSnapPoints;
    const previousSnaps = this._snapPoints.slice();
    const previousIndex = this._activeSnapIndex;
    const previousHeight = this.drawerHeight;
    const wasAtTop = hadSnaps && previousIndex >= previousSnaps.length - 1;
    const previousVisible = hadSnaps
      ? previousSnaps[previousIndex]
      : previousHeight;

    const rect = this.drawerEl.getBoundingClientRect();
    this.drawerHeight = rect.height || 0;
    this._collectSnapPoints(rect);

    if (!this._hasSnapPoints) {
      if (!hadSnaps) return;
      const height = this.drawerHeight;
      this._snapPoints = [
        ...new Set(previousSnaps.map((value) => Math.round(Math.min(value, height))).concat(height)),
      ].sort((a, b) => a - b);
      this._hasSnapPoints = true;
    }

    const snaps = this._snapPoints;
    const last = snaps.length - 1;
    let index = last;
    if (hadSnaps && !wasAtTop) {
      let best = Infinity;
      for (let i = 0; i < snaps.length; i++) {
        const distance = Math.abs(snaps[i] - previousVisible);
        if (distance < best) {
          best = distance;
          index = i;
        }
      }
    }

    const unchanged =
      hadSnaps &&
      index === previousIndex &&
      Math.round(previousHeight) === Math.round(this.drawerHeight) &&
      previousSnaps.length === snaps.length &&
      previousSnaps.every((value, i) => Math.round(value) === Math.round(snaps[i]));
    if (unchanged) return;

    const now = performance.now();
    const animating =
      now < this._snapAnimUntil || now - this.openTime < this._duration * 1000;
    const style = this.drawerEl.style;
    const previousTransition = style.transition;
    if (!animating) style.transition = "none";
    this._positionAtSnap(index);
    if (!hadSnaps) this._setupSnapSlider();
    if (this._handleEl?.getAttribute("role") === "slider") {
      this._handleEl.setAttribute("aria-valuemax", String(last));
      this._handleEl.setAttribute("aria-valuenow", String(index));
      this._handleEl.setAttribute(
        "aria-valuetext",
        `Position ${index + 1} of ${snaps.length}`,
      );
    }
    if (!animating) {
      void this.drawerEl.offsetHeight;
      style.transition = previousTransition === "none" ? "" : previousTransition;
    }
  }

  _bindEvents() {
    // pointermove is bound only during an active gesture (see _onPointerDown/_onPointerUp/_cancelDrag)
    if (!this.noDrag) {
      this.drawerEl.addEventListener("pointerdown", this._onPointerDown);
      this.drawerEl.addEventListener("pointerup", this._onPointerUp);
      this.drawerEl.addEventListener("pointercancel", this._onPointerUp);
      this.overlayEl.addEventListener("pointerup", this._onPointerUp);
      // Block native HTML5 drag on <a>/<img>: a link drag fires pointercancel and the
      // release-velocity calc would otherwise close the drawer unexpectedly
      this.drawerEl.addEventListener("dragstart", Drawer._preventDefault);
    }
    this.overlayEl.addEventListener("click", this._onOverlayClick);
  }

  _bindGlobalListeners() {
    document.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("resize", this._onResize);
  }

  _unbindGlobalListeners() {
    document.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("resize", this._onResize);
  }

  _unbindEvents() {
    if (!this.noDrag) {
      this.drawerEl.removeEventListener("pointerdown", this._onPointerDown);
      this.drawerEl.removeEventListener("pointermove", this._onPointerMove);
      this.drawerEl.removeEventListener(
        "pointermove",
        this._onScrollHandoffMove,
      );
      this.drawerEl.removeEventListener("pointerup", this._onPointerUp);
      this.drawerEl.removeEventListener("pointercancel", this._onPointerUp);
      this.drawerEl.removeEventListener("dragstart", Drawer._preventDefault);
      this.overlayEl.removeEventListener("pointerup", this._onPointerUp);
    }
    this.overlayEl.removeEventListener("click", this._onOverlayClick);
    this._unbindGlobalListeners();
  }

  // --- Bricks editor toggle ---

  _applyEditorState(isOpen) {
    this.isOpen = isOpen;
    const state = isOpen ? "open" : "closed";
    this.drawerEl.setAttribute("data-state", state);
    this.overlayEl.setAttribute("data-state", state);
    if (isOpen) {
      this.drawerEl.removeAttribute("aria-hidden");
      this.drawerEl.removeAttribute("inert");
    } else {
      this.drawerEl.setAttribute("aria-hidden", "true");
      this.drawerEl.setAttribute("inert", "");
    }
  }

  _setupEditorToggle() {
    this._editorToggleObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.attributeName !== "data-editor-toggle") continue;
        const val = this.portal.dataset.editorToggle;
        if (val === "true" && !this.isOpen) this.open();
        else if (val === "false" && this.isOpen) this.close();
      }
    });
    this._editorToggleObserver.observe(this.portal, {
      attributes: true,
      attributeFilter: ["data-editor-toggle"],
    });
  }

  // --- Pointer handlers ---

  _onPointerDown = (e) => {
    if (!this.isOpen || e.button !== 0) return;
    if (
      this.opts.handleOnly &&
      this._handleEl &&
      !this._handleEl.contains(e.target)
    )
      return;
    if (!this.opts.dismissible) return;
    if (!this.drawerEl.contains(e.target)) return;

    const r = this.drawerEl.getBoundingClientRect();
    this.drawerHeight = r.height || 0;
    this.drawerWidth = r.width || 0;

    // Scroll-then-drag handoff: at the topmost snap of a snap-point drawer, let
    // native scroll run inside the body. We only take over the gesture if the
    // user pulls past scrollTop === 0 in the closing direction.
    const atTopSnap =
      this._hasSnapPoints &&
      this._activeSnapIndex === this._snapPoints.length - 1;
    if (atTopSnap && !(this._handleEl && this._handleEl.contains(e.target))) {
      const scrollable = this._collectScrollableAncestors(e.target, true)[0];
      if (scrollable) {
        this._scrollHandoff = true;
        this._handoffStart = {
          x: e.pageX,
          y: e.pageY,
          pointerId: e.pointerId,
          scrollable,
        };
        this.drawerEl.addEventListener(
          "pointermove",
          this._onScrollHandoffMove,
        );
        return;
      }
    }

    this.isDragging = true;
    this.dragStartTime = performance.now();
    this._pointerStartXY = { x: e.pageX, y: e.pageY };
    this._wasBeyondThePoint = false;
    this._dragMoved = false;
    this._swipeStartThreshold = e.pointerType === "touch" ? 10 : 2;
    // Captured drags can't grow selection, so cache once instead of re-querying per move
    this._hadSelection = (window.getSelection()?.toString().length ?? 0) > 0;
    this._cachedScrollables = this._collectScrollableAncestors(e.target);

    this.drawerEl.addEventListener("pointermove", this._onPointerMove);

    // Capture on the pointerdown target so click dispatch stays intact — capture on
    // a different element makes the browser fire click on the common ancestor, so
    // buttons/anchors inside the drawer never see it
    try {
      e.target.setPointerCapture(e.pointerId);
    } catch {}
    this.pointerStart = this._isVertical ? e.pageY : e.pageX;
  };

  _onScrollHandoffMove = (e) => {
    if (!this._scrollHandoff || !this._handoffStart) return;
    if (e.pointerId !== this._handoffStart.pointerId) return;

    const delta = this._isVertical
      ? e.pageY - this._handoffStart.y
      : e.pageX - this._handoffStart.x;

    if (delta * this._dirMult <= 0) return;
    if (this._handoffStart.scrollable.scrollTop > 0) return;

    const threshold = e.pointerType === "touch" ? 10 : 2;
    if (Math.abs(delta) < threshold) return;

    this._takeOverFromScrollHandoff(e);
  };

  _takeOverFromScrollHandoff(e) {
    this._endScrollHandoff();

    this.isDragging = true;
    this.dragStartTime = performance.now();
    this._pointerStartXY = { x: e.pageX, y: e.pageY };
    this._wasBeyondThePoint = false;
    this._dragMoved = true;
    this._swipeStartThreshold = e.pointerType === "touch" ? 10 : 2;
    this._hadSelection = false;
    this._cachedScrollables = this._collectScrollableAncestors(e.target);
    this.pointerStart = this._isVertical ? e.pageY : e.pageX;

    this.drawerEl.addEventListener("pointermove", this._onPointerMove);
    try {
      e.target.setPointerCapture(e.pointerId);
    } catch {}
  }

  _endScrollHandoff() {
    if (!this._scrollHandoff) return;
    this._scrollHandoff = false;
    this._handoffStart = null;
    this.drawerEl.removeEventListener("pointermove", this._onScrollHandoffMove);
  }

  _collectScrollableAncestors(el, firstOnly = false) {
    const list = [];
    let element = el;
    while (element) {
      if (element.scrollHeight > element.clientHeight) {
        list.push(element);
        if (firstOnly) return list;
      }
      if (element === this.drawerEl) break;
      element = element.parentNode;
    }
    return list;
  }

  _onPointerMove = (e) => {
    if (!this.isDragging || !this._pointerStartXY) return;

    const yPos = e.pageY - this._pointerStartXY.y;
    const xPos = e.pageX - this._pointerStartXY.x;
    const threshold = this._swipeStartThreshold;
    const absX = Math.abs(xPos);
    const absY = Math.abs(yPos);
    const beyondThreshold = absX > threshold || absY > threshold;

    // Track tap/drag boundary so pointerup can suppress the synthetic click
    if (!this._dragMoved && beyondThreshold) this._dragMoved = true;

    if (this._isDeltaInDirection(xPos, yPos, threshold)) {
      this._handleDrag(e);
    } else if (beyondThreshold) {
      this._pointerStartXY = null;
    }
  };

  _onPointerUp = (e) => {
    if (this._scrollHandoff) this._endScrollHandoff();
    if (!this.isDragging) return;

    // Swallow the synthetic click that follows a drag so buttons/anchors don't activate.
    // Capture phase + once so we intercept before page handlers; setTimeout drops the
    // listener if no click follows (pointer released off-target).
    if (this._dragMoved) {
      window.addEventListener("click", Drawer._swallowClick, {
        capture: true,
        once: true,
      });
      setTimeout(
        () =>
          window.removeEventListener("click", Drawer._swallowClick, {
            capture: true,
          }),
        0,
      );
    }

    this._pointerStartXY = null;
    this._wasBeyondThePoint = false;
    this._dragMoved = false;
    this._cachedScrollables = null;
    this._nestedDragCache = null;
    this.drawerEl.removeEventListener("pointermove", this._onPointerMove);
    this._handleRelease(e);
    this._flushSnapRefresh();
  };

  // --- Swipe direction ---

  // Returns true once the pointer has crossed the threshold in the drawer's axis;
  // subsequent moves are unconditionally allowed (sticky once past the point).
  _isDeltaInDirection(dx, dy, threshold = 0) {
    if (this._wasBeyondThePoint) return true;

    const absDy = Math.abs(dy);
    const absDx = Math.abs(dx);
    const isDeltaX = absDx > absDy;

    if (this._isVertical) {
      const isReverse = dy * this._dirMult < 0;
      if (!isReverse && absDy >= 0 && absDy <= threshold) return !isDeltaX;
    } else {
      const isReverse = dx * this._dirMult < 0;
      if (!isReverse && absDx >= 0 && absDx <= threshold) return isDeltaX;
    }

    this._wasBeyondThePoint = true;
    return true;
  }

  // --- Scroll-aware drag permission ---

  _shouldDrag(el) {
    let element = el;
    const swipeAmount = this._currentTranslate;
    const now = performance.now();

    if (element.tagName === "SELECT") return false;
    if (element.closest('[data-no-drag="true"]')) return false;
    if (this.direction === "right" || this.direction === "left") return true;

    // Suppress drag during the open animation
    if (this.openTime && now - this.openTime < 500) return false;

    // Already partially swiped — let the gesture continue
    if (this.direction === "bottom" ? swipeAmount > 0 : swipeAmount < 0)
      return true;

    // Pre-existing selection blocks drag (cached at pointerdown — captured drags can't grow it)
    if (this._hadSelection) return false;

    // Just scrolled? Block drag for scrollLockTimeout so a scroll-then-release doesn't close.
    if (
      this.lastTimeDragPrevented &&
      now - this.lastTimeDragPrevented < this.opts.scrollLockTimeout &&
      swipeAmount === 0
    ) {
      this.lastTimeDragPrevented = now;
      return false;
    }

    const scrollables = this._cachedScrollables;
    if (scrollables) {
      for (const sc of scrollables) {
        if (sc.scrollTop !== 0) {
          this.lastTimeDragPrevented = now;
          return false;
        }
      }
      return true;
    }

    // Fallback DOM walk when no cache (e.g. release after cache cleared)
    while (element) {
      if (
        element.scrollHeight > element.clientHeight &&
        element.scrollTop !== 0
      ) {
        this.lastTimeDragPrevented = now;
        return false;
      }
      if (element === this.drawerEl) break;
      element = element.parentNode;
    }

    return true;
  }

  // --- Drag handling ---

  _emitDrag(event, percentage) {
    this.drawerEl.dispatchEvent(
      new CustomEvent("drawer:drag", {
        bubbles: true,
        detail: { event, percentage },
      }),
    );
    this.opts.onDrag?.(event, percentage);
  }

  _emitRelease(event, snappedBack) {
    this.drawerEl.dispatchEvent(
      new CustomEvent("drawer:release", {
        bubbles: true,
        detail: { event, snappedBack },
      }),
    );
    this.opts.onRelease?.(event, snappedBack);
  }

  _handleDrag(event) {
    if (!this.isDragging) return;

    const dirMult = this._dirMult;
    const isVertical = this._isVertical;
    const nestedParent = this._nestedParent;
    const draggedDistance =
      (this.pointerStart - (isVertical ? event.pageY : event.pageX)) * dirMult;
    const drawerDim = isVertical ? this.drawerHeight : this.drawerWidth;

    if (!this.isAllowedToDrag && !this._shouldDrag(event.target)) return;

    // First allowed frame: kill CSS transitions for 1:1 pointer tracking (cleared on release)
    if (!this.isAllowedToDrag) {
      this.drawerEl.style.transition = "none";
      this.overlayEl.style.transition = "none";
      this.drawerEl.classList.add("upx-drawer--dragging");
      if (nestedParent) {
        const dim = nestedParent._isVertical
          ? window.innerHeight
          : window.innerWidth;
        const initialScale = (dim - Drawer.NESTED_DISPLACEMENT) / dim;
        const restTranslate = nestedParent._restingTranslate();
        const baseTranslate =
          restTranslate - Drawer.NESTED_DISPLACEMENT * nestedParent._dirMult;
        nestedParent.drawerEl.style.transition = "none";
        this._nestedDragCache = {
          style: nestedParent.drawerEl.style,
          isVertical: nestedParent._isVertical,
          initialScale,
          scaleSpan: 1 - initialScale,
          baseTranslate,
          restTranslate,
          lastPct: -1,
        };
      }
    }
    this.isAllowedToDrag = true;

    const drawerStyle = this.drawerEl.style;
    const prefix = this._transformPrefix;
    const suffix = this._transformSuffix;

    const restingTranslate = this._restingTranslate();
    const proposedTranslate = restingTranslate + -draggedDistance * dirMult;

    if (proposedTranslate * dirMult < 0) {
      const overshoot = Math.abs(proposedTranslate);
      const dampened = Drawer._dampenValue(overshoot);
      const val = Math.min(-dampened, 0) * dirMult;
      drawerStyle.transform = prefix + val + suffix;
      this._currentTranslate = val;
      this._emitDrag(event, 0);
      if (!this.isPassive && Math.abs(1 - this._lastOpacity) >= 0.005) {
        this.overlayEl.style.opacity = 1;
        this._lastOpacity = 1;
      }
      return;
    }

    const visibleHeight = drawerDim - Math.abs(proposedTranslate);
    // Clamp: a drag past the drawer's full size would otherwise produce
    // visibleFraction<0 (negative cached opacity) and closeFraction>1
    // (the docs promise 0–1 for consumers reading event.detail.percentage).
    const visibleFraction = Math.max(0, visibleHeight / drawerDim);
    const closeFraction = 1 - visibleFraction;

    this._emitDrag(event, closeFraction);
    if (
      !this.isPassive &&
      Math.abs(visibleFraction - this._lastOpacity) >= 0.005
    ) {
      this.overlayEl.style.opacity = visibleFraction;
      this._lastOpacity = visibleFraction;
    }

    drawerStyle.transform = prefix + proposedTranslate + suffix;
    this._currentTranslate = proposedTranslate;

    const c = this._nestedDragCache;
    if (c && Math.abs(closeFraction - c.lastPct) >= 0.005) {
      const newScale = c.initialScale + closeFraction * c.scaleSpan;
      const newTranslate =
        c.baseTranslate + closeFraction * (c.restTranslate - c.baseTranslate);
      c.style.transform = c.isVertical
        ? `scale(${newScale}) translate3d(0, ${newTranslate}px, 0)`
        : `scale(${newScale}) translate3d(${newTranslate}px, 0, 0)`;
      c.lastPct = closeFraction;
    }
  }

  // --- Release handling ---

  _handleRelease(event) {
    if (!this.isDragging || !this.drawerEl) return;

    this.isAllowedToDrag = false;
    this.isDragging = false;
    this._nestedDragCache = null;
    this.drawerEl.classList.remove("upx-drawer--dragging");

    const swipeAmount = this._currentTranslate;
    if (!this._shouldDrag(event.target)) return;
    if (this.dragStartTime === null) return;

    const timeTaken = performance.now() - this.dragStartTime;
    const distMoved =
      this.pointerStart - (this._isVertical ? event.pageY : event.pageX);
    const velocity = Math.abs(distMoved) / timeTaken;

    if (this._hasSnapPoints) {
      const openingIntent = distMoved * this._dirMult > 0;
      const currentVisible = this.drawerHeight - Math.abs(swipeAmount);
      const candidates = [0, ...this._snapPoints];
      const activeCandidateIdx = this._activeSnapIndex + 1;
      const step = openingIntent ? 1 : -1;

      let baseIdx = activeCandidateIdx;
      let chosenIdx = activeCandidateIdx;
      let hasOvershot = false;

      while (true) {
        const nextIdx = baseIdx + step;
        if (nextIdx < 0 || nextIdx >= candidates.length) {
          chosenIdx = baseIdx;
          break;
        }

        const baseVis = candidates[baseIdx];
        const nextVis = candidates[nextIdx];
        const range = Math.abs(nextVis - baseVis);
        const traveled = openingIntent
          ? currentVisible - baseVis
          : baseVis - currentVisible;

        if (traveled <= 0) {
          chosenIdx = baseIdx;
          break;
        }

        const progress = traveled / range;
        const threshold = hasOvershot
          ? Drawer.SNAP_CATCH_THRESHOLD
          : Drawer.SNAP_COMMIT_THRESHOLD;

        if (progress < threshold) {
          chosenIdx = baseIdx;
          break;
        }

        if (progress >= 1) {
          baseIdx = nextIdx;
          hasOvershot = true;
          continue;
        }

        chosenIdx = nextIdx;
        break;
      }

      if (velocity > Drawer.VELOCITY_THRESHOLD) {
        chosenIdx = openingIntent
          ? Math.min(candidates.length - 1, chosenIdx + 1)
          : Math.max(0, chosenIdx - 1);
      }

      if (chosenIdx === 0) {
        this.close(
          this._velocityCloseDuration(velocity, swipeAmount, this.drawerHeight),
        );
        this._emitRelease(event, false);
      } else {
        this._animateToSnap(chosenIdx - 1);
        this._emitRelease(event, true);
      }
      return;
    }

    // Dragged in the opening direction: snap back
    if (distMoved * this._dirMult > 0) {
      this._resetDrawer();
      this._emitRelease(event, true);
      return;
    }

    const visibleDim = this._isVertical
      ? Math.min(this.drawerHeight, window.innerHeight)
      : Math.min(this.drawerWidth, window.innerWidth);

    if (velocity > Drawer.VELOCITY_THRESHOLD) {
      this.close(
        this._velocityCloseDuration(velocity, swipeAmount, visibleDim),
      );
      this._emitRelease(event, false);
      return;
    }

    if (Math.abs(swipeAmount) >= visibleDim * this.opts.closeThreshold) {
      this.close(
        this._velocityCloseDuration(velocity, swipeAmount, visibleDim),
      );
      this._emitRelease(event, false);
      return;
    }

    this._emitRelease(event, true);
    this._resetDrawer();
  }

  // Time to cover the remaining distance at the release velocity, clamped so very fast
  // flicks don't snap instantly and zero-velocity releases don't stall.
  _velocityCloseDuration(velocity, swipeAmount, visibleDim) {
    const remaining = Math.max(0, visibleDim - Math.abs(swipeAmount));
    if (velocity <= 0) return this._duration;
    const seconds = remaining / (velocity * 1000);
    return Math.max(
      Drawer.MIN_CLOSE_DURATION,
      Math.min(seconds, this._duration),
    );
  }

  _cancelDrag() {
    this._endScrollHandoff();
    if (!this.isDragging || !this.drawerEl) return;
    this.isAllowedToDrag = false;
    this.isDragging = false;
    this._dragMoved = false;
    this._cachedScrollables = null;
    this._nestedDragCache = null;
    this.drawerEl.classList.remove("upx-drawer--dragging");
    this.drawerEl.removeEventListener("pointermove", this._onPointerMove);
    this._flushSnapRefresh();
  }

  _resetDrawer() {
    if (!this.drawerEl) return;

    const springEase = "cubic-bezier(0.175, 1.4, 0.4, 1)";
    const ds = this.drawerEl.style;
    ds.transform = "translate3d(0, 0, 0)";
    ds.transition = `transform 0.35s ${springEase}`;
    this._currentTranslate = 0;

    if (!this.isPassive) {
      const os = this.overlayEl.style;
      os.transition = `opacity 0.35s ${this._easing}`;
      os.opacity = "1";
      this._lastOpacity = -1;
    }

    if (this._nestedParent) this._onNestedOpenChange(this._nestedParent, true);

    setTimeout(() => this._clearInlineStyles(), 350);
  }

  _restingTranslate() {
    if (!this._hasSnapPoints || this._activeSnapIndex < 0) return 0;
    return (
      (this.drawerHeight - this._snapPoints[this._activeSnapIndex]) *
      this._dirMult
    );
  }

  // Place the drawer at a snap index: transform, overlay opacity, body scroll lock, button
  // state, and activeSnapIndex. Callers own the transition — open inherits the CSS open
  // animation, _onResize uses "none", _animateToSnap sets the spring.
  _positionAtSnap(idx) {
    this._activeSnapIndex = idx;
    const visible = this._snapPoints[idx];
    const translate = (this.drawerHeight - visible) * this._dirMult;
    this.drawerEl.style.transform =
      this._transformPrefix + translate + this._transformSuffix;
    this._currentTranslate = translate;
    if (!this.isPassive) {
      const opacity = visible / this.drawerHeight;
      this.overlayEl.style.opacity = opacity;
      this._lastOpacity = opacity;
    }
    this._updateBodyScrollLock();
    this._updateSnapButtons();
  }

  _animateToSnap(snapIndex) {
    if (!this.drawerEl) return;
    const ds = this.drawerEl.style;
    ds.transition = "transform 0.35s cubic-bezier(0.175, 1.4, 0.4, 1)";
    this._snapAnimUntil = performance.now() + 350;
    if (!this.isPassive) {
      this.overlayEl.style.transition = `opacity 0.35s ${this._easing}`;
    }

    this._positionAtSnap(snapIndex);

    if (this._handleEl?.getAttribute("role") === "slider") {
      this._handleEl.setAttribute("aria-valuenow", String(snapIndex));
      this._handleEl.setAttribute(
        "aria-valuetext",
        `Position ${snapIndex + 1} of ${this._snapPoints.length}`,
      );
    }
    Drawer._announce(
      `Drawer position ${snapIndex + 1} of ${this._snapPoints.length}`,
    );
    if (this._nestedParent) this._onNestedOpenChange(this._nestedParent, true);

    setTimeout(() => {
      if (!this.drawerEl || !this.isOpen) return;
      ds.transition = "";
      if (!this.isPassive) this.overlayEl.style.transition = "";
    }, 350);
  }

  // --- Nested drawers ---

  _onNestedOpenChange(parent, isNowOpen, durationOverride) {
    if (!parent?.drawerEl) return;

    const duration = durationOverride ?? this._duration;
    const transStr = `${duration}s ${this._easing}`;

    const dim = parent._isVertical ? window.innerHeight : window.innerWidth;
    const scale = isNowOpen ? (dim - Drawer.NESTED_DISPLACEMENT) / dim : 1;
    const resting = parent._restingTranslate();
    const translate = isNowOpen
      ? resting - Drawer.NESTED_DISPLACEMENT * parent._dirMult
      : resting;

    if (parent._nestedTimer) clearTimeout(parent._nestedTimer);

    const ps = parent.drawerEl.style;
    ps.transition = `transform ${transStr}`;
    ps.transform = Drawer._axisTransform(parent._isVertical, translate, scale);

    // After close, lock the computed translate so a reopen doesn't snap from the wrong spot
    if (!isNowOpen) {
      parent._nestedTimer = setTimeout(() => {
        const tv = Drawer._getTranslate(parent.drawerEl, parent.direction);
        const ps2 = parent.drawerEl.style;
        ps2.transition = "none";
        ps2.transform = Drawer._axisTransform(parent._isVertical, tv);
      }, duration * 1000);
    }
  }

  // --- Focus management ---

  _getFocusable() {
    return Array.from(this.drawerEl.querySelectorAll(Drawer._FOCUSABLE)).filter(
      (el) =>
        el.closest(".upx-drawer") === this.drawerEl &&
        !el.closest('[inert], [aria-hidden="true"]') &&
        el.getClientRects().length > 0 &&
        getComputedStyle(el).visibility !== "hidden",
    );
  }

  _moveFocusInside() {
    requestAnimationFrame(() => {
      if (!this.isOpen) return;
      const focusables = this._getFocusable();
      const first = focusables.find((el) => el !== this._handleEl);
      if (first) first.focus();
      else this.drawerEl.focus();
    });
  }

  _trapFocus(e) {
    const stack = Drawer._openStack;
    if (stack.length > 0 && stack[stack.length - 1] !== this) return;

    const focusable = this._getFocusable();

    if (focusable.length === 0) {
      e.preventDefault();
      this.drawerEl.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (e.shiftKey) {
      if (active === first || active === this.drawerEl) {
        e.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  // --- Scroll lock ---

  // Mobile Chrome (Android + iOS) and Mobile Safari will still scroll the page or reveal
  // the URL bar from a touch-drag on the drawer body, even with touch-action:none and
  // overflow:hidden on html/body. Vaul's iOS workaround: a global non-passive touchmove
  // listener that preventDefaults whenever the touch isn't inside something actually
  // scrollable, or is at the edge of one. We apply it universally.
  static _preventScroll = {
    installed: false,
    lastY: 0,
    scrollable: null,
    onTouchStart(e) {
      const ps = Drawer._preventScroll;
      ps.scrollable = Drawer._findScrollParent(e.target);
      ps.lastY = e.changedTouches[0].pageY;
    },
    onTouchMove(e) {
      const ps = Drawer._preventScroll;
      const sc = ps.scrollable;
      // Multi-touch (pinch-zoom etc) — let the browser handle it
      if (e.touches.length > 1) return;
      if (!sc || sc === document.documentElement || sc === document.body) {
        e.preventDefault();
        return;
      }
      const y = e.changedTouches[0].pageY;
      const bottom = sc.scrollHeight - sc.clientHeight;
      if (bottom === 0) {
        e.preventDefault();
        return;
      }
      if (
        (sc.scrollTop <= 0 && y > ps.lastY) ||
        (sc.scrollTop >= bottom && y < ps.lastY)
      ) {
        e.preventDefault();
      }
      ps.lastY = y;
    },
  };

  static _findScrollParent(node) {
    let el = node;
    while (el && el !== document.documentElement) {
      const s = window.getComputedStyle(el);
      const canScroll = /(auto|scroll)/.test(
        s.overflow + s.overflowX + s.overflowY,
      );
      if (
        canScroll &&
        (el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth)
      ) {
        return el;
      }
      el = el.parentElement;
    }
    return document.documentElement;
  }

  static _installPreventScroll() {
    const ps = Drawer._preventScroll;
    if (ps.installed) return;
    ps.installed = true;
    document.addEventListener("touchstart", ps.onTouchStart, {
      passive: false,
      capture: true,
    });
    document.addEventListener("touchmove", ps.onTouchMove, {
      passive: false,
      capture: true,
    });
  }

  static _uninstallPreventScroll() {
    const ps = Drawer._preventScroll;
    if (!ps.installed) return;
    ps.installed = false;
    document.removeEventListener("touchstart", ps.onTouchStart, {
      capture: true,
    });
    document.removeEventListener("touchmove", ps.onTouchMove, {
      capture: true,
    });
    ps.scrollable = null;
  }

  _lockScroll() {
    if (Drawer._scrollLockCount === 0) {
      window.scrollTo(window.scrollX, window.scrollY);
      const docEl = document.documentElement;

      const scrollbarWidth =
        docEl.scrollHeight > docEl.clientHeight
          ? window.innerWidth - docEl.clientWidth
          : 0;

      if (
        scrollbarWidth === 0 ||
        /stable/.test(getComputedStyle(docEl).scrollbarGutter)
      ) {
        Drawer._lockStrategy = "none";
      } else if (CSS.supports("scrollbar-gutter", "stable")) {
        docEl.style.scrollbarGutter = "stable";
        Drawer._lockStrategy = "gutter";
      } else {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
        Drawer._lockStrategy = "padding";
      }

      // Block mobile Chrome's URL-bar reveal gesture at the root scroller
      document.body.style.setProperty("overflow", "hidden", "important");

      Drawer._installPreventScroll();
    }
    Drawer._scrollLockCount++;
  }

  _unlockScroll() {
    Drawer._scrollLockCount = Math.max(0, Drawer._scrollLockCount - 1);
    if (Drawer._scrollLockCount === 0) {
      document.body.style.removeProperty("overflow");
      if (Drawer._lockStrategy === "gutter") {
        document.documentElement.style.scrollbarGutter = "";
      } else if (Drawer._lockStrategy === "padding") {
        document.body.style.paddingRight = "";
      }
      Drawer._lockStrategy = "none";

      Drawer._uninstallPreventScroll();
    }
  }

  static init() {
    const wrappers = Array.from(
      document.querySelectorAll(".upx-drawer__wrapper"),
    );
    const seenIds = new Set();
    for (const wrapper of wrappers) {
      const id = wrapper.dataset.drawerId;
      if (id && seenIds.has(id)) {
        console.warn(`[Drawer] Duplicate drawer ID: ${id}`, wrapper);
      }
      if (id) seenIds.add(id);
      new Drawer(wrapper);
    }
  }
}

window.Drawer = Drawer;
window.uplinkDrawerInit = () => Drawer.init();

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", window.uplinkDrawerInit);
} else {
  window.uplinkDrawerInit();
}
})();
