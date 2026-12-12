import assert from "node:assert/strict";
import test from "node:test";
import { encryptToken } from "./auth.js";
import {
  BattleNetExpiredError,
  BattleNetFailure,
  buildAuthorizeUrl,
  clearBattlenetStateCookie,
  createBattlenetState,
  fetchBattleNetCharacters,
  listUserCharacters,
  mapUserCharacters,
  parseBattlenetState,
  setBattlenetStateCookie,
  validateBattlenetState,
} from "./authBattlenet.js";
import { log } from "./logger.js";

const STATE_MAX_AGE = String(10 * 60);

function cookieResponse() {
  const headers = [];
  return {
    headers,
    append(name, value) {
      headers.push([name, value]);
    },
  };
}

test("buildAuthorizeUrl uses the Battle.net authorize endpoint and wow.profile scope", () => {
  const previousId = process.env.BLIZZARD_CLIENT_ID;
  const previousApi = process.env.API_PUBLIC_URL;
  try {
    process.env.BLIZZARD_CLIENT_ID = "client-id";
    process.env.API_PUBLIC_URL = "https://api.example.test/";
    const url = new URL(buildAuthorizeUrl({ region: "eu", state: "state-value" }));
    assert.equal(url.origin + url.pathname, "https://oauth.battle.net/authorize");
    assert.equal(url.searchParams.get("client_id"), "client-id");
    assert.equal(url.searchParams.get("redirect_uri"), "https://api.example.test/api/auth/battlenet/callback");
    assert.equal(url.searchParams.get("response_type"), "code");
    assert.equal(url.searchParams.get("scope"), "wow.profile");
    assert.equal(url.searchParams.get("state"), "state-value");
    assert.equal(url.searchParams.get("region"), null);

    delete process.env.API_PUBLIC_URL;
    const fallback = new URL(buildAuthorizeUrl({ state: "abc" }));
    assert.equal(fallback.searchParams.get("redirect_uri"), "https://api.wowsim99.app/api/auth/battlenet/callback");
  } finally {
    if (previousId === undefined) delete process.env.BLIZZARD_CLIENT_ID;
    else process.env.BLIZZARD_CLIENT_ID = previousId;
    if (previousApi === undefined) delete process.env.API_PUBLIC_URL;
    else process.env.API_PUBLIC_URL = previousApi;
  }
});

test("the Battle.net state cookie lasts 10 minutes and must match the callback state", () => {
  const previousEnv = process.env.NODE_ENV;
  const previousDomain = process.env.AUTH_COOKIE_DOMAIN;
  try {
    delete process.env.NODE_ENV;
    delete process.env.AUTH_COOKIE_DOMAIN;
    const set = cookieResponse();
    setBattlenetStateCookie(set, "raw state", "eu");
    assert.deepEqual(set.headers, [[
      "Set-Cookie",
      `wowsim_bnet_state=raw%20state%3Aeu; HttpOnly; SameSite=Lax; Path=/; Max-Age=${STATE_MAX_AGE}`,
    ]]);
    assert.deepEqual(parseBattlenetState("raw state:eu"), { state: "raw state", region: "eu" });
    assert.deepEqual(validateBattlenetState("raw state:eu", "raw state"), { state: "raw state", region: "eu" });
    assert.equal(validateBattlenetState("raw state:eu", "other"), null);
    assert.equal(validateBattlenetState("raw state:kr", "raw state"), null);
    assert.equal(parseBattlenetState(""), null);

    process.env.NODE_ENV = "production";
    process.env.AUTH_COOKIE_DOMAIN = "wowsim99.app";
    const cleared = cookieResponse();
    clearBattlenetStateCookie(cleared);
    assert.equal(
      cleared.headers[0][1],
      "wowsim_bnet_state=; HttpOnly; SameSite=Lax; Path=/; Secure; Max-Age=0; Domain=wowsim99.app",
    );

    const state = createBattlenetState();
    assert.equal(Buffer.from(state, "base64url").length, 32);
  } finally {
    if (previousEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousEnv;
    if (previousDomain === undefined) delete process.env.AUTH_COOKIE_DOMAIN;
    else process.env.AUTH_COOKIE_DOMAIN = previousDomain;
  }
});

test("mapUserCharacters flattens accounts and sorts by level, then name", () => {
  const characters = mapUserCharacters({
    wow_accounts: [
      {
        characters: [
          {
            name: "Zed",
            level: 10,
            realm: { name: "Area 52", slug: "area-52" },
            playable_class: { name: "Mage" },
            faction: { name: "Horde" },
          },
          {
            name: "Ana",
            level: 80,
            realm: { name: "Stormrage", slug: "stormrage" },
            playable_class: { name: "Paladin" },
            faction: { name: "Alliance" },
          },
        ],
      },
      {
        characters: [
          {
            name: "Bea",
            level: 80,
            realm: { name: "Dalaran", slug: "dalaran" },
          },
        ],
      },
    ],
  }, "us", "midnight");

  assert.deepEqual(characters, [
    {
      name: "Ana",
      realm: "Stormrage",
      realmSlug: "stormrage",
      level: 80,
      className: "Paladin",
      faction: "Alliance",
      region: "us",
      game: "midnight",
    },
    {
      name: "Bea",
      realm: "Dalaran",
      realmSlug: "dalaran",
      level: 80,
      className: null,
      faction: null,
      region: "us",
      game: "midnight",
    },
    {
      name: "Zed",
      realm: "Area 52",
      realmSlug: "area-52",
      level: 10,
      className: "Mage",
      faction: "Horde",
      region: "us",
      game: "midnight",
    },
  ]);
  assert.deepEqual(mapUserCharacters({}, "eu", "forever"), []);
});

test("forever characters keep the profile slug and show a two-word name", () => {
  const characters = mapUserCharacters({
    wow_accounts: [{
      characters: [
        {
          name: "Digi",
          level: 60,
          realm: { name: "Netherwing", slug: "netherwing" },
          playable_class: { name: "Paladin" },
          faction: { name: "Alliance" },
          character: {
            href: "https://eu.api.blizzard.com/profile/wow/character/netherwing/digi-lightbringer?namespace=profile-forever-eu",
          },
        },
        {
          name: "Digi",
          surname: "Dawnblade",
          level: 60,
          realm: { name: "Netherwing", slug: "netherwing" },
          playable_class: { name: "Mage" },
          faction: { name: "Horde" },
          character: {
            href: "https://eu.api.blizzard.com/profile/wow/character/netherwing/digi%2Ddawnblade?namespace=profile-forever-eu",
          },
        },
        {
          name: "Xaryu",
          level: 70,
          realm: { name: "Benediction", slug: "benediction" },
          playable_class: { name: "Mage" },
          faction: { name: "Horde" },
          character: {
            href: "https://us.api.blizzard.com/profile/wow/character/benediction/xaryu-forever?namespace=profile-forever-us",
          },
        },
        {
          name: "Solo",
          level: 1,
          realm: { name: "Area 52", slug: "area-52" },
        },
      ],
    }],
  }, "eu", "forever");

  assert.deepEqual(characters.map((character) => [character.name, character.characterSlug, character.level]), [
    ["Xaryu", "xaryu-forever", 70],
    ["Digi Dawnblade", "digi-dawnblade", 60],
    ["Digi Lightbringer", "digi-lightbringer", 60],
    ["Solo", null, 1],
  ]);
  assert.equal(characters[2].realm, "Netherwing");
  assert.equal(characters[2].className, "Paladin");
  assert.equal(characters[2].game, "forever");
});

function jsonResponse(status, body) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
  };
}

test("fetchBattleNetCharacters loads Midnight and Forever and treats Forever 404 as none", async () => {
  const calls = [];
  const fetchImpl = (url) => {
    calls.push(url);
    if (url.includes("namespace=profile-forever-eu")) {
      return Promise.resolve(jsonResponse(404, { error: "missing" }));
    }
    return Promise.resolve(jsonResponse(200, {
      wow_accounts: [{
        characters: [{
          name: "Ana",
          level: 80,
          realm: { name: "Silvermoon", slug: "silvermoon" },
          playable_class: { name: "Paladin" },
          faction: { name: "Horde" },
        }],
      }],
    }));
  };

  const missingForever = await fetchBattleNetCharacters({
    accessToken: "token",
    region: "eu",
    fetchImpl,
  });
  assert.deepEqual(calls, [
    "https://eu.api.blizzard.com/profile/user/wow?namespace=profile-eu&locale=en_US",
    "https://eu.api.blizzard.com/profile/user/wow?namespace=profile-forever-eu&locale=en_US",
  ]);
  assert.deepEqual(missingForever, [{
    name: "Ana",
    realm: "Silvermoon",
    realmSlug: "silvermoon",
    level: 80,
    className: "Paladin",
    faction: "Horde",
    region: "eu",
    game: "midnight",
  }]);

  const both = await fetchBattleNetCharacters({
    accessToken: "token",
    region: "us",
    fetchImpl: (url) => Promise.resolve(jsonResponse(200, {
      wow_accounts: [{
        characters: [{
          name: url.includes("profile-forever-") ? "Zed" : "Ana",
          level: url.includes("profile-forever-") ? 70 : 10,
          realm: { name: "Area 52", slug: "area-52" },
          playable_class: { name: url.includes("profile-forever-") ? "Mage" : "Warrior" },
          faction: { name: "Horde" },
        }],
      }],
    })),
  });
  assert.deepEqual(both.map((character) => [character.name, character.game, character.level]), [
    ["Zed", "forever", 70],
    ["Ana", "midnight", 10],
  ]);

  await assert.rejects(
    () => fetchBattleNetCharacters({
      accessToken: "token",
      region: "us",
      fetchImpl: (url) => Promise.resolve(jsonResponse(url.includes("profile-forever-") ? 401 : 200, { wow_accounts: [] })),
    }),
    (error) => error instanceof BattleNetExpiredError,
  );
});

function worldResponse(url, statuses, bodies) {
  const game = url.includes("namespace=profile-forever-") ? "forever" : "midnight";
  return Promise.resolve(jsonResponse(statuses[game], bodies[game] ?? { wow_accounts: [] }));
}

function oneCharacter(name, level, className) {
  return {
    wow_accounts: [{
      characters: [{
        name,
        level,
        realm: { name: "Area 52", slug: "area-52" },
        playable_class: { name: className },
        faction: { name: "Horde" },
      }],
    }],
  };
}

test("a missing Midnight profile still returns Forever characters", async () => {
  const characters = await fetchBattleNetCharacters({
    accessToken: "token",
    region: "us",
    fetchImpl: (url) => worldResponse(url, { midnight: 404, forever: 200 }, {
      forever: oneCharacter("Zed", 60, "Mage"),
    }),
  });
  assert.deepEqual(characters.map((character) => [character.name, character.game, character.level]), [
    ["Zed", "forever", 60],
  ]);
});

test("a missing Forever profile still returns Midnight characters", async () => {
  const characters = await fetchBattleNetCharacters({
    accessToken: "token",
    region: "us",
    fetchImpl: (url) => worldResponse(url, { midnight: 200, forever: 404 }, {
      midnight: oneCharacter("Ana", 90, "Paladin"),
    }),
  });
  assert.deepEqual(characters.map((character) => [character.name, character.game]), [
    ["Ana", "midnight"],
  ]);
});

test("both missing profiles return an empty character list", async () => {
  const characters = await fetchBattleNetCharacters({
    accessToken: "token",
    region: "eu",
    fetchImpl: (url) => worldResponse(url, { midnight: 404, forever: 404 }, {}),
  });
  assert.deepEqual(characters, []);
});

test("one failed world still returns the world that loaded", async () => {
  const characters = await fetchBattleNetCharacters({
    accessToken: "token",
    region: "us",
    fetchImpl: (url) => worldResponse(url, { midnight: 500, forever: 200 }, {
      forever: oneCharacter("Zed", 60, "Mage"),
    }),
  });
  assert.deepEqual(characters.map((character) => [character.name, character.game]), [
    ["Zed", "forever"],
  ]);
});

test("a non-200 non-404 world logs only the world and status", async () => {
  const warnings = [];
  const original = log.warn;
  log.warn = (event, details) => {
    warnings.push({ event, details });
  };
  try {
    await fetchBattleNetCharacters({
      accessToken: "secret-token",
      region: "us",
      fetchImpl: (url) => worldResponse(url, { midnight: 200, forever: 503 }, {
        midnight: oneCharacter("Ana", 90, "Paladin"),
      }),
    });
  } finally {
    log.warn = original;
  }
  assert.deepEqual(warnings, [{
    event: "battlenet_characters",
    details: { world: "forever", status: 503 },
  }]);
  assert.equal(JSON.stringify(warnings).includes("secret-token"), false);
  assert.equal(JSON.stringify(warnings).includes("Ana"), false);
});

function linkedAccountDb(account) {
  let calls = 0;
  function chain(rows) {
    const query = {
      from: () => query,
      innerJoin: () => query,
      leftJoin: () => query,
      where: () => query,
      orderBy: () => query,
      limit: () => Promise.resolve(rows),
    };
    return query;
  }
  return {
    select() {
      calls += 1;
      if (calls === 1) {
        return chain([{
          id: 7,
          email: null,
          emailHash: null,
          emailEncrypted: null,
          emailVerifiedAt: new Date(),
          battleTag: null,
          oauthAccountId: 3,
          battleTagEncrypted: null,
        }]);
      }
      return chain([account]);
    },
  };
}

async function withTokenSecret(run) {
  const previous = process.env.AUTH_TOKEN_SECRET;
  process.env.AUTH_TOKEN_SECRET = "test-auth-token-secret";
  try {
    return await run();
  } finally {
    if (previous === undefined) delete process.env.AUTH_TOKEN_SECRET;
    else process.env.AUTH_TOKEN_SECRET = previous;
  }
}

function signedInRequest() {
  return { headers: { cookie: "wowsim_session=session-token" } };
}

test("an expired Battle.net token returns 401", async () => {
  await withTokenSecret(async () => {
    const result = await listUserCharacters(
      linkedAccountDb({
        accessTokenEnc: encryptToken("access-token"),
        tokenExpiresAt: new Date(Date.now() + 60 * 1000),
        region: "us",
      }),
      signedInRequest(),
      () => Promise.resolve(jsonResponse(401, {})),
    );
    assert.equal(result.status, 401);
    assert.equal(result.body.error, "Battle.net session expired, sign in again");
    assert.equal(result.body.code, "BATTLENET_EXPIRED");
  });
});

test("both worlds failing returns 502", async () => {
  await withTokenSecret(async () => {
    await assert.rejects(
      () => fetchBattleNetCharacters({
        accessToken: "token",
        region: "us",
        fetchImpl: () => Promise.resolve(jsonResponse(500, {})),
      }),
      (error) => error instanceof BattleNetFailure,
    );
    const result = await listUserCharacters(
      linkedAccountDb({
        accessTokenEnc: encryptToken("access-token"),
        tokenExpiresAt: new Date(Date.now() + 60 * 1000),
        region: "us",
      }),
      signedInRequest(),
      () => Promise.resolve(jsonResponse(500, {})),
    );
    assert.equal(result.status, 502);
    assert.equal(result.body.error, "Could not load Battle.net characters");
  });
});
