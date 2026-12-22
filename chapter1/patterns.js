
const patternSchedule = [
    { time: 5, type: "snow" },
    { time: 9, type: "bird" },
    { time: 13, type: "snow" },
    { time: 16, type: "bird" },

    { time: 20, type: "snow" },
    { time: 23, type: "bird" },
    { time: 27, type: "snow" },
    { time: 30, type: "bird" },

    { time: 34, type: "snow" },
    { time: 37, type: "bird" }
];

let nextPatternIndex = 0;

export function resetPatterns() {
    nextPatternIndex = 0;
}

export function updatePatterns(elapsedSeconds) {
    const triggeredPatterns = [];

    while (
        nextPatternIndex < patternSchedule.length &&
        elapsedSeconds >= patternSchedule[nextPatternIndex].time
    ) {
        triggeredPatterns.push(
            patternSchedule[nextPatternIndex]
        );

        nextPatternIndex++;
    }

    return triggeredPatterns;
}
