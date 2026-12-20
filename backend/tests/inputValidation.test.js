const test = require("node:test");
const assert = require("node:assert/strict");
const { trimmedNonBlank } = require("../utils/inputValidation");

test("trimmedNonBlank rejects empty and whitespace-only text", () => {
    for (const value of ["", " ", "\t", "\r\n"]) {
        assert.equal(trimmedNonBlank(value), null);
    }
});

test("trimmedNonBlank returns trimmed non-empty text", () => {
    assert.equal(trimmedNonBlank("  Client name \t"), "Client name");
    assert.equal(trimmedNonBlank(null), null);
});
