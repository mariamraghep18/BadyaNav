import { Html, OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { MockPhaseBanner } from '@/components/ui';
import { useI18n } from '@/hooks';
import { campusService } from '@/services';

interface CampusMap3DProps {
  originBuildingId: string;
  destinationBuildingId: string;
}

export default function CampusMap3D({
  originBuildingId,
  destinationBuildingId,
}: CampusMap3DProps) {
  const { pickText, t } = useI18n();
  const buildings = campusService.getBuildings();

  return (
    <div className="space-y-2.5">
      <MockPhaseBanner
        tone="warning"
        title={t.navigation.mapViews.conceptual3d}
        body={t.navigation.conceptual3dBanner}
      />

      <div className="relative h-[300px] sm:h-[360px] w-full overflow-hidden rounded-2xl border border-[#D3C7B4] bg-[#26170D]">
        <Canvas camera={{ position: [0, 8.5, 10.5], fov: 42 }} dpr={[1, 1.5]}>
          <color attach="background" args={['#26170D']} />
          <ambientLight intensity={0.75} />
          <directionalLight position={[6, 12, 6]} intensity={1.1} color="#FFF4E4" />

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
            <planeGeometry args={[18, 14]} />
            <meshStandardMaterial color="#3B2516" roughness={0.95} />
          </mesh>

          <gridHelper args={[16, 16, '#9B7847', '#4B3221']} position={[0, 0, 0]} />

          {buildings.map((building) => {
            const x = ((building.schematicPosition.xPercent - 50) / 50) * 5.2;
            const z = ((building.schematicPosition.yPercent - 50) / 50) * 4.2;
            const isOrigin = building.id === originBuildingId;
            const isDestination = building.id === destinationBuildingId;

            const baseColor = isDestination
              ? '#B84A42'
              : isOrigin
                ? '#CC783E'
                : building.accentTone === 'gold'
                  ? '#D6BD99'
                  : building.accentTone === 'banner-red'
                    ? '#A85C54'
                    : '#7A5438';

            return (
              <group key={building.id} position={[x, 0, z]}>
                {[0, 1, 2].map((floorIndex) => (
                  <mesh key={floorIndex} position={[0, 0.25 + floorIndex * 0.48, 0]}>
                    <boxGeometry args={[1.65, 0.42, 1.2]} />
                    <meshStandardMaterial
                      color={baseColor}
                      roughness={0.55}
                      metalness={0.08}
                    />
                  </mesh>
                ))}
                <Html position={[0, 1.85, 0]} center distanceFactor={11}>
                  <div className="pointer-events-none rounded-lg bg-[#26170D]/90 border border-[#D6BD99]/50 px-2 py-0.5 text-[10px] font-semibold text-[#FBF9F5] whitespace-nowrap shadow-md">
                    {building.code} · {pickText(building.shortName)}
                  </div>
                </Html>
              </group>
            );
          })}

          <OrbitControls
            enablePan={false}
            minDistance={6}
            maxDistance={18}
            maxPolarAngle={Math.PI / 2.2}
          />
        </Canvas>
      </div>
    </div>
  );
}
