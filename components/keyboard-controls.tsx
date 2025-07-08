"use client"

import { Button } from "@/components/ui/button"
import { X, Keyboard } from "lucide-react"

interface KeyboardControlsProps {
  onClose: () => void
}

export function KeyboardControls({ onClose }: KeyboardControlsProps) {
  const controls = [
    { key: "U", description: "Rotate top face clockwise" },
    { key: "U + Shift", description: "Rotate top face counter-clockwise" },
    { key: "D", description: "Rotate bottom face clockwise" },
    { key: "D + Shift", description: "Rotate bottom face counter-clockwise" },
    { key: "F", description: "Rotate front face clockwise" },
    { key: "F + Shift", description: "Rotate front face counter-clockwise" },
    { key: "B", description: "Rotate back face clockwise" },
    { key: "B + Shift", description: "Rotate back face counter-clockwise" },
    { key: "L", description: "Rotate left face clockwise" },
    { key: "L + Shift", description: "Rotate left face counter-clockwise" },
    { key: "R", description: "Rotate right face clockwise" },
    { key: "R + Shift", description: "Rotate right face counter-clockwise" },
  ]

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Keyboard className="w-5 h-5" />
            Keyboard Controls
          </h3>
          <Button onClick={onClose} variant="ghost" size="sm">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4 max-h-96 overflow-y-auto">
          <p className="text-sm text-gray-600 mb-4">Use these keyboard shortcuts to control the cube:</p>

          <div className="space-y-2">
            {controls.map((control, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <kbd className="px-2 py-1 bg-white border border-gray-300 rounded text-sm font-mono">{control.key}</kbd>
                <span className="text-sm text-gray-700 flex-1 ml-4">{control.description}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Tip:</strong> In standard cube notation, adding Shift (') means counter-clockwise rotation.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
