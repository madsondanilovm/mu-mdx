using MUnique.OpenMU.GameLogic;
using MUnique.OpenMU.GameLogic.MdxShop;
using System.Net;
using System.Text;

var failed = 0;
void Is(string what, object? got, object? want) { var ok = Equals(got?.ToString(), want?.ToString()); if (!ok) failed++; Console.WriteLine($"{(ok ? "ok  " : "FAIL")} {what}: {got}{(ok ? "" : $" (want {want})")}"); }
ShopProduct P(string id, int price, int daily, int days = 0) => new(id, "x", null, 0, "", days, price, daily, 127, "", false);

await using var db = await ShopStore.OpenAsync();
await db.RunAsync("""CREATE SCHEMA data; CREATE TABLE data."Account"("Id" uuid, "IsBot" boolean); CREATE TABLE data."Character"("Name" text, "AccountId" uuid);""");
Guid a = Guid.NewGuid(), b = Guid.NewGuid(), bot = Guid.NewGuid();
await db.RunAsync("""INSERT INTO data."Account" VALUES (@a,false),(@b,false),(@c,true); INSERT INTO data."Character" VALUES ('MD',@a),('Pesadelow',@b),('jake',@c)""", ("a", a), ("b", b), ("c", bot));

Is("no coins", (await ShopStore.BuyAsync(db, a, P("p", 100, 0), 1, false)).Error, "coins");
Is("owner buys for nothing", (await ShopStore.BuyAsync(db, a, P("p", 100, 0), 2, true)).Ids.Count, 2);
Is("daily ok", (await ShopStore.BuyAsync(db, a, P("q", 0, 5), 5, false)).Ids.Count, 5);
Is("daily over", (await ShopStore.BuyAsync(db, a, P("q", 0, 5), 1, false)).Error, "daily");
Is("taken", (await ShopStore.TakenTodayAsync(db, a))["q"], 5);

await ShopStore.OrderAsync(db, "pix1", a, 1000, 1000);
Is("open order", (await ShopStore.OpenOrdersAsync(db, false)).Count, 1);
var twice = await Task.WhenAll(Enumerable.Range(0, 6).Select(async _ => { await using var c = await ShopStore.OpenAsync(); return await ShopStore.PaidAsync(c, "pix1", a, 1000); }));
Is("paid once of six", twice.Count(x => x), 1);
Is("coins after pix", await ShopStore.CoinsAsync(db, a), 1000);

var race = await Task.WhenAll(Enumerable.Range(0, 20).Select(async _ => { await using var c = await ShopStore.OpenAsync(); return (await ShopStore.BuyAsync(c, a, P("r", 300, 0), 1, false)).Error; }));
Is("20 at once, 3 pay", race.Count(x => x == ""), 3);
Is("coins after race", await ShopStore.CoinsAsync(db, a), 100);

Is("find exact", (await ShopStore.FindAsync(db, "Pesadelow"))?.Account, b);
Is("find any case", (await ShopStore.FindAsync(db, "pesadelow"))?.Name, "Pesadelow");
Is("never a bot", await ShopStore.FindAsync(db, "jake"), null);
Is("send too much", await ShopStore.SendAsync(db, a, "MD", b, "Pesadelow", 101, false), false);
Is("send", await ShopStore.SendAsync(db, a, "MD", b, "Pesadelow", 40, false), true);
Is("owner sends", await ShopStore.SendAsync(db, a, "MD", b, "Pesadelow", 5000, true), true);
Is("sender", await ShopStore.CoinsAsync(db, a), 60);
Is("receiver", await ShopStore.CoinsAsync(db, b), 5040);
await Task.WhenAll(Enumerable.Range(0, 20).Select(async i => { await using var c = await ShopStore.OpenAsync(); await (i % 2 == 0 ? ShopStore.SendAsync(c, a, "MD", b, "P", 1, false) : ShopStore.SendAsync(c, b, "P", a, "MD", 1, false)); }));
Is("crossing transfers keep the sum", await ShopStore.CoinsAsync(db, a) + await ShopStore.CoinsAsync(db, b), 5100);

var id = (await ShopStore.PurchasesAsync(db, a)).First().Id;
Is("claim", await ShopStore.ClaimAsync(db, a, id), true);
Is("claim twice", await ShopStore.ClaimAsync(db, a, id), false);
Is("claim of another", await ShopStore.ClaimAsync(db, b, id), false);
await ShopStore.RentAsync(db, id, bot, 30);
Is("rent runs", (await ShopStore.ExpiredAsync(db)).Count, 0);
await db.RunAsync("UPDATE mu_plugins.shop_purchase SET until=now()-interval '1 minute' WHERE id=@i", ("i", id));
Is("rent over", (await ShopStore.ExpiredAsync(db)).Contains(bot), true);
await ShopStore.ReturnedAsync(db, bot);
Is("rent returned", (await ShopStore.ExpiredAsync(db)).Count, 0);
await ShopStore.UnclaimAsync(db, id);
Is("product of open purchase", await ShopStore.ProductOfAsync(db, a, id) is not null, true);

Is("no vip", await ShopStore.VipUntilAsync(db, a) == default, true);
await ShopStore.AddVipAsync(db, a, 30); await ShopStore.AddVipAsync(db, a, 7);
Is("vip adds", Math.Round((await ShopStore.VipUntilAsync(db, a) - DateTime.UtcNow).TotalDays), 37);
await ShopStore.ChangeAsync(db, "p", new ShopChange(5, 1, "promo", false)); await ShopStore.ChangeAsync(db, "p", new ShopChange(6, 2, "", true));
Is("price kept", (await ShopStore.ChangesAsync(db))["p"], new ShopChange(6, 2, "", true));

// A stand-in for BitFlow.
var web = new HttpListener(); web.Prefixes.Add("http://127.0.0.1:9099/"); web.Start();
_ = Task.Run(async () => { while (true) { var c = await web.GetContextAsync(); var path = c.Request.Url!.AbsolutePath; var body = new StreamReader(c.Request.InputStream).ReadToEnd(); if (path == "/cashin/api") Console.WriteLine("     sent " + body);
  var text = path.EndsWith("token") ? """{"access_token":"t","expires_in":3600}""" : path == "/cashin/api" ? """{"data":{"id":"abc","status":"PENDING"},"paymentCode":"000201PIX"}""" : """{"cashIn":{"status":"paid"}}""";
  if (!path.EndsWith("token") && c.Request.Headers["Authorization"] != "Bearer t") c.Response.StatusCode = 401;
  await c.Response.OutputStream.WriteAsync(Encoding.UTF8.GetBytes(text)); c.Response.Close(); } });
Is("charge", await BitFlow.ChargeAsync(500, "MU MDx - 500 MD Coins"), ("abc", "000201PIX"));
Is("status", await BitFlow.StatusAsync("abc"), "paid");
Console.WriteLine(failed == 0 ? "TUDO CERTO" : $"{failed} FALHAS");
