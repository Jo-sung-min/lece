import assert from "node:assert/strict";
import { test } from "node:test";
import { adDestinations } from "../src/app/admin/ad-destinations.ts";
import { buildCampaignUrl, buildAdBrief } from "../src/app/admin/ad-tools.ts";
import { threadsRequest } from "../src/app/admin/threads-brief.ts";

test("each channel has one main console and unique public links", () => {
  for (const key of ["id", "url"]) {
    assert.equal(new Set(adDestinations.map(link => link[key])).size, adDestinations.length);
  }
  for (const channel of ["meta", "google", "admob", "measurement"]) {
    assert.equal(adDestinations.filter(link => link.featured && link.channel === channel).length, 1);
  }
  for (const { url } of adDestinations) {
    assert.equal(new URL(url).protocol, "https:");
    assert.doesNotMatch(url, /(?:access_token|blogId|act|customerId|password)=/i);
  }
});

test("web tags preserve unrelated data, replace old tags and encode Korean text", () => {
  const link = new URL(buildCampaignUrl("https://example.com/?lang=ko&utm_content=old#install",
    "facebook", "paid_social", "한글 + 앱"));
  assert.equal(link.hash, "#install");
  assert.equal(link.searchParams.get("lang"), "ko");
  assert.equal(link.searchParams.get("utm_campaign"), "한글 + 앱");
  assert.equal(link.searchParams.has("utm_content"), false);
});

test("Play Store keeps its package and nests campaign data once in referrer", () => {
  const play = "https://play.google.com/store/apps/details?id=dev.example.game&hl=ko&referrer=custom%3D123";
  const tagged = buildCampaignUrl(play, "google", "cpc", "A&B", "1");
  const updated = new URL(buildCampaignUrl(tagged, "instagram", "paid_social", "A&B"));
  assert.equal(updated.searchParams.get("id"), "dev.example.game");
  assert.equal(updated.searchParams.get("hl"), "ko");
  assert.equal(updated.searchParams.has("utm_campaign"), false);
  const tags = new URLSearchParams(updated.searchParams.get("referrer"));
  assert.equal(tags.get("custom"), "123");
  assert.deepEqual(tags.getAll("utm_source"), ["instagram"]);
  assert.equal(tags.get("utm_campaign"), "A&B");
  assert.equal(tags.has("utm_content"), false);
});

test("do not generate empty, credential-bearing or malformed Play URLs", () => {
  for (const url of ["", "javascript:alert(1)", "http://example.com", "https://u:p@example.com",
    "https://example.com?access_token=secret", "https://play.google.com/store/apps/details?id=x"]) {
    assert.equal(buildCampaignUrl(url, "google", "cpc", "launch"), "");
  }
  assert.equal(buildCampaignUrl("https://example.com", "google", "cpc", " "), "");
});

test("AdMob reports omit spend, separate promotion from revenue and retain the approval step", () => {
  const draft = { appName: "테스트", appId: "test", packageName: "", landingUrl: "", platform: "admob",
    task: "monetize", campaign: "other-test", dailyBudget: "30000", period: "", goal: "", notes: "" };
  const result = buildAdBrief(draft, []);
  assert.match(result, /eCPM/);
  assert.doesNotMatch(result, /30000|other-test/);
  assert.match(result, /승인/);
});

test("Threads instructions require a single valid account and begin with read-only checks", () => {
  for (const value of ["", "@", "a@b", "https://threads.com/@demo", "a\npost", "name."]) {
    assert.equal(threadsRequest(value), "");
  }
  const result = threadsRequest("@sample_demo");
  assert.match(result, /@sample_demo/);
  assert.match(result, /예약하지 말고/);
  assert.match(result, /재시도하지 말고/);
});
