#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

gem install asciidoctor rouge
hugo ${HUGO_ARGS:-}
