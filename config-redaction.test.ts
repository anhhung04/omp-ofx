import { expect, test } from "bun:test";
import { redactSecrets } from "./tools/_ofx";

test("redacts sensitive scalars and subtrees without hiding unrelated settings", () => {
  expect(redactSecrets({
    ai: { model: "local-model", api_token: ["fake-token", "fake-backup-token"] },
    providers: [{ name: "local", password: { value: "fake-password" } }],
    recovery_code_secret: 1234,
    retries: 3,
  })).toEqual({
    ai: { model: "local-model", api_token: "***" },
    providers: [{ name: "local", password: "***" }],
    recovery_code_secret: "***",
    retries: 3,
  });
});

test("redacts values selected by a dotted path without masking a missing key", () => {
  expect(redactSecrets(1234, "ai.api_key")).toBe("***");
  expect(redactSecrets("fake-token", "ai.api_token.primary")).toBe("***");
  expect(redactSecrets(undefined, "ai.api_key")).toBeUndefined();
});
