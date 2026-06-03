/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AttachedFile {
  id: string;
  name: string;
  type: string;
  size: number;
  content: string; // Base64 or text representation depending on type
  url?: string;
}

export interface ModelOpinion {
  modelId: string;
  modelName: string;
  developer: string;
  avatarColor: string;
  response: string;
  confidence: number; // 0 to 100
}

export interface SynthesisSummary {
  masterAnswer: string;
  consensusScore: number; // 0 to 100
  confidenceScore: number; // 0 to 100
  modelAgreements: string[];
  modelDisagreements: string[];
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  files?: AttachedFile[];
  // Synthesized-specific fields (only for assistant messages)
  isSynthesized?: boolean;
  opinions?: ModelOpinion[];
  synthesis?: SynthesisSummary;
}

export interface AIModelNode {
  id: string;
  name: string;
  developer: string;
  description: string;
  avatarColor: string;
  defaultEnabled: boolean;
}

export interface CleanerRule {
  id: string;
  extension: string;
  folderName: string;
  enabled: boolean;
}

export interface MockFile {
  name: string;
  size: string;
  type: string;
  dateAdded: string;
  organizingFolder?: string;
  status: "pending" | "organized" | "deleted";
}
