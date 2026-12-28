import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatDuration, formatField, parseDuration, parseField } from './format.ts'
import { nextSet, normalizeGroups, toBlocks, type ExerciseEntry } from './sets.ts'

const ex = (id: string, sets: number, supersetGroup?: number): ExerciseEntry => ({
  id, name: id, type: 'weight_reps', supersetGroup,
  sets: Array.from({ length: sets }, (_, i) => ({ id: `${id}${i}` })),
})

/** Conclui séries seguindo a sugestão e devolve a ordem, ex.: "a0 b0 a1". */
function run(list: ExerciseEntry[]) {
  const order: string[] = []
  let at = nextSet(list)
  while (at) {
    list[at.exercise]!.sets[at.set]!.done = true
    order.push(list[at.exercise]!.sets[at.set]!.id)
    at = nextSet(list, at)
  }
  return order.join(' ')
}

test('séries comuns seguem dentro do exercício', () => {
  assert.equal(run([ex('a', 2), ex('b', 2)]), 'a0 a1 b0 b1')
})
test('superset alterna por rodada, só quando configurado', () => {
  assert.equal(run([ex('a', 2, 1), ex('b', 2, 1), ex('c', 1)]), 'a0 b0 a1 b1 c0')
})
test('superset com quantidades diferentes termina com o que sobra', () => {
  assert.equal(run([ex('a', 3, 1), ex('b', 1, 1)]), 'a0 b0 a1 a2')
})
test('supersets vizinhos não se misturam', () => {
  assert.deepEqual(toBlocks([ex('a', 1, 1), ex('b', 1, 1), ex('c', 1, 2), ex('d', 1, 2)]), [[0, 1], [2, 3]])
})
test('mover um exercício para o meio desfaz o superset partido', () => {
  const groups = (l: ExerciseEntry[]) => normalizeGroups(l).map((e) => e.supersetGroup)
  assert.deepEqual(groups([ex('a', 1, 1), ex('x', 1), ex('b', 1, 1)]), [undefined, undefined, undefined])
  assert.deepEqual(groups([ex('a', 1), ex('b', 1, 5), ex('c', 1, 5)]), [undefined, 1, 1])
})
test('série pulada volta no fim', () => {
  const list = [ex('a', 2), ex('b', 1)]
  list[0]!.sets[1]!.done = true
  assert.deepEqual(nextSet(list, { exercise: 0, set: 1 }), { exercise: 1, set: 0 })
  list[1]!.sets[0]!.done = true
  assert.deepEqual(nextSet(list, { exercise: 1, set: 0 }), { exercise: 0, set: 0 })
})
test('números aceitam vírgula e recusam negativo', () => {
  assert.equal(parseField('weight', '22,5'), 22.5)
  assert.equal(parseField('weight', '-3'), undefined)
  assert.equal(parseField('reps', '12,9'), 12)
  assert.equal(formatField('weight', 22.5, 'pt-BR'), '22,5')
  assert.equal(formatField('weight', 22.5, 'en-US'), '22.5')
})
test('duração digitada sem dois-pontos', () => {
  assert.equal(parseDuration('130'), 90)
  assert.equal(parseDuration('1:05:00'), 3900)
  assert.equal(formatDuration(3900), '1:05:00')
  assert.equal(formatDuration(90), '1:30')
})
