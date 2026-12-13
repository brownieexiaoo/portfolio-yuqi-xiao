import { createContext, useContext } from "react";

export type ModalTarget =
  | { type: "project"; id: string }
  | { type: "method"; id: string }
  | { type: "thread"; id: string }
  | { type: "skills" }
  | null;

export type RailApi = {
  activeId: string;
  goTo: (id: string) => void;
  theme: "dark" | "light";
  toggleTheme: () => void;
  modal: ModalTarget;
  openModal: (target: Exclude<ModalTarget, null>) => void;
  closeModal: () => void;
};

export const RailContext = createContext<RailApi>({
  activeId: "top",
  goTo: () => {},
  theme: "dark",
  toggleTheme: () => {},
  modal: null,
  openModal: () => {},
  closeModal: () => {},
});

export function useRail() {
  return useContext(RailContext);
}
