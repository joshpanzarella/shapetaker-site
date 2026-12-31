export type RiffGymDoc = { id: string; data: Record<string, unknown> };

/** Account storage. Leave it out and progress stays in the visitor's browser. */
export type RiffGymStore = {
  load(): Promise<RiffGymDoc[]>;
  save(id: string, data: Record<string, unknown>): Promise<void>;
};

export function mountRiffGym(
  root: HTMLElement,
  options?: { sounds?: string; store?: RiffGymStore | null; debug?: boolean },
): { destroy(): void };
