import { describe, expect, it } from "vitest";
import {
  canTransitionComplaint,
  complaintRequiresResolution,
  complaintRequiresReopenReason,
} from "../src/complaints";

describe("cycle de vie des réclamations", () => {
  it("autorise le parcours nominal", () => {
    expect(canTransitionComplaint("open", "qualification")).toBe(true);
    expect(canTransitionComplaint("qualification", "assigned")).toBe(true);
    expect(canTransitionComplaint("assigned", "in_progress")).toBe(true);
    expect(canTransitionComplaint("in_progress", "resolved")).toBe(true);
    expect(canTransitionComplaint("resolved", "closed")).toBe(true);
  });

  it("interdit de sauter la résolution", () => {
    expect(canTransitionComplaint("open", "resolved")).toBe(false);
    expect(canTransitionComplaint("assigned", "closed")).toBe(false);
  });

  it("autorise la réouverture uniquement depuis closed", () => {
    expect(canTransitionComplaint("closed", "open")).toBe(true);
    expect(canTransitionComplaint("resolved", "open")).toBe(false);
    expect(complaintRequiresReopenReason("closed", "open")).toBe(true);
  });

  it("exige une résolution pour resolved et closed", () => {
    expect(complaintRequiresResolution("resolved")).toBe(true);
    expect(complaintRequiresResolution("closed")).toBe(true);
    expect(complaintRequiresResolution("in_progress")).toBe(false);
  });
});
