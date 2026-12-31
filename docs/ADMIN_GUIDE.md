# RankBoost AI: Admin Guide

App ke owner ke liye: setup, keys, users aur roz ki dekhbhal. Users ke liye alag [User Guide](USER_GUIDE.md) hai.

## Poora flow

1. Supabase project banayein aur SQL chalayein
2. Free Gemini key banayein
3. Vercel par deploy karein aur variables daalein
4. App ka link Supabase mein jodein
5. Owner account banayein aur connections test karein
6. Users ko link bhejein

Sab kuch free plans par chalta hai. **Kahin bhi card na daalein.**

## 1. Supabase (login aur database)

1. [supabase.com](https://supabase.com) par **Free** plan mein naya project banayein. Region **Asia-Pacific** chunein.
2. **SQL Editor** mein [poori SQL file](../supabase/migrations/20261230000000_init.sql) paste karke **Run** ek baar dabayein. "Success. No rows returned" sahi result hai.
3. **Project Settings > API Keys** se **Publishable key** aur **Secret key** lein. Project URL aisa hota hai: `https://PROJECT-ID.supabase.co`.

## 2. Gemini key (AI)

[Google AI Studio](https://aistudio.google.com/apikey) mein **Create API key** dabayein. Card nahi chahiye.

## 3. Vercel par deploy

1. [vercel.com/new](https://vercel.com/new) par GitHub se login karke repo **Import** karein.
2. **Environment Variables** mein ye daalein:

| Name | Value | Zaroori? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | Haan |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable key | Haan |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret key | Salah hai: AI fail hone par user ki generation wapas milti hai |
| `GEMINI_API_KEY` | Gemini key | Haan |
| `ADMIN_EMAILS` | Owner ka email | Haan |
| `NEXT_PUBLIC_SITE_URL` | App ka link, jaise `https://your-app.vercel.app` | Deploy ke baad |
| `YOUTUBE_API_KEY` | YouTube key (step 6) | Optional |

3. **Deploy** dabayein.

Vercel ka free **Hobby** plan sirf personal, non-commercial use ke liye hai. App se kamai shuru karni ho to pehle Vercel ki shartein dekhein.

## 4. App ka link Supabase mein jodein

**Authentication > URL Configuration** mein:

- **Site URL:** `https://your-app.vercel.app`
- **Redirect URLs:** `https://your-app.vercel.app/**`

Iske bina signup aur password reset ke links galat jagah khulenge. Email confirmation **on** hi rakhein.

## 5. Owner account

Koi ready-made admin password nahi hai.

1. App ke **Register** page par `ADMIN_EMAILS` wale email se account banayein.
2. Email ka confirmation link dabayein aur login karein.
3. Menu mein **API Configuration** dikhega. Ye sirf owner ko dikhta hai, baaki users ke liye page hota hi nahi.
4. Wahan har service par **Test connection** dabayein.

API Configuration na dikhe to `ADMIN_EMAILS` ki spelling dekhein, **Redeploy** karein aur dobara login karein.

## 6. YouTube key (optional, free)

Isse channel link se check aur recent videos ke hashtags chalte hain. Ek key sab users ke liye kaafi hai.

1. [Google Cloud Console](https://console.cloud.google.com) mein koi project chunein. **Start free** ya **billing** wale button na dabayein.
2. [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com) par **Enable** dabayein.
3. [Credentials](https://console.cloud.google.com/apis/credentials) > **Create credentials > API key**. **API restrictions** mein sirf YouTube Data API v3 chunein. **Application restrictions** ko **None** rakhein.
4. Vercel mein `YOUTUBE_API_KEY` daalkar **Redeploy** karein.

## 7. Instagram (optional, setup lamba hai)

Iske bina bhi Instagram ke saare AI tools aur **Enter manually** chalte hain. Ye sirf profile link se numbers laane ke liye hai.

Chahiye: Instagram Business ya Creator account, usse juda Facebook Page, aur ek [Meta app](https://developers.facebook.com/apps) jisme `instagram_basic`, `instagram_manage_insights` aur `pages_read_engagement` permissions hon. Phir Vercel mein `INSTAGRAM_BUSINESS_ACCOUNT_ID` aur `INSTAGRAM_ACCESS_TOKEN` daalein. Token expire hota hai, tab naya daalna padta hai.

## Key ya setting badalni ho

1. **Vercel > project > Settings > Environment Variables** mein value badlein.
2. **Deployments > sabse upar wali line > ⋯ > Redeploy** dabayein. Iske bina badlaav lagu nahi hota.
3. App ke **API Configuration** mein **Test connection** dabayein.

Key kabhi chat, screenshot ya GitHub par na daalein. Galti se chali jaye to purani key delete karke nayi banayein.

## Users sambhalna (Supabase mein)

| Kaam | Kahan |
|---|---|
| Users ki list | **Authentication > Users** |
| User delete karna | Wahin se delete karein. Uska saara data bhi hamesha ke liye hat jata hai |
| Kisi ki limit badhana | **Table Editor > subscriptions** mein us user ka `plan` badlein: `free`, `pro` ya `business` |

| Plan | AI generations har mahine | Saved projects |
|---|---|---|
| free | 300 | 200 |
| pro | 2,000 | 5,000 |
| business | 10,000 | 25,000 |

App mein online payment juda nahi hai. Plan sirf aap haath se badal sakte hain.

## Code badalna

GitHub ke `master` branch par push hote hi Vercel naya version khud deploy karta hai. Database mein badlaav ke liye SQL alag se chalana padta hai. Developer jaankari [README](../README.md) mein hai.

## Free plans ki seema

- **Gemini:** roz ki limit hai jo sab users mein bantati hai. Users ko **Settings > My Gemini key** mein apni free key jodne ko kahein.
- **Supabase emails:** ek ghante mein bahut kam email jaate hain. Zyada users laane se pehle apna SMTP jodein (**Authentication > Emails**).
- **Supabase project:** kuch din koi use na kare to free project pause ho sakta hai. Dashboard se **Restore** karein.

## Dikkat aaye to

| Dikkat | Hal |
|---|---|
| **Setup is not finished** | Supabase ke dono `NEXT_PUBLIC_` variables dekhein, phir Redeploy |
| **Database tables are missing** | Step 1 wali SQL file chalayein |
| Nayi key ke baad bhi **Not configured** | Variable ka naam dekhein, Redeploy karein |
| **rejected the app's API key** | Nayi Gemini key banakar Vercel mein badlein |
| Email link `localhost` kholta hai | Step 4 dobara dekhein |
| Login nahi ho raha, sab band hai | Supabase dashboard mein dekhein ki project paused to nahi |

## Users ko bhejne se pehle

- [ ] API Configuration mein AI aur Supabase ka **Test connection** pass hai
- [ ] Doosre email se signup, confirmation link aur login chal raha hai
- [ ] Us account mein **API Configuration** nahi dikhta
- [ ] Ek title generate aur save ho raha hai
