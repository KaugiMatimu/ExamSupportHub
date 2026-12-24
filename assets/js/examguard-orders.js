(function () {
  var storageKey = "examguardOrders";

  function getOrders() {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || [];
    } catch (error) {
      return [];
    }
  }

  function saveOrders(orders) {
    localStorage.setItem(storageKey, JSON.stringify(orders));
  }

  window.ExamGuardOrders = {
    add: function (order) {
      var orders = getOrders();
      order.id = "EG-" + Date.now().toString(36).toUpperCase();
      order.createdAt = new Date().toISOString();
      order.status = "New";
      orders.unshift(order);
      saveOrders(orders);
      return order;
    },
    getAll: getOrders,
    updateStatus: function (id, status) {
      var orders = getOrders().map(function (order) {
        if (order.id === id) order.status = status;
        return order;
      });
      saveOrders(orders);
    },
    remove: function (id) {
      saveOrders(getOrders().filter(function (order) { return order.id !== id; }));
    }
  };
})();
