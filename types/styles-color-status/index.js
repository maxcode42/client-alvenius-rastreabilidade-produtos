"use client";

export function styleColorStatus(acronym) {
  const colorStatus = {
    RE: "bg-amber-400 text-amber-950",
    EX: "bg-teal-400 text-teal-950",
    PU: "bg-orange-400 text-orange-950",
    FI: "bg-green-500 text-green-950",
    RV: "bg-lime-400 text-lime-950",
    SU: "bg-red-400 text-red-950",
    RO: "bg-sky-500 text-sky-950",
    SC: "bg-orange-400 text-orange-950",
    PV: "bg-teal-400 text-teal-950",
    NF: "bg-lime-400 text-lime-950",
    EM: "bg-stone-300 text-stone-700",
    default: "bg-stone-400 text-stone-950",
  };

  return colorStatus?.[acronym] || colorStatus.default;
}
