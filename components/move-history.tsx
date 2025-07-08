"use client"

import { Button } from "@/components/ui/button"
import { X, Clock } from "lucide-react"
import type { Move } from "../types/cube"

interface MoveHistoryProps {
  moves: Move[]
  onClose: () => void
}

export function MoveHistory({ moves, onClose }: MoveHistoryProps) {
  const formatMove = (move: Move) => {
    if (move.face === "SOLVE") return "Auto Solve"
    return `${move.face}${move.clockwise ? "" : "'"}`
  }

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Move History
          </h3>
          <Button onClick={onClose} variant="ghost" size="sm">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4 max-h-96 overflow-y-auto">
          {moves.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No moves yet</p>
          ) : (
            <div className="space-y-2">
              {moves.map((move, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 w-8">#{index + 1}</span>
                    <span className="font-mono font-semibold">{formatMove(move)}</span>
                  </div>
                  <span className="text-xs text-gray-400">{formatTime(move.timestamp)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
