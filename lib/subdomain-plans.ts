export const subdomainPlans = [
  { id: "1m", label: "یک‌ماهه", days: "۳۰ روز", price: 25000 },
  { id: "3m", label: "سه‌ماهه", days: "۹۰ روز", price: 60000 },
  { id: "6m", label: "شش‌ماهه", days: "۱۸۰ روز", price: 100000 },
  { id: "12m", label: "یک‌ساله", days: "۳۶۵ روز", price: 160000 },
];

// The browser writes the order text, so replace whatever price it claims with ours.
export function withServerPrice(details: string) {
  const plan = subdomainPlans.find(item => details.includes(`مدت: ${item.label}`));
  const price = plan ? `${new Intl.NumberFormat("fa-IR").format(plan.price)} تومان` : "نیاز به بررسی";
  return `${details.replace(/قیمت[^\n]*?تومان/g, "")}\nقیمت رسمی: ${price}`;
}
