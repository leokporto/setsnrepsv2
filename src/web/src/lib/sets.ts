export type MeasurementType =
  | 'weight_reps' | 'reps_only' | 'bodyweight_reps' | 'bodyweight_assisted_reps'
  | 'duration' | 'weight_duration' | 'distance_duration' | 'short_distance_weight'

export type Field = 'weight' | 'reps' | 'distance' | 'duration'
export type SetValues = Partial<Record<Field, number>>
export type SetEntry = SetValues & { id: string; done?: boolean }

export type ExerciseEntry = {
  id: string
  name: string
  type: MeasurementType
  note?: string
  /** Mesmo número em exercícios vizinhos = superset. */
  supersetGroup?: number
  sets: SetEntry[]
  previous?: SetValues[]
}

export const fieldsOf: Record<MeasurementType, Field[]> = {
  weight_reps: ['weight', 'reps'],
  reps_only: ['reps'],
  bodyweight_reps: ['weight', 'reps'],
  bodyweight_assisted_reps: ['weight', 'reps'],
  duration: ['duration'],
  weight_duration: ['weight', 'duration'],
  distance_duration: ['distance', 'duration'],
  short_distance_weight: ['weight', 'distance'],
}

/** Agrupa exercícios vizinhos do mesmo superset; os demais ficam sozinhos. */
export function toBlocks(list: ExerciseEntry[]): number[][] {
  const blocks: number[][] = []
  list.forEach((ex, i) => {
    const last = blocks.at(-1)
    const joins = last && ex.supersetGroup !== undefined && list[last[0]!]!.supersetGroup === ex.supersetGroup
    if (joins) last.push(i)
    else blocks.push([i])
  })
  return blocks
}

/** Depois de mover, ligar ou remover: desfaz superset de um só e renumera os demais. */
export function normalizeGroups(list: ExerciseEntry[]): ExerciseEntry[] {
  let group = 0
  return toBlocks(list).flatMap((block) => {
    const supersetGroup = block.length > 1 ? ++group : undefined
    return block.map((i) => ({ ...list[i]!, supersetGroup }))
  })
}

export type Position = { exercise: number; set: number }

const pending = (ex: ExerciseEntry, set: number) => set < ex.sets.length && !ex.sets[set]!.done

/**
 * Próxima série depois de concluir `from`. No superset, segue a rodada: o próximo
 * exercício na mesma série e só então a série seguinte. Fora dele, segue o exercício.
 */
export function nextSet(list: ExerciseEntry[], from?: Position): Position | null {
  const blocks = toBlocks(list)
  const current = from ? blocks.findIndex((b) => b.includes(from.exercise)) : -1

  const firstIn = (block: number[], start?: Position): Position | null => {
    const rounds = Math.max(...block.map((i) => list[i]!.sets.length))
    for (let set = start?.set ?? 0; set < rounds; set++) {
      for (const exercise of block) {
        if (start && set === start.set && exercise <= start.exercise) continue
        if (pending(list[exercise]!, set)) return { exercise, set }
      }
    }
    return null
  }

  if (from && current >= 0) {
    const same = firstIn(blocks[current]!, from)
    if (same) return same
  }
  // Depois do bloco atual vêm os seguintes; por fim, o que ficou para trás.
  for (const block of [...blocks.slice(current + 1), ...blocks.slice(0, current + 1)]) {
    const found = firstIn(block)
    if (found) return found
  }
  return null
}
