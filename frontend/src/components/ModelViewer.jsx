import { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Grid,
  Html,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";

import KneeModel from "./KneeModel";
import SkullModel from "./SkullModel";
import "./ModelViewer.css";

function ModelViewer({ modelKey }) {
  const controls = useRef();
  return (
    <div className="viewer">
      <Canvas camera={{ position: [6, 2, 8], fov: 40 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, 5]} intensity={1.2} />
        <directionalLight position={[-5, -2, -5]} intensity={0.4} />

        <Suspense fallback={<Html center>Loading model…</Html>}>
          {modelKey === "skull" ? <SkullModel /> : <KneeModel />}
        </Suspense>
        <Environment resolution={256}>
          <Lightformer intensity={2} position={[0, 5, 5]} scale={[10, 10, 1]} />
        </Environment>
        <ContactShadows
          position={[0, -4.39, 0]}
          opacity={0.35}
          blur={2.5}
          far={6}
        />
        <Grid
          position={[0, -4.4, 0]}
          infiniteGrid
          cellColor="#3FB8C1"
          sectionColor="#0E7C86"
          fadeDistance={30}
        />
        <OrbitControls ref={controls} makeDefault />
      </Canvas>
      <span className="corner top-left" />
      <span className="corner top-right" />
      <span className="corner bottom-left" />
      <span className="corner bottom-right" />

      <button className="viewer-reset" onClick={() => controls.current.reset()}>
        Reset view
      </button>
    </div>
  );
}

export default ModelViewer;
