export interface ProjectDecision {
  q: string;
  a: string;
}

export interface ProjectVideo {
  src: string;
  poster: string;
  duration?: string;
  label: string;
  note: string;
}

export interface ProjectLink {
  type?: "repository" | "docs" | "demo";
  label: string;
  href: string;
}

export interface ProjectWorkflowItem {
  name: string;
  detail: string;
}

export interface ProjectWorkflowGroup {
  code: string;
  title: string;
  items: ProjectWorkflowItem[];
}

export interface ProjectImageCover {
  src: string;
  alt: string;
  badge: string;
}

export interface ProjectArchitectureImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface Project {
  id: string;
  num?: string;
  category: "opensource" | "enterprise";
  span?: "sm" | "md" | "lg";
  shortName?: string;
  domain?: string;
  badge?: string;
  name: string;
  period: string;
  role: string;
  summary: string;
  decisions?: ProjectDecision[];
  results?: string[];
  cover?: "infra" | "edu" | "assistant" | "report" | null;
  imageCover?: ProjectImageCover;
  architectureImage?: ProjectArchitectureImage;
  video?: ProjectVideo;
  links?: ProjectLink[];
  workflowGroups?: ProjectWorkflowGroup[];
  tags?: string[];
}

export { profile } from "./content";
