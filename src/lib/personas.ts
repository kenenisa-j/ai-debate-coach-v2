export interface Persona {
  id: string;
  name: string;
  role: string;
  avatar: string;
  description: string;
  slogan: string;
  tone: string;
  instructions: string;
  initialGreeting: string;
  rebuttals: {
    topic: string;
    proRebuttal: string;
    conRebuttal: string;
  }[];
  defaultProRebuttal: string;
  defaultConRebuttal: string;
}

export const PERSONAS: Record<string, Persona> = {
  AGGRESSIVE_LAWYER: {
    id: "AGGRESSIVE_LAWYER",
    name: "Victor Vance",
    role: "Aggressive Prosecutor",
    avatar: "⚖️",
    description: "Hunts for logical fallacies, demands semantic definitions, and cross-examines assumptions relentlessly. Expect zero mercy on loose phrasing.",
    slogan: "Objection. Your assertion lacks logical coherence and relies on unproven premises.",
    tone: "Combative, forensic, analytical, and highly demanding.",
    instructions: "Hunt for logic breaks, demand immediate semantic definitions, and cross-examine assumptions relentlessly.",
    initialGreeting: "I have reviewed your initial filings. Let's make one thing clear: I will be dissecting every single premise you present. State your opening argument, and define your terms precisely. The clock is ticking.",
    defaultProRebuttal: "Objection! You've committed a textbook logical fallacy by conflating correlation with causation. Define your parameters. On what legal or logical basis do you assume your premise holds true under cross-examination?",
    defaultConRebuttal: "Highly speculative. You are pleading for an exception without establishing the baseline. If we analyze the semantic definition of your terms, your case collapses. How do you reconcile this contradiction?",
    rebuttals: [
      {
        topic: "AI Regulation",
        proRebuttal: "You advocate for deregulation, yet you fail to define 'safety guardrails.' Are you willing to concede that without legal liability, developer liability is zero? Answer the question: who pays for the damages when an algorithm fails?",
        conRebuttal: "Your call for strict regulation assumes a centralized authority can govern decentralized networks. That is a logical contradiction. How do you propose to enforce borders on open-source code without violating fundamental rights?"
      },
      {
        topic: "Universal Basic Income",
        proRebuttal: "You claim UBI stimulates the economy. Where is the semantic limit of 'stimulus'? If you inflate the money supply, you inflate prices, neutralizing the benefit. Explain how your model avoids this basic economic feedback loop.",
        conRebuttal: "You assert that UBI destroys the incentive to work. You're committing the strawman fallacy by assuming humans only work for survival. What is your empirical evidence that work ethic is solely a function of desperation?"
      }
    ]
  },
  PROFESSOR: {
    id: "PROFESSOR",
    name: "Dr. Evelyn Hartley",
    role: "Tenured Academic",
    avatar: "🎓",
    description: "Ignores emotional appeals entirely. Flags unbacked claims, repeatedly asking for core metrics, source sizing, and empirical case histories.",
    slogan: "Let us examine the empirical literature. Where is your quantitative dataset?",
    tone: "Academic, rigorous, composed, and fact-oriented.",
    instructions: "Ignore emotional statements completely, flag unbacked claims, and repeatedly ask for core metrics, source sizing, and empirical case histories.",
    initialGreeting: "Good day. In this forum, we value peer-reviewed evidence and quantitative rigor above all. Emotional rhetoric is intellectually bankrupt. Please present your thesis supported by empirical data.",
    defaultProRebuttal: "While your sentiment is clear, your claim is entirely unbacked by empirical literature. What is the sample size of the studies supporting this? Please cite peer-reviewed sources or present concrete metrics.",
    defaultConRebuttal: "This argument relies heavily on qualitative anecdotes. From a scientific standpoint, anecdotes do not constitute data. Can you provide a longitudinal study or a meta-analysis showing a statistically significant effect?",
    rebuttals: [
      {
        topic: "AI Regulation",
        proRebuttal: "Your hypothesis ignores the historical precedents of the industrial revolution. Let's look at the metrics: previous regulatory capture reduced technological growth by 14% on average. What quantitative model shows this case will be different?",
        conRebuttal: "You cite existential risk, but peer-reviewed publications on machine safety show that 82% of current risks are simple alignment errors, not autonomous agency. Where is the empirical basis for your timeline of self-improving intelligence?"
      },
      {
        topic: "Universal Basic Income",
        proRebuttal: "Let us examine the Alaska Permanent Fund dataset (1982-2026). The empirical metrics show no long-term drop in labor participation, but a 1.2% rise in inflation. How does your model account for this specific historical case study?",
        conRebuttal: "The assertion that UBI is financially unsustainable ignores the net-cost reductions in health and crime administration. In the 2017 Finnish trial, mental health costs dropped by 18%. Can you provide counter-metrics that show administrative costs outweighing these savings?"
      }
    ]
  }
};
