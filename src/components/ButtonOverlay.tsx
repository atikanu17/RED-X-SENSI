import React, { useEffect, useRef, useState } from 'react';
import { Lock, MoveDiagonal2, Unlock } from 'lucide-react';
import type { FireButtonOverlayConfig } from '../types';
import { ButtonCenterGlyph } from './ButtonCenterGlyph';

interface ButtonOverlayProps {
  config: FireButtonOverlayConfig;
  onResize: (nextSize: number) => void;
  onToggleLock: () => void;
}

export const ButtonOverlay: React.FC<ButtonOverlayProps> = ({
  config,
  onResize,
  onToggleLock,
}) => {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [lockPos, setLockPos] = useState({ x: 0, y: 0 });
  const initRef = useRef(false);

  const ringDragRef = useRef<{
    mode: 'none' | 'move' | 'resize';
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    originSize: number;
  }>({
    mode: 'none',
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    originSize: config.size,
  });

  const lockDragRef = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  useEffect(() => {
    if (!initRef.current) {
      initRef.current = true;
      const startRingX = Math.max(24, window.innerWidth - config.size - 84);
      const startRingY = Math.max(120, window.innerHeight - config.size - 104);
      setPos({ x: startRingX, y: startRingY });
      setLockPos({
        x: Math.max(16, startRingX - 58),
        y: Math.max(88, startRingY - 46),
      });
    }
  }, [config.size]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      // Handle Fire Button Ring drag / resize only when unlocked
      const state = ringDragRef.current;
      if (state.mode !== 'none' && !config.locked) {
        const dx = e.clientX - state.startX;
        const dy = e.clientY - state.startY;
        if (state.mode === 'move') {
          const maxX = Math.max(0, window.innerWidth - config.size);
          const maxY = Math.max(0, window.innerHeight - config.size);
          setPos({
            x: Math.min(Math.max(0, state.originX + dx), maxX),
            y: Math.min(Math.max(0, state.originY + dy), maxY),
          });
        } else if (state.mode === 'resize') {
          const delta = Math.max(dx, dy);
          const next = Math.min(240, Math.max(68, Math.round(state.originSize + delta)));
          onResize(next);
        }
      }

      // Handle independent movable Lock control drag (works even while ring is locked!)
      const lState = lockDragRef.current;
      if (lState.dragging) {
        const dx = e.clientX - lState.startX;
        const dy = e.clientY - lState.startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          lState.moved = true;
        }
        const maxX = Math.max(8, window.innerWidth - 112);
        const maxY = Math.max(8, window.innerHeight - 52);
        setLockPos({
          x: Math.min(Math.max(8, lState.originX + dx), maxX),
          y: Math.min(Math.max(8, lState.originY + dy), maxY),
        });
      }
    };

    const onUp = () => {
      ringDragRef.current.mode = 'none';
      lockDragRef.current.dragging = false;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [config.size, config.locked, onResize]);

  if (!config.enabled) return null;

  const { style, centerIcon = 'cross', color, size, opacity, locked } = config;

  return (
    <>
      {/* Fire Button Ring Circle (freezes in place & ignores touches when locked) */}
      <div
        className={`fixed top-0 left-0 z-[74] touch-none select-none ${
          locked ? 'pointer-events-none' : 'cursor-grab active:cursor-grabbing'
        }`}
        style={{
          width: size,
          height: size,
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        }}
        onPointerDown={(e) => {
          if (locked) return;
          ringDragRef.current = {
            mode: 'move',
            startX: e.clientX,
            startY: e.clientY,
            originX: pos.x,
            originY: pos.y,
            originSize: size,
          };
        }}
        aria-label="Fire button overlay ring"
      >
        <div
          className="w-full h-full rounded-full relative flex items-center justify-center"
          style={{
            opacity,
            border:
              style === 'dashed-ring'
                ? `3px dashed ${color}`
                : style === 'tinted-dot'
                ? `2px solid ${color}`
                : `3px solid ${color}`,
            backgroundColor: style === 'tinted-dot' ? `${color}30` : `${color}1a`,
            boxShadow: `0 0 24px -6px ${color}`,
          }}
        >
          {style === 'cross-circle' && (
            <>
              <span
                className="absolute inset-x-0 h-[2px] pointer-events-none"
                style={{ backgroundColor: color, opacity: 0.75 }}
              />
              <span
                className="absolute inset-y-0 w-[2px] pointer-events-none"
                style={{ backgroundColor: color, opacity: 0.75 }}
              />
            </>
          )}

          <div className="pointer-events-none flex items-center justify-center">
            <ButtonCenterGlyph
              icon={centerIcon}
              color={color}
              size={Math.max(18, Math.round(size * 0.28))}
            />
          </div>
        </div>

        {/* Hide resize handle while locked so size cannot shift accidentally */}
        {!locked && (
          <button
            type="button"
            aria-label="Resize fire button overlay"
            onPointerDown={(e) => {
              e.stopPropagation();
              ringDragRef.current = {
                mode: 'resize',
                startX: e.clientX,
                startY: e.clientY,
                originX: pos.x,
                originY: pos.y,
                originSize: size,
              };
            }}
            className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full flex items-center justify-center text-[#09090B] shadow-lg cursor-nwse-resize"
            style={{ backgroundColor: color }}
          >
            <MoveDiagonal2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Independent Movable Lock / Unlock Control (can be dragged anywhere on screen) */}
      <button
        type="button"
        onPointerDown={(e) => {
          lockDragRef.current = {
            dragging: true,
            moved: false,
            startX: e.clientX,
            startY: e.clientY,
            originX: lockPos.x,
            originY: lockPos.y,
          };
        }}
        onClick={() => {
          if (!lockDragRef.current.moved) {
            onToggleLock();
          }
        }}
        aria-label={locked ? 'Unlock fire button ring' : 'Lock fire button ring'}
        className={`fixed top-0 left-0 z-[78] touch-none select-none cursor-grab active:cursor-grabbing inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border backdrop-blur-md shadow-[0_10px_28px_-8px_rgba(0,0,0,0.85)] transition-colors ${
          locked
            ? 'bg-rose-600/95 border-rose-300 text-white shadow-[0_0_20px_-4px_rgba(225,29,72,0.85)]'
            : 'bg-[#121013]/92 border-rose-500/60 text-zinc-100 hover:border-rose-400'
        }`}
        style={{
          transform: `translate3d(${lockPos.x}px, ${lockPos.y}px, 0)`,
        }}
      >
        {locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5 text-rose-400" />}
        <span>{locked ? 'Locked' : 'Lock'}</span>
      </button>
    </>
  );
};
