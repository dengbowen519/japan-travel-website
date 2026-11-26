const json = (value, status = 200) => Response.json(value, { status, headers: { "Cache-Control": "no-store" } });
const fields = ["name", "region", "season", "type", "work", "priority", "added", "confirm", "trip", "ticket", "transport", "note"];
const itemDefaults = {
  season: "未定",
  work: "",
  priority: "待选",
  added: "待选",
  confirm: "已确认",
  trip: "待评估",
  ticket: "待查",
  transport: "",
  note: "",
  ticketDone: false,
  routeDone: false
};

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/" && request.method === "GET") {
      return new Response(page, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff"
        }
      });
    }
    if (request.method === "GET" && Object.hasOwn(photos, path)) {
      return new Response(Uint8Array.from(atob(photos[path]), (char) => char.charCodeAt(0)), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "public, max-age=86400",
          "X-Content-Type-Options": "nosniff"
        }
      });
    }
    if (request.method === "GET" && Object.hasOwn(illustrations, path)) {
      return new Response(illustrations[path], {
        headers: {
          "Content-Type": "image/svg+xml; charset=utf-8",
          "Cache-Control": "public, max-age=86400",
          "X-Content-Type-Options": "nosniff"
        }
      });
    }
    if (path !== "/api/records") return json({ error: "页面不存在" }, 404);
    try {
      if (request.method === "GET") {
        const { results } = await env.DB.prepare("SELECT id,payload FROM travel_records").all();
        const records = new Map(seed.map((item) => [item.id, item]));
        let plan = defaultPlan;
        for (const { id, payload } of results) {
          const entry = JSON.parse(payload);
          if (id === "plan") {
            plan = { ...defaultPlan, ...entry };
          } else if (entry?.deleted) {
            records.set(id, { deleted: true });
          } else {
            records.set(id, { ...itemDefaults, ...(records.get(id) || {}), ...entry, id });
          }
        }
        return json({ items: [...records.values()].filter((item) => !item.deleted), plan });
      }
      if (request.method !== "PUT") return json({ error: "请求方式不支持" }, 405);
      if (!request.headers.get("content-type")?.startsWith("application/json")) return json({ error: "格式无效" }, 415);
      const body = await request.text();
      if (body.length > 18000) return json({ error: "内容太长" }, 413);
      const item = JSON.parse(body);
      if (!item || typeof item.id !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(item.id)) {
        return json({ error: "记录编号无效" }, 400);
      }
      let data;
      if (item.id === "plan") {
        data = Object.fromEntries(
          Object.entries(defaultPlan).map(([key, initial]) => [
            key,
            typeof initial === "boolean" ? item[key] === true : String(item[key] ?? "").slice(0, 300)
          ])
        );
      } else if (item.deleted === true) {
        data = { deleted: true };
      } else {
        data = { id: item.id, ticketDone: item.ticketDone === true, routeDone: item.routeDone === true };
        for (const key of fields) {
          data[key] = typeof item[key] === "string" ? item[key].trim().slice(0, 2000) : "";
        }
        if (!data.name) return json({ error: "请输入地点名称或线索" }, 400);
      }
      await env.DB.prepare(
        "INSERT INTO travel_records (id,payload) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload"
      ).bind(item.id, JSON.stringify(data)).run();
      return json({ ok: true });
    } catch (error) {
      console.error(error);
      return json({ error: "暂时无法读取或保存，请重试。" }, 500);
    }
  }
};
