import { createContext, useContext, type ReactNode } from 'react'

export type Locale = 'pt-BR' | 'en-US'

const pt = {
  routines: 'Rotinas', workout: 'Treino', exercises: 'Exercícios', settings: 'Ajustes', mainNav: 'Navegação principal',
  set: 'Série', previous: 'Anterior', reps: 'Reps', distance: 'Km', duration: 'Tempo', done: 'Feita',
  extraWeight: '+Kg', assistWeight: '−Kg', weight: 'Kg',
  addSet: 'Adicionar série', addRoutine: 'Adicionar rotina', removeSet: 'Remover série', completeSet: 'Concluir série', of: 'de',
  superset: 'Superset', more: 'Mais opções', drag: 'Reordenar', note: 'Nota da rotina', notePlaceholder: 'Escreva uma nota para esta rotina',
  search: 'Buscar exercícios', clear: 'Limpar busca', close: 'Fechar', start: 'Iniciar', loading: 'Carregando',
  exerciseCount: 'Exercícios', setCount: 'Séries', add: 'Adicionar', noMedia: 'Sem demonstração',
}
const en: typeof pt = {
  routines: 'Routines', workout: 'Workout', exercises: 'Exercises', settings: 'Settings', mainNav: 'Main navigation',
  set: 'Set', previous: 'Previous', reps: 'Reps', distance: 'Km', duration: 'Time', done: 'Done',
  extraWeight: '+Kg', assistWeight: '−Kg', weight: 'Kg',
  addSet: 'Add set', addRoutine: 'Add routine', removeSet: 'Remove set', completeSet: 'Complete set', of: 'of',
  superset: 'Superset', more: 'More options', drag: 'Reorder', note: 'Routine note', notePlaceholder: 'Write a note for this routine',
  search: 'Search exercises', clear: 'Clear search', close: 'Close', start: 'Start', loading: 'Loading',
  exerciseCount: 'Exercises', setCount: 'Sets', add: 'Add', noMedia: 'No demonstration',
}
const dictionaries = { 'pt-BR': pt, 'en-US': en }
const LocaleContext = createContext<Locale>('pt-BR')

export const LocaleProvider = ({ locale, children }: { locale: Locale; children: ReactNode }) => (
  <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
)
export const useLocale = () => useContext(LocaleContext)
export function useT() {
  const dict = dictionaries[useLocale()]
  return (key: keyof typeof pt) => dict[key]
}
