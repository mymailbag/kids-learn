import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getStore, upsertSubscription } from "@/lib/store";
import type { PaymentMethod, PlanKind } from "@/lib/types";

const PLANS: { id: PlanKind; title: string; price: string; blurb: string }[] = [
  { id: "payg", title: "Pay as you go", price: "$5 / 5 credits", blurb: "Buy session credits anytime." },
  { id: "weekly", title: "Weekly", price: "$12 / week", blurb: "Flexible week-to-week access." },
  { id: "monthly", title: "Monthly", price: "$39 / month", blurb: "Best for regular learners." },
  { id: "yearly", title: "Yearly", price: "$349 / year", blurb: "Full-year savings." },
];

export async function GET() {
  try {
    const user = await requireUser(["student", "parent"]);
    const store = getStore();
    let studentId = user.id;
    if (user.role === "parent") {
      const link = store.parentLinks.find((l) => l.parentId === user.id);
      studentId = link?.studentId ?? user.id;
    }
    const subscription = store.subscriptions.find(
      (s) => s.studentId === studentId && s.status === "active",
    );
    return NextResponse.json({
      plans: PLANS,
      subscription,
      methods: ["card", "paypal", "bitcoin"] as PaymentMethod[],
      note:
        "Demo mode activates entitlements immediately. Configure Stripe, PayPal, and Coinbase Commerce for live charges.",
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Forbidden" },
      { status: 403 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(["student", "parent"]);
    const body = await req.json();
    const plan = body.plan as PlanKind;
    const method = body.method as PaymentMethod;
    if (!["payg", "weekly", "monthly", "yearly"].includes(plan)) {
      throw new Error("Invalid plan");
    }
    if (!["card", "paypal", "bitcoin"].includes(method)) {
      throw new Error("Invalid payment method");
    }

    let studentId = user.id;
    if (user.role === "parent") {
      studentId = body.studentId;
      const linked = getStore().parentLinks.some(
        (l) => l.parentId === user.id && l.studentId === studentId,
      );
      if (!linked) throw new Error("Child not linked");
    }

    // Demo checkout — real Stripe/PayPal/Coinbase webhooks would call upsertSubscription
    const subscription = upsertSubscription({ studentId, plan, method });
    return NextResponse.json({
      subscription,
      checkout: {
        provider: method,
        status: "demo_completed",
        message:
          method === "card"
            ? "Stripe Checkout stub — subscription activated in demo mode."
            : method === "paypal"
              ? "PayPal Orders stub — subscription activated in demo mode."
              : "Coinbase Commerce Bitcoin stub — subscription activated in demo mode.",
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
