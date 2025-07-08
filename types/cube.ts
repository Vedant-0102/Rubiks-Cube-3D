export interface CubeState {
  front: string[][]
  back: string[][]
  right: string[][]
  left: string[][]
  top: string[][]
  bottom: string[][]
}

export interface Move {
  face: string
  clockwise: boolean
  timestamp: number
}

export type ColorBlindType = "normal" | "protanopia" | "deuteranopia"
