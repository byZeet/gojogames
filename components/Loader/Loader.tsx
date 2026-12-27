import React from "react";
import { Loader2 } from "lucide-react";

interface LoaderProps {
  fullScreen?: boolean;
}

const Loader: React.FC<LoaderProps> = ({ fullScreen = true }) => (
  <div
    className={`flex flex-col items-center justify-center gap-3 ${
      fullScreen ? "min-h-screen" : "py-20"
    }`}
    role="status"
    aria-label="Cargando"
  >
    <Loader2 className="w-7 h-7 text-[#3B82F6] animate-spin" strokeWidth={1.75} />
    <span className="text-xs font-mono text-[#71717A]">Cargando...</span>
  </div>
);

export default Loader;
