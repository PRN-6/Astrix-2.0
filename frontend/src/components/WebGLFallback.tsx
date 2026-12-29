interface WebGLFallbackProps {
  reason?: string;
}

export function WebGLFallback({
  reason = 'Interactive 3D rendering is unavailable on this device. All event information and registration remain fully accessible.',
}: WebGLFallbackProps) {
  return (
    <div
      role="status"
      className="rounded border border-stone-800 bg-stone-900/60 p-6 text-sm text-stone-300"
    >
      <p className="text-xs uppercase tracking-[0.24em] text-[#c8a27a]">Accessible Mode</p>
      <p className="mt-2 leading-relaxed">{reason}</p>
    </div>
  );
}
