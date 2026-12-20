import { Suspense, useEffect, useRef, useState } from "react";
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

const PARTS = {
  knee_implant: [
    ["femur", "Femur"],
    ["patella", "Patella"],
    ["implant", "Implant"],
    ["insert", "Insert"],
    ["tibia", "Tibia"],
    ["fibula", "Fibula"],
  ],
  skull: [["skull", "Skull"]],
};

const TOOLS = [
  ["parts", "Parts"],
  ["opacity", "Opacity"],
  ["marker", "Marker"],
  ["views", "Views"],
  ["explode", "Explode"],
];

const VIEWS = [
  ["Front", [0, 0.5, 15]],
  ["Side", [15, 0.5, 0]],
  ["Top", [0, 15, 0.01]],
];

function ModelViewer({ modelKey }) {
  const controls = useRef();
  const [tool, setTool] = useState(null);
  const [hidden, setHidden] = useState([]);
  const [opacity, setOpacity] = useState(1);
  const [markers, setMarkers] = useState([]);
  const [spread, setSpread] = useState(0);
  const nextMarker = useRef(1);
  const parts = PARTS[modelKey] ?? PARTS.knee_implant;
  const panel = useRef();

  // close the panel on an outside click (not for markers, they need model clicks)
  useEffect(() => {
    if (!tool || tool === "marker") return;

    function handleClick(e) {
      if (!panel.current?.contains(e.target) && !e.target.closest(".tool-rail")) {
        setTool(null);
      }
    }

    document.addEventListener("pointerdown", handleClick);
    return () => document.removeEventListener("pointerdown", handleClick);
  }, [tool]);

  function togglePart(name) {
    setHidden((current) =>
      current.includes(name) ? current.filter((p) => p !== name) : [...current, name],
    );
  }

  function handleModelClick(e) {
    // nearest surface only, and skip drags
    e.stopPropagation();
    if (tool !== "marker" || e.delta > 4) return;

    const id = nextMarker.current++;
    setMarkers((current) => [...current, { id, label: `M${id}`, position: e.point.toArray() }]);
  }

  function removeMarker(id) {
    setMarkers((current) => current.filter((m) => m.id !== id));
  }

  function setView(position) {
    controls.current.object.position.set(...position);
    controls.current.target.set(0, 0, 0);
    controls.current.update();
  }

  return (
    <div className={tool === "marker" ? "viewer placing" : "viewer"}>
      <Canvas camera={{ position: [9, 3, 12], fov: 40 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, 5]} intensity={1.2} />
        <directionalLight position={[-5, -2, -5]} intensity={0.4} />

        <Suspense fallback={<Html center>Loading model…</Html>}>
          <group onClick={handleModelClick}>
            {modelKey === "skull" ? (
              <SkullModel hidden={hidden} opacity={opacity} />
            ) : (
              <KneeModel hidden={hidden} opacity={opacity} spread={spread} />
            )}
          </group>
        </Suspense>

        {markers.map((m) => (
          <mesh key={m.id} position={m.position}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial color="#EA580C" />
            <Html className="marker-label">{m.label}</Html>
          </mesh>
        ))}
        <Environment resolution={256}>
          <Lightformer intensity={2} position={[0, 5, 5]} scale={[10, 10, 1]} />
        </Environment>
        <ContactShadows
          position={[0, -6.29, 0]}
          opacity={0.35}
          blur={2.5}
          far={6}
        />
        <Grid
          position={[0, -6.3, 0]}
          infiniteGrid
          cellColor="#3FB8C1"
          sectionColor="#0E7C86"
          fadeDistance={30}
        />
        <OrbitControls ref={controls} makeDefault />
      </Canvas>

      <div className="tool-rail">
        {TOOLS.map(([value, label]) => (
          <button
            key={value}
            className={tool === value ? "tool active" : "tool"}
            aria-pressed={tool === value}
            onClick={() => setTool(tool === value ? null : value)}
          >
            {label}
          </button>
        ))}
      </div>

      {tool === "parts" && (
        <div className="tool-panel" ref={panel}>
          <p className="tool-panel-title">Show or hide parts</p>
          {parts.map(([name, label]) => (
            <label key={name} className="tool-check">
              <input
                type="checkbox"
                checked={!hidden.includes(name)}
                onChange={() => togglePart(name)}
              />
              {label}
            </label>
          ))}
        </div>
      )}

      {tool === "opacity" && (
        <div className="tool-panel" ref={panel}>
          <label className="tool-panel-title" htmlFor="opacity">
            Bone opacity <span className="mono">{Math.round(opacity * 100)}%</span>
          </label>
          <input
            id="opacity"
            className="tool-slider"
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
          />
        </div>
      )}

      {tool === "marker" && (
        <div className="tool-panel" ref={panel}>
          <p className="tool-panel-title">Markers</p>
          <p className="tool-hint">Click the model to place a marker.</p>
          {markers.map((m) => (
            <div key={m.id} className="marker-row">
              <span className="mono">{m.label}</span>
              <button className="marker-remove" onClick={() => removeMarker(m.id)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {tool === "views" && (
        <div className="tool-panel" ref={panel}>
          <p className="tool-panel-title">Standard views</p>
          <div className="view-buttons">
            {VIEWS.map(([label, position]) => (
              <button key={label} className="tool" onClick={() => setView(position)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {tool === "explode" && modelKey === "skull" && (
        <div className="tool-panel" ref={panel}>
          <p className="tool-panel-title">Exploded view</p>
          <p className="tool-hint">This model is a single piece, so it can't be exploded.</p>
        </div>
      )}

      {tool === "explode" && modelKey !== "skull" && (
        <div className="tool-panel" ref={panel}>
          <label className="tool-panel-title" htmlFor="spread">
            Exploded view <span className="mono">{Math.round(spread * 100)}%</span>
          </label>
          <input
            id="spread"
            className="tool-slider"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={spread}
            onChange={(e) => setSpread(Number(e.target.value))}
          />
        </div>
      )}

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
