function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

// items: [{ price, quantity, gst_percent }]
function calculateBill(items, discountPercent) {
  let subtotal = 0;
  let gst = 0;
  const factor = 1 - discountPercent / 100;

  items.forEach(function (item) {
    const line = item.price * item.quantity;
    subtotal += line;
    gst += line * factor * item.gst_percent / 100;   // GST on the discounted price
  });

  const discountAmount = round2(subtotal * discountPercent / 100);
  subtotal = round2(subtotal);
  const gstAmount = round2(gst);
  const grandTotal = round2(subtotal - discountAmount + gstAmount);

  return { subtotal, discountAmount, gstAmount, grandTotal };
}

module.exports = { calculateBill, round2 };