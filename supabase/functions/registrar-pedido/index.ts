import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const responder = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (req.method !== "POST") {
    return responder({ error: "Método no permitido." }, 405);
  }

  try {
    const body = await req.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return responder({ error: "Solicitud no válida." }, 400);
    }

    if (body.website) {
      return responder({ error: "Solicitud no válida." }, 400);
    }

    const nombre = String(body.cliente_nombre ?? "").trim();
    const contacto = String(body.cliente_contacto ?? "").trim();
    const juego = String(body.juego ?? "").trim().toUpperCase();
    const paquete = String(body.paquete ?? "").trim();
    const jugadorId = String(body.jugador_id ?? "").trim();
    const precio = Number(body.precio);
    const juegoSlugs: Record<string, string> = {
      "FREE FIRE": "free-fire",
      "BLOOD STRIKE": "blood-strike",
      "PUBG MOBILE": "pubg-mobile",
      "ROBLOX": "roblox",
    };

    if (!nombre || nombre.length > 100) {
      return responder({ error: "Ingresá un nombre válido." }, 400);
    }

    if (!contacto || contacto.length > 40) {
      return responder({ error: "Ingresá un contacto válido." }, 400);
    }

    if (!juegoSlugs[juego]) {
      return responder({ error: "Juego no válido." }, 400);
    }

    if (!Number.isSafeInteger(precio) || precio <= 0) {
      return responder({ error: "Precio no válido." }, 400);
    }

    if (juego === "ROBLOX" && jugadorId) {
      return responder({
        error: "Roblox utiliza códigos canjeables; no requiere ID.",
      }, 400);
    }

    if (juego !== "ROBLOX" && (!jugadorId || jugadorId.length > 60)) {
      return responder({ error: "Ingresá un ID de jugador válido." }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceKey) {
      console.error("Falta la configuración interna de Supabase.");
      return responder({
        error: "Servicio temporalmente no disponible.",
      }, 500);
    }

    // La clave pública identifica una compra de invitado.
    // Un token de sesión real debe verificarse con Supabase Auth.
    const authHeader = req.headers.get("Authorization");
    const apiKey = req.headers.get("apikey");

    const publishableRaw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
    const acceptedKeys = new Set<string>();

    if (publishableRaw) {
      try {
        const keys = JSON.parse(publishableRaw);
        for (const value of Object.values(keys)) {
          if (typeof value === "string") acceptedKeys.add(value);
        }
      } catch {
        console.error("No se pudieron leer las claves públicas.");
      }
    }

    const legacyAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (legacyAnonKey) acceptedKeys.add(legacyAnonKey);

    if (!apiKey || !acceptedKeys.has(apiKey)) {
      return responder({ error: "Clave de proyecto no válida." }, 401);
    }

    const tokenMatch = authHeader?.match(/^Bearer\s+(\S+)$/i);
    const token = tokenMatch?.[1];

    if (authHeader && !token) {
      return responder({ error: "Autenticación no válida." }, 401);
    }

    let usuarioId: string | null = null;

    // Una sesión distinta de la clave pública debe verificarse.
    if (token && token !== apiKey) {
      const authClient = createClient(supabaseUrl, serviceKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });

      const { data, error } = await authClient.auth.getUser(token);

      if (error || !data.user) {
        return responder({
          error: "La sesión no es válida. Iniciá sesión nuevamente.",
        }, 401);
      }

      usuarioId = data.user.id;
    }

    const db = createClient(supabaseUrl, serviceKey);

    const { data: producto, error: productoError } = await db
      .from("productos")
      .select("precio")
      .eq("juego", juegoSlugs[juego])
      .eq("paquete", paquete)
      .eq("activo", true)
      .maybeSingle();

    if (productoError) {
      console.error("Error al consultar el catálogo:", productoError.message);
      return responder({ error: "No se pudo verificar el precio." }, 500);
    }

    if (!producto) {
      return responder({ error: "El paquete ya no está disponible." }, 400);
    }

    const precioCorrecto = Number(producto.precio);

    if (!Number.isSafeInteger(precioCorrecto) || precioCorrecto <= 0 || precio !== precioCorrecto) {
      return responder({ error: "El precio cambió. Actualizá la página." }, 409);
    }

    const { data, error } = await db
      .from("pedidos")
      .insert({
        usuario_id: usuarioId,
        cliente_nombre: nombre,
        cliente_contacto: contacto,
        juego,
        paquete,
        precio: precioCorrecto,
        jugador_id: juego === "ROBLOX" ? null : jugadorId,
        estado: "pendiente",
      })
      .select("id, created_at")
      .single();

    if (error) {
      console.error("Error al registrar pedido:", error.message);
      return responder({
        error: "No se pudo registrar el pedido.",
      }, 500);
    }

    return responder({
      ok: true,
      mensaje: "Pedido registrado correctamente.",
      pedido: data,
    }, 201);
  } catch (error) {
    console.error("Error inesperado:", error);
    return responder({ error: "Solicitud inválida." }, 400);
  }
});
