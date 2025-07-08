"use client"

import { useState, useCallback } from "react"
import { Canvas } from "@react-three/fiber"
import { OrbitControls, Environment } from "@react-three/drei"
import { Button } from "@/components/ui/button"
import {
  RotateCcw,
  Shuffle,
  Undo2,
  Redo2,
  Play,
  RotateCw,
  Keyboard,
  Info,
  ChevronLeft,
  ChevronRight,
  Pause,
  Settings,
  Square,
} from "lucide-react"
import { Cube3D } from "@/components/cube-3d"
import { useCubeState } from "@/hooks/use-cube-state"
import { MoveHistory } from "@/components/move-history"
import { KeyboardControls } from "@/components/keyboard-controls"
import type { ColorBlindType } from "@/types/cube"

export default function RubiksCubeSimulator() {
  const {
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
  } = useCubeState()

  const [showControls, setShowControls] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [selectedFace, setSelectedFace] = useState<string>("F")
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [colorBlindType, setColorBlindType] = useState<ColorBlindType>("normal")

  const handleFaceRotation = useCallback(
    (face: string, clockwise = true) => {
      if (!isAnimating && !isSolving) {
        rotateFace(face, clockwise)
      }
    },
    [rotateFace, isAnimating, isSolving],
  )

  const getColorConfig = (colorBlindType: ColorBlindType) => {
    const configs = {
      normal: {
        faces: [
          {
            face: "U",
            label: "Up",
            color: "bg-white border-2 border-gray-400 shadow-md",
            letter: "W",
            name: "White",
            hex: "#FFFFFF",
          },
          {
            face: "D",
            label: "Down",
            color: "border-2 shadow-md",
            letter: "Y",
            name: "Yellow",
            hex: "#FFD500",
          },
          {
            face: "F",
            label: "Front",
            color: "border-2 shadow-md",
            letter: "R",
            name: "Red",
            hex: "#C41E3A",
          },
          {
            face: "B",
            label: "Back",
            color: "border-2 shadow-md",
            letter: "O",
            name: "Orange",
            hex: "#FF8C00",
          },
          {
            face: "L",
            label: "Left",
            color: "border-2 shadow-md",
            letter: "G",
            name: "Green",
            hex: "#009E60",
          },
          {
            face: "R",
            label: "Right",
            color: "border-2 shadow-md",
            letter: "B",
            name: "Blue",
            hex: "#0051BA",
          },
        ],
        theme: "bg-gradient-to-br from-gray-50 to-gray-100",
      },
      protanopia: {
        faces: [
          { face: "U", label: "Up", color: "bg-white border-2 border-gray-800 shadow-lg", letter: "W", name: "White" },
          {
            face: "D",
            label: "Down",
            color: "bg-yellow-400 border-2 border-yellow-700 shadow-lg",
            letter: "Y",
            name: "Yellow",
          },
          {
            face: "F",
            label: "Front",
            color: "bg-yellow-800 border-2 border-yellow-900 shadow-lg",
            letter: "R",
            name: "Brown",
          },
          {
            face: "B",
            label: "Back",
            color: "bg-orange-500 border-2 border-orange-700 shadow-lg",
            letter: "O",
            name: "Orange",
          },
          {
            face: "L",
            label: "Left",
            color: "bg-teal-600 border-2 border-teal-800 shadow-lg",
            letter: "G",
            name: "Teal",
          },
          {
            face: "R",
            label: "Right",
            color: "bg-blue-900 border-2 border-blue-950 shadow-lg",
            letter: "B",
            name: "Navy",
          },
        ],
        theme: "bg-gradient-to-br from-blue-50 to-teal-50",
      },
      deuteranopia: {
        faces: [
          { face: "U", label: "Up", color: "bg-white border-2 border-gray-800 shadow-lg", letter: "W", name: "White" },
          {
            face: "D",
            label: "Down",
            color: "bg-yellow-400 border-2 border-yellow-700 shadow-lg",
            letter: "Y",
            name: "Yellow",
          },
          {
            face: "F",
            label: "Front",
            color: "bg-red-900 border-2 border-red-950 shadow-lg",
            letter: "R",
            name: "Dark Red",
          },
          {
            face: "B",
            label: "Back",
            color: "bg-yellow-600 border-2 border-yellow-800 shadow-lg",
            letter: "O",
            name: "Gold",
          },
          {
            face: "L",
            label: "Left",
            color: "bg-blue-600 border-2 border-blue-800 shadow-lg",
            letter: "G",
            name: "Steel Blue",
          },
          {
            face: "R",
            label: "Right",
            color: "bg-blue-900 border-2 border-blue-950 shadow-lg",
            letter: "B",
            name: "Navy",
          },
        ],
        theme: "bg-gradient-to-br from-yellow-50 to-blue-50",
      },
    }
    return configs[colorBlindType]
  }

  const colorConfig = getColorConfig(colorBlindType)

  const selectedFaceInfo = colorConfig.faces.find((f) => f.face === selectedFace)

  return (
    <div className={`h-screen flex ${colorConfig.theme} overflow-hidden transition-all duration-500`}>
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="p-4 bg-white/90 backdrop-blur-md border-b border-white/20 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">3D Rubik's Cube Simulator</h1>
              <p className="text-sm text-gray-600">
                Drag to rotate view • Select face and use controls • Keyboard: U,D,F,B,L,R
                {colorBlindType !== "normal" &&
                  ` • ${colorBlindType.charAt(0).toUpperCase() + colorBlindType.slice(1)} mode`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Color Vision Mode Selector */}
              <div className="flex items-center gap-2 bg-white/60 rounded-lg p-2 border border-white/30">
                <Settings className="w-4 h-4 text-gray-600" />
                <select
                  value={colorBlindType}
                  onChange={(e) => setColorBlindType(e.target.value as ColorBlindType)}
                  className="bg-transparent text-sm font-medium text-gray-700 border-none outline-none cursor-pointer"
                >
                  <option value="normal">Normal Vision</option>
                  <option value="protanopia">Protanopia (Red-blind)</option>
                  <option value="deuteranopia">Deuteranopia (Green-blind)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* 3D Scene */}
        <div className="flex-1 relative">
          <Canvas camera={{ position: [5, 5, 5], fov: 50 }} gl={{ antialias: true, alpha: true }}>
            <ambientLight intensity={0.8} />
            <directionalLight position={[10, 10, 5]} intensity={1.2} />
            <pointLight position={[-10, -10, -5]} intensity={0.5} />

            <Cube3D
              cubeState={cubeState}
              onFaceRotation={handleFaceRotation}
              isAnimating={isAnimating}
              colorBlindType={colorBlindType}
            />

            <OrbitControls
              enablePan={false}
              enableZoom={true}
              enableRotate={true}
              minDistance={4}
              maxDistance={12}
              maxPolarAngle={Math.PI}
            />

            <Environment preset="studio" />
          </Canvas>

          {/* Solving Status Overlay */}
          {isSolving && (
            <div className="absolute top-4 left-4 bg-green-600/90 backdrop-blur-sm text-white px-4 py-3 rounded-xl shadow-lg border border-white/20">
              <div className="flex items-center gap-2">
                {isPaused ? (
                  <Square className="w-4 h-4 fill-white" />
                ) : (
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                )}
                <span className="font-semibold">{isPaused ? "Paused" : "Auto Solving..."}</span>
              </div>
              <div className="text-sm opacity-90">
                Step {currentSolveStep} of {totalSolveSteps}
              </div>
              <div className="text-xs opacity-75 mt-1">Speed: {solveSpeed}ms between moves</div>
              <div className="flex gap-2 mt-2">
                {isPaused ? (
                  <Button
                    onClick={resumeSolving}
                    size="sm"
                    className="bg-white/20 hover:bg-white/30 text-white text-xs px-2 py-1"
                  >
                    <Play className="w-3 h-3 mr-1" />
                    Resume
                  </Button>
                ) : (
                  <Button
                    onClick={pauseSolving}
                    size="sm"
                    className="bg-white/20 hover:bg-white/30 text-white text-xs px-2 py-1"
                  >
                    <Pause className="w-3 h-3 mr-1" />
                    Pause
                  </Button>
                )}
                <Button
                  onClick={stopSolving}
                  size="sm"
                  className="bg-red-500/80 hover:bg-red-600/80 text-white text-xs px-2 py-1"
                >
                  <Square className="w-3 h-3 mr-1" />
                  Stop
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar Controls */}
      <div
        className={`bg-white/95 backdrop-blur-md border-l border-white/20 shadow-xl transition-all duration-300 ${
          sidebarCollapsed ? "w-12" : "w-80"
        } flex flex-col`}
      >
        {/* Sidebar Toggle */}
        <Button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          variant="ghost"
          size="sm"
          className="m-3 self-start hover:bg-white/60 transition-colors"
        >
          {sidebarCollapsed ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </Button>

        {!sidebarCollapsed && (
          <div className="flex-1 p-4 space-y-5 overflow-y-auto">
            {/* Face Selection */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-gray-700">Select Face</h3>
              <div className="grid grid-cols-3 gap-2">
                {colorConfig.faces.map(({ face, label, color, letter, name, hex }) => (
                  <Button
                    key={face}
                    onClick={() => setSelectedFace(face)}
                    variant={selectedFace === face ? "default" : "outline"}
                    size="sm"
                    className={`flex flex-col items-center gap-1 text-xs h-14 p-2 relative transition-all duration-200 ${
                      selectedFace === face
                        ? "bg-blue-600 hover:bg-blue-700 text-white ring-2 ring-blue-300 scale-105"
                        : "hover:bg-white/60 hover:scale-102"
                    }`}
                  >
                    <div
                      className={
                        colorBlindType === "normal" && hex
                          ? `w-5 h-5 rounded-sm border border-gray-400 shadow-sm flex items-center justify-center`
                          : `w-5 h-5 rounded-sm ${color} flex items-center justify-center`
                      }
                      style={colorBlindType === "normal" && hex ? { backgroundColor: hex } : {}}
                    >
                      {colorBlindType !== "normal" && (
                        <span className="text-xs font-bold text-white bg-black/60 rounded px-0.5">{letter}</span>
                      )}
                    </div>
                    <div className="font-bold">{face}</div>
                    <div className="text-xs opacity-75">{label}</div>
                  </Button>
                ))}
              </div>
            </div>

            {/* Selected Face Controls */}
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/30 shadow-sm">
              <div className="text-sm font-medium mb-3 text-center text-gray-700">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <div
                    className={
                      colorBlindType === "normal" && selectedFaceInfo?.hex
                        ? `w-5 h-5 rounded-sm border border-gray-400 shadow-sm flex items-center justify-center`
                        : `w-5 h-5 rounded-sm ${selectedFaceInfo?.color} flex items-center justify-center`
                    }
                    style={
                      colorBlindType === "normal" && selectedFaceInfo?.hex
                        ? { backgroundColor: selectedFaceInfo.hex }
                        : {}
                    }
                  >
                    {colorBlindType !== "normal" && selectedFaceInfo && (
                      <span className="text-xs font-bold text-white bg-black/60 rounded px-0.5">
                        {selectedFaceInfo.letter}
                      </span>
                    )}
                  </div>
                  <div className="text-lg font-bold">
                    {selectedFace} - {selectedFaceInfo?.label}
                  </div>
                </div>
                {colorBlindType !== "normal" && <div className="text-xs text-gray-600">{selectedFaceInfo?.name}</div>}
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleFaceRotation(selectedFace, true)}
                  disabled={isAnimating || isSolving}
                  size="sm"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-xs font-bold transition-all duration-200 hover:scale-105"
                >
                  <RotateCw className="w-3 h-3 mr-1" />
                  {selectedFace}
                </Button>
                <Button
                  onClick={() => handleFaceRotation(selectedFace, false)}
                  disabled={isAnimating || isSolving}
                  size="sm"
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-xs font-bold transition-all duration-200 hover:scale-105"
                >
                  <RotateCcw className="w-3 h-3 mr-1" />
                  {selectedFace}'
                </Button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-gray-700">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={scrambleCube}
                  disabled={isAnimating || isSolving}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 text-xs font-bold transition-all duration-200 hover:scale-105"
                >
                  <Shuffle className="w-3 h-3 mr-1" />
                  Scramble
                </Button>
                <Button
                  onClick={resetCube}
                  disabled={isAnimating}
                  variant="outline"
                  size="sm"
                  className="text-xs font-bold hover:bg-white/60 transition-all duration-200 hover:scale-105 bg-transparent"
                >
                  <RotateCcw className="w-3 h-3 mr-1" />
                  Reset
                </Button>
                <Button
                  onClick={undoMove}
                  disabled={isAnimating || currentMoveIndex <= 0 || isSolving}
                  variant="outline"
                  size="sm"
                  className="text-xs font-bold hover:bg-white/60 transition-all duration-200 hover:scale-105 bg-transparent"
                >
                  <Undo2 className="w-3 h-3 mr-1" />
                  Undo
                </Button>
                <Button
                  onClick={redoMove}
                  disabled={isAnimating || currentMoveIndex >= moveHistory.length || isSolving}
                  variant="outline"
                  size="sm"
                  className="text-xs font-bold hover:bg-white/60 transition-all duration-200 hover:scale-105"
                >
                  <Redo2 className="w-3 h-3 mr-1" />
                  Redo
                </Button>
              </div>
              <Button
                onClick={solveCube}
                disabled={isAnimating || isSolving}
                size="sm"
                className="w-full bg-green-600 hover:bg-green-700 text-xs font-bold transition-all duration-200 hover:scale-105"
              >
                <Play className="w-3 h-3 mr-1" />
                Auto Solve
              </Button>
            </div>

            {/* Speed Control */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-gray-700">Auto Solve Speed</h3>
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/30 shadow-sm">
                <div className="space-y-3">
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Ultra Fast</span>
                    <span>Fast</span>
                    <span>Normal</span>
                  </div>
                  <input
                    type="range"
                    min="25"
                    max="500"
                    step="25"
                    value={solveSpeed}
                    onChange={(e) => setSolvingSpeed(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="text-center text-xs text-gray-600">
                    {solveSpeed}ms between moves
                    {isSolving && " ✓ Live"}
                  </div>
                </div>
              </div>
            </div>

            {/* All Face Controls */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-gray-700">All Face Controls</h3>
              <div className="space-y-2">
                {colorConfig.faces.map(({ face, color, letter, name, hex }) => (
                  <div
                    key={face}
                    className="flex items-center gap-2 p-2 bg-white/40 rounded-lg hover:bg-white/60 transition-colors"
                  >
                    <div
                      className={
                        colorBlindType === "normal" && hex
                          ? `w-4 h-4 rounded-sm border border-gray-400 shadow-sm flex-shrink-0 relative flex items-center justify-center`
                          : `w-4 h-4 rounded-sm ${color} flex-shrink-0 relative flex items-center justify-center`
                      }
                      style={colorBlindType === "normal" && hex ? { backgroundColor: hex } : {}}
                    >
                      {colorBlindType !== "normal" && (
                        <span className="text-xs font-bold text-white bg-black/60 rounded px-0.5">{letter}</span>
                      )}
                    </div>
                    <span className="text-xs font-bold w-6">{face}</span>
                    {colorBlindType !== "normal" && <span className="text-xs text-gray-600 flex-1">{name}</span>}
                    <Button
                      onClick={() => handleFaceRotation(face, true)}
                      disabled={isAnimating || isSolving}
                      variant="outline"
                      size="sm"
                      className="h-6 w-8 text-xs px-1 font-bold hover:scale-105 transition-transform"
                    >
                      <RotateCw className="w-3 h-3" />
                    </Button>
                    <Button
                      onClick={() => handleFaceRotation(face, false)}
                      disabled={isAnimating || isSolving}
                      variant="outline"
                      size="sm"
                      className="h-6 w-8 text-xs px-1 font-bold hover:scale-105 transition-transform"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Info */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-gray-700">Info</h3>
              <div className="text-xs text-gray-600 space-y-2 bg-white/40 p-3 rounded-lg">
                <div className="font-bold">Moves: {moveHistory.slice(0, currentMoveIndex).length}</div>
                <div className="font-bold">
                  Status:{" "}
                  {isSolving
                    ? `Solving (${currentSolveStep}/${totalSolveSteps})`
                    : isAnimating
                      ? "Animating..."
                      : "Ready"}
                </div>
                <div className="font-bold">
                  Vision:{" "}
                  {colorBlindType === "normal"
                    ? "Normal"
                    : colorBlindType.charAt(0).toUpperCase() + colorBlindType.slice(1)}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => setShowControls(!showControls)}
                  variant="ghost"
                  size="sm"
                  className="flex-1 text-xs font-bold hover:bg-white/60 transition-all duration-200 hover:scale-105"
                >
                  <Keyboard className="w-3 h-3 mr-1" />
                  Keys
                </Button>
                <Button
                  onClick={() => setShowHistory(!showHistory)}
                  variant="ghost"
                  size="sm"
                  className="flex-1 text-xs font-bold hover:bg-white/60 transition-all duration-200 hover:scale-105"
                >
                  <Info className="w-3 h-3 mr-1" />
                  History
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Expandable Sections */}
      {showControls && <KeyboardControls onClose={() => setShowControls(false)} />}
      {showHistory && (
        <MoveHistory moves={moveHistory.slice(0, currentMoveIndex)} onClose={() => setShowHistory(false)} />
      )}
    </div>
  )
}
