const bone = { color: "#e8e1d3", roughness: 0.7 };
const metal = { color: "#c9d1d9", metalness: 0.5, roughness: 0.3 };
const plastic = { color: "#e9f1f4", roughness: 0.35 };

// knee implant built from basic shapes
// spread: 0 = normal, 1 = fully exploded
function KneeModel({ hidden, opacity, spread }) {
  return (
    <group>
      {/* femur - thigh bone */}
      <mesh
        name="femur"
        visible={!hidden.includes("femur")}
        position={[0, 3.2 + spread * 1.8, 0]}
      >
        <cylinderGeometry args={[0.5, 0.75, 4, 32]} />
        <meshStandardMaterial {...bone} transparent opacity={opacity} />
      </mesh>

      {/* patella - kneecap */}
      <mesh
        name="patella"
        visible={!hidden.includes("patella")}
        position={[0, 1.9 + spread * 1.2, 1.1 + spread * 1.2]}
        scale={[1, 1.2, 0.5]}
      >
        <sphereGeometry args={[0.45, 32, 16]} />
        <meshStandardMaterial {...bone} transparent opacity={opacity} />
      </mesh>

      {/* implant - metal parts */}
      <group name="implant" visible={!hidden.includes("implant")}>
        <group position={[0, spread * 0.8, 0]}>
          <mesh position={[-0.45, 0.75, 0]} scale={[1, 0.8, 1.2]}>
            <sphereGeometry args={[0.6, 32, 16]} />
            <meshStandardMaterial {...metal} />
          </mesh>
          <mesh position={[0.45, 0.75, 0]} scale={[1, 0.8, 1.2]}>
            <sphereGeometry args={[0.6, 32, 16]} />
            <meshStandardMaterial {...metal} />
          </mesh>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[1.7, 0.4, 1.3]} />
            <meshStandardMaterial {...metal} />
          </mesh>
        </group>

        <group position={[0, -spread * 0.8, 0]}>
          <mesh position={[0, -0.12, 0]}>
            <cylinderGeometry args={[1.15, 1.15, 0.12, 48]} />
            <meshStandardMaterial {...metal} />
          </mesh>
          <mesh position={[0, -0.8, 0]}>
            <cylinderGeometry args={[0.2, 0.15, 1.2, 24]} />
            <meshStandardMaterial {...metal} />
          </mesh>
        </group>
      </group>

      {/* insert - plastic spacer between the metal parts */}
      <mesh
        name="insert"
        visible={!hidden.includes("insert")}
        position={[0, 0.1, 0]}
      >
        <cylinderGeometry args={[1.1, 1.1, 0.3, 48]} />
        <meshStandardMaterial {...plastic} />
      </mesh>

      {/* tibia - shin bone */}
      <mesh
        name="tibia"
        visible={!hidden.includes("tibia")}
        position={[0, -2.3 - spread * 1.8, 0]}
      >
        <cylinderGeometry args={[0.75, 0.5, 4, 32]} />
        <meshStandardMaterial {...bone} transparent opacity={opacity} />
      </mesh>

      {/* fibula - thin bone beside the tibia */}
      <mesh
        name="fibula"
        visible={!hidden.includes("fibula")}
        position={[0.7 + spread * 0.5, -2.5 - spread * 1.8, -0.25]}
      >
        <cylinderGeometry args={[0.15, 0.12, 3.4, 16]} />
        <meshStandardMaterial {...bone} transparent opacity={opacity} />
      </mesh>
    </group>
  );
}

export default KneeModel;
