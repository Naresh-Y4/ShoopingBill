// Decide the customer type and discount from the number of earlier bills
function getDiscount(billCount) {
  if (billCount >= 10) return { type: 'Loyal', percent: 10 };
  if (billCount >= 3) return { type: 'Regular', percent: 5 };
  return { type: 'New', percent: 0 };
}

module.exports = { getDiscount };