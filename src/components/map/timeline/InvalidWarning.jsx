import { AlertCircle } from "lucide-react";

export default function InvalidWarning() {
  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-999 max-w-lg">
      <div className="bg-orange-50 border border-orange-200 rounded-lg px-6 py-4 shadow-lg">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-orange-800 font-medium">
              Impossible d'afficher la frise chronologique
            </p>
            <p className="text-orange-700 text-sm mt-1">
              Aucun point n'a de dates d'installation et de retrait complètes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
