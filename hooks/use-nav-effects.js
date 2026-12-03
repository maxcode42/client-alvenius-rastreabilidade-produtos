import { useEffect, useState } from "react";

// Regra única: efeitos de entrada/saída dos links do header só valem em
// desktop (lg+, 1024px) e sem `prefers-reduced-motion: reduce`.
// Mobile/drawer e usuários com movimento reduzido não recebem classes,
// fantasmas, atrasos nem layout shift.
export const NAV_EFFECTS_MIN_WIDTH = 1024;
export const NAV_EFFECTS_QUERY = `(min-width: ${NAV_EFFECTS_MIN_WIDTH}px) and (prefers-reduced-motion: no-preference)`;

function read() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.(NAV_EFFECTS_QUERY).matches)
  );
}

export function useNavEffects() {
  const [enabled, setEnabled] = useState(read);

  useEffect(() => {
    const mql = window.matchMedia?.(NAV_EFFECTS_QUERY);
    if (!mql) return undefined;
    const onChange = () => setEnabled(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return enabled;
}
