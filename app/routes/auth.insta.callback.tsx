import { redirect, type LoaderFunctionArgs } from "react-router";

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");

  if (error) {
    console.error("Instagram auth error:", error);
    return redirect("/app?error=" + error);
  }

  if (!code) {
    return redirect("/app?error=no_code");
  }

  try {
    // Обмін коду на short-lived access token
    const formData = new URLSearchParams();
    formData.append('client_id', process.env.IG_APP_ID || '');
    formData.append('client_secret', process.env.IG_APP_SECRET || '');
    formData.append('grant_type', 'authorization_code');
    formData.append('redirect_uri', process.env.IG_REDIRECT_URI || '');
    formData.append('code', code);

    const tokenResponse = await fetch(
      'https://api.instagram.com/oauth/access_token',
      {
        method: 'POST',
        body: formData,
      }
    );

    const tokenData = await tokenResponse.json();

    if (tokenData.error_type || tokenData.error) {
      console.error("Token exchange error:", tokenData);
      return redirect("/app?error=token_exchange_failed");
    }

    const shortLivedToken = tokenData.access_token;
    const userId = tokenData.user_id;

    // Обмін short-lived token на long-lived token (60 днів)
    const longLivedResponse = await fetch(
      `https://graph.instagram.com/access_token?` +
      `grant_type=ig_exchange_token` +
      `&client_secret=${process.env.IG_APP_SECRET}` +
      `&access_token=${shortLivedToken}`
    );

    const longLivedData = await longLivedResponse.json();

    if (longLivedData.error) {
      console.error("Long-lived token error:", longLivedData.error);
      return redirect("/app?error=long_lived_token_failed");
    }

    // Тут зберігайте longLivedData.access_token та userId в базі даних
    console.log('Instagram User ID:', userId);
    console.log('Long-lived Access Token:', longLivedData.access_token);
    console.log('Expires in:', longLivedData.expires_in, 'seconds');
    
    // TODO: Зберегти токен в базі даних
    // await db.instagramAccount.create({
    //   data: {
    //     userId: userId,
    //     accessToken: longLivedData.access_token,
    //     expiresAt: new Date(Date.now() + longLivedData.expires_in * 1000)
    //   }
    // });
    
    return redirect("/app?success=instagram_connected");
  } catch (err) {
    console.error("Instagram auth callback error:", err);
    return redirect("/app?error=callback_failed");
  }
}