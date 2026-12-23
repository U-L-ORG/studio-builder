# Contact forms

A visitor fills in the form on a published site. The site's own server checks the message, saves it to the site's database and emails it to the business.

## 1. The database, once per site
1. Connect the site's own Supabase project in **App → Data**: Dev for staging, Prod for the live site. They can be the same project.
2. Select the form, press **Copy setup** under **Database**, paste it in Supabase's **SQL Editor** and press **Run**. The same text is at the end of this page.
3. Press **Check**. Do the same for the other database if there are two.

Messages are in Supabase under **Table Editor → contact_messages**. The public key can only add them: nobody can read them with it. Don't use the builder's own team database for this.

A free Supabase project pauses after a week without use. The form then still emails messages, but can't save them until the project is woken up.

## 2. Emails, once for the studio
Emails go out through [Resend](https://resend.com). Its free plan covered 3,000 emails a month and 100 a day when this was written (December 2026).

1. Make an account and an API key with **Sending access** only.
2. Under **Domains**, add a domain the studio owns and put the DNS records it shows at the domain's provider. One domain is enough for all sites: the business's name is shown as the sender, and Reply goes to the visitor.
3. Set two values where sites are published from:

| Published with | Where the values go |
| --- | --- |
| Your own Vercel key | `RESEND_API_KEY` and `FORMS_FROM` next to `PUBLISH_VERCEL_KEY` (`.env.local`, or the builder's Vercel project) |
| The shared account | Supabase → Edge Functions → Secrets, after the `publish` function is updated with the code in `supabase/functions/publish/index.ts`. Agree on this with the team first |
| An export, or without either of these | The site's own Vercel project, under Settings → Environment Variables, then publish again |

`FORMS_FROM` is the sender, like `forms@studio.example`. Without it Resend's test sender is used, which only reaches the email address of the Resend account, so it is fine for a first try.

Without `RESEND_API_KEY` messages are only saved. When the key changes, publish each site again.

The daily limit counts all sites together, because they share the key. A busy customer can have their own key: set it in their Vercel project, and publish that site without a key in the builder, which would otherwise replace it.

## What protects it
- A hidden field that only programs fill in, a minimum of two seconds, and a limit on links. What looks like spam is saved with `spam` ticked and isn't emailed.
- The database accepts 5 messages from one sender in 10 minutes and 60 an hour per site.
- Senders are kept as a code that changes daily, not as an IP address.
- The business's address is only in the site's server code (`lib/contact-forms.ts`), never in the page.

## Database setup

```sql
create table if not exists public.contact_messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  form text not null default '' check (length(form) <= 200),
  page text not null default '' check (length(page) <= 300),
  email text check (length(email) <= 5000),
  message text not null check (length(message) between 1 and 60000),
  answers jsonb not null default '{}',
  spam boolean not null default false,
  sender text not null default '' check (length(sender) <= 64)
);
create index if not exists contact_messages_created_at on public.contact_messages (created_at desc);

-- Visitors can only add messages. Nobody can read or change them with the public key.
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from public, anon, authenticated;
grant insert (form, page, email, message, answers, spam, sender) on public.contact_messages to anon;
drop policy if exists "visitors send messages" on public.contact_messages;
create policy "visitors send messages" on public.contact_messages for insert to anon with check (true);

-- Stops floods: 5 messages from one sender in 10 minutes, 60 an hour in all.
create or replace function public.contact_messages_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.contact_messages where created_at > now() - interval '10 minutes' and sender = new.sender) >= 5
    or (select count(*) from public.contact_messages where created_at > now() - interval '1 hour') >= 60 then
    raise sqlstate 'PT429' using message = 'Too many messages';
  end if;
  return new;
end $$;
revoke all on function public.contact_messages_limit() from public, anon, authenticated;
drop trigger if exists contact_messages_limit on public.contact_messages;
create trigger contact_messages_limit before insert on public.contact_messages
  for each row execute function public.contact_messages_limit();

notify pgrst, 'reload schema';
```
