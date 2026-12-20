function trimmedNonBlank(value) {
    if (typeof value !== "string") {
        return null;
    }

    const trimmed = value.trim();
    return trimmed || null;
}

module.exports = { trimmedNonBlank };
