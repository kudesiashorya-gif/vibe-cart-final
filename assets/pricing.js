// Vibe Cart delivery pricing model (proposed): the campus pool for slots after 8 pm.
// One file, used in three places: the local server (POST /api/delivery, live mode), checkout in demo mode (offline,
// so a double-clicked page still prices delivery), and pricing.html, the model explained for the judges.
// The customer only ever sees the resulting delivery charge, never the model.
//
// Orders in one slot ride together to one campus point. Average delivery cost per order when n orders share a slot:
//   avg(n) = TRIP*m/n + PICK*sqrt(m/n) + HAND, with m = ceil(n/CAP) riders and TRIP = solo fee - PICK - HAND
// TRIP: the ride itself, one fixed cost shared by everyone on it.
// PICK: detours between restaurants. A tour through n points grows like 0.71*sqrt(n*area) (Beardwood-Halton-Hammersley);
//       1 sq km at about 7.5 rupees/km gives about 5.
// HAND: packing and handover, never shared. About 3 rider-minutes at 100 rupees/hour gives 5.
// PICK, HAND and CAP are our assumptions. Extra weight is left out: under 10 paise of fuel per order.
(function (g) {
  const DEF = { pick: 5, hand: 5, cap: 10 };
  // The cost per order split into its three parts
  function parts(n, solo, o) {
    o = { ...DEF, ...o };
    const m = Math.ceil(n / o.cap), trip = Math.max(0, solo - o.pick - o.hand);
    return { riders: m, trip: trip * m / n, stops: o.pick * Math.sqrt(m / n), hand: o.hand };
  }
  const avgCost = (n, solo, o) => { const p = parts(n, solo, o); return p.trip + p.stops + p.hand; };
  // The price never rises when someone joins, so it is the lowest average reached so far, in whole rupees.
  function poolFee(n, solo, o) {
    let f = solo;
    for (let i = 1; i <= n; i++) f = Math.min(f, avgCost(i, solo, o));
    return Math.round(f);
  }
  g.VCPricing = { DEF, parts, avgCost, poolFee };
})(globalThis);
