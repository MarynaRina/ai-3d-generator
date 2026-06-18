"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Html, OrbitControls, useGLTF } from "@react-three/drei";
interface Viewer3DProps {
  url: string;
  autoRotate?: boolean;
  wireframe?: boolean;
}
const Loader = () => (
  <Html center>
    <div className="rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs text-slate-200">
      Loading 3D model...
    </div>
  </Html>
);

function Model({ url, wireframe }: { url: string; wireframe: boolean }) {
  const resolvedUrl = url.startsWith("/") ? url : `/api/proxy?url=${encodeURIComponent(url)}`;
  const gltf = useGLTF(resolvedUrl, true);

  useEffect(() => {
    gltf.scene.traverse((obj) => {
      const mat = (obj as any).material;
      if (Array.isArray(mat)) mat.forEach((m: any) => "wireframe" in m && (m.wireframe = wireframe));
      else if (mat && "wireframe" in mat) mat.wireframe = wireframe;
    });
  }, [gltf, wireframe]);

  return <primitive object={gltf.scene} />;
}

export default function Viewer3D({ url, autoRotate = true, wireframe = false }: Viewer3DProps) {
  return (
    <div className="h-full w-full">
      <Canvas camera={{ position: [0, 1.5, 4], fov: 45, near: 0.1, far: 100 }}>
        <color attach="background" args={["#020617"]} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 8, 4]} intensity={1.2} />
        <directionalLight position={[-4, 6, -4]} intensity={0.5} />
        <Suspense fallback={<Loader />}>
          <Model url={url} wireframe={wireframe} />
          <Environment preset="city" />
        </Suspense>
        <OrbitControls
          enablePan
          enableZoom
          enableRotate
          autoRotate={autoRotate}
          autoRotateSpeed={1.2}
          minDistance={1.2}
          maxDistance={8}
          target={[0, 1, 0]}
        />
      </Canvas>
    </div>
  );
}