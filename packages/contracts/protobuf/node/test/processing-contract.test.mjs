import { readFile } from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";
import {
  processingV1Methods,
  processingV1Package,
  processingV1ProtoPath,
  processingV1Service,
} from "../gen/processing-v1.mjs";

test("processing v1 contract exposes the expected Node metadata", async () => {
  const proto = await readFile(processingV1ProtoPath, "utf8");

  assert.match(proto, new RegExp(`package ${processingV1Package};`));
  assert.match(proto, new RegExp(`service ${processingV1Service} \\{`));

  for (const method of processingV1Methods) {
    assert.match(proto, new RegExp(`rpc ${method}\\(`));
  }
});
