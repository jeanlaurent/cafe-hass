#!/bin/sh
set -e

CONFIG_DIR=/usr/share/nginx/html/cafe-hass

# Escape a value for embedding in a JSON string.
# Handles backslash and double-quote, which are the only characters that
# appear in standard HA base-URLs and JWT long-lived tokens. Other JSON
# control characters (\n, \r, \t, etc.) are not expected in these values.
json_escape() {
    printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'
}

if [ -n "$HA_URL" ] && [ -n "$HA_TOKEN" ]; then
    ESCAPED_URL=$(json_escape "$HA_URL")
    ESCAPED_TOKEN=$(json_escape "$HA_TOKEN")
    printf '{"haUrl":"%s","haToken":"%s"}\n' "$ESCAPED_URL" "$ESCAPED_TOKEN" \
        > "$CONFIG_DIR/config.json"
    echo "cafe-hass: wrote runtime config.json (HA_URL=$HA_URL)"
else
    # Remove any stale config.json so the settings dialog is shown instead
    rm -f "$CONFIG_DIR/config.json"
    echo "cafe-hass: HA_URL/HA_TOKEN not set — config.json removed; use the settings dialog"
fi

exec "$@"
