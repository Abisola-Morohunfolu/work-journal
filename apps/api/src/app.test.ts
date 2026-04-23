import { afterEach, describe, expect, it } from "vitest";

import { buildApiApp } from "./app";

const fixedNow = () => new Date("2026-04-23T08:30:00.000Z");

const appsUnderTest: Array<ReturnType<typeof buildApiApp>> = [];

afterEach(async () => {
  await Promise.all(
    appsUnderTest.splice(0).map(async (app) => {
      await app.close();
    })
  );
});

describe("buildApiApp", () => {
  it("serves the root health endpoint", async () => {
    const app = buildApiApp({
      now: fixedNow
    });
    appsUnderTest.push(app);

    const response = await app.inject({
      method: "GET",
      url: "/health"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      service: "api",
      status: "ok",
      timestamp: "2026-04-23T08:30:00.000Z"
    });
  });

  it("serves the versioned health endpoint", async () => {
    const app = buildApiApp({
      now: fixedNow
    });
    appsUnderTest.push(app);

    const response = await app.inject({
      method: "GET",
      url: "/api/v1/health"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      service: "api",
      status: "ok",
      timestamp: "2026-04-23T08:30:00.000Z"
    });
  });
});
