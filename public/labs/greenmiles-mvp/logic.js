// src/features/dashboard/data.ts에서 계산에 쓰는 품목 필드와 표시 이름만 옮겼다.
(() => {
  "use strict";
  const skus = [
    { id: "sku-001", name: "저탄소 딸기 500g", distanceKm: 18, lowCarbonCertified: true },
    { id: "sku-002", name: "로컬 상추 200g", distanceKm: 12, lowCarbonCertified: true },
    { id: "sku-003", name: "친환경 토마토 1kg", distanceKm: 31, lowCarbonCertified: true },
    { id: "sku-004", name: "장거리 수입 바나나", distanceKm: 3800, lowCarbonCertified: false },
  ];
  const sampleAmount = 12000;
  function round(value, digits) {
    const factor = 10 ** digits;
    return Math.round(value * factor) / factor;
  }

  // claim/page.tsx의 지역 식품 판정과 calculate.ts의 수식·연산 순서 유지.
  function calculateReward(input) {
    if (!Number.isSafeInteger(input.amountKrw) || input.amountKrw < 0) {
      throw new RangeError("구매 금액은 0 이상의 안전한 원 단위 정수여야 합니다.");
    }
    if (!Number.isFinite(input.distanceKm) || input.distanceKm < 0) {
      throw new RangeError("운송 거리는 0 이상의 유한한 수여야 합니다.");
    }
    const localFood = input.distanceKm <= 50;
    const basePoints = Math.floor(input.amountKrw * 0.01);
    const localMultiplier = localFood ? 1.4 : 1;
    const certificationMultiplier = input.lowCarbonCertified ? 1.35 : 1;
    const distanceMultiplier = input.distanceKm <= 50 ? 1.25 : input.distanceKm <= 200 ? 1 : 0.7;
    const multiplier = round(localMultiplier * certificationMultiplier * distanceMultiplier, 2);
    const rewardPoints = input.amountKrw === 0 ? 0 : Math.max(Math.round(basePoints * multiplier), 1);
    const baselineKg = input.distanceKm * 0.00018;
    const localReductionRatio = localFood ? 0.42 : 0.08;
    const certificationReductionRatio = input.lowCarbonCertified ? 0.28 : 0;
    const reductionRatio = localReductionRatio + certificationReductionRatio;
    const estimatedCarbonContributionKg = round(input.amountKrw === 0 ? 0 : baselineKg * reductionRatio, 3);
    return {
      ...input, localFood, basePoints, localMultiplier, certificationMultiplier,
      distanceMultiplier, multiplier, rewardPoints, baselineKg, localReductionRatio,
      certificationReductionRatio, reductionRatio, estimatedCarbonContributionKg,
    };
  }

  function distanceSeries(before, after) {
    const distances = new Set([18, 50, 50.01, 200, 200.01, 3800, before.distanceKm, after.distanceKm]);
    return [...distances].sort((a, b) => a - b).map(distanceKm => ({
      distanceKm,
      results: [before, after].map(input => calculateReward({ ...input, distanceKm })),
    }));
  }

  function compare(before, after) {
    const points = after.rewardPoints - before.rewardPoints;
    const carbonKg = round(after.estimatedCarbonContributionKg - before.estimatedCarbonContributionKg, 3);
    const reversed = points * carbonKg < 0;
    const longerHasMore = (after.distanceKm - before.distanceKm) * carbonKg > 0;
    return { points, carbonKg, reversed, longerHasMore };
  }

  globalThis.GreenMiles = { skus, sampleAmount, calculateReward, distanceSeries, compare };
})();
