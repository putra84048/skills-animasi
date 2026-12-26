import { createContext } from "react";

/**
 * The key light on one figure, as RichFigure works it out from the frame's real light: the
 * same choice between the point source and the sky that its shader makes, measured from the
 * head. Character reads it to draw a two-tone cel form shadow on the side away from that light,
 * so the drawn shading and the shader's light always agree.
 *
 * Outside a RichFigure there is no key, and Character keeps its old pool-driven shade.
 */
export type FigureKey = {
  /** Toward the light, in the figure's own axes: x along the drawing's right, y up, z toward the lens. Unit length. */
  readonly dir: readonly [number, number, number];
  /** 0 flat ambient light, no form shadow. 1 a hard key, full form shadow. */
  readonly strength: number;
};

export const FigureKeyContext = createContext<FigureKey | null>(null);
