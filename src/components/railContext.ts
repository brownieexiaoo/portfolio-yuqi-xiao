import { createContext, useContext } from "react";

export type ModalTarget =
  | { type: "project"; id: string }
  | { type: "method"; id: string }
  | { type: "thread"; id: string }
  | { type: "skills" }
  | null;

export type RailApi = {
  activeId: string;
  activeIndex: number;
  totalSections: number;
  atStart: boolean;
  goTo: (id: string) => void;
  stepSection: (delta: -1 | 1) => void;
  theme: "dark" | "light";
  toggleTheme: () => void;
  modal: ModalTarget;
  openModal: (target: Exclude<ModalTarget, null>) => void;
  closeModal: () => void;
};

export type RailContextValue = RailApi;

export const RailContext = createContext<RailApi>({
  activeId: "top",
  activeIndex: 1,
  totalSections: 6,
  atStart: true,
  goTo: () => {},
  stepSection: () => {},
  theme: "dark",
  toggleTheme: () => {},
  modal: null,
  openModal: () => {},
  closeModal: () => {},
});

export function useRail() {
  return useContext(RailContext);
}
