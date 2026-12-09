import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });
  try {
    const { tracking_number } = await req.json();
    if (typeof tracking_number !== "string" || !/^ATM-[A-Z0-9]{6,16}$/.test(tracking_number.toUpperCase())) {
      return Response.json({ error:"Invalid tracking number." }, { status:400, headers:cors });
    }
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data, error } = await db.from("shipments")
      .select("tracking_number,status,origin,destination,estimated_delivery,updated_at")
      .eq("tracking_number",tracking_number.toUpperCase()).maybeSingle();
    if (error) throw error;
    if (!data) return Response.json({ error:"Shipment not found." }, { status:404, headers:cors });
    const { data: events } = await db.from("shipment_events").select("status,location,note,created_at")
      .eq("shipment_id", (await db.from("shipments").select("id").eq("tracking_number",tracking_number.toUpperCase()).single()).data?.id)
      .order("created_at",{ascending:false}).limit(20);
    return Response.json({ ...data, events:events || [] }, { headers:cors });
  } catch (_e) {
    return Response.json({ error:"Tracking is temporarily unavailable." }, { status:500, headers:cors });
  }
});
