import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Group } from 'three'

export type RadioPhase = 'closed' | 'open' | 'loaded'

function PlaceholderRadio({
  phase,
}: {
  phase: RadioPhase
}) {
  const door = useRef<Group>(null)
  const tape = useRef<Group>(null)

  useFrame(() => {
    if (door.current) {
      const target = phase === 'closed' ? 0 : -1.15
      door.current.rotation.y += (target - door.current.rotation.y) * 0.12
    }
    if (tape.current) {
      const target = phase === 'loaded' ? 0.02 : 0.42
      tape.current.position.z += (target - tape.current.position.z) * 0.14
      tape.current.visible = phase !== 'closed'
    }
  })

  return (
    <group>
      <mesh>
        <boxGeometry args={[2.4, 1.35, 0.72]} />
        <meshStandardMaterial color="#8b6048" roughness={0.46} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.02, 0.28]}>
        <boxGeometry args={[1.15, 0.62, 0.18]} />
        <meshStandardMaterial color="#1a1918" roughness={0.4} />
      </mesh>
      <group ref={tape} position={[0, 0.02, 0.42]}>
        <mesh>
          <boxGeometry args={[0.92, 0.5, 0.12]} />
          <meshStandardMaterial color="#f3e8d7" roughness={0.55} />
        </mesh>
      </group>
      <group ref={door} position={[-1.2, 0, 0.37]}>
        <mesh position={[1.2, 0, 0]}>
          <boxGeometry args={[2.4, 1.35, 0.06]} />
          <meshStandardMaterial color="#6f4b38" roughness={0.42} metalness={0.06} />
        </mesh>
      </group>
      <mesh position={[0.82, -0.48, 0.42]}>
        <cylinderGeometry args={[0.14, 0.14, 0.08, 28]} />
        <meshStandardMaterial color="#6b1f2a" roughness={0.4} />
      </mesh>
    </group>
  )
}

function FollowMouse({
  phase,
  onToggle,
}: {
  phase: RadioPhase
  onToggle: () => void
}) {
  const group = useRef<Group>(null)
  const target = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      target.current.x = (event.clientX / window.innerWidth) * 2 - 1
      target.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame(() => {
    const node = group.current
    if (!node) return
    const yaw = target.current.x * Math.PI
    const pitch = target.current.y * 0.7
    node.rotation.y += (yaw - node.rotation.y) * 0.08
    node.rotation.x += (pitch - node.rotation.x) * 0.08
  })

  return (
    <group
      ref={group}
      onClick={(event) => {
        event.stopPropagation()
        onToggle()
      }}
    >
      <PlaceholderRadio phase={phase} />
    </group>
  )
}

export function RadioStage({
  phase,
  onToggle,
}: {
  phase: RadioPhase
  onToggle: () => void
}) {
  return (
    <Canvas
      camera={{ position: [0, 0.15, 4.4], fov: 38 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.72} />
      <directionalLight position={[3.2, 4.4, 2.6]} intensity={1.35} />
      <directionalLight position={[-3.4, 1.2, -2]} intensity={0.45} />
      <FollowMouse phase={phase} onToggle={onToggle} />
    </Canvas>
  )
}
