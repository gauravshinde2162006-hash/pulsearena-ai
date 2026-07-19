/**
 * PulseArena AI — LTTB (Largest Triangle Three Buckets) Downsampling
 * 
 * Time-series downsampling algorithm for ECharts rendering.
 * Reduces N data points to M visually representative points while
 * preserving the shape of the data (peaks, valleys, trends).
 * 
 * Complexity: O(N) single pass
 * 
 * Used by: Analytics page, Crowd Intelligence charts, Sustainability gauges.
 */

/**
 * Downsample a time-series using LTTB algorithm.
 * @param {Array<[number, number]>} data - Array of [x, y] pairs (e.g., [timestamp, value])
 * @param {number} targetPoints - Desired number of output points
 * @returns {Array<[number, number]>} Downsampled data
 * Complexity: O(N)
 */
export function lttbDownsample(data, targetPoints) {
  const dataLength = data.length;

  // No downsampling needed
  if (targetPoints >= dataLength || targetPoints < 3) {
    return data.slice();
  }

  const sampled = [];
  const bucketSize = (dataLength - 2) / (targetPoints - 2);

  // Always keep the first point
  sampled.push(data[0]);

  let prevSelectedIdx = 0;

  for (let i = 0; i < targetPoints - 2; i++) {
    // Calculate the bucket range for this iteration
    const bucketStart = Math.floor((i + 1) * bucketSize) + 1;
    const bucketEnd = Math.min(Math.floor((i + 2) * bucketSize) + 1, dataLength - 1);

    // Calculate the average point of the NEXT bucket (for the triangle area calculation)
    const nextBucketStart = Math.floor((i + 2) * bucketSize) + 1;
    const nextBucketEnd = Math.min(Math.floor((i + 3) * bucketSize) + 1, dataLength - 1);

    let avgX = 0;
    let avgY = 0;
    const nextBucketLength = Math.max(1, nextBucketEnd - nextBucketStart);

    for (let j = nextBucketStart; j < nextBucketEnd && j < dataLength; j++) {
      avgX += data[j][0];
      avgY += data[j][1];
    }
    avgX /= nextBucketLength;
    avgY /= nextBucketLength;

    // Previous selected point
    const prevX = data[prevSelectedIdx][0];
    const prevY = data[prevSelectedIdx][1];

    // Find the point in the current bucket with the largest triangle area
    let maxArea = -1;
    let maxAreaIdx = bucketStart;

    for (let j = bucketStart; j < bucketEnd && j < dataLength; j++) {
      // Triangle area = 0.5 * |x1(y2 - y3) + x2(y3 - y1) + x3(y1 - y2)|
      const area = Math.abs(
        (prevX - avgX) * (data[j][1] - prevY) -
        (prevX - data[j][0]) * (avgY - prevY)
      );

      if (area > maxArea) {
        maxArea = area;
        maxAreaIdx = j;
      }
    }

    sampled.push(data[maxAreaIdx]);
    prevSelectedIdx = maxAreaIdx;
  }

  // Always keep the last point
  sampled.push(data[dataLength - 1]);

  return sampled;
}

/**
 * Downsample object-based time-series data.
 * @param {Array<Object>} data - Array of objects with x and y keys
 * @param {number} targetPoints - Desired number of output points
 * @param {string} xKey - Key for the x-axis value (default: 'x')
 * @param {string} yKey - Key for the y-axis value (default: 'y')
 * @returns {Array<Object>} Downsampled data
 */
export function lttbDownsampleObjects(data, targetPoints, xKey = 'x', yKey = 'y') {
  if (targetPoints >= data.length || targetPoints < 3) {
    return data.slice();
  }

  // Convert to [x, y] pairs with index tracking
  const indexed = data.map((d, i) => [d[xKey], d[yKey], i]);
  const sampledIndices = new Set();

  const bucketSize = (data.length - 2) / (targetPoints - 2);

  sampledIndices.add(0); // First

  let prevSelectedIdx = 0;

  for (let i = 0; i < targetPoints - 2; i++) {
    const bucketStart = Math.floor((i + 1) * bucketSize) + 1;
    const bucketEnd = Math.min(Math.floor((i + 2) * bucketSize) + 1, data.length - 1);

    const nextBucketStart = Math.floor((i + 2) * bucketSize) + 1;
    const nextBucketEnd = Math.min(Math.floor((i + 3) * bucketSize) + 1, data.length - 1);

    let avgX = 0, avgY = 0;
    const nextBucketLen = Math.max(1, nextBucketEnd - nextBucketStart);

    for (let j = nextBucketStart; j < nextBucketEnd && j < data.length; j++) {
      avgX += indexed[j][0];
      avgY += indexed[j][1];
    }
    avgX /= nextBucketLen;
    avgY /= nextBucketLen;

    const prevX = indexed[prevSelectedIdx][0];
    const prevY = indexed[prevSelectedIdx][1];

    let maxArea = -1;
    let maxAreaIdx = bucketStart;

    for (let j = bucketStart; j < bucketEnd && j < data.length; j++) {
      const area = Math.abs(
        (prevX - avgX) * (indexed[j][1] - prevY) -
        (prevX - indexed[j][0]) * (avgY - prevY)
      );
      if (area > maxArea) {
        maxArea = area;
        maxAreaIdx = j;
      }
    }

    sampledIndices.add(maxAreaIdx);
    prevSelectedIdx = maxAreaIdx;
  }

  sampledIndices.add(data.length - 1); // Last

  return [...sampledIndices].sort((a, b) => a - b).map(i => data[i]);
}
