import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });
  try {
    const body = await req.json();
    const required = ["sender_name","sender_email","sender_phone","origin","destination","weight_kg","service"];
    if (required.some(k => !body[k]) || !Number.isFinite(Number(body.weight_kg)) || Number(body.weight_kg) <= 0) {
      return Response.json({ error: "Please provide all required shipment details." }, { status: 400, headers: cors });
    }
    if (!["Economy","Standard","Express"].includes(body.service)) return Response.json({error:"Invalid service."},{status:400,headers:cors});
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data, error } = await db.from("shipments").insert({
      sender_name:String(body.sender_name).slice(0,160), sender_email:String(body.sender_email).slice(0,254),
      sender_phone:String(body.sender_phone).slice(0,40), origin:String(body.origin).slice(0,200),
      destination:String(body.destination).slice(0,200), weight_kg:Number(body.weight_kg),
      service:body.service, description:String(body.description || "").slice(0,1000), status:"pending"
    }).select("tracking_number").single();
    if (error) throw error;
    return Response.json({ ok:true, tracking_number:data.tracking_number }, { headers:cors });
  } catch (_e) {
    return Response.json({ error:"Booking could not be submitted. Please try again." }, { status:500, headers:cors });
  }
});
