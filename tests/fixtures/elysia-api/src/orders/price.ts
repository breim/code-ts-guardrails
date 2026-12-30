export function priceOf(total: number, coupon: string, country: string, member: boolean, items: number) {
  if (total > 0) {
    let price = total;
    if (coupon === "HALF") {
      price = price / 2;
    }
    if (member) {
      price = price - 1;
    }
    if (country === "BR" && items > 3) {
      price = price - 2;
    }
    return price;
  } else {
    return 0;
  }
}

export function unusedHelper(value: number) {
  const doubled = value * 2;
  return doubled;
}
