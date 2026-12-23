
const patternSchedule = [
    // 모몽가 등장 전
    { distance: 125, type: "snow" },
    { distance: 205, type: "bird" },
    { distance: 270, type: "snow" },
    { distance: 325, type: "bird" },
    { distance: 385, type: "snow" },
    { distance: 465, type: "bird" },

    // 모몽가 등장 후
    { distance: 650, type: "snow" },
    { distance: 700, type: "bird" },
    { distance: 745, type: "snow" },
    { distance: 825, type: "bird" },
    { distance: 865, type: "bird" }
];

let nextPatternIndex = 0;


// 패턴 초기화
export function resetPatterns() {
    nextPatternIndex = 0;
}


// 거리 기준 장애물 생성
export function updatePatterns(currentDistance) {

    const triggeredPatterns = [];

    while (
        nextPatternIndex < patternSchedule.length &&
        currentDistance >=
        patternSchedule[nextPatternIndex].distance
    ) {

        triggeredPatterns.push(
            patternSchedule[nextPatternIndex]
        );

        nextPatternIndex++;
    }

    return triggeredPatterns;
}
