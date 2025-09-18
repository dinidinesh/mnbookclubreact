// src/components/StarRating.jsx
import React, { useMemo, useState, useId } from "react";

/**
 * Props:
 * - value: number | null (1..max), current rating
 * - onChange: (next: number|null) => void
 * - max?: number (default 5)
 * - size?: number px (default 28)
 * - readOnly?: boolean (default false)
 * - allowClear?: boolean (default true)  // click same star again to clear
 * - allowHalf?: boolean (default false)  // hover/click allows .5 steps
 * - label?: string (default 'Rating')
 */
export default function StarRating({
                                       value,
                                       onChange,
                                       max = 5,
                                       size = 28,
                                       readOnly = false,
                                       allowClear = true,
                                       allowHalf = false,
                                       label = "Rating",
                                   }) {
    const [hover, setHover] = useState(null); // number | null (can be x.5 if allowHalf)
    const [hoverStarIndex, setHoverStarIndex] = useState(null); // which star we're over
    const uid = useId();

    const displayed = hover ?? value ?? 0;

    const starStyle = {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        cursor: readOnly ? "default" : "pointer",
        transition: "transform .05s ease",
    };

    const containerStyle = {
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        userSelect: "none",
    };

    const hidden = {
        position: "absolute",
        width: 1,
        height: 1,
        padding: 0,
        margin: -1,
        overflow: "hidden",
        clip: "rect(0,0,0,0)",
        whiteSpace: "nowrap",
        border: 0,
    };

    // Colors via CSS variables w/ fallbacks (works in light/dark)
    const colorOn = "var(--star-on, #f59e0b)";      // amber-500
    const colorOff = "var(--star-off, #cbd5e1)";    // slate-300
    const stroke = "var(--star-stroke, currentColor)";

    // Star SVG path (24x24 viewport)
    const Star = ({ filled = 1 }) => {
        // filled: 1 = full, 0.5 = half, 0 = empty
        if (filled >= 1) {
            return (
                <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
                    <path
                        d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.402 8.169L12 18.896l-7.336 3.87 1.402-8.169L.132 9.21l8.2-1.192z"
                        fill={colorOn}
                        stroke={stroke}
                        strokeWidth="1"
                    />
                </svg>
            );
        }
        if (filled <= 0) {
            return (
                <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
                    <path
                        d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.402 8.169L12 18.896l-7.336 3.87 1.402-8.169L.132 9.21l8.2-1.192z"
                        fill="none"
                        stroke={colorOff}
                        strokeWidth="1.25"
                    />
                </svg>
            );
        }
        // Half (or partial) star via clipPath
        const clipId = `${uid}-clip-${Math.round(filled * 100)}`;
        return (
            <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
                <defs>
                    <clipPath id={clipId}>
                        <rect x="0" y="0" width={24 * filled} height="24" />
                    </clipPath>
                </defs>
                {/* base outline */}
                <path
                    d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.402 8.169L12 18.896l-7.336 3.87 1.402-8.169L.132 9.21l8.2-1.192z"
                    fill="none"
                    stroke={colorOff}
                    strokeWidth="1.25"
                />
                {/* clipped fill */}
                <path
                    d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.402 8.169L12 18.896l-7.336 3.87 1.402-8.169L.132 9.21l8.2-1.192z"
                    fill={colorOn}
                    stroke={stroke}
                    strokeWidth="1"
                    clipPath={`url(#${clipId})`}
                />
            </svg>
        );
    };

    const getFillForStar = (index) => {
        // index: 1..max
        const diff = displayed - index;
        if (diff >= 0) return 1; // full
        if (allowHalf && diff > -1) {
            // displayed is between index-1 and index
            const fraction = displayed - (index - 1); // 0..1
            // snap to .5 steps for nicer UX
            return fraction >= 0.75 ? 1 : fraction >= 0.25 ? 0.5 : 0;
        }
        return 0;
    };

    const commitChange = (next) => {
        if (readOnly) return;
        if (allowClear && (value ?? 0) === next) {
            onChange?.(null);
        } else {
            onChange?.(next);
        }
    };

    const handleMouseMove = (e, index) => {
        if (!allowHalf || readOnly) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width; // 0..1
        const half = x <= 0.5 ? 0.5 : 1;
        setHover(index - 1 + half);
        setHoverStarIndex(index);
    };

    const handleMouseLeave = () => {
        setHover(null);
        setHoverStarIndex(null);
    };

    const onKeyDown = (e) => {
        if (readOnly) return;
        const curr = value ?? 0;
        if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            const step = allowHalf ? 0.5 : 1;
            const next = Math.min(max, curr + step || 1);
            onChange?.(next);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            const step = allowHalf ? 0.5 : 1;
            const next = Math.max(allowClear ? 0 : 1, curr - step);
            onChange?.(next === 0 ? null : next);
        } else if (e.key === "Home") {
            e.preventDefault();
            onChange?.(allowClear ? null : 1);
        } else if (e.key === "End") {
            e.preventDefault();
            onChange?.(max);
        } else if ((e.key === " " || e.key === "Enter") && hover) {
            e.preventDefault();
            onChange?.(hover);
        }
    };

    const stars = useMemo(() => Array.from({ length: max }, (_, i) => i + 1), [max]);

    return (
        <div style={containerStyle}>
            {/* Accessible slider semantics without radios */}
            <div
                role="slider"
                aria-label={label}
                aria-valuemin={allowClear ? 0 : 1}
                aria-valuemax={max}
                aria-valuenow={value ?? 0}
                aria-valuetext={value ? `${value} out of ${max}` : "No rating"}
                tabIndex={readOnly ? -1 : 0}
                onKeyDown={onKeyDown}
                onBlur={handleMouseLeave}
                style={{ display: "inline-flex", gap: 6 }}
            >
                {stars.map((n) => (
                    <span
                        key={n}
                        style={starStyle}
                        onMouseMove={(e) => handleMouseMove(e, n)}
                        onMouseLeave={handleMouseLeave}
                        onClick={() => commitChange(allowHalf && hoverStarIndex === n ? hover : n)}
                        title={`${n} star${n > 1 ? "s" : ""}`}
                    >
            <Star filled={getFillForStar(n)} />
          </span>
                ))}
            </div>

            {/* Clear button (optional) */}
            {allowClear && !readOnly && (
                <button
                    type="button"
                    onClick={() => onChange?.(null)}
                    style={{
                        border: "none",
                        background: "transparent",
                        textDecoration: "underline",
                        fontSize: 13,
                        cursor: "pointer",
                        padding: 0,
                        color: "var(--star-clear, #475569)",
                    }}
                    aria-label="Clear rating"
                >
                    Clear
                </button>
            )}
        </div>
    );
}
