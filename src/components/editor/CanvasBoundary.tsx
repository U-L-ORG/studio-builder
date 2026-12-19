"use client";

import { Component, type ReactNode } from "react";
import { useEditor } from "@/store/editor";

/**
 * Keeps the rest of the editor working when a block can't be drawn (a bad prop, a broken saved tree).
 * Panels stay usable, so the block can be fixed or deleted from Layers, or the change undone.
 */
export class CanvasBoundary extends Component<{ pageId: string; children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error("Canvas failed to draw", error);
  }

  componentDidUpdate(prev: { pageId: string }) {
    // Opening another page starts over.
    if (prev.pageId !== this.props.pageId && this.state.error) this.setState({ error: null });
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const canUndo = useEditor.getState().past.length > 0;
    return (
      <div className="sb-canvas-error" role="alert">
        <div className="sb-auth-card">
          <h1>This page couldn&apos;t be drawn</h1>
          <p className="sb-hint">
            A block on it has something the canvas can&apos;t show. Your other panels still work: undo the last change, or find the block in Layers and
            delete it, then try again.
          </p>
          <p className="sb-hint sb-canvas-error-detail">{error.message}</p>
          <div style={{ display: "flex", gap: 8 }}>
            {canUndo && (
              <button
                className="sb-btn"
                onClick={() => {
                  useEditor.getState().undo();
                  this.setState({ error: null });
                }}
              >
                Undo last change
              </button>
            )}
            <button className="sb-btn" onClick={() => this.setState({ error: null })}>
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }
}
