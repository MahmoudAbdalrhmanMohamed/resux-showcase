export default defineResuxPlugin((resuxApp) => {
  resuxApp.provide("starterPlugin", "plugins/01.app.ts loaded");
  // The studio's delivery promise, in one place, read by the cart: a plugin provides it once per
  // app so a page does not have to import a constant and the copy can change per deploy.
  resuxApp.provide("delivery", {
    promise: "Made to order. Fired this week, shipped in three working days.",
    freeOver: 5000,
    courier: "Aramex inside Egypt, DHL elsewhere."
  });
});
