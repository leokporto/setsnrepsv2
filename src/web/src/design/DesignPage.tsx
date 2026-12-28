import { ArrowDown, ArrowUp, ClipboardList, Link2, Pencil, Plus, Trash2, Unlink } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { formatDuration, parseDuration } from '../lib/format.ts'
import { LocaleProvider, type Locale } from '../lib/i18n.tsx'
import { nextSet, normalizeGroups, toBlocks, type ExerciseEntry, type Position } from '../lib/sets.ts'
import { Button } from '../ui/Button.tsx'
import { ExerciseBlock, ExerciseCard, ExerciseListItem, ExerciseThumb } from '../ui/Exercise.tsx'
import { EmptyState, Notice, Skeleton } from '../ui/Feedback.tsx'
import { SearchField, Select, TextField } from '../ui/Field.tsx'
import { AppNav, Tabs, type Section } from '../ui/Navigation.tsx'
import { Modal, type MenuItem } from '../ui/Overlay.tsx'
import { PlanSection, RoutineCard, RoutineSummary } from '../ui/Routine.tsx'

const noop = () => {}
const routineMenu: MenuItem[] = [
  { label: 'Editar', icon: Pencil, onSelect: noop },
  { label: 'Excluir', icon: Trash2, danger: true, onSelect: noop },
]
const sets = (id: string, n: number, values = {}) => Array.from({ length: n }, (_, i) => ({ id: `${id}-${i}`, ...values }))

const workoutSample: ExerciseEntry[] = [
  {
    id: 'pec', name: 'Crucifixo (Máquina)', type: 'weight_reps', note: 'Strip set na última', sets: sets('pec', 6),
    previous: [40, 40, 40, 40, 30, 20].map((weight) => ({ weight, reps: 12 })),
  },
  { id: 'ext', name: 'Extensão de Antebraço (Barra)', type: 'weight_reps', supersetGroup: 1, sets: sets('ext', 3), previous: Array(3).fill({ weight: 15, reps: 15 }) },
  { id: 'flx', name: 'Flexão de Antebraço (Barra)', type: 'weight_reps', supersetGroup: 1, sets: sets('flx', 3), previous: Array(3).fill({ weight: 22.5, reps: 15 }) },
  { id: 'run', name: 'Esteira', type: 'distance_duration', sets: sets('run', 1), previous: [{ distance: 2.5, duration: 1200 }] },
]
const planSample: ExerciseEntry[] = [
  { id: 'pt', name: 'Tríceps na Polia', type: 'weight_reps', sets: sets('pt', 3, { reps: 12 }) },
  { id: 'pr', name: 'Prancha', type: 'duration', sets: sets('pr', 2, { duration: 60 }) },
]

function ExerciseList({ mode, initial, onFinish }: { mode: 'edit' | 'workout'; initial: ExerciseEntry[]; onFinish?: () => void }) {
  const [list, setList] = useState(initial)
  const [last, setLast] = useState<Position>()
  const next = mode === 'workout' ? nextSet(list, last) : null
  const patch = (i: number, values: Partial<ExerciseEntry>) => setList((l) => l.map((e, n) => (n === i ? { ...e, ...values } : e)))
  const move = (i: number, by: number) => setList((l) => {
    const copy = [...l]
    copy.splice(i + by, 0, ...copy.splice(i, 1))
    return normalizeGroups(copy)
  })
  const link = (i: number) => setList((l) => {
    const group = l[i]!.supersetGroup ?? Math.max(0, ...l.map((e) => e.supersetGroup ?? 0)) + 1
    return normalizeGroups(l.map((e, n) => (n === i || n === i + 1 ? { ...e, supersetGroup: group } : e)))
  })
  const unlink = (i: number) => {
    const group = list[i]!.supersetGroup
    setList((l) => l.map((e) => (e.supersetGroup === group ? { ...e, supersetGroup: undefined } : e)))
  }

  return (
    <div className="grid gap-3">
      {toBlocks(list).map((block) => {
        const superset = block.length > 1
        return (
          <ExerciseCard key={list[block[0]!]!.id} superset={superset}>
            {block.map((i, n) => {
              const ex = list[i]!
              const menu: MenuItem[] = [
                superset
                  ? { label: 'Desfazer superset', icon: Unlink, onSelect: () => unlink(i) }
                  : { label: 'Superset com o próximo', icon: Link2, disabled: i === list.length - 1, onSelect: () => link(i) },
                { label: 'Mover para cima', icon: ArrowUp, disabled: i === 0, onSelect: () => move(i, -1) },
                { label: 'Mover para baixo', icon: ArrowDown, disabled: i === list.length - 1, onSelect: () => move(i, 1) },
                { label: 'Remover', icon: Trash2, danger: true, onSelect: () => setList((l) => normalizeGroups(l.filter((_, x) => x !== i))) },
              ]
              return (
                <ExerciseBlock
                  key={ex.id} exercise={ex} mode={mode} menu={menu}
                  tag={superset ? String.fromCharCode(65 + n) : undefined}
                  nextIndex={next?.exercise === i ? next.set : undefined}
                  onSets={(s) => patch(i, { sets: s })}
                  onNote={mode === 'edit' ? (note) => patch(i, { note }) : undefined}
                  onComplete={(set) => setLast({ exercise: i, set })}
                />
              )
            })}
          </ExerciseCard>
        )
      })}
      {onFinish && <Button size="lg" onClick={onFinish}>Finalizar treino</Button>}
    </div>
  )
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="grid gap-4"><h2 className="text-lg">{title}</h2>{children}</section>
)

const swatches = ['bg-bg', 'bg-surface', 'bg-surface-2', 'bg-border', 'bg-border-input', 'bg-fg', 'bg-muted', 'bg-accent', 'bg-accent-soft', 'bg-danger', 'bg-success', 'bg-done', 'bg-warning', 'bg-superset', 'bg-superset-soft']

const library = [['Rosca Martelo (Halter)', 'Bíceps'], ['Supino Inclinado (Halter)', 'Peito'], ['Remada Curvada (Barra)', 'Dorsais'], ['Bicicleta Ergométrica', 'Cardio']] as const
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function DesignPage() {
  const [theme, setTheme] = useState('system')
  const [locale, setLocale] = useState<Locale>('pt-BR')
  const [section, setSection] = useState<Section>('workout')
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState<'plan' | 'finish' | 'discard' | null>(null)
  const [duration, setDuration] = useState('1:05:00')
  const close = () => setModal(null)

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { document.documentElement.lang = locale }, [locale])

  const results = library.filter(([n]) => fold(n).includes(fold(query)))

  return (
    <LocaleProvider locale={locale}>
      <AppNav current={section} onNavigate={setSection} />
      <main className="grid gap-12 px-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-[calc(env(safe-area-inset-bottom)+6rem)] desktop:ml-sidebar desktop:px-8 desktop:py-8">
        <header className="grid gap-4 desktop:flex desktop:items-end desktop:justify-between">
          <h1 className="text-xl">Componentes</h1>
          <div className="grid grid-cols-2 gap-3 desktop:w-aside">
            <Select label="Tema" value={theme} onChange={(e) => setTheme(e.target.value)} options={[{ value: 'system', label: 'Do sistema' }, { value: 'nord-light', label: 'Nord claro' }, { value: 'nord-dark', label: 'Nord escuro' }]} />
            <Select label="Idioma" value={locale} onChange={(e) => setLocale(e.target.value as Locale)} options={[{ value: 'pt-BR', label: 'Português' }, { value: 'en-US', label: 'English' }]} />
          </div>
        </header>

        <div className="grid items-start gap-x-8 gap-y-12 desktop:grid-cols-[minmax(0,var(--spacing-content))_minmax(18rem,var(--spacing-aside))]">
          <div className="grid gap-12">
            <Group title="Treino ativo"><ExerciseList mode="workout" initial={workoutSample} onFinish={() => setModal('finish')} /></Group>
            <Group title="Editor de rotina"><ExerciseList mode="edit" initial={planSample} /></Group>
            <Group title="Planos de treino">
              <PlanSection title="ABCDE" count={2} menu={routineMenu} onAddRoutine={noop}>
                <RoutineCard title="A - Peito + Tríceps" exercises={['Crucifixo (Máquina)', 'Supino Inclinado (Halter)', 'Pullover (Halter)', 'Tríceps na Polia', 'Tríceps Testa (Barra)']} menu={routineMenu} onOpen={noop} onStart={noop} />
                <RoutineCard title="B - Perna + Panturrilha" exercises={['Leg Press 45º (Máquina)', 'Agachamento Hack (Máquina)']} menu={routineMenu} onOpen={noop} onStart={noop} />
              </PlanSection>
              <PlanSection title="Rotinas avulsas" count={1} onAddRoutine={noop}>
                <RoutineCard title="Fullbody" exercises={['Voador (Pec Deck)', 'Supino Aberto (Barra)']} menu={routineMenu} onOpen={noop} onStart={noop} />
              </PlanSection>
              <EmptyState icon={ClipboardList} title="Nenhum plano de treino" text="Um plano reúne as rotinas da sua semana, como um ABCDE." action={<Button icon={Plus} onClick={() => setModal('plan')}>Novo plano</Button>} />
            </Group>
          </div>

          <div className="grid gap-12">
            <Group title="Biblioteca">
              <Select hideLabel label="Equipamento" options={[{ value: '', label: 'Todos os equipamentos' }, { value: 'dumbbell', label: 'Halter' }]} />
              <SearchField value={query} onChange={setQuery} />
              {results.length
                ? <ul className="-mx-2 grid gap-1">{results.map(([n, m], i) => <ExerciseListItem key={n} name={n} detail={m} selected={i === 0 && !query} onAdd={noop} />)}</ul>
                : <p className="text-muted">Nenhum exercício com “{query}”. <Button variant="ghost" icon={Plus}>Criar exercício</Button></p>}
            </Group>
            <Group title="Resumo e demonstração">
              <RoutineSummary exercises={7} sets={31} />
              <ExerciseThumb large />
              <Tabs label="Detalhe do exercício" tabs={[{ id: 'h', label: 'Histórico', content: 'Últimos treinos com este exercício.' }, { id: 'i', label: 'Instruções', content: 'Como executar o movimento.' }]} />
            </Group>
            <Group title="Botões">
              <div className="flex flex-wrap gap-2">
                <Button>Salvar</Button><Button variant="secondary">Cancelar</Button><Button variant="ghost" icon={Plus}>Exercício</Button><Button variant="danger">Excluir</Button>
                <Button disabled>Salvar</Button><Button loading>Salvando</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => setModal('plan')}>Abrir janela</Button><Button variant="secondary" onClick={() => setModal('discard')}>Abrir confirmação</Button>
              </div>
            </Group>
            <Group title="Campos">
              <TextField label="Nome do exercício" placeholder="Ex.: Remada baixa" />
              <TextField label="Título da rotina" defaultValue="" error="Dê um título para salvar a rotina." />
              <TextField label="E-mail" defaultValue="desativado" disabled />
            </Group>
            <Group title="Avisos e carregamento">
              <Notice kind="success">Treino salvo.</Notice>
              <Notice kind="offline">Sem conexão. O treino será enviado depois.</Notice>
              <Notice kind="error" action={<Button variant="ghost">Tentar</Button>}>Não foi possível enviar o treino.</Notice>
              <div className="grid gap-2"><Skeleton className="h-6 w-1/2" /><Skeleton className="h-setrow" /></div>
            </Group>
            <Group title="Cores">
              <ul className="grid grid-cols-2 gap-2 text-sm">
                {swatches.map((c) => <li key={c} className="flex items-center gap-2"><span className={`size-8 shrink-0 rounded-sm border border-border-input ${c}`} />{c.slice(3)}</li>)}
              </ul>
            </Group>
          </div>
        </div>
      </main>

      <Modal open={modal === 'plan'} onOpenChange={close} title="Novo plano de treino" footer={<><Button variant="secondary" onClick={close}>Cancelar</Button><Button onClick={close}>Criar plano</Button></>}>
        <TextField label="Nome do plano" placeholder="Ex.: ABCDE" autoFocus />
      </Modal>
      <Modal open={modal === 'finish'} onOpenChange={close} title="Salvar treino" footer={<><Button variant="secondary" onClick={() => setModal('discard')}>Descartar</Button><Button onClick={close}>Salvar treino</Button></>}>
        <TextField label="Título" defaultValue="A - Peito + Tríceps" />
        <TextField label="Duração total" inputMode="numeric" value={duration} hint="Corrija se você esqueceu de finalizar." onChange={(e) => setDuration(e.target.value)} onBlur={() => setDuration(formatDuration(parseDuration(duration) ?? 0))} />
      </Modal>
      <Modal open={modal === 'discard'} onOpenChange={close} title="Descartar treino?" description="As séries registradas neste treino serão apagadas. Não dá para desfazer." footer={<><Button variant="secondary" onClick={close}>Continuar treino</Button><Button variant="danger" onClick={close}>Descartar</Button></>} />
    </LocaleProvider>
  )
}
