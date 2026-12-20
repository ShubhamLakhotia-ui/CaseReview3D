const bone = { color: "#e8e1d3", roughness: 0.7 };
const metal = { color: "#c9d1d9", metalness: 0.5, roughness: 0.3 };
const plastic = { color: "#e9f1f4", roughness: 0.35 };

// shoulder implant built from basic shapes
// spread: 0 = normal, 1 = fully exploded
function ShoulderModel({ hidden, opacity, spread }) {
  const move = (k) => [k * spread, 0, 0];

  return (
    <group position={[0, 1.5, 0]}>
      {/* scapula - shoulder blade */}
      <group
        name="scapula"
        userData={{ moves: true }}
        visible={!hidden.includes("scapula")}
        position={move(-1.6)}
      >
        <mesh position={[-1.9, -0.55, -0.3]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.5, 1.5, 0.2, 3]} />
          <meshStandardMaterial {...bone} transparent opacity={opacity} />
        </mesh>
        <mesh position={[-0.1, 1, -0.2]} scale={[1, 0.25, 0.5]}>
          <sphereGeometry args={[0.8, 32, 16]} />
          <meshStandardMaterial {...bone} transparent opacity={opacity} />
        </mesh>
      </group>

      {/* clavicle - collarbone */}
      <group
        name="clavicle"
        userData={{ moves: true }}
        visible={!hidden.includes("clavicle")}
        position={move(-1.6)}
      >
        <mesh position={[-1.9, 1.25, 0.3]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.15, 0.15, 3, 16]} />
          <meshStandardMaterial {...bone} transparent opacity={opacity} />
        </mesh>
      </group>

      {/* glenoid - plastic socket */}
      <group
        name="glenoid"
        userData={{ moves: true }}
        visible={!hidden.includes("glenoid")}
        position={move(-0.8)}
      >
        <mesh position={[-0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.45, 0.45, 0.15, 32]} />
          <meshStandardMaterial {...plastic} />
        </mesh>
      </group>

      {/* head - metal ball */}
      <group
        name="head"
        userData={{ moves: true }}
        visible={!hidden.includes("head")}
        position={move(0.3)}
      >
        <mesh scale={[0.55, 1, 1]}>
          <sphereGeometry args={[0.7, 32, 16]} />
          <meshStandardMaterial {...metal} />
        </mesh>
      </group>

      {/* stem - metal rod inside the humerus */}
      <group
        name="stem"
        userData={{ moves: true }}
        visible={!hidden.includes("stem")}
        position={move(1)}
      >
        <mesh position={[0.55, -0.25, 0]} rotation={[0, 0, Math.PI / 4]}>
          <cylinderGeometry args={[0.18, 0.2, 0.6, 24]} />
          <meshStandardMaterial {...metal} />
        </mesh>
        <mesh position={[0.8, -1.6, 0]}>
          <cylinderGeometry args={[0.22, 0.1, 2.6, 24]} />
          <meshStandardMaterial {...metal} />
        </mesh>
      </group>

      {/* humerus - upper arm bone */}
      <group
        name="humerus"
        userData={{ moves: true }}
        visible={!hidden.includes("humerus")}
        position={move(1.6)}
      >
        <mesh position={[0.8, -2.4, 0]}>
          <cylinderGeometry args={[0.5, 0.35, 4, 32]} />
          <meshStandardMaterial {...bone} transparent opacity={opacity} />
        </mesh>
        <mesh position={[1.1, -0.45, 0]}>
          <sphereGeometry args={[0.3, 32, 16]} />
          <meshStandardMaterial {...bone} transparent opacity={opacity} />
        </mesh>
      </group>
    </group>
  );
}

export default ShoulderModel;
