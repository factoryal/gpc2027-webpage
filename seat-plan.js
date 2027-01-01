// Shared by the live site, the offline preview and the Node ranking engine.
const leaguePlan = (() => {
  const capacity = Object.freeze({ ch: 16, ma: 32, di: 32, pl: 32, go: 32 });
  const fromLeague = { ch: 'ma', ma: 'di', di: 'pl', pl: 'go' };
  const promotions = 3;
  const seats = Object.freeze(Object.fromEntries(Object.entries(capacity).map(([key, total]) =>
    [key, total - (fromLeague[key] ? promotions : 0)])));
  const slotPlan = key => ({ from: fromLeague[key], total: capacity[key], cut: seats[key] });
  const direct = Object.values(seats).reduce((sum, n) => sum + n, 0);
  return Object.freeze({ capacity, promotions, seats, slotPlan, direct, reserved: promotions * Object.keys(fromLeague).length });
})();
if (typeof module !== 'undefined') module.exports = leaguePlan;
