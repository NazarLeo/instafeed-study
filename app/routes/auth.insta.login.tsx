import { type LoaderFunctionArgs } from "react-router";

export async function loader({ request }: LoaderFunctionArgs) {
  const redirectUri = encodeURIComponent(process.env.IG_REDIRECT_URI || "");
  const instagramAppId = process.env.IG_APP_ID || "";

  const url = 
    `https://www.instagram.com/oauth/authorize?` +
    `force_reauth=true` +
    `&client_id=${instagramAppId}` +
    `&redirect_uri=${redirectUri}` +
    `&response_type=code` +
    `&scope=instagram_business_basic,instagram_business_manage_messages,instagram_business_manage_comments,instagram_business_content_publish,instagram_business_manage_insights`;

  // Повертаємо HTML сторінку, яка робить редирект через JavaScript
  return new Response(
    `<!DOCTYPE html>
    <html>
      <head>
        <title>Redirecting to Instagram...</title>
      </head>
      <body>
        <script>
          window.top.location.href = "${url}";
        </script>
        <p>Redirecting to Instagram...</p>
      </body>
    </html>`,
    {
      headers: {
        "Content-Type": "text/html",
      },
    }
  );
}