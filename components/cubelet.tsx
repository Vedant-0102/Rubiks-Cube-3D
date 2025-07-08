"use client"

import { useRef } from "react"
import type { Mesh } from "three"

interface CubeletProps {
  position: [number, number, number]
  colors: {
    front: string | null
    back: string | null
    right: string | null
    left: string | null
    top: string | null
    bottom: string | null
  }
}

export function Cubelet({ position, colors }: CubeletProps) {
  const meshRef = useRef<Mesh>(null)

  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[0.95, 0.95, 0.95]} />

      {/* Create materials for each face */}
      {[
        colors.right, // +X (right)
        colors.left, // -X (left)
        colors.top, // +Y (top)
        colors.bottom, // -Y (bottom)
        colors.front, // +Z (front)
        colors.back, // -Z (back)
      ].map((color, index) => (
        <meshLambertMaterial
          key={index}
          attach={`material-${index}`}
          color={color || "#1a1a1a"}
          transparent={!color}
          opacity={color ? 1 : 0.1}
        />
      ))}
    </mesh>
  )
}
