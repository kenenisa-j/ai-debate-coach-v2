import { create } from "zustand";
import { PERSONAS } from "@/lib/personas";

export interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  fallacies?: string[];
}

export interface Telemetry {
  logic: number;
  evidence: number;
  persuasion: number;
}

export interface DebateState {
  // Turn State
  isUserTurn: boolean;
  isAnalyzing: boolean;
  isEvaluating: boolean;
  currentRound: number;
  userInputDisabled: boolean;

  // Debate Configuration & Content
  selectedPersona: string;
  debateTopic: string;
  userSide: "Pro" | "Con";
  // New fields
  difficulty: "EASY" | "MEDIUM" | "HARD";
  userStance: "AFFIRMATIVE" | "NEGATIVE";
  messages: Message[];
  telemetry: Telemetry;
  detectedFallacies: string[];
  evaluationResult: any | null;

  // Actions
  startNewDebate: (topic: string, side: "Pro" | "Con", personaId: string) => void;
  submitArgument: (text: string) => Promise<void>;
  evaluateDebate: (userId: string, debateId: string) => Promise<void>;
  resetDebate: () => void;
  setDifficulty: (difficulty: "EASY" | "MEDIUM" | "HARD") => void;
  setUserStance: (stance: "AFFIRMATIVE" | "NEGATIVE") => void;
}

// Simple logic to detect fallacies in user text for simulation
function detectFallacies(text: string): string[] {
  const fallacies: string[] = [];
  const lowercase = text.toLowerCase();

  // Appeal to emotion
  if (lowercase.includes("feel") || lowercase.includes("hope") || lowercase.includes("hate") || lowercase.includes("sad") || lowercase.includes("terrible")) {
    fallacies.push("Appeal to Emotion: Prioritizes sentiment over factual evidence.");
  }
  // Ad Hominem
  if (lowercase.includes("you are") || lowercase.includes("stupid") || lowercase.includes("clueless") || lowercase.includes("corrupt") || lowercase.includes("biased")) {
    fallacies.push("Ad Hominem: Attacks the opponent's character rather than their argument.");
  }
  // Hasty Generalization
  if (lowercase.includes("always") || lowercase.includes("never") || lowercase.includes("everyone") || lowercase.includes("nobody")) {
    fallacies.push("Hasty Generalization: Reaches a broad conclusion based on insufficient or absolute terms.");
  }
  // Weak / Empty Argument
  if (text.trim().split(/\s+/).length < 6) {
    fallacies.push("Insufficient Substance: The claim lacks sufficient semantic elaboration or warrant.");
  }

  return fallacies;
}

// Simple logic to calculate telemetry based on argument structure
function analyzeTelemetry(text: string, current: Telemetry): Telemetry {
  const words = text.trim().split(/\s+/);
  const lowercase = text.toLowerCase();

  // Base scoring calculation
  let logicBonus = 0;
  let evidenceBonus = 0;
  let persuasionBonus = 0;

  // Logic indicators
  if (lowercase.includes("therefore") || lowercase.includes("because") || lowercase.includes("consequently") || lowercase.includes("thus") || lowercase.includes("leads to")) {
    logicBonus += 15;
  }
  if (lowercase.includes("if") && lowercase.includes("then")) {
    logicBonus += 10;
  }

  // Evidence indicators (numbers, citation-like words)
  const hasNumbers = /\d+/.test(lowercase);
  if (hasNumbers) {
    evidenceBonus += 15;
  }
  if (lowercase.includes("percent") || lowercase.includes("%") || lowercase.includes("statistics") || lowercase.includes("study") || lowercase.includes("source") || lowercase.includes("report") || lowercase.includes("evidence")) {
    evidenceBonus += 15;
  }

  // Persuasion indicators (rhetorical questions, emotive but strong adjectives, clear structuring)
  if (lowercase.includes("why") || lowercase.includes("how") || lowercase.includes("critical") || lowercase.includes("essential") || lowercase.includes("clear") || lowercase.includes("undeniable")) {
    persuasionBonus += 15;
  }
  if (words.length > 25) {
    logicBonus += 10;
    evidenceBonus += 5;
    persuasionBonus += 10;
  }

  // Calculate new values clamped between 10 and 100
  const logic = Math.min(100, Math.max(10, current.logic + logicBonus - (words.length < 10 ? 15 : 0)));
  const evidence = Math.min(100, Math.max(10, current.evidence + evidenceBonus - (hasNumbers ? 0 : 10)));
  const persuasion = Math.min(100, Math.max(10, current.persuasion + persuasionBonus - (words.length < 8 ? 20 : 0)));

  return { logic, evidence, persuasion };
}

export const useDebateStore = create<DebateState>((set, get) => ({
  isUserTurn: true,
  isAnalyzing: false,
  isEvaluating: false,
  currentRound: 1,
  userInputDisabled: false,

  selectedPersona: "AGGRESSIVE_LAWYER",
  debateTopic: "AI Regulation",
  userSide: "Pro",
  // New defaults
  difficulty: "MEDIUM",
  userStance: "AFFIRMATIVE",
  messages: [],
  telemetry: { logic: 50, evidence: 50, persuasion: 50 },
  detectedFallacies: [],
  evaluationResult: null,

  startNewDebate: (topic, side, personaId) => {
    const persona = PERSONAS[personaId] || PERSONAS.AGGRESSIVE_LAWYER;
    
    const initialMsg: Message = {
      id: "initial-ai",
      sender: "ai",
      text: persona.initialGreeting,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    set({
      debateTopic: topic,
      userSide: side,
      selectedPersona: personaId,
      // New state defaults
      difficulty: "MEDIUM",
      userStance: "AFFIRMATIVE",
      messages: [initialMsg],
      currentRound: 1,
      isUserTurn: true,
      isAnalyzing: false,
      userInputDisabled: false,
      telemetry: { logic: 50, evidence: 50, persuasion: 50 },
      detectedFallacies: [],
      evaluationResult: null,
    });
  },

  submitArgument: async (text) => {
    if (!text.trim()) return;

    const currentMessages = get().messages;
    const userMsgId = `user-msg-${Date.now()}`;
    const userTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // 1. Detect fallacies and calculate new telemetry
    const fallacies = detectFallacies(text);
    const newTelemetry = analyzeTelemetry(text, get().telemetry);

    const userMessage: Message = {
      id: userMsgId,
      sender: "user",
      text: text,
      timestamp: userTimestamp,
      fallacies: fallacies,
    };

    // 2. Set loading states and add user message
    set({
      messages: [...currentMessages, userMessage],
      isUserTurn: false,
      isAnalyzing: true,
      userInputDisabled: true,
      telemetry: newTelemetry,
      detectedFallacies: fallacies,
    });

    // 3. Simulate AI response delay
    await new Promise((resolve) => setTimeout(resolve, 2500));

    // 4. Generate AI Rebuttal
    const persona = PERSONAS[get().selectedPersona] || PERSONAS.AGGRESSIVE_LAWYER;
    const topic = get().debateTopic;
    const side = get().userSide;

    // Find custom rebuttal if available, otherwise use default
    const customMatch = persona.rebuttals.find(
      (r) => r.topic.toLowerCase() === topic.toLowerCase()
    );

    let rebuttalText = "";
    if (customMatch) {
      rebuttalText = side === "Pro" ? customMatch.conRebuttal : customMatch.proRebuttal;
    } else {
      rebuttalText = side === "Pro" ? persona.defaultConRebuttal : persona.defaultProRebuttal;
    }

    // Dynamic addition to AI response to make it look active
    const rounds = get().currentRound;
    const roundSuffixes = [
      " Critically examine your thesis.",
      " Address this point directly or concede.",
      " The burden of proof remains entirely on your side.",
      " Your response fails to address the core issue."
    ];
    rebuttalText += roundSuffixes[rounds % roundSuffixes.length];

    const aiMessage: Message = {
      id: `ai-msg-${Date.now()}`,
      sender: "ai",
      text: rebuttalText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // 5. Update state and complete turn
    set((state) => ({
      messages: [...state.messages, aiMessage],
      currentRound: state.currentRound + 1,
      isAnalyzing: false,
      isUserTurn: true,
      userInputDisabled: false,
    }));
  },

  evaluateDebate: async (userId: string, debateId: string) => {
    set({ isEvaluating: true });
    try {
      const transcript = get().messages
        .map((m) => `${m.sender === "user" ? "User" : "Opponent"}: ${m.text}`)
        .join("\n\n");

      const response = await fetch("/api/debate/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          debateId,
          userId,
          transcript,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to retrieve evaluation");
      }

      const result = await response.json();
      set({ evaluationResult: result });
      
      localStorage.setItem(`debate-eval-${debateId}`, JSON.stringify({
        result,
        messages: get().messages,
        topic: get().debateTopic,
        userSide: get().userSide,
        persona: get().selectedPersona
      }));

    } catch (error) {
      console.error("Evaluation error:", error);
      throw error;
    } finally {
      set({ isEvaluating: false });
    }
  },

  resetDebate: () => {
    set({
      messages: [],
      currentRound: 1,
      isUserTurn: true,
      isAnalyzing: false,
      isEvaluating: false,
      userInputDisabled: false,
      telemetry: { logic: 50, evidence: 50, persuasion: 50 },
      detectedFallacies: [],
      evaluationResult: null,
    });
  },
  
  setDifficulty: (difficulty) => set({ difficulty }),
  setUserStance: (stance) => set({ userStance: stance }),
}));
