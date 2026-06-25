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

        const body = JSON.parse(event.body);

        const instagram = body.instagram;
        const userAgent = body.userAgent;
        const platform = body.platform;
        const language = body.language;

        const ip =
            event.headers["x-nf-client-connection-ip"] ||
            event.headers["client-ip"] ||
            event.headers["x-forwarded-for"] ||
            "";

        let browser = "Nieznana";

        if (userAgent.includes("Chrome"))
            browser = "Chrome";

        else if (userAgent.includes("Firefox"))
            browser = "Firefox";

        else if (userAgent.includes("Safari"))
            browser = "Safari";

        else if (userAgent.includes("Edg"))
            browser = "Microsoft Edge";

        const { error } = await supabase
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
            ]);

        if (error) {

            return {

                statusCode: 500,
                body: JSON.stringify(error)

            };

        }

        return {

            statusCode: 200,
            body: JSON.stringify({

                success: true

            })

        };

    }

    catch (err) {

        return {

            statusCode: 500,
            body: JSON.stringify(err)

        };

    }

}