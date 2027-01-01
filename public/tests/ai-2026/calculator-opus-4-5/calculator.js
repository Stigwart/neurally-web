
        (function() {
            'use strict';

            var defaults = {
                people: 120,
                adoption: 60,
                hours: 5,
                weeks: 44,
                productive: 30,
                hourly: 38,
                licence: 25,
                training: 40,
                setup: 60
            };

            var scenarios = {
                cautious: {
                    people: 120,
                    adoption: 40,
                    hours: 3,
                    weeks: 44,
                    productive: 20,
                    hourly: 38,
                    licence: 25,
                    training: 50,
                    setup: 80
                },
                expected: {
                    people: 120,
                    adoption: 60,
                    hours: 5,
                    weeks: 44,
                    productive: 30,
                    hourly: 38,
                    licence: 25,
                    training: 40,
                    setup: 60
                },
                ambitious: {
                    people: 120,
                    adoption: 80,
                    hours: 7,
                    weeks: 44,
                    productive: 50,
                    hourly: 38,
                    licence: 25,
                    training: 30,
                    setup: 40
                }
            };

            var elements = {
                people: { slider: document.getElementById('people-slider'), input: document.getElementById('people-input') },
                adoption: { slider: document.getElementById('adoption-slider'), input: document.getElementById('adoption-input') },
                hours: { slider: document.getElementById('hours-slider'), input: document.getElementById('hours-input') },
                weeks: { slider: document.getElementById('weeks-slider'), input: document.getElementById('weeks-input') },
                productive: { slider: document.getElementById('productive-slider'), input: document.getElementById('productive-input') },
                hourly: { slider: document.getElementById('hourly-slider'), input: document.getElementById('hourly-input') },
                licence: { slider: document.getElementById('licence-slider'), input: document.getElementById('licence-input') },
                training: { slider: document.getElementById('training-slider'), input: document.getElementById('training-input') },
                setup: { slider: document.getElementById('setup-slider'), input: document.getElementById('setup-input') }
            };

            function getValues() {
                return {
                    people: Math.max(0, parseFloat(elements.people.input.value) || 0),
                    adoption: Math.max(0, Math.min(100, parseFloat(elements.adoption.input.value) || 0)),
                    hours: Math.max(0, parseFloat(elements.hours.input.value) || 0),
                    weeks: Math.max(0, parseFloat(elements.weeks.input.value) || 0),
                    productive: Math.max(0, Math.min(100, parseFloat(elements.productive.input.value) || 0)),
                    hourly: Math.max(0, parseFloat(elements.hourly.input.value) || 0),
                    licence: Math.max(0, parseFloat(elements.licence.input.value) || 0),
                    training: Math.max(0, parseFloat(elements.training.input.value) || 0),
                    setup: Math.max(0, parseFloat(elements.setup.input.value) || 0)
                };
            }

            function calculate(v) {
                var regularUsers = v.people * (v.adoption / 100);
                var hoursSaved = regularUsers * v.hours * v.weeks;
                var valueOnPaper = hoursSaved * v.hourly;
                var valueCountable = valueOnPaper * (v.productive / 100);
                var licenceCost = v.people * v.licence * 12;
                var yearlyRunning = licenceCost + (v.training * 1000);
                var setupCost = v.setup * 1000;
                var firstYearResult = valueCountable - yearlyRunning - setupCost;

                var netAnnualBenefit = valueCountable - yearlyRunning;
                var paybackMonths = null;
                if (netAnnualBenefit > 0 && setupCost > 0) {
                    paybackMonths = setupCost / (netAnnualBenefit / 12);
                } else if (setupCost === 0 && netAnnualBenefit >= 0) {
                    paybackMonths = 0;
                }

                var breakEvenShare = null;
                if (valueOnPaper > 0) {
                    breakEvenShare = ((yearlyRunning + setupCost) / valueOnPaper) * 100;
                }

                var monthlyRunning = yearlyRunning / 12;
                var monthlyBenefit = valueCountable / 12;
                var monthlyNet = monthlyBenefit - monthlyRunning;

                var cumulative = [];
                var runningTotal = -setupCost;
                for (var m = 1; m <= 36; m++) {
                    runningTotal += monthlyNet;
                    cumulative.push({ month: m, value: runningTotal });
                }

                return {
                    regularUsers: regularUsers,
                    hoursSaved: hoursSaved,
                    valueOnPaper: valueOnPaper,
                    valueCountable: valueCountable,
                    yearlyRunning: yearlyRunning,
                    setupCost: setupCost,
                    firstYearResult: firstYearResult,
                    paybackMonths: paybackMonths,
                    breakEvenShare: breakEvenShare,
                    totalFirstYearCost: yearlyRunning + setupCost,
                    cumulative: cumulative,
                    monthlyNet: monthlyNet
                };
            }

            function formatCurrency(value) {
                if (!isFinite(value)) return '—';
                var absValue = Math.abs(value);
                var sign = value < 0 ? '-' : '';

                if (absValue >= 1000000) {
                    return sign + '£' + (absValue / 1000000).toFixed(1) + 'm';
                } else if (absValue >= 1000) {
                    return sign + '£' + Math.round(absValue).toLocaleString('en-GB');
                } else {
                    return sign + '£' + Math.round(absValue);
                }
            }

            function formatShortCurrency(value) {
                if (!isFinite(value)) return '—';
                var absValue = Math.abs(value);
                var sign = value < 0 ? '-' : '';

                if (absValue >= 1000000) {
                    return sign + '£' + (absValue / 1000000).toFixed(1) + 'm';
                } else if (absValue >= 1000) {
                    return sign + '£' + Math.round(absValue / 1000) + 'k';
                } else {
                    return sign + '£' + Math.round(absValue);
                }
            }

            function findMostImpactful(baseValues, baseResult) {
                var sensitivities = [];
                var keys = ['people', 'adoption', 'hours', 'weeks', 'productive', 'hourly', 'licence', 'training', 'setup'];
                var labels = {
                    people: 'number of people given tools',
                    adoption: 'adoption rate',
                    hours: 'hours saved per user',
                    weeks: 'working weeks',
                    productive: 'share of saved time put to good use',
                    hourly: 'hourly cost',
                    licence: 'licence cost',
                    training: 'training cost',
                    setup: 'setup cost'
                };

                for (var i = 0; i < keys.length; i++) {
                    var key = keys[i];
                    var testValues = {};
                    for (var k in baseValues) {
                        testValues[k] = baseValues[k];
                    }

                    if (key === 'adoption' || key === 'productive') {
                        testValues[key] = Math.min(100, testValues[key] + 10);
                    } else {
                        testValues[key] = testValues[key] + Math.max(1, testValues[key] * 0.1);
                    }

                    var testCalc = calculate(testValues);
                    var impact = testCalc.firstYearResult - baseResult;

                    sensitivities.push({
                        key: key,
                        label: labels[key],
                        impact: Math.abs(impact),
                        rawImpact: impact
                    });
                }

                sensitivities.sort(function(a, b) { return b.impact - a.impact; });
                return sensitivities[0];
            }

            function generateExplanation(calc, values) {
                var firstYear = calc.firstYearResult;
                var mostImpactful = findMostImpactful(values, firstYear);

                var mainSentence;
                if (firstYear > 500) {
                    mainSentence = 'This investment returns ' + formatCurrency(firstYear) + ' in its first year.';
                } else if (firstYear < -500) {
                    mainSentence = 'This investment loses ' + formatCurrency(Math.abs(firstYear)) + ' in its first year.';
                } else {
                    mainSentence = 'This investment roughly breaks even in its first year.';
                }

                var impactSentence = '';
                if (mostImpactful && mostImpactful.impact >= 1000) {
                    var roundedImpact = Math.round(mostImpactful.impact / 1000) * 1000;
                    var direction = mostImpactful.rawImpact > 0 ? 'add' : 'reduce by';
                    
                    if (mostImpactful.key === 'adoption' || mostImpactful.key === 'productive') {
                        impactSentence = ' The input with the biggest impact is the ' + mostImpactful.label + '—raising it by 10 percentage points would ' + direction + ' roughly ' + formatShortCurrency(roundedImpact) + ' to the result.';
                    } else {
                        impactSentence = ' The input with the biggest impact is the ' + mostImpactful.label + '.';
                    }
                }

                return mainSentence + impactSentence;
            }

            function renderBarChart(calc) {
                var container = document.getElementById('bar-chart');
                var maxValue = Math.max(calc.valueOnPaper, calc.valueCountable, calc.totalFirstYearCost, 1);
                var maxHeight = 160;

                function barHeight(value) {
                    if (maxValue === 0 || !isFinite(value)) return 4;
                    return Math.max(4, (value / maxValue) * maxHeight);
                }

                container.innerHTML = 
                    '<div class="bar-group">' +
                        '<div class="bar-wrapper">' +
                            '<div class="bar paper" style="height: ' + barHeight(calc.valueOnPaper) + 'px">' +
                                '<span class="bar-value">' + formatShortCurrency(calc.valueOnPaper) + '</span>' +
                            '</div>' +
                        '</div>' +
                        '<div class="bar-label">Value on paper</div>' +
                    '</div>' +
                    '<div class="bar-group">' +
                        '<div class="bar-wrapper">' +
                            '<div class="bar countable" style="height: ' + barHeight(calc.valueCountable) + 'px">' +
                                '<span class="bar-value">' + formatShortCurrency(calc.valueCountable) + '</span>' +
                            '</div>' +
                        '</div>' +
                        '<div class="bar-label">Countable value</div>' +
                    '</div>' +
                    '<div class="bar-group">' +
                        '<div class="bar-wrapper">' +
                            '<div class="bar cost" style="height: ' + barHeight(calc.totalFirstYearCost) + 'px">' +
                                '<span class="bar-value">' + formatShortCurrency(calc.totalFirstYearCost) + '</span>' +
                            '</div>' +
                        '</div>' +
                        '<div class="bar-label">First-year costs</div>' +
                    '</div>';
            }

            function renderLineChart(calc) {
                var container = document.getElementById('line-chart-container');
                var data = calc.cumulative;
                var values = data.map(function(d) { return d.value; });

                var minVal = Math.min.apply(null, values.concat([0]));
                var maxVal = Math.max.apply(null, values.concat([0]));
                
                if (minVal === maxVal) {
                    minVal = minVal - 1000;
                    maxVal = maxVal + 1000;
                }

                var range = maxVal - minVal;
                var padding = range * 0.12;
                var chartMin = minVal - padding;
                var chartMax = maxVal + padding;
                var chartRange = chartMax - chartMin;

                var svgWidth = 100;
                var svgHeight = 180;

                function xPos(month) {
                    return ((month - 1) / 35) * svgWidth;
                }

                function yPos(value) {
                    return svgHeight - ((value - chartMin) / chartRange) * svgHeight;
                }

                var paybackMonth = null;
                for (var i = 0; i < data.length; i++) {
                    if (data[i].value >= 0) {
                        if (i === 0) {
                            paybackMonth = 1;
                        } else if (data[i - 1].value < 0) {
                            var prevVal = data[i - 1].value;
                            var currVal = data[i].value;
                            paybackMonth = i + (0 - prevVal) / (currVal - prevVal);
                        }
                        break;
                    }
                }

                var pathD = 'M ' + xPos(1) + ' ' + yPos(data[0].value);
                for (var j = 1; j < data.length; j++) {
                    pathD += ' L ' + xPos(data[j].month) + ' ' + yPos(data[j].value);
                }

                var zeroY = yPos(0);

                var yLabels = [];
                for (var k = 0; k < 5; k++) {
                    var val = chartMax - (chartRange * k / 4);
                    yLabels.push({ y: (k / 4) * svgHeight, label: formatShortCurrency(val) });
                }

                var paybackMarker = '';
                if (paybackMonth !== null && paybackMonth <= 36 && paybackMonth > 0) {
                    var px = xPos(paybackMonth);
                    paybackMarker = 
                        '<circle class="payback-marker" cx="' + px + '" cy="' + zeroY + '" r="5"/>' +
                        '<text class="payback-label" x="' + px + '" y="' + (zeroY - 10) + '" text-anchor="middle">' + paybackMonth.toFixed(1) + ' mo</text>';
                }

                var areaPathPositive = '';
                var areaPathNegative = '';

                var posPoints = [];
                var negPoints = [];
                var lastX = 0;

                for (var m = 0; m < data.length; m++) {
                    var mx = xPos(data[m].month);
                    var my = yPos(data[m].value);
                    lastX = mx;

                    if (data[m].value >= 0) {
                        if (m > 0 && data[m - 1].value < 0) {
                            var crossX = xPos(m + (0 - data[m - 1].value) / (data[m].value - data[m - 1].value));
                            posPoints.push({ x: crossX, y: zeroY });
                            negPoints.push({ x: crossX, y: zeroY });
                        }
                        posPoints.push({ x: mx, y: my });
                    } else {
                        if (m > 0 && data[m - 1].value >= 0) {
                            var crossX2 = xPos(m + (0 - data[m - 1].value) / (data[m].value - data[m - 1].value));
                            posPoints.push({ x: crossX2, y: zeroY });
                            negPoints.push({ x: crossX2, y: zeroY });
                        }
                        negPoints.push({ x: mx, y: my });
                    }
                }

                if (posPoints.length > 1) {
                    areaPathPositive = 'M ' + posPoints[0].x + ' ' + zeroY;
                    for (var p = 0; p < posPoints.length; p++) {
                        areaPathPositive += ' L ' + posPoints[p].x + ' ' + posPoints[p].y;
                    }
                    areaPathPositive += ' L ' + posPoints[posPoints.length - 1].x + ' ' + zeroY + ' Z';
                }

                if (negPoints.length > 1) {
                    areaPathNegative = 'M ' + negPoints[0].x + ' ' + zeroY;
                    for (var n = 0; n < negPoints.length; n++) {
                        areaPathNegative += ' L ' + negPoints[n].x + ' ' + negPoints[n].y;
                    }
                    areaPathNegative += ' L ' + negPoints[negPoints.length - 1].x + ' ' + zeroY + ' Z';
                }

                var yLabelsHtml = '';
                for (var yl = 0; yl < yLabels.length; yl++) {
                    yLabelsHtml += '<text class="y-label" x="-8" y="' + (yLabels[yl].y + 3) + '">' + yLabels[yl].label + '</text>';
                }

                var gridLinesHtml = '';
                for (var gl = 0; gl < 5; gl++) {
                    var gy = (gl / 4) * svgHeight;
                    gridLinesHtml += '<line class="grid-line" x1="0" y1="' + gy + '" x2="' + svgWidth + '" y2="' + gy + '"/>';
                }

                container.innerHTML = 
                    '<div class="line-chart-area">' +
                        '<svg class="line-chart-svg" viewBox="-55 -15 170 ' + (svgHeight + 35) + '" preserveAspectRatio="xMidYMid meet">' +
                            gridLinesHtml +
                            '<line class="zero-line" x1="0" y1="' + zeroY + '" x2="' + svgWidth + '" y2="' + zeroY + '"/>' +
                            '<line class="axis-line" x1="0" y1="0" x2="0" y2="' + svgHeight + '"/>' +
                            '<line class="axis-line" x1="0" y1="' + svgHeight + '" x2="' + svgWidth + '" y2="' + svgHeight + '"/>' +
                            (areaPathPositive ? '<path class="area-positive" d="' + areaPathPositive + '"/>' : '') +
                            (areaPathNegative ? '<path class="area-negative" d="' + areaPathNegative + '"/>' : '') +
                            '<path class="cumulative-line" d="' + pathD + '"/>' +
                            paybackMarker +
                            yLabelsHtml +
                            '<text class="x-label" x="0" y="' + (svgHeight + 15) + '">0</text>' +
                            '<text class="x-label" x="' + xPos(12) + '" y="' + (svgHeight + 15) + '">12</text>' +
                            '<text class="x-label" x="' + xPos(24) + '" y="' + (svgHeight + 15) + '">24</text>' +
                            '<text class="x-label" x="' + xPos(36) + '" y="' + (svgHeight + 15) + '">36</text>' +
                        '</svg>' +
                    '</div>';
            }

            function update() {
                var values = getValues();
                var calc = calculate(values);

                var firstYearEl = document.getElementById('first-year-result');
                var firstYearBox = document.getElementById('first-year-box');
                firstYearEl.textContent = formatCurrency(calc.firstYearResult);

                firstYearBox.classList.remove('positive', 'negative', 'neutral');
                if (calc.firstYearResult > 500) {
                    firstYearBox.classList.add('positive');
                } else if (calc.firstYearResult < -500) {
                    firstYearBox.classList.add('negative');
                } else {
                    firstYearBox.classList.add('neutral');
                }

                var paybackEl = document.getElementById('payback-months');
                if (calc.paybackMonths === null || !isFinite(calc.paybackMonths) || calc.paybackMonths < 0) {
                    paybackEl.textContent = 'Never';
                } else if (calc.paybackMonths === 0) {
                    paybackEl.textContent = 'Immediate';
                } else if (calc.paybackMonths > 120) {
                    paybackEl.textContent = '> 10 years';
                } else {
                    paybackEl.textContent = calc.paybackMonths.toFixed(1) + ' months';
                }

                var breakEvenEl = document.getElementById('breakeven-share');
                if (calc.breakEvenShare === null || !isFinite(calc.breakEvenShare)) {
                    breakEvenEl.textContent = '—';
                } else if (calc.breakEvenShare > 100) {
                    breakEvenEl.textContent = "Can't break even";
                } else if (calc.breakEvenShare <= 0) {
                    breakEvenEl.textContent = '0%';
                } else {
                    breakEvenEl.textContent = calc.breakEvenShare.toFixed(1) + '%';
                }

                document.getElementById('explanation').textContent = generateExplanation(calc, values);

                renderBarChart(calc);
                renderLineChart(calc);
            }

            function setValues(vals) {
                for (var key in vals) {
                    if (elements[key]) {
                        elements[key].slider.value = vals[key];
                        elements[key].input.value = vals[key];
                    }
                }
                update();
            }

            function syncInputs(key) {
                var slider = elements[key].slider;
                var input = elements[key].input;

                slider.addEventListener('input', function() {
                    input.value = slider.value;
                    update();
                });

                input.addEventListener('input', function() {
                    var val = parseFloat(input.value);
                    if (!isNaN(val)) {
                        var min = parseFloat(slider.min);
                        var max = parseFloat(slider.max);
                        slider.value = Math.min(max, Math.max(min, val));
                    }
                    update();
                });

                input.addEventListener('blur', function() {
                    if (input.value === '' || isNaN(parseFloat(input.value))) {
                        input.value = 0;
                        slider.value = Math.max(parseFloat(slider.min), 0);
                        update();
                    }
                });
            }

            function init() {
                for (var key in elements) {
                    syncInputs(key);
                }

                document.getElementById('btn-cautious').addEventListener('click', function() { setValues(scenarios.cautious); });
                document.getElementById('btn-expected').addEventListener('click', function() { setValues(scenarios.expected); });
                document.getElementById('btn-ambitious').addEventListener('click', function() { setValues(scenarios.ambitious); });
                document.getElementById('btn-reset').addEventListener('click', function() { setValues(defaults); });

                update();
            }

            init();
        })();
    