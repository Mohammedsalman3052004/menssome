import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getUserClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Called by the admin dashboard after every save so visitors see changes straight away. */
export async function POST(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const db = getUserClient(token);
  if (!db) return NextResponse.json({ error: "Not configured" }, { status: 503 });

  const { data: auth } = await db.auth.getUser(token);
  if (!auth.user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { data: admin } = await db.from("admin_users").select("user_id").eq("user_id", auth.user.id).maybeSingle();
  if (!admin) return NextResponse.json({ error: "Not an admin" }, { status: 403 });

  revalidateTag("catalog");
  revalidatePath("/", "layout");
  return NextResponse.json({ revalidated: true });
}
