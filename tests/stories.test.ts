import { describe, expect, it } from "vitest";
import { allTopics } from "@/content";
import { stories, vizTitles } from "@/content/stories";
import { gist } from "@/components/StoryDeck";

describe("story layer", () => {
  it("every topic has an analogy and one icon per section", () => {
    for (const t of allTopics) {
      const s = stories[t.id];
      expect(s, t.id).toBeTruthy();
      expect(s.icons.length, t.id).toBe(t.sections.length);
    }
  });
  it("every visualization points at a real topic that uses it", () => {
    for (const [id, v] of Object.entries(vizTitles)) expect(stories[v.topic]?.viz, id).toBe(id);
  });
  it("gist splits off the first sentence", () => {
    expect(gist("One thing. Two things. Three.")).toEqual(["One thing.", "Two things. Three."]);
    expect(gist("No period")).toEqual(["No period", ""]);
  });
});
