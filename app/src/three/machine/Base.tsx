import { useMachinePart } from './machineModel'

/** Machine body (enamel drum, chrome collar, coin plate, chute and tray). Knob is passed as children. */
export function Base({ children }: { children?: React.ReactNode }) {
  const base = useMachinePart('Base')
  return (
    <group>
      {base && <primitive object={base} />}
      {children}
    </group>
  )
}
