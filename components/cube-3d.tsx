"use client"

import { useRef } from "react"
import type { Group } from "three"
import { Cubelet } from "./cubelet"
import type { CubeState } from "../types/cube"

interface Cube3DProps {
  cubeState: CubeState
  onFaceRotation: (face: string, clockwise?: boolean) => void
  isAnimating: boolean
  colorBlindType: "normal" | "protanopia" | "deuteranopia"
}

export function Cube3D({ cubeState, onFaceRotation, isAnimating, colorBlindType }: Cube3DProps) {
  const groupRef = useRef<Group>(null)

  // Create 27 cubelets (3x3x3)
  const cubelets = []
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        // Skip the center cubelet (not visible)
        if (x === 0 && y === 0 && z === 0) continue

        cubelets.push({
          position: [x, y, z] as [number, number, number],
          key: `${x}-${y}-${z}`,
          colors: getCubeletColors(x, y, z, cubeState, colorBlindType),
        })
      }
    }
  }

  return (
    <group ref={groupRef}>
      {cubelets.map(({ position, key, colors }) => (
        <Cubelet key={key} position={position} colors={colors} />
      ))}
    </group>
  )
}

function getCubeletColors(
  x: number,
  y: number,
  z: number,
  cubeState: CubeState,
  colorBlindType: "normal" | "protanopia" | "deuteranopia",
) {
  const colors = {
    front: null as string | null,
    back: null as string | null,
    right: null as string | null,
    left: null as string | null,
    top: null as string | null,
    bottom: null as string | null,
  }

  // Map cube positions to face colors
  if (z === 1) colors.front = getCubeColor(cubeState.front, x + 1, -y + 1, colorBlindType)
  if (z === -1) colors.back = getCubeColor(cubeState.back, -x + 1, -y + 1, colorBlindType)
  if (x === 1) colors.right = getCubeColor(cubeState.right, -z + 1, -y + 1, colorBlindType)
  if (x === -1) colors.left = getCubeColor(cubeState.left, z + 1, -y + 1, colorBlindType)
  if (y === 1) colors.top = getCubeColor(cubeState.top, x + 1, z + 1, colorBlindType)
  if (y === -1) colors.bottom = getCubeColor(cubeState.bottom, x + 1, -z + 1, colorBlindType)

  return colors
}

function getCubeColor(
  face: string[][],
  x: number,
  y: number,
  colorBlindType: "normal" | "protanopia" | "deuteranopia",
): string {
  const normalColorMap: { [key: string]: string } = {
    W: "#FFFFFF", // White
    Y: "#FFD500", // Yellow
    R: "#C41E3A", // Red
    O: "#FF8C00", // Lighter Orange (was #FF5800)
    B: "#0051BA", // Blue
    G: "#009E60", // Green
  }

  // Optimized for Protanopia (red-blind)
  const protanopiaColorMap: { [key: string]: string } = {
    W: "#ffffff", // Pure white
    Y: "#ffeb3b", // Bright yellow
    R: "#654321", // Dark brown (replaces red)
    O: "#ff8c00", // Dark orange (very distinct from brown)
    B: "#000080", // Navy blue
    G: "#008080", // Teal (blue-green, safe)
  }

  // Optimized for Deuteranopia (green-blind)
  const deuteranopiaColorMap: { [key: string]: string } = {
    W: "#ffffff", // Pure white
    Y: "#ffd700", // Gold yellow
    R: "#8b0000", // Dark red
    O: "#daa520", // Goldenrod (yellow-brown)
    B: "#191970", // Midnight blue
    G: "#4682b4", // Steel blue (blue-tinted, safe alternative)
  }

  let colorMap
  switch (colorBlindType) {
    case "protanopia":
      colorMap = protanopiaColorMap
      break
    case "deuteranopia":
      colorMap = deuteranopiaColorMap
      break
    default:
      colorMap = normalColorMap
  }

  return colorMap[face[y][x]] || "#333333"
}
