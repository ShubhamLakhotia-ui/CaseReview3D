import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Grid,
  Html,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";

import { api } from "../api";
import KneeModel from "./KneeModel";
import ShoulderModel from "./ShoulderModel";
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
  shoulder_implant: [
    ["scapula", "Scapula"],
    ["clavicle", "Clavicle"],
    ["glenoid", "Glenoid"],
    ["head", "Head"],
    ["stem", "Stem"],
    ["humerus", "Humerus"],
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

const SEVERITY = { low: "Low", medium: "Medium", high: "High" };
const SEVERITY_MEANING = {
  low: "minor, check at the next routine visit",
  medium: "needs a closer look",
  high: "urgent, act on it",
};
const PIN_COLORS = { low: "#0E7C86", medium: "#D97706", high: "#DC2626" };

function isShown(object, model) {
  for (let o = object; o; o = o.parent) {
    if (!o.visible) return false;
    if (o === model) return true;
  }
  return false;
}

function MarkerPin({ marker, showLabel, viewer, onHover }) {
  const pin = useRef();
  const scene = useThree((state) => state.scene);

  useFrame(() => {
    const part = marker.part && scene.getObjectByName(marker.part);
    const offset = part ? part.position : { x: 0, y: 0, z: 0 };
    pin.current.position.set(marker.x + offset.x, marker.y + offset.y, marker.z + offset.z);
  });

  return (
    <mesh
      ref={pin}
      position={[marker.x, marker.y, marker.z]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(marker.id);
      }}
      onPointerOut={() => onHover(null)}
    >
      <sphereGeometry args={[0.14, 16, 16]} />
      <meshStandardMaterial color={PIN_COLORS[marker.severity]} />
      {showLabel && (
        <Html portal={viewer} className="marker-label">
          {marker.label}
        </Html>
      )}
    </mesh>
  );
}

function ModelViewer({ caseId, modelKey, onChange }) {
  const controls = useRef();
  const viewer = useRef();
  const [tool, setTool] = useState(null);
  const [hidden, setHidden] = useState([]);
  const [opacity, setOpacity] = useState(1);
  const [markers, setMarkers] = useState([]);
  const [spread, setSpread] = useState(0);
  const [label, setLabel] = useState("");
  const [hovered, setHovered] = useState(null);
  const [pending, setPending] = useState(null);
  const [saving, setSaving] = useState(false);
  const savingNow = useRef(false);
  const [saveError, setSaveError] = useState("");
  const parts = PARTS[modelKey] ?? PARTS.knee_implant;
  const panel = useRef();
  const markersUrl = `/cases/${caseId}/markers`;
  const nextLabel = label.trim() || `Marker ${markers.length + 1}`;

  useEffect(() => {
    api(markersUrl).then(setMarkers);
  }, [markersUrl]);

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

    // three.js still hits hidden parts, so take the first hit that is shown
    const hit = e.intersections.find((h) => isShown(h.object, e.eventObject));
    if (!hit) return;

    // keep the point as it is when not exploded, plus the part it is on
    let part = hit.object;
    while (part && !part.userData.moves) part = part.parent;
    const point = hit.point.clone();
    if (part) point.sub(part.position);

    setPending({ part: part?.name ?? null, point: point.toArray(), shown: hit.point.toArray() });
    setSaveError("");
  }

  async function placeMarker(severity) {
    // a ref, because a fast double click comes before the state updates
    if (savingNow.current) return;
    savingNow.current = true;
    setSaving(true);
    const [x, y, z] = pending.point;
    try {
      const marker = await api(markersUrl, {
        method: "POST",
        body: JSON.stringify({ label: nextLabel, part: pending.part, severity, x, y, z }),
      });
      setMarkers((current) => [...current, marker]);
      onChange();
      setLabel("");
      setPending(null);
    } catch {
      setSaveError("Couldn't save the marker. Please try again.");
    } finally {
      savingNow.current = false;
      setSaving(false);
    }
  }

  async function renameMarker(marker, newLabel) {
    const label = newLabel.trim();
    if (!label || label === marker.label) return;

    const updated = await api(`${markersUrl}/${marker.id}`, {
      method: "PATCH",
      body: JSON.stringify({ label }),
    });
    setMarkers((current) => current.map((m) => (m.id === marker.id ? updated : m)));
    onChange();
  }

  async function removeMarker(marker) {
    if (!window.confirm(`Remove the marker "${marker.label}"?`)) return;

    await api(`${markersUrl}/${marker.id}`, { method: "DELETE" });
    setMarkers((current) => current.filter((m) => m.id !== marker.id));
    onChange();
  }

  function setView(position) {
    controls.current.object.position.set(...position);
    controls.current.target.set(0, 0, 0);
    controls.current.update();
  }

  return (
    <div ref={viewer} className={tool === "marker" ? "viewer placing" : "viewer"}>
      <Canvas camera={{ position: [9, 3, 12], fov: 40 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, 5]} intensity={1.2} />
        <directionalLight position={[-5, -2, -5]} intensity={0.4} />

        <Suspense fallback={<Html center portal={viewer}>Loading model…</Html>}>
          <group onClick={handleModelClick}>
            {modelKey === "skull" && <SkullModel hidden={hidden} opacity={opacity} />}
            {modelKey === "shoulder_implant" && (
              <ShoulderModel hidden={hidden} opacity={opacity} spread={spread} />
            )}
            {modelKey === "knee_implant" && (
              <KneeModel hidden={hidden} opacity={opacity} spread={spread} />
            )}
          </group>
        </Suspense>

        {markers.map((m) => (
          <MarkerPin
            key={m.id}
            marker={m}
            viewer={viewer}
            onHover={setHovered}
            // labels show on hover, or all of them while the marker panel is open
            showLabel={hovered === m.id || tool === "marker"}
          />
        ))}

        {pending && tool === "marker" && (
          <mesh position={pending.shown}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshStandardMaterial color="#EA580C" transparent opacity={0.5} />
            <Html portal={viewer} className="marker-confirm">
              <p>Place &ldquo;{nextLabel}&rdquo; here?</p>
              <div className="marker-confirm-buttons">
                {Object.entries(SEVERITY).map(([value, name]) => (
                  <button
                    key={value}
                    className={`severity-button ${value}`}
                    title={SEVERITY_MEANING[value]}
                    disabled={saving}
                    onClick={() => placeMarker(value)}
                  >
                    {name}
                  </button>
                ))}
                <button className="marker-cancel" onClick={() => setPending(null)}>
                  Cancel
                </button>
              </div>
              {saveError && <p className="marker-error">{saveError}</p>}
            </Html>
          </mesh>
        )}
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
          <input
            className="marker-input"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label, e.g. Possible fracture"
            aria-label="Label for the next marker"
            maxLength={100}
          />
          <p className="tool-hint">Then click the model and pick a level:</p>
          <ul className="severity-legend">
            {Object.entries(SEVERITY).map(([value, name]) => (
              <li key={value}>
                <span className={`severity-tag ${value}`}>{name}</span> {SEVERITY_MEANING[value]}
              </li>
            ))}
          </ul>
          {markers.map((m) => (
            <div key={m.id} className="marker-row">
              <input
                className="marker-name"
                defaultValue={m.label}
                aria-label="Marker label"
                maxLength={100}
                onBlur={(e) => renameMarker(m, e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && e.target.blur()}
              />
              <span className={`severity-tag ${m.severity}`}>{SEVERITY[m.severity]}</span>
              <button className="marker-remove" onClick={() => removeMarker(m)}>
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

      <p className="viewer-hint">Drag to rotate · Scroll to zoom · Right-drag to pan</p>

      <button className="viewer-reset" onClick={() => controls.current.reset()}>
        Reset view
      </button>
    </div>
  );
}

export default ModelViewer;
