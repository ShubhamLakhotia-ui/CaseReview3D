import { useEffect } from "react";
import { Center, useGLTF } from "@react-three/drei";
import { MeshStandardMaterial } from "three";

// "Scattering Skull", Khronos glTF Sample Assets, CC0
const boneMaterial = new MeshStandardMaterial({
  color: "#e8e1d3",
  roughness: 0.7,
  transparent: true,
});

function SkullModel({ hidden, opacity }) {
  const { scene } = useGLTF("/models/skull.glb");

  // the file has a glassy material, use the same bone look as the knee instead
  useEffect(() => {
    scene.traverse((obj) => {
      if (obj.isMesh) obj.material = boneMaterial;
    });
  }, [scene]);

  useEffect(() => {
    boneMaterial.opacity = opacity;
  }, [opacity]);

  return (
    <Center>
      <primitive object={scene} scale={18} visible={!hidden.includes("skull")} />
    </Center>
  );
}

export default SkullModel;
