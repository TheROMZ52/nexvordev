import type { Metadata } from "next";
import type { CSSProperties } from "react";
import "./metro.css";
import Link from "next/link";
import { ArrowLeft, Blocks, Code2, Globe, LifeBuoy, Server } from "lucide-react";
import HomeFx from "@/components/home-fx";
import HelpedBar from "@/components/helped-bar";
import SmpStatus from "@/components/smp-status";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { serviceGroups } from "@/lib/services";

export const metadata: Metadata = {
  title: "توسعه، وب و زیرساخت سرورهای بازی",
  description: "NexvorDEV؛ راه‌اندازی و کانفیگ سرور ماینکرفت، پلاگین و بات اختصاصی، طراحی وب‌سایت و زیرساخت سرور؛ با هزینه‌ی روشن قبل از شروع و پیگیری کامل سفارش.",
  alternates: { canonical: "/" },
};

const groupMeta = [
  { icon: Blocks, text: "نصب، کانفیگ و راه‌اندازی کامل سرور و گیم‌مودها." },
  { icon: Code2, text: "پلاگین، ربات و ابزارهای اختصاصی متناسب با نیاز پروژه." },
  { icon: Globe, text: "سایت، فروشگاه و پنل مدیریت؛ از طراحی تا انتشار." },
  { icon: Server, text: "راه‌اندازی VPS، پروکسی، شبکه‌ی سرورها و تنظیمات امنیتی." },
  { icon: LifeBuoy, text: "عیب‌یابی، نگهداری و مشاوره‌ی فنی برای پروژه‌های فعال." },
];
const steps = [
  ["ثبت درخواست", "پلتفرم و نیازت رو از سایت یا بات تلگرام ثبت می‌کنی."],
  ["بررسی و برآورد", "جزئیات بررسی می‌شود و هزینه و محدوده‌ی کار اعلام می‌شود."],
  ["اجرا و بررسی", "کار انجام می‌شود و موارد توافق‌شده تست می‌شوند."],
  ["تحویل", "خروجی نهایی طبق توافق تحویل داده می‌شود."],
];

const colors = ["#5ef2a0", "#5cd6ff", "#b69cff", "#ffb45c", "#ff7d9c"];
const fa = (n: number) => n.toLocaleString("fa-IR");
const line = (i: number) => ({ "--line-color": colors[i] }) as CSSProperties;
const groups = serviceGroups.filter(group => group.label !== "سایر");

export default function Home() {
  return (
    <main className="hx mt">
      <HomeFx />
      <SiteHeader />
      <section className="hx-wrap mt-hero" id="top">
        <div>
          <p className="mt-kicker">ایستگاه مبدأ: ایده‌ی تو</p>
          <h1>سوار شو،<br /><em>تا تحویل</em> می‌رسونیمت.</h1>
          <p className="mt-lead">سرور ماینکرفت، پلاگین و بات اختصاصی، وب‌سایت و زیرساخت. خطت رو انتخاب کن.</p>
          <div className="hx-actions">
            <Link className="hx-cta" href="/request">ثبت سفارش <ArrowLeft size={18} /></Link>
            <Link className="hx-ghost" href="/pricing">تعرفه از {fa(65000)} تومان</Link>
          </div>
        </div>
        <nav className="mt-board" aria-label="خطوط خدمات">
          <header><span>تابلوی خطوط</span><i aria-hidden="true" /></header>
          {groups.map((group, i) => (
            <a key={group.label} href={`#line-${i + 1}`} style={line(i)}>
              <b>{fa(i + 1)}</b><span>{group.label}</span><small>{fa(group.options.length)} ایستگاه</small>
            </a>
          ))}
        </nav>
      </section>
      <SmpStatus />
      <div className="hx-wrap mt-lines" id="services">
        {groups.map((group, i) => { const { icon: Icon, text } = groupMeta[i]; return (
          <section className="mt-line" id={`line-${i + 1}`} key={group.label} style={line(i)} data-reveal>
            <header><span className="mt-badge"><Icon size={22} /></span><div><small>خط {fa(i + 1)}</small><h2>{group.label}</h2><p>{text}</p></div></header>
            <ol>{group.options.slice(0, 5).map(option => <li key={option}>{option}</li>)}</ol>
            {group.options.length > 5 && (
              <details><summary>{fa(group.options.length - 5)} ایستگاه دیگه</summary><ol>{group.options.slice(5).map(option => <li key={option}>{option}</li>)}</ol></details>
            )}
          </section>
        ); })}
      </div>
      <section className="hx-wrap mt-trip" id="process">
        <h2>مسیر سفارشت</h2>
        <ol>{steps.map(([title, text], i) => <li key={title} data-reveal data-delay={i * 90}><b>{fa(i + 1)}</b><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </section>
      <HelpedBar />
      <section className="hx-wrap" id="contact">
        <div className="mt-ticket" data-reveal>
          <div><h2>بلیتت آماده‌ست.</h2><p>هزینه و محدوده‌ی کار قبل از حرکت اعلام می‌شه.</p></div>
          <div className="hx-actions"><Link className="hx-cta" href="/request">ثبت سفارش <ArrowLeft size={18} /></Link><Link className="hx-ghost" href="/support">پشتیبانی</Link></div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
