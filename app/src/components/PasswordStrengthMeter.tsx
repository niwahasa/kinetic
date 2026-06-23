import { Check, X } from "lucide-react";
import { useMemo } from "react";

type Requirement = {
  label: string;
  met: boolean;
};

type PasswordStrengthMeterProps = {
  password: string;
  onStrengthChange?: (isValid: boolean) => void;
};

export default function PasswordStrengthMeter({
  password,
  onStrengthChange,
}: PasswordStrengthMeterProps) {
  const requirements = useMemo<Requirement[]>(() => {
    return [
      { label: "At least 8 characters long", met: password.length >= 8 },
      { label: "Contains an uppercase letter", met: /[A-Z]/.test(password) },
      { label: "Contains a lowercase letter", met: /[a-z]/.test(password) },
      { label: "Contains a number (0-9)", met: /[0-9]/.test(password) },
      { label: "Contains a special character (!@#$%^&*)", met: /[^A-Za-z0-9]/.test(password) },
    ];
  }, [password]);

  const score = useMemo(() => {
    if (!password) return 0;
    return requirements.filter((req) => req.met).length;
  }, [password, requirements]);

  const strengthInfo = useMemo(() => {
    switch (score) {
      case 0:
        return { label: "Very Weak", color: "bg-red-500", text: "text-red-500" };
      case 1:
        return { label: "Weak", color: "bg-orange-500", text: "text-orange-500" };
      case 2:
        return { label: "Fair", color: "bg-yellow-500", text: "text-yellow-500" };
      case 3:
        return { label: "Strong", color: "bg-green-500", text: "text-green-500" };
      case 4:
      case 5:
        return { label: "Very Strong", color: "bg-emerald-500", text: "text-emerald-500" };
      default:
        return { label: "Very Weak", color: "bg-red-500", text: "text-red-500" };
    }
  }, [score]);

  // Call onStrengthChange when the validation state changes
  const isValid = score >= 4;
  useMemo(() => {
    onStrengthChange?.(isValid);
  }, [isValid, onStrengthChange]);

  if (!password) return null;

  return (
    <div className="mt-3 space-y-3">
      {/* Strength indicator bar */}
      <div className="space-y-1">
        <div className="flex justify-between items-center text-xs">
          <span className="text-[#d6cbab]/70">Password Strength:</span>
          <span className={`font-semibold ${strengthInfo.text} transition-colors duration-300`}>
            {strengthInfo.label}
          </span>
        </div>
        <div className="flex gap-1.5 h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
          {[1, 2, 3, 4, 5].map((index) => (
            <div
              key={index}
              className={`h-full flex-1 rounded-full transition-all duration-500 ${
                index <= score ? strengthInfo.color : "bg-white/10"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Requirements checklist */}
      <div className="grid grid-cols-1 gap-1.5 pt-1.5 border-t border-white/5">
        {requirements.map((req, i) => (
          <div
            key={i}
            className={`flex items-center gap-2 text-xs transition-colors duration-300 ${
              req.met ? "text-[#fffdf5]/90" : "text-[#d6cbab]/50"
            }`}
          >
            {req.met ? (
              <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            ) : (
              <X className="w-3.5 h-3.5 text-red-500/70 shrink-0" />
            )}
            <span>{req.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
