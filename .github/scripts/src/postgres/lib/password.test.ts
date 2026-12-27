import { expect, test } from "bun:test";

import { generatePassword } from "./password";

test("generatePassword returns URL-safe alphanumeric passwords of the requested length", () => {
  const passwords = Array.from({ length: 200 }, () => generatePassword());

  for (const password of passwords) {
    expect(password).toMatch(/^[A-Za-z0-9]{40}$/);
  }
  expect(new Set(passwords).size).toBe(passwords.length);
  expect(generatePassword(12)).toHaveLength(12);
});
