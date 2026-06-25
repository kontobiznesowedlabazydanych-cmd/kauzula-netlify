import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

export async function handler(event) {

    if (event.httpMethod !== "POST") {
        return {
            statusCode: 405,
            body: "Method Not Allowed"
        };
    }

    try {
        const body = JSON.parse(event.body || "{}");

        const instagram = body.instagram || "";
        const userAgent = body.userAgent || "";
        const platform = body.platform || "";
        const language = body.language || "";

        if (!instagram) {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    error: "Brak nazwy konta Instagram"
                })
            };
        }

        const ip =
            event.headers["x-nf-client-connection-ip"] ||
            event.headers["client-ip"] ||
            event.headers["x-forwarded-for"] ||
            "";

        let browser = "Nieznana";

        if (userAgent.includes("Edg")) {
            browser = "Microsoft Edge";
        } else if (userAgent.includes("Chrome")) {
            browser = "Chrome";
        } else if (userAgent.includes("Firefox")) {
            browser = "Firefox";
        } else if (userAgent.includes("Safari")) {
            browser = "Safari";
        }

        const { data, error } = await supabase
            .from("acceptances")
            .insert([
                {
                    instagram: instagram,
                    ip_address: ip,
                    user_agent: userAgent,
                    browser: browser,
                    platform: platform,
                    language: language
                }
            ])
            .select();

        if (error) {
            console.error("SUPABASE ERROR:", error);

            return {
                statusCode: 500,
                body: JSON.stringify({
                    success: false,
                    source: "supabase",
                    error: error.message,
                    details: error
                })
            };
        }

        return {
            statusCode: 200,
            body: JSON.stringify({
                success: true,
                saved: data
            })
        };

    } catch (err) {
        console.error("CATCH ERROR:", err);

        return {
            statusCode: 500,
            body: JSON.stringify({
                success: false,
                source: "catch",
                error: err.message
            })
        };
    }
}