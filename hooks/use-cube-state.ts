"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import type { CubeState, Move } from "../types/cube"

const SOLVED_STATE: CubeState = {
  front: [
    ["R", "R", "R"],
    ["R", "R", "R"],
    ["R", "R", "R"],
  ],
  back: [
    ["O", "O", "O"],
    ["O", "O", "O"],
    ["O", "O", "O"],
  ],
  right: [
    ["B", "B", "B"],
    ["B", "B", "B"],
    ["B", "B", "B"],
  ],
  left: [
    ["G", "G", "G"],
    ["G", "G", "G"],
    ["G", "G", "G"],
  ],
  top: [
    ["W", "W", "W"],
    ["W", "W", "W"],
    ["W", "W", "W"],
  ],
  bottom: [
    ["Y", "Y", "Y"],
    ["Y", "Y", "Y"],
    ["Y", "Y", "Y"],
  ],
}

function applyMove(
  state: CubeState,
  moves: { move: Move; phase: string }[],
  face: string,
  clockwise: boolean,
  phase: string,
) {
  const move: Move = { face, clockwise, timestamp: Date.now() }
  moves.push({ move, phase })
  performMove(state, face, clockwise)
}

function applyAlgorithm(state: CubeState, moves: { move: Move; phase: string }[], algorithm: string[], phase: string) {
  algorithm.forEach((move) => {
    const [face, direction] = move.split("")
    const clockwise = direction === "U" || direction === "R" || direction === "F" || direction === "L"
    applyMove(state, moves, face, clockwise, phase)
  })
}

export function useCubeState() {
  const [cubeState, setCubeState] = useState<CubeState>(SOLVED_STATE)
  const [moveHistory, setMoveHistory] = useState<Move[]>([])
  const [currentMoveIndex, setCurrentMoveIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [isSolving, setIsSolving] = useState(false)
  const [currentSolveStep, setCurrentSolveStep] = useState(0)
  const [totalSolveSteps, setTotalSolveSteps] = useState(0)
  const [solveSpeed, setSolveSpeed] = useState(150)
  const [isPaused, setIsPaused] = useState(false)
  const [currentSolvePhase, setCurrentSolvePhase] = useState("")

  // Use refs to track current values in the solving loop
  const isPausedRef = useRef(false)
  const solveSpeedRef = useRef(150)
  const solvingTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Update refs when state changes
  useEffect(() => {
    isPausedRef.current = isPaused
  }, [isPaused])

  useEffect(() => {
    solveSpeedRef.current = solveSpeed
  }, [solveSpeed])

  const rotateFace = useCallback(
    (face: string, clockwise = true) => {
      setIsAnimating(true)

      const move: Move = { face, clockwise, timestamp: Date.now() }

      setCubeState((prevState) => {
        const newState = JSON.parse(JSON.stringify(prevState))
        performMove(newState, face, clockwise)
        return newState
      })

      setMoveHistory((prev) => [...prev.slice(0, currentMoveIndex), move])
      setCurrentMoveIndex((prev) => prev + 1)

      setTimeout(() => setIsAnimating(false), 300)
    },
    [currentMoveIndex],
  )

  const scrambleCube = useCallback(() => {
    setIsAnimating(true)
    const moves = ["U", "D", "F", "B", "L", "R"]
    const scrambleMoves: Move[] = []

    for (let i = 0; i < 20; i++) {
      const face = moves[Math.floor(Math.random() * moves.length)]
      const clockwise = Math.random() > 0.5
      scrambleMoves.push({
        face,
        clockwise,
        timestamp: Date.now() + i,
      })
    }

    setCubeState((prevState) => {
      const newState = JSON.parse(JSON.stringify(prevState))
      scrambleMoves.forEach((move) => {
        performMove(newState, move.face, move.clockwise)
      })
      return newState
    })

    setMoveHistory(scrambleMoves)
    setCurrentMoveIndex(scrambleMoves.length)

    setTimeout(() => setIsAnimating(false), 1000)
  }, [])

  const resetCube = useCallback(() => {
    if (solvingTimeoutRef.current) {
      clearTimeout(solvingTimeoutRef.current)
      solvingTimeoutRef.current = null
    }

    setIsAnimating(true)
    setIsSolving(false)
    setIsPaused(false)
    setCurrentSolveStep(0)
    setCurrentSolvePhase("")
    setCubeState(SOLVED_STATE)
    setMoveHistory([])
    setCurrentMoveIndex(0)
    setTimeout(() => setIsAnimating(false), 300)
  }, [])

  const undoMove = useCallback(() => {
    if (currentMoveIndex > 0) {
      setIsAnimating(true)
      const moveToUndo = moveHistory[currentMoveIndex - 1]

      setCubeState((prevState) => {
        const newState = JSON.parse(JSON.stringify(prevState))
        performMove(newState, moveToUndo.face, !moveToUndo.clockwise)
        return newState
      })

      setCurrentMoveIndex((prev) => prev - 1)
      setTimeout(() => setIsAnimating(false), 300)
    }
  }, [moveHistory, currentMoveIndex])

  const redoMove = useCallback(() => {
    if (currentMoveIndex < moveHistory.length) {
      setIsAnimating(true)
      const moveToRedo = moveHistory[currentMoveIndex]

      setCubeState((prevState) => {
        const newState = JSON.parse(JSON.stringify(prevState))
        performMove(newState, moveToRedo.face, moveToRedo.clockwise)
        return newState
      })

      setCurrentMoveIndex((prev) => prev + 1)
      setTimeout(() => setIsAnimating(false), 300)
    }
  }, [moveHistory, currentMoveIndex])

  const pauseSolving = useCallback(() => {
    setIsPaused(true)
  }, [])

  const resumeSolving = useCallback(() => {
    setIsPaused(false)
  }, [])

  const stopSolving = useCallback(() => {
    if (solvingTimeoutRef.current) {
      clearTimeout(solvingTimeoutRef.current)
      solvingTimeoutRef.current = null
    }
    setIsSolving(false)
    setIsPaused(false)
    setIsAnimating(false)
    setCurrentSolveStep(0)
    setTotalSolveSteps(0)
    setCurrentSolvePhase("")
  }, [])

  const solveCube = useCallback(() => {
    if (isSolved(cubeState)) {
      console.log("✅ Cube is already solved!")
      return
    }

    // Generate reverse moves from move history
    const reverseMoves = moveHistory.slice(0, currentMoveIndex).reverse().map((move) => ({
      move: {
        face: move.face,
        clockwise: !move.clockwise,
        timestamp: Date.now(),
      },
      phase: "Reverse scramble"
    }))

    if (reverseMoves.length === 0) {
      console.log("❌ No moves to reverse")
      return
    }

    setIsSolving(true)
    setCurrentSolveStep(0)
    setTotalSolveSteps(reverseMoves.length)
    setIsAnimating(true)
    setIsPaused(false)

    executeSolveMoves(reverseMoves)
  }, [cubeState, moveHistory, currentMoveIndex])

  const executeSolveMoves = useCallback((moves: { move: Move; phase: string }[]) => {
    const executeMoves = (moveList: { move: Move; phase: string }[], index: number) => {
      if (index >= moveList.length) {
        setIsSolving(false)
        setIsAnimating(false)
        setCurrentSolveStep(0)
        setTotalSolveSteps(0)
        setIsPaused(false)
        setCurrentSolvePhase("")

        setCubeState((currentState) => {
          const actuallyIsSolved = isSolved(currentState)
          console.log(actuallyIsSolved ? "🎉 Cube successfully solved!" : "❌ Solve incomplete")
          return currentState
        })
        return
      }

      if (isPausedRef.current) {
        solvingTimeoutRef.current = setTimeout(() => {
          executeMoves(moveList, index)
        }, 100)
        return
      }

      const { move, phase } = moveList[index]
      setCurrentSolveStep(index + 1)
      setCurrentSolvePhase(phase)

      setCubeState((prevState) => {
        const newState = JSON.parse(JSON.stringify(prevState))
        performMove(newState, move.face, move.clockwise)
        return newState
      })

      setMoveHistory((prev) => [...prev, move])
      setCurrentMoveIndex((prev) => prev + 1)

      solvingTimeoutRef.current = setTimeout(() => {
        executeMoves(moveList, index + 1)
      }, solveSpeedRef.current)
    }

    executeMoves(moves, 0)
  }, [])

  const setSolvingSpeed = useCallback((speed: number) => {
    setSolveSpeed(speed)
  }, [])

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (isAnimating || isSolving) return

      const key = event.key.toLowerCase()
      const isShift = event.shiftKey

      const keyMap: { [key: string]: string } = {
        u: "U",
        d: "D",
        f: "F",
        b: "B",
        l: "L",
        r: "R",
      }

      if (keyMap[key]) {
        event.preventDefault()
        rotateFace(keyMap[key], !isShift)
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [rotateFace, isAnimating, isSolving])

  useEffect(() => {
    return () => {
      if (solvingTimeoutRef.current) {
        clearTimeout(solvingTimeoutRef.current)
      }
    }
  }, [])

  return {
    cubeState,
    moveHistory,
    currentMoveIndex,
    rotateFace,
    scrambleCube,
    resetCube,
    undoMove,
    redoMove,
    solveCube,
    isAnimating,
    isSolving,
    currentSolveStep,
    totalSolveSteps,
    solveSpeed,
    setSolvingSpeed,
    isPaused,
    pauseSolving,
    resumeSolving,
    stopSolving,
    currentSolvePhase,
  }
}

function generateLayerByLayerSolution(cubeState: CubeState): { move: Move; phase: string }[] {
  const moves: { move: Move; phase: string }[] = []
  const state = JSON.parse(JSON.stringify(cubeState)) as CubeState

  console.log("🎯 Starting layer-by-layer solve...")
  console.log("Initial state:", state)

  // Phase 1: White Cross
  console.log("🎯 Phase 1: Solving white cross...")
  solveWhiteCross(state, moves)
  console.log("After white cross:", isWhiteCrossComplete(state))

  // Phase 2: White Corners
  console.log("🎯 Phase 2: Solving white corners...")
  solveWhiteCorners(state, moves)
  console.log("After white corners:", isWhiteLayerComplete(state))

  // Phase 3: Middle Layer
  console.log("🎯 Phase 3: Solving middle layer...")
  solveMiddleLayer(state, moves)
  console.log("After middle layer:", isMiddleLayerComplete(state))

  // Phase 4: Yellow Cross
  console.log("🎯 Phase 4: Solving yellow cross...")
  solveYellowCross(state, moves)
  console.log("After yellow cross:", isYellowCrossComplete(state))

  // Phase 5: Yellow Corners
  console.log("🎯 Phase 5: Solving yellow corners...")
  solveYellowCorners(state, moves)
  console.log("After yellow corners:", isYellowFaceComplete(state))

  // Phase 6: Final Layer
  console.log("🎯 Phase 6: Final positioning...")
  finalPositioning(state, moves)
  console.log("Final state solved:", isSolved(state))

  return moves
}

function solveWhiteCross(state: CubeState, moves: { move: Move; phase: string }[]) {
  // Get white edges to top face
  for (let attempts = 0; attempts < 20; attempts++) {
    if (isWhiteCrossComplete(state)) break

    // Look for white edges and move them to top
    if (state.front[1][0] === "W") {
      applyMove(state, moves, "L", true, "Solving white cross")
      applyMove(state, moves, "U", true, "Solving white cross")
      applyMove(state, moves, "L", false, "Solving white cross")
    }
    if (state.front[1][2] === "W") {
      applyMove(state, moves, "R", false, "Solving white cross")
      applyMove(state, moves, "U", false, "Solving white cross")
      applyMove(state, moves, "R", true, "Solving white cross")
    }
    if (state.front[0][1] === "W") {
      applyMove(state, moves, "F", true, "Solving white cross")
      applyMove(state, moves, "U", true, "Solving white cross")
      applyMove(state, moves, "F", false, "Solving white cross")
    }
    if (state.front[2][1] === "W") {
      applyMove(state, moves, "F", false, "Solving white cross")
    }

    // Check other faces for white edges
    if (
      state.right[1][0] === "W" ||
      state.right[1][2] === "W" ||
      state.right[0][1] === "W" ||
      state.right[2][1] === "W"
    ) {
      applyMove(state, moves, "R", true, "Solving white cross")
      applyMove(state, moves, "U", true, "Solving white cross")
      applyMove(state, moves, "R", false, "Solving white cross")
    }

    // Rotate to try different positions
    applyMove(state, moves, "U", true, "Solving white cross")
  }
}

function solveWhiteCorners(state: CubeState, moves: { move: Move; phase: string }[]) {
  // Use R U R' U' algorithm to position white corners
  for (let attempts = 0; attempts < 32; attempts++) {
    if (isWhiteLayerComplete(state)) break

    // Apply right-hand algorithm
    applyMove(state, moves, "R", true, "Solving white corners")
    applyMove(state, moves, "U", true, "Solving white corners")
    applyMove(state, moves, "R", false, "Solving white corners")
    applyMove(state, moves, "U", false, "Solving white corners")

    // Rotate bottom to try different corners
    if (attempts % 4 === 3) {
      applyMove(state, moves, "D", true, "Solving white corners")
    }
    if (attempts % 8 === 7) {
      applyMove(state, moves, "U", true, "Solving white corners")
    }
  }
}

function solveMiddleLayer(state: CubeState, moves: { move: Move; phase: string }[]) {
  // Right-hand and left-hand algorithms for middle layer
  const rightAlg = ["U", "R", "U'", "R'", "U'", "F'", "U", "F"]
  const leftAlg = ["U'", "L'", "U", "L", "U", "F", "U'", "F'"]

  for (let attempts = 0; attempts < 24; attempts++) {
    if (isMiddleLayerComplete(state)) break

    if (attempts % 2 === 0) {
      applyAlgorithm(state, moves, rightAlg, "Solving middle layer")
    } else {
      applyAlgorithm(state, moves, leftAlg, "Solving middle layer")
    }

    applyMove(state, moves, "U", true, "Solving middle layer")
  }
}

function solveYellowCross(state: CubeState, moves: { move: Move; phase: string }[]) {
  // F R U R' U' F' algorithm for yellow cross
  const crossAlg = ["F", "R", "U", "R'", "U'", "F'"]

  for (let attempts = 0; attempts < 8; attempts++) {
    if (isYellowCrossComplete(state)) break

    applyAlgorithm(state, moves, crossAlg, "Solving yellow cross")
    applyMove(state, moves, "U", true, "Solving yellow cross")
  }
}

function solveYellowCorners(state: CubeState, moves: { move: Move; phase: string }[]) {
  // Sune algorithm: R U R' U R U2 R'
  const suneAlg = ["R", "U", "R'", "U", "R", "U", "U", "R'"]

  for (let attempts = 0; attempts < 16; attempts++) {
    if (isYellowFaceComplete(state)) break

    applyAlgorithm(state, moves, suneAlg, "Solving yellow corners")
    applyMove(state, moves, "U", true, "Solving yellow corners")
  }
}

function finalPositioning(state: CubeState, moves: { move: Move; phase: string }[]) {
  // T-perm and other PLL algorithms
  const tPerm = ["R", "U", "R'", "F'", "R", "F", "U", "F", "R", "U", "R'", "U'", "R'", "F", "R", "R", "U'", "R'"]
  const yPerm = ["R", "U'", "R'", "F", "R", "F'", "U", "F", "R", "U", "R'", "U'", "R'", "F'", "R"]

  for (let attempts = 0; attempts < 16; attempts++) {
    if (isSolved(state)) break

    if (attempts % 2 === 0) {
      applyAlgorithm(state, moves, tPerm, "Final positioning")
    } else {
      applyAlgorithm(state, moves, yPerm, "Final positioning")
    }

    applyMove(state, moves, "U", true, "Final positioning")
  }
}

// Fixed state checking functions
function isWhiteCrossComplete(state: CubeState): boolean {
  return state.top[0][1] === "W" && state.top[1][0] === "W" && state.top[1][2] === "W" && state.top[2][1] === "W"
}

function isWhiteLayerComplete(state: CubeState): boolean {
  // Check if entire top face is white
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (state.top[i][j] !== "W") return false
    }
  }
  return true
}

function isMiddleLayerComplete(state: CubeState): boolean {
  // Check middle row of each side face matches center
  const faces = [state.front, state.right, state.back, state.left]
  for (const face of faces) {
    const centerColor = face[1][1]
    if (face[1][0] !== centerColor || face[1][2] !== centerColor) {
      return false
    }
  }
  return true
}

function isYellowCrossComplete(state: CubeState): boolean {
  return (
    state.bottom[0][1] === "Y" && state.bottom[1][0] === "Y" && state.bottom[1][2] === "Y" && state.bottom[2][1] === "Y"
  )
}

function isYellowFaceComplete(state: CubeState): boolean {
  // Check if entire bottom face is yellow
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (state.bottom[i][j] !== "Y") return false
    }
  }
  return true
}

function isSolved(state: CubeState): boolean {
  const faces = ["front", "back", "right", "left", "top", "bottom"] as const

  for (const face of faces) {
    const faceArray = state[face]
    const centerColor = faceArray[1][1]

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (faceArray[i][j] !== centerColor) {
          return false
        }
      }
    }
  }
  return true
}

function performMove(state: CubeState, face: string, clockwise: boolean) {
  switch (face) {
    case "U":
      rotateTopFace(state, clockwise)
      break
    case "D":
      rotateBottomFace(state, clockwise)
      break
    case "F":
      rotateFrontFace(state, clockwise)
      break
    case "B":
      rotateBackFace(state, clockwise)
      break
    case "L":
      rotateLeftFace(state, clockwise)
      break
    case "R":
      rotateRightFace(state, clockwise)
      break
  }
}

function rotateFaceMatrix(face: string[][], clockwise: boolean) {
  if (clockwise) {
    return [
      [face[2][0], face[1][0], face[0][0]],
      [face[2][1], face[1][1], face[0][1]],
      [face[2][2], face[1][2], face[0][2]],
    ]
  } else {
    return [
      [face[0][2], face[1][2], face[2][2]],
      [face[0][1], face[1][1], face[2][1]],
      [face[0][0], face[1][0], face[2][0]],
    ]
  }
}

function rotateTopFace(state: CubeState, clockwise: boolean) {
  state.top = rotateFaceMatrix(state.top, clockwise)
  if (clockwise) {
    const temp = [...state.front[0]]
    state.front[0] = [...state.right[0]]
    state.right[0] = [...state.back[0]]
    state.back[0] = [...state.left[0]]
    state.left[0] = temp
  } else {
    const temp = [...state.front[0]]
    state.front[0] = [...state.left[0]]
    state.left[0] = [...state.back[0]]
    state.back[0] = [...state.right[0]]
    state.right[0] = temp
  }
}

function rotateBottomFace(state: CubeState, clockwise: boolean) {
  state.bottom = rotateFaceMatrix(state.bottom, clockwise)
  if (clockwise) {
    const temp = [...state.front[2]]
    state.front[2] = [...state.left[2]]
    state.left[2] = [...state.back[2]]
    state.back[2] = [...state.right[2]]
    state.right[2] = temp
  } else {
    const temp = [...state.front[2]]
    state.front[2] = [...state.right[2]]
    state.right[2] = [...state.back[2]]
    state.back[2] = [...state.left[2]]
    state.left[2] = temp
  }
}

function rotateFrontFace(state: CubeState, clockwise: boolean) {
  state.front = rotateFaceMatrix(state.front, clockwise)
  if (clockwise) {
    // Save the affected stickers
    const t0 = state.top[2][0], t1 = state.top[2][1], t2 = state.top[2][2];
    const r0 = state.right[0][0], r1 = state.right[1][0], r2 = state.right[2][0];
    const b0 = state.bottom[0][2], b1 = state.bottom[0][1], b2 = state.bottom[0][0];
    const l0 = state.left[2][2], l1 = state.left[1][2], l2 = state.left[0][2];
    // Move stickers
    state.top[2][0] = l0;
    state.top[2][1] = l1;
    state.top[2][2] = l2;
    state.right[0][0] = t2;
    state.right[1][0] = t1;
    state.right[2][0] = t0;
    state.bottom[0][2] = r0;
    state.bottom[0][1] = r1;
    state.bottom[0][0] = r2;
    state.left[2][2] = b2;
    state.left[1][2] = b1;
    state.left[0][2] = b0;
  } else {
    // Save the affected stickers
    const t0 = state.top[2][0], t1 = state.top[2][1], t2 = state.top[2][2];
    const r0 = state.right[0][0], r1 = state.right[1][0], r2 = state.right[2][0];
    const b0 = state.bottom[0][2], b1 = state.bottom[0][1], b2 = state.bottom[0][0];
    const l0 = state.left[2][2], l1 = state.left[1][2], l2 = state.left[0][2];
    // Move stickers
    state.top[2][0] = r2;
    state.top[2][1] = r1;
    state.top[2][2] = r0;
    state.right[0][0] = b0;
    state.right[1][0] = b1;
    state.right[2][0] = b2;
    state.bottom[0][2] = l2;
    state.bottom[0][1] = l1;
    state.bottom[0][0] = l0;
    state.left[2][2] = t0;
    state.left[1][2] = t1;
    state.left[0][2] = t2;
  }
}

function rotateBackFace(state: CubeState, clockwise: boolean) {
  state.back = rotateFaceMatrix(state.back, clockwise)
  if (clockwise) {
    // Save the affected stickers
    const t0 = state.top[0][0], t1 = state.top[0][1], t2 = state.top[0][2];
    const r0 = state.right[0][2], r1 = state.right[1][2], r2 = state.right[2][2];
    const b0 = state.bottom[2][2], b1 = state.bottom[2][1], b2 = state.bottom[2][0];
    const l0 = state.left[2][0], l1 = state.left[1][0], l2 = state.left[0][0];
    // Move stickers
    state.top[0][0] = r2;
    state.top[0][1] = r1;
    state.top[0][2] = r0;
    state.right[0][2] = b0;
    state.right[1][2] = b1;
    state.right[2][2] = b2;
    state.bottom[2][2] = l2;
    state.bottom[2][1] = l1;
    state.bottom[2][0] = l0;
    state.left[2][0] = t0;
    state.left[1][0] = t1;
    state.left[0][0] = t2;
  } else {
    // Save the affected stickers
    const t0 = state.top[0][0], t1 = state.top[0][1], t2 = state.top[0][2];
    const r0 = state.right[0][2], r1 = state.right[1][2], r2 = state.right[2][2];
    const b0 = state.bottom[2][2], b1 = state.bottom[2][1], b2 = state.bottom[2][0];
    const l0 = state.left[2][0], l1 = state.left[1][0], l2 = state.left[0][0];
    // Move stickers
    state.top[0][0] = l0;
    state.top[0][1] = l1;
    state.top[0][2] = l2;
    state.left[2][0] = b2;
    state.left[1][0] = b1;
    state.left[0][0] = b0;
    state.bottom[2][2] = r0;
    state.bottom[2][1] = r1;
    state.bottom[2][0] = r2;
    state.right[0][2] = t2;
    state.right[1][2] = t1;
    state.right[2][2] = t0;
  }
}

function rotateLeftFace(state: CubeState, clockwise: boolean) {
  state.left = rotateFaceMatrix(state.left, clockwise)
  if (clockwise) {
    const temp = [state.top[0][0], state.top[1][0], state.top[2][0]]
    state.top[0][0] = state.back[2][2]
    state.top[1][0] = state.back[1][2]
    state.top[2][0] = state.back[0][2]
    state.back[0][2] = state.bottom[2][0]
    state.back[1][2] = state.bottom[1][0]
    state.back[2][2] = state.bottom[0][0]
    state.bottom[0][0] = state.front[0][0]
    state.bottom[1][0] = state.front[1][0]
    state.bottom[2][0] = state.front[2][0]
    state.front[0][0] = temp[0]
    state.front[1][0] = temp[1]
    state.front[2][0] = temp[2]
  } else {
    const temp = [state.top[0][0], state.top[1][0], state.top[2][0]]
    state.top[0][0] = state.front[0][0]
    state.top[1][0] = state.front[1][0]
    state.top[2][0] = state.front[2][0]
    state.front[0][0] = state.bottom[0][0]
    state.front[1][0] = state.bottom[1][0]
    state.front[2][0] = state.bottom[2][0]
    state.bottom[0][0] = state.back[2][2]
    state.bottom[1][0] = state.back[1][2]
    state.bottom[2][0] = state.back[0][2]
    state.back[0][2] = temp[2]
    state.back[1][2] = temp[1]
    state.back[2][2] = temp[0]
  }
}

function rotateRightFace(state: CubeState, clockwise: boolean) {
  state.right = rotateFaceMatrix(state.right, clockwise)
  if (clockwise) {
    const temp = [state.top[0][2], state.top[1][2], state.top[2][2]]
    state.top[0][2] = state.front[0][2]
    state.top[1][2] = state.front[1][2]
    state.top[2][2] = state.front[2][2]
    state.front[0][2] = state.bottom[0][2]
    state.front[1][2] = state.bottom[1][2]
    state.front[2][2] = state.bottom[2][2]
    state.bottom[0][2] = state.back[2][0]
    state.bottom[1][2] = state.back[1][0]
    state.bottom[2][2] = state.back[0][0]
    state.back[0][0] = temp[2]
    state.back[1][0] = temp[1]
    state.back[2][0] = temp[0]
  } else {
    const temp = [state.top[0][2], state.top[1][2], state.top[2][2]]
    state.top[0][2] = state.back[2][0]
    state.top[1][2] = state.back[1][0]
    state.top[2][2] = state.back[0][0]
    state.back[0][0] = state.bottom[2][2]
    state.back[1][0] = state.bottom[1][2]
    state.back[2][0] = state.bottom[0][2]
    state.bottom[0][2] = state.front[0][2]
    state.bottom[1][2] = state.front[1][2]
    state.bottom[2][2] = state.front[2][2]
    state.front[0][2] = temp[0]
    state.front[1][2] = temp[1]
    state.front[2][2] = temp[2]
  }
}
