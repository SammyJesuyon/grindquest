"use client";
import { create } from "zustand";

export type Toast = { id: number; icon: string; title: string; body?: string; tone?: "good" | "info" | "epic" };

type Ui = {
  toasts: Toast[];
  celebrate: number;
  push: (t: Omit<Toast, "id">) => void;
  dismiss: (id: number) => void;
  fireConfetti: () => void;
};

let n = 0;

export const useUi = create<Ui>((set) => ({
  toasts: [],
  celebrate: 0,
  push: (t) => {
    const id = ++n;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...t, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 3800);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
  fireConfetti: () => set((s) => ({ celebrate: s.celebrate + 1 })),
}));

export const toast = (t: Omit<Toast, "id">) => useUi.getState().push(t);
export const confetti = () => useUi.getState().fireConfetti();
