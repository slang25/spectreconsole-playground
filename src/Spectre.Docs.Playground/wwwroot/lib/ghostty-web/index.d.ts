/** Options the built-in providers read on each activation. */
declare type BuiltInLinkOptions = Pick<ITerminalOptions, 'onLinkActivate' | 'linkActivation'>;

export declare class CanvasRenderer {
    private canvas;
    private ctx;
    private fontSize;
    private fontFamily;
    private cursorStyle;
    private cursorBlink;
    private theme;
    private liveTheme;
    private themeInputs;
    private heldThemes;
    private sourceBuffer?;
    private devicePixelRatio;
    private readonly followsWindowDevicePixelRatio;
    private cell;
    private palette;
    private cursorBlinkSince?;
    private blinkDeadline;
    private focused;
    private resolvedColors;
    private frameCursor;
    private lastCursor;
    private preedit;
    private preeditRange;
    private lastPreeditKey;
    private lastPreeditRow;
    private frameCursorCell;
    private lastViewportY;
    private lastScrollbarState;
    private currentBuffer;
    private currentHistory?;
    private currentRowOffset;
    private currentHistoryLength;
    private frameLine?;
    private inkAscents;
    private glyphPlacements;
    private glyphMetrics?;
    private sprites;
    private readonly downwardSprites;
    private selectionManager?;
    private currentSelectionCoords;
    private hoveredHyperlinkId;
    private previousHoveredHyperlinkId;
    private hoveredLinkRange;
    private previousHoveredLinkRange;
    constructor(canvas: HTMLCanvasElement, options?: RendererOptions);
    /**
     * Measure the cell at the device pixel size the glyphs are rasterized at,
     * like Ghostty sizes faces in physical pixels.
     */
    private measureFont;
    /** Cell size in CSS pixels (device pixels over the ratio). */
    private get metrics();
    /* Excluded from this release type: syncDevicePixelRatio */
    /**
     * Remeasure font metrics (call after font loads or changes)
     */
    remeasureFont(): void;
    private rgbToCSS;
    /**
     * Resize canvas to fit terminal dimensions
     */
    resize(cols: number, rows: number): void;
    /**
     * Render the terminal buffer to canvas.
     *
     * @returns The inclusive range of viewport rows repainted, or undefined when
     * the frame changed no rows.
     */
    render(buffer: IRenderable, forceAll?: boolean, viewportY?: number, scrollbackProvider?: IScrollbackProvider, scrollbarOpacity?: number, timestamp?: number): {
        start: number;
        end: number;
    } | undefined;
    /** Fetch a viewport row from scrollback or the visible screen. */
    private fetchLine;
    /**
     * Render a single line using two-pass approach:
     * 1. First pass: Draw all cell backgrounds
     * 2. Second pass: Draw all cell text and decorations
     * (then a third pass redraws tall glyphs of the row below that reach up here)
     *
     * This two-pass approach is necessary for proper rendering of complex scripts
     * like Devanagari where diacritics (like vowel sign ि) can extend LEFT of the
     * base character into the previous cell's visual area. If we draw backgrounds
     * and text in a single pass (cell by cell), the background of cell N would
     * cover any left-extending portions of graphemes from cell N-1.
     *
     * Everything is confined to this row's band, so the band's pixels depend only
     * on this row, the row below it (whose tall glyphs reach up into it) and the
     * sprites of the row above that spill down into it (recorded in
     * downwardSprites when that row was last painted). An incremental frame that
     * repaints the band therefore produces exactly the pixels of a full redraw,
     * provided the band repaints whenever either neighbor's overflow changes, and
     * pixels outside the band are never touched.
     */
    private renderLine;
    private renderLineBand;
    /** Draw a line's text and decorations (pass 2), in CSS pixels. */
    private renderLineText;
    /**
     * Whether a grid cell is covered by the preedit and so not drawn. Upstream
     * skips the cells whose column is in the range
     * (src/renderer/generic.zig:2998-3008 @58deb5f); a wide cell that only
     * overlaps it is skipped too so its glyph never shows under the preedit.
     */
    private underPreedit;
    /**
     * Draw the preedit in the terminal's default foreground, underlined across
     * every cell it covers (`addPreeditCell`, src/renderer/generic.zig:2895-2918,
     * 3628-3671 @58deb5f), into the band being painted: its own row's, or
     * without the underline the band above, which shows its upward overflow.
     * Units past the last column are not drawn. Emoji take the emoji constraint
     * the committed cell would (upstream applies it to every color glyph,
     * SharedGrid.zig renderGlyph) over the cells the committed cell's glyph may
     * use; other text is drawn unconstrained, as upstream's preedit glyphs skip
     * addGlyph's constraints.
     */
    private renderPreedit;
    /**
     * The preedit's row as `constraintWidth` reads it: the frame's cells with
     * the drawn units in place of those they cover, so an emoji unit may grow
     * into a following blank cell exactly as the committed cell would.
     */
    private preeditConstraintRow;
    /**
     * Device-pixel position of a column boundary: a whole multiple of the cell,
     * so adjacent fills meet without a gap or overlap at any DPR.
     */
    private deviceX;
    /** Device-pixel position of a row boundary (see deviceX). */
    private deviceY;
    /** CSS font for a cell's style. */
    private cellFont;
    /** Text drawn for a cell: its full grapheme cluster, or its single codepoint. */
    private cellText;
    /**
     * Whether a cell's glyph may reach above its own row band: its measured ink
     * ascent (cached per font and text) plus a margin for hinting, synthetic bold
     * and anti-aliasing exceeds the baseline offset. This only limits which cells
     * pass 3 redraws; it is evaluated identically in every frame.
     */
    private mayReachRowAbove;
    /** Match the CSS pixels returned by Canvas measureText for individual glyphs. */
    private constraintMetrics;
    /**
     * Place an emoji, symbol or icon using the same neighboring cells in every
     * paint pass. Return null for unconstrained text.
     */
    private constrainedGlyph;
    /**
     * Placement of `text` under `constraint` across `cells` (null when it draws
     * unchanged), cached by font, text and cells: the constraint must be the one
     * `glyphConstraint(text)` selects, so the key determines it.
     */
    private placeConstrained;
    /**
     * Draw a constrained glyph at a cell's CSS-pixel origin. Text is drawn under
     * the plain devicePixelRatio scale set by the caller; scale the glyph about
     * its pen origin, then restore it.
     */
    private fillPlaced;
    /**
     * Render a cell's background only (Pass 1 of two-pass rendering)
     * Selection highlighting is integrated here to avoid z-order issues with
     * complex glyphs (like Devanagari) that extend outside their cell bounds.
     * Draws in device pixels: the caller has set an identity transform and passes
     * the row band's device-pixel edges.
     */
    private renderCellBackground;
    /**
     * Draw a cell and return whether its sprite extends into the next band.
     * Selection foreground color is applied here to match the selection background.
     */
    private renderCellText;
    /** Whether a cell belongs to the hovered OSC 8 hyperlink or regex link range. */
    private isHoveredLink;
    /**
     * Run `draw` once per column of a cell, in device pixels on the shared
     * rounded cell edges, like Ghostty's one-cell decoration sprites.
     */
    private drawDecorations;
    /**
     * Whether a cell is drawn as a built-in sprite instead of font text.
     * Grapheme clusters keep font text.
     */
    private isSpriteCell;
    /**
     * Draw a sprite cell in the current fill style and alpha, on the device-pixel
     * edges its background uses, so neighbouring sprites tile without seams.
     */
    private renderCellSprite;
    /** A sprite cell's cached operations and the device pixel of its top-left. */
    private cellSprite;
    /**
     * The cursor a frame draws in `style`. Ported from libghostty-vt 1.1.0
     * (vt-1.1.0 @ 58deb5fb) `src/renderer/generic.zig`: `rebuildCells` cursor
     * color (2789-2826) and block cursor text color (2854-2884), and `addCursor`
     * (3539-3626): on a wide character, or on its spacer tail, it covers both cells.
     * Only the theme's own cursor/cursorAccent stand for the `cursor-color` and
     * `cursor-text` configuration; its defaults do not.
     */
    private frameCursorFor;
    /**
     * The preedit's colors: the terminal's default foreground and background
     * (upstream `state.colors`, generic.zig:2900-2904 and 1676-1680 @58deb5f),
     * which follow OSC 10/11 and reverse video, else the theme's.
     */
    private preeditColors;
    /**
     * Text color under a block cursor for a theme background the terminal could
     * not take. A translucent background is drawn at full opacity. A fully
     * transparent one has no color of its own, so the text is black or white,
     * whichever contrasts more with the cursor `fill` (black if it is unknown).
     * Opaque and invalid backgrounds are returned unchanged.
     */
    private defaultCursorText;
    /** `color` as the canvas resolves it for a fill (see ResolvedColor). */
    private resolveColor;
    /** Text color of the cell at (x, y) under a block cursor, if it is under one. */
    private cursorTextColor;
    /**
     * Fill the cursor sprite in its row band. The caller has set an identity
     * transform; `top`/`bottom` are the band's device-pixel edges, and cell edges
     * are rounded like the backgrounds, so every frame draws the same pixels.
     * The canvas has no padding for a bar centered on the grid's left edge, so
     * such a bar starts at that edge instead.
     */
    private renderCursor;
    /* Excluded from this release type: nextCursorBlink */
    private startCursorBlink;
    private stopCursorBlink;
    /* Excluded from this release type: resetCursorBlink */
    /* Excluded from this release type: setFocus */
    /**
     * Update theme colors. Live frames use the new theme from the next render.
     * A synchronized-output frame keeps the theme it was captured with: the
     * engine colors change together with this call, so a capture taken since
     * the previous call matches the outgoing live theme and is pinned to it
     * here (a capture pinned earlier keeps its older theme).
     */
    setTheme(theme: ITheme): void;
    /**
     * Update font size
     */
    setFontSize(size: number): void;
    /**
     * Update font family
     */
    setFontFamily(family: string): void;
    /* Excluded from this release type: setPreedit */
    /**
     * Update cursor style
     */
    setCursorStyle(style: 'block' | 'underline' | 'bar'): void;
    /**
     * Enable/disable cursor blinking
     */
    setCursorBlink(enabled: boolean): void;
    /**
     * Get current font metrics
     */
    /**
     * Render scrollbar (Phase 2)
     * Shows scroll position and allows click/drag interaction
     * @param opacity Opacity level (0-1) for fade in/out effect
     */
    private renderScrollbar;
    /**
     * Cell size in CSS pixels, for layout. Pixel sizes sent to the PTY use the
     * device-pixel backing store instead (see FontMetrics).
     */
    getMetrics(): FontMetrics;
    /* Excluded from this release type: getCellMetrics */
    /* Excluded from this release type: getFrameCursorCell */
    /* Excluded from this release type: getDevicePixelRatio */
    /* Excluded from this release type: surfacePoint */
    /**
     * Get canvas element (needed by SelectionManager)
     */
    getCanvas(): HTMLCanvasElement;
    /**
     * Set selection manager (for rendering selection)
     */
    setSelectionManager(manager: SelectionManager): void;
    /**
     * Check if a cell at (x, y) is within the current selection.
     * Uses cached selection coordinates for performance.
     */
    private isInSelection;
    /**
     * Set the currently hovered hyperlink ID for rendering underlines
     */
    setHoveredHyperlinkId(hyperlinkId: number): void;
    /**
     * Set the currently hovered link range for rendering underlines (for regex-detected URLs)
     * Pass null to clear the hover state
     */
    setHoveredLinkRange(range: {
        startX: number;
        startY: number;
        endX: number;
        endY: number;
    } | null): void;
    /**
     * Get character cell width (for coordinate conversion)
     */
    get charWidth(): number;
    /**
     * Get character cell height (for coordinate conversion)
     */
    get charHeight(): number;
    /**
     * Clear entire canvas
     */
    clear(): void;
    /**
     * Cleanup resources
     */
    dispose(): void;
}

/** Standalone providers can supply just the base codepoint of each cell. */
declare interface Cell {
    getCodepoint(): number;
    getChars?(): string;
    getWidth?(): number;
}

/**
 * Cell style flags (bitfield)
 */
export declare enum CellFlags {
    BOLD = 1,
    ITALIC = 2,
    UNDERLINE = 4,
    STRIKETHROUGH = 8,
    INVERSE = 16,
    INVISIBLE = 32,
    BLINK = 64,
    FAINT = 128,
    OVERLINE = 256
}

/** The whole cell in device pixels. */
declare interface CellMetrics extends DecorationMetrics {
    width: number;
    height: number;
    /** Distance from the cell top to the baseline. */
    baseline: number;
    /** Unrounded advance, used to centre glyphs in a wider cell. */
    faceWidth: number;
    /** Unrounded line height. */
    faceHeight: number;
    /**
     * Offset of the bottom of the face from the bottom of the cell (unrounded,
     * +Y up): where the face sits after the baseline was rounded.
     */
    faceY: number;
}

/**
 * Cursor position and visibility
 */
export declare interface Cursor {
    x: number;
    y: number;
    visible: boolean;
}

/** Decoration and sprite geometry of a cell, in device pixels. Positions are from the cell top. */
declare interface DecorationMetrics {
    boxThickness: number;
    cursorThickness: number;
    underlinePosition: number;
    underlineThickness: number;
    strikethroughPosition: number;
    strikethroughThickness: number;
    /** May be negative (above the cell). */
    overlinePosition: number;
    overlineThickness: number;
    /** Constraint height for Nerd Font icons (unrounded). */
    iconHeight: number;
    /** Constraint height for icons limited to one cell width (unrounded). */
    iconHeightSingle: number;
}

/**
 * Dirty state from RenderState
 */
export declare enum DirtyState {
    NONE = 0,
    PARTIAL = 1,
    FULL = 2
}

export declare class EventEmitter<T> {
    private listeners;
    get hasListeners(): boolean;
    fire(arg: T, shouldContinue?: () => boolean): void;
    event: IEvent<T>;
    dispose(): void;
}

export declare class FitAddon implements ITerminalAddon {
    private _terminal?;
    private _resizeObserver?;
    private _resizeDebounceTimer?;
    private _lastCols?;
    private _lastRows?;
    private _isResizing;
    private _fontMetricsListener?;
    /**
     * Activate the addon (called by Terminal.loadAddon)
     */
    activate(terminal: ITerminalCore): void;
    /**
     * Dispose the addon and clean up resources
     */
    dispose(): void;
    /**
     * Fit the terminal to its container
     *
     * Calculates optimal dimensions and resizes the terminal.
     * Does nothing if dimensions cannot be calculated or haven't changed.
     */
    fit(): void;
    private _handleFontMetricsChange;
    /**
     * Propose dimensions to fit the terminal to its container
     *
     * Calculates cols and rows based on:
     * - Terminal container element dimensions (clientWidth/Height)
     * - Terminal element padding
     * - Font metrics (character cell size)
     * - Scrollbar width reservation
     *
     * @returns Proposed dimensions or undefined if cannot calculate
     */
    proposeDimensions(): ITerminalDimensions | undefined;
    /**
     * Observe the terminal's container for resize events
     *
     * Sets up a ResizeObserver to automatically call fit() when the
     * container size changes. Resize events are debounced to avoid
     * excessive calls during window drag operations.
     *
     * Call dispose() to stop observing.
     */
    observeResize(): void;
}

/**
 * Cell size in CSS pixels. The grid is laid out in whole device pixels, so at
 * a fractional devicePixelRatio (or an odd device size at DPR 2) these values
 * are fractions: device pixels divided by the ratio. Use them for CSS layout.
 * Pixel sizes reported to applications and the PTY are device pixels, the
 * canvas backing store (`getCanvas().width` x `.height`), not these CSS
 * values (see Terminal.onFontMetricsChange).
 */
export declare interface FontMetrics {
    width: number;
    height: number;
    baseline: number;
}

/* Excluded from this release type: getGhostty */

/**
 * Main Ghostty WASM wrapper class
 */
export declare class Ghostty {
    /** Raw instance exports (kept raw: tests read `exports.memory`). */
    private exports;
    private memory;
    private readonly impl;
    /**
     * @param wasmInstance An instantiated libghostty-vt WASM module. Its ABI is
     * validated here; a malformed or mismatched module throws.
     */
    constructor(wasmInstance: WebAssembly.Instance);
    createKeyEncoder(): KeyEncoder;
    createTerminal(cols?: number, rows?: number, config?: GhosttyTerminalConfig): GhosttyTerminal;
    /** Restore an independent terminal from an owned snapshot, keeping its size and modes. */
    restoreTerminal(snapshot: Uint8Array, config?: GhosttyTerminalConfig): GhosttyTerminal;
    /**
     * Load the WASM module from a path or URL. Base64 `data:` URLs are decoded
     * without a fetch, so `connect-src` need not allow `data:`. Without a path,
     * uses the copy embedded in the packaged build, else resolves
     * `ghostty-vt.wasm` next to the package root.
     * Unreadable/uncompilable candidate paths fall through to the next
     * candidate (all reasons are reported if none works); a module that
     * compiles but fails ABI validation throws immediately.
     */
    static load(wasmPath?: string): Promise<Ghostty>;
    private static compileFromPath;
    private static fromModule;
}

/**
 * Public renderer cell DTO. The bridge translates upstream render cells into
 * this stable shape.
 */
export declare interface GhosttyCell {
    codepoint: number;
    fg_r: number;
    fg_g: number;
    fg_b: number;
    bg_r: number;
    bg_g: number;
    bg_b: number;
    flags: number;
    width: number;
    hyperlink_id: number;
    grapheme_len: number;
    /** Whether fg/bg are the default colors (absent: unknown; renderers treat black bg as default). */
    fg_default?: boolean;
    bg_default?: boolean;
    /** No native RGB background: leave the canvas theme (including its alpha) visible. */
    bg_use_theme?: boolean;
    /**
     * SGR 4:x variant: 0 none, 1 single, 2 double, 3 curly, 4 dotted, 5 dashed.
     * When absent, CellFlags.UNDERLINE denotes a single underline.
     */
    underline_style?: UnderlineStyle;
    /** Underline color (SGR 58) as 0xRRGGBB; -1 or absent: the text color. */
    underline_color?: number;
}

/**
 * GhosttyTerminal - one terminal emulator instance.
 *
 * Render reads follow the RenderState model: `update()` refreshes the render
 * snapshot (dirty state persists until `markClean()`), `getViewport()` returns
 * all active-screen cells at once.
 *
 * The native viewport is the one authority for which rows are visible
 * (`getScrollState`, `scrollViewport`); `getRenderView()` reads those rows.
 * `getLine`, `getViewport`, `getCursor`, `getGrapheme*`, `getHyperlinkUri`
 * and `isRowWrapped` keep their active-screen meaning however the viewport is
 * scrolled, and no read moves it.
 */
export declare class GhosttyTerminal {
    private readonly impl;
    private _cols;
    private _rows;
    private freed;
    private pendingHighSurrogate;
    /** Use-after-free-checked wrapper of the bridge's render view (created on first use). */
    private renderView;
    /** Active render hold seen last (0: none) and when it was first seen (see `getPresentation`). */
    private holdId;
    private holdSince;
    /** Monotonic milliseconds for the hold timeout; replaceable in tests. */
    private clock;
    constructor(exports: RawExports, memory: WebAssembly.Memory, colsOrSnapshot?: number | {
        snapshot: Uint8Array;
        config?: GhosttyTerminalConfig;
    }, rows?: number, config?: GhosttyTerminalConfig);
    get cols(): number;
    get rows(): number;
    /** Capture native state in an independent, version-specific byte array. */
    snapshot(): Uint8Array;
    /* Excluded from this release type: getSnapshotMetadata */
    /** Feed VT data. An empty write is a no-op. */
    write(data: string | Uint8Array): void;
    /** Feed bytes up to and including the first requested native parser boundary. */
    writeUntil(data: Uint8Array, boundaries: readonly VTBoundary[]): VTWriteResult;
    /* Excluded from this release type: getScrollState */
    /* Excluded from this release type: scrollViewport */
    /* Excluded from this release type: getRenderView */
    resize(cols: number, rows: number): void;
    /** Release the terminal. Idempotent; every other method throws afterwards. */
    free(): void;
    /**
     * The real cell size in pixels (rounded to integers). Size reports (XTWINOPS
     * 14/16/18 t, mode 2048) are declined until it is set, instead of reporting
     * invented pixel values. A change re-applies the size natively, which ends a
     * synchronized-output hold and sends a mode 2048 report if enabled.
     */
    setCellPixelSize(widthPx: number, heightPx: number): void;
    /** The active screen's Kitty keyboard protocol flags. */
    getKittyKeyboardFlags(): number;
    /**
     * The default cursor. Applied immediately while the program hasn't selected a
     * cursor (DECSCUSR); otherwise kept for the next RIS or DECSCUSR 0.
     */
    setDefaultCursorStyle(style: 'block' | 'underline' | 'bar', blink: boolean): void;
    /* Excluded from this release type: setScrollbackLimit */
    /* Excluded from this release type: setColors */
    /* Excluded from this release type: encodeMouseEvent */
    /* Excluded from this release type: resetMouseEncoder */
    /* Excluded from this release type: encodePaste */
    /* Excluded from this release type: measurePreedit */
    /* Excluded from this release type: encodeFocus */
    /* Excluded from this release type: enableHostEvents */
    /* Excluded from this release type: setProgramStatusEnabled */
    /* Excluded from this release type: setClipboardWriteEnabled */
    /* Excluded from this release type: takeHostEvents */
    /* Excluded from this release type: enableRenderHold */
    /* Excluded from this release type: releaseRenderHold */
    /* Excluded from this release type: isPresentationHeld */
    /* Excluded from this release type: renderHoldDeadline */
    /* Excluded from this release type: getPresentation */
    /** Track the active hold; a new hold id restarts the timeout. Returns the id. */
    private noteRenderHold;
    /* Excluded from this release type: selectionGesture */
    /* Excluded from this release type: resetSelectionGesture */
    /* Excluded from this release type: createSearch */
    /**
     * Select from `start` (the anchor) to `end`, both in the active screen's
     * SCREEN space (`y` = absolute buffer row: history first, then the active
     * area). The terminal tracks the endpoints, so the selection moves with its
     * content through output, history pruning, ED3 and reflow; endpoints whose
     * rows are pruned are remapped to the oldest retained row. Switching between
     * primary and alternate screen, or a full reset, clears it. Throws RangeError
     * for points outside the active screen.
     */
    setSelectionRange(start: ScreenPoint, end: ScreenPoint): void;
    /**
     * The active screen's selection endpoints as they are now (read on every
     * call; never cache them across writes or resizes).
     */
    getSelectionRange(): ScreenSelection | null;
    /**
     * Bounds of the logical (soft-wrapped) line under the active screen's
     * SCREEN point (`x`, `y`), read now: SCREEN points, both inclusive, `start`
     * before `end`. Uses Ghostty's line selection, so a semantic prompt state
     * change (prompt, input, output) bounds the line and leading and trailing
     * blanks (empty cells, NUL, space, tab) are excluded. Does not change the
     * selection. Undefined for a point outside the active screen or a line with
     * no non-blank content.
     */
    getLogicalLine(x: number, y: number): {
        start: ScreenPoint;
        end: ScreenPoint;
    } | undefined;
    /** Remove the active screen's selection. */
    clearSelection(): void;
    /**
     * The selection as copy text, formatted like Ghostty's own copy (plain, soft
     * wraps unwrapped, trailing blanks trimmed, spacers of wide characters
     * omitted, full graphemes). '' when there is no selection.
     */
    getSelectionText(): string;
    /**
     * Update render state from terminal. Safe to call repeatedly; the dirty
     * state (full/partial/none) persists until markClean(), and a primary <->
     * alternate screen switch reports FULL.
     */
    update(): DirtyState;
    /**
     * Active-screen cursor (refreshes the render state first): active-area
     * position and logical visibility, also while the native viewport is
     * scrolled (the render view has the viewport-relative cursor).
     */
    getCursor(): RenderStateCursor;
    /** Default colors from render state */
    getColors(): RenderStateColors;
    /** Check if a specific row is dirty */
    isRowDirty(y: number): boolean;
    /** Mark render state as clean (call after rendering) */
    markClean(): void;
    /**
     * All active-screen cells, row-major. Returns a reusable pool: do not retain
     * it across calls.
     */
    getViewport(): GhosttyCell[];
    /** One active-screen row as deep copies (safe to retain), or null if out of range. */
    getLine(y: number): GhosttyCell[] | null;
    /** For compatibility with old API */
    isDirty(): boolean;
    /** Check if a full redraw is needed (screen change, resize, etc.) */
    needsFullRedraw(): boolean;
    /** Mark render state as clean after rendering */
    clearDirty(): void;
    isAlternateScreen(): boolean;
    hasBracketedPaste(): boolean;
    hasFocusEvents(): boolean;
    hasMouseTracking(): boolean;
    /** XTSHIFTESCAPE: true to report Shift, false to bypass, undefined for host defaults. */
    getMouseShiftCapture(): boolean | undefined;
    /** Get dimensions - for compatibility */
    getDimensions(): {
        cols: number;
        rows: number;
    };
    /** Get number of scrollback lines (history, not including active screen) */
    getScrollbackLength(): number;
    /**
     * Get a line from the scrollback buffer (fresh objects).
     * @param offset 0 = oldest line, (length-1) = most recent scrollback line
     */
    getScrollbackLine(offset: number): GhosttyCell[] | null;
    /** Whether an active-screen row continues the previous row (soft wrap). */
    isRowWrapped(row: number): boolean;
    /**
     * Whether a scrollback line continues the previous line (soft wrap).
     * @param offset 0 = oldest line, (length-1) = most recent scrollback line
     */
    isScrollbackRowWrapped(offset: number): boolean;
    /**
     * Get the hyperlink URI for a cell at the given position.
     * @param row Row index (0-based, in active viewport)
     * @param col Column index (0-based)
     * @returns The URI string, or null if no hyperlink at that position
     */
    getHyperlinkUri(row: number, col: number): string | null;
    /**
     * Get the hyperlink URI for a cell in the scrollback buffer.
     * @param offset Scrollback line offset (0 = oldest, scrollback_len-1 = newest)
     * @param col Column index (0-based)
     */
    getScrollbackHyperlinkUri(offset: number, col: number): string | null;
    /**
     * Check if there are pending responses from the terminal.
     * Responses are generated by escape sequences like DSR (Device Status Report).
     */
    hasResponse(): boolean;
    /**
     * Read pending responses (in order, at most 256 bytes per call), or null if
     * none are pending. Loop until null to drain.
     */
    readResponse(): string | null;
    /**
     * Query arbitrary terminal mode by number (unknown modes report false).
     * @param mode Mode number (e.g., 25 for cursor visibility, 2004 for bracketed paste)
     * @param isAnsi True for ANSI modes, false for DEC modes (default: false)
     */
    getMode(mode: number, isAnsi?: boolean): boolean;
    /**
     * Get all codepoints for a grapheme cluster at the given position.
     * @returns Array of codepoints, or null for invalid coordinates
     */
    getGrapheme(row: number, col: number): number[] | null;
    /** The grapheme cluster at the given position as a string (' ' when empty). */
    getGraphemeString(row: number, col: number): string;
    /**
     * Get all codepoints for a grapheme cluster in the scrollback buffer.
     * @param offset Scrollback line offset (0 = oldest)
     */
    getScrollbackGrapheme(offset: number, col: number): number[] | null;
    /** A scrollback grapheme cluster as a string (' ' when empty). */
    getScrollbackGraphemeString(offset: number, col: number): string;
    private assertLive;
}

/**
 * Terminal configuration.
 * RGB values use 0xRRGGBB. Without colorPresence, 0 means "use the default";
 * explicit presence distinguishes pure black from the default.
 */
declare interface GhosttyTerminalConfig {
    /** Native page-granular physical-line budget; zero disables history. */
    scrollbackLimit?: number;
    fgColor?: number;
    bgColor?: number;
    cursorColor?: number;
    palette?: number[];
    /** Explicit color presence; when absent, a 0 color means the default. */
    colorPresence?: {
        foreground?: boolean;
        background?: boolean;
        cursor?: boolean;
        /** Bit i marks palette[i] as explicitly set, including pure black. */
        palette?: number;
    };
}

/**
 * A terminal buffer (normal or alternate screen)
 */
declare interface IBuffer {
    /** Buffer type: 'normal' or 'alternate' */
    readonly type: 'normal' | 'alternate';
    /** Cursor X position (0-indexed) */
    readonly cursorX: number;
    /** Cursor Y position (0-indexed, relative to viewport) */
    readonly cursorY: number;
    /** Viewport Y position (scroll offset, 0 = bottom of scrollback) */
    readonly viewportY: number;
    /** Base Y position (always 0 for normal buffer, may vary for alternate) */
    readonly baseY: number;
    /** Total buffer length (rows + scrollback for normal, just rows for alternate) */
    readonly length: number;
    /**
     * Get a line from the buffer
     * @param y Line index (0 = top of scrollback for normal buffer)
     * @returns Line object or undefined if out of bounds
     */
    getLine(y: number): IBufferLine | undefined;
    /**
     * Get the null cell (used for empty/uninitialized cells)
     */
    getNullCell(): IBufferCell;
}

/**
 * A single cell in the buffer
 */
declare interface IBufferCell {
    /** Character(s) in this cell (may be empty, single char, or emoji) */
    getChars(): string;
    /** Unicode codepoint (0 for null cell) */
    getCode(): number;
    /** Character width (1 = normal, 2 = wide/emoji, 0 = combining) */
    getWidth(): number;
    /** Foreground color index (for palette colors) or -1 for RGB */
    getFgColorMode(): number;
    /** Background color index (for palette colors) or -1 for RGB */
    getBgColorMode(): number;
    /** Foreground RGB color (or 0 for default) */
    getFgColor(): number;
    /** Background RGB color (or 0 for default) */
    getBgColor(): number;
    /** Whether cell has bold style */
    isBold(): number;
    /** Whether cell has italic style */
    isItalic(): number;
    /** Whether cell has underline style */
    isUnderline(): number;
    /** SGR 4 variant, or UnderlineStyle.NONE when not underlined. */
    getUnderlineStyle(): UnderlineStyle;
    /** Whether the cell has an overline (SGR 53). */
    isOverline(): number;
    /** Whether cell has strikethrough style */
    isStrikethrough(): number;
    /** Whether cell has blink style */
    isBlink(): number;
    /** Whether cell has inverse video style */
    isInverse(): number;
    /** Whether cell has invisible style */
    isInvisible(): number;
    /** Whether cell has faint/dim style */
    isFaint(): number;
    /** Get hyperlink ID for this cell (0 = no link) */
    getHyperlinkId(): number;
    /** Get the Unicode codepoint for this cell */
    getCodepoint(): number;
    /** Whether cell has dim/faint attribute (boolean version) */
    isDim(): boolean;
}

/**
 * Represents a coordinate in the terminal buffer
 */
export declare interface IBufferCellPosition {
    x: number;
    y: number;
}

/**
 * A single line in the buffer
 */
declare interface IBufferLine {
    /** Length of the line (in columns) */
    readonly length: number;
    /** Whether this line continues the previous line (a soft wrap, as in xterm.js) */
    readonly isWrapped: boolean;
    /**
     * Get a cell from this line
     * @param x Column index (0-indexed)
     * @returns Cell object or undefined if out of bounds
     */
    getCell(x: number): IBufferCell | undefined;
    /**
     * Translate the line to a string
     * @param trimRight Whether to trim trailing whitespace (default: false)
     * @param startColumn Start column (default: 0)
     * @param endColumn End column (default: length)
     * @returns String representation of the line
     */
    translateToString(trimRight?: boolean, startColumn?: number, endColumn?: number): string;
}

/**
 * Top-level buffer API namespace
 * Provides access to active, normal, and alternate screen buffers
 */
declare interface IBufferNamespace {
    /** The currently active buffer (normal or alternate) */
    readonly active: IBuffer;
    /** The normal buffer (primary screen) */
    readonly normal: IBuffer;
    /** The alternate buffer (used by full-screen apps like vim) */
    readonly alternate: IBuffer;
    /** Event fired when buffer changes (normal ↔ alternate) */
    readonly onBufferChange: IEvent<IBuffer>;
}

/**
 * Buffer range for selection coordinates
 */
export declare interface IBufferRange {
    start: {
        x: number;
        y: number;
    };
    end: {
        x: number;
        y: number;
    };
}

/**
 * Represents a range in the terminal buffer
 * Can span multiple lines for wrapped links
 */
declare interface IBufferRange_2 {
    start: IBufferCellPosition;
    end: IBufferCellPosition;
}

export declare interface IDisposable {
    dispose(): void;
}

export declare type IEvent<T> = (listener: (arg: T) => void) => IDisposable;

/**
 * Keyboard event with key and DOM event
 */
export declare interface IKeyEvent {
    key: string;
    domEvent: KeyboardEvent;
}

/**
 * Represents a detected link in the terminal
 */
export declare interface ILink {
    /** The URL or text of the link */
    text: string;
    /** The range of the link in the buffer (may span multiple lines) */
    range: IBufferRange_2;
    /** Called on a link click. The provider decides which modifiers are required. */
    activate(event: MouseEvent): void;
    /** Optional: called when mouse enters/leaves the link */
    hover?(isHovered: boolean): void;
    /** Optional: called to clean up resources */
    dispose?(): void;
}

/**
 * Provides link detection for a specific type of link
 * Examples: OSC 8 hyperlinks, URL regex detection
 */
export declare interface ILinkProvider {
    /**
     * Provide links for a given row
     * @param y Absolute row in buffer (0-based)
     * @param callback Called with detected links (or undefined if none)
     */
    provideLinks(y: number, callback: (links: ILink[] | undefined) => void): void;
    /** Optional: called when terminal is disposed */
    dispose?(): void;
}

/**
 * Initialize the ghostty-web library by loading the WASM module.
 * Must be called before creating any Terminal instances.
 *
 * This creates a shared WASM instance that all Terminal instances will use.
 * For test isolation, pass a Ghostty instance directly to Terminal constructor.
 *
 * @example
 * ```typescript
 * import { init, Terminal } from 'ghostty-web';
 *
 * await init();
 * const term = new Terminal();
 * term.open(document.getElementById('terminal'));
 * ```
 */
export declare function init(): Promise<void>;

export declare class InputHandler {
    private encoder;
    private container;
    private inputElement?;
    private onDataCallback;
    private onBinaryCallback?;
    private isInputEnabled?;
    private win32InputMode?;
    private onBellCallback;
    private onKeyCallback?;
    private customKeyEventHandler?;
    private getModeCallback?;
    private getTerminalCallback?;
    private keyupListener;
    private readonly forwardedNativeKeys;
    private readonly clearForwardedNativeKeys;
    private onCopyCallback?;
    private mouseConfig?;
    private keydownListener;
    private keypressListener;
    private pasteListener;
    private beforeInputListener;
    private compositionStartListener;
    private compositionUpdateListener;
    private compositionEndListener;
    private mousedownListener;
    private mouseupListener;
    private mousemoveListener;
    private wheelListener;
    private isComposing;
    private compositionTarget;
    private compositionCancelled;
    private preeditHandler?;
    private committedInputClear?;
    private readonly handleCompositionFocusOut;
    private isDisposed;
    private mouseButtonsPressed;
    private nativeMouseButtons;
    private localMouseButtons;
    private readonly mouseTextDecoder;
    private readonly handleOutsideMouseMove;
    private readonly handleOutsideMouseUp;
    private readonly handleMouseBlur;
    private readonly handleContainerBeforeInput;
    private lastKeyDownData;
    private lastKeyDownTime;
    private lastPasteData;
    private lastPasteTime;
    private lastPasteSource;
    private lastCompositionData;
    private lastCompositionTime;
    private lastBeforeInputData;
    private lastBeforeInputTime;
    private static readonly BEFORE_INPUT_IGNORE_MS;
    /**
     * Create a new InputHandler
     * @param ghostty - Ghostty instance (for creating KeyEncoder)
     * @param container - DOM element to attach listeners to
     * @param onData - Callback for terminal data (escape sequences to send to PTY)
     * @param onBell - Callback for bell/beep event
     * @param onKey - Optional callback for raw key events
     * @param customKeyEventHandler - Optional custom key event handler
     * @param getMode - Optional callback to query terminal mode state (for application cursor mode)
     * @param onCopy - Optional callback to handle copy (Cmd+C/Ctrl+C with selection)
     * @param inputElement - Optional input element for beforeinput events
     * @param mouseConfig - Optional mouse tracking configuration
     * @param win32InputMode - Live host opt-in to ConPTY records on a mode-9001 terminal
     */
    constructor(ghostty: Ghostty, container: HTMLElement, onData: (data: string, preserveSelection?: boolean, userInput?: boolean) => void, onBell: () => void, onKey?: (keyEvent: IKeyEvent) => void, customKeyEventHandler?: (event: KeyboardEvent) => boolean, getMode?: (mode: number) => boolean, onCopy?: () => boolean, inputElement?: HTMLElement, mouseConfig?: MouseTrackingConfig, getTerminal?: () => GhosttyTerminal | undefined, onBinary?: (data: string) => boolean, isInputEnabled?: () => boolean, win32InputMode?: () => boolean);
    /**
     * Set custom key event handler (for runtime updates)
     */
    setCustomKeyEventHandler(handler: (event: KeyboardEvent) => boolean): void;
    /* Excluded from this release type: setPreeditHandler */
    /* Excluded from this release type: cancelComposition */
    private setPreedit;
    /** Leave the composition state without sending anything. */
    private endComposition;
    /**
     * Attach keyboard event listeners to container
     */
    private attach;
    /**
     * Map KeyboardEvent.code to USB HID Key enum value
     * @param code - KeyboardEvent.code value
     * @returns Key enum value or null if unmapped
     */
    private mapKeyCode;
    /**
     * Extract modifier flags from KeyboardEvent
     * @param event - KeyboardEvent
     * @returns Mods flags
     */
    private extractModifiers;
    /**
     * Check if this is a printable character with no special modifiers
     * @param event - KeyboardEvent
     * @returns true if printable character
     */
    private isPrintableCharacter;
    /**
     * Handle keydown event
     * @param event - KeyboardEvent
     */
    private handleKeyDown;
    private nativeTerminal;
    private encodeNativeKey;
    /**
     * Handle paste event from clipboard
     * @param event - ClipboardEvent
     */
    private handlePaste;
    /**
     * Handle beforeinput event (mobile/IME input)
     * @param event - InputEvent
     */
    private handleBeforeInput;
    /**
     * Handle compositionstart event
     */
    private handleCompositionStart;
    /**
     * Handle compositionupdate event: the in-progress text replaces the preedit
     * (upstream `Surface.preeditCallback`, src/Surface.zig:2707-2776 @58deb5f).
     */
    private handleCompositionUpdate;
    /**
     * Handle compositionend event
     */
    private handleCompositionEnd;
    /**
     * Remove committed or abandoned composition text from the input element,
     * which the browser leaves there (composition edits cannot be cancelled).
     * Otherwise the element accumulates everything typed through an IME, and an
     * input method that reads the text before the caret could recompose and
     * resend it. The clear waits for the next task, so the browser has finished
     * the commit, and is skipped if a composition is active then or the value
     * was replaced meanwhile (the context menu's copy text).
     */
    private clearCommittedInput;
    /**
     * Cleanup text nodes in container after composition
     */
    private cleanupCompositionTextNodes;
    /** Pointer position on the canvas in the units of getCellDimensions(). */
    private surfacePoint;
    /**
     * Convert pixel coordinates to terminal cell coordinates
     */
    private pixelToCell;
    /**
     * Get modifier flags for mouse event
     */
    private getMouseModifiers;
    /**
     * Encode mouse event as SGR sequence
     * SGR format: \x1b[<Btn;Col;RowM (press/motion) or \x1b[<Btn;Col;Rowm (release)
     */
    private encodeMouseSGR;
    /**
     * Encode mouse event as X10/normal sequence (legacy format)
     * Format: \x1b[M<Btn+32><Col+32><Row+32>
     */
    private encodeMouseX10;
    /**
     * Send mouse event to terminal
     */
    private sendMouseEvent;
    /** Reset host gesture ownership and native motion history after blur/reset. */
    resetMouseState(): void;
    private mouseButtonMask;
    private nativeMouseButton;
    private nativeMotionButton;
    private nativeMouseEnabled;
    private sendNativeMouse;
    /** Called by Terminal's capture-phase wheel router, after custom host policy. */
    handleNativeWheel(event: WheelEvent): boolean;
    /**
     * Handle mousedown event
     */
    private handleMouseDown;
    /**
     * Handle mouseup event
     */
    private handleMouseUp;
    /**
     * Handle mousemove event
     */
    private handleMouseMove;
    /**
     * Handle wheel event (scroll)
     */
    private handleWheel;
    /**
     * Emit paste data with bracketed paste support
     */
    private emitPasteData;
    /**
     * Record keydown data for beforeinput de-duplication
     */
    private recordKeyDownData;
    /**
     * Record paste data for beforeinput de-duplication
     */
    private recordPasteData;
    /**
     * Check if beforeinput should be ignored due to a recent keydown
     */
    private shouldIgnoreBeforeInput;
    /**
     * Check if beforeinput text should be ignored due to a recent composition end
     */
    private shouldIgnoreBeforeInputFromComposition;
    /**
     * Check if composition end should be ignored due to a recent beforeinput text
     */
    private shouldIgnoreCompositionEnd;
    /**
     * Record beforeinput text for composition de-duplication
     */
    private recordBeforeInputData;
    /**
     * Record composition end data for beforeinput de-duplication
     */
    private recordCompositionData;
    /**
     * Check if paste should be ignored due to a recent paste event from another source
     */
    private shouldIgnorePasteEvent;
    /**
     * Get current time in milliseconds
     */
    private getNow;
    /**
     * Dispose the InputHandler and remove event listeners
     */
    dispose(): void;
    /**
     * Check if handler is disposed
     */
    isActive(): boolean;
}

export declare interface IRenderable {
    /**
     * Native visible viewport, distinct from the public active-buffer facade.
     * When present the renderer draws it (and its `getScrollState()`) instead
     * of stitching history from a scrollback provider.
     */
    getRenderView?(): IRenderable;
    getScrollState?(): NativeScrollState;
    getLine(y: number): GhosttyCell[] | null;
    /**
     * `style`/`blinking`, when reported, override the renderer's cursor options.
     * `wideTail` reports a cursor on a wide character's spacer tail; when absent
     * the renderer derives it from the row.
     * A native view also reports the viewport cell of the cursor (-1 while its
     * row is not visible), independent of the terminal's cursor visibility.
     */
    getCursor(): {
        x: number;
        y: number;
        visible: boolean;
        style?: 'block' | 'bar' | 'underline';
        blinking?: boolean;
        wideTail?: boolean;
        viewportX?: number;
        viewportY?: number;
    };
    /**
     * Terminal colors (RenderState colors). When present, the cursor uses the
     * terminal's cursor color (configured or OSC 12), else its foreground, and a
     * block cursor's text uses its background, unless the theme sets
     * `cursorAccent`. Without it the cursor uses the theme's colors.
     */
    getColors?(): RenderViewColors;
    getDimensions(): {
        cols: number;
        rows: number;
    };
    isRowDirty(y: number): boolean;
    /** Returns true if a full redraw is needed (e.g., screen change) */
    needsFullRedraw?(): boolean;
    clearDirty(): void;
    /**
     * Get the full grapheme string for a cell at (row, col).
     * For cells with grapheme_len > 0, this returns all codepoints combined.
     * For simple cells, returns the single character.
     */
    getGraphemeString?(row: number, col: number): string;
    /**
     * What to draw instead of this buffer, if anything: during a render hold
     * (synchronized output, mode 2026) the frame captured when the hold began.
     * Displayed only at the bottom of the viewport with no selection, so a held
     * frame is never mixed with live history rows or a live selection overlay
     * (those views show the live screen while the hold continues).
     */
    getPresentation?(): IRenderable;
    /** Optional captured history length on a presentation view. */
    getScrollbackLength?(): number;
}

declare interface IScrollbackProvider {
    getScrollbackLine(offset: number): GhosttyCell[] | null;
    getScrollbackLength(): number;
    getScrollbackGraphemeString?(offset: number, col: number): string;
}

export declare interface ISearchResult {
    /** Zero-based, newest first; -1 when cleared or no match was found. */
    resultIndex: number;
    resultCount: number;
}

export declare interface ITerminalAddon {
    activate(terminal: ITerminalCore): void;
    dispose(): void;
}

export declare interface ITerminalCore {
    cols: number;
    rows: number;
    element?: HTMLElement;
    textarea?: HTMLTextAreaElement;
    /**
     * Fires when the cell size changes: a font remeasurement, or a
     * devicePixelRatio change remeasuring the whole-device-pixel cell, even at
     * an unchanged CSS size. Pixel reports to the PTY follow the device-pixel
     * canvas backing store (see Terminal.onFontMetricsChange).
     */
    onFontMetricsChange?: IEvent<void>;
}

export declare interface ITerminalDimensions {
    cols: number;
    rows: number;
}

/**
 * Minimal terminal interface required by LinkDetector
 * Keeps coupling low and testing easy
 */
declare interface ITerminalForLinkDetector {
    buffer: {
        active: {
            getLine(y: number): {
                length: number;
                getCell(x: number): {
                    getHyperlinkId(): number;
                } | undefined;
            } | undefined;
        };
    };
}

/**
 * Minimal terminal interface required by OSC8LinkProvider
 */
declare interface ITerminalForOSC8Provider {
    buffer: {
        active: {
            length: number;
            getLine(y: number): {
                length: number;
                getCell(x: number): {
                    getHyperlinkId(): number;
                } | undefined;
            } | undefined;
        };
    };
    wasmTerm?: {
        getHyperlinkUri(row: number, col: number): string | null;
        getScrollbackHyperlinkUri(offset: number, col: number): string | null;
        getScrollbackLength(): number;
    };
    options?: BuiltInLinkOptions;
}

/** Minimal terminal interface required by UrlRegexProvider. */
declare interface ITerminalForUrlProvider extends LineSource {
    options?: BuiltInLinkOptions;
}

export declare interface ITerminalOptions {
    /**
     * Restore native state when opening. Use trusted bytes from snapshot() on
     * the same libghostty-vt version; keep them unchanged until open() returns.
     * Omitted dimensions keep their saved values. Construction only.
     */
    snapshot?: Uint8Array;
    cols?: number;
    rows?: number;
    /**
     * Blink the cursor while the terminal is focused (530 ms shown, 530 ms
     * hidden). Output shows the cursor at once and restarts the period, at most
     * once per 500 ms of output, so the cursor stays shown while a program
     * writes. Unfocused, the cursor does not blink. A program's DECSCUSR
     * overrides this. Default: false.
     */
    cursorBlink?: boolean;
    /**
     * Cursor shape while the terminal is focused. A program's DECSCUSR overrides
     * it. Unfocused, the cursor is a steady hollow block whatever the shape.
     * Default: 'block'.
     */
    cursorStyle?: 'block' | 'underline' | 'bar';
    theme?: ITheme;
    /**
     * Native scrollback budget in physical lines (default 10000).
     * Positive values are approximate: Ghostty allocates/prunes whole pages, so
     * retained history varies with page capacity, width and content. Zero disables
     * history. Infinity removes the limit. Changes apply immediately and may
     * discard history, including when the alternate screen is active.
     */
    scrollback?: number;
    fontSize?: number;
    fontFamily?: string;
    allowTransparency?: boolean;
    convertEol?: boolean;
    disableStdin?: boolean;
    /** Opt in to ConPTY key records when DEC mode 9001 is set. Kitty takes precedence. Default: false. */
    win32InputMode?: boolean;
    /**
     * How links from the built-in providers (OSC8LinkProvider and
     * UrlRegexProvider, including instances passed to registerLinkProvider())
     * activate. 'modifier' (the default) needs Ctrl/Cmd+click. 'click' also
     * accepts a plain click that starts and ends on the same cell without
     * selecting text; Ctrl/Cmd+click still works, and Shift/Alt clicks stay with
     * selection. The first click of a double or triple click on a link opens it
     * before the later clicks select the word or line; drag or Shift+click to
     * select link text without opening it. The protocol restrictions and
     * onLinkActivate apply either way, and apps with mouse tracking keep their
     * clicks. Copied links retain gesture checks if they keep the original
     * activate function. Providers that replace it handle their own gestures.
     * Read on each click, so it can be changed at runtime.
     */
    linkActivation?: 'modifier' | 'click';
    /**
     * Opens links that the built-in providers (plain text URLs and OSC 8
     * hyperlinks) activate under linkActivation, instead of the default
     * window.open(url, '_blank', 'noopener,noreferrer'). Called only for URLs the
     * default would open: OSC 8 URIs must pass the built-in protocol allowlist and
     * arrive normalised. Links from registerLinkProvider() keep their own
     * activate(). Read on each activation, so it can be changed at runtime.
     */
    onLinkActivate?: (url: string, event: MouseEvent) => void;
    /**
     * Copy a mouse selection to the system clipboard when the button is
     * released. Set false to leave the clipboard alone; onSelectionChange still
     * fires, and copySelection(), the copy shortcut and onClipboardWrite (OSC 52)
     * are unaffected. Can be changed at runtime. Default: true.
     */
    copyOnSelect?: boolean;
    /**
     * Focus the terminal when open() runs. Set false to leave focus where it is;
     * focus() and pointer input still focus the terminal. Default: true.
     */
    autoFocus?: boolean;
    /** @deprecated Logical scrolling now follows Ghostty immediately. Retained for source compatibility; no easing is applied. */
    smoothScrollDuration?: number;
    ghostty?: Ghostty;
}

export declare interface ITheme {
    foreground?: string;
    background?: string;
    /**
     * Cursor color. A program's OSC 12 overrides it. Unset, the cursor takes the
     * terminal's foreground color.
     */
    cursor?: string;
    /**
     * Color of the text under a block cursor. Unset, the terminal's background
     * color at full opacity, or black or white, whichever contrasts more with the
     * cursor, when the background is fully transparent.
     */
    cursorAccent?: string;
    selectionBackground?: string;
    selectionForeground?: string;
    black?: string;
    red?: string;
    green?: string;
    yellow?: string;
    blue?: string;
    magenta?: string;
    cyan?: string;
    white?: string;
    brightBlack?: string;
    brightRed?: string;
    brightGreen?: string;
    brightYellow?: string;
    brightBlue?: string;
    brightMagenta?: string;
    brightCyan?: string;
    brightWhite?: string;
}

/**
 * Unicode version provider (xterm.js compatibility)
 */
export declare interface IUnicodeVersionProvider {
    readonly activeVersion: string;
}

/**
 * Physical key codes matching Ghostty's internal Key enum.
 * These values are used by Ghostty's key encoder to produce correct escape sequences.
 * Reference: ghostty/src/input/key.zig
 */
export declare enum Key {
    UNIDENTIFIED = 0,
    GRAVE = 1,// ` and ~
    BACKSLASH = 2,// \ and |
    BRACKET_LEFT = 3,// [ and {
    BRACKET_RIGHT = 4,// ] and }
    COMMA = 5,// , and <
    ZERO = 6,
    ONE = 7,
    TWO = 8,
    THREE = 9,
    FOUR = 10,
    FIVE = 11,
    SIX = 12,
    SEVEN = 13,
    EIGHT = 14,
    NINE = 15,
    EQUAL = 16,// = and +
    INTL_BACKSLASH = 17,
    INTL_RO = 18,
    INTL_YEN = 19,
    A = 20,
    B = 21,
    C = 22,
    D = 23,
    E = 24,
    F = 25,
    G = 26,
    H = 27,
    I = 28,
    J = 29,
    K = 30,
    L = 31,
    M = 32,
    N = 33,
    O = 34,
    P = 35,
    Q = 36,
    R = 37,
    S = 38,
    T = 39,
    U = 40,
    V = 41,
    W = 42,
    X = 43,
    Y = 44,
    Z = 45,
    MINUS = 46,// - and _
    PERIOD = 47,// . and >
    QUOTE = 48,// ' and "
    SEMICOLON = 49,// ; and :
    SLASH = 50,// / and ?
    ALT_LEFT = 51,
    ALT_RIGHT = 52,
    BACKSPACE = 53,
    CAPS_LOCK = 54,
    CONTEXT_MENU = 55,
    CONTROL_LEFT = 56,
    CONTROL_RIGHT = 57,
    ENTER = 58,
    META_LEFT = 59,
    META_RIGHT = 60,
    SHIFT_LEFT = 61,
    SHIFT_RIGHT = 62,
    SPACE = 63,
    TAB = 64,
    CONVERT = 65,
    KANA_MODE = 66,
    NON_CONVERT = 67,
    DELETE = 68,
    END = 69,
    HELP = 70,
    HOME = 71,
    INSERT = 72,
    PAGE_DOWN = 73,
    PAGE_UP = 74,
    DOWN = 75,
    LEFT = 76,
    RIGHT = 77,
    UP = 78,
    NUM_LOCK = 79,
    KP_0 = 80,
    KP_1 = 81,
    KP_2 = 82,
    KP_3 = 83,
    KP_4 = 84,
    KP_5 = 85,
    KP_6 = 86,
    KP_7 = 87,
    KP_8 = 88,
    KP_9 = 89,
    KP_PLUS = 90,// Keypad +
    KP_BACKSPACE = 91,
    KP_CLEAR = 92,
    KP_CLEAR_ENTRY = 93,
    KP_COMMA = 94,
    KP_PERIOD = 95,// Keypad .
    KP_DIVIDE = 96,// Keypad /
    KP_ENTER = 97,// Keypad Enter
    KP_EQUAL = 98,
    KP_MEMORY_ADD = 99,
    KP_MEMORY_CLEAR = 100,
    KP_MEMORY_RECALL = 101,
    KP_MEMORY_STORE = 102,
    KP_MEMORY_SUBTRACT = 103,
    KP_MULTIPLY = 104,// Keypad *
    KP_PAREN_LEFT = 105,
    KP_PAREN_RIGHT = 106,
    KP_MINUS = 107,// Keypad -
    KP_SEPARATOR = 108,
    NUMPAD_UP = 109,
    NUMPAD_DOWN = 110,
    NUMPAD_RIGHT = 111,
    NUMPAD_LEFT = 112,
    NUMPAD_BEGIN = 113,
    NUMPAD_HOME = 114,
    NUMPAD_END = 115,
    NUMPAD_INSERT = 116,
    NUMPAD_DELETE = 117,
    NUMPAD_PAGE_UP = 118,
    NUMPAD_PAGE_DOWN = 119,
    ESCAPE = 120,
    F1 = 121,
    F2 = 122,
    F3 = 123,
    F4 = 124,
    F5 = 125,
    F6 = 126,
    F7 = 127,
    F8 = 128,
    F9 = 129,
    F10 = 130,
    F11 = 131,
    F12 = 132,
    F13 = 133,
    F14 = 134,
    F15 = 135,
    F16 = 136,
    F17 = 137,
    F18 = 138,
    F19 = 139,
    F20 = 140,
    F21 = 141,
    F22 = 142,
    F23 = 143,
    F24 = 144,
    F25 = 145,
    FN_LOCK = 146,
    PRINT_SCREEN = 147,
    SCROLL_LOCK = 148,
    PAUSE = 149,
    BROWSER_BACK = 150,
    BROWSER_FAVORITES = 151,
    BROWSER_FORWARD = 152,
    BROWSER_HOME = 153,
    BROWSER_REFRESH = 154,
    BROWSER_SEARCH = 155,
    BROWSER_STOP = 156,
    EJECT = 157,
    LAUNCH_APP_1 = 158,
    LAUNCH_APP_2 = 159,
    LAUNCH_MAIL = 160,
    MEDIA_PLAY_PAUSE = 161,
    MEDIA_SELECT = 162,
    MEDIA_STOP = 163,
    MEDIA_TRACK_NEXT = 164,
    MEDIA_TRACK_PREVIOUS = 165,
    POWER = 166,
    SLEEP = 167,
    AUDIO_VOLUME_DOWN = 168,
    AUDIO_VOLUME_MUTE = 169,
    AUDIO_VOLUME_UP = 170,
    WAKE_UP = 171,
    COPY = 172,
    CUT = 173,
    PASTE = 174
}

/**
 * Key action
 */
export declare enum KeyAction {
    RELEASE = 0,
    PRESS = 1,
    REPEAT = 2
}

/**
 * Key Encoder - converts keyboard events into terminal escape sequences
 */
export declare class KeyEncoder {
    private readonly impl;
    private disposed;
    constructor(exports: RawExports);
    setOption(option: KeyEncoderOption, value: boolean | number): void;
    setKittyFlags(flags: KittyKeyFlags): void;
    encode(event: KeyEvent): Uint8Array;
    /**
     * Copy the terminal's key-encoding state (cursor-key and keypad modes,
     * alt-escape prefix, modifyOtherKeys, Kitty flags) into this encoder. Also
     * resets macOS option-as-alt and WIN32_INPUT to false, even in mode 9001.
     * Set WIN32_INPUT after syncing if needed. The terminal must come from the
     * same `Ghostty` instance.
     */
    syncFromTerminal(terminal: GhosttyTerminal): void;
    dispose(): void;
    private assertLive;
}

/**
 * Key encoder options
 */
export declare enum KeyEncoderOption {
    CURSOR_KEY_APPLICATION = 0,// DEC mode 1
    KEYPAD_KEY_APPLICATION = 1,// DEC mode 66
    IGNORE_KEYPAD_WITH_NUMLOCK = 2,// DEC mode 1035
    ALT_ESC_PREFIX = 3,// DEC mode 1036
    MODIFY_OTHER_KEYS_STATE_2 = 4,// xterm modifyOtherKeys
    KITTY_KEYBOARD_FLAGS = 5,// Kitty protocol flags
    WIN32_INPUT = 6
}

/**
 * Key event structure
 */
export declare interface KeyEvent {
    action: KeyAction;
    key: Key;
    mods: Mods;
    consumedMods?: Mods;
    composing?: boolean;
    utf8?: string;
    unshiftedCodepoint?: number;
    /** Optional Windows message data for WIN32_INPUT. VT infers omitted fields. */
    win32?: {
        /** WM_KEYDOWN/UP virtual key (0..255; zero means infer). */
        virtualKey?: number;
        /** Low byte of the scan code (0..255; zero means infer). */
        scanCode?: number;
        /** Extended-key bit, used only with a nonzero scan code. */
        extended?: boolean;
        /** WM_CHAR UTF-16 code unit; explicit zero means no character. */
        unicodeChar?: number;
    };
}

/**
 * Kitty keyboard protocol flags
 * From include/ghostty/vt/key/encoder.h
 */
declare enum KittyKeyFlags {
    DISABLED = 0,
    DISAMBIGUATE = 1,// Disambiguate escape codes
    REPORT_EVENTS = 2,// Report press and release
    REPORT_ALTERNATES = 4,// Report alternate key codes
    REPORT_ALL = 8,// Report all events
    REPORT_ASSOCIATED = 16,// Report associated text
    ALL = 31
}

/** The buffer subset needed to map string matches back to screen cells. */
declare interface LineSource {
    buffer: {
        active: {
            getLine(y: number): Row | undefined;
        };
    };
    wasmTerm?: {
        getLogicalLine(x: number, y: number): IBufferRange_2 | undefined;
    };
}

/**
 * Manages link detection across multiple providers with intelligent caching
 */
export declare class LinkDetector {
    private terminal;
    private providers;
    private generation;
    /* Excluded from this release type: revision */
    private linkCache;
    private scannedRows;
    constructor(terminal: ITerminalForLinkDetector);
    /**
     * Register a link provider
     */
    registerProvider(provider: ILinkProvider): void;
    /**
     * Get link at the specified buffer position
     * @param col Column (0-based)
     * @param row Absolute row in buffer (0-based)
     * @returns Link at position, or undefined if none
     */
    getLinkAt(col: number, row: number): Promise<ILink | undefined>;
    /**
     * Scan a row for links using all registered providers
     */
    private scanRow;
    /**
     * Cache a link for fast lookup
     *
     * Note: We cache by position range, not hyperlink_id, because the WASM
     * returns hyperlink_id as a boolean (0 or 1), not a unique identifier.
     * The actual unique identifier is the URI which is retrieved separately.
     */
    private cacheLink;
    /**
     * Check if a position is within a link's range
     */
    private isPositionInLink;
    /**
     * Invalidate cache when terminal content changes
     * Should be called on terminal write, resize, or clear
     */
    invalidateCache(): void;
    /**
     * Invalidate cache for specific rows
     * Used when only part of the terminal changed
     */
    invalidateRows(startRow: number, endRow: number): void;
    /**
     * Dispose and cleanup
     */
    dispose(): void;
}

/**
 * Modifier keys
 */
export declare enum Mods {
    NONE = 0,
    SHIFT = 1,
    CTRL = 2,
    ALT = 4,
    SUPER = 8,// Windows/Command key
    CAPSLOCK = 16,
    NUMLOCK = 32
}

/**
 * Mouse tracking configuration
 */
declare interface MouseTrackingConfig {
    /** Check if any mouse tracking mode is enabled */
    hasMouseTracking: () => boolean;
    /** Check if SGR extended mouse mode is enabled (mode 1006) */
    hasSgrMouseMode: () => boolean;
    /** Host-owned controls or disabled stdin temporarily exclude application input. */
    isReportingEnabled?: () => boolean;
    /** Cell size in device pixels (whole pixels for the native encoder) */
    getCellDimensions: () => {
        width: number;
        height: number;
    };
    /** Get canvas/container offset for accurate position calculation */
    getCanvasOffset: () => {
        left: number;
        top: number;
    };
    /** Device pixels per CSS pixel (default 1: cell dimensions in CSS pixels) */
    getPixelRatio?: () => number;
}

/**
 * One terminal-to-host effect, in the order the native parser produced it.
 * `reply` chunks are the same ≤256-byte, UTF-8-safe strings `readResponse()`
 * returns; other events split them at their position.
 */
declare type NativeHostEvent = TerminalReport | {
    readonly type: 'reply';
    readonly data: string;
}
/** One BEL (0x07) executed by the parser; never an OSC/DCS terminator. */
| {
    readonly type: 'bell';
}
/** OSC 0/2 set the title (also an unchanged or empty one); copied when it happened. */
| {
    readonly type: 'title';
    readonly title: string;
}
/** Decoded text an application wrote to the standard clipboard (OSC 52 and equivalents). */
| {
    readonly type: 'clipboard-write';
    readonly text: string;
};

/**
 * One host pointer event for the native mouse encoder. The encoder decides
 * from the terminal's current modes whether and how the event is reported
 * (tracking mode, format, motion dedup, out-of-view drops).
 */
declare interface NativeMouseEvent {
    action: 'press' | 'release' | 'motion';
    /** `null` = motion without a pressed button. `four`..`seven` are wheel buttons. */
    button: 'left' | 'middle' | 'right' | 'four' | 'five' | 'six' | 'seven' | 'eight' | 'nine' | null;
    /**
     * Device pixels (CSS pixels from the canvas origin times the devicePixelRatio,
     * like Ghostty's physical pixels); negative or beyond the grid is allowed.
     */
    x: number;
    y: number;
    /** Whole device-pixel cell size; the grid is `cols * cellWidth` x `rows * cellHeight`, unpadded. */
    cellWidth: number;
    cellHeight: number;
    mods: Mods;
    /**
     * Whether a physical button is held after this DOM event (true for a press,
     * false for the release of the last button). Wheel events are not held buttons.
     */
    anyButtonPressed: boolean;
}

/**
 * Live renderer view of the visible native viewport: the rows of upstream's
 * RenderState (src/terminal/render.zig:511-609 @246f7028)
 * for wherever the active screen's viewport currently is, in the renderer's
 * read shape (`IRenderable` in lib/renderer.ts). One stable object per
 * terminal; every read reflects the terminal now (refreshed lazily), and
 * `getScrollState()` describes the same rows. Holds are not applied here:
 * select a held frame with the facade's `getPresentation()` first.
 */
declare interface NativeRenderView {
    getDimensions(): {
        cols: number;
        rows: number;
    };
    /** Same as the terminal's `getScrollState()`: the position of the rows below. */
    getScrollState(): NativeScrollState;
    /** Live history length (rows above the active area). */
    getScrollbackLength(): number;
    /** Copies of one visible row (viewport y), or null if out of range. */
    getLine(y: number): GhosttyCell[] | null;
    /**
     * Viewport-relative cursor. `x/y` (= `viewportX/Y`) are viewport
     * coordinates. When the cursor's row is not visible, `visible` is false,
     * `viewportX/Y` are -1 and `x/y` keep the active-area position (never drawn).
     */
    getCursor(): RenderStateCursor;
    /** Default and cursor colors the rows below resolve against. */
    getColors(): RenderViewColors;
    /** Full grapheme cluster of a visible cell (' ' when empty). */
    getGraphemeString(row: number, col: number): string;
    /** Hyperlink URI of a visible cell, or null. */
    getHyperlinkUri(row: number, col: number): string | null;
    isRowDirty(y: number): boolean;
    needsFullRedraw(): boolean;
    /** Called by the renderer after painting this view (marks the render state clean). */
    clearDirty(): void;
}

/**
 * A native viewport command, upstream `Terminal.ScrollViewport`
 * (src/terminal/Terminal.zig:2809-2854 @246f7028):
 * `top` = oldest retained row, `bottom` = follow the active area, `delta` =
 * rows down (negative is up), `prompt` = signed OSC 133 prompt count,
 * `row` = absolute first visible row (the
 * `NativeScrollState.offset` space). Native `PageList.scroll` clamps and
 * decides whether the result follows the active area.
 */
declare type NativeScrollCommand = {
    kind: 'top' | 'bottom';
} | {
    kind: 'delta';
    rows: number;
} | {
    kind: 'prompt';
    count: number;
} | {
    kind: 'row';
    row: number;
};

/**
 * The active screen's native viewport position: upstream
 * `PageList.Scrollbar` (src/terminal/PageList.zig:3811-3879 @246f7028, read
 * through GHOSTTY_TERMINAL_DATA_SCROLLBAR) plus which screen it belongs to and
 * whether the viewport follows the active area (`PageList.viewport == .active`,
 * GHOSTTY_TERMINAL_DATA_VIEWPORT_ACTIVE). Rows count from the oldest retained
 * row: `offset` is the first visible row, `total - len` the first active row.
 * Upstream has no change notification; poll once per frame or write batch and
 * diff (include/ghostty/vt/terminal.h:2489-2505).
 */
declare type NativeScrollState = {
    screen: 'primary' | 'alternate';
    total: number;
    offset: number;
    len: number;
    following: boolean;
};

/** A search borrows one terminal. No handles or untracked grid refs escape. */
declare interface NativeSearch {
    find(needle: string, direction: 'next' | 'previous'): {
        resultIndex: number;
        resultCount: number;
    } | null;
    /** True if this removed the current selection. */
    dispose(): boolean;
}

/** Unclamped surface position; Ghostty uses subcell pixels and off-grid drags. */
declare type NativeSelectionEvent = Pick<NativeMouseEvent, 'x' | 'y' | 'cellWidth' | 'cellHeight'> & {
    type: 'PRESS' | 'DRAG' | 'RELEASE' | 'AUTOSCROLL_TICK';
    timeMs: number;
};

/**
 * OSC 8 Hyperlink Provider
 *
 * Detects OSC 8 hyperlinks by scanning for hyperlink_id in cells.
 * Automatically handles multi-line links since Ghostty WASM preserves
 * hyperlink_id across wrapped lines.
 */
export declare class OSC8LinkProvider implements ILinkProvider {
    private terminal;
    constructor(terminal: ITerminalForOSC8Provider);
    /**
     * Provide all OSC 8 links on the given row
     * Note: This may return links that span multiple rows
     */
    provideLinks(y: number, callback: (links: ILink[] | undefined) => void): void;
    /**
     * Find the full extent of a link by scanning for contiguous cells
     * with the same hyperlink_id. Handles multi-line links.
     */
    private findLinkRange;
    dispose(): void;
}

declare class Preedit {
    /** The text of the composition, as reported by the input method. */
    readonly text: string;
    readonly cells: readonly PreeditCell[];
    constructor(
    /** The text of the composition, as reported by the input method. */
    text: string, cells: readonly PreeditCell[]);
    /** Build the preedit for measured clusters, or null when nothing has a cell. */
    static fromClusters(text: string, clusters: readonly PreeditCluster[]): Preedit | null;
    /** The width in cells of all units. */
    width(): number;
    /**
     * Place the preedit at column `start` of a row whose last column is `max`.
     * Leading units are dropped once the text is wider than the space from
     * `start`, and the result shifts left to end at `max`. This keeps upstream's
     * exact arithmetic: the unit that first overflows is still drawn and the
     * shift makes room for it, so text wider than the whole row can still end
     * past `max` (the renderer clips it to the row).
     */
    range(start: number, max: number): PreeditRange;
}

/** One drawn unit of preedit text (upstream `Preedit.Codepoint`). */
declare interface PreeditCell {
    readonly text: string;
    readonly wide: boolean;
}

/** One cell-start unit of measured text. */
declare interface PreeditCluster {
    /** Slice of the measured string; slices concatenate back to it. */
    text: string;
    /** Terminal cells the cluster occupies. */
    width: 0 | 1 | 2;
}

/** Inclusive columns of a placed preedit and the first cell drawn. */
declare interface PreeditRange {
    readonly start: number;
    readonly end: number;
    readonly cellOffset: number;
}

/** OSC 7501. Text is plain, untrusted application output. An empty id is the root. */
export declare interface ProgramStatus {
    state: 'idle' | 'working' | 'done' | 'blocked' | 'error' | 'clear';
    kind: 'none' | 'permission' | 'question' | 'auth';
    /** 0–100 or null when indeterminate. */
    progress: number | null;
    id: string;
    app: string;
    title: string;
    message: string;
}

/** OSC 9;4. A missing percentage is distinct from zero. */
export declare interface ProgressReport {
    state: 'remove' | 'set' | 'error' | 'indeterminate' | 'pause';
    progress: number | null;
}

/** Raw instance exports, as handed to the public constructors. */
declare type RawExports = WebAssembly.Exports & {
    memory: WebAssembly.Memory;
};

export declare interface RendererOptions {
    fontSize?: number;
    fontFamily?: string;
    cursorStyle?: 'block' | 'underline' | 'bar';
    cursorBlink?: boolean;
    theme?: ITheme;
    devicePixelRatio?: number;
}

/**
 * Default colors from RenderState (`cursor` is null when unset).
 */
declare interface RenderStateColors {
    background: RGB;
    foreground: RGB;
    cursor: RGB | null;
}

/**
 * Cursor state from RenderState: position, viewport position, visibility
 * (DECTCEM) and the DECSCUSR style/blink.
 */
declare interface RenderStateCursor {
    x: number;
    y: number;
    viewportX: number;
    viewportY: number;
    visible: boolean;
    blinking: boolean;
    style: 'block' | 'underline' | 'bar';
    /**
     * The cursor is on the spacer tail of a wide character (RenderState
     * `cursor.viewport.wide_tail`). Reported by render views only; when absent,
     * the renderer derives it from the row.
     */
    wideTail?: boolean;
}

/**
 * RenderState colors of a render view or held frame. `background` is null
 * while the native default background is unset (the canvas theme shows);
 * `cursor` is null when neither the configuration nor OSC 12 set one.
 */
declare interface RenderViewColors {
    readonly foreground: RGB;
    readonly background: RGB | null;
    readonly cursor: RGB | null;
}

/**
 * RGB color
 */
export declare interface RGB {
    r: number;
    g: number;
    b: number;
}

declare interface Row {
    length: number;
    isWrapped?: boolean;
    getCell(x: number): Cell | undefined;
}

/**
 * A cell in the active screen's SCREEN space: `x` is the column, `y` counts
 * rows from the oldest retained history row (history rows first, then the
 * active area). This is the same row space as ghostty-web's absolute buffer
 * rows on the active screen.
 */
declare interface ScreenPoint {
    x: number;
    y: number;
}

/** Terminal-owned selection endpoints; `start` is the anchor and may follow `end`. */
declare interface ScreenSelection {
    start: ScreenPoint;
    end: ScreenPoint;
}

/**
 * Literal UTF-8 search of Ghostty's active screen and its scrollback. ASCII
 * letters match case-insensitively. Each step synchronously catches up with
 * terminal changes, wraps at the ends and selects just the current match.
 */
export declare class SearchAddon implements ITerminalAddon {
    private terminal?;
    private search?;
    private readonly results;
    private generation;
    /** A snapshot after each find or clear, not a subscription to terminal writes. */
    readonly onDidChangeResults: IEvent<ISearchResult>;
    activate(terminal: Terminal): void;
    /** Start with the newest match and move toward older content. */
    findNext(needle: string): boolean;
    /** Start with the oldest match and move toward newer content. */
    findPrevious(needle: string): boolean;
    /** End the search without removing a selection made since the last match. */
    clear(): void;
    dispose(): void;
    private release;
    private find;
}

export declare interface SelectionCoordinates {
    startCol: number;
    startRow: number;
    endCol: number;
    endRow: number;
}

export declare class SelectionManager {
    private readonly terminal;
    private readonly renderer;
    private readonly wasmTerm;
    private readonly textarea;
    private readonly requestRender;
    /** Last pointer location while the browser owns a left-button drag. */
    private pointer?;
    private pressedCanvas;
    private autoScrollInterval;
    private paintedCoords;
    private dirtySelectionRows;
    private selectionChangedEmitter;
    private registeredListeners;
    private contextMenuTimeout;
    private contextMenuReset;
    constructor(terminal: Terminal, renderer: CanvasRenderer, wasmTerm: GhosttyTerminal, textarea: HTMLTextAreaElement, requestRender?: () => void);
    /** Public select* methods supply absolute buffer rows, not pointer events. */
    private selectRange;
    /**
     * Rows painted last frame need a redraw when the selection moved or
     * vanished, whatever replaced it: a new select()/selectLines() range, a
     * native selection following its content, or one the terminal dropped.
     */
    private trackPainted;
    /**
     * Get the selected text as a string
     */
    getSelection(): string;
    /**
     * Check if there's an active selection
     */
    hasSelection(): boolean;
    /**
     * Copy the current selection to clipboard
     * @returns true if there was text to copy, false otherwise
     */
    copySelection(): boolean;
    /**
     * Clear the selection
     */
    clearSelection(): void;
    /**
     * Select all text in the terminal
     */
    selectAll(): void;
    /**
     * Select text at specific column and row with length
     * xterm.js compatible API
     */
    select(column: number, row: number, length: number): void;
    /**
     * Select entire lines from start to end
     * xterm.js compatible API
     */
    selectLines(start: number, end: number): void;
    /**
     * Get selection position as buffer range
     * xterm.js compatible API
     */
    getSelectionPosition(): {
        start: {
            x: number;
            y: number;
        };
        end: {
            x: number;
            y: number;
        };
    } | undefined;
    /**
     * Deselect all text
     * xterm.js compatible API
     */
    deselect(): void;
    /**
     * Focus the terminal (make it receive keyboard input)
     */
    focus(): void;
    /**
     * Get current selection coordinates (for rendering)
     */
    getSelectionCoords(): SelectionCoordinates | null;
    /**
     * Get dirty selection rows that need redraw (for clearing old highlight)
     */
    getDirtySelectionRows(): Set<number>;
    /**
     * Clear the dirty selection rows tracking (after redraw)
     */
    clearDirtySelectionRows(): void;
    /**
     * Get selection change event accessor
     */
    get onSelectionChange(): IEvent<void>;
    /**
     * Cleanup resources
     */
    dispose(): void;
    /** Add a listener that dispose() removes. */
    private listen;
    /** Cancel the delayed context-menu restore; restores the textarea if armed. */
    private cancelContextMenuReset;
    /** Native tracking owns pointer input unless the host's Shift-selection policy applies. */
    private applicationOwnsMouse;
    /** Attach mouse event listeners to canvas. */
    private attachEventListeners;
    private gesture;
    private drag;
    private canScroll;
    private stopAutoScroll;
    /* Excluded from this release type: cancelGesture */
    /**
     * Normalize selection coordinates (handle backward selection)
     * Returns coordinates in VIEWPORT space for rendering, clamped to visible area
     */
    private normalizeSelection;
    /**
     * Copy text to clipboard
     *
     * Strategy (modern APIs first):
     * 1. Try ClipboardItem API (works in Safari and modern browsers)
     *    - Safari requires the ClipboardItem to be created synchronously within user gesture
     * 2. Try navigator.clipboard.writeText (modern async API, may fail in Safari)
     * 3. Fall back to execCommand (legacy, for older browsers)
     */
    private copyToClipboard;
    /**
     * Copy using navigator.clipboard.writeText
     */
    private copyWithWriteText;
    /**
     * Copy using legacy execCommand (fallback for older browsers)
     */
    private copyWithExecCommand;
}

/** A position on the canvas in device pixels from its top-left corner. */
declare interface SurfacePoint {
    x: number;
    y: number;
}

export declare class Terminal implements ITerminalCore {
    cols: number;
    rows: number;
    element?: HTMLElement;
    textarea?: HTMLTextAreaElement;
    readonly buffer: IBufferNamespace;
    readonly unicode: IUnicodeVersionProvider;
    readonly options: Required<Omit<ITerminalOptions, 'snapshot' | 'onLinkActivate'>> & Pick<ITerminalOptions, 'onLinkActivate'>;
    private snapshotOptions?;
    private ghostty?;
    wasmTerm?: GhosttyTerminal;
    renderer?: CanvasRenderer;
    private inputHandler?;
    private selectionManager?;
    private canvas?;
    private compositionSink?;
    private hasPreedit;
    private surface?;
    private termio?;
    private rendererThread?;
    private visible;
    private redrawAll;
    private writeCallbacks;
    private browserSurface?;
    private scrollbar?;
    private linkDetector?;
    private currentHoveredLink?;
    private hoveredLinkTop;
    private mouseMoveThrottleTimeout?;
    private pendingMouseMove?;
    private hoverGeneration;
    private linkPress?;
    private dataEmitter;
    private binaryEmitter;
    private resizeEmitter;
    private bellEmitter;
    private selectionChangeEmitter;
    private keyEmitter;
    private programStatusEmitter;
    private clipboardWriteEmitter;
    private progressEmitter;
    private resizeRequestEmitter;
    private titleChangeEmitter;
    private scrollEmitter;
    private renderEmitter;
    private cursorMoveEmitter;
    private fontMetricsChangeEmitter;
    readonly onData: IEvent<string>;
    /**
     * Non-UTF-8 native mouse input, using xterm's binary-string convention.
     * Each character is one byte (0..255): use Uint8Array.from(data, c => c.charCodeAt(0))
     * for WebSocket input, or Buffer.from(data, 'latin1') for a Node PTY. Never UTF-8
     * encode this channel. Ordinary input remains onData; without a subscriber,
     * unsafe raw reports continue to be withheld for string-only consumers.
     */
    readonly onBinary: IEvent<string>;
    readonly onResize: IEvent<{
        cols: number;
        rows: number;
    }>;
    readonly onBell: IEvent<void>;
    readonly onSelectionChange: IEvent<void>;
    readonly onKey: IEvent<IKeyEvent>;
    readonly onTitleChange: IEvent<string>;
    /** OSC 7501 reports. Ghostty answers capability queries only while subscribed. */
    readonly onProgramStatus: IEvent<ProgramStatus>;
    /** OSC 9;4 progress from the running application. */
    readonly onProgress: IEvent<ProgressReport>;
    /**
     * Decoded text the running application asked to place on the system
     * clipboard with OSC 52 (`c`, an empty or a numbered selection; upstream
     * Ghostty delivers iTerm2 OSC 1337 Copy and Kitty OSC 5522 text writes the
     * same way). The text is untrusted output. Ghostty-web never touches the
     * clipboard itself and accepts these writes only while subscribed.
     * Clipboard queries, clears, the primary and selection clipboards, invalid
     * base64 and invalid UTF-8 are ignored.
     */
    readonly onClipboardWrite: IEvent<string>;
    /** CSI 8;rows;cols t requests are advisory. Only the host decides whether to resize. */
    readonly onResizeRequest: IEvent<WindowResizeRequest>;
    readonly onScroll: IEvent<number>;
    /**
     * Fires after the canvas repaints rows, with the inclusive range of viewport
     * rows repainted. Frames that repaint no rows do not fire it: idle wakeups,
     * and a synchronized-output (mode 2026) frame already on screen while the
     * application holds it. Paints in one task are coalesced into one event,
     * delivered in a microtask of that task: after the terminal finishes the
     * write, frame or resize that painted, and before the browser presents it.
     */
    readonly onRender: IEvent<{
        start: number;
        end: number;
    }>;
    readonly onCursorMove: IEvent<void>;
    /**
     * The cell size changed because `remeasureFont()` found new font metrics, or
     * because a devicePixelRatio change (zoom, another display) remeasured the
     * whole-device-pixel cell, also when its CSS size stayed the same (1x to 2x).
     * `cols` and `rows` are unchanged; hosts that size the grid to a container
     * refit here. FitAddon does this itself while its last fit is current.
     *
     * Pixel sizes reported to applications (XTWINOPS 14/16 t, in-band resize
     * mode 2048, SGR-pixel mouse) are device pixels: the canvas backing store
     * (`renderer.getCanvas().width` x `.height`), not its CSS size, which
     * differs at any devicePixelRatio other than 1. A host that sets the PTY's
     * pixel size (TIOCSWINSZ `ws_xpixel`/`ws_ypixel`) should send the backing
     * store size after `open()`, each resize or font option change, and this
     * event, so the two agree.
     */
    readonly onFontMetricsChange: IEvent<void>;
    private isOpen;
    private isDisposed;
    private awaitingEcho;
    /** Rows painted since onRender was last delivered (see queueRenderEvent). */
    private pendingRender?;
    /** Device-pixel cell and ratio last reported to the native terminal. */
    private syncedCell?;
    private cellSyncQueued;
    private addons;
    private customKeyEventHandler?;
    private currentTitle;
    private resizeDepth;
    private resizeGeneration;
    private customWheelEventHandler?;
    private lastCursorY;
    /** Compatibility offset from bottom; native position is owned by PageList. */
    get viewportY(): number;
    set viewportY(value: number);
    private get isDraggingScrollbar();
    constructor(options?: ITerminalOptions);
    /**
     * Handle runtime option changes (called when options are modified after terminal is open)
     * This enables xterm.js compatibility where options can be changed at runtime
     */
    private handleOptionChange;
    /**
     * Handle font changes (fontSize or fontFamily)
     * Updates canvas size to match new font metrics and forces a full re-render
     */
    private handleFontChange;
    /**
     * Apply `options.theme` in place, with the same policy as the constructor
     * (missing entries fall back to the defaults). The terminal updates its
     * default colors and palette without touching the buffer, history,
     * selection, parser or active SGR state; the renderer repaints with the new
     * theme on its next live frame (a synchronized-output frame being presented
     * keeps its colors until the hold ends).
     */
    private handleThemeChange;
    /**
     * Native pixel reports (XTWINOPS 14/16 t, mode 2048, SGR-pixel mouse) use
     * device pixels, like Ghostty's physical pixels: the same units the native
     * mouse and selection encoders receive (see InputHandler, SelectionManager).
     */
    private syncNativeCellSize;
    /** Lazily created, detached 1px canvas for browser CSS color normalization. */
    private cssColorContext?;
    /** Parse supported CSS RGB colors; missing/invalid is distinct from explicit black. */
    private parseColorToHex;
    /**
     * Convert terminal options to WASM terminal config.
     */
    private buildWasmConfig;
    /**
     * Open terminal in a parent element
     *
     * Initializes all components and starts rendering.
     * Requires a pre-loaded Ghostty instance passed to the constructor.
     */
    open(parent: HTMLElement): void;
    /**
     * Capture the complete native VT state (including history and unfinished
     * input) as owned bytes. The upstream format is version-specific.
     */
    snapshot(): Uint8Array;
    /**
     * Measure the font again and repaint every row, keeping `cols` and `rows`.
     * The terminal calls this when `document.fonts` finishes loading faces; call
     * it when a font becomes usable without that event (for example a FontFace
     * that was loaded before being added to `document.fonts`). When the cell size
     * changes, the canvas and the reported cell pixel size follow and
     * `onFontMetricsChange` fires. Does nothing before `open()` or after `dispose()`.
     */
    remeasureFont(): void;
    /**
     * Write data to terminal
     */
    write(data: string | Uint8Array, callback?: () => void): void;
    /**
     * Stop parsing at a native VT boundary. Resume with data.subarray(result.consumed).
     * Requesting `ground` while already there consumes zero bytes.
     */
    writeUntil(data: Uint8Array, boundaries: readonly VTBoundary[]): VTWriteResult;
    private writeInternal;
    /**
     * Write data with newline
     */
    writeln(data: string | Uint8Array, callback?: () => void): void;
    /** Resume following only actual user input, before a possibly synchronous PTY echo. */
    private prepareUserInput;
    /**
     * Paste text into terminal (triggers bracketed paste if supported)
     */
    paste(data: string): void;
    /**
     * Input data into terminal (as if typed by user)
     *
     * @param data - Data to input
     * @param wasUserInput - If true, triggers onData event (default: false for compat with some apps)
     */
    input(data: string, wasUserInput?: boolean): void;
    /**
     * Resize terminal
     */
    resize(cols: number, rows: number): void;
    /**
     * Clear terminal screen
     */
    clear(): void;
    /**
     * Perform a full terminal reset (RIS, like xterm.js `reset()`).
     *
     * Contract:
     * - The reset happens in place on the same WASM terminal handle, so every
     *   component keeps a valid reference (no freed or stale wrapper).
     * - Screen and scrollback are cleared, the primary screen is active, the
     *   cursor is at the home position and visible, and all terminal modes,
     *   charsets, tab stops, scroll region and keyboard protocol state return to
     *   their defaults. ghostty-web's default of grapheme clustering (mode 2027)
     *   is re-applied.
     * - Construction-time configuration is kept: theme colors, palette and
     *   scrollback limit, dimensions and all options.
     * - Host state is cleared: selection, viewport (scrolled back to the bottom,
     *   firing `onScroll` if it moved), hovered links, link cache and title.
     * - Any partially received escape sequence is discarded.
     */
    reset(): void;
    /**
     * Focus terminal input. The focused terminal draws its cursor in its
     * configured or DECSCUSR shape; regaining focus shows a blinking cursor at
     * once and restarts its blink period.
     */
    focus(): void;
    /**
     * Blur terminal (remove focus). Unfocused, the cursor is a steady hollow
     * block whatever its shape or blink setting.
     */
    blur(): void;
    /**
     * Load an addon
     */
    loadAddon(addon: ITerminalAddon): void;
    /* Excluded from this release type: syncSelectionViewport */
    /* Excluded from this release type: notifySearchSelection */
    /**
     * Get the selected text as a string
     */
    getSelection(): string;
    /**
     * Check if there's an active selection
     */
    hasSelection(): boolean;
    /**
     * Clear the current selection
     */
    clearSelection(): void;
    /**
     * Copy the current selection to clipboard
     * @returns true if there was text to copy, false otherwise
     */
    copySelection(): boolean;
    /**
     * Select all text in the terminal
     */
    selectAll(): void;
    /**
     * Select text at specific column and row with length
     */
    select(column: number, row: number, length: number): void;
    /**
     * Select entire lines from start to end
     */
    selectLines(start: number, end: number): void;
    /**
     * Get selection position as buffer range
     */
    /**
     * Get the current viewport Y position.
     *
     * This is the number of lines scrolled back from the bottom of the
     * scrollback buffer. Logical positions are whole rows.
     */
    getViewportY(): number;
    getSelectionPosition(): IBufferRange | undefined;
    /**
     * Attach a custom keyboard event handler
     * Returns true to prevent default handling
     */
    attachCustomKeyEventHandler(customKeyEventHandler: (event: KeyboardEvent) => boolean): void;
    /**
     * Attach a custom wheel event handler (Phase 2)
     * Returns true to prevent default handling
     */
    attachCustomWheelEventHandler(customWheelEventHandler?: (event: WheelEvent) => boolean): void;
    /**
     * Register a custom link provider
     * Multiple providers can be registered to detect different types of links
     *
     * @example
     * ```typescript
     * term.registerLinkProvider({
     *   provideLinks(y, callback) {
     *     // Detect URLs, file paths, etc.
     *     callback(detectedLinks);
     *   }
     * });
     * ```
     */
    registerLinkProvider(provider: ILinkProvider): void;
    /**
     * Scroll viewport by a number of lines
     * @param amount Number of lines to scroll (positive = down, negative = up)
     */
    scrollLines(amount: number): void;
    scrollPages(amount: number): void;
    /** Navigate OSC 133 shell prompts relative to the top of the viewport. */
    scrollPrompts(count: number): void;
    scrollToTop(): void;
    scrollToBottom(): void;
    /**
     * Scroll viewport to a specific line in the buffer
     * @param line Line number (0 = top of scrollback, scrollbackLength = bottom)
     */
    scrollToLine(line: number): void;
    /**
     * Dispose terminal and clean up resources
     */
    dispose(): void;
    /**
     * Stop every timer and animation frame owned by the terminal (idempotent).
     */
    private stopTimersAndAnimations;
    private activeElement;
    /** Keep `beforeinput` on the contenteditable container from editing it. */
    private handleContainerBeforeInput;
    /** Focus the hidden textarea on canvas mousedown/touchend. */
    private handleCanvasPointerFocus;
    /** Put the focused container's caret in the composition sink. */
    private handleContainerFocus;
    /**
     * A press on the container itself (its padding, not a child) would put the
     * caret at the press point, outside the composition sink, where an IME
     * inserts its text into the container's layout. Focus it with the caret in
     * the sink instead, whether or not it already has focus.
     */
    private handleContainerPress;
    private placeContainerCaret;
    /** Drop committed composition text from the sink, keeping the caret there. */
    private clearCompositionSink;
    /**
     * Show the IME composition at the cursor (null removes it). Display only:
     * nothing reaches the terminal or the application until the IME commits.
     * Like typing, starting, changing or ending one clears the selection
     * (src/Surface.zig:2717-2726 @58deb5f).
     */
    private showPreedit;
    /**
     * Cancel the render loop
     */
    private cancelRenderLoop;
    /** Immediate paints and scheduled frames share one set of visual deadlines. */
    private render;
    /**
     * The renderer remeasures its device-pixel cell when the devicePixelRatio
     * changes, while painting. The native cell size and onFontMetricsChange
     * follow in a microtask, outside the paint: listeners may refit (resize)
     * without reentering it, and a refit at the new size changes no cell, so
     * it cannot queue another sync. The event fires for a new device-pixel cell
     * even when its CSS size is unchanged (1x to 2x), so hosts can update the
     * PTY's pixel size.
     *
     * A new device-pixel cell re-applies the size natively, which ends a
     * synchronized-output hold like any resize. The paint that remeasured drew
     * the held frame, so wake for a live one instead of leaving the held frame
     * up until the hold timeout. A new ratio with the same device cell leaves
     * the hold alone.
     */
    private queueCellSync;
    /**
     * Keep the input elements on the cursor cell: the browser anchors IME
     * composition and candidate windows to the focused editable element. The
     * cell is where the painted frame shows the cursor and places the preedit,
     * so a synchronized-output hold keeps it on the held cursor. While scrolled
     * back the cursor's row is below the viewport, so the bottom row stands in
     * for it. Both stay inside the canvas so they never change the container's
     * layout.
     */
    private syncInputPosition;
    /**
     * Paints happen inside writes, frames, resizes and resets, so listeners run
     * in a microtask instead: they may write, resize or dispose without
     * reentering half-updated state, and a paint they cause is a new event.
     */
    private queueRenderEvent;
    private startRenderLoop;
    /**
     * Get a line from native WASM scrollback buffer
     * Implements IScrollbackProvider
     */
    getScrollbackLine(offset: number): GhosttyCell[] | null;
    /**
     * Get scrollback length from native WASM
     * Implements IScrollbackProvider
     */
    getScrollbackLength(): number;
    /** Cluster lookup paired with getScrollbackLine for renderer history rows. */
    getScrollbackGraphemeString(offset: number, col: number): string;
    /**
     * Clean up components (called on dispose or error)
     */
    private cleanupComponents;
    /**
     * Assert terminal is open (throw if not)
     */
    private assertOpen;
    /** Handle link hover motion, throttled independently from document-level scrollbar dragging. */
    private handleMouseMove;
    /** Link providers address the live buffer. Never hit-test a held presentation. */
    private linkPosition;
    private linkFrameIsCurrent;
    private processMouseMove;
    /**
     * Handle mouse leave to clear link hover
     */
    private handleMouseLeave;
    /**
     * Handle mouse click for link activation
     */
    private handleClick;
    /**
     * Handle wheel events for scrolling (Phase 2)
     */
    private handleWheel;
    private processTerminalResponses;
    /**
     * Query terminal mode state
     *
     * @param mode Mode number (e.g., 2004 for bracketed paste)
     * @param isAnsi True for ANSI modes, false for DEC modes (default: false)
     * @returns true if mode is enabled
     */
    getMode(mode: number, isAnsi?: boolean): boolean;
    /**
     * Check if bracketed paste mode is enabled
     */
    hasBracketedPaste(): boolean;
    /**
     * Check if focus event reporting is enabled
     */
    hasFocusEvents(): boolean;
    /**
     * Check if mouse tracking is enabled
     */
    hasMouseTracking(): boolean;
}

/**
 * Opaque terminal pointer (WASM memory address)
 */
export declare type TerminalHandle = number;

declare type TerminalReport = {
    type: 'program-status';
    data: ProgramStatus;
} | {
    type: 'progress';
    data: ProgressReport;
} | {
    type: 'resize-request';
    data: WindowResizeRequest;
};

/**
 * Underline variants, numbered like upstream GhosttySgrUnderline.
 */
export declare enum UnderlineStyle {
    NONE = 0,
    SINGLE = 1,
    DOUBLE = 2,
    CURLY = 3,
    DOTTED = 4,
    DASHED = 5
}

/** Detects plain text URLs across soft wraps, but not across shell prompt boundaries. */
export declare class UrlRegexProvider implements ILinkProvider {
    private terminal;
    /**
     * A bracketed IPv6 host may only directly follow the scheme. Word characters
     * are Unicode-aware, like `\w` in Ghostty's native matcher (src/config/url.zig).
     * This supports internationalized URLs but also includes adjacent prose when
     * there is no separator. Use OSC 8 to specify an exact destination.
     */
    private static readonly URL_REGEX;
    /** A closing `]` can only end an IPv6 host, so keep it. */
    private static readonly TRAILING_PUNCTUATION;
    /** Text a URL may continue through: every URL_REGEX continuation character. */
    private static readonly URL_RUN;
    constructor(terminal: ITerminalForUrlProvider);
    /** Provide all regex-detected URLs that touch the given row. */
    provideLinks(y: number, callback: (links: ILink[] | undefined) => void): void;
    dispose(): void;
}

/** Parser stops accepted by writeUntil(). A stop may reach multiple boundaries. */
export declare type VTBoundary = 'ground' | 'apc-start' | 'apc-end' | 'dcs-start' | 'dcs-end' | 'osc-start' | 'osc-end';

export declare interface VTWriteResult {
    /** Input bytes consumed, including the stopping byte. Can be zero at ground. */
    consumed: number;
    /** Empty if the input ended before a requested stop. */
    reached: VTBoundary[];
    /** If a byte ends one string and opens another, this identifies the one that ended. */
    kind?: 'apc' | 'dcs' | 'osc';
    introducer?: 'esc' | 'c1';
    end?: 'st_esc' | 'st_c1' | 'cancelled' | 'aborted' | 'bel';
    byte?: number;
}

/** CSI 8;rows;cols t. A zero dimension means keep its current value. */
export declare interface WindowResizeRequest {
    rows: number;
    cols: number;
}

export { }
