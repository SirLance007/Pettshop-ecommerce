import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getPerformanceReport,
  measureComponentRender,
  recordMetric,
  trackInteraction
} from '../performance.js';

describe('performance utilities', () => {
  it('reports the average and most recent recorded value', () => {
    const metricName = `checkout-test-${Date.now()}`;
    recordMetric(metricName, 20);
    recordMetric(metricName, 40);

    const report = getPerformanceReport();

    assert.equal(report.general[metricName].average, 30);
    assert.equal(report.general[metricName].samples, 2);
    assert.equal(report.general[metricName].lastValue, 40);
  });

  it('keeps metrics under their category', () => {
    const interactionName = `add-to-cart-test-${Date.now()}`;
    trackInteraction(interactionName, 75);

    const report = getPerformanceReport();

    assert.equal(report.interactions[interactionName].lastValue, 75);
    assert.equal(report.general[interactionName], undefined);
  });

  it('records a component render duration', () => {
    const componentName = `ProductCardTest${Date.now()}`;
    const finishMeasurement = measureComponentRender(componentName);
    finishMeasurement();

    const report = getPerformanceReport();

    assert.equal(report.interactions[`${componentName}_render`].samples, 1);
    assert.ok(report.interactions[`${componentName}_render`].lastValue >= 0);
  });
});
