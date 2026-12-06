#!/bin/bash
# scratch probe, not for PR
SEED=${1:-FL-4}
ARG="{\"weight\":{\"windup\":0.75,\"recovery\":1,\"hitstop\":1.5,\"dodgeIFrame\":1.3636363636363635,\"damage\":1},\"encounter\":\"area:gauntlet\",\"seed\":\"$SEED\",\"pilot\":\"survivor\",\"build\":null,\"sidestep\":false}"
PK_TRACE=${PK_TRACE:-3} timeout 600 node --experimental-strip-types --no-warnings tests/harness/sweep-encounter.mjs "$ARG" > /tmp/tr.log 2>&1
echo RC=$?
echo "Tlines $(grep -c '^T ' /tmp/tr.log)"
head -c 600 /tmp/tr.log | head -n 3 | cut -c1-300
