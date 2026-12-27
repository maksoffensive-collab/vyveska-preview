// Собрано из PHP плагина: node tools/static-demo/build.mjs. Руками не править.
import { G, S, W, B, I, Z, N, FL, AR, OBJ, L, LIST, M, NX, SPREAD, IT, VALS, EQ, ID, CMP, ADD, MOD, P, PS, PW, SP, CB, OUT, EXIT, THROW, NOMATCH, NU, isExit, PArr, F, C, X } from './php-rt.js';
import { $wpdb } from './wp-rt.js';
import './ruki.js';
const $GLOBALS = new PArr(); let $_GET = new PArr(), $_SERVER = new PArr(), $_FILES = new PArr(), $menu = null, $submenu = null;
/** Новый запрос: всё, что PHP держал в памяти до конца страницы, забываем. */
export function newRequest(get = {}, server = {}) { resetRequest(); $GLOBALS.m.clear(); $_GET = M(...Object.entries(get).flat()); $_SERVER = M(...Object.entries({ REMOTE_ADDR: '127.0.0.1', REQUEST_METHOD: 'GET', ...server }).flat()); $_FILES = new PArr(); void $menu; void $submenu; void $_FILES; }
let st_key_key_0;
let st_letters_def_d_1;
let st_texts_def_d_2;
let st_texts_c_3;
let st_view_parts_4;
let st_common_c_5;
let st_logo_n_6;
const E = {};
E.NB = " ";
E.BLOCKING = L("confirmed", "pending_confirm", "completed", "no_show");
E.day_num = function ($date) { $date = Z($date); let $y = null, $m = null, $d = null, _1;
(_1 = F.array_map("intval", F.explode("-", S($date))), $y = S(G(_1, 0)), $m = S(G(_1, 1)), $d = S(G(_1, 2)), _1);
return I(F.intdiv(F.gmmktime(0, 0, 0, S($m), S($d), S($y)), 86400));
};
E.add_days = function ($date, $n) { $date = Z($date); $n = I($n);
return Z(F.gmdate("Y-m-d", (N(ADD(E.day_num(S($date)), S($n))) * 86400)));
};
E.diff_days = function ($a, $b) { $a = Z($a); $b = Z($b);
return I((N(E.day_num(S($b))) - N(E.day_num(S($a)))));
};
E.iso_dow = function ($date) { $date = Z($date);
return I(I(F.gmdate("N", (N(E.day_num(S($date))) * 86400))));
};
E.now_parts = function ($now) { $now = Z($now);
return M("date", F.substr(S($now), 0, 10), "min", ((I(F.substr(S($now), 11, 2)) * 60) + I(F.substr(S($now), 14, 2))));
};
E.hhmm = function ($min) { $min = I($min);
return Z(F.sprintf("%02d:%02d", F.intdiv(S($min), 60), MOD(N($min), 60)));
};
E.norm = function ($list) { let $a = null, $x = null, $out = null, $n = null;
($a = L());
for (const e1 of VALS(($list ?? L()))) {
$x = S(e1);
if ((CMP(G($x, 1), G($x, 0)) > 0)) {
($a = W($a)).push(L(I(G($x, 0)), I(G($x, 1))));
}
}
($a = F.usort($a, (($p, $q) => {  let _1; return (B(_1 = CMP(G($p, 0), G($q, 0))) ? _1 : CMP(G($p, 1), G($q, 1))); })), true);
($out = L());
for (const e2 of VALS($a)) {
$x = S(e2);
($n = F.count(S($out)));
if ((B($n) && (CMP(G($x, 0), G(G($out, (N($n) - 1)), 1)) <= 0))) {
if ((CMP(G($x, 1), G(G($out, (N($n) - 1)), 1)) > 0)) {
($out = W($out)).sub((N($n) - 1)).set(1, S(G($x, 1)));
}
} else {
($out = W($out)).push(S($x));
}
}
return S($out);
};
E.intersect = function ($A, $B) { let $out = null, $a = null, $b = null, $s = null, $e = null;
($out = L());
for (const e3 of VALS(E.norm(S($A)))) {
$a = S(e3);
for (const e4 of VALS(E.norm(S($B)))) {
$b = S(e4);
($s = F.max(S(G($a, 0)), S(G($b, 0))));
($e = F.min(S(G($a, 1)), S(G($b, 1))));
if ((CMP($e, $s) > 0)) {
($out = W($out)).push(L(S($s), S($e)));
}
}
}
return E.norm(S($out));
};
E.subtract = function ($A, $B) { let $cur = null, $b = null, $next = null, $a = null;
($cur = E.norm(S($A)));
for (const e5 of VALS(E.norm(S($B)))) {
$b = S(e5);
($next = L());
for (const e6 of VALS($cur)) {
$a = S(e6);
if (((CMP(G($b, 1), G($a, 0)) <= 0) || (CMP(G($b, 0), G($a, 1)) >= 0))) {
($next = W($next)).push(S($a));
continue;
}
if ((CMP(G($b, 0), G($a, 0)) > 0)) {
($next = W($next)).push(L(S(G($a, 0)), S(G($b, 0))));
}
if ((CMP(G($b, 1), G($a, 1)) < 0)) {
($next = W($next)).push(L(S(G($b, 1)), S(G($a, 1))));
}
}
($cur = S($next));
}
return E.norm(S($cur));
};
E.ceil_step = function ($a, $step) { $a = I($a); $step = I($step);
return I(S(((0 === MOD(N($a), N($step))) ? $a : ADD(S($a), (N($step) - MOD(N($a), N($step)))))));
};
E.shop_intervals = function ($world, $date) { $date = Z($date); let $e = null;
for (const e7 of VALS((G(G($world, "shop"), "exceptions") ?? L()))) {
$e = S(e7);
if (ID(G($e, "date"), $date)) {
return E.norm(S((G($e, "intervals") ?? L())));
}
}
return E.norm(S((G(G(G($world, "shop"), "weekly"), Z(E.iso_dow(S($date)))) ?? L())));
};
E.master_work = function ($world, $m, $date) { $date = Z($date); let $shop = null, $exc = null, $e = null, $hours = null, $s = null, $base = null, $breaks = null, $cyc = null, $k = null, $pos = null;
($shop = E.shop_intervals(S($world), S($date)));
if (!B($shop)) {
return L();
}
($exc = F.array_values(F.array_filter(S((G($m, "exceptions") ?? L())), (($e) => ((F.strcmp(S(G($e, "from")), S($date)) <= 0) && (F.strcmp(S($date), S(G($e, "to"))) <= 0))))));
for (const e8 of VALS($exc)) {
$e = S(e8);
if ((("off" === G($e, "kind")) || ("vacation" === G($e, "kind")))) {
return L();
}
}
($hours = null);
for (const e9 of VALS($exc)) {
$e = S(e9);
if (("hours" === G($e, "kind"))) {
($hours = S($e));
break;
}
}
($s = S((G($m, "schedule") ?? L())));
if (B($hours)) {
($base = S((G($hours, "intervals") ?? L())));
($breaks = S((G($hours, "breaks") ?? L())));
} else {
($breaks = S((G($s, "breaks") ?? L())));
if (("shift" === (G($s, "type") ?? ""))) {
($cyc = ADD(S(G($s, "on")), S(G($s, "off"))));
($k = E.diff_days(S(G($s, "anchor")), S($date)));
($pos = MOD(ADD(MOD(N($k), N($cyc)), S($cyc)), N($cyc)));
($base = S(((CMP($pos, G($s, "on")) < 0) ? (G($s, "intervals") ?? L()) : L())));
} else {
($base = S((G(G($s, "weekly"), Z(E.iso_dow(S($date)))) ?? L())));
}
}
return E.intersect(E.subtract(S($base), S($breaks)), S($shop));
};
E.is_blocking = function ($b, $now) { $now = Z($now);
if (F.in_array(S(G($b, "status")), S(E.BLOCKING), true)) {
return B(true);
}
return B(((("pending_payment" === G($b, "status")) && !!B(G($b, "hold_until"))) && (F.strcmp(S(G($b, "hold_until")), S($now)) > 0)));
};
E.busy_for = function ($world, $mid, $date, $exclude) { $mid = I($mid); $date = Z($date); let $buf = null, $out = null, $b = null, $k = null;
($buf = I((G(G($world, "settings"), "buffer") ?? 0)));
($out = L());
for (const e10 of VALS((G($world, "busy") ?? L()))) {
$b = S(e10);
if ((((!ID(G($b, "master_id"), $mid) || !ID(G($b, "date"), $date)) || ((null !== $exclude) && ID((G($b, "id") ?? null), $exclude))) || !B(E.is_blocking(S($b), S(G($world, "now")))))) {
continue;
}
($out = W($out)).push(L((N(G($b, "start")) - N($buf)), ADD(ADD(S(G($b, "start")), S(G($b, "duration"))), S($buf))));
}
for (const e11 of VALS((G($world, "blocks") ?? L()))) {
$k = S(e11);
if ((ID(G($k, "master_id"), $mid) && ID(G($k, "date"), $date))) {
($out = W($out)).push(L(S(G($k, "start")), S(G($k, "end"))));
}
}
return E.norm(S($out));
};
E.booked_minutes = function ($world, $mid, $date, $exclude) { $mid = I($mid); $date = Z($date); let $s = null, $b = null;
($s = 0);
for (const e12 of VALS((G($world, "busy") ?? L()))) {
$b = S(e12);
if ((((ID(G($b, "master_id"), $mid) && ID(G($b, "date"), $date)) && !((null !== $exclude) && ID((G($b, "id") ?? null), $exclude))) && B(E.is_blocking(S($b), S(G($world, "now")))))) {
($s = ADD($s, S(G($b, "duration"))));
}
}
return I(S($s));
};
E.can_do = function ($m, $svc) { let $s = null;
for (const e13 of VALS($svc)) {
$s = S(e13);
if ((!F.in_array(S(G($s, "id")), S((G($m, "services") ?? L())), true) || !F.is_int(S((G(G($s, "prices"), G($m, "level")) ?? null))))) {
return B(false);
}
}
return B(true);
};
E.slots = function ($world, $q) { let $svc = null, $id = null, $found = null, $s = null, $D = null, $st = null, $now = null, $admin = null, $k = null, $min_start = null, $exclude = null, $masters = null, $per = null, $m = null, $free = null, $price = null, $a = null, $b = null, $t = null, $load = null, $out = null, $c = null, $best = null, $x = null, $mm = null, _1;
($svc = L());
for (const e14 of VALS((G($q, "services") ?? L()))) {
$id = S(e14);
($found = null);
for (const e15 of VALS((G($world, "services") ?? L()))) {
$s = S(e15);
if (ID(G($s, "id"), $id)) {
($found = S($s));
break;
}
}
($svc = W($svc)).push(S($found));
}
if ((!B($svc) || F.in_array(null, S($svc), true))) {
return M("slots", L(), "duration", 0, "error", "bad_services");
}
($D = F.array_sum(F.array_column(S($svc), "duration")));
($st = S(G($world, "settings")));
($now = E.now_parts(S(G($world, "now"))));
($admin = !!B(G($q, "admin")));
($k = E.diff_days(S(G($now, "date")), S(G($q, "date"))));
if (((CMP($k, 0) < 0) || (!B($admin) && (CMP($k, G($st, "horizon_days")) >= 0)))) {
return M("slots", L(), "duration", S($D));
}
($min_start = S((ID(G($q, "date"), G($now, "date")) ? ADD(S(G($now, "min")), S((B($admin) ? 0 : G($st, "lead_min")))) : (-1))));
($exclude = S((G($q, "exclude_booking") ?? null)));
($masters = F.array_values(F.array_filter(S((G($world, "masters") ?? L())), (($m) => (((("any" === G($q, "master")) || ID(G($m, "id"), G($q, "master"))) && (B($admin) || (false !== (G($m, "online") ?? true)))) && B(E.can_do(S($m), S($svc))))))));
($masters = F.usort($masters, (($a, $b) => {  let _1; return (B(_1 = CMP((G($a, "order") ?? 0), (G($b, "order") ?? 0))) ? _1 : CMP(G($a, "id"), G($b, "id"))); })), true);
($per = L());
for (const e16 of VALS($masters)) {
$m = S(e16);
($free = E.subtract(E.master_work(S($world), S($m), S(G($q, "date"))), E.busy_for(S($world), S(G($m, "id")), S(G($q, "date")), S($exclude))));
($price = 0);
for (const e17 of VALS($svc)) {
$s = S(e17);
($price = ADD($price, S(G(G($s, "prices"), G($m, "level")))));
}
for (const e18 of VALS($free)) {
(_1 = S(e18), $a = S(G(_1, 0)), $b = S(G(_1, 1)), _1);
for (($t = E.ceil_step(S($a), S(G($st, "step")))); (CMP(ADD(S($t), S($D)), $b) <= 0); ($t = ADD($t, S(G($st, "step"))))) {
if ((CMP($t, $min_start) < 0)) {
continue;
}
($per = W($per)).sub($t).push(M("m", S($m), "price", S($price)));
}
}
}
($per = F.ksort($per, S(C.SORT_NUMERIC)), true);
($load = L());
($out = L());
for (const e20 of IT($per)) {
$t = e20[0]; $c = S(e20[1]);
($best = S(G($c, 0)));
for (const e21 of VALS(F.array_slice(S($c), 1))) {
$x = S(e21);
for (const e22 of VALS(L(S(G($x, "m")), S(G($best, "m"))))) {
$mm = S(e22);
($load = W($load)).upd(G($mm, "id"), (o_) => o_ ?? E.booked_minutes(S($world), S(G($mm, "id")), S(G($q, "date")), S($exclude)));
}
if ((CMP(G($load, G(G($x, "m"), "id")), G($load, G(G($best, "m"), "id"))) < 0)) {
($best = S($x));
}
}
($out = W($out)).push(M("start", E.hhmm(I($t)), "min", I($t), "master_id", S(G(G($best, "m"), "id")), "price", S(G($best, "price"))));
}
return M("slots", S($out), "duration", S($D));
};
E.days = function ($world, $q) { let $now = null, $out = null, $k = null, $date = null;
($now = E.now_parts(S(G($world, "now"))));
($out = L());
for (($k = 0); (CMP($k, G(G($world, "settings"), "horizon_days")) < 0); $k++) {
($date = E.add_days(S(G($now, "date")), S($k)));
($out = W($out)).push(M("date", S($date), "available", (F.count(S(G(E.slots(S($world), ADD(M("date", S($date)), S($q))), "slots"))) > 0)));
}
return M("days", S($out));
};
E.nearest = function ($world, $q) { let $now = null, $k = null, $date = null, $s = null;
($now = E.now_parts(S(G($world, "now"))));
for (($k = 0); (CMP($k, G(G($world, "settings"), "horizon_days")) < 0); $k++) {
($date = E.add_days(S(G($now, "date")), S($k)));
($s = S(G(E.slots(S($world), ADD(M("date", S($date)), S($q))), "slots")));
if (B($s)) {
return M("date", S($date), "start", S(G(G($s, 0), "start")), "master_id", S(G(G($s, 0), "master_id")), "price", S(G(G($s, 0), "price")));
}
}
return null;
};
E.promo_key = function ($code) { 
return Z(F.mb_strtoupper(F.preg_replace("/\\s+/u", "", Z($code)), "UTF-8"));
};
E.quote = function ($inp) { let $items = null, $ctx = null, $p = null, $subtotal = null, $s_serv = null, $s_prod = null, $it = null, $v = null, $fail = null, $at = null, $date = null, $minute = null, $applies = null, $applicable = null, $discount = null;
($items = S((G($inp, "items") ?? L())));
($ctx = S((G($inp, "ctx") ?? L())));
($p = S((G($inp, "promo") ?? null)));
($subtotal = 0);
($s_serv = 0);
($s_prod = 0);
for (const e25 of VALS($items)) {
$it = S(e25);
($v = (N(G($it, "price")) * N((G($it, "qty") ?? 1))));
($subtotal = ADD($subtotal, S($v)));
if (("service" === G($it, "kind"))) {
($s_serv = ADD($s_serv, S($v)));
} else {
($s_prod = ADD($s_prod, S($v)));
}
}
if (!B($p)) {
return M("subtotal", S($subtotal), "discount", 0, "total", S($subtotal), "promo", null);
}
($fail = (($subtotal) => (($error, $extra = L()) => { $error = Z($error);  return M("subtotal", S($subtotal), "discount", 0, "total", S($subtotal), "promo", ADD(M("ok", false, "code", S(G($p, "code")), "error", S($error)), S($extra))); }))(S($subtotal)));
($at = Z((G($ctx, "at") ?? "")));
($date = F.substr(S($at), 0, 10));
($minute = S(G(E.now_parts(S((("" !== $at) ? $at : "0000-00-00T00:00:00"))), "min")));
if (!B(G($p, "active"))) {
return CB($fail)("inactive");
}
if ((!!B(G($p, "valid_from")) && (F.strcmp(S($date), S(G($p, "valid_from"))) < 0))) {
return CB($fail)("not_started");
}
if ((!!B(G($p, "valid_to")) && (F.strcmp(S($date), S(G($p, "valid_to"))) > 0))) {
return CB($fail)("expired");
}
($applies = S((G($p, "applies_to") ?? "all")));
($applicable = S((("services" === $applies) ? $s_serv : (("products" === $applies) ? $s_prod : $subtotal))));
if ((CMP($applicable, 0) <= 0)) {
return CB($fail)("not_applicable");
}
if ((!!B(G($p, "weekdays")) && !F.in_array(E.iso_dow(S($date)), S(G($p, "weekdays")), true))) {
return CB($fail)("weekday");
}
if (((G($p, "time_from") != null && G($p, "time_to") != null) && !((CMP($minute, G($p, "time_from")) >= 0) && (CMP($minute, G($p, "time_to")) < 0)))) {
return CB($fail)("time");
}
if ((!!B(G($p, "first_visit_only")) && !!B(G($ctx, "phone_has_visits")))) {
return CB($fail)("first_visit");
}
if ((!!B(G($p, "min_amount")) && (CMP($applicable, G($p, "min_amount")) < 0))) {
return CB($fail)("min_amount", M("min", S(G($p, "min_amount"))));
}
if (((G($p, "max_uses_total") != null) && (CMP((G($ctx, "total_uses") ?? 0), G($p, "max_uses_total")) >= 0))) {
return CB($fail)("limit_total");
}
if (((G($p, "max_uses_per_phone") != null) && (CMP((G($ctx, "phone_uses") ?? 0), G($p, "max_uses_per_phone")) >= 0))) {
return CB($fail)("limit_phone");
}
($discount = S((("percent" === G($p, "type")) ? F.intdiv((N($applicable) * N(G($p, "value"))), 100) : F.min(S(G($p, "value")), S($applicable)))));
return M("subtotal", S($subtotal), "discount", S($discount), "total", (N($subtotal) - N($discount)), "promo", M("ok", true, "code", S(G($p, "code"))));
};
E.cert_check = function ($cert, $today) { $today = Z($today); let $base = null;
($base = M("balance", S(G($cert, "balance")), "valid_till", S(G($cert, "valid_till"))));
if (("pending" === G($cert, "status"))) {
return ADD(M("ok", false, "error", "not_paid"), S($base));
}
if (("active" !== G($cert, "status"))) {
return ADD(M("ok", false, "error", "blocked"), S($base));
}
if ((CMP(G($cert, "balance"), 0) <= 0)) {
return ADD(M("ok", false, "error", "empty"), S($base));
}
if ((F.strcmp(S(G($cert, "valid_till")), S($today)) < 0)) {
return ADD(M("ok", false, "error", "expired"), S($base));
}
return ADD(M("ok", true), S($base));
};
E.fmt_rub = function ($n) { $n = I($n); let $s = null;
($s = F.preg_replace("/\\B(?=(\\d{3})+(?!\\d))/", S(E.NB), Z(F.abs(S($n)))));
return Z((((((CMP($n, 0) < 0) ? "−" : "") + Z($s)) + Z(E.NB)) + "₽"));
};
E.fmt_dur = function ($min, $lang = "ru") { $min = I($min); $lang = Z($lang); let $h = null, $m = null, $H = null, $M = null, $parts = null, _1;
($h = F.intdiv(S($min), 60));
($m = MOD(N($min), 60));
(_1 = S((("en" === $lang) ? L("h", "min") : L("ч", "мин"))), $H = S(G(_1, 0)), $M = S(G(_1, 1)), _1);
($parts = F.array_filter(L((B($h) ? ((Z($h) + Z(E.NB)) + Z($H)) : ""), (B($m) ? ((Z($m) + Z(E.NB)) + Z($M)) : ""))));
return Z((B($parts) ? F.implode(" ", S($parts)) : (("0" + Z(E.NB)) + Z($M))));
};
E.RU_D = L("пн", "вт", "ср", "чт", "пт", "сб", "вс");
E.RU_M = L("января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря");
E.EN_D = L("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun");
E.EN_M = L("January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December");
E.fmt_date = function ($date, $lang = "ru", $weekday = true) { $date = Z($date); $lang = Z($lang); $weekday = B($weekday); let $d = null, $m = null, $w = null;
($d = I(F.substr(S($date), 8, 2)));
($m = (I(F.substr(S($date), 5, 2)) - 1));
($w = (N(E.iso_dow(S($date))) - 1));
if (("en" === $lang)) {
return Z(((((B($weekday) ? (Z(G(E.EN_D, $w)) + ", ") : "") + Z($d)) + " ") + Z(G(E.EN_M, $m))));
}
return Z(((((B($weekday) ? (Z(G(E.RU_D, $w)) + " ") : "") + Z($d)) + " ") + Z(G(E.RU_M, $m))));
};
E.UNITS = M("min", L(L("минуту", "минуты", "минут"), "минуты", L("minute", "minutes")), "hour", L(L("час", "часа", "часов"), "часа", L("hour", "hours")), "day", L(L("день", "дня", "дней"), "дня", L("day", "days")), "week", L(L("неделю", "недели", "недель"), "недели", L("week", "weeks")), "month", L(L("месяц", "месяца", "месяцев"), "месяца", L("month", "months")), "year", L(L("год", "года", "лет"), "года", L("year", "years")));
E.fmt_count = function ($n, $unit, $lang = "ru", $gen = false) { $n = I($n); $unit = Z($unit); $lang = Z($lang); $gen = B($gen); let $acc = null, $one = null, $en = null, $i = null, _1;
(_1 = S(G(E.UNITS, $unit)), $acc = S(G(_1, 0)), $one = S(G(_1, 1)), $en = S(G(_1, 2)), _1);
if (("en" === $lang)) {
return Z(((Z($n) + Z(E.NB)) + Z(G($en, ((1 === $n) ? 0 : 1)))));
}
($i = (((MOD(N($n), 10) === 1) && (MOD(N($n), 100) !== 11)) ? 0 : ((((MOD(N($n), 10) >= 2) && (MOD(N($n), 10) <= 4)) && ((MOD(N($n), 100) < 10) || (MOD(N($n), 100) >= 20))) ? 1 : 2)));
return Z(((Z($n) + Z(E.NB)) + Z((B($gen) ? ((0 === $i) ? $one : G($acc, 2)) : G($acc, $i)))));
};
E.fmt_span = function ($min, $lang = "ru", $gen = false) { $min = I($min); $lang = Z($lang); $gen = B($gen);
return Z(S((((CMP($min, 60) >= 0) && (0 === MOD(N($min), 60))) ? E.fmt_count(F.intdiv(S($min), 60), "hour", S($lang), S($gen)) : E.fmt_count(S($min), "min", S($lang), S($gen)))));
};
E.rule_words = function ($s, $lang = "ru") { $lang = Z($lang); let $en = null, $b = null, $days = null, $max = null, $h = null;
($en = ("en" === $lang));
($b = S(G($s, "booking")));
($days = I(G($b, "horizon_days")));
($max = F.max(1, F.min(5, I(G($b, "max_services")))));
($h = F.max(1, I(G(G($s, "shop"), "ready_hours"))));
return M("window", S(((I(G($b, "cancel_window_min")) > 0) ? E.fmt_span(I(G($b, "cancel_window_min")), S($lang), true) : "")), "before", S(((I(G($b, "cancel_window_min")) > 0) ? E.fmt_span(I(G($b, "cancel_window_min")), S($lang)) : "")), "late", E.fmt_count(I(G($b, "late_min")), "min", S($lang), true), "hold", E.fmt_count(I(G($b, "hold_min")), "min", S($lang)), "horizon", S((((CMP($days, 14) >= 0) && (0 === MOD(N($days), 7))) ? E.fmt_count(F.intdiv(S($days), 7), "week", S($lang)) : E.fmt_count(S($days), "day", S($lang)))), "max", S(G((B($en) ? M(1, "one", NX, "two", NX, "three", NX, "four", NX, "five") : M(1, "одной", NX, "двух", NX, "трёх", NX, "четырёх", NX, "пяти")), $max)), "ready", ((B($en) ? "within " : "за ") + Z(((1 === $h) ? (B($en) ? "an hour" : "час") : E.fmt_count(S($h), "hour", S($lang))))), "keep", E.fmt_count(I(G(G($s, "shop"), "keep_days")), "day", S($lang)), "months", E.fmt_count(I(G(G($s, "certs"), "valid_months")), "month", S($lang)));
};
E.norm_phone = function ($raw) { let $s = null, $d = null;
($s = F.trim(Z($raw)));
($d = F.preg_replace("/\\D/", "", S($s)));
if (((11 === F.strlen(S($d))) && (("8" === G($d, 0)) || ("7" === G($d, 0))))) {
($d = F.substr(S($d), 1));
} else if ((((10 !== F.strlen(S($d))) || ("+" === G($s, 0))) || B(F.preg_match("/^(7|89)/", S($d))))) {
return NU(Z, null);
}
if (!B(F.preg_match("/^[3-9]/", S($d)))) {
return NU(Z, null);
}
return NU(Z, ("+7" + Z($d)));
};
E.fmt_phone = function ($p) { $p = NU(Z, $p);
if ((!B($p) || (12 !== F.strlen(S($p))))) {
return Z(Z($p));
}
return Z((((((((("+7" + Z(E.NB)) + F.substr(S($p), 2, 3)) + Z(E.NB)) + F.substr(S($p), 5, 3)) + "-") + F.substr(S($p), 8, 2)) + "-") + F.substr(S($p), 10, 2)));
};
const SHPIL_TZ = "Europe/Moscow";
const SHPIL_SINGLES = M("shpil_master", "masters", "shpil_product", "shop");
const SHPIL_STATUSES = L("confirmed", "pending_payment", "pending_confirm", "completed", "no_show", "cancelled_client", "cancelled_shop");
const SHPIL_ACTIVE = L("confirmed", "pending_payment", "pending_confirm");
const SHPIL_CATALOG = M("services", "shpil_service", "masters", "shpil_master", "products", "shpil_product");
const SHPIL_CATS = M("service-cats", "shpil_service_cat", "product-cats", "shpil_product_cat");
const SHPIL_WORK_CATS = M("cut", "Стрижки", "beard", "Борода", "shave", "Бритьё");
const SHPIL_SCREENS = M("booking", "booking", "cart", "cart", "gifts", "cert", "manage", "manage", "order", "manage", "cert", "manage");
const SHPIL_APP_SCRIPTS = L("utils", "common", "admin-bar");
const SHPIL_APP_STYLES = L("colors", "admin-bar", "shpil-frame", "shpil-admin");
function shpil_default_settings() { let $daily = null;
($daily = L(L(600, 1320)));
return M("booking", M("step", 15, "buffer", 0, "lead_min", 60, "horizon_days", 21, "max_services", 3, "cancel_window_min", 120, "late_min", 15, "no_show_limit", 2, "prepay_mode", "unreliable", "prepay_kind", "fixed", "prepay_value", 1000, "hold_min", 15), "shop_hours", M("weekly", F.array_fill_keys(L("1", "2", "3", "4", "5", "6", "7"), S($daily))), "levels", M("barber", M("ru", "Барбер", "en", "Barber"), "top", M("ru", "Топ-барбер", "en", "Senior barber"), "art", M("ru", "Арт-директор", "en", "Art director")), "drinks", L(M("id", "espresso", "ru", "Эспрессо", "en", "Espresso"), M("id", "americano", "ru", "Американо", "en", "Americano"), M("id", "cappuccino", "ru", "Капучино", "en", "Cappuccino"), M("id", "black-tea", "ru", "Чай чёрный", "en", "Black tea"), M("id", "herbal-tea", "ru", "Чай травяной", "en", "Herbal tea"), M("id", "lemonade", "ru", "Домашний лимонад", "en", "Homemade lemonade"), M("id", "water", "ru", "Вода с газом или без", "en", "Still or sparkling water")), "contacts", M("name", "Шпиль", "phone", "+78120000000", "email", "zapis@shpilbarber.ru", "address", M("ru", "Санкт-Петербург, Шведский переулок, 9", "en", "9 Shvedsky Lane, Saint Petersburg"), "address_short", M("ru", "Шведский пер., 9", "en", "9 Shvedsky Lane"), "metro", M("ru", "м. «Невский проспект»", "en", "Nevsky Prospekt metro"), "vk", "", "telegram", "", "geo", L(59.93895, 30.32489), "legal", "ИП Фамилия Имя Отчество, ИНН 000000000000, ОГРНИП 000000000000000"), "notify", M("owner_email", "zapis@shpilbarber.ru", "masters", true, "telegram", M("enabled", false, "token", "", "chat_id", ""), "max", M("enabled", false, "token", "", "chat_id", "")), "payments", M("online", false, "robokassa", M("login", "", "pass1", "", "pass2", "", "test", true)), "shop", M("ready_hours", 1, "keep_days", 7), "certs", M("valid_months", 12, "min", 2000, "max", 30000, "nominals", L(3000, 5000, 10000)), "security", M("rate_per_hour", 5, "min_fill_sec", 3), "privacy", M("anonymize_years", 3));
}
function shpil_settings($path = null) { $path = NU(Z, $path); let $v = null, $k = null;
if (!(G($GLOBALS, "shpil_settings_cache") != null)) {
$GLOBALS.set("shpil_settings_cache", shpil_merge(shpil_default_settings(), AR(F.get_option("shpil_settings", L()))));
}
($v = S(G($GLOBALS, "shpil_settings_cache")));
if ((null === $path)) {
return S($v);
}
for (const e26 of VALS(F.explode(".", S($path)))) {
$k = S(e26);
if ((!F.is_array(S($v)) || !F.array_key_exists(S($k), S($v)))) {
return null;
}
($v = S(G($v, $k)));
}
return S($v);
}
function shpil_settings_save($new) { 
F.update_option("shpil_settings", shpil_merge(shpil_settings(), S($new)), false);
shpil_settings_flush();
return null;
}
function shpil_merge($base, $over) { let $k = null, $v = null, _1;
for (const e27 of IT($over)) {
$k = e27[0]; $v = S(e27[1]);
if (((((F.is_array(S($v)) && (G($base, $k) != null)) && F.is_array(S(G($base, $k)))) && !F.array_is_list(S($v))) && !F.array_is_list(S(G($base, $k))))) {
(_1 = shpil_merge(S(G($base, $k)), S($v)), ($base = W($base)).set($k, _1));
} else {
($base = W($base)).set($k, S($v));
}
}
return S($base);
}
function shpil_settings_flush() { 
$GLOBALS.unset("shpil_settings_cache");
return null;
}
function shpil_rules($lang = "ru") { $lang = Z($lang);
return E.rule_words(shpil_settings(), S($lang));
}
function shpil_latin($s) { $s = Z($s); let $t = null, $up = null, $k = null, $v = null;
($t = M("а", "a", "б", "b", "в", "v", "г", "g", "д", "d", "е", "e", "ё", "e", "ж", "zh", "з", "z", "и", "i", "й", "y", "к", "k", "л", "l", "м", "m", "н", "n", "о", "o", "п", "p", "р", "r", "с", "s", "т", "t", "у", "u", "ф", "f", "х", "kh", "ц", "ts", "ч", "ch", "ш", "sh", "щ", "shch", "ъ", "", "ы", "y", "ь", "", "э", "e", "ю", "yu", "я", "ya"));
($up = L());
for (const e28 of IT($t)) {
$k = e28[0]; $v = S(e28[1]);
($up = W($up)).set(F.mb_strtoupper(S($k)), F.ucfirst(S($v)));
}
return Z(F.strtr(S($s), ADD(S($t), S($up))));
}
function shpil_legal($s, $lang) { $s = Z($s); $lang = Z($lang); let $w = null;
if (("en" !== $lang)) {
return Z(S($s));
}
($w = M("Индивидуальный предприниматель", "Sole trader", "ИП", "Sole trader", "ООО", "LLC", "ОГРНИП", "OGRNIP", "ОГРН", "OGRN", "ИНН", "INN", "КПП", "KPP"));
($s = Z(F.preg_replace_callback((("/(?<!\\p{L})(" + F.implode("|", F.array_keys(S($w)))) + ")(?!\\p{L})/u"), (($m) => S(G($w, G($m, 1)))), S($s))));
return Z(F.strtr(shpil_latin(S($s)), M("«", "“", "»", "”")));
}
function shpil_now() { let $fake = null;
($fake = S((F.defined("SHPIL_FAKE_NOW") ? C.SHPIL_FAKE_NOW : F.get_option("shpil_fake_now"))));
return new X.DateTimeImmutable(S((B($fake) ? $fake : "now")), new X.DateTimeZone(S(SHPIL_TZ)));
}
function shpil_now_iso() { 
return Z(shpil_now().format("Y-m-d\\TH:i:s"));
}
function shpil_today() { 
return Z(shpil_now().format("Y-m-d"));
}
function shpil_at($date, $min) { $date = Z($date); $min = I($min);
return new X.DateTimeImmutable((Z($date) + " 00:00:00"), new X.DateTimeZone(S(SHPIL_TZ))).modify(("+" + Z($min) + " minutes"));
}
function shpil_day_short($date, $lang = "ru") { $date = Z($date); $lang = Z($lang); let $d = null;
($d = shpil_at(S($date), 720));
if (("en" === $lang)) {
return Z($d.format("D, j M"));
}
return Z(((((Z(G(L("вс", "пн", "вт", "ср", "чт", "пт", "сб"), I($d.format("w")))) + " ") + Z($d.format("j"))) + " ") + Z(G(L("янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"), (I($d.format("n")) - 1)))));
}
function shpil_date_full($date, $lang = "ru") { $date = Z($date); $lang = Z($lang);
return Z(F.str_replace(" ", S(E.NB), ((Z(E.fmt_date(S($date), S($lang), false)) + " ") + F.substr(S($date), 0, 4))));
}
function shpil_date_num($date, $lang = "ru") { $date = Z($date); $lang = Z($lang);
return Z(F.str_replace(" ", S(E.NB), shpil_at(S($date), 720).format((("en" === $lang) ? "j M Y" : "d.m.Y"))));
}
function shpil_mysql_now() { 
return Z(shpil_now().format("Y-m-d H:i:s"));
}
function shpil_table($name) { $name = Z($name);
return Z(((Z(P($wpdb, "prefix")) + "shpil_") + Z($name)));
}
function shpil_token() { let $nonce = null, $t = null;
($nonce = F.bin2hex(F.random_bytes(16)));
($t = shpil_token_from(S($nonce)));
return L(S($t), F.hash("sha256", S($t)), S($nonce));
}
function shpil_token_from($nonce) { $nonce = Z($nonce);
return Z(F.rtrim(F.strtr(F.base64_encode(F.hash_hmac("sha256", S($nonce), F.wp_salt("auth"), true)), "+/", "-_"), "="));
}
function shpil_token_hash($t) { $t = Z($t);
return Z(F.hash("sha256", S($t)));
}
function shpil_error($code, $message, $status = 400, $fields = L(), $extra = L()) { $code = Z($code); $message = Z($message); $status = I($status);
return new X.WP_Error(S($code), S($message), ADD(M("status", S($status), "fields", OBJ(S($fields))), S($extra)));
}
function shpil_lang($req = null) { let $l = null;
($l = (($req instanceof X.WP_REST_Request) ? Z($req.get_param("lang")) : Z($req)));
return Z((("en" === $l) ? "en" : "ru"));
}
function shpil_ip() { 
return Z(F.substr(F.preg_replace("/[^0-9a-f:.]/i", "", Z((G($_SERVER, "REMOTE_ADDR") ?? ""))), 0, 45));
}
function shpil_guard($req, $kind) { $kind = Z($kind); let $en = null, $ts = null, $limit = null, $key = null, $n = null;
($en = ("en" === shpil_lang(S($req))));
if (("" !== F.trim(Z($req.get_param("website"))))) {
return shpil_error("spam", (B($en) ? "The form was not sent. Please call us." : "Не удалось отправить форму. Позвоните нам, пожалуйста."), 400);
}
($ts = I($req.get_param("ts")));
if (((CMP($ts, 0) > 0) && ((F.time() - F.intdiv(S($ts), 1000)) < I(shpil_settings("security.min_fill_sec"))))) {
return shpil_error("too_fast", (B($en) ? "That was very fast. Check the details and send again." : "Слишком быстро. Проверьте данные и отправьте ещё раз."), 400);
}
($limit = I(shpil_settings("security.rate_per_hour")));
if ((CMP($limit, 0) > 0)) {
($key = ((("shpil_rl_" + Z($kind)) + "_") + F.md5(shpil_ip())));
($n = I(F.get_transient(S($key))));
if ((CMP($n, $limit) >= 0)) {
return shpil_error("rate_limited", (B($en) ? "Too many requests from your address. Please call us." : "Слишком много заявок с вашего адреса. Позвоните нам, пожалуйста."), 429);
}
F.set_transient(S($key), ADD(S($n), 1), S(C.HOUR_IN_SECONDS));
}
return true;
}
function shpil_str($v, $max) { $max = I($max); let $s = null;
($s = F.trim(F.wp_strip_all_tags(Z($v))));
return Z(F.mb_substr(F.preg_replace("/\\s+/u", " ", S($s)), 0, S($max)));
}
function shpil_t($pair, $lang) { $lang = Z($lang);
if (!F.is_array(S($pair))) {
return Z(Z($pair));
}
return Z(Z((("" !== (G($pair, $lang) ?? "")) ? G($pair, $lang) : (G($pair, "ru") ?? ""))));
}
function shpil_json($v) { 
return Z(F.wp_json_encode(S($v), (N(C.JSON_UNESCAPED_UNICODE) | N(C.JSON_UNESCAPED_SLASHES))));
}
function shpil_unjson($s, $def = L()) { let $v = null;
($v = S(((F.is_string(S($s)) && ("" !== $s)) ? F.json_decode(S($s), true) : null)));
return S(((null === $v) ? $def : $v));
}
function shpil_pages() { 
return M("home", M("slug", M("ru", "glavnaya", "en", "home"), "title", M("ru", "Главная", "en", "Home")), "services", M("slug", M("ru", "uslugi", "en", "services"), "title", M("ru", "Услуги и цены", "en", "Services & prices"), "menu", 1), "masters", M("slug", M("ru", "mastera", "en", "barbers"), "title", M("ru", "Мастера", "en", "Barbers"), "menu", 2), "shop", M("slug", M("ru", "magazin", "en", "shop"), "title", M("ru", "Магазин", "en", "Shop"), "menu", 3), "gifts", M("slug", M("ru", "sertifikaty", "en", "gift-cards"), "title", M("ru", "Сертификаты", "en", "Gift cards"), "menu", 4), "works", M("slug", M("ru", "raboty", "en", "works"), "title", M("ru", "Работы", "en", "Our work"), "menu", 5), "about", M("slug", M("ru", "o-nas", "en", "about"), "title", M("ru", "О нас", "en", "About"), "menu", 6), "contacts", M("slug", M("ru", "kontakty", "en", "contacts"), "title", M("ru", "Контакты", "en", "Contacts"), "menu", 7), "offers", M("slug", M("ru", "akcii", "en", "offers"), "title", M("ru", "Акции", "en", "Offers"), "foot", 1), "booking", M("slug", M("ru", "zapis", "en", "booking"), "title", M("ru", "Онлайн-запись", "en", "Book a visit"), "foot", 2), "cart", M("slug", M("ru", "korzina", "en", "cart"), "title", M("ru", "Корзина", "en", "Cart"), "hide", 1), "manage", M("slug", M("ru", "moya-zapis", "en", "my-booking"), "title", M("ru", "Моя запись", "en", "My booking"), "hide", 1, "private", 1), "order", M("slug", M("ru", "moj-zakaz", "en", "my-order"), "title", M("ru", "Мой заказ", "en", "My order"), "hide", 1, "private", 1), "cert", M("slug", M("ru", "sertifikat", "en", "gift-card"), "title", M("ru", "Подарочный сертификат", "en", "Gift card"), "hide", 1, "private", 1), "policy", M("slug", M("ru", "politika", "en", "privacy"), "title", M("ru", "Политика обработки персональных данных", "en", "Privacy policy"), "law", M("ru", "Политика данных", "en", "Privacy policy")), "consent", M("slug", M("ru", "soglasie", "en", "consent"), "title", M("ru", "Согласие на обработку персональных данных", "en", "Consent to data processing"), "law", M("ru", "Согласие", "en", "Consent")), "offer", M("slug", M("ru", "oferta", "en", "terms"), "title", M("ru", "Публичная оферта", "en", "Terms of service"), "law", M("ru", "Оферта", "en", "Terms")), "legal", M("slug", M("ru", "rekvizity", "en", "legal"), "title", M("ru", "Реквизиты", "en", "Company details"), "law", M("ru", "Реквизиты", "en", "Company details")));
}
function shpil_front_lang() { let $l = null;
($l = S((F.function_exists("pll_current_language") ? F.pll_current_language("slug") : "")));
return Z((("en" === $l) ? "en" : "ru"));
}
function shpil_page_url($key, $lang = "ru", $args = L()) { $key = Z($key); $lang = Z($lang); let $slug = null, $url = null;
($slug = (("home" === $key) ? "" : (Z((G(G(G(shpil_pages(), $key), "slug"), $lang) ?? $key)) + "/")));
($url = (((F.untrailingslashit(F.get_option("home")) + "/") + (("en" === $lang) ? "en/" : "")) + Z($slug)));
return Z(S((B($args) ? F.add_query_arg(S($args), S($url)) : $url)));
}
function shpil_key() { let $slug = null, $k = null, $p = null;
if ((null !== st_key_key_0)) {
return Z(S(st_key_key_0));
}
if (B(F.is_404())) {
return Z(S((st_key_key_0 = "404")));
}
if (B(F.is_front_page())) {
return Z(S((st_key_key_0 = "home")));
}
if (B(F.is_singular(F.array_keys(S(SHPIL_SINGLES))))) {
return Z(S((st_key_key_0 = (("shpil_master" === F.get_post_type()) ? "master" : "product"))));
}
($slug = (B(F.is_page()) ? Z(F.get_post_field("post_name", F.get_queried_object_id())) : ""));
for (const e30 of IT(shpil_pages())) {
$k = e30[0]; $p = S(e30[1]);
if ((("" !== $slug) && F.in_array(S($slug), S(G($p, "slug")), true))) {
return Z(S((st_key_key_0 = S($k))));
}
}
return Z(S((st_key_key_0 = "")));
}
function shpil_alternate($lang) { $lang = Z($lang); let $key = null, $t = null, $id = null;
($key = shpil_key());
if (["master", "product"].includes($key)) {
return Z(F.shpil_post_url(F.get_queried_object(), S($lang)));
}
if ((G(shpil_pages(), $key) != null)) {
($t = S(((!!B(G(G(shpil_pages(), $key), "private")) && (G($_GET, "t") != null)) ? M("t", F.rawurlencode(F.sanitize_text_field(F.wp_unslash(S(G($_GET, "t")))))) : L())));
return Z(shpil_page_url(S($key), S($lang), S($t)));
}
($id = ((B(F.is_singular()) && F.function_exists("pll_get_post")) ? I(F.pll_get_post(F.get_queried_object_id(), S($lang))) : 0));
return Z(S((B($id) ? Z(F.get_permalink(S($id))) : shpil_page_url("home", S($lang)))));
}
function shpil_schema_sql() { let $c = null, $t = null;
($c = $wpdb.get_charset_collate());
($t = (($n) => shpil_table(S($n))));
return L(("CREATE TABLE " + Z(CB($t)("bookings")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  master_id bigint(20) unsigned NOT NULL,\n  date date NOT NULL,\n  start_min smallint(5) unsigned NOT NULL,\n  duration smallint(5) unsigned NOT NULL,\n  status varchar(20) NOT NULL DEFAULT 'confirmed',\n  client_id bigint(20) unsigned NOT NULL DEFAULT 0,\n  price_estimate int(11) NOT NULL DEFAULT 0,\n  discount int(11) NOT NULL DEFAULT 0,\n  promo_code varchar(40) NOT NULL DEFAULT '',\n  cert_code varchar(20) NOT NULL DEFAULT '',\n  drink varchar(40) NOT NULL DEFAULT '',\n  wish varchar(300) NOT NULL DEFAULT '',\n  comment varchar(500) NOT NULL DEFAULT '',\n  price_final int(11) DEFAULT NULL,\n  token_hash char(64) NOT NULL DEFAULT '',\n  token_nonce char(32) NOT NULL DEFAULT '',\n  hold_until datetime DEFAULT NULL,\n  prepay int(11) NOT NULL DEFAULT 0,\n  lang char(2) NOT NULL DEFAULT 'ru',\n  source varchar(20) NOT NULL DEFAULT 'site',\n  reminded tinyint(3) unsigned NOT NULL DEFAULT 0,\n  history longtext NULL,\n  created datetime NOT NULL,\n  updated datetime NOT NULL,\n  PRIMARY KEY  (id),\n  KEY master_date (master_id,date),\n  KEY date_status (date,status),\n  KEY client (client_id),\n  KEY token (token_hash)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("booking_items")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  booking_id bigint(20) unsigned NOT NULL,\n  service_id bigint(20) unsigned NOT NULL,\n  duration smallint(5) unsigned NOT NULL,\n  price int(11) NOT NULL,\n  PRIMARY KEY  (id),\n  KEY booking (booking_id)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("schedule")) + " (\n  master_id bigint(20) unsigned NOT NULL,\n  rules longtext NOT NULL,\n  updated datetime NOT NULL,\n  PRIMARY KEY  (master_id)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("exceptions")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  scope varchar(10) NOT NULL DEFAULT 'master',\n  master_id bigint(20) unsigned NOT NULL DEFAULT 0,\n  date_from date NOT NULL,\n  date_to date NOT NULL,\n  kind varchar(12) NOT NULL,\n  intervals longtext NULL,\n  note varchar(200) NOT NULL DEFAULT '',\n  PRIMARY KEY  (id),\n  KEY scope_dates (scope,date_from,date_to)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("blocks")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  master_id bigint(20) unsigned NOT NULL,\n  date date NOT NULL,\n  start_min smallint(5) unsigned NOT NULL,\n  end_min smallint(5) unsigned NOT NULL,\n  note varchar(200) NOT NULL DEFAULT '',\n  PRIMARY KEY  (id),\n  KEY master_date (master_id,date)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("clients")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  phone varchar(16) NOT NULL,\n  name varchar(80) NOT NULL DEFAULT '',\n  email varchar(120) NOT NULL DEFAULT '',\n  birthday date DEFAULT NULL,\n  visits int(11) NOT NULL DEFAULT 0,\n  no_shows int(11) NOT NULL DEFAULT 0,\n  late_cancels int(11) NOT NULL DEFAULT 0,\n  note text NULL,\n  require_prepay tinyint(1) NOT NULL DEFAULT 0,\n  anonymized tinyint(1) NOT NULL DEFAULT 0,\n  created datetime NOT NULL,\n  updated datetime NOT NULL,\n  PRIMARY KEY  (id),\n  UNIQUE KEY phone (phone)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("orders")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  client_id bigint(20) unsigned NOT NULL DEFAULT 0,\n  status varchar(20) NOT NULL DEFAULT 'new',\n  pickup varchar(10) NOT NULL DEFAULT 'shop',\n  booking_id bigint(20) unsigned DEFAULT NULL,\n  subtotal int(11) NOT NULL DEFAULT 0,\n  discount int(11) NOT NULL DEFAULT 0,\n  total int(11) NOT NULL DEFAULT 0,\n  promo_code varchar(40) NOT NULL DEFAULT '',\n  comment varchar(500) NOT NULL DEFAULT '',\n  token_hash char(64) NOT NULL DEFAULT '',\n  token_nonce char(32) NOT NULL DEFAULT '',\n  lang char(2) NOT NULL DEFAULT 'ru',\n  history longtext NULL,\n  created datetime NOT NULL,\n  updated datetime NOT NULL,\n  PRIMARY KEY  (id),\n  KEY status (status),\n  KEY booking (booking_id),\n  KEY token (token_hash)\n) " + Z($c) + " AUTO_INCREMENT=1001;"), ("CREATE TABLE " + Z(CB($t)("order_items")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  order_id bigint(20) unsigned NOT NULL,\n  product_id bigint(20) unsigned NOT NULL,\n  title varchar(160) NOT NULL DEFAULT '',\n  qty smallint(5) unsigned NOT NULL DEFAULT 1,\n  price int(11) NOT NULL,\n  PRIMARY KEY  (id),\n  KEY order_id (order_id)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("certs")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  code varchar(20) NOT NULL,\n  kind varchar(10) NOT NULL DEFAULT 'amount',\n  service_id bigint(20) unsigned DEFAULT NULL,\n  level varchar(10) NOT NULL DEFAULT '',\n  nominal int(11) NOT NULL,\n  balance int(11) NOT NULL,\n  valid_till date NOT NULL,\n  buyer longtext NULL,\n  recipient longtext NULL,\n  format varchar(10) NOT NULL DEFAULT 'email',\n  status varchar(12) NOT NULL DEFAULT 'pending',\n  payment_id bigint(20) unsigned DEFAULT NULL,\n  token_hash char(64) NOT NULL DEFAULT '',\n  token_nonce char(32) NOT NULL DEFAULT '',\n  lang char(2) NOT NULL DEFAULT 'ru',\n  created datetime NOT NULL,\n  updated datetime NOT NULL,\n  PRIMARY KEY  (id),\n  UNIQUE KEY code (code),\n  KEY token (token_hash)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("cert_ops")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  cert_id bigint(20) unsigned NOT NULL,\n  type varchar(12) NOT NULL,\n  amount int(11) NOT NULL DEFAULT 0,\n  booking_id bigint(20) unsigned DEFAULT NULL,\n  note varchar(200) NOT NULL DEFAULT '',\n  user_id bigint(20) unsigned NOT NULL DEFAULT 0,\n  created datetime NOT NULL,\n  PRIMARY KEY  (id),\n  KEY cert (cert_id)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("promos")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  code varchar(40) NOT NULL,\n  active tinyint(1) NOT NULL DEFAULT 1,\n  rules longtext NOT NULL,\n  text_ru varchar(300) NOT NULL DEFAULT '',\n  text_en varchar(300) NOT NULL DEFAULT '',\n  sort int(11) NOT NULL DEFAULT 0,\n  created datetime NOT NULL,\n  updated datetime NOT NULL,\n  PRIMARY KEY  (id),\n  UNIQUE KEY code (code)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("promo_uses")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  promo_id bigint(20) unsigned NOT NULL,\n  phone varchar(16) NOT NULL DEFAULT '',\n  target varchar(10) NOT NULL,\n  target_id bigint(20) unsigned NOT NULL,\n  created datetime NOT NULL,\n  PRIMARY KEY  (id),\n  KEY promo_phone (promo_id,phone)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("payments")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  target varchar(10) NOT NULL,\n  target_id bigint(20) unsigned NOT NULL,\n  amount int(11) NOT NULL,\n  status varchar(12) NOT NULL DEFAULT 'new',\n  provider varchar(20) NOT NULL DEFAULT 'robokassa',\n  provider_ref varchar(80) NOT NULL DEFAULT '',\n  raw longtext NULL,\n  created datetime NOT NULL,\n  updated datetime NOT NULL,\n  PRIMARY KEY  (id),\n  KEY target (target,target_id)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("notify")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  channel varchar(10) NOT NULL,\n  event varchar(40) NOT NULL,\n  recipient varchar(160) NOT NULL DEFAULT '',\n  subject varchar(200) NOT NULL DEFAULT '',\n  body longtext NULL,\n  status varchar(10) NOT NULL DEFAULT 'queued',\n  attempts tinyint(3) unsigned NOT NULL DEFAULT 0,\n  error varchar(300) NOT NULL DEFAULT '',\n  ref_type varchar(10) NOT NULL DEFAULT '',\n  ref_id bigint(20) unsigned NOT NULL DEFAULT 0,\n  created datetime NOT NULL,\n  sent_at datetime DEFAULT NULL,\n  PRIMARY KEY  (id),\n  KEY status (status),\n  KEY ref (ref_type,ref_id)\n) " + Z($c) + ";"), ("CREATE TABLE " + Z(CB($t)("requests")) + " (\n  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,\n  kind varchar(12) NOT NULL DEFAULT 'question',\n  name varchar(80) NOT NULL DEFAULT '',\n  phone varchar(16) NOT NULL DEFAULT '',\n  email varchar(120) NOT NULL DEFAULT '',\n  message varchar(1000) NOT NULL DEFAULT '',\n  data longtext NULL,\n  status varchar(10) NOT NULL DEFAULT 'new',\n  created datetime NOT NULL,\n  PRIMARY KEY  (id),\n  KEY status (status)\n) " + Z($c) + ";"));
}
function shpil_schema_install() { let $sql = null;
null;
for (const e31 of VALS(shpil_schema_sql())) {
$sql = S(e31);
F.dbDelta(S($sql));
}
F.update_option("shpil_db", S(C.SHPIL_DB), false);
return null;
}
function shpil_roles_install() { let $editor = null, $caps = null, $admin = null;
($editor = F.get_role("editor"));
($caps = S((B($editor) ? P($editor, "capabilities") : M("read", true))));
F.remove_role("shpil_owner");
F.add_role("shpil_owner", "Владелец барбершопа", ADD(S($caps), M("shpil_manage", true, "shpil_me", true, "list_users", true)));
F.remove_role("shpil_barber");
F.add_role("shpil_barber", "Мастер", M("read", true, "shpil_me", true));
($admin = F.get_role("administrator"));
if (B($admin)) {
$admin.add_cap("shpil_manage");
$admin.add_cap("shpil_me");
}
return null;
}
function shpil_master_user($master_id) { $master_id = I($master_id); let $u = null;
($u = S((B($master_id) ? F.get_users(M("meta_key", "shpil_master_id", "meta_value", S($master_id), "number", 1)) : L())));
return S((G($u, 0) ?? null));
}
function shpil_current_master_id() { 
return I(I(F.get_user_meta(F.get_current_user_id(), "shpil_master_id", true)));
}
function shpil_register_types() { let $common = null;
($common = M("show_ui", true, "show_in_menu", false, "show_in_rest", false, "map_meta_cap", true, "capability_type", "post"));
F.register_post_type("shpil_service", ADD(S($common), M("label", "Услуги", "public", false, "supports", L("title", "page-attributes"))));
F.register_post_type("shpil_master", ADD(S($common), M("label", "Мастера", "public", true, "has_archive", false, "rewrite", M("slug", "mastera", "with_front", false), "supports", L("title", "editor", "thumbnail", "page-attributes"))));
F.register_post_type("shpil_product", ADD(S($common), M("label", "Товары", "public", true, "has_archive", false, "rewrite", M("slug", "magazin", "with_front", false), "supports", L("title", "editor", "thumbnail", "page-attributes"))));
F.register_taxonomy("shpil_service_cat", "shpil_service", M("label", "Разделы услуг", "public", false, "show_ui", true, "hierarchical", false, "rewrite", false));
F.register_taxonomy("shpil_product_cat", "shpil_product", M("label", "Разделы магазина", "public", false, "show_ui", true, "hierarchical", false, "rewrite", false));
return null;
}
function shpil_meta($id, $key, $def = "") { $id = I($id); $key = Z($key); let $v = null;
($v = F.get_post_meta(S($id), ("_shpil_" + Z($key)), true));
return S(((("" === $v) || (null === $v)) ? $def : $v));
}
function shpil_meta_json($id, $key, $def = L()) { $id = I($id); $key = Z($key);
return shpil_unjson(F.get_post_meta(S($id), ("_shpil_" + Z($key)), true), S($def));
}
function shpil_meta_set($id, $key, $v) { $id = I($id); $key = Z($key);
F.update_post_meta(S($id), ("_shpil_" + Z($key)), S((F.is_array(S($v)) ? F.wp_slash(shpil_json(S($v))) : $v)));
return null;
}
function shpil_posts($type, $args = L()) { $type = Z($type); let $q = null;
($q = ADD(S($args), M("post_type", S($type), "post_status", "publish", "posts_per_page", (-1), "orderby", M("menu_order", "ASC", "ID", "ASC"), "no_found_rows", true)));
if ((F.function_exists("pll_is_translated_post_type") && B(F.pll_is_translated_post_type(S($type))))) {
($q = W($q)).set("lang", F.pll_default_language());
}
return F.get_posts(S($q));
}
function shpil_term_of($post_id, $tax) { $post_id = I($post_id); $tax = Z($tax); let $t = null;
($t = F.get_the_terms(S($post_id), S($tax)));
return S(((B($t) && !F.is_wp_error(S($t))) ? G($t, 0) : null));
}
function shpil_service_data($p, $lang = "ru") { $lang = Z($lang); let $prices = null, $cat = null, _1, _2;
($prices = shpil_meta_json(S(P($p, "ID")), "prices", L()));
($cat = shpil_term_of(S(P($p, "ID")), "shpil_service_cat"));
return M("id", S(P($p, "ID")), "title", S((("en" === $lang) ? (B(_1 = shpil_meta(S(P($p, "ID")), "title_en")) ? _1 : P($p, "post_title")) : P($p, "post_title"))), "desc", Z(shpil_meta(S(P($p, "ID")), ("desc_" + Z($lang)), shpil_meta(S(P($p, "ID")), "desc_ru"))), "duration", I(shpil_meta(S(P($p, "ID")), "duration", 60)), "prices", M("barber", S(((((G($prices, "barber") != null) && ("" !== G($prices, "barber"))) && (null !== G($prices, "barber"))) ? I(G($prices, "barber")) : null)), "top", S(((((G($prices, "top") != null) && ("" !== G($prices, "top"))) && (null !== G($prices, "top"))) ? I(G($prices, "top")) : null)), "art", S(((((G($prices, "art") != null) && ("" !== G($prices, "art"))) && (null !== G($prices, "art"))) ? I(G($prices, "art")) : null))), "cat", S((B($cat) ? M("id", S(P($cat, "term_id")), "slug", S(P($cat, "slug")), "title", S((("en" === $lang) ? (B(_2 = F.get_term_meta(S(P($cat, "term_id")), "title_en", true)) ? _2 : P($cat, "name")) : P($cat, "name"))), "order", I(F.get_term_meta(S(P($cat, "term_id")), "order", true))) : null)), "order", I(P($p, "menu_order")), "online", ("0" !== Z(shpil_meta(S(P($p, "ID")), "online", "1"))), "popular", ("1" === Z(shpil_meta(S(P($p, "ID")), "popular", "0"))));
}
function shpil_services($lang = "ru") { $lang = Z($lang);
return F.array_map((($p) => shpil_service_data(S($p), S($lang))), shpil_posts("shpil_service"));
}
function shpil_titles($type, $lang = "ru") { $type = Z($type); $lang = Z($lang); let $out = null, $p = null, _1;
($out = L());
for (const e32 of VALS(shpil_posts(S($type), M("post_status", L("publish", "draft", "trash"))))) {
$p = S(e32);
($out = W($out)).set(P($p, "ID"), S((("en" === $lang) ? (B(_1 = Z(shpil_meta(S(P($p, "ID")), "title_en"))) ? _1 : P($p, "post_title")) : P($p, "post_title"))));
}
return S($out);
}
function shpil_master_data($p, $lang = "ru") { $lang = Z($lang); let $level = null, _1, _2, _3;
($level = Z(shpil_meta(S(P($p, "ID")), "level", "barber")));
return M("id", S(P($p, "ID")), "name", S((("en" === $lang) ? (B(_1 = shpil_meta(S(P($p, "ID")), "title_en")) ? _1 : P($p, "post_title")) : P($p, "post_title"))), "level", S($level), "level_title", shpil_t(S((B(_2 = shpil_settings(("levels." + Z($level)))) ? _2 : M("ru", S($level)))), S($lang)), "bio", Z(shpil_meta(S(P($p, "ID")), ("bio_" + Z($lang)), shpil_meta(S(P($p, "ID")), "bio_ru"))), "since", I(shpil_meta(S(P($p, "ID")), "since", 0)), "services", F.array_map("intval", shpil_meta_json(S(P($p, "ID")), "services", L())), "order", I(P($p, "menu_order")), "online", ("0" !== Z(shpil_meta(S(P($p, "ID")), "online", "1"))), "photo", S((B(_3 = F.get_the_post_thumbnail_url(S(P($p, "ID")), "medium")) ? _3 : "")), "url", F.shpil_post_url(S($p), S($lang)));
}
function shpil_masters($lang = "ru") { $lang = Z($lang);
return F.array_map((($p) => shpil_master_data(S($p), S($lang))), shpil_posts("shpil_master"));
}
function shpil_master($id, $lang = "ru") { $id = I($id); $lang = Z($lang); let $p = null;
($p = F.get_post(S($id)));
return S(((B($p) && ("shpil_master" === P($p, "post_type"))) ? shpil_master_data(S($p), S($lang)) : null));
}
function shpil_product_spec($id, $key, $lang) { $id = I($id); $key = Z($key); $lang = Z($lang); let $ru = null, _1;
($ru = Z(shpil_meta(S($id), S($key), "")));
return Z(S((("en" === $lang) ? (B(_1 = Z(shpil_meta(S($id), (Z($key) + "_en"), ""))) ? _1 : F.preg_replace(L("/(\\d) ?мл\\b/u", "/(\\d) ?г\\b/u"), L("$1 ml", "$1 g"), S($ru))) : $ru)));
}
function shpil_product_data($p, $lang = "ru", $full = false) { $lang = Z($lang); $full = B($full); let $cat = null, $d = null, $k = null, _1, _2, _3;
($cat = shpil_term_of(S(P($p, "ID")), "shpil_product_cat"));
($d = M("id", S(P($p, "ID")), "slug", S(P($p, "post_name")), "title", S((("en" === $lang) ? (B(_1 = shpil_meta(S(P($p, "ID")), "title_en")) ? _1 : P($p, "post_title")) : P($p, "post_title"))), "short", Z(shpil_meta(S(P($p, "ID")), ("short_" + Z($lang)), shpil_meta(S(P($p, "ID")), "short_ru"))), "volume", shpil_product_spec(S(P($p, "ID")), "volume", S($lang)), "price", I(shpil_meta(S(P($p, "ID")), "price", 0)), "stock", I(shpil_meta(S(P($p, "ID")), "stock", 0)), "cat", S((B($cat) ? M("id", S(P($cat, "term_id")), "slug", S(P($cat, "slug")), "title", S((("en" === $lang) ? (B(_2 = F.get_term_meta(S(P($cat, "term_id")), "title_en", true)) ? _2 : P($cat, "name")) : P($cat, "name")))) : null)), "order", I(P($p, "menu_order")), "popular", I(shpil_meta(S(P($p, "ID")), "popular", 0)), "image", S((B(_3 = F.get_the_post_thumbnail_url(S(P($p, "ID")), "large")) ? _3 : "")), "url", F.shpil_post_url(S($p), S($lang))));
if (B($full)) {
for (const e33 of VALS(L("how", "ingredients"))) {
$k = S(e33);
($d = W($d)).set($k, Z(shpil_meta(S(P($p, "ID")), ((Z($k) + "_") + Z($lang)), shpil_meta(S(P($p, "ID")), (Z($k) + "_ru")))));
}
for (const e34 of VALS(L("maker", "country", "shelf_life"))) {
$k = S(e34);
($d = W($d)).set($k, shpil_product_spec(S(P($p, "ID")), S($k), S($lang)));
}
($d = W($d)).set("related", F.array_map("intval", shpil_meta_json(S(P($p, "ID")), "related", L())));
}
return S($d);
}
function shpil_products($lang = "ru") { $lang = Z($lang);
return F.array_map((($p) => shpil_product_data(S($p), S($lang))), shpil_posts("shpil_product"));
}
function shpil_schedule_get($master_id) { $master_id = I($master_id); let $r = null;
($r = $wpdb.get_var($wpdb.prepare((("SELECT rules FROM " + Z(shpil_table("schedule"))) + " WHERE master_id = %d"), S($master_id))));
return shpil_unjson(S($r), M("type", "weekly", "weekly", L()));
}
function shpil_schedule_set($master_id, $rules) { $master_id = I($master_id);
$wpdb.replace(shpil_table("schedule"), M("master_id", S($master_id), "rules", shpil_json(S($rules)), "updated", shpil_mysql_now()));
return null;
}
function shpil_exceptions($from, $to) { $from = Z($from); $to = Z($to); let $rows = null;
($rows = $wpdb.get_results($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("exceptions"))) + " WHERE date_to >= %s AND date_from <= %s ORDER BY id"), S($from), S($to)), S(C.ARRAY_A)));
return S((B($rows) ? $rows : L()));
}
function shpil_world($from = null, $to = null, $now = null) { $from = NU(Z, $from); $to = NU(Z, $to); $now = NU(Z, $now); let $b = null, $exc_rows = null, $shop_exc = null, $e = null, $intervals = null, $d = null, $services = null, $s = null, $masters = null, $m = null, $mx = null, $x = null, $iv = null, $busy = null, $rows = null, $r = null, $blocks = null;
($now = S((B($now) ? $now : shpil_now_iso())));
($b = shpil_settings("booking"));
($from = S((B($from) ? $from : F.substr(S($now), 0, 10))));
($to = S((B($to) ? $to : E.add_days(F.substr(S($now), 0, 10), I(G($b, "horizon_days"))))));
($exc_rows = shpil_exceptions(S($from), S($to)));
($shop_exc = L());
for (const e35 of VALS($exc_rows)) {
$e = S(e35);
if (("shop" !== G($e, "scope"))) {
continue;
}
($intervals = S((("hours" === G($e, "kind")) ? shpil_unjson(S(G($e, "intervals")), L()) : L())));
for (($d = F.max(S(G($e, "date_from")), S($from))); (F.strcmp(S($d), F.min(S(G($e, "date_to")), S($to))) <= 0); ($d = E.add_days(S($d), 1))) {
($shop_exc = W($shop_exc)).push(M("date", S($d), "intervals", S($intervals)));
}
}
($services = L());
for (const e37 of VALS(shpil_services())) {
$s = S(e37);
($services = W($services)).push(M("id", S(G($s, "id")), "duration", S(G($s, "duration")), "prices", S(G($s, "prices")), "online", S(G($s, "online"))));
}
($masters = L());
for (const e38 of VALS(shpil_masters())) {
$m = S(e38);
($mx = L());
for (const e39 of VALS($exc_rows)) {
$e = S(e39);
if ((("master" === G($e, "scope")) && (I(G($e, "master_id")) === G($m, "id")))) {
($x = M("from", S(G($e, "date_from")), "to", S(G($e, "date_to")), "kind", S(G($e, "kind"))));
if (("hours" === G($e, "kind"))) {
($iv = shpil_unjson(S(G($e, "intervals")), L()));
($x = W($x)).set("intervals", S((G($iv, "intervals") ?? $iv)));
($x = W($x)).set("breaks", S((G($iv, "breaks") ?? L())));
}
($mx = W($mx)).push(S($x));
}
}
($masters = W($masters)).push(M("id", S(G($m, "id")), "level", S(G($m, "level")), "order", S(G($m, "order")), "online", S(G($m, "online")), "services", S(G($m, "services")), "schedule", shpil_schedule_get(S(G($m, "id"))), "exceptions", S($mx)));
}
($busy = L());
($rows = $wpdb.get_results($wpdb.prepare((("SELECT id, master_id, date, start_min, duration, status, hold_until FROM " + Z(shpil_table("bookings"))) + " WHERE date BETWEEN %s AND %s AND status IN ('confirmed','pending_payment','pending_confirm','completed','no_show')"), S($from), S($to)), S(C.ARRAY_A)));
for (const e40 of VALS($rows)) {
$r = S(e40);
($busy = W($busy)).push(M("id", I(G($r, "id")), "master_id", I(G($r, "master_id")), "date", S(G($r, "date")), "start", I(G($r, "start_min")), "duration", I(G($r, "duration")), "status", S(G($r, "status")), "hold_until", S((B(G($r, "hold_until")) ? F.str_replace(" ", "T", S(G($r, "hold_until"))) : null))));
}
($blocks = L());
($rows = $wpdb.get_results($wpdb.prepare((("SELECT master_id, date, start_min, end_min FROM " + Z(shpil_table("blocks"))) + " WHERE date BETWEEN %s AND %s"), S($from), S($to)), S(C.ARRAY_A)));
for (const e41 of VALS($rows)) {
$r = S(e41);
($blocks = W($blocks)).push(M("master_id", I(G($r, "master_id")), "date", S(G($r, "date")), "start", I(G($r, "start_min")), "end", I(G($r, "end_min"))));
}
return M("settings", M("step", I(G($b, "step")), "buffer", I(G($b, "buffer")), "lead_min", I(G($b, "lead_min")), "horizon_days", I(G($b, "horizon_days"))), "now", S($now), "shop", M("weekly", shpil_settings("shop_hours.weekly"), "exceptions", S($shop_exc)), "services", S($services), "masters", S($masters), "busy", S($busy), "blocks", S($blocks));
}
function shpil_world_for($b, $from = null, $to = null) { $from = NU(Z, $from); $to = NU(Z, $to); let $w = null, $mine = null, $s = null, $id = null, $it = null, $m = null, _1, _2, _3;
($w = shpil_world(S($from), S($to)));
($mine = F.array_column(S(G($b, "items")), null, "service_id"));
for (const k42 of (_1 = ($w = W($w)).sub("services")).keys()) {
$s = _1.sub(k42);
try {
if ((G($mine, G($s, "id")) != null)) {
($s = ADD(M("duration", S(G(G($mine, G($s, "id")), "duration")), "online", true), S($s)));
($mine = W($mine)).unset(G($s, "id"));
}
} finally { _1.set(k42, $s); }
}
$s = null;
for (const e43 of IT($mine)) {
$id = e43[0]; $it = S(e43[1]);
($w = W($w)).sub("services").push(M("id", S($id), "duration", S(G($it, "duration")), "prices", F.array_fill_keys(F.array_keys(shpil_settings("levels")), S(G($it, "price"))), "online", true));
}
for (const k44 of (_2 = ($w = W($w)).sub("masters")).keys()) {
$m = _2.sub(k44);
try {
if (ID(G($m, "id"), G($b, "master_id"))) {
($m = W($m)).set("online", true);
(_3 = F.array_values(F.array_unique(F.array_merge(S(G($m, "services")), F.array_column(S(G($b, "items")), "service_id")))), ($m = W($m)).set("services", _3));
}
} finally { _2.set(k44, $m); }
}
return S($w);
}
function shpil_world_public($w) { let _1;
(_1 = F.array_values(F.array_filter(S(G($w, "services")), (($s) => !!B(G($s, "online"))))), ($w = W($w)).set("services", _1));
return S($w);
}
function shpil_client_by_phone($phone) { $phone = Z($phone); let $r = null;
($r = $wpdb.get_row($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("clients"))) + " WHERE phone = %s"), S($phone)), S(C.ARRAY_A)));
return S((B($r) ? $r : null));
}
function shpil_client($id) { $id = I($id); let $r = null;
($r = $wpdb.get_row($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("clients"))) + " WHERE id = %d"), S($id)), S(C.ARRAY_A)));
return S((B($r) ? $r : null));
}
function shpil_client_upsert($phone, $name, $email = "") { $phone = Z($phone); $name = Z($name); $email = Z($email); let $c = null, $now = null, $upd = null;
($c = shpil_client_by_phone(S($phone)));
($now = shpil_mysql_now());
if (B($c)) {
($upd = M("updated", S($now)));
if (("" !== $name)) {
($upd = W($upd)).set("name", S($name));
}
if (("" !== $email)) {
($upd = W($upd)).set("email", S($email));
}
$wpdb.update(shpil_table("clients"), S($upd), M("id", S(G($c, "id"))));
return F.array_merge(S($c), S($upd));
}
$wpdb.insert(shpil_table("clients"), M("phone", S($phone), "name", S($name), "email", S($email), "created", S($now), "updated", S($now)));
return shpil_client(I(P($wpdb, "insert_id")));
}
function shpil_client_needs_prepay($c) { 
if (!B($c)) {
return B(false);
}
return B((!!B(G($c, "require_prepay")) || (I(G($c, "no_shows")) >= I(shpil_settings("booking.no_show_limit")))));
}
function shpil_client_bump($id, $field, $by = 1) { $id = I($id); $field = Z($field); $by = I($by);
if (!["visits", "no_shows", "late_cancels"].includes($field)) {
return null;
}
$wpdb.query($wpdb.prepare((("UPDATE " + Z(shpil_table("clients"))) + (" SET " + Z($field) + " = GREATEST(0, " + Z($field) + " + %d), updated = %s WHERE id = %d")), S($by), shpil_mysql_now(), S($id)));
return null;
}
function shpil_client_forget($id) { $id = I($id); let $c = null;
($c = shpil_client(S($id)));
if (!B($c)) {
return null;
}
$wpdb.update(shpil_table("clients"), M("name", "", "email", "", "note", "", "phone", ("anon-" + Z($id)), "anonymized", 1, "updated", shpil_mysql_now()), M("id", S($id)));
$wpdb.update(shpil_table("bookings"), M("wish", "", "comment", ""), M("client_id", S($id)));
$wpdb.update(shpil_table("orders"), M("comment", ""), M("client_id", S($id)));
$wpdb.update(shpil_table("promo_uses"), M("phone", ""), M("phone", S(G($c, "phone"))));
$wpdb.delete(shpil_table("requests"), M("phone", S(G($c, "phone"))));
if (("" !== G($c, "email"))) {
$wpdb.delete(shpil_table("notify"), M("recipient", S(G($c, "email"))));
}
return null;
}
function shpil_phone_masked($phone) { $phone = Z($phone);
return Z(((("+7 (•••) •••-" + F.substr(S($phone), (-4), 2)) + "-") + F.substr(S($phone), (-2))));
}
function shpil_promo_by_code($code) { $code = Z($code); let $key = null, $r = null, $p = null;
($key = E.promo_key(S($code)));
if (("" === $key)) {
return null;
}
($r = $wpdb.get_row($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("promos"))) + " WHERE code = %s"), S($key)), S(C.ARRAY_A)));
if ((!B($r) && !B(F.preg_match("/\\p{Cyrillic}/u", S($key))))) {
for (const e45 of VALS(shpil_promos_all())) {
$p = S(e45);
if (ID(shpil_promo_shown(S(G($p, "code")), "en"), $key)) {
return S($p);
}
}
}
return S((B($r) ? shpil_promo_row(S($r)) : null));
}
function shpil_promo_shown($code, $lang) { $code = Z($code); $lang = Z($lang);
return Z(S((("en" === $lang) ? F.mb_strtoupper(shpil_latin(S($code))) : $code)));
}
function shpil_promo_row($r) { 
return ADD(M("id", I(G($r, "id")), "code", S(G($r, "code")), "active", B(G($r, "active")), "text_ru", S(G($r, "text_ru")), "text_en", S(G($r, "text_en")), "sort", I(G($r, "sort"))), shpil_unjson(S(G($r, "rules")), L()));
}
function shpil_promos_all() { let $rows = null;
($rows = $wpdb.get_results((("SELECT * FROM " + Z(shpil_table("promos"))) + " ORDER BY sort, id"), S(C.ARRAY_A)));
return F.array_map("shpil_promo_row", S((B($rows) ? $rows : L())));
}
function shpil_promo_save($p) { let $rules = null, $row = null;
($rules = F.array_intersect_key(S($p), F.array_flip(L("type", "value", "applies_to", "min_amount", "valid_from", "valid_to", "weekdays", "time_from", "time_to", "first_visit_only", "max_uses_total", "max_uses_per_phone"))));
($row = M("code", E.promo_key(S(G($p, "code"))), "active", (!B(G($p, "active")) ? 0 : 1), "rules", shpil_json(S($rules)), "text_ru", Z((G($p, "text_ru") ?? "")), "text_en", Z((G($p, "text_en") ?? "")), "sort", I((G($p, "sort") ?? 0)), "updated", shpil_mysql_now()));
if (!!B(G($p, "id"))) {
$wpdb.update(shpil_table("promos"), S($row), M("id", I(G($p, "id"))));
return I(I(G($p, "id")));
}
$wpdb.insert(shpil_table("promos"), ADD(S($row), M("created", shpil_mysql_now())));
return I(I(P($wpdb, "insert_id")));
}
function shpil_promo_ctx($promo, $phone, $at) { $phone = NU(Z, $phone); $at = Z($at); let $ctx = null, $c = null;
($ctx = M("at", S($at), "phone_has_visits", false, "total_uses", 0, "phone_uses", 0));
if (B($phone)) {
($c = shpil_client_by_phone(S($phone)));
($ctx = W($ctx)).set("phone_has_visits", (B($c) && (I(G($c, "visits")) > 0)));
}
if (B($promo)) {
($ctx = W($ctx)).set("total_uses", I($wpdb.get_var($wpdb.prepare((("SELECT COUNT(*) FROM " + Z(shpil_table("promo_uses"))) + " WHERE promo_id = %d"), S(G($promo, "id"))))));
if (B($phone)) {
($ctx = W($ctx)).set("phone_uses", I($wpdb.get_var($wpdb.prepare((("SELECT COUNT(*) FROM " + Z(shpil_table("promo_uses"))) + " WHERE promo_id = %d AND phone = %s"), S(G($promo, "id")), S($phone)))));
}
}
return S($ctx);
}
function shpil_promo_error_text($err, $lang, $extra = L()) { $err = Z($err); $lang = Z($lang); let $t = null;
($t = M("not_found", L("Такого промокода нет. Проверьте написание.", "This promo code does not exist."), "inactive", L("Промокод сейчас не действует.", "This promo code is not active."), "not_started", L("Промокод ещё не начал действовать.", "This promo code is not valid yet."), "expired", L("Срок промокода закончился.", "This promo code has expired."), "not_applicable", L("Промокод не подходит к выбранному.", "This promo code does not apply here."), "weekday", L("Промокод действует в другие дни недели.", "This promo code works on other days."), "time", L("Промокод действует в другое время.", "This promo code works at other hours."), "first_visit", L("Промокод — только для первого посещения.", "This promo code is for the first visit only."), "min_amount", L((("Промокод действует от " + Z(E.fmt_rub(I((G($extra, "min") ?? 0))))) + "."), (("Minimum amount: " + Z(E.fmt_rub(I((G($extra, "min") ?? 0))))) + ".")), "limit_total", L("Промокод уже закончился.", "This promo code has run out."), "limit_phone", L("Вы уже использовали этот промокод.", "You have already used this promo code.")));
return Z(S(G((G($t, $err) ?? L("Промокод не подошёл.", "The promo code did not work.")), (("en" === $lang) ? 1 : 0))));
}
function shpil_promo_release($target, $target_id) { $target = Z($target); $target_id = I($target_id);
$wpdb.delete(shpil_table("promo_uses"), M("target", S($target), "target_id", S($target_id)));
return null;
}
function shpil_promo_use($promo_id, $phone, $target, $target_id) { $promo_id = I($promo_id); $phone = Z($phone); $target = Z($target); $target_id = I($target_id);
$wpdb.insert(shpil_table("promo_uses"), M("promo_id", S($promo_id), "phone", S($phone), "target", S($target), "target_id", S($target_id), "created", shpil_mysql_now()));
return null;
}
function shpil_luhn_digit($digits) { $digits = Z($digits); let $sum = null, $alt = null, $i = null, $d = null;
($sum = 0);
($alt = true);
for (($i = (F.strlen(S($digits)) - 1)); (CMP($i, 0) >= 0); $i--) {
($d = I(G($digits, $i)));
if (B($alt)) {
($d = N($d) * 2);
if ((CMP($d, 9) > 0)) {
($d = N($d) - 9);
}
}
($sum = ADD($sum, S($d)));
($alt = !B($alt));
}
return I(MOD((10 - MOD(N($sum), 10)), 10));
}
function shpil_cert_norm($raw) { let $d = null;
($d = F.preg_replace("/\\D+/", "", Z($raw)));
if (((8 !== F.strlen(S($d))) || (shpil_luhn_digit(F.substr(S($d), 0, 7)) !== I(G($d, 7))))) {
return NU(Z, null);
}
return NU(Z, ((("ШПЛ-" + F.substr(S($d), 0, 4)) + "-") + F.substr(S($d), 4)));
}
function shpil_cert_shown($code, $lang) { $code = Z($code); $lang = Z($lang);
return Z(S((("en" === $lang) ? F.str_replace("ШПЛ", "SHPL", S($code)) : $code)));
}
function shpil_cert_new_code() { let $code = null, $body = null, $d = null;
do {
($body = F.str_pad(Z(F.random_int(0, 9999999)), 7, "0", S(C.STR_PAD_LEFT)));
($d = (Z($body) + Z(shpil_luhn_digit(S($body)))));
($code = ((("ШПЛ-" + F.substr(S($d), 0, 4)) + "-") + F.substr(S($d), 4)));
} while (B($wpdb.get_var($wpdb.prepare((("SELECT id FROM " + Z(shpil_table("certs"))) + " WHERE code = %s"), S($code)))));
return Z(S($code));
}
function shpil_cert_row($r) { let $k = null, _1, _2, _3;
if (!B($r)) {
return null;
}
for (const e48 of VALS(L("id", "nominal", "balance", "service_id", "payment_id"))) {
$k = S(e48);
(_1 = S(((null === G($r, $k)) ? null : I(G($r, $k)))), ($r = W($r)).set($k, _1));
}
(_2 = shpil_unjson(S(G($r, "buyer")), L()), ($r = W($r)).set("buyer", _2));
(_3 = shpil_unjson(S(G($r, "recipient")), L()), ($r = W($r)).set("recipient", _3));
return S($r);
}
function shpil_cert_by_code($code) { $code = Z($code);
return shpil_cert_row($wpdb.get_row($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("certs"))) + " WHERE code = %s"), S($code)), S(C.ARRAY_A)));
}
function shpil_cert($id) { $id = I($id);
return shpil_cert_row($wpdb.get_row($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("certs"))) + " WHERE id = %d"), S($id)), S(C.ARRAY_A)));
}
function shpil_cert_by_token($t) { $t = Z($t);
return shpil_cert_row($wpdb.get_row($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("certs"))) + " WHERE token_hash = %s"), shpil_token_hash(S($t))), S(C.ARRAY_A)));
}
function shpil_cert_service_price($service_id, $level) { $service_id = I($service_id); $level = Z($level); let $s = null;
for (const e49 of VALS(shpil_services())) {
$s = S(e49);
if (ID(G($s, "id"), $service_id)) {
return NU(I, S((G(G($s, "prices"), $level) ?? null)));
}
}
return NU(I, null);
}
function shpil_cert_create($in) { let $token = null, $hash = null, $nonce = null, $months = null, $row = null, _1;
(_1 = shpil_token(), $token = S(G(_1, 0)), $hash = S(G(_1, 1)), $nonce = S(G(_1, 2)), _1);
($months = I(shpil_settings("certs.valid_months")));
($row = M("code", shpil_cert_new_code(), "kind", S(G($in, "kind")), "service_id", S((G($in, "service_id") ?? null)), "level", S((G($in, "level") ?? "")), "nominal", I(G($in, "nominal")), "balance", I(G($in, "nominal")), "valid_till", shpil_now().modify(("+" + Z($months) + " months")).format("Y-m-d"), "buyer", shpil_json(S(G($in, "buyer"))), "recipient", shpil_json(S(G($in, "recipient"))), "format", S(G($in, "format")), "status", "pending", "token_hash", S($hash), "token_nonce", S($nonce), "lang", S((G($in, "lang") ?? "ru")), "created", shpil_mysql_now(), "updated", shpil_mysql_now()));
$wpdb.insert(shpil_table("certs"), S($row));
return L(shpil_cert(I(P($wpdb, "insert_id"))), S($token));
}
function shpil_cert_op($cert_id, $type, $amount, $booking_id = null, $note = "") { $cert_id = I($cert_id); $type = Z($type); $amount = I($amount); $booking_id = NU(I, $booking_id); $note = Z($note);
$wpdb.insert(shpil_table("cert_ops"), M("cert_id", S($cert_id), "type", S($type), "amount", S($amount), "booking_id", S($booking_id), "note", S($note), "user_id", F.get_current_user_id(), "created", shpil_mysql_now()));
return null;
}
function shpil_cert_activate($id, $payment_id = null) { $id = I($id); $payment_id = NU(I, $payment_id); let $n = null;
($n = $wpdb.query($wpdb.prepare((("UPDATE " + Z(shpil_table("certs"))) + " SET status = 'active', payment_id = %d, updated = %s WHERE id = %d AND status = 'pending'"), I($payment_id), shpil_mysql_now(), S($id))));
if (B($n)) {
shpil_cert_op(S($id), "activate", 0);
F.do_action("shpil_cert_activated", S($id));
}
return B(B($n));
}
function shpil_cert_redeem($id, $amount, $booking_id = null) { $id = I($id); $amount = I($amount); $booking_id = NU(I, $booking_id); let $c = null, $chk = null, $n = null;
($c = shpil_cert(S($id)));
if (!B($c)) {
return shpil_error("not_found", "Сертификат не найден.", 404);
}
($chk = E.cert_check(S($c), shpil_today()));
if (!B(G($chk, "ok"))) {
return shpil_error(("cert_" + Z(G($chk, "error"))), shpil_cert_error_text(S(G($chk, "error")), "ru"), 409);
}
($amount = F.min(S($amount), S(G($c, "balance"))));
($n = $wpdb.query($wpdb.prepare((("UPDATE " + Z(shpil_table("certs"))) + " SET status = IF(balance - %d <= 0, 'used', status), balance = balance - %d, updated = %s WHERE id = %d AND balance >= %d"), S($amount), S($amount), shpil_mysql_now(), S($id), S($amount))));
if (!B($n)) {
return shpil_error("cert_conflict", "Остаток изменился. Обновите страницу.", 409);
}
shpil_cert_op(S($id), "redeem", S($amount), S($booking_id));
return shpil_cert(S($id));
}
function shpil_cert_unredeem($booking_id) { $booking_id = I($booking_id); let $ops = null, $rows = null, $r = null;
($ops = shpil_table("cert_ops"));
($rows = $wpdb.get_results($wpdb.prepare(("SELECT cert_id, SUM(IF(type = 'redeem', amount, -amount)) AS left_sum FROM " + Z($ops) + " WHERE booking_id = %d AND type IN ('redeem','return') GROUP BY cert_id"), S($booking_id)), S(C.ARRAY_A)));
for (const e50 of VALS((B($rows) ? $rows : L()))) {
$r = S(e50);
if ((I(G($r, "left_sum")) > 0)) {
shpil_cert_return(I(G($r, "cert_id")), I(G($r, "left_sum")), S($booking_id));
}
}
return null;
}
function shpil_cert_return($id, $amount, $booking_id = null, $note = "") { $id = I($id); $amount = I($amount); $booking_id = NU(I, $booking_id); $note = Z($note);
$wpdb.query($wpdb.prepare((("UPDATE " + Z(shpil_table("certs"))) + " SET balance = LEAST(nominal, balance + %d), status = IF(status = 'used', 'active', status), updated = %s WHERE id = %d"), S($amount), shpil_mysql_now(), S($id)));
shpil_cert_op(S($id), "return", S($amount), S($booking_id), S($note));
return null;
}
function shpil_cert_error_text($err, $lang) { $err = Z($err); $lang = Z($lang); let $t = null;
($t = M("bad_code", L("Код выглядит неверно: проверьте цифры.", "The code looks wrong: please check the digits."), "not_found", L("Сертификат с таким кодом не найден.", "No gift card with this code."), "not_paid", L("Сертификат ещё не оплачен.", "This gift card has not been paid for yet."), "blocked", L("Сертификат недействителен. Позвоните нам.", "This gift card is not valid. Please call us."), "empty", L("На сертификате не осталось денег.", "There is no money left on this gift card."), "expired", L("Срок сертификата закончился. Остаток вернём по заявлению — позвоните нам.", "This gift card has expired. Call us to get the balance back.")));
return Z(S(G((G($t, $err) ?? L("Сертификат не подошёл.", "This gift card did not work.")), (("en" === $lang) ? 1 : 0))));
}
function shpil_cert_public($raw, $lang) { $raw = Z($raw); $lang = Z($lang); let $code = null, $c = null, $chk = null;
($code = shpil_cert_norm(S($raw)));
if (!B($code)) {
return shpil_error("cert_bad_code", shpil_cert_error_text("bad_code", S($lang)), 400, M("code", shpil_cert_error_text("bad_code", S($lang))));
}
($c = shpil_cert_by_code(S($code)));
if (!B($c)) {
return shpil_error("cert_not_found", shpil_cert_error_text("not_found", S($lang)), 404, M("code", shpil_cert_error_text("not_found", S($lang))));
}
($chk = E.cert_check(S($c), shpil_today()));
return M("code", shpil_cert_shown(S(G($c, "code")), S($lang)), "ok", S(G($chk, "ok")), "error", S((B(G($chk, "ok")) ? null : G($chk, "error"))), "message", S((B(G($chk, "ok")) ? null : shpil_cert_error_text(S(G($chk, "error")), S($lang)))), "balance", S(G($c, "balance")), "balance_text", E.fmt_rub(S(G($c, "balance"))), "valid_till", S(G($c, "valid_till")), "valid_till_text", shpil_date_full(S(G($c, "valid_till")), S($lang)));
}
function shpil_status_text($s, $lang) { $s = Z($s); $lang = Z($lang); let $t = null;
($t = M("confirmed", L("Подтверждена", "Confirmed"), "pending_payment", L("Ждём предоплату", "Awaiting prepayment"), "pending_confirm", L("Ждёт подтверждения", "Awaiting confirmation"), "completed", L("Визит состоялся", "Completed"), "no_show", L("Не пришёл", "No-show"), "cancelled_client", L("Отменена клиентом", "Cancelled by client"), "cancelled_shop", L("Отменена барбершопом", "Cancelled by the barbershop")));
return Z(S(G((G($t, $s) ?? L(S($s), S($s))), (("en" === $lang) ? 1 : 0))));
}
function shpil_lock($names, $timeout = 5) { $timeout = I($timeout); let $got = null, $n = null, _1;
($names = F.sort($names), true);
($got = L());
for (const e51 of VALS(F.array_unique(S($names)))) {
$n = S(e51);
if ((1 !== I($wpdb.get_var($wpdb.prepare("SELECT GET_LOCK(%s, %d)", S($n), S($timeout)))))) {
shpil_unlock(S($got));
return B(false);
}
($got = W($got)).push(S($n));
}
(_1 = F.array_merge(S((G($GLOBALS, "shpil_locks") ?? L())), S($got)), $GLOBALS.set("shpil_locks", _1));
return B(true);
}
function shpil_unlock($names = null) { let $n = null, _1;
($names = S(($names ?? (G($GLOBALS, "shpil_locks") ?? L()))));
for (const e52 of VALS($names)) {
$n = S(e52);
$wpdb.get_var($wpdb.prepare("SELECT RELEASE_LOCK(%s)", S($n)));
}
(_1 = F.array_values(F.array_diff(S((G($GLOBALS, "shpil_locks") ?? L())), S($names))), $GLOBALS.set("shpil_locks", _1));
return null;
}
function shpil_lock_name($master_id, $date) { $master_id = I($master_id); $date = Z($date);
return Z(((((Z(P($wpdb, "prefix")) + "shpil_m") + Z($master_id)) + "_") + Z($date)));
}
function shpil_booking($id) { $id = I($id); let $b = null, $k = null, _1, _2, _3, _4;
($b = $wpdb.get_row($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("bookings"))) + " WHERE id = %d"), S($id)), S(C.ARRAY_A)));
if (!B($b)) {
return null;
}
for (const e53 of VALS(L("id", "master_id", "start_min", "duration", "client_id", "price_estimate", "discount", "prepay", "reminded"))) {
$k = S(e53);
(_1 = I(G($b, $k)), ($b = W($b)).set($k, _1));
}
(_2 = S(((null === G($b, "price_final")) ? null : I(G($b, "price_final")))), ($b = W($b)).set("price_final", _2));
(_3 = shpil_unjson(S(G($b, "history")), L()), ($b = W($b)).set("history", _3));
($b = W($b)).set("items", F.array_map((($r) => M("service_id", I(G($r, "service_id")), "duration", I(G($r, "duration")), "price", I(G($r, "price")))), S((B(_4 = $wpdb.get_results($wpdb.prepare((("SELECT service_id, duration, price FROM " + Z(shpil_table("booking_items"))) + " WHERE booking_id = %d ORDER BY id"), S($id)), S(C.ARRAY_A))) ? _4 : L()))));
return S($b);
}
function shpil_booking_by_token($t) { $t = Z($t); let $id = null;
if ((F.strlen(S($t)) < 20)) {
return null;
}
($id = $wpdb.get_var($wpdb.prepare((("SELECT id FROM " + Z(shpil_table("bookings"))) + " WHERE token_hash = %s"), shpil_token_hash(S($t)))));
return S((B($id) ? shpil_booking(I($id)) : null));
}
function shpil_booking_can_change($b) { let $start = null;
if (!F.in_array(S(G($b, "status")), S(SHPIL_ACTIVE), true)) {
return B(false);
}
($start = shpil_at(S(G($b, "date")), S(G($b, "start_min"))));
return B(((N($start.getTimestamp()) - N(shpil_now().getTimestamp())) >= (60 * I(shpil_settings("booking.cancel_window_min")))));
}
function shpil_booking_too_late($b) { let $ph = null, $w = null;
($ph = E.fmt_phone(shpil_settings("contacts.phone")));
($w = S(G(shpil_rules(S(G($b, "lang"))), "window")));
if (("en" === G($b, "lang"))) {
return shpil_error("too_late", ((B($w) ? ("It is less than " + Z($w) + " before the visit.") : "The visit has already started.") + (" Please call us: " + Z($ph) + ".")), 409);
}
return shpil_error("too_late", (B($w) ? ("До визита меньше " + Z($w) + ": изменить запись можно только по телефону " + Z($ph) + ".") : ("Визит уже начался. Позвоните нам: " + Z($ph) + ".")), 409);
}
function shpil_booking_goods($id) { $id = I($id); let $items = null, $sum = null, $o = null, $i = null;
($items = L());
($sum = 0);
for (const e54 of VALS(shpil_booking_orders(S($id), L("new", "ready", "completed")))) {
$o = S(e54);
($sum = ADD($sum, S(G($o, "total"))));
for (const e55 of VALS(G($o, "items"))) {
$i = S(e55);
($items = W($items)).push(M("title", S(G($i, "title")), "qty", S(G($i, "qty")), "sum_text", E.fmt_rub((N(G($i, "price")) * N(G($i, "qty")))), "order_id", S(G($o, "id"))));
}
}
return L(S($items), S($sum));
}
function shpil_booking_public($b, $lang = "ru", $token = null) { $lang = Z($lang); $token = NU(Z, $token); let $titles = null, $m = null, $client = null, $end = null, $drinks = null, $d = null, $contacts = null, $goods = null, $gsum = null, $out = null, _1;
($titles = shpil_titles("shpil_service", S($lang)));
($m = shpil_master(S(G($b, "master_id")), S($lang)));
($client = S((B(G($b, "client_id")) ? shpil_client(S(G($b, "client_id"))) : null)));
($end = ADD(S(G($b, "start_min")), S(G($b, "duration"))));
($drinks = L());
for (const e56 of VALS(shpil_settings("drinks"))) {
$d = S(e56);
($drinks = W($drinks)).set(G($d, "id"), shpil_t(S($d), S($lang)));
}
($contacts = shpil_settings("contacts"));
(_1 = shpil_booking_goods(S(G($b, "id"))), $goods = S(G(_1, 0)), $gsum = S(G(_1, 1)), _1);
($out = M("id", S(G($b, "id")), "number", ((("en" === $lang) ? "No. " : "№ ") + Z(G($b, "id"))), "status", S(G($b, "status")), "status_text", shpil_status_text(S(G($b, "status")), S($lang)), "date", S(G($b, "date")), "date_text", E.fmt_date(S(G($b, "date")), S($lang)), "start", E.hhmm(S(G($b, "start_min"))), "end", E.hhmm(S($end)), "duration", S(G($b, "duration")), "duration_text", E.fmt_dur(S(G($b, "duration")), S($lang)), "master", S((B($m) ? M("id", S(G($m, "id")), "name", S(G($m, "name")), "level", S(G($m, "level")), "level_title", S(G($m, "level_title")), "photo", S(G($m, "photo"))) : null)), "services", F.array_map((($it) => M("id", S(G($it, "service_id")), "title", S((G($titles, G($it, "service_id")) ?? "")), "duration", S(G($it, "duration")), "price", S(G($it, "price")), "price_text", E.fmt_rub(S(G($it, "price"))))), S(G($b, "items"))), "price", S(G($b, "price_estimate")), "price_text", E.fmt_rub(S(G($b, "price_estimate"))), "discount", S(G($b, "discount")), "discount_text", S((B(G($b, "discount")) ? E.fmt_rub((-N(G($b, "discount")))) : "")), "promo_code", shpil_promo_shown(S(G($b, "promo_code")), S($lang)), "cert_code", S(G($b, "cert_code")), "drink", S(G($b, "drink")), "drink_text", S((G($drinks, G($b, "drink")) ?? "")), "wish", S(G($b, "wish")), "goods", S($goods), "goods_text", S((B($goods) ? E.fmt_rub(S($gsum)) : "")), "prepay", S(G($b, "prepay")), "prepay_text", S((B(G($b, "prepay")) ? E.fmt_rub(S(G($b, "prepay"))) : "")), "hold_until", S(G($b, "hold_until")), "can_change", shpil_booking_can_change(S($b)), "client", S((B($client) ? M("name", S(G($client, "name")), "phone", E.fmt_phone(S(G($client, "phone")))) : null)), "shop", M("phone", E.fmt_phone(S(G($contacts, "phone"))), "phone_raw", S(G($contacts, "phone")), "address", shpil_t(S(G($contacts, "address")), S($lang)), "geo", S(G($contacts, "geo")))));
if (B($token)) {
($out = W($out)).set("token", S($token));
($out = W($out)).set("manage_url", shpil_page_url("manage", S($lang), M("t", S($token))));
($out = W($out)).set("ics_url", F.rest_url((("shpil/v1/bookings/" + Z($token)) + "/ics")));
}
return S($out);
}
function shpil_history_push($b, $by, $action, $from = null, $to = null) { $by = Z($by); $action = Z($action); let $h = null;
($h = S((G($b, "history") ?? L())));
($h = W($h)).push(F.array_filter(M("at", shpil_now_iso(), "by", S($by), "action", S($action), "from", S($from), "to", S($to)), (($v) => (null !== $v))));
return S($h);
}
function shpil_actor() { let $u = null;
($u = F.wp_get_current_user());
if ((!B($u) || !B(P($u, "ID")))) {
return Z("client");
}
return Z(((F.user_can(S($u), "shpil_manage") ? "admin:" : "master:") + Z(P($u, "display_name"))));
}
function shpil_booking_input($p, $admin = false) { $admin = B($admin); let $lang = null, $en = null, $fields = null, $svc = null, $max = null, $known = null, $id = null, $master = null, $date = null, $start = null, $mm = null, $name = null, $phone = null, $email = null, $drink = null, $drinks = null, $products = null, $it = null, $pid = null, $qty = null, _1;
($lang = shpil_lang(S((G($p, "lang") ?? "ru"))));
($en = ("en" === $lang));
($fields = L());
($svc = F.array_values(F.array_unique(F.array_map("intval", AR(S((G($p, "services") ?? L())))))));
($max = I(shpil_settings("booking.max_services")));
($known = F.array_column(shpil_services(), null, "id"));
if (!B($svc)) {
($fields = W($fields)).set("services", (B($en) ? "Choose a service." : "Выберите услугу."));
} else if ((CMP(F.count(S($svc)), $max) > 0)) {
($fields = W($fields)).set("services", (B($en) ? ("Up to " + Z($max) + " services per booking.") : ("В одной записи — до " + Z($max) + " услуг.")));
} else {
for (const e57 of VALS($svc)) {
$id = S(e57);
if ((!(G($known, $id) != null) || (!B($admin) && !B(G(G($known, $id), "online"))))) {
($fields = W($fields)).set("services", (B($en) ? "This service cannot be booked online." : "Эту услугу нельзя записать онлайн."));
}
}
}
($master = S((G($p, "master") ?? "any")));
($master = S((((("any" === $master) || ("" === $master)) || (null === $master)) ? "any" : I($master))));
($date = Z((G($p, "date") ?? "")));
if (!B(F.preg_match("/^\\d{4}-\\d{2}-\\d{2}$/", S($date)))) {
($fields = W($fields)).set("date", (B($en) ? "Choose a date." : "Выберите дату."));
}
($start = Z((G($p, "start") ?? "")));
if (!B(F.preg_match("/^([01]\\d|2[0-3]):([0-5]\\d)$/", $start, (v_) => { $mm = v_; }))) {
($fields = W($fields)).set("start", (B($en) ? "Choose a time." : "Выберите время."));
}
($name = shpil_str(S((G($p, "name") ?? "")), 60));
($phone = E.norm_phone(S((G($p, "phone") ?? ""))));
($email = F.sanitize_email(Z((G($p, "email") ?? ""))));
if ((("" === $name) && !B($admin))) {
($fields = W($fields)).set("name", (B($en) ? "Enter your name." : "Напишите, как к вам обращаться."));
}
if (!B($phone)) {
($fields = W($fields)).set("phone", (B($en) ? "Enter a Russian mobile number: +7 and 10 digits." : "Нужен номер: +7 и 10 цифр."));
}
if ((("" !== F.trim(Z((G($p, "email") ?? "")))) && !B(F.is_email(S($email))))) {
($fields = W($fields)).set("email", (B($en) ? "Check the email address." : "Проверьте почту: похоже на опечатку."));
}
if ((!B($admin) && !B(G($p, "consent")))) {
($fields = W($fields)).set("consent", (B($en) ? "We need your consent to process the booking." : "Без согласия на обработку данных записать не можем."));
}
($drink = Z((G($p, "drink") ?? "")));
($drinks = F.array_column(shpil_settings("drinks"), "id"));
if ((("" !== $drink) && !F.in_array(S($drink), S($drinks), true))) {
($drink = "");
}
($products = L());
for (const e58 of VALS(AR(S((G($p, "products") ?? L()))))) {
$it = S(e58);
($pid = I((G($it, "id") ?? 0)));
($qty = F.max(0, F.min(10, I((G($it, "qty") ?? 1)))));
if ((B($pid) && B($qty))) {
(_1 = ADD(S((G($products, $pid) ?? 0)), S($qty)), ($products = W($products)).set($pid, _1));
}
}
if (B($fields)) {
return shpil_error("invalid", (B($en) ? "Please check the highlighted fields." : "Проверьте поля, отмеченные красным."), 400, S($fields));
}
return M("lang", S($lang), "services", S($svc), "master", S($master), "date", S($date), "start", ((I(G($mm, 1)) * 60) + I(G($mm, 2))), "name", S($name), "phone", S($phone), "email", S($email), "comment", S((B($admin) ? shpil_str(S((G($p, "comment") ?? "")), 500) : "")), "wish", shpil_str(S((G($p, "wish") ?? "")), 200), "drink", S($drink), "promo", shpil_str(S((G($p, "promo") ?? "")), 40), "cert", shpil_str(S((G($p, "cert") ?? "")), 20), "products", S($products), "admin", S($admin), "source", (B($admin) ? "admin" : "site"));
}
function shpil_booking_alternative($in) { let $w = null, $q = null, $s = null, $x = null, $n = null;
($w = shpil_world(S(G($in, "date")), E.add_days(S(G($in, "date")), 21)));
($q = M("services", S(G($in, "services")), "master", S(G($in, "master")), "admin", S(G($in, "admin"))));
($s = S(G(E.slots(S((B(G($in, "admin")) ? $w : shpil_world_public(S($w)))), ADD(S($q), M("date", S(G($in, "date"))))), "slots")));
for (const e59 of VALS($s)) {
$x = S(e59);
if ((CMP(G($x, "min"), G($in, "start")) > 0)) {
return M("date", S(G($in, "date")), "start", S(G($x, "start")), "master_id", S(G($x, "master_id")));
}
}
($n = E.nearest(S((B(G($in, "admin")) ? $w : shpil_world_public(S($w)))), S($q)));
return S((B($n) ? M("date", S(G($n, "date")), "start", S(G($n, "start")), "master_id", S(G($n, "master_id"))) : null));
}
function shpil_booking_items($ids, $m) { let $known = null, $out = null, $sid = null, $price = null;
($known = F.array_column(shpil_services(), null, "id"));
($out = L());
for (const e60 of VALS($ids)) {
$sid = S(e60);
($price = S((G(G(G($known, $sid), "prices"), G($m, "level")) ?? null)));
if ((null === $price)) {
return null;
}
($out = W($out)).push(M("service_id", S($sid), "duration", I(G(G($known, $sid), "duration")), "price", I($price)));
}
return S($out);
}
function shpil_booking_qitems($items) { 
return F.array_map((($i) => M("kind", "service", "id", S(G($i, "service_id")), "price", S(G($i, "price")))), S($items));
}
function shpil_booking_reprice($b, $items, $date, $start) { $date = Z($date); $start = I($start); let $promo = null, $sum = null, $q = null;
($promo = S((("" !== G($b, "promo_code")) ? shpil_promo_by_code(S(G($b, "promo_code"))) : null)));
($sum = F.array_sum(F.array_column(S($items), "price")));
if (!B($promo)) {
return L(S($sum), 0, ("" === G($b, "promo_code")));
}
($q = E.quote(M("items", shpil_booking_qitems(S($items)), "promo", ADD(M("active", true), S($promo)), "ctx", M("at", (((Z($date) + "T") + Z(E.hhmm(S($start)))) + ":00"), "phone_has_visits", false, "total_uses", 0, "phone_uses", 0))));
return L(S(G($q, "total")), S(G($q, "discount")), S(G(G($q, "promo"), "ok")));
}
function shpil_booking_price($in, $master_level_price, $items, $at) { $master_level_price = I($master_level_price); $at = Z($at); let $en = null, $quote = null, $promo = null, $msg = null, $cert = null, $code = null, $c = null, $chk = null;
($en = ("en" === G($in, "lang")));
($quote = M("subtotal", S($master_level_price), "discount", 0, "total", S($master_level_price), "promo", null));
($promo = null);
if (("" !== G($in, "promo"))) {
($promo = shpil_promo_by_code(S(G($in, "promo"))));
if (!B($promo)) {
return shpil_error("promo_not_found", shpil_promo_error_text("not_found", S(G($in, "lang"))), 400, M("promo", shpil_promo_error_text("not_found", S(G($in, "lang")))));
}
($quote = E.quote(M("items", S($items), "promo", S($promo), "ctx", shpil_promo_ctx(S($promo), S(G($in, "phone")), S($at)))));
if (!B(G(G($quote, "promo"), "ok"))) {
($msg = shpil_promo_error_text(S(G(G($quote, "promo"), "error")), S(G($in, "lang")), S(G($quote, "promo"))));
return shpil_error(("promo_" + Z(G(G($quote, "promo"), "error"))), S($msg), 400, M("promo", S($msg)));
}
}
($cert = null);
if (("" !== G($in, "cert"))) {
($code = shpil_cert_norm(S(G($in, "cert"))));
($c = S((B($code) ? shpil_cert_by_code(S($code)) : null)));
($chk = S((B($c) ? E.cert_check(S($c), shpil_today()) : M("ok", false, "error", (B($code) ? "not_found" : "bad_code")))));
if (!B(G($chk, "ok"))) {
($msg = shpil_cert_error_text(S(G($chk, "error")), S(G($in, "lang"))));
return shpil_error(("cert_" + Z(G($chk, "error"))), S($msg), 400, M("cert", S($msg)));
}
($cert = S($c));
}
return M("quote", S($quote), "promo", S($promo), "cert", S($cert));
}
function shpil_booking_create($in) { let $en = null, $cands = null, $now = null, $world = null, $res = null, $slot = null, $s = null, $alt = null, $msg = null, $when = null, $items = null, $at = null, $price = null, $client = null, $status = null, $prepay = null, $hold = null, $mode = null, $needs = null, $total = null, $token = null, $hash = null, $nonce = null, $row = null, $ok = null, $id = null, $it = null, $b = null, _1;
($en = ("en" === G($in, "lang")));
($cands = S((("any" === G($in, "master")) ? F.array_column(F.array_filter(shpil_masters(), (($m) => (B(G($in, "admin")) || B(G($m, "online"))))), "id") : L(I(G($in, "master"))))));
if (!B($cands)) {
return shpil_error("no_masters", (B($en) ? "No masters available." : "Нет доступных мастеров."), 409);
}
if (!B(shpil_lock(F.array_map((($id) => shpil_lock_name(S($id), S(G($in, "date")))), S($cands))))) {
return shpil_error("busy", (B($en) ? "Too many bookings at once. Try again in a few seconds." : "Сейчас много записей одновременно. Повторите через пару секунд."), 503);
}
try {
($now = shpil_now_iso());
($world = shpil_world(S(G($in, "date")), S(G($in, "date")), S($now)));
($res = E.slots(S((B(G($in, "admin")) ? $world : shpil_world_public(S($world)))), M("date", S(G($in, "date")), "services", S(G($in, "services")), "master", S(G($in, "master")), "admin", S(G($in, "admin")))));
($slot = null);
for (const e61 of VALS(G($res, "slots"))) {
$s = S(e61);
if (ID(G($s, "min"), G($in, "start"))) {
($slot = S($s));
break;
}
}
F.do_action("shpil_booking_locked", S($in), S($slot));
if (!B($slot)) {
($alt = shpil_booking_alternative(S($in)));
($msg = (B($en) ? "This time has just been taken." : "Это время только что заняли."));
if (B($alt)) {
($when = ((ID(G($alt, "date"), G($in, "date")) ? "" : (Z(E.fmt_date(S(G($alt, "date")), S(G($in, "lang")))) + ", ")) + Z(G($alt, "start"))));
($msg = Z($msg) + (B($en) ? (" The nearest free time: " + Z($when) + ".") : (" Ближайшее свободное: " + Z($when) + ".")));
}
return shpil_error("slot_taken", S($msg), 409, L(), M("alternative", S($alt)));
}
($items = shpil_booking_items(S(G($in, "services")), shpil_master(S(G($slot, "master_id")))));
($at = (((Z(G($in, "date")) + "T") + Z(E.hhmm(S(G($in, "start"))))) + ":00"));
($price = shpil_booking_price(S($in), S(G($slot, "price")), shpil_booking_qitems(S($items)), S($at)));
if (F.is_wp_error(S($price))) {
return S($price);
}
($client = shpil_client_upsert(S(G($in, "phone")), S(G($in, "name")), S(G($in, "email"))));
($status = "confirmed");
($prepay = 0);
($hold = null);
($mode = shpil_settings("booking.prepay_mode"));
($needs = (("all" === $mode) || (("unreliable" === $mode) && B(shpil_client_needs_prepay(S($client))))));
if (((!B(G($in, "admin")) && ("off" !== $mode)) && B($needs))) {
if (B(shpil_settings("payments.online"))) {
($status = "pending_payment");
($total = S(G(G($price, "quote"), "total")));
($prepay = S((("percent" === shpil_settings("booking.prepay_kind")) ? F.intdiv((N($total) * I(shpil_settings("booking.prepay_value"))), 100) : F.min(S($total), I(shpil_settings("booking.prepay_value"))))));
($hold = shpil_now().modify((("+" + Z(I(shpil_settings("booking.hold_min")))) + " minutes")).format("Y-m-d H:i:s"));
} else {
($status = "pending_confirm");
}
}
(_1 = shpil_token(), $token = S(G(_1, 0)), $hash = S(G(_1, 1)), $nonce = S(G(_1, 2)), _1);
($row = M("master_id", S(G($slot, "master_id")), "date", S(G($in, "date")), "start_min", S(G($in, "start")), "duration", S(G($res, "duration")), "status", S($status), "client_id", I(G($client, "id")), "price_estimate", S(G(G($price, "quote"), "total")), "discount", S(G(G($price, "quote"), "discount")), "promo_code", S((B(G($price, "promo")) ? G(G($price, "promo"), "code") : "")), "cert_code", S((B(G($price, "cert")) ? G(G($price, "cert"), "code") : "")), "drink", S(G($in, "drink")), "wish", S(G($in, "wish")), "comment", S(G($in, "comment")), "token_hash", S($hash), "token_nonce", S($nonce), "hold_until", S($hold), "prepay", S($prepay), "lang", S(G($in, "lang")), "source", S(G($in, "source")), "reminded", shpil_booking_reminded(S(G($in, "date")), S(G($in, "start"))), "history", shpil_json(L(M("at", S($now), "by", S((B(G($in, "admin")) ? shpil_actor() : "client")), "action", "created", "to", M("date", S(G($in, "date")), "start", E.hhmm(S(G($in, "start"))), "master_id", S(G($slot, "master_id")), "status", S($status))))), "created", shpil_mysql_now(), "updated", shpil_mysql_now()));
$wpdb.query("START TRANSACTION");
($ok = $wpdb.insert(shpil_table("bookings"), S($row)));
($id = I(P($wpdb, "insert_id")));
for (const e62 of VALS($items)) {
$it = S(e62);
($ok = (B($ok) && B($wpdb.insert(shpil_table("booking_items"), ADD(M("booking_id", S($id)), S($it))))));
}
if (!B($ok)) {
$wpdb.query("ROLLBACK");
return shpil_error("db", (B($en) ? "Could not save the booking. Please call us." : "Не удалось сохранить запись. Позвоните нам, пожалуйста."), 500);
}
$wpdb.query("COMMIT");
} finally {
shpil_unlock();
}
if (B(G($price, "promo"))) {
shpil_promo_use(S(G(G($price, "promo"), "id")), S(G($in, "phone")), "booking", S($id));
}
if (B(G($in, "products"))) {
shpil_order_create(M("lang", S(G($in, "lang")), "items", S(G($in, "products")), "name", S(G($in, "name")), "phone", S(G($in, "phone")), "email", S(G($in, "email")), "pickup", "visit", "booking_id", S($id), "promo", "", "comment", "", "from_booking", true));
}
($b = shpil_booking(S($id)));
F.do_action("shpil_booking_created", S($b));
return L(S($b), S($token));
}
function shpil_booking_reminded($date, $start) { $date = Z($date); $start = I($start); let $left = null;
($left = (N(shpil_at(S($date), S($start)).getTimestamp()) - N(shpil_now().getTimestamp())));
return I(((CMP($left, (3 * N(C.HOUR_IN_SECONDS))) <= 0) ? 3 : ((CMP($left, (26 * N(C.HOUR_IN_SECONDS))) <= 0) ? 1 : 0)));
}
function shpil_booking_update($id, $set, $history, $was = null) { $id = I($id); $was = NU(Z, $was);
return B(B($wpdb.update(shpil_table("bookings"), ADD(S($set), M("history", shpil_json(S($history)), "updated", shpil_mysql_now())), ADD(M("id", S($id)), S(((null === $was) ? L() : M("status", S($was))))))));
}
function shpil_booking_items_save($id, $items) { $id = I($id); let $it = null;
$wpdb.delete(shpil_table("booking_items"), M("booking_id", S($id)));
for (const e63 of VALS($items)) {
$it = S(e63);
$wpdb.insert(shpil_table("booking_items"), ADD(M("booking_id", S($id)), S($it)));
}
return null;
}
function shpil_booking_release($b, $by, $promo = true) { $by = Z($by); $promo = B($promo); let $o = null;
for (const e64 of VALS(shpil_booking_orders(S(G($b, "id")), L("new", "ready")))) {
$o = S(e64);
shpil_order_set_status(S($o), "cancelled", S($by), "visit");
}
if ((B($promo) && ("" !== G($b, "promo_code")))) {
shpil_promo_release("booking", S(G($b, "id")));
}
return null;
}
function shpil_booking_conflict($b) { 
return shpil_error("already", (("en" === G($b, "lang")) ? "This booking cannot be cancelled." : "Эту запись уже нельзя отменить."), 409);
}
function shpil_booking_cancel($b, $who = "client") { $who = Z($who); let $in_time = null, $status = null, $by = null, $late = null, $nb = null;
if (!F.in_array(S(G($b, "status")), S(SHPIL_ACTIVE), true)) {
return shpil_booking_conflict(S($b));
}
($in_time = shpil_booking_can_change(S($b)));
if ((("client" === $who) && !B($in_time))) {
return shpil_booking_too_late(S($b));
}
($status = (("shop" === $who) ? "cancelled_shop" : "cancelled_client"));
($by = S((("client" === $who) ? "client" : shpil_actor())));
($late = (("call" === $who) && !B($in_time)));
if (!B(shpil_booking_update(S(G($b, "id")), M("status", S($status), "hold_until", null), shpil_history_push(S($b), S($by), (B($late) ? "cancelled_late" : "cancelled"), S(G($b, "status")), S($status)), S(G($b, "status"))))) {
return shpil_booking_conflict(S($b));
}
shpil_booking_release(S($b), S($by));
if ((B($late) && B(G($b, "client_id")))) {
shpil_client_bump(S(G($b, "client_id")), "late_cancels", 1);
}
($nb = shpil_booking(S(G($b, "id"))));
F.do_action("shpil_booking_cancelled", S($nb), S($who));
return S($nb);
}
function shpil_booking_reschedule($b, $date, $start, $admin = false, $master_id = null) { $date = Z($date); $start = I($start); $admin = B($admin); $master_id = NU(I, $master_id); let $en = null, $mid = null, $m = null, $ids = null, $old = null, $same = null, $items = null, $from = null, $to = null, $set = null, $note = null, $nb = null, _1;
($en = (("en" === G($b, "lang")) && !B($admin)));
if ((B($admin) && !F.in_array(S(G($b, "status")), S(SHPIL_ACTIVE), true))) {
return shpil_error("already", "Визит уже закрыт или отменён, перенести его нельзя.", 409);
}
if ((!B($admin) && !B(shpil_booking_can_change(S($b))))) {
return shpil_booking_too_late(S($b));
}
if (!B(F.preg_match("/^\\d{4}-\\d{2}-\\d{2}$/", S($date)))) {
return shpil_error("invalid", (B($en) ? "Choose a date." : "Выберите дату."), 400, M("date", (B($en) ? "Choose a date." : "Выберите дату.")));
}
($mid = S((B($master_id) ? $master_id : G($b, "master_id"))));
($m = shpil_master(S($mid)));
if (!B($m)) {
return shpil_error("invalid", "Выберите мастера.", 400, M("master_id", "Выберите мастера."));
}
if (!B(shpil_lock(L(shpil_lock_name(S(G($b, "master_id")), S(G($b, "date"))), shpil_lock_name(S($mid), S($date)))))) {
return shpil_error("busy", (B($en) ? "Try again in a few seconds." : "Повторите через пару секунд."), 503);
}
try {
($ids = F.array_column(S(G($b, "items")), "service_id"));
if (!B(shpil_booking_fits(S($b), S($mid), S($date), S($start), S($admin)))) {
return shpil_error("slot_taken", (B($en) ? "This time is not available. Choose another one." : "Это время уже занято. Выберите другое."), 409);
}
($old = shpil_master(S(G($b, "master_id"))));
($same = (B($old) && ID(G($old, "level"), G($m, "level"))));
($items = S((B($same) ? G($b, "items") : (shpil_booking_items(S($ids), S($m)) ?? G($b, "items")))));
($from = M("date", S(G($b, "date")), "start", E.hhmm(S(G($b, "start_min"))), "master_id", S(G($b, "master_id"))));
($to = M("date", S($date), "start", E.hhmm(S($start)), "master_id", S($mid)));
(_1 = shpil_booking_price_set(S($b), S($items), S($date), S($start), S($en)), $set = S(G(_1, 0)), $note = S(G(_1, 1)), _1);
shpil_booking_update(S(G($b, "id")), ADD(M("date", S($date), "start_min", S($start), "master_id", S($mid), "reminded", shpil_booking_reminded(S($date), S($start))), S($set)), shpil_history_push(S($b), S((B($admin) ? shpil_actor() : "client")), "rescheduled", S($from), S($to)));
if (!B($same)) {
shpil_booking_items_save(S(G($b, "id")), S($items));
}
} finally {
shpil_unlock();
}
($nb = shpil_booking(S(G($b, "id"))));
F.do_action("shpil_booking_rescheduled", S($nb), S($from));
return ADD(S($nb), M("note", S($note)));
}
function shpil_booking_fits($b, $master, $date, $start, $admin) { $master = I($master); $date = Z($date); $start = I($start); $admin = B($admin); let $w = null, $r = null;
($w = shpil_world_for(S($b), S($date), S($date)));
($r = E.slots(S((B($admin) ? $w : shpil_world_public(S($w)))), M("date", S($date), "services", F.array_column(S(G($b, "items")), "service_id"), "master", S($master), "admin", S($admin), "exclude_booking", S(G($b, "id")))));
return B(F.in_array(S($start), F.array_column(S(G($r, "slots")), "min"), true));
}
function shpil_booking_price_set($b, $items, $date, $start, $en) { $date = Z($date); $start = I($start); $en = B($en); let $total = null, $discount = null, $ok = null, $set = null, $note = null, $rub = null, _1;
(_1 = shpil_booking_reprice(S($b), S($items), S($date), S($start)), $total = S(G(_1, 0)), $discount = S(G(_1, 1)), $ok = S(G(_1, 2)), _1);
($set = M("price_estimate", S($total), "discount", S($discount)));
($note = "");
($rub = E.fmt_rub(S($total)));
if (!B($ok)) {
($set = W($set)).set("promo_code", "");
shpil_promo_release("booking", S(G($b, "id")));
($note = (B($en) ? (("Promo code " + Z(shpil_promo_shown(S(G($b, "promo_code")), "en"))) + (" does not work at this time, so the price is now " + Z($rub) + ".")) : ("Промокод " + Z(G($b, "promo_code")) + " в это время не действует, поэтому цена теперь " + Z($rub) + ".")));
} else if (!ID($total, G($b, "price_estimate"))) {
($note = (B($en) ? ("The price is now " + Z($rub) + ".") : ("Цена теперь " + Z($rub) + ".")));
}
return L(S($set), S($note));
}
function shpil_booking_set_services($b, $ids) { let $m = null, $have = null, $items = null, $msg = null, $dur = null, $next = null, $set = null, $note = null, _1;
($ids = F.array_values(F.array_unique(F.array_map("intval", S($ids)))));
($m = shpil_master(S(G($b, "master_id"))));
if (!F.in_array(S(G($b, "status")), S(SHPIL_ACTIVE), true)) {
return shpil_error("already", "Визит уже закрыт или отменён, услуги не поменять.", 409);
}
($have = F.array_column(S(G($b, "items")), null, "service_id"));
($items = S(((B($ids) && B($m)) ? F.array_map((($sid) => S((G($have, $sid) ?? (G(shpil_booking_items(L(S($sid)), S($m)), 0) ?? null)))), S($ids)) : L())));
if ((!B($items) || F.in_array(null, S($items), true))) {
($msg = (B($ids) ? "Этот мастер выбранную услугу не делает." : "Выберите услугу."));
return shpil_error("invalid", S($msg), 400, M("services", S($msg)));
}
if (!B(shpil_lock(L(shpil_lock_name(S(G($b, "master_id")), S(G($b, "date"))))))) {
return shpil_error("busy", "Повторите через пару секунд.", 503);
}
try {
($dur = F.array_sum(F.array_column(S($items), "duration")));
($next = shpil_booking_clash(S($b), S($dur)));
if (((CMP($dur, G($b, "duration")) > 0) && B($next))) {
return shpil_error("slot_taken", (("Не помещается: в " + Z(E.hhmm(S(G($next, "start"))))) + " у мастера следующая запись. Перенесите визит или выберите короче."), 409, M("services", "Не хватает времени до следующей записи."));
}
(_1 = shpil_booking_price_set(S($b), S($items), S(G($b, "date")), S(G($b, "start_min")), false), $set = S(G(_1, 0)), $note = S(G(_1, 1)), _1);
shpil_booking_update(S(G($b, "id")), ADD(M("duration", S($dur)), S($set)), shpil_history_push(S($b), shpil_actor(), "services", F.array_column(S(G($b, "items")), "service_id"), S($ids)));
shpil_booking_items_save(S(G($b, "id")), S($items));
} finally {
shpil_unlock();
}
return ADD(shpil_booking(S(G($b, "id"))), M("note", S($note)));
}
function shpil_booking_clash($b, $duration = null) { $duration = NU(I, $duration); let $w = null, $end = null, $x = null;
($w = shpil_world(S(G($b, "date")), S(G($b, "date"))));
($end = ADD(ADD(S(G($b, "start_min")), S(($duration ?? G($b, "duration")))), S(G(G($w, "settings"), "buffer"))));
for (const e65 of VALS(G($w, "busy"))) {
$x = S(e65);
if (((((!ID(G($x, "id"), G($b, "id")) && ID(G($x, "master_id"), G($b, "master_id"))) && B(E.is_blocking(S($x), S(G($w, "now"))))) && (CMP(G($x, "start"), $end) < 0)) && (CMP(G($b, "start_min"), ADD(ADD(S(G($x, "start")), S(G($x, "duration"))), S(G(G($w, "settings"), "buffer")))) < 0))) {
return S($x);
}
}
return null;
}
function shpil_booking_set_status($b, $status) { $status = Z($status); let $old = null, $start = null, $nb = null;
($old = S(G($b, "status")));
if (ID($status, $old)) {
return S($b);
}
if (!["confirmed", "completed", "no_show"].includes($status)) {
return shpil_error("invalid", "Такую отметку поставить нельзя.", 400);
}
if ((("confirmed" === $status) && !F.in_array(S($old), S(SHPIL_ACTIVE), true))) {
return shpil_booking_reopen(S($b));
}
if (("confirmed" !== $status)) {
if ((0 === F.strpos(S($old), "cancelled"))) {
return shpil_error("already", "Запись отменена. Сначала верните её.", 409);
}
($start = shpil_at(S(G($b, "date")), S(G($b, "start_min"))));
if (((F.strcmp(S(G($b, "date")), shpil_today()) > 0) || (("no_show" === $status) && (CMP($start.getTimestamp(), shpil_now().getTimestamp()) > 0)))) {
return shpil_error("early", (((("Визит ещё впереди: " + Z(E.fmt_date(S(G($b, "date"))))) + ", ") + Z(E.hhmm(S(G($b, "start_min"))))) + ". Отметить можно, когда время подойдёт."), 409);
}
}
if (!B(shpil_booking_update(S(G($b, "id")), M("status", S($status), "hold_until", null), shpil_history_push(S($b), shpil_actor(), "status", S($old), S($status)), S($old)))) {
return shpil_error("conflict", "Эту запись только что изменили. Посмотрите её ещё раз.", 409);
}
shpil_booking_count(S($b), S($old), S($status));
if (("no_show" === $status)) {
shpil_booking_release(S($b), shpil_actor(), false);
}
($nb = shpil_booking(S(G($b, "id"))));
F.do_action("shpil_booking_status", S($nb), S($old));
return S($nb);
}
function shpil_booking_count($b, $old, $new) { $old = Z($old); $new = Z($new); let $st = null, $field = null, $by = null;
for (const e66 of IT(M("completed", "visits", "no_show", "no_shows"))) {
$st = e66[0]; $field = S(e66[1]);
($by = ((ID($new, $st) ? 1 : 0) - (ID($old, $st) ? 1 : 0)));
if ((B($by) && B(G($b, "client_id")))) {
shpil_client_bump(S(G($b, "client_id")), S($field), S($by));
}
}
return null;
}
function shpil_booking_reopen($b, $by = "") { $by = Z($by); let $old = null, $x = null, $note = null, $o = null, $promo = null, $client = null, $nb = null;
($by = S((B($by) ? $by : shpil_actor())));
($old = S(G($b, "status")));
if (!B(shpil_lock(L(shpil_lock_name(S(G($b, "master_id")), S(G($b, "date"))))))) {
return shpil_error("busy", "Повторите через пару секунд.", 503);
}
try {
($x = shpil_booking_clash(S($b)));
if (B($x)) {
return shpil_error("slot_taken", (("Вернуть нельзя: это время уже заняла запись № " + Z(G($x, "id"))) + ". Запишите клиента на другое."), 409);
}
if (!B(shpil_booking_update(S(G($b, "id")), M("status", "confirmed", "hold_until", null, "reminded", shpil_booking_reminded(S(G($b, "date")), S(G($b, "start_min")))), shpil_history_push(S($b), S($by), "reopened", S($old), "confirmed"), S($old)))) {
return shpil_error("conflict", "Эту запись только что изменили. Посмотрите её ещё раз.", 409);
}
} finally {
shpil_unlock();
}
shpil_booking_count(S($b), S($old), "confirmed");
($note = "");
for (const e67 of VALS(shpil_booking_orders(S(G($b, "id")), L("cancelled", "completed")))) {
$o = S(e67);
if ((("visit" === (G(F.end(S(G($o, "history"))), "why") ?? "")) && F.is_wp_error(shpil_order_reopen(S($o), S($by))))) {
($note = ("Заказ № " + Z(G($o, "id")) + " вернуть не вышло: товар уже закончился."));
}
}
if (("completed" === $old)) {
shpil_cert_unredeem(S(G($b, "id")));
}
if (((0 === F.strpos(S($old), "cancelled")) && ("" !== G($b, "promo_code")))) {
($promo = shpil_promo_by_code(S(G($b, "promo_code"))));
($client = shpil_client(S(G($b, "client_id"))));
if ((B($promo) && B($client))) {
shpil_promo_use(S(G($promo, "id")), S(G($client, "phone")), "booking", S(G($b, "id")));
}
}
($nb = shpil_booking(S(G($b, "id"))));
F.do_action("shpil_booking_status", S($nb), S($old));
return ADD(S($nb), M("note", S($note)));
}
function shpil_booking_ics($b, $lang) { $lang = Z($lang); let $p = null, $start = null, $end = null, $title = null, $esc = null, $lines = null;
($p = shpil_booking_public(S($b), S($lang), shpil_token_from(S(G($b, "token_nonce")))));
($start = shpil_at(S(G($b, "date")), S(G($b, "start_min"))).setTimezone(new X.DateTimeZone("UTC")));
($end = $start.modify((("+" + Z(G($b, "duration"))) + " minutes")));
($title = ((("en" === $lang) ? "Shpil barbershop: " : "Барбершоп «Шпиль»: ") + F.implode(" + ", F.array_column(S(G($p, "services")), "title"))));
($esc = (($s) => F.str_replace(L("\\", ";", ",", "\n"), L("\\\\", "\\;", "\\,", "\\n"), S($s))));
($lines = L("BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Shpil//Booking//RU", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT", ((("UID:booking-" + Z(G($b, "id"))) + "@") + Z(F.wp_parse_url(F.home_url(), S(C.PHP_URL_HOST)))), ("DTSTAMP:" + F.gmdate("Ymd\\THis\\Z")), ("DTSTART:" + Z($start.format("Ymd\\THis\\Z"))), ("DTEND:" + Z($end.format("Ymd\\THis\\Z"))), ("SUMMARY:" + Z(CB($esc)(S($title)))), ("LOCATION:" + Z(CB($esc)(S(G(G($p, "shop"), "address"))))), ("DESCRIPTION:" + Z(CB($esc)((((B(G($p, "master")) ? (Z(G(G($p, "master"), "name")) + ". ") : "") + (("en" === $lang) ? "Manage: " : "Перенести или отменить: ")) + Z((G($p, "manage_url") ?? "")))))), "END:VEVENT", "END:VCALENDAR"));
return Z((F.implode("\r\n", S($lines)) + "\r\n"));
}
function shpil_order_status_text($s, $lang) { $s = Z($s); $lang = Z($lang); let $t = null;
($t = M("new", L("Принят, собираем", "Received, being packed"), "ready", L("Готов, можно забирать", "Ready for pickup"), "completed", L("Выдан", "Picked up"), "cancelled", L("Отменён", "Cancelled")));
return Z(S(G((G($t, $s) ?? L(S($s), S($s))), (("en" === $lang) ? 1 : 0))));
}
function shpil_cart_quote($items, $promo_code, $phone, $lang) { $promo_code = Z($promo_code); $phone = NU(Z, $phone); $lang = Z($lang); let $products = null, $lines = null, $problems = null, $pid = null, $qty = null, $p = null, $qitems = null, $promo = null, $quote = null, $msg = null;
($products = F.array_column(shpil_products(S($lang)), null, "id"));
($lines = L());
($problems = L());
for (const e68 of IT($items)) {
$pid = e68[0]; $qty = S(e68[1]);
($pid = I($pid));
($qty = I($qty));
if ((!(G($products, $pid) != null) || (CMP($qty, 1) < 0))) {
($problems = W($problems)).push(M("id", S($pid), "error", "gone"));
continue;
}
($p = S(G($products, $pid)));
if ((CMP(G($p, "stock"), $qty) < 0)) {
($problems = W($problems)).push(M("id", S($pid), "error", ((CMP(G($p, "stock"), 0) > 0) ? "few" : "out"), "stock", S(G($p, "stock"))));
($qty = S(G($p, "stock")));
if ((CMP($qty, 1) < 0)) {
continue;
}
}
($lines = W($lines)).push(M("id", S($pid), "title", S(G($p, "title")), "volume", S(G($p, "volume")), "image", S(G($p, "image")), "qty", S($qty), "price", S(G($p, "price")), "sum", (N(G($p, "price")) * N($qty)), "price_text", E.fmt_rub(S(G($p, "price"))), "sum_text", E.fmt_rub((N(G($p, "price")) * N($qty)))));
}
($qitems = F.array_map((($l) => M("kind", "product", "id", S(G($l, "id")), "price", S(G($l, "price")), "qty", S(G($l, "qty")))), S($lines)));
($promo = null);
($quote = E.quote(M("items", S($qitems))));
if (("" !== F.trim(S($promo_code)))) {
($promo = shpil_promo_by_code(S($promo_code)));
if (!B($promo)) {
return shpil_error("promo_not_found", shpil_promo_error_text("not_found", S($lang)), 400, M("promo", shpil_promo_error_text("not_found", S($lang))));
}
($quote = E.quote(M("items", S($qitems), "promo", S($promo), "ctx", shpil_promo_ctx(S($promo), S($phone), shpil_now_iso()))));
if (!B(G(G($quote, "promo"), "ok"))) {
($msg = shpil_promo_error_text(S(G(G($quote, "promo"), "error")), S($lang), S(G($quote, "promo"))));
return shpil_error(("promo_" + Z(G(G($quote, "promo"), "error"))), S($msg), 400, M("promo", S($msg)));
}
}
return M("lines", S($lines), "quote", ADD(S($quote), M("subtotal_text", E.fmt_rub(S(G($quote, "subtotal"))), "discount_text", S((B(G($quote, "discount")) ? E.fmt_rub((-N(G($quote, "discount")))) : "")), "total_text", E.fmt_rub(S(G($quote, "total"))))), "promo", S($promo), "problems", S($problems));
}
function shpil_order($id) { $id = I($id); let $o = null, $k = null, _1, _2, _3, _4;
($o = $wpdb.get_row($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("orders"))) + " WHERE id = %d"), S($id)), S(C.ARRAY_A)));
if (!B($o)) {
return null;
}
for (const e69 of VALS(L("id", "client_id", "subtotal", "discount", "total"))) {
$k = S(e69);
(_1 = I(G($o, $k)), ($o = W($o)).set($k, _1));
}
(_2 = S((B(G($o, "booking_id")) ? I(G($o, "booking_id")) : null)), ($o = W($o)).set("booking_id", _2));
(_3 = shpil_unjson(S(G($o, "history")), L()), ($o = W($o)).set("history", _3));
($o = W($o)).set("items", F.array_map((($r) => M("product_id", I(G($r, "product_id")), "title", shpil_nbsp(S(G($r, "title"))), "qty", I(G($r, "qty")), "price", I(G($r, "price")))), S((B(_4 = $wpdb.get_results($wpdb.prepare((("SELECT product_id, title, qty, price FROM " + Z(shpil_table("order_items"))) + " WHERE order_id = %d ORDER BY id"), S($id)), S(C.ARRAY_A))) ? _4 : L()))));
return S($o);
}
function shpil_order_by_token($t) { $t = Z($t); let $id = null;
if ((F.strlen(S($t)) < 20)) {
return null;
}
($id = $wpdb.get_var($wpdb.prepare((("SELECT id FROM " + Z(shpil_table("orders"))) + " WHERE token_hash = %s"), shpil_token_hash(S($t)))));
return S((B($id) ? shpil_order(I($id)) : null));
}
function shpil_booking_orders($booking_id, $statuses = L()) { $booking_id = I($booking_id); let $ids = null, $all = null;
($ids = $wpdb.get_col($wpdb.prepare((("SELECT id FROM " + Z(shpil_table("orders"))) + " WHERE booking_id = %d ORDER BY id"), S($booking_id))));
($all = F.array_map((($id) => shpil_order(I($id))), S($ids)));
return S((B($statuses) ? F.array_values(F.array_filter(S($all), (($o) => F.in_array(S(G($o, "status")), S($statuses), true)))) : $all));
}
function shpil_stock_take($qty) { let $pid = null, $n = null, $ok = null;
for (const e70 of IT($qty)) {
$pid = e70[0]; $n = S(e70[1]);
($ok = $wpdb.query($wpdb.prepare(("UPDATE " + Z(P($wpdb, "postmeta")) + " SET meta_value = meta_value - %d WHERE post_id = %d AND meta_key = '_shpil_stock' AND CAST(meta_value AS SIGNED) >= %d"), S($n), S($pid), S($n))));
F.wp_cache_delete(S($pid), "post_meta");
if (!B($ok)) {
return I(I($pid));
}
}
return I(0);
}
function shpil_stock_return($qty) { let $pid = null, $n = null;
for (const e71 of IT($qty)) {
$pid = e71[0]; $n = S(e71[1]);
$wpdb.query($wpdb.prepare(("UPDATE " + Z(P($wpdb, "postmeta")) + " SET meta_value = meta_value + %d WHERE post_id = %d AND meta_key = '_shpil_stock'"), S($n), S($pid)));
F.wp_cache_delete(S($pid), "post_meta");
}
return null;
}
function shpil_order_public($o, $lang, $token = null) { $lang = Z($lang); $token = NU(Z, $token); let $c = null, $out = null;
($c = S((B(G($o, "client_id")) ? shpil_client(S(G($o, "client_id"))) : null)));
($out = M("id", S(G($o, "id")), "number", ((("en" === $lang) ? "No. " : "№ ") + Z(G($o, "id"))), "status", S(G($o, "status")), "status_text", shpil_order_status_text(S(G($o, "status")), S($lang)), "pickup", S(G($o, "pickup")), "booking_id", S(G($o, "booking_id")), "items", F.array_map((($i) => ADD(S($i), M("sum", (N(G($i, "price")) * N(G($i, "qty"))), "sum_text", E.fmt_rub((N(G($i, "price")) * N(G($i, "qty"))))))), S(G($o, "items"))), "subtotal_text", E.fmt_rub(S(G($o, "subtotal"))), "discount_text", S((B(G($o, "discount")) ? E.fmt_rub((-N(G($o, "discount")))) : "")), "total", S(G($o, "total")), "total_text", E.fmt_rub(S(G($o, "total"))), "promo_code", shpil_promo_shown(S(G($o, "promo_code")), S($lang)), "created", S(G($o, "created")), "client", S((B($c) ? M("name", S(G($c, "name")), "phone", E.fmt_phone(S(G($c, "phone")))) : null)), "address", shpil_t(shpil_settings("contacts.address"), S($lang))));
if (B($token)) {
($out = W($out)).set("manage_url", shpil_page_url("order", S($lang), M("t", S($token))));
}
return S($out);
}
function shpil_order_create($in) { let $en = null, $q = null, $client = null, $token = null, $hash = null, $nonce = null, $gone = null, $l = null, $id = null, $o = null, _1;
($en = ("en" === G($in, "lang")));
($q = shpil_cart_quote(S(G($in, "items")), Z((G($in, "promo") ?? "")), S(G($in, "phone")), S(G($in, "lang"))));
if (F.is_wp_error(S($q))) {
return S($q);
}
if (!B(G($q, "lines"))) {
return shpil_error("empty", (B($en) ? "The cart is empty." : "Корзина пуста."), 400);
}
if ((B(G($q, "problems")) && !B(G($in, "from_booking")))) {
return shpil_error("stock", (B($en) ? "Some items are out of stock. Check the cart." : "Часть товаров закончилась. Проверьте корзину."), 409, L(), M("problems", S(G($q, "problems"))));
}
($client = shpil_client_upsert(S(G($in, "phone")), Z(G($in, "name")), Z(G($in, "email"))));
(_1 = shpil_token(), $token = S(G(_1, 0)), $hash = S(G(_1, 1)), $nonce = S(G(_1, 2)), _1);
$wpdb.query("START TRANSACTION");
($gone = shpil_stock_take(F.array_column(S(G($q, "lines")), "qty", "id")));
if (B($gone)) {
$wpdb.query("ROLLBACK");
for (const e72 of VALS(G($q, "lines"))) {
$l = S(e72);
F.wp_cache_delete(S(G($l, "id")), "post_meta");
}
return shpil_error("stock", (B($en) ? "Some items are out of stock. Check the cart." : "Часть товаров закончилась. Проверьте корзину."), 409, L(), M("problems", L(M("id", S($gone), "error", "out"))));
}
$wpdb.insert(shpil_table("orders"), M("client_id", I(G($client, "id")), "status", "new", "pickup", (("visit" === (G($in, "pickup") ?? "")) ? "visit" : "shop"), "booking_id", S((G($in, "booking_id") ?? null)), "subtotal", S(G(G($q, "quote"), "subtotal")), "discount", S(G(G($q, "quote"), "discount")), "total", S(G(G($q, "quote"), "total")), "promo_code", S((B(G($q, "promo")) ? G(G($q, "promo"), "code") : "")), "comment", shpil_str(S((G($in, "comment") ?? "")), 500), "token_hash", S($hash), "token_nonce", S($nonce), "lang", S(G($in, "lang")), "history", shpil_json(L(M("at", shpil_now_iso(), "by", "client", "action", "created"))), "created", shpil_mysql_now(), "updated", shpil_mysql_now()));
($id = I(P($wpdb, "insert_id")));
for (const e73 of VALS(G($q, "lines"))) {
$l = S(e73);
$wpdb.insert(shpil_table("order_items"), M("order_id", S($id), "product_id", S(G($l, "id")), "title", (Z(G($l, "title")) + (B(G($l, "volume")) ? (", " + Z(G($l, "volume"))) : "")), "qty", S(G($l, "qty")), "price", S(G($l, "price"))));
}
$wpdb.query("COMMIT");
if (B(G($q, "promo"))) {
shpil_promo_use(S(G(G($q, "promo"), "id")), S(G($in, "phone")), "order", S($id));
}
($o = shpil_order(S($id)));
F.do_action("shpil_order_created", S($o), !!B(G($in, "from_booking")));
return L(S($o), S($token));
}
function shpil_order_set_status($o, $status, $by = "", $why = "") { $status = Z($status); $by = Z($by); $why = Z($why); let $no = null;
if (!["new", "ready", "completed", "cancelled"].includes($status)) {
return shpil_error("invalid", "Неизвестный статус заказа.", 400);
}
if (ID($status, G($o, "status"))) {
return S($o);
}
if ((("cancelled" === G($o, "status")) || ("completed" === G($o, "status")))) {
return shpil_error("final", "Этот заказ уже закрыт.", 409);
}
if (!B(shpil_order_move(S($o), S($status), S($by), S($why)))) {
return shpil_error("conflict", "Этот заказ только что изменили. Посмотрите его ещё раз.", 409);
}
if (("cancelled" === $status)) {
shpil_stock_return(F.array_column(S(G($o, "items")), "qty", "product_id"));
shpil_promo_release("order", S(G($o, "id")));
}
($no = shpil_order(S(G($o, "id"))));
F.do_action("shpil_order_status", S($no), S(G($o, "status")), S($why));
return S($no);
}
function shpil_order_move($o, $status, $by = "", $why = "") { $status = Z($status); $by = Z($by); $why = Z($why); let $h = null;
($h = S(G($o, "history")));
($h = W($h)).push(F.array_filter(M("at", shpil_now_iso(), "by", S((B($by) ? $by : shpil_actor())), "action", "status", "from", S(G($o, "status")), "to", S($status), "why", S($why))));
return B(B($wpdb.update(shpil_table("orders"), M("status", S($status), "history", shpil_json(S($h)), "updated", shpil_mysql_now()), M("id", S(G($o, "id")), "status", S(G($o, "status"))))));
}
function shpil_order_reopen($o, $by = "") { $by = Z($by); let $gone = null, $i = null, $title = null, $promo = null, $c = null;
if (!["cancelled", "completed"].includes(G($o, "status"))) {
return S($o);
}
$wpdb.query("START TRANSACTION");
($gone = S((("cancelled" === G($o, "status")) ? shpil_stock_take(F.array_column(S(G($o, "items")), "qty", "product_id")) : 0)));
if ((B($gone) || !B(shpil_order_move(S($o), "new", S($by), "reopened")))) {
$wpdb.query("ROLLBACK");
for (const e74 of VALS(G($o, "items"))) {
$i = S(e74);
F.wp_cache_delete(S(G($i, "product_id")), "post_meta");
}
($title = S((G(F.array_column(S(G($o, "items")), "title", "product_id"), $gone) ?? "")));
return S((B($gone) ? shpil_error("stock", ("Не хватает на складе: " + Z($title) + ". Добавьте остаток в «Товарах» и попробуйте снова."), 409) : shpil_error("conflict", "Этот заказ только что изменили. Посмотрите его ещё раз.", 409)));
}
$wpdb.query("COMMIT");
($promo = S(((("cancelled" === G($o, "status")) && ("" !== G($o, "promo_code"))) ? shpil_promo_by_code(S(G($o, "promo_code"))) : null)));
($c = S((B($promo) ? shpil_client(S(G($o, "client_id"))) : null)));
if (B($c)) {
shpil_promo_use(S(G($promo, "id")), S(G($c, "phone")), "order", S(G($o, "id")));
}
return shpil_order(S(G($o, "id")));
}
function shpil_letters_def() { let $when = null, $rules = null;
($when = L("дата", "время", "мастер", "номер"));
($rules = L("отмена", "ждём"));
return S((st_letters_def_d_1 ??= M("booked", L("booking", "Вы записаны", "Сразу после записи", L("Вы записаны в барбершоп «Шпиль»: {дата}, {время}", "Вы записаны", ""), L("You are booked at Shpil barbershop: {дата}, {время}", "You are booked", ""), F.array_merge(S($when), S($rules))), "pending", L("booking", "Запись ждёт звонка", "Записался клиент, который раньше не пришёл без предупреждения", L("Запись принята, подтвердим по телефону", "Запись принята", "Мы позвоним, чтобы подтвердить время. Обычно в течение часа."), L("Booking received, we will confirm by phone", "Booking received", "We will call to confirm the time, usually within an hour."), S($when)), "pay", L("booking", "Нужна предоплата", "Запись с предоплатой: время держим, пока клиент платит", L("Внесите предоплату, чтобы подтвердить запись", "Запись ждёт предоплаты", "Время держим {держим}. Предоплата войдёт в стоимость визита."), L("Pay the deposit to confirm your booking", "Waiting for the deposit", "We hold the time for {держим}. The deposit counts towards the price of your visit."), F.array_merge(S($when), L("держим"))), "confirmed", L("booking", "Запись подтверждена", "Вы нажали «Подтвердить» или вернули отменённую запись", L("Запись подтверждена: {дата}, {время}", "Запись подтверждена", "Всё в силе, ждём вас."), L("Booking confirmed: {дата}, {время}", "Booking confirmed", "All set, see you soon."), F.array_merge(S($when), S($rules))), "moved", L("booking", "Запись перенесена", "Клиент или вы перенесли запись", L("Запись перенесена: {дата}, {время}", "Запись перенесена", ""), L("Booking moved: {дата}, {время}", "Booking moved", ""), F.array_merge(S($when), S($rules))), "cancelled", L("booking", "Клиент отменил", "Клиент отменил запись сам или попросил вас", L("Запись отменена", "Запись отменена", "Будем рады видеть вас в другой раз."), L("Booking cancelled", "Booking cancelled", "We hope to see you another time."), S($when)), "cancelled_shop", L("booking", "Вы отменили", "Запись отменил барбершоп", L("Запись отменена", "Запись отменена", "Нам пришлось отменить запись. Простите. Позвоним и предложим другое время."), L("Booking cancelled", "Booking cancelled", "We are sorry, but we had to cancel the booking. We will call you and offer another time."), S($when)), "expired", L("booking", "Предоплата не пришла", "Клиент не внёс предоплату вовремя, запись снята", L("Запись снята: предоплата не пришла", "Запись снята", "Мы держали время {держим}, но предоплата не пришла. Записаться снова можно на сайте."), L("Booking released: no deposit", "Booking released", "We held the time for {держим}, but the deposit did not arrive. You can book again on the site."), F.array_merge(S($when), L("держим"))), "remind_day", L("booking", "Напоминание за сутки", "За 24 часа до визита", L("Ждём вас {когда} в {время}: барбершоп «Шпиль»", "Ждём вас {когда}", ""), L("See you {когда} at {время}: Shpil barbershop", "See you {когда}", ""), F.array_merge(S($when), S($rules), L("когда"))), "remind_soon", L("booking", "Напоминание за 2 часа", "За 2 часа до визита", L("Через 2 часа ждём вас в «Шпиле»", "Скоро увидимся", ""), L("See you at Shpil in 2 hours", "See you soon", ""), F.array_merge(S($when), S($rules))), "order", L("order", "Заказ принят", "Заказ с самовывозом", L("Заказ {номер} принят", "Заказ принят", "Соберём {соберём} и напишем. Хранить будем {храним}, оплата на месте: карта, СБП, наличные."), L("Order {номер} received", "Order received", "We will pack it {соберём} and let you know. We keep it for {храним}; pay at the shop by card, SBP or cash."), L("номер", "соберём", "храним")), "order_visit", L("order", "Заказ к визиту", "Клиент заберёт товары на визите", L("Заказ {номер} принят", "Заказ принят", "Отдадим на визите. Оплата на месте: карта, СБП, наличные."), L("Order {номер} received", "Order received", "We will hand it over at your visit. Pay at the shop by card, SBP or cash."), L("номер")), "ready", L("order", "Заказ собран", "Вы нажали «Собран»", L("Заказ {номер} собран, можно забирать", "Заказ собран", "Ждём вас. Хранить будем {храним}, оплата на месте: карта, СБП, наличные."), L("Order {номер} is ready for pickup", "Your order is ready", "Come and pick it up. We keep it for {храним}; pay at the shop by card, SBP or cash."), L("номер", "храним")), "order_cancelled", L("order", "Заказ отменён", "Вы отменили заказ", L("Заказ {номер} отменён", "Заказ отменён", "Если это ошибка, позвоните нам: {телефон}."), L("Order {номер} cancelled", "Order cancelled", "If this is a mistake, please call us: {телефон}."), L("номер", "телефон")), "cert", L("cert", "Подарочный сертификат", "Сертификат оплачен", L("Подарочный сертификат «Шпиля»: {код}", "Подарочный сертификат", ""), L("Shpil gift card: {код}", "Gift card", ""), L("код")))));
}
function shpil_letter($key, $lang, $draft = null) { $key = Z($key); $lang = Z($lang); let $def = null, $mine = null, $out = null, $i = null, $k = null;
($def = S(G(G(shpil_letters_def(), $key), (("en" === $lang) ? 4 : 3))));
($mine = S(($draft ?? (G(G(AR(F.get_option("shpil_letters", L())), $key), $lang) ?? L()))));
($out = L());
for (const e75 of IT(L("subj", "title", "text"))) {
$i = e75[0]; $k = S(e75[1]);
($out = W($out)).set($k, S((((G($mine, $k) != null) && (("text" === $k) || ("" !== F.trim(S(G($mine, $k)))))) ? Z(G($mine, $k)) : G($def, $i))));
}
return S($out);
}
function shpil_letter_vars($lang, $more = L()) { $lang = Z($lang); let $r = null;
($r = shpil_rules(S($lang)));
return ADD(S($more), M("отмена", S(G($r, "before")), "ждём", S(G($r, "late")), "держим", S(G($r, "hold")), "соберём", S(G($r, "ready")), "храним", S(G($r, "keep")), "телефон", E.fmt_phone(shpil_settings("contacts.phone"))));
}
function shpil_letter_fill($s, $vars) { $s = Z($s);
return Z(F.preg_replace_callback("/\\{(\\p{L}+)\\}/u", (($m) => Z((G($vars, F.mb_strtolower(S(G($m, 1)))) ?? G($m, 0)))), S($s)));
}
function shpil_letter_build($key, $lang, $vars, $tpl, $ctx, $draft = null) { $key = Z($key); $lang = Z($lang); $tpl = Z($tpl); let $t = null, $lead = null, $p = null, $html = null;
($t = F.array_map((($s) => shpil_letter_fill(S($s), S($vars))), shpil_letter(S($key), S($lang), S($draft))));
($lead = "");
for (const e76 of VALS(F.preg_split("/\\R{2,}/u", F.trim(S(G($t, "text")))))) {
$p = S(e76);
($lead = Z($lead) + (("" === $p) ? "" : (("<p style=\"margin:0 0 18px;\">" + F.nl2br(F.esc_html(shpil_nbsp(S($p))), false)) + "</p>")));
}
($html = X.Mustache.render(shpil_tpl(S($tpl)), ADD(S($ctx), M("lead", S($lead), "en", ("en" === $lang), "r", shpil_rules(S($lang))))));
return L(F.trim(F.preg_replace("/\\s+/u", " ", S(G($t, "subj")))), shpil_email_html(S(G($t, "title")), S($html), S($lang)));
}
function shpil_booking_letter($b, $key, $draft = null) { $key = Z($key); let $lang = null, $p = null, $days = null, $when = null, $over = null, $back = null, $c = null;
($lang = S(G($b, "lang")));
($p = shpil_booking_public(S($b), S($lang), shpil_token_from(S(G($b, "token_nonce")))));
if (!B(G($b, "id"))) {
($p = W($p)).set("number", ((("en" === $lang) ? "No. " : "№ ") + Z(24)));
}
($days = E.diff_days(shpil_today(), S(G($b, "date"))));
($when = S(((0 === $days) ? (("en" === $lang) ? "today" : "сегодня") : ((1 === $days) ? (("en" === $lang) ? "tomorrow" : "завтра") : E.fmt_date(S(G($b, "date")), S($lang))))));
($over = ["cancelled", "cancelled_shop", "expired"].includes($key));
($back = (B($over) && B(F.array_filter(shpil_booking_orders(S(G($b, "id")), L("cancelled")), (($o) => ("visit" === (G(F.end(S(G($o, "history"))), "why") ?? "")))))));
($c = shpil_settings("contacts"));
return shpil_letter_build(S($key), S($lang), shpil_letter_vars(S($lang), M("дата", S(G($p, "date_text")), "время", S(G($p, "start")), "мастер", S((G(G($p, "master"), "name") ?? "")), "номер", S(G($p, "number")), "когда", S($when))), "email-booking", ADD(S($p), M("cancelled", S($over), "goods_back", B($back), "book_url", shpil_page_url("booking", S($lang)), "route", (("https://yandex.ru/maps/?rtext=~" + F.implode(",", S(G($c, "geo")))) + "&rtt=pd"), "pay_url", S((("pay" === $key) ? F.shpil_pay_url("booking", S(G($b, "id"))) : "")))), S($draft));
}
function shpil_order_letter($o, $key, $draft = null) { $key = Z($key); let $p = null;
($p = shpil_order_public(S($o), S(G($o, "lang")), shpil_token_from(S(G($o, "token_nonce")))));
return shpil_letter_build(S($key), S(G($o, "lang")), shpil_letter_vars(S(G($o, "lang")), M("номер", S(G($p, "number")))), "email-order", ADD(S($p), M("cancelled", ("order_cancelled" === $key))), S($draft));
}
function shpil_cert_letter($c, $draft = null) { let $lang = null;
($lang = S(G($c, "lang")));
return shpil_letter_build("cert", S($lang), shpil_letter_vars(S($lang), M("код", shpil_cert_shown(S(G($c, "code")), S($lang)))), "email-cert", M("code", shpil_cert_shown(S(G($c, "code")), S($lang)), "amount", E.fmt_rub(S(G($c, "nominal"))), "valid", shpil_date_full(S(G($c, "valid_till")), S($lang)), "hours", S(G(shpil_hours(S($lang)), "short")), "to", S((G(G($c, "recipient"), "name") ?? "")), "from", S((G(G($c, "recipient"), "from") ?? "")), "message", S((G(G($c, "recipient"), "message") ?? "")), "print_url", shpil_page_url("cert", S($lang), M("t", shpil_token_from(S(G($c, "token_nonce"))))), "envelope", ("envelope" === G($c, "format"))), S($draft));
}
function shpil_letter_sample($key, $lang, $draft = null) { $key = Z($key); $lang = Z($lang); let $kind = null, $base = null, $m = null, $s = null, $it = null, $st = null, $b = null, $items = null, $sum = null, $en = null;
($kind = S(G(G(shpil_letters_def(), $key), 0)));
($base = M("id", 0, "lang", S($lang), "token_nonce", "sample", "promo_code", "", "discount", 0, "history", L()));
if (("booking" === $kind)) {
($m = S((G(shpil_masters(), 0) ?? M("id", 0, "level", "barber"))));
($s = S((G(F.array_values(F.array_filter(shpil_services(), (($x) => (null !== G(G($x, "prices"), G($m, "level")))))), 0) ?? null)));
($it = S((B($s) ? L(M("service_id", S(G($s, "id")), "duration", S(G($s, "duration")), "price", I(G(G($s, "prices"), G($m, "level"))))) : L())));
($st = S((G(M("pending", "pending_confirm", "pay", "pending_payment", "cancelled", "cancelled_client", "cancelled_shop", "cancelled_shop", "expired", "cancelled_client"), $key) ?? "confirmed")));
($b = ADD(S($base), M("master_id", S(G($m, "id")), "date", S((("remind_soon" === $key) ? shpil_today() : E.add_days(shpil_today(), 1))), "start_min", 900, "duration", S((G(G($it, 0), "duration") ?? 60)), "status", S($st), "client_id", 0, "items", S($it), "price_estimate", S((G(G($it, 0), "price") ?? 0)), "cert_code", "", "drink", S((G(G(shpil_settings("drinks"), 0), "id") ?? "")), "wish", "", "prepay", I(shpil_settings("booking.prepay_value")), "hold_until", null)));
($b = W($b)).set("id", 0);
return shpil_booking_letter(S($b), S($key), S($draft));
}
if (("order" === $kind)) {
($items = F.array_map((($p) => M("product_id", S(G($p, "id")), "title", S(G($p, "title")), "qty", 1, "price", S(G($p, "price")))), F.array_slice(shpil_products(S($lang)), 0, 2)));
($sum = F.array_sum(F.array_column(S($items), "price")));
return shpil_order_letter(ADD(M("id", 1024, "client_id", 0, "status", (("ready" === $key) ? "ready" : (("order_cancelled" === $key) ? "cancelled" : "new")), "pickup", (("order_visit" === $key) ? "visit" : "shop"), "booking_id", null, "items", S($items), "subtotal", S($sum), "total", S($sum), "created", shpil_mysql_now()), S($base)), S($key), S($draft));
}
($en = ("en" === $lang));
return shpil_cert_letter(ADD(M("code", "ШПЛ-0000-0000", "nominal", 5000, "valid_till", shpil_now().modify((("+" + Z(I(shpil_settings("certs.valid_months")))) + " months")).format("Y-m-d"), "recipient", M("name", (B($en) ? "Michael" : "Михаилу"), "from", (B($en) ? "Anna" : "Анны"), "message", (B($en) ? "Happy birthday!" : "С днём рождения!")), "format", "email"), S($base)), S($draft));
}
function shpil_tpl($name) { $name = Z($name); let $f = null;
($f = (((Z(C.SHPIL_DIR) + "templates/") + Z($name)) + ".mustache"));
return Z((F.is_readable(S($f)) ? Z(F.file_get_contents(S($f))) : ""));
}
function shpil_email_html($title, $content_html, $lang) { $title = Z($title); $content_html = Z($content_html); $lang = Z($lang); let $c = null;
($c = shpil_settings("contacts"));
return Z(X.Mustache.render(shpil_tpl("email-layout"), M("title", S($title), "content", S($content_html), "lang", S($lang), "address", shpil_t(S(G($c, "address")), S($lang)), "phone", E.fmt_phone(S(G($c, "phone"))), "site", F.home_url("/"), "legal", shpil_legal(S(G($c, "legal")), S($lang)), "en", ("en" === $lang))));
}
function shpil_notify_queue($channel, $event, $recipient, $subject, $body, $ref_type = "", $ref_id = 0) { $channel = Z($channel); $event = Z($event); $recipient = Z($recipient); $subject = Z($subject); $body = Z($body); $ref_type = Z($ref_type); $ref_id = I($ref_id);
if (("" === $recipient)) {
return null;
}
$wpdb.insert(shpil_table("notify"), ADD(M("channel", S($channel), "event", S($event), "recipient", S($recipient), "subject", S($subject), "body", S($body), "ref_type", S($ref_type), "ref_id", S($ref_id)), M("status", "queued", "created", shpil_mysql_now())));
$GLOBALS.set("shpil_notify_pending", true);
return null;
}
function shpil_notify_process($limit = 20) { $limit = I($limit); let $rows = null, $sent = null, $r = null, $res = null;
($rows = $wpdb.get_results($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("notify"))) + " WHERE status = 'queued' OR (status = 'failed' AND attempts < 3) ORDER BY id LIMIT %d"), S($limit)), S(C.ARRAY_A)));
($sent = 0);
for (const e77 of VALS((B($rows) ? $rows : L()))) {
$r = S(e77);
($res = shpil_notify_send(S($r)));
$wpdb.update(shpil_table("notify"), ADD(M("status", ((true === $res) ? "sent" : (("skip" === $res) ? "skipped" : "failed")), "attempts", (I(G($r, "attempts")) + 1), "error", ((F.is_string(S($res)) && ("skip" !== $res)) ? F.mb_substr(S($res), 0, 300) : ""), "sent_at", S(((true === $res) ? shpil_mysql_now() : null))), S((((true === $res) && ("invite_master" === G($r, "event"))) ? M("body", "") : L()))), M("id", S(G($r, "id"))));
($sent = N($sent) + ((true === $res) ? 1 : 0));
}
return I(S($sent));
}
function shpil_notify_send($r) { let $n = null, $resp = null, $base = null, $code = null;
($n = shpil_settings("notify"));
if (("email" === G($r, "channel"))) {
return shpil_send_email(S(G($r, "recipient")), S(G($r, "subject")), S(G($r, "body")), S($r));
}
if (("telegram" === G($r, "channel"))) {
if ((!B(G(G($n, "telegram"), "enabled")) || ("" === G(G($n, "telegram"), "token")))) {
return "skip";
}
($resp = F.wp_remote_post((("https://api.telegram.org/bot" + Z(G(G($n, "telegram"), "token"))) + "/sendMessage"), M("timeout", 10, "body", M("chat_id", S(G($r, "recipient")), "text", S(G($r, "body")), "disable_web_page_preview", "true"))));
if (F.is_wp_error(S($resp))) {
return $resp.get_error_message();
}
return S(((200 === F.wp_remote_retrieve_response_code(S($resp))) ? true : ("telegram " + Z(F.wp_remote_retrieve_response_code(S($resp))))));
}
if (("max" === G($r, "channel"))) {
if ((!B(G(G($n, "max"), "enabled")) || ("" === G(G($n, "max"), "token")))) {
return "skip";
}
($base = S((G(G($n, "max"), "base") ?? "https://platform-api.max.ru")));
($resp = F.wp_remote_post(((Z($base) + "/messages?chat_id=") + F.rawurlencode(S(G($r, "recipient")))), M("timeout", 10, "headers", M("Authorization", S(G(G($n, "max"), "token")), "Content-Type", "application/json"), "body", shpil_json(M("text", S(G($r, "body")))))));
if (F.is_wp_error(S($resp))) {
return $resp.get_error_message();
}
($code = F.wp_remote_retrieve_response_code(S($resp)));
return S((((CMP($code, 200) >= 0) && (CMP($code, 300) < 0)) ? true : ("max " + Z($code))));
}
return "unknown channel";
}
function shpil_send_email($to, $subject, $html, $row) { $to = Z($to); $subject = Z($subject); $html = Z($html); let $from = null, $name = null, $dir = null, $file = null, $headers = null, $attachments = null, $b = null, $f = null, $ok = null;
($from = shpil_settings("contacts.email"));
($name = shpil_settings("contacts.name"));
if ((("local" === F.wp_get_environment_type()) || F.defined("SHPIL_MAIL_TO_FILES"))) {
($dir = (Z(G(F.wp_upload_dir(), "basedir")) + "/shpil-mail"));
F.wp_mkdir_p(S($dir));
($file = F.sprintf("%s/%s-%05d-%s.html", S($dir), F.gmdate("Ymd-His"), I(G($row, "id")), F.sanitize_file_name(S(G($row, "event")))));
F.file_put_contents(S($file), (((("<!-- To: " + Z($to) + " | Subject: ") + F.esc_html(S($subject))) + " -->\n") + Z($html)));
return true;
}
($headers = L("Content-Type: text/html; charset=UTF-8", ("From: " + Z($name) + " <" + Z($from) + ">")));
($attachments = L());
if ((("booking" === G($row, "ref_type")) && ["booking_booked_client", "booking_confirmed_client", "booking_moved_client"].includes(G($row, "event")))) {
($b = shpil_booking(I(G($row, "ref_id"))));
if (B($b)) {
($f = (((Z(F.get_temp_dir()) + "shpil-zapis-") + Z(G($b, "id"))) + ".ics"));
F.file_put_contents(S($f), shpil_booking_ics(S($b), S(G($b, "lang"))));
($attachments = W($attachments)).push(S($f));
}
}
($ok = F.wp_mail(S($to), S($subject), S($html), S($headers), S($attachments)));
for (const e78 of VALS($attachments)) {
$f = S(e78);
F.unlink(S($f));
}
return S((B($ok) ? true : "wp_mail failed"));
}
function shpil_admin_link($screen, $id = 0) { $screen = Z($screen); $id = I($id);
return Z(F.admin_url((("admin.php?page=shpil#/" + Z($screen)) + (B($id) ? ("/" + Z($id)) : ""))));
}
function shpil_notify_booking_client($b, $key) { $key = Z($key); let $c = null, $subj = null, $html = null, _1;
($c = S((B(G($b, "client_id")) ? shpil_client(S(G($b, "client_id"))) : null)));
if ((!B($c) || ("" === G($c, "email")))) {
return null;
}
(_1 = shpil_booking_letter(S($b), S($key)), $subj = S(G(_1, 0)), $html = S(G(_1, 1)), _1);
shpil_notify_queue("email", (("booking_" + Z($key)) + "_client"), S(G($c, "email")), S($subj), S($html), "booking", S(G($b, "id")));
return null;
}
function shpil_booking_rows($b, $owner) { $owner = B($owner); let $p = null, $c = null, $rows = null, $out = null, $k = null, $v = null;
($p = shpil_booking_public(S($b), "ru"));
($c = S((B(G($b, "client_id")) ? shpil_client(S(G($b, "client_id"))) : null)));
($rows = M("Когда", ((((Z(G($p, "date_text")) + ", ") + Z(G($p, "start"))) + "–") + Z(G($p, "end"))), "Услуги", shpil_booking_what(S($p)), "Мастер", S(((B($owner) && B(G($p, "master"))) ? G(G($p, "master"), "name") : "")), "Клиент", S((B($c) ? G($c, "name") : "")), "Телефон", S((B($c) ? E.fmt_phone(S(G($c, "phone"))) : "")), "Почта", S(((B($c) && B($owner)) ? G($c, "email") : "")), "Цена (предварительно)", (Z(G($p, "price_text")) + (B(G($p, "discount")) ? ((((" (скидка " + Z(E.fmt_rub(S(G($p, "discount"))))) + ", ") + Z(G($p, "promo_code"))) + ")") : "")), "Сертификат", S(G($p, "cert_code")), "Напиток", S(G($p, "drink_text")), "Пожелание", S(G($p, "wish")), "Товары к визиту", (F.implode(", ", F.array_map((($g) => ((Z(G($g, "title")) + " × ") + Z(G($g, "qty")))), S(G($p, "goods")))) + ((B(G($p, "goods_text")) && B($owner)) ? (" · " + Z(G($p, "goods_text"))) : "")), "Заметка", S(G($b, "comment")), "Статус", S((("confirmed" === G($b, "status")) ? "" : G($p, "status_text"))), "Неявок у клиента", (((B($c) && B($owner)) && B(G($c, "no_shows"))) ? Z(G($c, "no_shows")) : ""), "Вернуть предоплату", ((((0 === F.strpos(S(G($b, "status")), "cancelled")) && B($owner)) && B(shpil_booking_paid(S(G($b, "id"))))) ? (Z(E.fmt_rub(shpil_booking_paid(S(G($b, "id"))))) + " в кабинете Робокассы") : "")));
($out = L());
for (const e79 of IT($rows)) {
$k = e79[0]; $v = S(e79[1]);
if (("" !== Z($v))) {
($out = W($out)).push(M("k", S($k), "v", Z($v)));
}
}
return S($out);
}
function shpil_booking_what($p) { let $s = null;
($s = F.implode(" + ", F.array_map("mb_strtolower", F.array_column(S(G($p, "services")), "title"))));
return Z((F.mb_strtoupper(F.mb_substr(S($s), 0, 1)) + F.mb_substr(S($s), 1)));
}
function shpil_booking_paid($id) { $id = I($id);
return I(I($wpdb.get_var($wpdb.prepare((("SELECT SUM(amount) FROM " + Z(shpil_table("payments"))) + " WHERE target = 'booking' AND target_id = %d AND status = 'paid'"), S($id)))));
}
function shpil_notify_booking_owner($b, $what) { $what = Z($what); let $n = null, $p = null, $c = null, $head = null, $when = null, $mast = null, $tg = null, $html = null;
if (F.current_user_can("shpil_manage")) {
return null;
}
($n = shpil_settings("notify"));
($p = shpil_booking_public(S($b), "ru"));
($c = S((B(G($b, "client_id")) ? shpil_client(S(G($b, "client_id"))) : null)));
($head = S((G(M("created", "Новая запись", "cancelled", "Отмена записи", "rescheduled", "Перенос записи", "expired", "Запись снята: предоплата не пришла"), $what) ?? "Запись")));
($when = ((((Z(G($p, "date_text")) + ", ") + Z(G($p, "start"))) + "–") + Z(G($p, "end"))));
($mast = S((B(G($p, "master")) ? G(G($p, "master"), "name") : "")));
($tg = X.Mustache.render(shpil_tpl("tg-booking"), M("head", S($head), "number", S(G($p, "number")), "when", S($when), "services", shpil_booking_what(S($p)), "master", S($mast), "status", S((("confirmed" !== G($b, "status")) ? G($p, "status_text") : "")), "order", B(G($p, "goods")), "link", shpil_admin_link("bookings", S(G($b, "id"))))));
($html = X.Mustache.render(shpil_tpl("email-owner"), M("head", ((Z($head) + " ") + Z(G($p, "number"))), "rows", shpil_booking_rows(S($b), true), "link", shpil_admin_link("bookings", S(G($b, "id"))), "link_text", "Открыть в админке")));
shpil_notify_queue("email", (("booking_" + Z($what)) + "_owner"), Z(G($n, "owner_email")), ((((((Z($head) + " ") + Z(G($p, "number"))) + ": ") + Z($when)) + " — ") + Z($mast)), shpil_email_html(S($head), S($html), "ru"), "booking", S(G($b, "id")));
shpil_notify_queue("telegram", (("booking_" + Z($what)) + "_tg"), Z(G(G($n, "telegram"), "chat_id")), "", S($tg), "booking", S(G($b, "id")));
shpil_notify_queue("max", (("booking_" + Z($what)) + "_max"), Z(G(G($n, "max"), "chat_id")), "", ((Z($tg) + "\nКлиент: ") + (B($c) ? ((Z(G($c, "name")) + ", ") + Z(E.fmt_phone(S(G($c, "phone"))))) : "")), "booking", S(G($b, "id")));
return null;
}
function shpil_master_email($master_id) { $master_id = I($master_id); let $u = null;
($u = shpil_master_user(S($master_id)));
return Z((((B($u) && (P($u, "ID") !== F.get_current_user_id())) && B(shpil_settings("notify.masters"))) ? Z(P($u, "user_email")) : ""));
}
function shpil_notify_booking_master($b, $what, $master_id = null) { $what = Z($what); $master_id = NU(I, $master_id); let $to = null, $head = null, $p = null, $html = null;
($to = shpil_master_email(S(($master_id ?? G($b, "master_id")))));
if (("" === $to)) {
return null;
}
($head = S(G(M("created", "К вам записались", "cancelled", "Запись отменили", "rescheduled", "Запись перенесли", "gone", "Запись ушла к другому мастеру"), $what)));
($p = shpil_booking_public(S($b), "ru"));
($html = X.Mustache.render(shpil_tpl("email-owner"), M("head", S($head), "rows", shpil_booking_rows(S($b), false), "link", shpil_admin_link("me"), "link_text", "Мои записи")));
shpil_notify_queue("email", (("booking_" + Z($what)) + "_master"), S($to), ((((Z($head) + ": ") + Z(G($p, "date_text"))) + ", ") + Z(G($p, "start"))), shpil_email_html(S($head), S($html), "ru"), "booking", S(G($b, "id")));
return null;
}
function shpil_notify_mornings() { let $today = null, $n = null, $m = null, $to = null, $ids = null, $rows = null, $id = null, $b = null, $p = null, $c = null, $head = null, $html = null;
($today = shpil_today());
if (((I(shpil_now().format("G")) < 8) || ID(F.get_option("shpil_morning"), $today))) {
return I(0);
}
F.update_option("shpil_morning", S($today), false);
($n = 0);
for (const e80 of VALS(shpil_masters())) {
$m = S(e80);
($to = shpil_master_email(S(G($m, "id"))));
($ids = S((("" === $to) ? L() : $wpdb.get_col($wpdb.prepare((("SELECT id FROM " + Z(shpil_table("bookings"))) + " WHERE master_id = %d AND date = %s AND status IN ('confirmed','pending_confirm') ORDER BY start_min"), S(G($m, "id")), S($today))))));
if (!B($ids)) {
continue;
}
($rows = L());
for (const e81 of VALS($ids)) {
$id = S(e81);
($b = shpil_booking(I($id)));
($p = shpil_booking_public(S($b), "ru"));
($c = shpil_client(S(G($b, "client_id"))));
($rows = W($rows)).push(M("k", ((Z(G($p, "start")) + "–") + Z(G($p, "end"))), "v", (((Z(shpil_booking_what(S($p))) + (B($c) ? (" · " + Z(G($c, "name"))) : "")) + (B(G($p, "drink_text")) ? (" · " + F.mb_strtolower(S(G($p, "drink_text")))) : "")) + (B(G($p, "wish")) ? ((" · «" + Z(G($p, "wish"))) + "»") : ""))));
}
($head = ("Сегодня, " + Z(E.fmt_date(S($today)))));
($html = X.Mustache.render(shpil_tpl("email-owner"), M("head", ((Z(G($m, "name")) + ", записей: ") + Z(F.count(S($ids)))), "rows", S($rows), "link", shpil_admin_link("me"), "link_text", "Мои записи")));
shpil_notify_queue("email", "day_master", S($to), ((((Z($head) + ": ") + Z(F.count(S($ids)))) + ", первая в ") + Z(G(G($rows, 0), "k"))), shpil_email_html(S($head), S($html), "ru"), "master", S(G($m, "id")));
$n++;
}
return I(S($n));
}
function shpil_notify_order_client($o, $key) { $key = Z($key); let $c = null, $subj = null, $html = null, _1;
($c = S((B(G($o, "client_id")) ? shpil_client(S(G($o, "client_id"))) : null)));
if ((B($c) && ("" !== G($c, "email")))) {
(_1 = shpil_order_letter(S($o), S($key)), $subj = S(G(_1, 0)), $html = S(G(_1, 1)), _1);
shpil_notify_queue("email", (("order_" + Z($key)) + "_client"), S(G($c, "email")), S($subj), S($html), "order", S(G($o, "id")));
}
return null;
}
function shpil_notify_order_owner($o) { let $n = null, $p = null, $c = null, $cnt = null, $b = null, $how = null, $rows = null, $tg = null, $html = null;
if (F.current_user_can("shpil_manage")) {
return null;
}
($n = shpil_settings("notify"));
($p = shpil_order_public(S($o), "ru"));
($c = S((B(G($o, "client_id")) ? shpil_client(S(G($o, "client_id"))) : null)));
($cnt = F.array_sum(F.array_column(S(G($o, "items")), "qty")));
($b = S((B(G($o, "booking_id")) ? shpil_booking(S(G($o, "booking_id"))) : null)));
($how = (B($b) ? ((("Отдать на визите: " + Z(E.fmt_date(S(G($b, "date"))))) + ", ") + Z(E.hhmm(S(G($b, "start_min"))))) : "Самовывоз из барбершопа"));
($rows = F.array_map((($i) => M("k", ((Z(G($i, "title")) + " × ") + Z(G($i, "qty"))), "v", S(G($i, "sum_text")))), S(G($p, "items"))));
($rows = W($rows)).push(M("k", "Итого", "v", (Z(G($p, "total_text")) + (B(G($o, "discount")) ? ((((" (скидка " + Z(E.fmt_rub(S(G($o, "discount"))))) + ", ") + Z(G($o, "promo_code"))) + ")") : ""))));
($rows = W($rows)).push(M("k", "Клиент", "v", (B($c) ? ((Z(G($c, "name")) + ", ") + Z(E.fmt_phone(S(G($c, "phone"))))) : "")));
($rows = W($rows)).push(M("k", "Как заберёт", "v", S($how)));
if (("" !== G($o, "comment"))) {
($rows = W($rows)).push(M("k", "Комментарий", "v", S(G($o, "comment"))));
}
($tg = (("Новый заказ " + Z(G($p, "number")) + "\n" + Z($cnt) + " шт. · " + Z(G($p, "total_text")) + "\n" + Z($how) + "\nАдминка: ") + Z(shpil_admin_link("orders", S(G($o, "id"))))));
($html = X.Mustache.render(shpil_tpl("email-owner"), M("head", ("Заказ " + Z(G($p, "number"))), "rows", S($rows), "link", shpil_admin_link("orders", S(G($o, "id"))), "link_text", "Открыть в админке")));
shpil_notify_queue("email", "order_created_owner", Z(G($n, "owner_email")), ((("Новый заказ " + Z(G($p, "number"))) + " · ") + Z(G($p, "total_text"))), shpil_email_html("Новый заказ", S($html), "ru"), "order", S(G($o, "id")));
shpil_notify_queue("telegram", "order_created_tg", Z(G(G($n, "telegram"), "chat_id")), "", S($tg), "order", S(G($o, "id")));
shpil_notify_queue("max", "order_created_max", Z(G(G($n, "max"), "chat_id")), "", (Z($tg) + (B($c) ? (("\nКлиент: " + Z(G($c, "name")) + ", ") + Z(E.fmt_phone(S(G($c, "phone"))))) : "")), "order", S(G($o, "id")));
return null;
}
function shpil_notify_cert($c) { let $subj = null, $html = null, _1;
if (!!B(G(G($c, "buyer"), "email"))) {
(_1 = shpil_cert_letter(S($c)), $subj = S(G(_1, 0)), $html = S(G(_1, 1)), _1);
shpil_notify_queue("email", "cert_client", S(G(G($c, "buyer"), "email")), S($subj), S($html), "cert", S(G($c, "id")));
}
return null;
}
function shpil_notify_cert_owner($c) { let $n = null, $paid = null, $head = null, $rows = null, $k = null, $v = null, $link = null, $html = null, $tg = null;
if (F.current_user_can("shpil_manage")) {
return null;
}
($n = shpil_settings("notify"));
($paid = ("active" === G($c, "status")));
($head = (B($paid) ? "Сертификат оплачен" : "Заказали сертификат"));
($rows = L());
for (const e82 of IT(M("Код", S(G($c, "code")), "Сумма", E.fmt_rub(S(G($c, "nominal"))), "Покупатель", S((G(G($c, "buyer"), "name") ?? "")), "Телефон", E.fmt_phone(S((G(G($c, "buyer"), "phone") ?? ""))), "Почта", S((G(G($c, "buyer"), "email") ?? "")), "Кому", S((G(G($c, "recipient"), "name") ?? "")), "Вид", (("envelope" === G($c, "format")) ? "В конверте: подготовьте к приходу" : "Письмом"), "Что сделать", (B($paid) ? "" : "Когда покупатель оплатит на месте, нажмите «Оплачен» в админке")))) {
$k = e82[0]; $v = S(e82[1]);
if (("" !== Z($v))) {
($rows = W($rows)).push(M("k", S($k), "v", Z($v)));
}
}
($link = shpil_admin_link("certs", S(G($c, "id"))));
($html = X.Mustache.render(shpil_tpl("email-owner"), M("head", S($head), "rows", S($rows), "link", S($link), "link_text", "Открыть в админке")));
($tg = ((((Z($head) + "\n") + Z(E.fmt_rub(S(G($c, "nominal"))))) + "\nАдминка: ") + Z($link)));
shpil_notify_queue("email", "cert_owner", Z(G($n, "owner_email")), ((Z($head) + ": ") + Z(E.fmt_rub(S(G($c, "nominal"))))), shpil_email_html(S($head), S($html), "ru"), "cert", S(G($c, "id")));
shpil_notify_queue("telegram", "cert_tg", Z(G(G($n, "telegram"), "chat_id")), "", S($tg), "cert", S(G($c, "id")));
shpil_notify_queue("max", "cert_max", Z(G(G($n, "max"), "chat_id")), "", ((((Z($tg) + "\nПокупатель: ") + Z((G(G($c, "buyer"), "name") ?? ""))) + ", ") + Z(E.fmt_phone(S((G(G($c, "buyer"), "phone") ?? ""))))), "cert", S(G($c, "id")));
return null;
}
function shpil_notify_dayoff($d, $yes) { $yes = B($yes); let $to = null, $when = null, $head = null, $html = null;
($to = shpil_master_email(I(G($d, "master_id"))));
($when = (Z(E.fmt_date(S(G($d, "from")))) + (!ID(G($d, "from"), G($d, "to")) ? (" – " + Z(E.fmt_date(S(G($d, "to"))))) : "")));
($head = (B($yes) ? "Выходной согласован" : "Выходной не получится"));
($html = X.Mustache.render(shpil_tpl("email-owner"), M("head", S($head), "rows", L(M("k", "Когда", "v", S($when)), M("k", "Что дальше", "v", (B($yes) ? "Онлайн-запись на эти дни уже закрыта." : "Обсудите другие дни с администратором."))), "link", shpil_admin_link("me"), "link_text", "Мои записи")));
shpil_notify_queue("email", "dayoff_master", S($to), ((Z($head) + ": ") + Z($when)), shpil_email_html(S($head), S($html), "ru"), "master", I(G($d, "master_id")));
return null;
}
function shpil_notify_request($r) { let $n = null, $kind = null, $rows = null, $html = null;
($n = shpil_settings("notify"));
($kind = S((G(M("callback", "Просят перезвонить", "dayoff", "Просят выходной"), G($r, "kind")) ?? "Вопрос с сайта")));
($rows = F.array_values(F.array_filter(L(M("k", "Имя", "v", S(G($r, "name"))), M("k", "Телефон", "v", S((B(G($r, "phone")) ? E.fmt_phone(S(G($r, "phone"))) : ""))), M("k", "Почта", "v", S(G($r, "email"))), M("k", "Сообщение", "v", S(G($r, "message")))), (($x) => ("" !== Z(G($x, "v")))))));
($html = X.Mustache.render(shpil_tpl("email-owner"), M("head", S($kind), "rows", S($rows), "link", shpil_admin_link("requests"), "link_text", "Все обращения")));
shpil_notify_queue("email", "request_owner", Z(G($n, "owner_email")), (Z($kind) + (B(G($r, "name")) ? (": " + Z(G($r, "name"))) : "")), shpil_email_html(S($kind), S($html), "ru"), "request", I(G($r, "id")));
shpil_notify_queue("telegram", "request_tg", Z(G(G($n, "telegram"), "chat_id")), "", ((Z($kind) + "\nОткрыть: ") + Z(shpil_admin_link("requests"))), "request", I(G($r, "id")));
shpil_notify_queue("max", "request_max", Z(G(G($n, "max"), "chat_id")), "", ((Z($kind) + "\n") + F.implode("\n", F.array_map((($x) => ((Z(G($x, "k")) + ": ") + Z(G($x, "v")))), S($rows)))), "request", I(G($r, "id")));
return null;
}
function shpil_rest_public() { let $ns = null, $pub = null, $r = null;
($ns = "shpil/v1");
($pub = "__return_true");
($r = (($path, $method, $cb) => { $path = Z($path); $method = Z($method);  return F.register_rest_route(S($ns), S($path), M("methods", S($method), "callback", S($cb), "permission_callback", S($pub))); }));
CB($r)("/catalog", "GET", "shpil_r_catalog");
CB($r)("/days", "GET", "shpil_r_days");
CB($r)("/slots", "GET", "shpil_r_slots");
CB($r)("/nearest", "GET", "shpil_r_nearest");
CB($r)("/bookings", "POST", "shpil_r_booking_create");
CB($r)("/bookings/(?P<token>[A-Za-z0-9_-]{20,64})", "GET", "shpil_r_booking_get");
CB($r)("/bookings/(?P<token>[A-Za-z0-9_-]{20,64})/ics", "GET", "shpil_r_booking_ics");
CB($r)("/bookings/(?P<token>[A-Za-z0-9_-]{20,64})/slots", "GET", "shpil_r_booking_slots");
CB($r)("/bookings/(?P<token>[A-Za-z0-9_-]{20,64})/cancel", "POST", "shpil_r_booking_cancel");
CB($r)("/bookings/(?P<token>[A-Za-z0-9_-]{20,64})/reschedule", "POST", "shpil_r_booking_reschedule");
CB($r)("/products", "GET", "shpil_r_products");
CB($r)("/products/(?P<id>\\d+)", "GET", "shpil_r_product");
CB($r)("/cart/quote", "POST", "shpil_r_cart_quote");
CB($r)("/orders", "POST", "shpil_r_order_create");
CB($r)("/orders/(?P<token>[A-Za-z0-9_-]{20,64})", "GET", "shpil_r_order_get");
CB($r)("/certificates", "POST", "shpil_r_cert_create");
CB($r)("/certificates/check", "GET", "shpil_r_cert_check");
CB($r)("/certificates/(?P<token>[A-Za-z0-9_-]{20,64})", "GET", "shpil_r_cert_get");
CB($r)("/promo/check", "POST", "shpil_r_promo_check");
CB($r)("/promos", "GET", "shpil_r_promos");
CB($r)("/requests", "POST", "shpil_r_request");
CB($r)("/pay/robokassa/result", "POST", "shpil_rk_result");
CB($r)("/pay/(?P<target>cert|booking)/(?P<id>\\d+)", "GET", "shpil_r_pay_redirect");
return null;
}
function shpil_q_services($req) { let $s = null;
($s = $req.get_param("services"));
($s = S((F.is_array(S($s)) ? $s : F.explode(",", Z($s)))));
return F.array_values(F.array_filter(F.array_map("intval", S($s))));
}
function shpil_q_master($req) { let $m = null;
($m = Z($req.get_param("master")));
return S(((("" === $m) || ("any" === $m)) ? "any" : I($m)));
}
function shpil_r_catalog($req) { let $lang = null, $services = null, $cats = null, $s = null, $masters = null, $b = null;
($lang = shpil_lang(S($req)));
($services = F.array_values(F.array_filter(shpil_services(S($lang)), (($s) => S(G($s, "online"))))));
($cats = L());
for (const e83 of VALS($services)) {
$s = S(e83);
if (B(G($s, "cat"))) {
($cats = W($cats)).set(G(G($s, "cat"), "id"), S(G($s, "cat")));
}
}
($cats = F.usort($cats, (($a, $b) => CMP(G($a, "order"), G($b, "order")))), true);
($masters = F.array_values(F.array_filter(shpil_masters(S($lang)), (($m) => S(G($m, "online"))))));
($b = shpil_settings("booking"));
return M("services", F.array_map((($s) => {  let _1, _2; return ADD(S($s), M("from", F.min(S((B(_1 = F.array_filter(S(G($s, "prices")), "is_int")) ? _1 : L(0)))), "from_text", E.fmt_rub(F.min(S((B(_2 = F.array_filter(S(G($s, "prices")), "is_int")) ? _2 : L(0))))), "duration_text", E.fmt_dur(S(G($s, "duration")), S($lang)))); }), S($services)), "cats", F.array_values(S($cats)), "masters", F.array_map((($m) => F.array_intersect_key(S($m), F.array_flip(L("id", "name", "level", "level_title", "photo", "url", "services", "order", "since")))), S($masters)), "levels", F.array_map((($l) => shpil_t(S($l), S($lang))), shpil_settings("levels")), "drinks", F.array_map((($d) => M("id", S(G($d, "id")), "title", shpil_t(S($d), S($lang)))), shpil_settings("drinks")), "rules", M("max_services", I(G($b, "max_services")), "horizon_days", I(G($b, "horizon_days")), "cancel_window_min", I(G($b, "cancel_window_min")), "late_min", I(G($b, "late_min")), "step", I(G($b, "step")), "lead_min", I(G($b, "lead_min"))), "shop", M("phone", E.fmt_phone(shpil_settings("contacts.phone")), "phone_raw", shpil_settings("contacts.phone"), "address", shpil_t(shpil_settings("contacts.address"), S($lang))), "today", shpil_today(), "now", shpil_now_iso());
}
function shpil_r_days($req) { let $svc = null, $msg = null, $w = null;
($svc = shpil_q_services(S($req)));
if (!B($svc)) {
($msg = (("en" === shpil_lang(S($req))) ? "Choose a service." : "Выберите услугу."));
return shpil_error("invalid", S($msg), 400, M("services", S($msg)));
}
($w = shpil_world_public(shpil_world()));
return E.days(S($w), M("services", S($svc), "master", shpil_q_master(S($req))));
}
function shpil_r_slots($req) { let $lang = null, $svc = null, $date = null, $w = null, $res = null, $names = null, $s = null, $m = null, _1, _2;
($lang = shpil_lang(S($req)));
($svc = shpil_q_services(S($req)));
($date = Z($req.get_param("date")));
if ((!B($svc) || !B(F.preg_match("/^\\d{4}-\\d{2}-\\d{2}$/", S($date))))) {
return shpil_error("invalid", (("en" === $lang) ? "Choose a service and a date." : "Нужны услуги и дата."), 400);
}
($w = shpil_world_public(shpil_world(S($date), S($date))));
($res = E.slots(S($w), M("date", S($date), "services", S($svc), "master", shpil_q_master(S($req)))));
($names = F.array_column(shpil_masters(S($lang)), null, "id"));
for (const k84 of (_1 = ($res = W($res)).sub("slots")).keys()) {
$s = _1.sub(k84);
try {
($m = S((G($names, G($s, "master_id")) ?? null)));
($s = W($s)).set("master_name", S((B($m) ? G($m, "name") : "")));
($s = W($s)).set("master_level", S((B($m) ? G($m, "level_title") : "")));
(_2 = E.fmt_rub(S(G($s, "price"))), ($s = W($s)).set("price_text", _2));
} finally { _1.set(k84, $s); }
}
return ADD(S($res), M("date", S($date), "date_text", E.fmt_date(S($date), S($lang)), "duration_text", E.fmt_dur(I(G($res, "duration")), S($lang))));
}
function shpil_r_nearest($req) { let $lang = null, $svc = null, $pop = null, $w = null, $out = null, $days = null, $m = null, $n = null, $today = null;
($lang = shpil_lang(S($req)));
($svc = shpil_q_services(S($req)));
if (!B($svc)) {
($pop = F.array_values(F.array_filter(shpil_services(), (($s) => (B(G($s, "popular")) && B(G($s, "online")))))));
($svc = S((B($pop) ? L(S(G(G($pop, 0), "id"))) : L())));
}
if (!B($svc)) {
return M("masters", L(), "today", L(), "any", null);
}
($w = shpil_world_public(shpil_world()));
($out = M("masters", L(), "any", null));
($days = M(shpil_today(), (("en" === $lang) ? "today" : "сегодня"), shpil_now().modify("+1 day").format("Y-m-d"), (("en" === $lang) ? "tomorrow" : "завтра")));
for (const e85 of VALS(shpil_masters(S($lang)))) {
$m = S(e85);
if (!B(G($m, "online"))) {
continue;
}
($n = E.nearest(S($w), M("services", S($svc), "master", S(G($m, "id")))));
($n = S((B($n) ? ADD(S($n), M("text", ((Z((G($days, G($n, "date")) ?? shpil_day_short(S(G($n, "date")), S($lang)))) + ", ") + Z(G($n, "start"))))) : null)));
($out = W($out)).sub("masters").set(G($m, "id"), S($n));
if ((B($n) && (!B(G($out, "any")) || (CMP((Z(G($n, "date")) + Z(G($n, "start"))), (Z(G(G($out, "any"), "date")) + Z(G(G($out, "any"), "start")))) < 0)))) {
($out = W($out)).set("any", S($n));
}
}
($today = S(G(E.slots(S($w), M("date", shpil_today(), "services", S($svc), "master", "any")), "slots")));
($out = W($out)).set("today", F.array_slice(F.array_column(S($today), "start"), 0, 3));
return S($out);
}
function shpil_r_booking_create($req) { let $g = null, $in = null, $res = null, $b = null, $token = null, $out = null, _1, _2;
($g = shpil_guard(S($req), "booking"));
if (F.is_wp_error(S($g))) {
return S($g);
}
($in = shpil_booking_input(S((B(_1 = $req.get_json_params()) ? _1 : $req.get_params()))));
if (F.is_wp_error(S($in))) {
return S($in);
}
($res = shpil_booking_create(S($in)));
if (F.is_wp_error(S($res))) {
return S($res);
}
(_2 = S($res), $b = S(G(_2, 0)), $token = S(G(_2, 1)), _2);
($out = shpil_booking_public(S($b), S(G($in, "lang")), S($token)));
if ((F.array_sum(S(G($in, "products"))) > F.array_sum(F.array_column(S(G($out, "goods")), "qty")))) {
($out = W($out)).set("goods_note", (("en" === G($in, "lang")) ? "Some of the products have just run out. We set aside what was left." : "Часть товаров только что закончилась. Отложили то, что осталось."));
}
if (("pending_payment" === G($b, "status"))) {
($out = W($out)).set("pay_url", F.shpil_pay_url("booking", S(G($b, "id"))));
}
return new X.WP_REST_Response(M("booking", S($out)), 201);
}
function shpil_r_booking_by($req) { let $b = null;
($b = shpil_booking_by_token(Z(G($req, "token"))));
return S((B($b) ? $b : shpil_error("not_found", (("en" === shpil_lang(S($req))) ? "Booking not found. Check the link from the email." : "Запись не найдена. Проверьте ссылку из письма."), 404)));
}
function shpil_r_booking_get($req) { let $b = null, _1;
($b = shpil_r_booking_by(S($req)));
return S((F.is_wp_error(S($b)) ? $b : M("booking", shpil_booking_public(S($b), S((B(_1 = shpil_lang(S($req))) ? _1 : G($b, "lang"))), Z(G($req, "token"))))));
}
function shpil_r_booking_ics($req) { let $b = null;
($b = shpil_r_booking_by(S($req)));
if (F.is_wp_error(S($b))) {
return S($b);
}
F.header("Content-Type: text/calendar; charset=utf-8");
F.header((("Content-Disposition: attachment; filename=\"shpil-zapis-" + Z(G($b, "id"))) + ".ics\""));
OUT(Z(shpil_booking_ics(S($b), S(G($b, "lang")))));
EXIT();
return null;
}
function shpil_r_booking_slots($req) { let $b = null, $date = null, $w = null, $q = null;
($b = shpil_r_booking_by(S($req)));
if (F.is_wp_error(S($b))) {
return S($b);
}
($date = Z($req.get_param("date")));
($w = shpil_world_public(shpil_world_for(S($b))));
($q = M("services", F.array_column(S(G($b, "items")), "service_id"), "master", S(G($b, "master_id")), "exclude_booking", S(G($b, "id"))));
if (!B(F.preg_match("/^\\d{4}-\\d{2}-\\d{2}$/", S($date)))) {
return E.days(S($w), S($q));
}
return E.slots(S($w), ADD(S($q), M("date", S($date))));
}
function shpil_r_booking_cancel($req) { let $b = null, $res = null;
($b = shpil_r_booking_by(S($req)));
if (F.is_wp_error(S($b))) {
return S($b);
}
($res = shpil_booking_cancel(S($b)));
return S((F.is_wp_error(S($res)) ? $res : M("booking", shpil_booking_public(S($res), shpil_lang(S($req)), Z(G($req, "token"))))));
}
function shpil_r_booking_reschedule($req) { let $b = null, $start = null, $m = null, $msg = null, $res = null;
($b = shpil_r_booking_by(S($req)));
if (F.is_wp_error(S($b))) {
return S($b);
}
($start = Z($req.get_param("start")));
if (!B(F.preg_match("/^([01]\\d|2[0-3]):([0-5]\\d)$/", $start, (v_) => { $m = v_; }))) {
($msg = (("en" === shpil_lang(S($req))) ? "Choose a time." : "Выберите время."));
return shpil_error("invalid", S($msg), 400, M("start", S($msg)));
}
($res = shpil_booking_reschedule(S($b), Z($req.get_param("date")), ((I(G($m, 1)) * 60) + I(G($m, 2)))));
return S((F.is_wp_error(S($res)) ? $res : M("booking", shpil_booking_public(S($res), shpil_lang(S($req)), Z(G($req, "token"))), "note", S(G($res, "note")))));
}
function shpil_r_products($req) { let $lang = null, $cats = null, $t = null, _1, _2;
($lang = shpil_lang(S($req)));
($cats = L());
for (const e86 of VALS((B(_1 = F.get_terms(M("taxonomy", "shpil_product_cat", "hide_empty", true))) ? _1 : L()))) {
$t = S(e86);
if (F.is_wp_error(S($t))) {
continue;
}
($cats = W($cats)).push(M("id", S(P($t, "term_id")), "slug", S(P($t, "slug")), "title", S((("en" === $lang) ? (B(_2 = F.get_term_meta(S(P($t, "term_id")), "title_en", true)) ? _2 : P($t, "name")) : P($t, "name"))), "order", I(F.get_term_meta(S(P($t, "term_id")), "order", true))));
}
($cats = F.usort($cats, (($a, $b) => CMP(G($a, "order"), G($b, "order")))), true);
return M("products", F.array_map((($p) => ADD(S($p), M("price_text", E.fmt_rub(S(G($p, "price"))), "in_stock", (CMP(G($p, "stock"), 0) > 0)))), shpil_products(S($lang))), "cats", S($cats));
}
function shpil_r_product($req) { let $p = null, $d = null;
($p = F.get_post(I(G($req, "id"))));
if (((!B($p) || ("shpil_product" !== P($p, "post_type"))) || ("publish" !== P($p, "post_status")))) {
return shpil_error("not_found", (("en" === shpil_lang(S($req))) ? "Product not found." : "Товар не найден."), 404);
}
($d = shpil_product_data(S($p), shpil_lang(S($req)), true));
return M("product", ADD(S($d), M("price_text", E.fmt_rub(S(G($d, "price"))), "in_stock", (CMP(G($d, "stock"), 0) > 0))));
}
function shpil_items_param($raw) { let $items = null, $it = null, $pid = null, $qty = null, _1;
($items = L());
for (const e87 of VALS(AR(S($raw)))) {
$it = S(e87);
($pid = I((G($it, "id") ?? 0)));
($qty = F.max(0, F.min(20, I((G($it, "qty") ?? 0)))));
if ((B($pid) && B($qty))) {
(_1 = ADD(S((G($items, $pid) ?? 0)), S($qty)), ($items = W($items)).set($pid, _1));
}
}
return S($items);
}
function shpil_r_cart_quote($req) { let $p = null, $q = null, _1;
($p = S((B(_1 = $req.get_json_params()) ? _1 : $req.get_params())));
($q = shpil_cart_quote(shpil_items_param(S((G($p, "items") ?? L()))), Z((G($p, "promo") ?? "")), E.norm_phone(S((G($p, "phone") ?? ""))), shpil_lang(S((G($p, "lang") ?? "")))));
if (F.is_wp_error(S($q))) {
return S($q);
}
($q = W($q)).unset("promo");
return S($q);
}
function shpil_r_order_create($req) { let $g = null, $p = null, $lang = null, $en = null, $fields = null, $name = null, $phone = null, $email = null, $booking_id = null, $b = null, $res = null, $o = null, $token = null, _1, _2;
($g = shpil_guard(S($req), "order"));
if (F.is_wp_error(S($g))) {
return S($g);
}
($p = S((B(_1 = $req.get_json_params()) ? _1 : $req.get_params())));
($lang = shpil_lang(S((G($p, "lang") ?? ""))));
($en = ("en" === $lang));
($fields = L());
($name = shpil_str(S((G($p, "name") ?? "")), 60));
($phone = E.norm_phone(S((G($p, "phone") ?? ""))));
($email = F.sanitize_email(Z((G($p, "email") ?? ""))));
if (("" === $name)) {
($fields = W($fields)).set("name", (B($en) ? "Enter your name." : "Напишите, как к вам обращаться."));
}
if (!B($phone)) {
($fields = W($fields)).set("phone", (B($en) ? "Enter a Russian mobile number: +7 and 10 digits." : "Нужен номер: +7 и 10 цифр."));
}
if ((("" !== F.trim(Z((G($p, "email") ?? "")))) && !B(F.is_email(S($email))))) {
($fields = W($fields)).set("email", (B($en) ? "Check the email address." : "Проверьте почту: похоже на опечатку."));
}
if (!B(G($p, "consent"))) {
($fields = W($fields)).set("consent", (B($en) ? "We need your consent to process the order." : "Без согласия на обработку данных оформить заказ не можем."));
}
($booking_id = null);
if (("visit" === (G($p, "pickup") ?? ""))) {
($b = shpil_booking_by_token(Z((G($p, "booking_token") ?? ""))));
if ((!B($b) || !["confirmed", "pending_confirm", "pending_payment"].includes(G($b, "status")))) {
($fields = W($fields)).set("pickup", (B($en) ? "We could not find your booking. Choose pickup at the barbershop." : "Не нашли вашу запись. Выберите «Заберу в барбершопе»."));
} else {
($booking_id = S(G($b, "id")));
}
}
if (B($fields)) {
return shpil_error("invalid", (B($en) ? "Please check the highlighted fields." : "Проверьте поля, отмеченные красным."), 400, S($fields));
}
($res = shpil_order_create(M("lang", S($lang), "items", shpil_items_param(S((G($p, "items") ?? L()))), "name", S($name), "phone", S($phone), "email", S($email), "pickup", (B($booking_id) ? "visit" : "shop"), "booking_id", S($booking_id), "promo", Z((G($p, "promo") ?? "")), "comment", Z((G($p, "comment") ?? "")))));
if (F.is_wp_error(S($res))) {
return S($res);
}
(_2 = S($res), $o = S(G(_2, 0)), $token = S(G(_2, 1)), _2);
return new X.WP_REST_Response(M("order", shpil_order_public(S($o), S($lang), S($token))), 201);
}
function shpil_r_order_get($req) { let $o = null, _1;
($o = shpil_order_by_token(Z(G($req, "token"))));
return S((B($o) ? M("order", shpil_order_public(S($o), S((B(_1 = shpil_lang(S($req))) ? _1 : G($o, "lang"))), Z(G($req, "token")))) : shpil_error("not_found", (("en" === shpil_lang(S($req))) ? "Order not found. Check the link from the email." : "Заказ не найден. Проверьте ссылку из письма."), 404)));
}
function shpil_r_cert_create($req) { let $g = null, $p = null, $lang = null, $en = null, $cfg = null, $fields = null, $kind = null, $nominal = null, $sid = null, $level = null, $buyer = null, $format = null, $c = null, $token = null, $out = null, _1, _2;
($g = shpil_guard(S($req), "cert"));
if (F.is_wp_error(S($g))) {
return S($g);
}
($p = S((B(_1 = $req.get_json_params()) ? _1 : $req.get_params())));
($lang = shpil_lang(S((G($p, "lang") ?? ""))));
($en = ("en" === $lang));
($cfg = shpil_settings("certs"));
($fields = L());
($kind = (("service" === (G($p, "kind") ?? "")) ? "service" : "amount"));
($nominal = 0);
($sid = null);
($level = "");
if (("amount" === $kind)) {
($nominal = I((G($p, "amount") ?? 0)));
if (((CMP($nominal, G($cfg, "min")) < 0) || (CMP($nominal, G($cfg, "max")) > 0))) {
($fields = W($fields)).set("amount", (B($en) ? (((("Amount from " + Z(E.fmt_rub(S(G($cfg, "min"))))) + " to ") + Z(E.fmt_rub(S(G($cfg, "max"))))) + ".") : (((("Сумма — от " + Z(E.fmt_rub(S(G($cfg, "min"))))) + " до ") + Z(E.fmt_rub(S(G($cfg, "max"))))) + ".")));
}
} else {
($sid = I((G($p, "service_id") ?? 0)));
($level = S((["barber", "top", "art"].includes((G($p, "level") ?? "")) ? G($p, "level") : "barber")));
($nominal = I(shpil_cert_service_price(S($sid), S($level))));
if (!B($nominal)) {
($fields = W($fields)).set("service_id", (B($en) ? "Choose a service." : "Выберите услугу."));
}
}
($buyer = M("name", shpil_str(S((G($p, "buyer_name") ?? "")), 60), "phone", E.norm_phone(S((G($p, "buyer_phone") ?? ""))), "email", F.sanitize_email(Z((G($p, "buyer_email") ?? "")))));
($format = (("envelope" === (G($p, "format") ?? "")) ? "envelope" : "email"));
if (("" === G($buyer, "name"))) {
($fields = W($fields)).set("buyer_name", (B($en) ? "Enter your name." : "Напишите ваше имя."));
}
if (!B(G($buyer, "phone"))) {
($fields = W($fields)).set("buyer_phone", (B($en) ? "Enter a Russian mobile number: +7 and 10 digits." : "Нужен номер: +7 и 10 цифр."));
}
if ((("email" === $format) && !B(F.is_email(S(G($buyer, "email")))))) {
($fields = W($fields)).set("buyer_email", (B($en) ? "Enter your email: we will send the gift card there." : "Нужна почта: на неё пришлём сертификат."));
}
if (!B(G($p, "consent"))) {
($fields = W($fields)).set("consent", (B($en) ? "We need your consent." : "Без согласия на обработку данных оформить не можем."));
}
if (B($fields)) {
return shpil_error("invalid", (B($en) ? "Please check the highlighted fields." : "Проверьте поля, отмеченные красным."), 400, S($fields));
}
(_2 = shpil_cert_create(M("kind", S($kind), "service_id", S($sid), "level", S($level), "nominal", S($nominal), "buyer", S($buyer), "format", S($format), "lang", S($lang), "recipient", M("name", shpil_str(S((G($p, "to") ?? "")), 40), "from", shpil_str(S((G($p, "from") ?? "")), 40), "message", shpil_str(S((G($p, "message") ?? "")), 200)))), $c = S(G(_2, 0)), $token = S(G(_2, 1)), _2);
F.do_action("shpil_cert_created", S($c));
($out = M("certificate", M("id", S(G($c, "id")), "code", shpil_cert_shown(S(G($c, "code")), S($lang)), "nominal", S(G($c, "nominal")), "nominal_text", E.fmt_rub(S(G($c, "nominal"))), "valid_till", S(G($c, "valid_till")), "status", S(G($c, "status")), "format", S(G($c, "format")), "print_url", shpil_page_url("cert", S($lang), M("t", S($token))))));
if (B(shpil_settings("payments.online"))) {
($out = W($out)).set("pay_url", F.shpil_pay_url("cert", S(G($c, "id"))));
} else {
($out = W($out)).set("pay_at_shop", true);
}
return new X.WP_REST_Response(S($out), 201);
}
function shpil_r_cert_check($req) { let $g = null;
($g = shpil_guard_soft("cert_check", 20, shpil_lang(S($req))));
if (F.is_wp_error(S($g))) {
return S($g);
}
return shpil_cert_public(Z($req.get_param("code")), shpil_lang(S($req)));
}
function shpil_guard_soft($kind, $per_hour, $lang = "ru") { $kind = Z($kind); $per_hour = I($per_hour); $lang = Z($lang); let $key = null, $n = null;
($key = ((("shpil_rl_" + Z($kind)) + "_") + F.md5(shpil_ip())));
($n = I(F.get_transient(S($key))));
if ((CMP($n, $per_hour) >= 0)) {
return shpil_error("rate_limited", (("en" === $lang) ? "Too many checks. Try again in an hour or call us." : "Слишком много проверок. Попробуйте через час или позвоните нам."), 429);
}
F.set_transient(S($key), ADD(S($n), 1), S(C.HOUR_IN_SECONDS));
return true;
}
function shpil_r_cert_get($req) { let $c = null, $lang = null, _1;
($c = shpil_cert_by_token(Z(G($req, "token"))));
if (!B($c)) {
return shpil_error("not_found", (("en" === shpil_lang(S($req))) ? "Gift card not found. Check the link from the email." : "Сертификат не найден. Проверьте ссылку из письма."), 404);
}
($lang = S((B(_1 = shpil_lang(S($req))) ? _1 : G($c, "lang"))));
return M("certificate", M("code", shpil_cert_shown(S(G($c, "code")), S($lang)), "status", S(G($c, "status")), "nominal_text", E.fmt_rub(S(G($c, "nominal"))), "balance_text", E.fmt_rub(S(G($c, "balance"))), "valid_till_text", shpil_date_full(S(G($c, "valid_till")), S($lang)), "valid_till_num", shpil_date_num(S(G($c, "valid_till")), S($lang)), "to", S((G(G($c, "recipient"), "name") ?? "")), "from", S((G(G($c, "recipient"), "from") ?? "")), "message", S((G(G($c, "recipient"), "message") ?? "")), "format", S(G($c, "format"))));
}
function shpil_r_promo_check($req) { let $p = null, $lang = null, $promo = null, $items = null, $it = null, $at = null, $quote = null, $msg = null, _1;
($p = S((B(_1 = $req.get_json_params()) ? _1 : $req.get_params())));
($lang = shpil_lang(S((G($p, "lang") ?? ""))));
($promo = shpil_promo_by_code(Z((G($p, "code") ?? ""))));
if (!B($promo)) {
return shpil_error("promo_not_found", shpil_promo_error_text("not_found", S($lang)), 400, M("promo", shpil_promo_error_text("not_found", S($lang))));
}
($items = L());
for (const e88 of VALS(AR(S((G($p, "items") ?? L()))))) {
$it = S(e88);
($items = W($items)).push(M("kind", (("service" === (G($it, "kind") ?? "")) ? "service" : "product"), "id", I((G($it, "id") ?? 0)), "price", I((G($it, "price") ?? 0)), "qty", F.max(1, I((G($it, "qty") ?? 1)))));
}
($at = S((B(F.preg_match("/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}/", Z((G($p, "at") ?? "")))) ? (F.substr(S(G($p, "at")), 0, 16) + ":00") : shpil_now_iso())));
($quote = E.quote(M("items", S($items), "promo", S($promo), "ctx", shpil_promo_ctx(S($promo), E.norm_phone(S((G($p, "phone") ?? ""))), S($at)))));
if (!B(G(G($quote, "promo"), "ok"))) {
($msg = shpil_promo_error_text(S(G(G($quote, "promo"), "error")), S($lang), S(G($quote, "promo"))));
return shpil_error(("promo_" + Z(G(G($quote, "promo"), "error"))), S($msg), 400, M("promo", S($msg)));
}
return ADD(S($quote), M("discount_text", E.fmt_rub((-N(G($quote, "discount")))), "total_text", E.fmt_rub(S(G($quote, "total")))));
}
function shpil_r_promos($req) { let $lang = null, $out = null, $p = null, $text = null, _1;
($lang = shpil_lang(S($req)));
($out = L());
for (const e89 of VALS(shpil_promos_all())) {
$p = S(e89);
($text = S((("en" === $lang) ? (B(_1 = G($p, "text_en")) ? _1 : G($p, "text_ru")) : G($p, "text_ru"))));
if (((B(G($p, "active")) && ("" !== $text)) && (!B(G($p, "valid_to")) || (F.strcmp(S(G($p, "valid_to")), shpil_today()) >= 0)))) {
($out = W($out)).push(M("code", shpil_promo_shown(S(G($p, "code")), S($lang)), "text", S($text), "type", S((G($p, "type") ?? "percent")), "value", I((G($p, "value") ?? 0))));
}
}
return M("promos", S($out));
}
function shpil_r_request($req) { let $g = null, $p = null, $lang = null, $en = null, $kind = null, $phone = null, $email = null, $msg = null, $fields = null, $row = null, _1;
($g = shpil_guard(S($req), "request"));
if (F.is_wp_error(S($g))) {
return S($g);
}
($p = S((B(_1 = $req.get_json_params()) ? _1 : $req.get_params())));
($lang = shpil_lang(S((G($p, "lang") ?? ""))));
($en = ("en" === $lang));
($kind = (("callback" === (G($p, "kind") ?? "")) ? "callback" : "question"));
($phone = E.norm_phone(S((G($p, "phone") ?? ""))));
($email = F.sanitize_email(Z((G($p, "email") ?? ""))));
($msg = shpil_str(S((G($p, "message") ?? "")), 1000));
($fields = L());
if ((("callback" === $kind) && !B($phone))) {
($fields = W($fields)).set("phone", (B($en) ? "Enter a phone number to call you back." : "Нужен телефон, чтобы перезвонить."));
}
if (((("question" === $kind) && !B($phone)) && !B(F.is_email(S($email))))) {
($fields = W($fields)).set("phone", (B($en) ? "Leave a phone or an email for the answer." : "Оставьте телефон или почту для ответа."));
}
if ((("question" === $kind) && ("" === $msg))) {
($fields = W($fields)).set("message", (B($en) ? "Write your question." : "Напишите вопрос."));
}
if (!B(G($p, "consent"))) {
($fields = W($fields)).set("consent", (B($en) ? "We need your consent." : "Без согласия на обработку данных отправить не можем."));
}
if (B($fields)) {
return shpil_error("invalid", (B($en) ? "Please check the highlighted fields." : "Проверьте поля, отмеченные красным."), 400, S($fields));
}
($row = M("kind", S($kind), "name", shpil_str(S((G($p, "name") ?? "")), 80), "phone", Z($phone), "email", S($email), "message", S($msg), "status", "new", "created", shpil_mysql_now()));
$wpdb.insert(shpil_table("requests"), S($row));
shpil_notify_request(ADD(S($row), M("id", I(P($wpdb, "insert_id")))));
return new X.WP_REST_Response(M("ok", true), 201);
}
function shpil_r_pay_redirect($req) { let $id = null, $c = null, $receipt = null, $pay = null, $b = null;
if (!B(shpil_settings("payments.online"))) {
return shpil_error("offline", "Онлайн-оплата сейчас выключена. Оплатить можно в барбершопе.", 409);
}
($id = I(G($req, "id")));
if (("cert" === G($req, "target"))) {
($c = shpil_cert(S($id)));
if ((!B($c) || ("pending" !== G($c, "status")))) {
return shpil_error("not_payable", "Этот сертификат уже оплачен или недоступен.", 409);
}
($receipt = M("items", L(M("name", ("Подарочный сертификат " + Z(G($c, "code"))), "quantity", 1, "sum", S(G($c, "nominal")), "payment_method", "full_prepayment", "payment_object", "payment", "tax", "none"))));
($pay = F.shpil_payment_create("cert", S($id), S(G($c, "nominal")), "Подарочный сертификат «Шпиль»", S($receipt)));
} else {
($b = shpil_booking(S($id)));
if ((!B($b) || ("pending_payment" !== G($b, "status")))) {
return shpil_error("not_payable", "Эта запись не ждёт предоплаты.", 409);
}
($receipt = M("items", L(M("name", ("Предоплата за услуги барбершопа, запись № " + Z(G($b, "id"))), "quantity", 1, "sum", S(G($b, "prepay")), "payment_method", "prepayment", "payment_object", "service", "tax", "none"))));
($pay = F.shpil_payment_create("booking", S($id), S(G($b, "prepay")), ("Предоплата записи № " + Z(G($b, "id"))), S($receipt)));
}
F.wp_redirect(S(G($pay, "url")));
EXIT();
return null;
}
function shpil_can_manage() { 
return B(F.current_user_can("shpil_manage"));
}
function shpil_a_route($path, $methods, $cb) { $path = Z($path); $methods = Z($methods);
F.register_rest_route("shpil/v1", ("/admin" + Z($path)), M("methods", S($methods), "callback", S($cb), "permission_callback", "shpil_can_manage"));
return null;
}
function shpil_body($req) { let _1;
return S((B(_1 = $req.get_json_params()) ? _1 : $req.get_params()));
}
function shpil_is_date($d) { 
return B(((F.is_string(S($d)) && B(F.preg_match("/^\\d{4}-\\d{2}-\\d{2}$/", S($d)))) && F.checkdate(I(F.substr(S($d), 5, 2)), I(F.substr(S($d), 8, 2)), I(F.substr(S($d), 0, 4)))));
}
function shpil_hm($s) { let $m = null;
return NU(I, S(((F.is_string(S($s)) && B(F.preg_match("/^([01]?\\d|2[0-3]):([0-5]\\d)$/", $s, (v_) => { $m = v_; }))) ? ((I(G($m, 1)) * 60) + I(G($m, 2))) : (("24:00" === $s) ? 1440 : null))));
}
function shpil_need_fields($fields) { 
return S((B($fields) ? shpil_error("invalid", "Проверьте поля, отмеченные красным.", 400, S($fields)) : true));
}
function shpil_booking_acts($b) { let $out = null;
if (!F.in_array(S(G($b, "status")), S(SHPIL_ACTIVE), true)) {
return L("reopen");
}
($out = S((("confirmed" === G($b, "status")) ? L() : L("confirm"))));
if ((F.strcmp(S(G($b, "date")), shpil_today()) <= 0)) {
($out = W($out)).push("completed");
}
if ((CMP(shpil_at(S(G($b, "date")), S(G($b, "start_min"))).getTimestamp(), shpil_now().getTimestamp()) <= 0)) {
($out = W($out)).push("no_show");
}
return F.array_merge(S($out), L("move", "services", "cancel"));
}
function shpil_a_client_brief($c) { 
return S((B($c) ? M("id", I(G($c, "id")), "name", S(G($c, "name")), "phone", E.fmt_phone(S(G($c, "phone"))), "phone_raw", S(G($c, "phone")), "email", S(G($c, "email")), "visits", I(G($c, "visits")), "no_shows", I(G($c, "no_shows")), "note", Z(G($c, "note")), "needs_prepay", shpil_client_needs_prepay(S($c)), "gone", B(G($c, "anonymized"))) : null));
}
function shpil_a_booking_row($b) { 
return ADD(ADD(M("client", shpil_a_client_brief(S((B(G($b, "client_id")) ? shpil_client(S(G($b, "client_id"))) : null)))), shpil_booking_public(S($b), "ru")), M("master_id", S(G($b, "master_id")), "start_min", S(G($b, "start_min")), "end_min", ADD(S(G($b, "start_min")), S(G($b, "duration"))), "what", shpil_booking_what(shpil_booking_public(S($b), "ru")), "comment", S(G($b, "comment")), "price_final", S(G($b, "price_final")), "acts", shpil_booking_acts(S($b)), "source", S(G($b, "source")), "updated", S(G($b, "updated"))));
}
function shpil_a_booking_full($b) { let $cert = null, $paid = null, $names = null, $svc = null;
($cert = S((("" !== G($b, "cert_code")) ? shpil_cert_by_code(S(G($b, "cert_code"))) : null)));
($paid = shpil_booking_paid(S(G($b, "id"))));
($names = shpil_titles("shpil_master"));
($svc = shpil_titles("shpil_service"));
return ADD(shpil_a_booking_row(S($b)), M("cert", S((B($cert) ? M("id", S(G($cert, "id")), "code", S(G($cert, "code")), "balance", S(G($cert, "balance")), "balance_text", E.fmt_rub(S(G($cert, "balance"))), "ok", S(G(E.cert_check(S($cert), shpil_today()), "ok"))) : null)), "cert_used", shpil_cert_used(S(G($b, "id"))), "paid", S($paid), "paid_text", S((B($paid) ? E.fmt_rub(S($paid)) : "")), "orders", F.array_map((($o) => M("id", S(G($o, "id")), "status", S(G($o, "status")), "status_text", shpil_order_status_text(S(G($o, "status")), "ru"), "total", S(G($o, "total")), "total_text", E.fmt_rub(S(G($o, "total"))), "items", S(G($o, "items")))), shpil_booking_orders(S(G($b, "id")))), "manage_url", shpil_page_url("manage", S(G($b, "lang")), M("t", shpil_token_from(S(G($b, "token_nonce"))))), "history", F.array_map((($h) => shpil_history_text(S($h), S($names), S($svc))), S(G($b, "history"))), "created", S(G($b, "created"))));
}
function shpil_history_text($h, $names, $svc) { let $by = null, $who = null, $slot = null, $act = null, $st = null, $text = null;
($by = Z((G($h, "by") ?? "")));
($who = S((G(M("client", "Клиент", "system", "Сайт"), $by) ?? F.preg_replace("/^(admin|master):/", "", S($by)))));
($slot = (($x) => ((F.is_array(S($x)) && (G($x, "date") != null)) ? (((Z(E.fmt_date(S(G($x, "date")))) + ", ") + Z(G($x, "start"))) + ((G($names, (G($x, "master_id") ?? 0)) != null) ? (", " + Z(G($names, G($x, "master_id")))) : "")) : "")));
($act = S((G($h, "action") ?? "")));
($st = S((F.is_string(S((G($h, "to") ?? null))) ? G($h, "to") : "")));
($text = S((G(M("created", ("записался: " + Z(CB($slot)(S((G($h, "to") ?? null))))), "rescheduled", ((("перенос с " + Z(CB($slot)(S((G($h, "from") ?? null))))) + " на ") + Z(CB($slot)(S((G($h, "to") ?? null))))), "cancelled", (("cancelled_shop" === $st) ? "отменил барбершоп" : "отмена по просьбе клиента"), "cancelled_late", "клиент отменил поздно", "hold_expired", "предоплата не пришла, запись снята", "paid", "предоплата получена", "reopened", "вернули запись", "services", ("услуги: " + F.implode(" + ", F.array_map((($id) => F.mb_strtolower(S((G($svc, $id) ?? "удалённая услуга")))), AR(S((G($h, "to") ?? L())))))), "status", F.mb_strtolower(shpil_status_text(S($st), "ru"))), $act) ?? $act)));
if ((("cancelled" === $act) && ("client" === $by))) {
($text = "отменил сам на сайте");
}
if ((("created" === $act) && ("client" !== $by))) {
($text = ("запись создана: " + Z(CB($slot)(S((G($h, "to") ?? null))))));
}
return M("at", ((Z(E.fmt_date(F.substr(S(G($h, "at")), 0, 10), "ru", false)) + ", ") + F.substr(S(G($h, "at")), 11, 5)), "who", S($who), "text", S($text));
}
function shpil_a_bookings($req) { let $from = null, $to = null, $where = null, $ids = null;
($from = S((B(shpil_is_date(S(G($req, "from")))) ? G($req, "from") : shpil_today())));
($to = S((B(shpil_is_date(S(G($req, "to")))) ? G($req, "to") : $from)));
($where = $wpdb.prepare("date BETWEEN %s AND %s", S($from), S($to)));
if (B(G($req, "master"))) {
($where = Z($where) + Z($wpdb.prepare(" AND master_id = %d", I(G($req, "master")))));
}
if (("open" === G($req, "status"))) {
($where = Z($where) + " AND status IN ('confirmed','pending_confirm')");
} else if (B(G($req, "status"))) {
($where = Z($where) + Z($wpdb.prepare(" AND status = %s", Z(G($req, "status")))));
}
($ids = $wpdb.get_col((("SELECT id FROM " + Z(shpil_table("bookings"))) + (" WHERE " + Z($where) + " ORDER BY date, start_min, master_id LIMIT 500"))));
return M("bookings", F.array_map((($id) => shpil_a_booking_row(shpil_booking(I($id)))), S($ids)), "from", S($from), "to", S($to));
}
function shpil_a_find_booking($req) { let _1;
return S((B(_1 = shpil_booking(I(G($req, "id")))) ? _1 : shpil_error("not_found", "Запись не найдена.", 404)));
}
function shpil_a_booking_out($b) { 
return S((F.is_wp_error(S($b)) ? $b : M("booking", shpil_a_booking_full(S($b)), "note", S((G($b, "note") ?? "")))));
}
function shpil_a_booking_get($req) { 
return shpil_a_booking_out(shpil_a_find_booking(S($req)));
}
function shpil_a_booking_create($req) { let $p = null, $msg = null, $in = null, $res = null;
($p = shpil_body(S($req)));
if (!B(G($p, "consent"))) {
($msg = "Спросите клиента и поставьте галочку: без согласия хранить его данные нельзя.");
return shpil_error("invalid", S($msg), 400, M("consent", S($msg)));
}
($in = shpil_booking_input(S($p), true));
if (F.is_wp_error(S($in))) {
return S($in);
}
($res = shpil_booking_create(S($in)));
return S((F.is_wp_error(S($res)) ? $res : new X.WP_REST_Response(M("booking", shpil_a_booking_full(S(G($res, 0)))), 201)));
}
function shpil_a_booking_patch($req) { let $b = null;
($b = shpil_a_find_booking(S($req)));
return S((F.is_wp_error(S($b)) ? $b : shpil_a_booking_out(shpil_booking_edit(S($b), shpil_body(S($req))))));
}
function shpil_booking_edit($b, $p) { let $note = null, $start = null, $st = null, $set = null, $k = null, $max = null;
($note = "");
if ((((G($p, "date") != null) || (G($p, "start") != null)) || (G($p, "master_id") != null))) {
($start = shpil_hm(S((G($p, "start") ?? E.hhmm(S(G($b, "start_min")))))));
if ((null === $start)) {
return shpil_error("invalid", "Выберите время.", 400, M("start", "Выберите время."));
}
($b = shpil_booking_reschedule(S($b), Z((G($p, "date") ?? G($b, "date"))), S($start), true, S(((G($p, "master_id") != null) ? I(G($p, "master_id")) : null))));
}
if ((!F.is_wp_error(S($b)) && (G($p, "services") != null))) {
($b = shpil_booking_set_services(S($b), AR(S(G($p, "services")))));
}
if ((!F.is_wp_error(S($b)) && (G($p, "status") != null))) {
($st = Z(G($p, "status")));
($b = S((("cancelled_shop" === $st) ? shpil_booking_cancel(S($b), "shop") : (("cancelled_client" === $st) ? shpil_booking_cancel(S($b), "call") : shpil_booking_set_status(S($b), S($st))))));
}
if (F.is_wp_error(S($b))) {
return S($b);
}
($note = S((G($b, "note") ?? "")));
($set = L());
for (const e90 of IT(M("comment", 500, "wish", 200))) {
$k = e90[0]; $max = S(e90[1]);
if ((G($p, $k) != null)) {
($set = W($set)).set($k, shpil_str(S(G($p, $k)), S($max)));
}
}
if (((G($p, "drink") != null) && (("" === G($p, "drink")) || F.in_array(S(G($p, "drink")), F.array_column(shpil_settings("drinks"), "id"), true)))) {
($set = W($set)).set("drink", Z(G($p, "drink")));
}
if (B($set)) {
shpil_booking_update(S(G($b, "id")), S($set), S(G($b, "history")));
}
return ADD(M("note", S($note)), shpil_booking(S(G($b, "id"))));
}
function shpil_a_booking_close($req) { let $b = null, $p = null, $price = null, $amt = null, $c = null, $code = null, $err = null, $msg = null, $done = null, $res = null, $o = null;
($b = shpil_a_find_booking(S($req)));
if (F.is_wp_error(S($b))) {
return S($b);
}
($p = shpil_body(S($req)));
($price = S((((G($p, "price") != null) && ("" !== G($p, "price"))) ? I(G($p, "price")) : G($b, "price_estimate"))));
($amt = I((G($p, "cert_amount") ?? 0)));
($c = null);
if (((CMP($price, 0) < 0) || (CMP($price, 1000000) > 0))) {
return shpil_error("invalid", "Проверьте сумму.", 400, M("price", "Проверьте сумму."));
}
if ((CMP($amt, 0) > 0)) {
($code = shpil_cert_norm(S((G($p, "cert_code") ?? G($b, "cert_code")))));
($c = S((B($code) ? shpil_cert_by_code(S($code)) : null)));
($err = S((B($c) ? (G(E.cert_check(S($c), shpil_today()), "error") ?? "") : (B($code) ? "not_found" : "bad_code"))));
if (B($err)) {
($msg = shpil_cert_error_text(S($err), "ru"));
return shpil_error(("cert_" + Z($err)), S($msg), 400, M("cert_code", S($msg)));
}
if ((CMP($amt, G($c, "balance")) > 0)) {
($msg = (("На сертификате осталось " + Z(E.fmt_rub(S(G($c, "balance"))))) + "."));
return shpil_error("invalid", S($msg), 400, M("cert_amount", S($msg)));
}
}
($done = shpil_booking_set_status(S($b), "completed"));
if (F.is_wp_error(S($done))) {
return S($done);
}
if (B($c)) {
($res = shpil_cert_redeem(S(G($c, "id")), S($amt), S(G($b, "id"))));
if (F.is_wp_error(S($res))) {
shpil_booking_set_status(S($done), "confirmed");
return S($res);
}
}
shpil_booking_update(S(G($b, "id")), ADD(M("price_final", S($price)), S((B($c) ? M("cert_code", S(G($c, "code"))) : L()))), S(G($done, "history")));
if (!!B(G($p, "goods"))) {
for (const e91 of VALS(shpil_booking_orders(S(G($b, "id")), L("new", "ready")))) {
$o = S(e91);
shpil_order_set_status(S($o), "completed", "", "visit");
}
}
return shpil_a_booking_out(shpil_booking(S(G($b, "id"))));
}
function shpil_a_slots($req) { let $date = null, $q = null, $names = null, $b = null, $out = null, $s = null, _1;
($date = Z(G($req, "date")));
if (!B(shpil_is_date(S($date)))) {
return shpil_error("invalid", "Нужна дата.", 400);
}
($q = M("date", S($date), "services", shpil_q_services(S($req)), "master", shpil_q_master(S($req)), "admin", true));
if (B(G($req, "exclude"))) {
($q = W($q)).set("exclude_booking", I(G($req, "exclude")));
}
($names = F.array_column(shpil_masters(), null, "id"));
($b = S((B(G($req, "exclude")) ? shpil_booking(I(G($req, "exclude"))) : null)));
($out = E.slots(S((B($b) ? shpil_world_for(S($b), S($date), S($date)) : shpil_world(S($date), S($date)))), S($q)));
for (const k92 of (_1 = ($out = W($out)).sub("slots")).keys()) {
$s = _1.sub(k92);
try {
($s = ADD($s, M("master_name", S((G(G($names, G($s, "master_id")), "name") ?? "")), "price_text", E.fmt_rub(S(G($s, "price"))))));
} finally { _1.set(k92, $s); }
}
return S($out);
}
function shpil_a_free($req) { let $q = null, $b = null;
($q = M("services", shpil_q_services(S($req)), "master", shpil_q_master(S($req)), "admin", true));
if (B(G($req, "exclude"))) {
($q = W($q)).set("exclude_booking", I(G($req, "exclude")));
}
($b = S((B(G($req, "exclude")) ? shpil_booking(I(G($req, "exclude"))) : null)));
return E.days(S((B($b) ? shpil_world_for(S($b)) : shpil_world())), S($q));
}
function shpil_off_reason($master, $date, $world) { $master = I($master); $date = Z($date); let $e = null, _1;
if (!B(E.shop_intervals(S($world), S($date)))) {
return Z("барбершоп закрыт");
}
for (const e93 of VALS(shpil_exceptions(S($date), S($date)))) {
$e = S(e93);
if (((("master" === G($e, "scope")) && (I(G($e, "master_id")) === $master)) && ("hours" !== G($e, "kind")))) {
return Z(S((("vacation" === G($e, "kind")) ? ("отпуск" + (!ID(G($e, "date_to"), $date) ? (" до " + Z(E.fmt_date(S(G($e, "date_to")), "ru", false))) : "")) : (B(_1 = G($e, "note")) ? _1 : "выходной"))));
}
}
return Z("выходной");
}
function shpil_a_day_data($date, $only = null) { $date = Z($date); $only = NU(I, $only); let $w = null, $ms = null, $mw = null, $m = null, $work = null, $and = null, $ids = null, $blocks = null;
($w = shpil_world(S($date), S($date)));
($ms = L());
($mw = F.array_column(S(G($w, "masters")), null, "id"));
for (const e94 of VALS(shpil_masters())) {
$m = S(e94);
if ((B($only) && !ID(G($m, "id"), $only))) {
continue;
}
($work = E.master_work(S($w), S(G($mw, G($m, "id"))), S($date)));
($ms = W($ms)).push(M("id", S(G($m, "id")), "name", S(G($m, "name")), "level_title", S(G($m, "level_title")), "photo", S(G($m, "photo")), "work", S($work), "off", S((B($work) ? "" : shpil_off_reason(S(G($m, "id")), S($date), S($w))))));
}
($and = S((B($only) ? $wpdb.prepare(" AND master_id = %d", S($only)) : "")));
($ids = $wpdb.get_col(((Z($wpdb.prepare((("SELECT id FROM " + Z(shpil_table("bookings"))) + " WHERE date = %s"), S($date))) + Z($and)) + " ORDER BY start_min, id")));
($blocks = $wpdb.get_results(((Z($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("blocks"))) + " WHERE date = %s"), S($date))) + Z($and)) + " ORDER BY start_min"), S(C.ARRAY_A)));
return M("date", S($date), "date_text", E.fmt_date(S($date)), "today", shpil_today(), "now", shpil_now_iso(), "shop", E.shop_intervals(S($w), S($date)), "masters", S($ms), "bookings", F.array_map((($id) => shpil_a_booking_row(shpil_booking(I($id)))), S($ids)), "blocks", F.array_map((($r) => M("id", I(G($r, "id")), "master_id", I(G($r, "master_id")), "start_min", I(G($r, "start_min")), "end_min", I(G($r, "end_min")), "start", E.hhmm(I(G($r, "start_min"))), "end", E.hhmm(I(G($r, "end_min"))), "note", S(G($r, "note")))), S((B($blocks) ? $blocks : L()))));
}
function shpil_a_day($req) { 
return shpil_a_day_data(S((B(shpil_is_date(S(G($req, "date")))) ? G($req, "date") : shpil_today())));
}
function shpil_a_days($req) { 
return shpil_a_days_data(S($req));
}
function shpil_a_days_data($req, $only = 0) { $only = I($only); let $from = null, $to = null, $rows = null, $n = null, $w = null, $out = null, $d = null;
($from = S((B(shpil_is_date(S(G($req, "from")))) ? G($req, "from") : shpil_today())));
($to = S((B(shpil_is_date(S(G($req, "to")))) ? G($req, "to") : E.add_days(S($from), 6))));
($to = F.min(S($to), E.add_days(S($from), 62)));
($rows = $wpdb.get_results($wpdb.prepare((((("SELECT date, COUNT(*) AS n FROM " + Z(shpil_table("bookings"))) + " WHERE date BETWEEN %s AND %s AND status NOT IN ('cancelled_client','cancelled_shop')") + (B($only) ? (" AND master_id = " + Z($only)) : "")) + " GROUP BY date"), S($from), S($to)), S(C.ARRAY_A)));
($n = F.array_column(S((B($rows) ? $rows : L())), "n", "date"));
($w = shpil_world(S($from), S($to)));
($out = L());
for (($d = S($from)); (F.strcmp(S($d), S($to)) <= 0); ($d = E.add_days(S($d), 1))) {
($out = W($out)).push(M("date", S($d), "count", I((G($n, $d) ?? 0)), "masters", F.count(F.array_filter(S(G($w, "masters")), (($m) => ((!B($only) || ID(G($m, "id"), $only)) && B(E.master_work(S($w), S($m), S($d)))))))));
}
return M("days", S($out), "today", shpil_today());
}
function shpil_a_counts() { let $t = null, $now = null;
($t = (($n) => shpil_table(S($n))));
($now = shpil_now());
return M("confirm", I($wpdb.get_var(("SELECT COUNT(*) FROM " + Z(CB($t)("bookings")) + " WHERE status = 'pending_confirm'"))), "open", I($wpdb.get_var($wpdb.prepare(("SELECT COUNT(*) FROM " + Z(CB($t)("bookings")) + " WHERE status IN ('confirmed','pending_confirm') AND (date < %s OR (date = %s AND start_min + duration <= %d))"), $now.format("Y-m-d"), $now.format("Y-m-d"), ((I($now.format("G")) * 60) + I($now.format("i")))))), "orders", I($wpdb.get_var(("SELECT COUNT(*) FROM " + Z(CB($t)("orders")) + " WHERE status = 'new'"))), "ready", I($wpdb.get_var(("SELECT COUNT(*) FROM " + Z(CB($t)("orders")) + " WHERE status = 'ready'"))), "requests", I($wpdb.get_var(("SELECT COUNT(*) FROM " + Z(CB($t)("requests")) + " WHERE status = 'new'"))), "certs", I($wpdb.get_var(("SELECT COUNT(*) FROM " + Z(CB($t)("certs")) + " WHERE status = 'pending'"))), "failed", I($wpdb.get_var($wpdb.prepare(("SELECT COUNT(*) FROM " + Z(CB($t)("notify")) + " WHERE status = 'failed' AND created > %s"), $now.modify("-3 days").format("Y-m-d H:i:s")))));
}
function shpil_a_pulse() { let $t = null;
($t = (($n) => shpil_table(S($n))));
return M("counts", shpil_a_counts(), "now", shpil_now_iso(), "today", shpil_today(), "stamp", F.md5(Z($wpdb.get_var(("SELECT CONCAT_WS('|', (SELECT CONCAT(COUNT(*), MAX(updated)) FROM " + Z(CB($t)("bookings")) + "), (SELECT CONCAT(COUNT(*), MAX(updated)) FROM " + Z(CB($t)("orders")) + "), (SELECT CONCAT(COUNT(*), MAX(id)) FROM " + Z(CB($t)("blocks")) + "), (SELECT CONCAT(COUNT(*), MAX(id), SUM(status = 'new')) FROM " + Z(CB($t)("requests")) + "))")))));
}
function shpil_a_home() { let $ids = null, $now = null, $min = null, $wait = null, $id = null;
($ids = (($table, $where, $n = 6) => { $table = Z($table); $where = Z($where); $n = I($n);  return $wpdb.get_col((("SELECT id FROM " + Z(shpil_table(S($table)))) + (" WHERE " + Z($where) + " LIMIT " + Z($n)))); }));
($now = shpil_now());
($min = ((I($now.format("G")) * 60) + I($now.format("i"))));
($wait = L());
for (const e96 of VALS(CB($ids)("bookings", "status = 'pending_confirm' ORDER BY date, start_min"))) {
$id = S(e96);
($wait = W($wait)).push(M("kind", "confirm", "booking", shpil_a_booking_row(shpil_booking(I($id)))));
}
for (const e97 of VALS(CB($ids)("requests", "status = 'new' ORDER BY id"))) {
$id = S(e97);
($wait = W($wait)).push(M("kind", "request", "request", shpil_a_request_out($wpdb.get_row($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("requests"))) + " WHERE id = %d"), S($id)), S(C.ARRAY_A)))));
}
for (const e98 of VALS(CB($ids)("orders", "status = 'new' ORDER BY id"))) {
$id = S(e98);
($wait = W($wait)).push(M("kind", "order", "order", shpil_a_order_out(shpil_order(I($id)))));
}
for (const e99 of VALS($wpdb.get_col($wpdb.prepare((("SELECT id FROM " + Z(shpil_table("bookings"))) + " WHERE status = 'confirmed' AND (date < %s OR (date = %s AND start_min + duration <= %d)) ORDER BY date DESC, start_min DESC LIMIT 6"), $now.format("Y-m-d"), $now.format("Y-m-d"), S($min))))) {
$id = S(e99);
($wait = W($wait)).push(M("kind", "open", "booking", shpil_a_booking_row(shpil_booking(I($id)))));
}
return M("day", shpil_a_day_data(shpil_today()), "wait", S($wait), "counts", shpil_a_counts(), "checklist", shpil_checklist());
}
function shpil_a_boot() { let $u = null, $pages = null, $k = null, $p = null;
($u = F.wp_get_current_user());
($pages = L());
for (const e100 of IT(shpil_pages())) {
$k = e100[0]; $p = S(e100[1]);
($pages = W($pages)).set($k, M("title", S(G(G($p, "title"), "ru")), "ru", shpil_page_url(S($k)), "en", shpil_page_url(S($k), "en")));
}
return M("user", M("id", S(P($u, "ID")), "name", S(P($u, "display_name")), "owner", shpil_can_manage(), "master_id", shpil_current_master_id()), "now", shpil_now_iso(), "today", shpil_today(), "pages", S($pages), "levels", shpil_settings("levels"), "services", S(G(shpil_a_posts_list("shpil_service"), "items")), "masters", S(G(shpil_a_posts_list("shpil_master"), "items")), "cats", M("services", S(G(shpil_a_terms("shpil_service_cat"), "items")), "products", S(G(shpil_a_terms("shpil_product_cat"), "items"))), "settings", S(G(shpil_a_settings_get(), "settings")), "counts", shpil_a_counts());
}
function shpil_block_save($master_id, $p) { $master_id = I($master_id); let $fields = null, $date = null, $a = null, $b = null, $ok = null, $clash = null;
($fields = L());
($date = Z((G($p, "date") ?? "")));
($a = shpil_hm(S((G($p, "start") ?? ""))));
($b = shpil_hm(S((G($p, "end") ?? ""))));
if (!B(shpil_is_date(S($date)))) {
($fields = W($fields)).set("date", "Выберите дату.");
}
if ((((null === $a) || (null === $b)) || (CMP($b, $a) <= 0))) {
($fields = W($fields)).set("end", "Конец должен быть позже начала.");
}
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
($clash = $wpdb.get_var($wpdb.prepare((("SELECT COUNT(*) FROM " + Z(shpil_table("bookings"))) + " WHERE master_id = %d AND date = %s AND status IN ('confirmed','pending_confirm','pending_payment') AND start_min < %d AND start_min + duration > %d"), S($master_id), S($date), S($b), S($a))));
if (B($clash)) {
return shpil_error("clash", "На это время уже есть запись. Сначала перенесите её.", 409, M("end", "Здесь уже есть запись."));
}
$wpdb.insert(shpil_table("blocks"), M("master_id", S($master_id), "date", S($date), "start_min", S($a), "end_min", S($b), "note", shpil_str(S((G($p, "note") ?? "")), 200)));
return M("id", I(P($wpdb, "insert_id")));
}
function shpil_a_block_save($req) { let $p = null;
($p = shpil_body(S($req)));
if (!B(shpil_master(I((G($p, "master_id") ?? 0))))) {
return shpil_error("invalid", "Выберите мастера.", 400, M("master_id", "Выберите мастера."));
}
return shpil_block_save(I(G($p, "master_id")), S($p));
}
function shpil_a_block_delete($req) { 
$wpdb.delete(shpil_table("blocks"), M("id", I(G($req, "id"))));
return M("deleted", true);
}
function shpil_a_order_out($o) { let $b = null;
($b = S((B(G($o, "booking_id")) ? shpil_booking(S(G($o, "booking_id"))) : null)));
return ADD(ADD(M("client", shpil_a_client_brief(S((B(G($o, "client_id")) ? shpil_client(S(G($o, "client_id"))) : null)))), shpil_order_public(S($o), "ru")), M("count", F.array_sum(F.array_column(S(G($o, "items")), "qty")), "comment", S(G($o, "comment")), "created_text", ((Z(E.fmt_date(F.substr(S(G($o, "created")), 0, 10), "ru", false)) + ", ") + F.substr(S(G($o, "created")), 11, 5)), "visit", S((B($b) ? M("id", S(G($b, "id")), "text", ((Z(E.fmt_date(S(G($b, "date")))) + ", ") + Z(E.hhmm(S(G($b, "start_min"))))), "status", S(G($b, "status")), "master", S((G(shpil_master(S(G($b, "master_id"))), "name") ?? ""))) : null)), "page_url", shpil_page_url("order", S(G($o, "lang")), M("t", shpil_token_from(S(G($o, "token_nonce")))))));
}
function shpil_a_orders($req) { let $t = null, $st = null, $where = null, $ids = null, _1;
($t = shpil_table("orders"));
($st = Z(G($req, "status")));
($where = S((["new", "ready", "completed", "cancelled"].includes($st) ? $wpdb.prepare("WHERE status = %s", S($st)) : "")));
($ids = $wpdb.get_col(("SELECT id FROM " + Z($t) + " " + Z($where) + " ORDER BY id DESC LIMIT 200")));
return M("orders", F.array_map((($id) => shpil_a_order_out(shpil_order(I($id)))), S($ids)), "counts", F.array_map("intval", F.array_column(S((B(_1 = $wpdb.get_results(("SELECT status, COUNT(*) AS n FROM " + Z($t) + " GROUP BY status"), S(C.ARRAY_A))) ? _1 : L())), "n", "status")));
}
function shpil_a_order_get($req) { let $o = null;
($o = shpil_order(I(G($req, "id"))));
return S((B($o) ? M("order", shpil_a_order_out(S($o))) : shpil_error("not_found", "Заказ не найден.", 404)));
}
function shpil_a_order_patch($req) { let $o = null, $st = null, $res = null;
($o = shpil_order(I(G($req, "id"))));
if (!B($o)) {
return shpil_error("not_found", "Заказ не найден.", 404);
}
($st = Z((G(shpil_body(S($req)), "status") ?? "")));
($res = S(((("new" === $st) && ["cancelled", "completed"].includes(G($o, "status"))) ? shpil_order_reopen(S($o)) : shpil_order_set_status(S($o), S($st)))));
return S((F.is_wp_error(S($res)) ? $res : M("order", shpil_a_order_out(S($res)))));
}
function shpil_cert_state($c) { let $chk = null;
($chk = E.cert_check(S($c), shpil_today()));
if (B(G($chk, "ok"))) {
return L("active", ((CMP(G($c, "balance"), G($c, "nominal")) < 0) ? ("Осталось " + Z(E.fmt_rub(S(G($c, "balance"))))) : "Действует"));
}
if (("refunded" === G($c, "status"))) {
return L("refunded", "Деньги вернули");
}
return S(G(M("not_paid", L("pending", "Ждёт оплаты"), "blocked", S((("used" === G($c, "status")) ? L("used", "Использован") : L("blocked", "Заблокирован"))), "empty", L("used", "Использован"), "expired", L("expired", "Срок вышел")), G($chk, "error")));
}
function shpil_cert_used($booking_id) { $booking_id = I($booking_id);
return I(F.max(0, I($wpdb.get_var($wpdb.prepare((("SELECT SUM(IF(type = 'redeem', amount, -amount)) FROM " + Z(shpil_table("cert_ops"))) + " WHERE booking_id = %d AND type IN ('redeem','return')"), S($booking_id))))));
}
function shpil_a_cert_out($c) { let $state = null, $text = null, $service = null, _1;
(_1 = shpil_cert_state(S($c)), $state = S(G(_1, 0)), $text = S(G(_1, 1)), _1);
($service = S((B(G($c, "service_id")) ? (G(F.array_column(shpil_services(), "title", "id"), G($c, "service_id")) ?? "") : "")));
return M("id", S(G($c, "id")), "code", S(G($c, "code")), "kind", S(G($c, "kind")), "service", S($service), "nominal", S(G($c, "nominal")), "nominal_text", E.fmt_rub(S(G($c, "nominal"))), "balance", S(G($c, "balance")), "balance_text", E.fmt_rub(S(G($c, "balance"))), "valid_till", S(G($c, "valid_till")), "valid_text", shpil_date_full(S(G($c, "valid_till"))), "state", S($state), "state_text", S($text), "format", S(G($c, "format")), "buyer", ADD(M("phone_text", E.fmt_phone(S((G(G($c, "buyer"), "phone") ?? "")))), S(G($c, "buyer"))), "recipient", S(G($c, "recipient")), "created_text", E.fmt_date(F.substr(S(G($c, "created")), 0, 10), "ru", false), "print_url", shpil_page_url("cert", S(G($c, "lang")), M("t", shpil_token_from(S(G($c, "token_nonce"))))));
}
function shpil_a_certs($req) { let $q = null, $t = null, $d = null, $like = null, $rows = null;
($q = shpil_str(S((G($req, "q") ?? "")), 60));
($t = shpil_table("certs"));
($d = F.preg_replace("/\\D/", "", S($q)));
($like = (("%" + Z($wpdb.esc_like(S(((F.strlen(S($d)) >= 5) ? ((F.substr(S($d), 0, 4) + "-") + F.substr(S($d), 4, 4)) : (("" !== $d) ? $d : $q)))))) + "%"));
($rows = $wpdb.get_results(((("SELECT * FROM " + Z($t)) + Z((("" !== $q) ? $wpdb.prepare(" WHERE code LIKE %s OR buyer LIKE %s OR recipient LIKE %s", S($like), (("%" + Z($wpdb.esc_like(S($q)))) + "%"), (("%" + Z($wpdb.esc_like(S($q)))) + "%")) : ""))) + " ORDER BY id DESC LIMIT 200"), S(C.ARRAY_A)));
return M("certificates", F.array_map((($r) => shpil_a_cert_out(shpil_cert_row(S($r)))), S((B($rows) ? $rows : L()))));
}
function shpil_a_cert_full($id) { $id = I($id); let $c = null, $names = null, $ops = null;
($c = shpil_cert(S($id)));
if (!B($c)) {
return shpil_error("not_found", "Сертификат не найден.", 404);
}
($names = M("activate", "Оплачен", "redeem", "Списали", "return", "Вернули на сертификат", "block", "Заблокировали", "unblock", "Разблокировали", "refund", "Вернули деньги"));
($ops = $wpdb.get_results($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("cert_ops"))) + " WHERE cert_id = %d ORDER BY id DESC"), S($id)), S(C.ARRAY_A)));
return M("certificate", ADD(shpil_a_cert_out(S($c)), M("ops", F.array_map((($o) => M("at", ((Z(E.fmt_date(F.substr(S(G($o, "created")), 0, 10), "ru", false)) + ", ") + F.substr(S(G($o, "created")), 11, 5)), "text", S((G($names, G($o, "type")) ?? G($o, "type"))), "amount_text", S(((I(G($o, "amount"))) !== 0 ? E.fmt_rub(I(G($o, "amount"))) : "")), "booking", I(G($o, "booking_id")), "note", S(G($o, "note")), "who", S((B(G($o, "user_id")) ? (P(F.get_userdata(I(G($o, "user_id"))), "display_name") ?? "") : "Сайт")))), S((B($ops) ? $ops : L()))))));
}
function shpil_a_cert_get($req) { 
return shpil_a_cert_full(I(G($req, "id")));
}
function shpil_a_cert_create($req) { let $p = null, $cfg = null, $nominal = null, $phone = null, $email = null, $fields = null, $ok = null, $c = null, _1;
($p = shpil_body(S($req)));
($cfg = shpil_settings("certs"));
($nominal = I((G($p, "amount") ?? 0)));
($phone = E.norm_phone(S((G($p, "buyer_phone") ?? ""))));
($email = F.sanitize_email(Z((G($p, "buyer_email") ?? ""))));
($fields = L());
if (((CMP($nominal, G($cfg, "min")) < 0) || (CMP($nominal, G($cfg, "max")) > 0))) {
($fields = W($fields)).set("amount", (((("Сумма — от " + Z(E.fmt_rub(S(G($cfg, "min"))))) + " до ") + Z(E.fmt_rub(S(G($cfg, "max"))))) + "."));
}
if ((("" !== F.trim(Z((G($p, "buyer_phone") ?? "")))) && !B($phone))) {
($fields = W($fields)).set("buyer_phone", "Нужен номер: +7 и 10 цифр.");
}
if ((("" !== F.trim(Z((G($p, "buyer_email") ?? "")))) && !B(F.is_email(S($email))))) {
($fields = W($fields)).set("buyer_email", "Проверьте почту: похоже на опечатку.");
}
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
(_1 = shpil_cert_create(M("kind", "amount", "nominal", S($nominal), "buyer", M("name", shpil_str(S((G($p, "buyer_name") ?? "")), 60), "phone", S($phone), "email", S($email)), "recipient", M("name", shpil_str(S((G($p, "to") ?? "")), 40), "from", shpil_str(S((G($p, "from") ?? "")), 40), "message", shpil_str(S((G($p, "message") ?? "")), 200)), "format", "envelope", "lang", "ru")), $c = S(G(_1, 0)), _1);
if ((!!B(G($p, "paid")) && B(shpil_cert_activate(S(G($c, "id")))))) {
shpil_notify_cert(shpil_cert(S(G($c, "id"))));
}
return new X.WP_REST_Response(shpil_a_cert_full(S(G($c, "id"))), 201);
}
function shpil_a_cert_op($req) { let $c = null, $p = null, $amt = null, $bad = null, $set = null, $res = null;
($c = shpil_cert(I(G($req, "id"))));
if (!B($c)) {
return shpil_error("not_found", "Сертификат не найден.", 404);
}
($p = shpil_body(S($req)));
($amt = I((G($p, "amount") ?? 0)));
($bad = (($msg) => { $msg = Z($msg);
return shpil_error("invalid", S($msg), 400, M("amount", S($msg)));
}));
($set = (($row) => $wpdb.update(shpil_table("certs"), ADD(S($row), M("updated", shpil_mysql_now())), M("id", S(G($c, "id"))))));
switch (G($req, "op")) {
case "activate":
if (B(shpil_cert_activate(S(G($c, "id"))))) {
shpil_notify_cert(shpil_cert(S(G($c, "id"))));
}
break;
case "redeem":
if (((CMP($amt, 1) < 0) || (CMP($amt, G($c, "balance")) > 0))) {
return CB($bad)(((CMP($amt, 1) < 0) ? "Сколько списать?" : (("На сертификате осталось " + Z(E.fmt_rub(S(G($c, "balance"))))) + ".")));
}
($res = shpil_cert_redeem(S(G($c, "id")), S($amt)));
if (F.is_wp_error(S($res))) {
return S($res);
}
break;
case "return":
if (((CMP($amt, 1) < 0) || (CMP($amt, (N(G($c, "nominal")) - N(G($c, "balance")))) > 0))) {
return CB($bad)(((CMP($amt, 1) < 0) ? "Сколько вернуть?" : (("Списали всего " + Z(E.fmt_rub((N(G($c, "nominal")) - N(G($c, "balance")))))) + ".")));
}
shpil_cert_return(S(G($c, "id")), S($amt), null, shpil_str(S((G($p, "note") ?? "")), 200));
break;
case "block":
CB($set)(M("status", "blocked"));
shpil_cert_op(S(G($c, "id")), "block", 0, null, shpil_str(S((G($p, "note") ?? "")), 200));
break;
case "unblock":
if (("blocked" === G($c, "status"))) {
CB($set)(M("status", "active"));
shpil_cert_op(S(G($c, "id")), "unblock", 0);
}
break;
case "refund":
CB($set)(M("status", "refunded", "balance", 0));
shpil_cert_op(S(G($c, "id")), "refund", S(G($c, "balance")), null, shpil_str(S((G($p, "note") ?? "")), 200));
break;
}
return shpil_a_cert_full(S(G($c, "id")));
}
function shpil_a_promos() { let $uses = null, _1;
($uses = F.array_column(S((B(_1 = $wpdb.get_results((("SELECT promo_id, COUNT(*) AS n FROM " + Z(shpil_table("promo_uses"))) + " GROUP BY promo_id"), S(C.ARRAY_A))) ? _1 : L())), "n", "promo_id"));
return M("promos", F.array_map((($p) => ADD(S($p), M("uses", I((G($uses, G($p, "id")) ?? 0)), "where", shpil_promo_rules_text(S($p))))), shpil_promos_all()));
}
function shpil_promo_rules_text($p) { let $out = null, $days = null, $when = null, $w = null;
($out = L(((("percent" === (G($p, "type") ?? "")) ? (("−" + Z(I(G($p, "value")))) + "%") : ("−" + Z(E.fmt_rub(I(G($p, "value")))))) + Z(G(M("services", " на услуги", "products", " на товары", "all", " на всё"), (G($p, "applies_to") ?? "all"))))));
($days = M(1, "пн", NX, "вт", NX, "ср", NX, "чт", NX, "пт", NX, "сб", NX, "вс"));
if (!!B(G($p, "first_visit_only"))) {
($out = W($out)).push("только первое посещение");
}
if (!!B(G($p, "min_amount"))) {
($out = W($out)).push(("от " + Z(E.fmt_rub(I(G($p, "min_amount"))))));
}
($when = "");
if (!!B(G($p, "weekdays"))) {
($w = S(G($p, "weekdays")));
($w = F.sort($w), true);
($when = (((F.count(S($w)) > 2) && ID($w, F.range(S(G($w, 0)), F.end(S($w))))) ? ((Z(G($days, G($w, 0))) + "–") + Z(G($days, F.end(S($w))))) : F.implode(", ", F.array_map((($d) => S(G($days, $d))), S($w)))));
}
if ((G($p, "time_from") != null && G($p, "time_to") != null)) {
($when = Z($when) + ((((B($when) ? " " : "") + Z(E.hhmm(S(G($p, "time_from"))))) + "–") + Z(E.hhmm(S(G($p, "time_to"))))));
}
if (B($when)) {
($out = W($out)).push(S($when));
}
if ((!!B(G($p, "valid_from")) || !!B(G($p, "valid_to")))) {
($out = W($out)).push(F.trim(((!!B(G($p, "valid_from")) ? ("с " + Z(E.fmt_date(S(G($p, "valid_from")), "ru", false))) : "") + (!!B(G($p, "valid_to")) ? (" по " + Z(E.fmt_date(S(G($p, "valid_to")), "ru", false))) : ""))));
}
if (!!B(G($p, "max_uses_per_phone"))) {
($out = W($out)).push(((1 === I(G($p, "max_uses_per_phone"))) ? "один раз на клиента" : (("до " + Z(I(G($p, "max_uses_per_phone")))) + " раз на клиента")));
}
if (!!B(G($p, "max_uses_total"))) {
($out = W($out)).push(("всего " + Z(I(G($p, "max_uses_total")))));
}
return Z(F.implode(" · ", S($out)));
}
function shpil_a_promo_save($req) { let $p = null, $id = null, $fields = null, $code = null, $type = null, $v = null, $num = null, $same = null, $k = null, $ok = null, $clean = null, $days = null;
($p = shpil_body(S($req)));
($id = I((G($req, "id") ?? 0)));
($fields = L());
($code = E.promo_key(S((G($p, "code") ?? ""))));
($type = S((["percent", "fixed"].includes((G($p, "type") ?? "")) ? G($p, "type") : "")));
($v = I((G($p, "value") ?? 0)));
($num = (($k) => S((((G($p, $k) != null) && ("" !== G($p, $k))) ? I(G($p, $k)) : null))));
if (!B(F.preg_match("/^[\\p{L}\\d-]{3,40}$/u", S($code)))) {
($fields = W($fields)).set("code", (("" === $code) ? "Придумайте код, например ЗНАКОМСТВО." : "От 3 до 40 букв и цифр, без пробелов."));
} else {
($same = shpil_promo_by_code(S($code)));
if ((B($same) && !ID(G($same, "id"), $id))) {
($fields = W($fields)).set("code", "Такой код уже есть.");
}
}
if (!B($type)) {
($fields = W($fields)).set("type", "Выберите: проценты или рубли.");
}
if (((CMP($v, 1) < 0) || (("percent" === $type) && (CMP($v, 90) > 0)))) {
($fields = W($fields)).set("value", (("percent" === $type) ? "От 1 до 90 %." : "Больше нуля."));
}
for (const e102 of VALS(L("valid_from", "valid_to"))) {
$k = S(e102);
if ((!!B(G($p, $k)) && !B(shpil_is_date(S(G($p, $k)))))) {
($fields = W($fields)).set($k, "Проверьте дату.");
}
}
if ((((!B($fields) && !!B(G($p, "valid_from"))) && !!B(G($p, "valid_to"))) && (F.strcmp(S(G($p, "valid_from")), S(G($p, "valid_to"))) > 0))) {
($fields = W($fields)).set("valid_to", "Конец раньше начала.");
}
if ((((null !== CB($num)("time_from")) && (null !== CB($num)("time_to"))) && (CMP(CB($num)("time_from"), CB($num)("time_to")) >= 0))) {
($fields = W($fields)).set("time_to", "Конец раньше начала.");
}
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
($clean = M("id", S($id), "code", S($code), "active", !!B(G($p, "active")), "type", S($type), "value", S($v), "applies_to", S((["services", "products", "all"].includes((G($p, "applies_to") ?? "")) ? G($p, "applies_to") : "all")), "text_ru", shpil_str(S((G($p, "text_ru") ?? "")), 300), "text_en", shpil_str(S((G($p, "text_en") ?? "")), 300), "sort", I((G($p, "sort") ?? 0))));
for (const e103 of VALS(L("min_amount", "max_uses_total", "max_uses_per_phone", "time_from", "time_to"))) {
$k = S(e103);
if (B(CB($num)(S($k)))) {
($clean = W($clean)).set($k, CB($num)(S($k)));
}
}
for (const e104 of VALS(L("valid_from", "valid_to"))) {
$k = S(e104);
if (!!B(G($p, $k))) {
($clean = W($clean)).set($k, Z(G($p, $k)));
}
}
if ((G($clean, "time_to") != null)) {
($clean = W($clean)).upd("time_from", (o_) => o_ ?? 0);
} else {
($clean = W($clean)).unset("time_from");
}
($days = F.array_values(F.array_filter(F.array_map("intval", AR(S((G($p, "weekdays") ?? L())))), (($d) => ((CMP($d, 1) >= 0) && (CMP($d, 7) <= 0))))));
if ((B($days) && (F.count(S($days)) < 7))) {
($clean = W($clean)).set("weekdays", S($days));
}
if (!!B(G($p, "first_visit_only"))) {
($clean = W($clean)).set("first_visit_only", true);
}
shpil_promo_save(S($clean));
return M("promo", S(G(F.array_column(S(G(shpil_a_promos(), "promos")), null, "code"), $code)));
}
function shpil_a_promo_toggle($req) { 
$wpdb.update(shpil_table("promos"), M("active", (!B(G(shpil_body(S($req)), "active")) ? 0 : 1), "updated", shpil_mysql_now()), M("id", I(G($req, "id"))));
return shpil_a_promos();
}
function shpil_a_promo_delete($req) { 
$wpdb.delete(shpil_table("promos"), M("id", I(G($req, "id"))));
$wpdb.delete(shpil_table("promo_uses"), M("promo_id", I(G($req, "id"))));
return M("deleted", true);
}
function shpil_a_client_out($c) { 
return ADD(shpil_a_client_brief(S($c)), M("late_cancels", I(G($c, "late_cancels")), "require_prepay", B(G($c, "require_prepay")), "since", ((Z(E.fmt_date(F.substr(S(G($c, "created")), 0, 10), "ru", false)) + " ") + F.substr(S(G($c, "created")), 0, 4))));
}
function shpil_a_clients($req) { let $q = null, $where = null, $digits = null, $like = null, $t = null, $b = null, $limit = null, $rows = null, _1;
($q = shpil_str(S((G($req, "q") ?? "")), 60));
($where = "1=1");
if (("" !== $q)) {
($digits = F.preg_replace("/^[78](?=\\d{3,})/", "", F.preg_replace("/\\D/", "", S($q))));
($like = (("%" + Z($wpdb.esc_like(S($q)))) + "%"));
($where = $wpdb.prepare("(name LIKE %s OR email LIKE %s OR phone LIKE %s)", S($like), S($like), ((F.strlen(S($digits)) >= 3) ? (("%" + Z($digits)) + "%") : "-")));
}
($t = shpil_table("clients"));
($b = shpil_table("bookings"));
($limit = F.min(200, F.max(1, I((B(_1 = G($req, "limit")) ? _1 : 100)))));
($rows = $wpdb.get_results(("SELECT c.*, (SELECT MAX(date) FROM " + Z($b) + " b WHERE b.client_id = c.id AND b.status = 'completed') AS last_visit FROM " + Z($t) + " c WHERE " + Z($where) + " AND anonymized = 0 ORDER BY updated DESC LIMIT " + Z($limit)), S(C.ARRAY_A)));
return M("clients", F.array_map((($c) => ADD(shpil_a_client_out(S($c)), M("last_visit", S((B(G($c, "last_visit")) ? E.fmt_date(S(G($c, "last_visit")), "ru", false) : ""))))), S((B($rows) ? $rows : L()))), "total", I($wpdb.get_var(("SELECT COUNT(*) FROM " + Z($t) + " WHERE anonymized = 0"))));
}
function shpil_a_client_get($req) { let $c = null, $ids = null, $ord = null;
($c = shpil_client(I(G($req, "id"))));
if ((!B($c) || B(G($c, "anonymized")))) {
return shpil_error("not_found", "Клиент не найден.", 404);
}
($ids = $wpdb.get_col($wpdb.prepare((("SELECT id FROM " + Z(shpil_table("bookings"))) + " WHERE client_id = %d ORDER BY date DESC, start_min DESC LIMIT 50"), S(G($c, "id")))));
($ord = $wpdb.get_col($wpdb.prepare((("SELECT id FROM " + Z(shpil_table("orders"))) + " WHERE client_id = %d ORDER BY id DESC LIMIT 20"), S(G($c, "id")))));
return M("client", shpil_a_client_out(S($c)), "bookings", F.array_map((($id) => shpil_a_booking_row(shpil_booking(I($id)))), S($ids)), "orders", F.array_map((($id) => shpil_a_order_out(shpil_order(I($id)))), S($ord)));
}
function shpil_a_client_patch($req) { let $c = null, $p = null, $upd = null, $fields = null, $k = null, $max = null, $ph = null, $ok = null;
($c = shpil_client(I(G($req, "id"))));
if (!B($c)) {
return shpil_error("not_found", "Клиент не найден.", 404);
}
($p = shpil_body(S($req)));
($upd = M("updated", shpil_mysql_now()));
($fields = L());
for (const e105 of IT(M("name", 80, "note", 1000))) {
$k = e105[0]; $max = S(e105[1]);
if ((G($p, $k) != null)) {
($upd = W($upd)).set($k, S((("note" === $k) ? F.mb_substr(F.trim(F.sanitize_textarea_field(Z(G($p, $k)))), 0, S($max)) : shpil_str(S(G($p, $k)), S($max)))));
}
}
if ((G($p, "email") != null)) {
($upd = W($upd)).set("email", F.sanitize_email(Z(G($p, "email"))));
if ((("" !== F.trim(Z(G($p, "email")))) && !B(F.is_email(S(G($p, "email")))))) {
($fields = W($fields)).set("email", "Проверьте почту: похоже на опечатку.");
}
}
if ((G($p, "phone") != null)) {
($ph = E.norm_phone(S(G($p, "phone"))));
if (!B($ph)) {
($fields = W($fields)).set("phone", "Нужен номер: +7 и 10 цифр.");
} else if ((!ID($ph, G($c, "phone")) && B(shpil_client_by_phone(S($ph))))) {
($fields = W($fields)).set("phone", "Клиент с таким номером уже есть.");
} else {
($upd = W($upd)).set("phone", S($ph));
}
}
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
if ((G($p, "require_prepay") != null)) {
($upd = W($upd)).set("require_prepay", (!B(G($p, "require_prepay")) ? 0 : 1));
}
for (const e106 of VALS(L("no_shows", "late_cancels"))) {
$k = S(e106);
if ((G($p, $k) != null)) {
($upd = W($upd)).set($k, F.max(0, I(G($p, $k))));
}
}
$wpdb.update(shpil_table("clients"), S($upd), M("id", S(G($c, "id"))));
return M("client", shpil_a_client_out(shpil_client(I(G($c, "id")))));
}
function shpil_a_client_forget($req) { let $c = null, $n = null, $o = null;
($c = shpil_client(I(G($req, "id"))));
if (!B($c)) {
return shpil_error("not_found", "Клиент не найден.", 404);
}
($n = I($wpdb.get_var($wpdb.prepare((("SELECT COUNT(*) FROM " + Z(shpil_table("bookings"))) + " WHERE client_id = %d AND date >= %s AND status IN ('confirmed','pending_confirm','pending_payment')"), S(G($c, "id")), shpil_today()))));
($o = I($wpdb.get_var($wpdb.prepare((("SELECT COUNT(*) FROM " + Z(shpil_table("orders"))) + " WHERE client_id = %d AND status IN ('new','ready')"), S(G($c, "id"))))));
if ((B($n) || B($o))) {
return shpil_error("busy_client", (("Сначала закройте " + F.implode(" и ", F.array_filter(L((B($n) ? ("будущие записи (" + Z($n) + ")") : ""), (B($o) ? ("заказы (" + Z($o) + ")") : ""))))) + " этого клиента."), 409);
}
shpil_client_forget(I(G($c, "id")));
return M("deleted", true);
}
function shpil_a_request_out($r) { 
return M("id", I(G($r, "id")), "kind", S(G($r, "kind")), "kind_text", S((G(M("callback", "Просит перезвонить", "dayoff", "Просит выходной"), G($r, "kind")) ?? "Вопрос")), "name", S(G($r, "name")), "phone", E.fmt_phone(S(G($r, "phone"))), "phone_raw", S(G($r, "phone")), "email", S(G($r, "email")), "message", S(G($r, "message")), "done", ("new" !== G($r, "status")), "at", ((Z(E.fmt_date(F.substr(S(G($r, "created")), 0, 10), "ru", false)) + ", ") + F.substr(S(G($r, "created")), 11, 5)));
}
function shpil_a_requests() { let _1;
return M("requests", F.array_map("shpil_a_request_out", S((B(_1 = $wpdb.get_results((("SELECT * FROM " + Z(shpil_table("requests"))) + " ORDER BY (status = 'new') DESC, id DESC LIMIT 200"), S(C.ARRAY_A))) ? _1 : L()))));
}
function shpil_a_request_patch($req) { let $t = null, $r = null, $p = null, $note = null, $d = null, $ok = null;
($t = shpil_table("requests"));
($r = $wpdb.get_row($wpdb.prepare(("SELECT * FROM " + Z($t) + " WHERE id = %d"), I(G($req, "id"))), S(C.ARRAY_A)));
if (!B($r)) {
return shpil_error("not_found", "Уже удалено.", 404);
}
($p = shpil_body(S($req)));
($note = "");
if ((("dayoff" === G($r, "kind")) && (G($p, "allow") != null))) {
($d = shpil_unjson(S(G($r, "data"))));
if (!!B(G($p, "allow"))) {
($ok = shpil_exception_set("master", I(G($d, "master_id")), M("kind", (ID(G($d, "from"), G($d, "to")) ? "off" : "vacation"), "from", S(G($d, "from")), "to", S(G($d, "to")), "note", S((G($d, "note") ?? "")))));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
($note = shpil_outside_text(shpil_bookings_outside(I(G($d, "master_id")))));
}
shpil_notify_dayoff(S($d), !!B(G($p, "allow")));
($p = W($p)).set("done", true);
}
$wpdb.update(S($t), M("status", (!B(G($p, "done")) ? "new" : "done")), M("id", I(G($r, "id"))));
return ADD(shpil_a_requests(), M("note", S($note)));
}
function shpil_post_fields($type) { $type = Z($type); let $common = null;
($common = M("title_en", "str", "online", "bool"));
return S(G(M("shpil_service", ADD(S($common), M("duration", "int", "prices", "prices", "desc_ru", "text", "desc_en", "text", "popular", "bool")), "shpil_master", ADD(S($common), M("level", "level", "services", "ids", "bio_ru", "text", "bio_en", "text", "since", "int", "name_dat", "str")), "shpil_product", M("title_en", "str", "price", "int", "stock", "int", "volume", "str", "short_ru", "text", "short_en", "text", "how_ru", "text", "how_en", "text", "ingredients_ru", "text", "ingredients_en", "text", "volume_en", "str", "maker", "str", "maker_en", "str", "country", "str", "country_en", "str", "shelf_life", "str", "shelf_life_en", "str", "related", "ids", "popular", "int")), $type));
}
function shpil_a_post_out($type, $p) { $type = Z($type); let $d = null, $k = null, $kind = null, _1;
($d = S((("shpil_service" === $type) ? shpil_service_data(S($p)) : (("shpil_master" === $type) ? shpil_master_data(S($p)) : shpil_product_data(S($p), "ru", true)))));
for (const e109 of IT(shpil_post_fields(S($type)))) {
$k = e109[0]; $kind = S(e109[1]);
if (!F.array_key_exists(S($k), S($d))) {
($d = W($d)).set($k, S((["ids", "prices"].includes($kind) ? shpil_meta_json(S(P($p, "ID")), S($k), L()) : shpil_meta(S(P($p, "ID")), S($k), ""))));
}
}
($d = W($d)).set("title", S(P($p, "post_title")));
($d = W($d)).set("status", S(P($p, "post_status")));
($d = W($d)).set("thumbnail", I(F.get_post_thumbnail_id(S(P($p, "ID")))));
(_1 = (B(G($d, "thumbnail")) ? Z(F.wp_get_attachment_image_url(S(G($d, "thumbnail")), "medium_large")) : ""), ($d = W($d)).set("thumb", _1));
if (("shpil_master" === $type)) {
($d = W($d)).set("schedule_text", shpil_schedule_text(shpil_schedule_get(S(P($p, "ID")))));
($d = W($d)).set("access", shpil_a_access(S(P($p, "ID"))));
}
return S($d);
}
function shpil_a_posts_list($type) { $type = Z($type);
return M("items", F.array_map((($p) => shpil_a_post_out(S($type), S($p))), shpil_posts(S($type), M("post_status", L("publish", "draft")))));
}
function shpil_a_post_find($type, $id) { $type = Z($type); $id = I($id); let $p = null;
($p = F.get_post(S($id)));
return S(((B($p) && ID($type, P($p, "post_type"))) ? $p : shpil_error("not_found", "Не найдено: возможно, уже удалили.", 404)));
}
function shpil_a_post_get($type, $id) { $type = Z($type); $id = I($id); let $p = null;
($p = shpil_a_post_find(S($type), S($id)));
return S((F.is_wp_error(S($p)) ? $p : M("item", shpil_a_post_out(S($type), S($p)))));
}
function shpil_a_post_meta($type, $p) { $type = Z($type); let $meta = null, $fields = null, $k = null, $kind = null, $v = null, $pr = null, $lv = null, $x = null;
($meta = L());
($fields = L());
for (const e110 of IT(shpil_post_fields(S($type)))) {
$k = e110[0]; $kind = S(e110[1]);
if (!F.array_key_exists(S($k), S($p))) {
continue;
}
($v = S(G($p, $k)));
if (("int" === $kind)) {
if (((("" !== $v) && (null !== $v)) && ((!F.is_numeric(S($v)) || (I($v) < 0)) || (I($v) > 10000000)))) {
($fields = W($fields)).set($k, "Нужно целое число, не меньше нуля.");
}
($meta = W($meta)).set($k, I($v));
} else if (("bool" === $kind)) {
($meta = W($meta)).set($k, (!B($v) ? "0" : "1"));
} else if (("text" === $kind)) {
($meta = W($meta)).set($k, F.mb_substr(F.trim(F.sanitize_textarea_field(Z($v))), 0, 3000));
} else if (("level" === $kind)) {
($meta = W($meta)).set($k, S(((G(shpil_settings("levels"), $v) != null) ? $v : "barber")));
} else if (("ids" === $kind)) {
($meta = W($meta)).set($k, F.array_values(F.array_unique(F.array_filter(F.array_map("intval", AR(S($v)))))));
} else if (("prices" === $kind)) {
($pr = L());
for (const e111 of VALS(F.array_keys(shpil_settings("levels")))) {
$lv = S(e111);
($x = S((G($v, $lv) ?? null)));
($pr = W($pr)).set($lv, S(((("" === $x) || (null === $x)) ? null : I($x))));
if (((null !== G($pr, $lv)) && ((CMP(G($pr, $lv), 0) <= 0) || !F.is_numeric(S($x))))) {
($fields = W($fields)).set(("prices." + Z($lv)), "Больше нуля или пусто.");
}
}
if (!B(F.array_filter(S($pr), (($x) => (null !== $x))))) {
($fields = W($fields)).set("prices", "Укажите цену хотя бы для одного уровня мастера.");
}
($meta = W($meta)).set($k, S($pr));
} else {
($meta = W($meta)).set($k, shpil_str(S($v), 200));
}
}
return L(S($meta), S($fields));
}
function shpil_a_post_save($type, $req, $id = 0) { $type = Z($type); $id = I($id); let $p = null, $part = null, $cur = null, $meta = null, $fields = null, $has = null, $title = null, $draft = null, $cat = null, $tax = null, $ok = null, $post = null, $res = null, $k = null, $v = null, _1;
($p = shpil_body(S($req)));
($part = ("PATCH" === $req.get_method()));
($cur = S((B($id) ? shpil_a_post_find(S($type), S($id)) : null)));
if (F.is_wp_error(S($cur))) {
return S($cur);
}
(_1 = shpil_a_post_meta(S($type), S($p)), $meta = S(G(_1, 0)), $fields = S(G(_1, 1)), _1);
($has = (($k) => { $k = Z($k);  return B((!B($part) || F.array_key_exists(S($k), S($p)))); }));
($title = shpil_str(S((G($p, "title") ?? "")), 120));
($draft = ("draft" === (G($p, "status") ?? (B($cur) ? P($cur, "post_status") : ""))));
($cat = I((G($p, "cat") ?? 0)));
($tax = S((G(M("shpil_service", "shpil_service_cat", "shpil_product", "shpil_product_cat"), $type) ?? "")));
if ((B(CB($has)("title")) && ("" === $title))) {
($fields = W($fields)).set("title", (("shpil_master" === $type) ? "Напишите имя мастера." : "Напишите название."));
}
if (((B($tax) && B(CB($has)("cat"))) && !B(F.term_exists(S($cat), S($tax))))) {
($fields = W($fields)).set("cat", "Выберите раздел: без него в списке на сайте не видно.");
}
if (((("shpil_service" === $type) && B(CB($has)("duration"))) && (((CMP((G($meta, "duration") ?? 0), 15) < 0) || (CMP((G($meta, "duration") ?? 0), 480) > 0)) || (0 !== MOD(N((G($meta, "duration") ?? 0)), 15))))) {
($fields = W($fields)).set("duration", "Длительность от 15 минут, кратно 15.");
}
if (((("shpil_service" === $type) && B(CB($has)("prices"))) && !(G($meta, "prices") != null))) {
($fields = W($fields)).set("prices", "Укажите цену хотя бы для одного уровня мастера.");
}
if ((((("shpil_master" === $type) && !B($draft)) && (B(CB($has)("services")) || B(CB($has)("status")))) && !B((G($meta, "services") ?? shpil_meta_json(S($id), "services", L()))))) {
($fields = W($fields)).set("services", "Отметьте хотя бы одну услугу, иначе к мастеру нельзя записаться.");
}
if (((("shpil_master" === $type) && !!B(G($meta, "since"))) && ((CMP(G($meta, "since"), 1960) < 0) || (CMP(G($meta, "since"), I(shpil_now().format("Y"))) > 0)))) {
($fields = W($fields)).set("since", "Год, например 2015.");
}
if ((((("shpil_product" === $type) && B(CB($has)("price"))) && (CMP((G($meta, "price") ?? 0), 1) < 0)) && !B(G($fields, "price")))) {
($fields = W($fields)).set("price", "Напишите цену.");
}
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
($post = ADD(ADD(M("post_type", S($type)), S((B(CB($has)("title")) ? M("post_title", S($title)) : L()))), S((B(CB($has)("status")) ? M("post_status", (B($draft) ? "draft" : "publish")) : L()))));
if (B($cur)) {
($res = S(((F.count(S($post)) > 1) ? F.wp_update_post(F.wp_slash(ADD(M("ID", S($id)), S($post))), true) : $id)));
} else {
($res = F.wp_insert_post(F.wp_slash(ADD(S($post), M("post_name", shpil_slug(S($title)), "menu_order", (10 * (1 + F.count(shpil_posts(S($type), M("post_status", L("publish", "draft"))))))))), true));
}
if (F.is_wp_error(S($res))) {
return shpil_error("db", "Не удалось сохранить. Попробуйте ещё раз.", 500);
}
($id = I($res));
for (const e112 of IT($meta)) {
$k = e112[0]; $v = S(e112[1]);
shpil_meta_set(S($id), S($k), S($v));
}
if ((("shpil_product" === $type) && ("" === F.get_post_meta(S($id), "_shpil_stock", true)))) {
shpil_meta_set(S($id), "stock", 0);
}
if (((("shpil_product" === $type) && !!B(G($p, "stock_add"))) && !(G($meta, "stock") != null))) {
$wpdb.query($wpdb.prepare(("UPDATE " + Z(P($wpdb, "postmeta")) + " SET meta_value = GREATEST( 0, CAST( meta_value AS SIGNED ) + %d ) WHERE post_id = %d AND meta_key = '_shpil_stock'"), I(G($p, "stock_add")), S($id)));
F.wp_cache_delete(S($id), "post_meta");
}
if (F.array_key_exists("thumbnail", S($p))) {
(B(G($p, "thumbnail")) ? F.set_post_thumbnail(S($id), I(G($p, "thumbnail"))) : F.delete_post_thumbnail(S($id)));
}
if ((B($tax) && B(CB($has)("cat")))) {
F.wp_set_object_terms(S($id), L(S($cat)), S($tax));
}
return M("item", shpil_a_post_out(S($type), F.get_post(S($id))));
}
function shpil_slug($title) { $title = Z($title); let $t = null;
($t = M("а", "a", "б", "b", "в", "v", "г", "g", "д", "d", "е", "e", "ё", "e", "ж", "zh", "з", "z", "и", "i", "й", "j", "к", "k", "л", "l", "м", "m", "н", "n", "о", "o", "п", "p", "р", "r", "с", "s", "т", "t", "у", "u", "ф", "f", "х", "h", "ц", "c", "ч", "ch", "ш", "sh", "щ", "sch", "ъ", "", "ы", "y", "ь", "", "э", "e", "ю", "yu", "я", "ya"));
return Z(F.sanitize_title(F.strtr(F.mb_strtolower(S($title)), S($t))));
}
function shpil_a_post_delete($type, $id) { $type = Z($type); $id = I($id); let $p = null, $future = null;
($p = shpil_a_post_find(S($type), S($id)));
if (F.is_wp_error(S($p))) {
return S($p);
}
if (("shpil_master" === $type)) {
($future = I($wpdb.get_var($wpdb.prepare((("SELECT COUNT(*) FROM " + Z(shpil_table("bookings"))) + " WHERE master_id = %d AND date >= %s AND status IN ('confirmed','pending_confirm','pending_payment')"), S($id), shpil_today()))));
if (B($future)) {
return shpil_error("has_bookings", ("У мастера есть будущие записи: " + Z($future) + ". Сначала перенесите их к другому мастеру."), 409);
}
}
F.wp_trash_post(S($id));
return M("deleted", true);
}
function shpil_a_post_restore($type, $id) { $type = Z($type); $id = I($id); let $p = null, $was = null;
($p = shpil_a_post_find(S($type), S($id)));
if (F.is_wp_error(S($p))) {
return S($p);
}
($was = (($new, $pid, $prev) => S((B($prev) ? $prev : $new))));
F.add_filter("wp_untrash_post_status", S($was), 10, 3);
F.wp_untrash_post(S($id));
F.remove_filter("wp_untrash_post_status", S($was), 10);
return M("item", shpil_a_post_out(S($type), F.get_post(S($id))));
}
function shpil_a_terms($tax) { $tax = Z($tax); let $out = null, $t = null, _1;
($out = L());
for (const e113 of VALS((B(_1 = F.get_terms(M("taxonomy", S($tax), "hide_empty", false))) ? _1 : L()))) {
$t = S(e113);
if (($t instanceof X.WP_Term)) {
($out = W($out)).push(M("id", S(P($t, "term_id")), "title", S(P($t, "name")), "slug", S(P($t, "slug")), "title_en", Z(F.get_term_meta(S(P($t, "term_id")), "title_en", true)), "order", I(F.get_term_meta(S(P($t, "term_id")), "order", true))));
}
}
($out = F.usort($out, (($a, $b) => {  let _1; return (B(_1 = CMP(G($a, "order"), G($b, "order"))) ? _1 : CMP(G($a, "id"), G($b, "id"))); })), true);
return M("items", S($out));
}
function shpil_a_term_save($tax, $req, $id = 0) { $tax = Z($tax); $id = I($id); let $p = null, $title = null, $res = null, $tid = null;
($p = shpil_body(S($req)));
($title = shpil_str(S((G($p, "title") ?? "")), 60));
if (("" === $title)) {
return shpil_error("invalid", "Напишите название раздела.", 400, M("title", "Напишите название раздела."));
}
($res = S((B($id) ? F.wp_update_term(S($id), S($tax), F.wp_slash(M("name", S($title)))) : F.wp_insert_term(F.wp_slash(S($title)), S($tax), M("slug", shpil_slug(S($title)))))));
if (F.is_wp_error(S($res))) {
return shpil_error("invalid", "Такой раздел уже есть.", 400, M("title", "Такой раздел уже есть."));
}
($tid = I(G($res, "term_id")));
F.update_term_meta(S($tid), "title_en", shpil_str(S((G($p, "title_en") ?? "")), 60));
if (!B($id)) {
F.update_term_meta(S($tid), "order", 1000);
}
return ADD(M("id", S($tid)), shpil_a_terms(S($tax)));
}
function shpil_a_term_delete($tax, $id) { $tax = Z($tax); $id = I($id); let $type = null, $n = null;
($type = (("shpil_product_cat" === $tax) ? "shpil_product" : "shpil_service"));
($n = F.count(shpil_posts(S($type), M("post_status", L("publish", "draft"), "tax_query", L(M("taxonomy", S($tax), "terms", S($id)))))));
if (B($n)) {
return shpil_error("not_empty", ((("shpil_product" === $type) ? "В разделе есть товары" : "В разделе есть услуги") + (": " + Z($n) + ". Сначала перенесите их в другой раздел.")), 409);
}
F.wp_delete_term(S($id), S($tax));
return ADD(M("deleted", true), shpil_a_terms(S($tax)));
}
function shpil_a_sort($req) { let $what = null, $ids = null, $i = null, $id = null, $n = null;
($what = Z(G($req, "what")));
($ids = F.array_values(F.array_filter(F.array_map("intval", AR(S((G(shpil_body(S($req)), "ids") ?? L())))))));
for (const e114 of IT($ids)) {
$i = e114[0]; $id = S(e114[1]);
($n = (10 * ADD(S($i), 1)));
if ((G(SHPIL_CATS, $what) != null)) {
F.update_term_meta(S($id), "order", S($n));
} else if ((ID(F.get_post_type(S($id)), G(SHPIL_CATALOG, $what)) && (I(F.get_post_field("menu_order", S($id))) !== $n))) {
F.wp_update_post(M("ID", S($id), "menu_order", S($n)));
}
}
return M("ok", true);
}
function shpil_a_media_out($id) { $id = I($id); let $m = null;
($m = S((B($id) ? F.wp_get_attachment_metadata(S($id)) : null)));
if ((!B($m) || !B(G($m, "width")))) {
return null;
}
return M("id", S($id), "url", Z(F.wp_get_attachment_image_url(S($id), "full")), "thumb", Z(F.wp_get_attachment_image_url(S($id), "medium_large")), "w", I(G($m, "width")), "h", I(G($m, "height")));
}
function shpil_valid_intervals($iv) { let $out = null, $x = null, $a = null, $b = null, _1;
if (!F.is_array(S($iv))) {
return null;
}
($out = L());
for (const e115 of VALS($iv)) {
$x = S(e115);
if ((!F.is_array(S($x)) || (2 !== F.count(S($x))))) {
return null;
}
(_1 = F.array_map("intval", F.array_values(S($x))), $a = S(G(_1, 0)), $b = S(G(_1, 1)), _1);
if ((((CMP($a, 0) < 0) || (CMP($b, 1440) > 0)) || (CMP($a, $b) >= 0))) {
return null;
}
($out = W($out)).push(L(S($a), S($b)));
}
return E.norm(S($out));
}
function shpil_schedule_text($s) { let $h = null, $days = null, $rows = null, $d = null, $t = null, $x = null, $n = null;
($h = (($iv) => F.implode(", ", F.array_map((($i) => ((Z(E.hhmm(S(G($i, 0)))) + "–") + Z(E.hhmm(S(G($i, 1)))))), S($iv)))));
if (("shift" === (G($s, "type") ?? ""))) {
return Z((B(G($s, "intervals")) ? (("" + Z(G($s, "on")) + " через " + Z(G($s, "off")) + ", ") + Z(CB($h)(S(G($s, "intervals"))))) : ""));
}
($days = M(1, "пн", NX, "вт", NX, "ср", NX, "чт", NX, "пт", NX, "сб", NX, "вс"));
($rows = L());
for (const e116 of IT($days)) {
$d = e116[0]; $t = S(e116[1]);
($x = CB($h)(S((G(AR(S((G($s, "weekly") ?? L()))), Z($d)) ?? L()))));
($n = (F.count(S($rows)) - 1));
if (((CMP($n, 0) >= 0) && ID(G(G($rows, $n), 2), $x))) {
($rows = W($rows)).sub($n).set(1, S($d));
} else {
($rows = W($rows)).push(L(S($d), S($d), S($x)));
}
}
return Z(F.implode(", ", F.array_map((($r) => ((Z((ID(G($r, 0), G($r, 1)) ? G($days, G($r, 0)) : ((Z(G($days, G($r, 0))) + "–") + Z(G($days, G($r, 1)))))) + " ") + Z(G($r, 2)))), F.array_filter(S($rows), (($r) => ("" !== G($r, 2)))))));
}
function shpil_a_schedule_out($id) { $id = I($id); let $from = null, $to = null, $exc = null, $rows = null;
if ((B($id) && !B(shpil_master(S($id))))) {
return shpil_error("not_found", "Мастер не найден.", 404);
}
($from = (F.substr(shpil_today(), 0, 8) + "01"));
($to = E.add_days(S($from), 430));
($exc = F.array_map((($e) => { let $iv = null;
($iv = shpil_unjson(S(G($e, "intervals")), L()));
return M("id", I(G($e, "id")), "scope", S(G($e, "scope")), "master_id", I(G($e, "master_id")), "from", S(G($e, "date_from")), "to", S(G($e, "date_to")), "kind", S(G($e, "kind")), "intervals", S((G($iv, "intervals") ?? $iv)), "breaks", S((G($iv, "breaks") ?? L())), "note", S(G($e, "note")));
}), shpil_exceptions(S($from), S($to))));
($rows = $wpdb.get_results($wpdb.prepare((((("SELECT date, COUNT(*) AS n FROM " + Z(shpil_table("bookings"))) + " WHERE date BETWEEN %s AND %s AND status IN ('confirmed','pending_confirm','pending_payment','completed')") + (B($id) ? (" AND master_id = " + Z($id)) : "")) + " GROUP BY date"), S($from), S($to)), S(C.ARRAY_A)));
return M("id", S($id), "today", shpil_today(), "text", S((B($id) ? shpil_schedule_text(shpil_schedule_get(S($id))) : "")), "schedule", S((B($id) ? shpil_schedule_get(S($id)) : M("type", "weekly", "weekly", shpil_settings("shop_hours.weekly")))), "shop", M("weekly", shpil_settings("shop_hours.weekly")), "exceptions", F.array_values(F.array_filter(S($exc), (($e) => (("shop" === G($e, "scope")) || ID(G($e, "master_id"), $id))))), "counts", OBJ(F.array_map("intval", F.array_column(S((B($rows) ? $rows : L())), "n", "date"))));
}
function shpil_schedule_clean($p) { let $fields = null, $breaks = null, $iv = null, $weekly = null, $d = null, $v = null;
($fields = L());
($breaks = shpil_valid_intervals(S((G($p, "breaks") ?? L()))));
if ((null === $breaks)) {
($fields = W($fields)).set("breaks", "Перерыв: начало раньше конца.");
}
if (("shift" === (G($p, "type") ?? ""))) {
($iv = shpil_valid_intervals(S((G($p, "intervals") ?? null))));
if (!B($iv)) {
($fields = W($fields)).set("intervals", "Начало смены должно быть раньше конца.");
}
if (!B(shpil_is_date(S((G($p, "anchor") ?? null))))) {
($fields = W($fields)).set("anchor", "Выберите первый рабочий день.");
}
return L(M("type", "shift", "anchor", Z((G($p, "anchor") ?? "")), "on", F.max(1, F.min(7, I((G($p, "on") ?? 2)))), "off", F.max(1, F.min(7, I((G($p, "off") ?? 2)))), "intervals", S((B($iv) ? $iv : L())), "breaks", S((B($breaks) ? $breaks : L()))), S($fields));
}
($weekly = L());
for (const e117 of IT(AR(S((G($p, "weekly") ?? L()))))) {
$d = e117[0]; $iv = S(e117[1]);
($v = shpil_valid_intervals(S($iv)));
if (((I($d) < 1) || (I($d) > 7))) {
continue;
}
if ((null === $v)) {
($fields = W($fields)).set(("weekly." + Z(I($d))), "Начало раньше конца.");
} else if (B($v)) {
($weekly = W($weekly)).set(Z(I($d)), S($v));
}
}
if ((!B($fields) && !B($weekly))) {
($fields = W($fields)).set("weekly", "Отметьте хотя бы один рабочий день.");
}
return L(M("type", "weekly", "weekly", S($weekly), "breaks", S((B($breaks) ? $breaks : L()))), S($fields));
}
function shpil_a_schedule_put($req) { let $id = null, $p = null, $rules = null, $fields = null, $ok = null, $week = null, $d = null, _1;
($id = I(G($req, "id")));
if ((B($id) && !B(shpil_master(S($id))))) {
return shpil_error("not_found", "Мастер не найден.", 404);
}
($p = shpil_body(S($req)));
(_1 = shpil_schedule_clean(S((B($id) ? $p : ADD(M("type", "weekly"), S($p))))), $rules = S(G(_1, 0)), $fields = S(G(_1, 1)), _1);
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
if (B($id)) {
shpil_schedule_set(S($id), S($rules));
} else {
($week = L());
for (($d = 1); (CMP($d, 7) <= 0); $d++) {
($week = W($week)).set(Z($d), S((G(G($rules, "weekly"), Z($d)) ?? L())));
}
shpil_settings_save(M("shop_hours", M("weekly", S($week))));
}
return ADD(shpil_a_schedule_out(S($id)), M("note", shpil_outside_text(shpil_bookings_outside(S($id)))));
}
function shpil_bookings_outside($master = 0) { $master = I($master); let $t = null, $last = null, $w = null, $ms = null, $out = null, $b = null, $work = null;
($t = shpil_table("bookings"));
($last = Z($wpdb.get_var(("SELECT MAX(date) FROM " + Z($t) + " WHERE status IN ('confirmed','pending_confirm','pending_payment')"))));
if ((("" === $last) || (F.strcmp(S($last), shpil_today()) < 0))) {
return L();
}
($w = shpil_world(shpil_today(), S($last)));
($ms = F.array_column(S(G($w, "masters")), null, "id"));
($out = L());
for (const e119 of VALS(G($w, "busy"))) {
$b = S(e119);
if ((((B($master) && !ID(G($b, "master_id"), $master)) || !F.in_array(S(G($b, "status")), S(SHPIL_ACTIVE), true)) || (CMP(((Z(G($b, "date")) + "T") + Z(E.hhmm(S(G($b, "start"))))), G($w, "now")) < 0))) {
continue;
}
($work = S(((G($ms, G($b, "master_id")) != null) ? E.master_work(S($w), S(G($ms, G($b, "master_id"))), S(G($b, "date"))) : L())));
if (!B(F.array_filter(S($work), (($i) => ((CMP(G($i, 0), G($b, "start")) <= 0) && (CMP(ADD(S(G($b, "start")), S(G($b, "duration"))), G($i, 1)) <= 0)))))) {
($out = W($out)).push(S($b));
}
}
($out = F.usort($out, (($a, $b) => CMP(L(S(G($a, "date")), S(G($a, "start"))), L(S(G($b, "date")), S(G($b, "start")))))), true);
return S($out);
}
function shpil_outside_text($list) { let $show = null;
if (!B($list)) {
return Z("");
}
($show = F.array_map((($b) => ((Z(E.fmt_date(S(G($b, "date")))) + " в ") + Z(E.hhmm(S(G($b, "start")))))), F.array_slice(S($list), 0, 3)));
return Z(((("В нерабочее время теперь попадают записи: " + F.implode(", ", S($show))) + ((F.count(S($list)) > 3) ? (" и ещё " + Z((F.count(S($list)) - 3))) : "")) + ". Они остались. Перенесите их в «Записях»."));
}
function shpil_exceptions_carve($scope, $master, $from, $to) { $scope = Z($scope); $master = I($master); $from = Z($from); $to = Z($to); let $t = null, $e = null, $left = null, $right = null, $row = null;
($t = shpil_table("exceptions"));
for (const e120 of VALS(shpil_exceptions(S($from), S($to)))) {
$e = S(e120);
if ((!ID(G($e, "scope"), $scope) || (I(G($e, "master_id")) !== $master))) {
continue;
}
($left = (F.strcmp(S(G($e, "date_from")), S($from)) < 0));
($right = (F.strcmp(S(G($e, "date_to")), S($to)) > 0));
if (B($left)) {
$wpdb.update(S($t), M("date_to", E.add_days(S($from), (-1))), M("id", S(G($e, "id"))));
}
if (B($right)) {
($row = ADD(M("date_from", E.add_days(S($to), 1)), F.array_diff_key(S($e), M("id", 1))));
(B($left) ? $wpdb.insert(S($t), S($row)) : $wpdb.update(S($t), S($row), M("id", S(G($e, "id")))));
}
if ((!B($left) && !B($right))) {
$wpdb.delete(S($t), M("id", S(G($e, "id"))));
}
}
return null;
}
function shpil_exception_set($scope, $master, $p) { $scope = Z($scope); $master = I($master); let $fields = null, $kind = null, $from = null, $to = null, $iv = null, $breaks = null, $ok = null;
($fields = L());
($kind = S((["off", "vacation", "hours", "none"].includes((G($p, "kind") ?? "")) ? G($p, "kind") : "off")));
($from = S((G($p, "from") ?? null)));
($to = S((G($p, "to") ?? $from)));
if ((!B(shpil_is_date(S($from))) || !B(shpil_is_date(S($to))))) {
($fields = W($fields)).set("from", "Выберите даты.");
} else if ((F.strcmp(S($from), S($to)) > 0)) {
($fields = W($fields)).set("to", "Конец раньше начала.");
} else if ((CMP(E.diff_days(S($from), S($to)), 366) > 0)) {
($fields = W($fields)).set("to", "Не больше года.");
}
($iv = S((("hours" === $kind) ? shpil_valid_intervals(S((G($p, "intervals") ?? null))) : L())));
($breaks = S((("hours" === $kind) ? shpil_valid_intervals(S((G($p, "breaks") ?? L()))) : L())));
if ((("hours" === $kind) && !B($iv))) {
($fields = W($fields)).set("intervals", "Начало раньше конца.");
}
if ((null === $breaks)) {
($fields = W($fields)).set("breaks", "Перерыв: начало раньше конца.");
}
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
shpil_exceptions_carve(S($scope), S($master), S($from), S($to));
if (("none" !== $kind)) {
$wpdb.insert(shpil_table("exceptions"), M("scope", S($scope), "master_id", S($master), "date_from", S($from), "date_to", S($to), "kind", S($kind), "intervals", shpil_json(S((B($breaks) ? M("intervals", S($iv), "breaks", S($breaks)) : $iv))), "note", shpil_str(S((G($p, "note") ?? "")), 200)));
}
return true;
}
function shpil_a_exception_save($req) { let $p = null, $scope = null, $mid = null, $ok = null;
($p = shpil_body(S($req)));
($scope = (("shop" === (G($p, "scope") ?? "")) ? "shop" : "master"));
($mid = (("shop" === $scope) ? 0 : I((G($p, "master_id") ?? 0))));
if ((("master" === $scope) && !B(shpil_master(S($mid))))) {
return shpil_error("invalid", "Выберите мастера.", 400, M("master_id", "Выберите мастера."));
}
($ok = shpil_exception_set(S($scope), S($mid), S($p)));
return S((F.is_wp_error(S($ok)) ? $ok : ADD(shpil_a_schedule_out(S($mid)), M("note", shpil_outside_text(shpil_bookings_outside(S($mid)))))));
}
function shpil_a_exception_delete($req) { let $e = null;
($e = $wpdb.get_row($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("exceptions"))) + " WHERE id = %d"), I(G($req, "id"))), S(C.ARRAY_A)));
if (!B($e)) {
return shpil_error("not_found", "Уже удалено.", 404);
}
$wpdb.delete(shpil_table("exceptions"), M("id", S(G($e, "id"))));
return ADD(shpil_a_schedule_out(I(G($e, "master_id"))), M("note", shpil_outside_text(shpil_bookings_outside(I(G($e, "master_id"))))));
}
function shpil_a_access($master) { $master = I($master); let $u = null, $seen = null;
($u = shpil_master_user(S($master)));
if (!B($u)) {
return null;
}
($seen = Z(F.get_user_meta(S(P($u, "ID")), "shpil_seen", true)));
return M("email", S(P($u, "user_email")), "me", (P($u, "ID") === F.get_current_user_id()), "seen", (B($seen) ? ((Z(E.fmt_date(F.substr(S($seen), 0, 10), "ru", false)) + ", ") + F.substr(S($seen), 11, 5)) : ""));
}
function shpil_a_access_open($req) { let $m = null, $p = null, $old = null, $email = null, $bad = null, $u = null, $taken = null, $uid = null, $login = null, $key = null, $link = null, $html = null, _1, _2;
($m = shpil_master(I(G($req, "id"))));
if (!B($m)) {
return shpil_error("not_found", "Мастер не найден.", 404);
}
($p = shpil_body(S($req)));
($old = shpil_master_user(S(G($m, "id"))));
if (!!B(G($p, "me"))) {
if (B($old)) {
F.delete_user_meta(S(P($old, "ID")), "shpil_master_id");
}
F.update_user_meta(F.get_current_user_id(), "shpil_master_id", S(G($m, "id")));
return M("item", shpil_a_post_out("shpil_master", F.get_post(S(G($m, "id")))), "link", "");
}
($email = F.sanitize_email(Z((G($p, "email") ?? (B($old) ? P($old, "user_email") : "")))));
($bad = (($msg) => { $msg = Z($msg);  return shpil_error("invalid", S($msg), 400, M("email", S($msg))); }));
if (!B(F.is_email(S($email)))) {
return CB($bad)("Напишите почту мастера: на неё придёт ссылка для входа.");
}
($u = S((B(_1 = F.get_user_by("email", S($email))) ? _1 : null)));
if ((B($u) && F.user_can(S($u), "shpil_manage"))) {
return CB($bad)(((P($u, "ID") === F.get_current_user_id()) ? "Это ваша почта. Если вы и есть этот мастер, нажмите «Это я»." : "Эта почта уже у администратора сайта."));
}
($taken = (B($u) ? I(F.get_user_meta(S(P($u, "ID")), "shpil_master_id", true)) : 0));
if (((B($taken) && !ID($taken, G($m, "id"))) && ("trash" !== F.get_post_status(S($taken))))) {
return CB($bad)((("Эта почта уже у мастера " + Z(F.get_the_title(S($taken)))) + "."));
}
if (B($u)) {
$u.set_role("shpil_barber");
($uid = S(P($u, "ID")));
F.wp_update_user(M("ID", S($uid), "display_name", S(G($m, "name"))));
} else {
($login = S((B(_2 = F.sanitize_user(F.strtok(S($email), "@"), true)) ? _2 : "master")));
($uid = F.wp_insert_user(M("user_login", S((B(F.username_exists(S($login))) ? ((Z($login) + "-") + Z(F.wp_rand(100, 999))) : $login)), "user_email", S($email), "user_pass", F.wp_generate_password(24), "display_name", S(G($m, "name")), "first_name", S(G($m, "name")), "role", "shpil_barber")));
if (F.is_wp_error(S($uid))) {
return CB($bad)(("Не получилось создать вход: " + Z($uid.get_error_message())));
}
}
if ((B($old) && !ID(P($old, "ID"), $uid))) {
shpil_access_revoke(S($old));
}
F.update_user_meta(S($uid), "shpil_master_id", S(G($m, "id")));
($u = F.get_user_by("id", S($uid)));
($key = F.get_password_reset_key(S($u)));
($link = S((F.is_wp_error(S($key)) ? F.wp_login_url() : F.network_site_url(((("wp-login.php?action=rp&key=" + Z($key)) + "&login=") + F.rawurlencode(S(P($u, "user_login")))), "login"))));
($html = X.Mustache.render(shpil_tpl("email-owner"), M("head", (Z(G($m, "name")) + ", ваш вход готов"), "rows", L(M("k", "Что внутри", "v", "Ваши записи на сегодня и на неделю, отметки «пришёл» и «не пришёл», перенос и отмена."), M("k", "Как войти", "v", (("Нажмите кнопку и придумайте пароль. Ссылка работает сутки. Потом заходите по адресу " + Z(F.wp_parse_url(F.home_url(), S(C.PHP_URL_HOST)))) + "/wp-admin с этой почтой."))), "link", S($link), "link_text", "Придумать пароль")));
shpil_notify_queue("email", "invite_master", S($email), "Вход в «Мои записи»", shpil_email_html("Вход для мастера", S($html), "ru"), "master", S(G($m, "id")));
return M("item", shpil_a_post_out("shpil_master", F.get_post(S(G($m, "id")))), "link", S($link));
}
function shpil_access_revoke($u) { 
F.delete_user_meta(S(P($u, "ID")), "shpil_master_id");
if (!F.user_can(S($u), "shpil_manage")) {
$u.set_role("");
X.WP_Session_Tokens.get_instance(S(P($u, "ID"))).destroy_all();
}
return null;
}
function shpil_a_access_close($req) { let $m = null, $u = null;
($m = shpil_a_post_find("shpil_master", I(G($req, "id"))));
if (F.is_wp_error(S($m))) {
return S($m);
}
($u = shpil_master_user(S(P($m, "ID"))));
if (B($u)) {
shpil_access_revoke(S($u));
}
return M("item", shpil_a_post_out("shpil_master", S($m)));
}
function shpil_settings_rules() { let $num = null;
($num = (($a, $b, $t) => { $a = I($a); $b = I($b); $t = Z($t);  return L("int", S($a), S($b), S($t)); }));
return M("booking.step", L("in", L(5, 10, 15, 20, 30), "Шаг: 5, 10, 15, 20 или 30 минут."), "booking.buffer", CB($num)(0, 60, "От 0 до 60 минут."), "booking.lead_min", CB($num)(0, 1440, "От 0 до 24 часов."), "booking.horizon_days", CB($num)(1, 90, "От 1 до 90 дней."), "booking.max_services", CB($num)(1, 5, "От 1 до 5."), "booking.cancel_window_min", CB($num)(0, 2880, "От 0 до 48 часов."), "booking.late_min", CB($num)(0, 60, "От 0 до 60 минут."), "booking.no_show_limit", CB($num)(1, 10, "От 1 до 10."), "booking.prepay_mode", L("in", L("off", "unreliable", "all"), "Выберите, кто вносит предоплату."), "booking.prepay_kind", L("in", L("fixed", "percent"), "Рубли или проценты."), "booking.prepay_value", CB($num)(1, 100000, "Напишите размер предоплаты."), "booking.hold_min", CB($num)(5, 60, "От 5 до 60 минут."), "shop.ready_hours", CB($num)(1, 72, "От 1 до 72 часов."), "shop.keep_days", CB($num)(1, 60, "От 1 до 60 дней."), "certs.valid_months", CB($num)(1, 60, "От 1 до 60 месяцев."), "certs.min", CB($num)(100, 1000000, "Напишите наименьшую сумму."), "certs.max", CB($num)(100, 1000000, "Напишите наибольшую сумму."), "privacy.anonymize_years", CB($num)(1, 10, "От 1 до 10 лет."), "contacts.phone", L("phone"), "contacts.email", L("email", true), "contacts.address.ru", L("str", 160, "Напишите адрес."), "contacts.address.en", L("str", 160), "contacts.address_short.ru", L("str", 80, "Напишите короткий адрес."), "contacts.address_short.en", L("str", 80), "contacts.metro.ru", L("str", 80), "contacts.metro.en", L("str", 80), "contacts.vk", L("url", "https://vk.com/", "~^(?:https?://)?(?:www\\.|m\\.)?(?:vk\\.com|vk\\.ru|vkontakte\\.ru)/~i"), "contacts.telegram", L("url", "https://t.me/", "~^(?:https?://)?(?:www\\.)?(?:t\\.me|telegram\\.me)/~i"), "contacts.legal", L("str", 300, "Напишите ИП или ООО, ИНН и ОГРН: без них на сайте нельзя принимать заявки."), "notify.owner_email", L("email", true), "notify.masters", L("bool"), "notify.telegram.enabled", L("bool"), "notify.telegram.token", L("secret"), "notify.telegram.chat_id", L("str", 60), "notify.max.enabled", L("bool"), "notify.max.token", L("secret"), "notify.max.chat_id", L("str", 60), "payments.online", L("bool"), "payments.robokassa.login", L("str", 80), "payments.robokassa.pass1", L("secret"), "payments.robokassa.pass2", L("secret"), "payments.robokassa.test", L("bool"));
}
function shpil_path_get($a, $path) { $path = Z($path); let $k = null;
for (const e121 of VALS(F.explode(".", S($path)))) {
$k = S(e121);
if ((!F.is_array(S($a)) || !F.array_key_exists(S($k), S($a)))) {
return null;
}
($a = S(G($a, $k)));
}
return S($a);
}
function shpil_settings_clean($in) { let $out = null, $bad = null, $path = null, $r = null, $v = null, $ok = null, $n = null, $all = null, $g = null, $lv = null, $ru = null, $list = null, $i = null, $d = null, $id = null, $ch = null, $name = null, _1, _2;
($out = L());
($bad = L());
for (const e122 of IT(shpil_settings_rules())) {
$path = e122[0]; $r = S(e122[1]);
($v = shpil_path_get(S($in), S($path)));
if ((null === $v)) {
continue;
}
($ok = true);
if (("int" === G($r, 0))) {
($ok = ((F.is_numeric(S($v)) && (CMP(I($v), G($r, 1)) >= 0)) && (CMP(I($v), G($r, 2)) <= 0)));
($v = I($v));
} else if (("in" === G($r, 0))) {
($v = S((F.is_numeric(S($v)) ? I($v) : Z($v))));
($ok = F.in_array(S($v), S(G($r, 1)), true));
} else if (("bool" === G($r, 0))) {
($v = !!B($v));
} else if (("str" === G($r, 0))) {
($v = shpil_str(S($v), S(G($r, 1))));
($ok = (("" !== $v) || !(G($r, 2) != null)));
} else if (("phone" === G($r, 0))) {
($v = E.norm_phone(S($v)));
if (!B($v)) {
($bad = W($bad)).set($path, "Нужен номер: +7 и 10 цифр.");
continue;
}
} else if (("email" === G($r, 0))) {
($v = F.trim(Z($v)));
if (!B(F.is_email(S($v)))) {
($bad = W($bad)).set($path, (("" === $v) ? "Напишите почту." : "Проверьте почту: похоже на опечатку."));
continue;
}
} else if (("url" === G($r, 0))) {
($v = F.trim(Z($v)));
($n = F.trim(F.preg_replace(S(G($r, 2)), "", S($v)), "@/ \t"));
if ((("" !== $v) && !B(F.preg_match("/^[\\w.+-]+$/", S($n))))) {
($bad = W($bad)).set($path, (("Нужна ссылка вида " + Z(G($r, 1))) + "имя."));
continue;
}
($v = (("" === $v) ? "" : (Z(G($r, 1)) + Z($n))));
} else if (("secret" === G($r, 0))) {
($v = F.trim(Z($v)));
if (("" === $v)) {
continue;
}
}
if (!B($ok)) {
($bad = W($bad)).set($path, F.end(S($r)));
continue;
}
F.shpil_path_set(($out = W($out)), S($path), S($v));
}
($all = shpil_merge(shpil_settings(), S($out)));
if ((G(G($in, "contacts"), "geo") != null)) {
($g = F.array_map("floatval", F.array_values(AR(S(G(G($in, "contacts"), "geo"))))));
if ((((((2 !== F.count(S($g))) || (CMP(F.abs(S(G($g, 0))), 90) > 0)) || (CMP(F.abs(S(G($g, 1))), 180) > 0)) || !B(G($g, 0))) || !B(G($g, 1)))) {
($bad = W($bad)).set("contacts.geo", "Нужны два числа через запятую, например 59.93895, 30.32489.");
} else {
($out = W($out)).sub("contacts").set("geo", S($g));
}
}
if (((("percent" === G(G($all, "booking"), "prepay_kind")) && (CMP(G(G($all, "booking"), "prepay_value"), 100) > 0)) && (G($out, "booking") != null))) {
($bad = W($bad)).set("booking.prepay_value", "Проценты: от 1 до 100.");
}
if (((G($out, "certs") != null) && (CMP(G(G($all, "certs"), "min"), G(G($all, "certs"), "max")) > 0))) {
($bad = W($bad)).set("certs.max", "Наибольшая сумма меньше наименьшей.");
}
if ((G(G($in, "certs"), "nominals") != null)) {
($n = F.array_values(F.array_unique(F.array_filter(F.array_map("intval", AR(S(G(G($in, "certs"), "nominals"))))))));
($n = F.sort($n), true);
if ((((!B($n) || (F.count(S($n)) > 6)) || (CMP(G($n, 0), G(G($all, "certs"), "min")) < 0)) || (CMP(F.end(S($n)), G(G($all, "certs"), "max")) > 0))) {
($bad = W($bad)).set("certs.nominals", (((("От одной до шести сумм, каждая от " + Z(E.fmt_rub(S(G(G($all, "certs"), "min"))))) + " до ") + Z(E.fmt_rub(S(G(G($all, "certs"), "max"))))) + "."));
} else {
($out = W($out)).sub("certs").set("nominals", S($n));
}
}
if ((G($in, "levels") != null)) {
for (const e123 of VALS(F.array_keys(shpil_settings("levels")))) {
$lv = S(e123);
($ru = shpil_str(S((G(G(G($in, "levels"), $lv), "ru") ?? "")), 40));
if (("" === $ru)) {
($bad = W($bad)).set(("levels." + Z($lv) + ".ru"), "Напишите название уровня.");
}
($out = W($out)).sub("levels").set($lv, M("ru", S($ru), "en", shpil_str(S((G(G(G($in, "levels"), $lv), "en") ?? "")), 40)));
}
}
if ((G($in, "drinks") != null)) {
($list = L());
for (const e124 of IT(F.array_slice(F.array_values(AR(S(G($in, "drinks")))), 0, 20))) {
$i = e124[0]; $d = S(e124[1]);
($ru = shpil_str(S((G($d, "ru") ?? "")), 40));
if (("" === $ru)) {
($bad = W($bad)).set(("drinks." + Z($i) + ".ru"), "Напишите название или удалите строку.");
continue;
}
($id = S((B(_1 = F.sanitize_key(S((G($d, "id") ?? "")))) ? _1 : (B(_2 = shpil_slug(S($ru))) ? _2 : "drink"))));
while ((G($list, $id) != null)) {
($id = Z($id) + "-2");
}
($list = W($list)).set($id, M("id", S($id), "ru", S($ru), "en", shpil_str(S((G($d, "en") ?? "")), 40)));
}
($out = W($out)).set("drinks", F.array_values(S($list)));
}
if (((B(G(G($all, "payments"), "online")) && (G($out, "payments") != null)) && ((("" === G(G(G($all, "payments"), "robokassa"), "login")) || ("" === G(G(G($all, "payments"), "robokassa"), "pass1"))) || ("" === G(G(G($all, "payments"), "robokassa"), "pass2"))))) {
($bad = W($bad)).set("payments.online", "Сначала впишите логин и оба пароля из кабинета Робокассы.");
}
for (const e126 of IT(M("telegram", "Telegram", "max", "MAX"))) {
$ch = e126[0]; $name = S(e126[1]);
if ((!!B(G(G(G($out, "notify"), $ch), "enabled")) && (("" === G(G(G($all, "notify"), $ch), "token")) || ("" === G(G(G($all, "notify"), $ch), "chat_id"))))) {
($bad = W($bad)).set(("notify." + Z($ch) + ".enabled"), ("Сначала впишите токен бота " + Z($name) + " и выберите чат."));
}
}
return L(S($out), S($bad));
}
function shpil_a_settings_get() { let $s = null, $path = null, $r = null, _1;
($s = shpil_settings());
($s = W($s)).unset("security");
for (const e127 of IT(shpil_settings_rules())) {
$path = e127[0]; $r = S(e127[1]);
if (("secret" === G($r, 0))) {
F.shpil_path_set(($s = W($s)), (Z($path) + "_set"), ("" !== Z(shpil_path_get(S($s), S($path)))));
F.shpil_path_set(($s = W($s)), S($path), "");
}
}
(_1 = E.fmt_phone(S(G(G($s, "contacts"), "phone"))), ($s = W($s)).sub("contacts").set("phone_text", _1));
return M("settings", S($s));
}
function shpil_a_settings_put($req) { let $was = null, $new = null, $fields = null, $ok = null, _1;
($was = M("ru", shpil_rules("ru"), "en", shpil_rules("en")));
(_1 = shpil_settings_clean(shpil_body(S($req))), $new = S(G(_1, 0)), $fields = S(G(_1, 1)), _1);
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
shpil_settings_save(S($new));
return ADD(shpil_a_settings_get(), M("mentions", shpil_rule_mentions(S($was))));
}
function shpil_rule_mentions($was) { let $out = null, $plain = null, $i = null, $lang = null, $now = null, $old = null, $k = null, $v = null, $see = null, $key = null, $d = null, $p = null, $post = null;
($out = L());
($plain = (($s) => { $s = Z($s);  return Z(F.mb_strtolower(F.str_replace(S(E.NB), " ", S($s)))); }));
for (const e128 of IT(L("ru", "en"))) {
$i = e128[0]; $lang = S(e128[1]);
($now = shpil_rules(S($lang)));
($old = L());
for (const e129 of IT(G($was, $lang))) {
$k = e129[0]; $v = S(e129[1]);
if (((("max" !== $k) && ("" !== $v)) && !ID($v, G($now, $k)))) {
($old = W($old)).upd(CB($plain)(S($v)), (o_) => o_ ?? L(F.str_replace(S(E.NB), " ", S($v)), F.str_replace(S(E.NB), " ", S(G($now, $k)))));
}
}
if (!B($old)) {
continue;
}
($see = ((c$old, c$plain, c$lang) => ($place, $link, $text) => { let $old = c$old, $plain = c$plain, $lang = c$lang; $place = Z($place); $link = Z($link); $text = Z($text); let $w = null, $pair = null;
for (const e130 of IT($old)) {
$w = e130[0]; $pair = S(e130[1]);
if (B(F.preg_match((("/(?<![\\p{L}\\d])" + F.preg_quote(S($w), "/")) + "(?![\\p{L}\\d])/u"), CB($plain)(S($text))))) {
($out = W($out)).push(M("place", S($place), "link", S($link), "lang", S($lang), "was", S(G($pair, 0)), "now", S(G($pair, 1))));
}
}
return null;
})(S($old), S($plain), S($lang)));
for (const e131 of IT(shpil_texts_def())) {
$key = e131[0]; $d = S(e131[1]);
CB($see)(("Тексты → " + Z(G($d, 1))), ("#/texts/" + Z($key)), shpil_text(S($key), S($lang)));
}
for (const e132 of IT(shpil_letters_def())) {
$key = e132[0]; $d = S(e132[1]);
CB($see)(("Письма клиентам → " + Z(G($d, 1))), ("#/letters/" + Z($key)), F.implode(" ", shpil_letter(S($key), S($lang))));
}
for (const e133 of IT(shpil_pages())) {
$key = e133[0]; $p = S(e133[1]);
($post = S(((G($p, "law") != null) ? F.get_page_by_path(S(G(G($p, "slug"), $lang))) : null)));
if (B($post)) {
CB($see)((("Документ «" + Z(G(G($p, "title"), "ru"))) + "»"), ("#/docs/" + Z($key)), F.wp_strip_all_tags(S(P($post, "post_content"))));
}
}
}
return S($out);
}
function shpil_text_page($key) { $key = Z($key); let $place = null, $start = null, $page = null;
($place = S(G(G(shpil_texts_def(), $key), 0)));
if (("pages" !== $place)) {
return Z(S($place));
}
for (const e134 of IT(M("services", "services", "levels", "services", "masters", "masters", "shop", "shop", "gift", "gifts", "works", "works", "offers", "offers", "booking", "booking", "about", "about"))) {
$start = e134[0]; $page = S(e134[1]);
if (F.str_starts_with(S($key), S($start))) {
return Z(S($page));
}
}
return Z("home");
}
function shpil_a_text_out($key) { $key = Z($key); let $d = null, $mine = null;
($d = S(G(shpil_texts_def(), $key)));
($mine = S((G(AR(F.get_option("shpil_texts", L())), $key) ?? L())));
return M("key", S($key), "page", shpil_text_page(S($key)), "label", S(G($d, 1)), "kind", S(G($d, 4)), "ru", shpil_text(S($key), "ru"), "en", shpil_text(S($key), "en"), "def", M("ru", S(G($d, 2)), "en", S(G($d, 3))), "changed", M("ru", (G($mine, "ru") != null), "en", (G($mine, "en") != null)));
}
function shpil_a_texts() { 
return M("items", F.array_map("shpil_a_text_out", F.array_keys(shpil_texts_def())));
}
function shpil_a_texts_put($req) { let $def = null, $all = null, $fields = null, $done = null, $key = null, $pair = null, $i = null, $lang = null, $v = null, $ok = null;
($def = shpil_texts_def());
($all = AR(F.get_option("shpil_texts", L())));
($fields = L());
($done = L());
for (const e135 of IT(AR(S((G(shpil_body(S($req)), "items") ?? L()))))) {
$key = e135[0]; $pair = S(e135[1]);
if (!(G($def, $key) != null)) {
continue;
}
for (const e136 of IT(L("ru", "en"))) {
$i = e136[0]; $lang = S(e136[1]);
if (!F.array_key_exists(S($lang), AR(S($pair)))) {
continue;
}
($v = S(((null === G($pair, $lang)) ? null : F.trim(F.str_replace("\r", "", F.sanitize_textarea_field(Z(G($pair, $lang))))))));
if (((null === $v) || ID($v, G(G($def, $key), ADD(2, S($i)))))) {
($all = W($all)).unset($key, $lang);
continue;
}
if (("line" === G(G($def, $key), 4))) {
($v = F.preg_replace("/\\s*\\n\\s*/u", " ", S($v)));
}
if ((("" === $v) && (("line" !== G(G($def, $key), 4)) || B(F.preg_match("/_(title|label|tag|over)$/", S($key)))))) {
($fields = W($fields)).set(("" + Z($key) + "." + Z($lang)), "Без этого текста на странице останется дыра. Напишите хоть что-нибудь или верните образец.");
continue;
}
if ((F.mb_strlen(S($v)) > (("line" === G(G($def, $key), 4)) ? 300 : 5000))) {
($fields = W($fields)).set(("" + Z($key) + "." + Z($lang)), (("Слишком длинно: до " + Z((("line" === G(G($def, $key), 4)) ? 300 : 5000))) + " знаков."));
continue;
}
($all = W($all)).sub($key).set($lang, S($v));
}
if (!B(G($all, $key))) {
($all = W($all)).unset($key);
}
($done = W($done)).push(S($key));
}
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
F.update_option("shpil_texts", S($all), false);
return M("items", F.array_map("shpil_a_text_out", S($done)));
}
function shpil_photos_def() { 
return M("beard", L("Главная: борода", "home", "Мастер ведёт контур бороды. Лучше вертикальное фото."), "about", L("О нас: зал", "about", "Самое большое фото страницы. Горизонтальное, от 2000 точек в ширину."), "about2", L("О нас: деталь слева", "about", "Кресло, инструменты, стойка."), "about3", L("О нас: деталь справа", "about", "Мастер за работой."));
}
function shpil_a_gallery() { let $photos = null, $works = null, $g = null, $m = null;
($photos = AR(F.get_option("shpil_photos", L())));
($works = L());
for (const e137 of VALS(AR(S((G(AR(F.get_option("shpil_gallery", L())), "works") ?? L()))))) {
$g = S(e137);
($m = shpil_a_media_out(I(G($g, "id"))));
if (B($m)) {
($works = W($works)).push(ADD(S($m), M("cats", F.array_values(F.array_filter(F.explode(" ", Z((G($g, "cat") ?? ""))))), "ru", Z((G($g, "ru") ?? "")), "en", Z((G($g, "en") ?? "")))));
}
}
return M("works", S($works), "cats", S(SHPIL_WORK_CATS), "photos", F.array_map((($k, $d) => M("key", S($k), "title", S(G($d, 0)), "page", S(G($d, 1)), "hint", S(G($d, 2)), "media", shpil_a_media_out(I((G($photos, $k) ?? 0))))), F.array_keys(shpil_photos_def()), shpil_photos_def()));
}
function shpil_a_gallery_put($req) { let $p = null, $list = null, $g = null, $id = null, $photos = null, $k = null;
($p = shpil_body(S($req)));
if ((G($p, "works") != null)) {
($list = L());
for (const e138 of VALS(F.array_slice(AR(S(G($p, "works"))), 0, 60))) {
$g = S(e138);
($id = I((G($g, "id") ?? 0)));
if (F.wp_attachment_is_image(S($id))) {
($list = W($list)).push(M("id", S($id), "cat", F.implode(" ", F.array_intersect(F.array_keys(S(SHPIL_WORK_CATS)), AR(S((G($g, "cats") ?? L()))))), "ru", shpil_str(S((G($g, "ru") ?? "")), 120), "en", shpil_str(S((G($g, "en") ?? "")), 120)));
}
}
F.update_option("shpil_gallery", ADD(M("works", S($list)), AR(F.get_option("shpil_gallery", L()))), false);
}
if ((G($p, "photos") != null)) {
($photos = AR(F.get_option("shpil_photos", L())));
for (const e139 of IT(AR(S(G($p, "photos"))))) {
$k = e139[0]; $id = S(e139[1]);
if (((G(shpil_photos_def(), $k) != null) && F.wp_attachment_is_image(I($id)))) {
($photos = W($photos)).set($k, I($id));
}
}
F.update_option("shpil_photos", S($photos), false);
}
return shpil_a_gallery();
}
function shpil_a_letter_out($key) { $key = Z($key); let $d = null, $def = null, $mine = null;
($d = S(G(shpil_letters_def(), $key)));
($def = (($x) => M("subj", S(G($x, 0)), "title", S(G($x, 1)), "text", S(G($x, 2)))));
($mine = S((G(AR(F.get_option("shpil_letters", L())), $key) ?? L())));
return M("key", S($key), "kind", S(G($d, 0)), "name", S(G($d, 1)), "when", S(G($d, 2)), "vars", F.array_values(S(G($d, 5))), "ru", shpil_letter(S($key), "ru"), "en", shpil_letter(S($key), "en"), "def", M("ru", CB($def)(S(G($d, 3))), "en", CB($def)(S(G($d, 4)))), "changed", B($mine));
}
function shpil_a_letters() { 
return M("items", F.array_map("shpil_a_letter_out", F.array_keys(shpil_letters_def())), "vars", shpil_letter_hints());
}
function shpil_letter_hints() { 
return ADD(M("дата", "пт 1 января", "время", "15:00", "мастер", "Тимур", "номер", "№ 24", "когда", "завтра", "код", "ШПЛ-0000-0000"), shpil_letter_vars("ru"));
}
function shpil_letter_clean($key, $lang, $in) { $key = Z($key); $lang = Z($lang); let $out = null, $bad = null, $vars = null, $k = null, $max = null, $v = null, $m = null, $odd = null;
($out = L());
($bad = L());
($vars = S(G(G(shpil_letters_def(), $key), 5)));
for (const e140 of IT(M("subj", 160, "title", 100, "text", 1500))) {
$k = e140[0]; $max = S(e140[1]);
($v = F.trim(F.str_replace("\r", "", F.sanitize_textarea_field(Z((G($in, $k) ?? ""))))));
if (("text" !== $k)) {
($v = F.preg_replace("/\\s+/u", " ", S($v)));
}
if ((("" === $v) && ("text" !== $k))) {
($bad = W($bad)).set(("" + Z($lang) + "." + Z($k)), (("subj" === $k) ? "Без темы письмо попадёт в спам." : "Напишите заголовок."));
} else if ((CMP(F.mb_strlen(S($v)), $max) > 0)) {
($bad = W($bad)).set(("" + Z($lang) + "." + Z($k)), ("Слишком длинно: до " + Z($max) + " знаков."));
}
F.preg_match_all("/\\{([^{}\\n]*)\\}/u", $v, (v_) => { $m = v_; });
($odd = F.array_values(F.array_filter(S(G($m, 1)), (($x) => !F.in_array(F.mb_strtolower(S($x)), S($vars), true)))));
if (B($odd)) {
($bad = W($bad)).set(("" + Z($lang) + "." + Z($k)), ((("Подстановки {" + Z(G($odd, 0)) + "} в этом письме нет. Можно: ") + F.implode(", ", F.array_map((($x) => (("{" + Z($x)) + "}")), S($vars)))) + "."));
}
($out = W($out)).set($k, S($v));
}
return L(S($out), S($bad));
}
function shpil_a_letter_put($req) { let $key = null, $p = null, $all = null, $fields = null, $lang = null, $i = null, $t = null, $bad = null, $ok = null, _1;
($key = Z(G($req, "key")));
if (!(G(shpil_letters_def(), $key) != null)) {
return shpil_error("not_found", "Такого письма нет.", 404);
}
($p = shpil_body(S($req)));
($all = AR(F.get_option("shpil_letters", L())));
($fields = L());
for (const e141 of IT(M("ru", 3, "en", 4))) {
$lang = e141[0]; $i = S(e141[1]);
if (!(G($p, $lang) != null)) {
continue;
}
(_1 = shpil_letter_clean(S($key), S($lang), AR(S(G($p, $lang)))), $t = S(G(_1, 0)), $bad = S(G(_1, 1)), _1);
($fields = ADD($fields, S($bad)));
if (ID(F.array_values(S($t)), G(G(shpil_letters_def(), $key), $i))) {
($all = W($all)).unset($key, $lang);
} else {
($all = W($all)).sub($key).set($lang, S($t));
}
}
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
F.update_option("shpil_letters", F.array_filter(S($all)), false);
return M("letter", shpil_a_letter_out(S($key)));
}
function shpil_a_letter_reset($req) { let $key = null, $all = null;
($key = Z(G($req, "key")));
($all = AR(F.get_option("shpil_letters", L())));
($all = W($all)).unset($key);
F.update_option("shpil_letters", S($all), false);
return S(((G(shpil_letters_def(), $key) != null) ? M("letter", shpil_a_letter_out(S($key))) : shpil_error("not_found", "Такого письма нет.", 404)));
}
function shpil_a_letter_try($req) { let $key = null, $p = null, $lang = null, $draft = null, $subj = null, $html = null, _1;
($key = Z(G($req, "key")));
if (!(G(shpil_letters_def(), $key) != null)) {
return shpil_error("not_found", "Такого письма нет.", 404);
}
($p = shpil_body(S($req)));
($lang = shpil_lang(S((G($p, "lang") ?? "ru"))));
($draft = S(((G($p, "subj") != null) ? F.array_map("strval", F.array_intersect_key(S($p), M("subj", 1, "title", 1, "text", 1))) : null)));
(_1 = shpil_letter_sample(S($key), S($lang), S($draft)), $subj = S(G(_1, 0)), $html = S(G(_1, 1)), _1);
if (("preview" === G($req, "op"))) {
return M("subject", S($subj), "html", S($html));
}
return shpil_notify_now("email", "letter_test", Z(shpil_settings("notify.owner_email")), S($subj), S($html));
}
function shpil_event_text($event, $channel) { $event = Z($event); $channel = Z($channel); let $one = null, $m = null, $what = null;
($one = M("test", "Проверка", "letter_test", "Образец письма вам", "invite_master", "Мастеру: ссылка для входа", "day_master", "Мастеру: записи на сегодня", "dayoff_master", "Мастеру: ответ про выходной", "request_owner", "Вам: вопрос с сайта", "cert_owner", "Вам: сертификат", "order_created_owner", "Вам: новый заказ", "cert_client", "Клиенту: Подарочный сертификат"));
if ((G($one, $event) != null)) {
return Z(S(G($one, $event)));
}
if ((B(F.preg_match("/^(booking|order)_(\\w+)_client$/", $event, (v_) => { $m = v_; })) && (G(shpil_letters_def(), G($m, 2)) != null))) {
return Z(("Клиенту: " + Z(G(G(shpil_letters_def(), G($m, 2)), 1))));
}
($what = M("created", "новая запись", "cancelled", "отмена записи", "rescheduled", "перенос записи", "expired", "предоплата не пришла", "gone", "запись ушла к другому мастеру"));
if (B(F.preg_match("/^booking_(\\w+?)_(owner|master|tg|max)$/", $event, (v_) => { $m = v_; }))) {
return Z(((("master" === G($m, 2)) ? "Мастеру: " : "Вам: ") + Z((G($what, G($m, 1)) ?? "запись"))));
}
return Z(("Вам: " + Z((F.str_starts_with(S($event), "order") ? "новый заказ" : (F.str_starts_with(S($event), "cert") ? "сертификат" : (F.str_starts_with(S($event), "request") ? "вопрос с сайта" : $event))))));
}
function shpil_a_notify_out($r) { let $st = null;
($st = M("sent", "Отправлено", "queued", "В очереди", "failed", ((I(G($r, "attempts")) >= 3) ? "Не дошло" : "Пробуем ещё раз"), "skipped", "Канал выключен"));
return M("id", I(G($r, "id")), "channel", S(G($r, "channel")), "channel_text", S((G(M("email", "Письмо", "telegram", "Telegram", "max", "MAX"), G($r, "channel")) ?? G($r, "channel"))), "event_text", shpil_event_text(S(G($r, "event")), S(G($r, "channel"))), "to", S((("email" === G($r, "channel")) ? G($r, "recipient") : "")), "subject", S(G($r, "subject")), "status", S(G($r, "status")), "status_text", S((G($st, G($r, "status")) ?? G($r, "status"))), "error", shpil_notify_error_text(Z(G($r, "error"))), "at", ((Z(E.fmt_date(F.substr(S(G($r, "created")), 0, 10), "ru", false)) + ", ") + F.substr(S(G($r, "created")), 11, 5)), "ref", M("type", S(G($r, "ref_type")), "id", I(G($r, "ref_id"))));
}
function shpil_a_notify($req) { let $t = null, $where = null, $rows = null;
($t = shpil_table("notify"));
($where = (("failed" === G($req, "status")) ? "WHERE status = 'failed'" : "WHERE status <> 'skipped'"));
($rows = $wpdb.get_results(("SELECT id, channel, event, recipient, subject, status, attempts, error, ref_type, ref_id, created FROM " + Z($t) + " " + Z($where) + " ORDER BY id DESC LIMIT 150"), S(C.ARRAY_A)));
return M("log", F.array_map("shpil_a_notify_out", S((B($rows) ? $rows : L()))), "failed", I($wpdb.get_var(("SELECT COUNT(*) FROM " + Z($t) + " WHERE status = 'failed'"))), "local", ("local" === F.wp_get_environment_type()));
}
function shpil_notify_row($id) { $id = I($id); let _1;
return S((B(_1 = $wpdb.get_row($wpdb.prepare((("SELECT * FROM " + Z(shpil_table("notify"))) + " WHERE id = %d"), S($id)), S(C.ARRAY_A))) ? _1 : null));
}
function shpil_a_notify_get($req) { let $r = null;
($r = shpil_notify_row(I(G($req, "id"))));
return S((B($r) ? M("item", ADD(shpil_a_notify_out(S($r)), M("html", S((("email" === G($r, "channel")) ? G($r, "body") : "")), "text", S((("email" === G($r, "channel")) ? "" : G($r, "body")))))) : shpil_error("not_found", "Уже удалено: письма хранятся 90 дней.", 404)));
}
function shpil_a_notify_retry($req) { let $r = null;
($r = shpil_notify_row(I(G($req, "id"))));
if (!B($r)) {
return shpil_error("not_found", "Уже удалено: письма хранятся 90 дней.", 404);
}
$wpdb.update(shpil_table("notify"), M("status", "queued", "attempts", 0, "error", ""), M("id", S(G($r, "id"))));
shpil_notify_process(50);
return M("item", shpil_a_notify_out(shpil_notify_row(I(G($r, "id")))));
}
function shpil_notify_error_text($e) { $e = Z($e); let $k = null, $t = null;
if (("" === $e)) {
return Z("");
}
for (const e142 of IT(M("telegram 401", "Telegram не узнал бота. Проверьте токен: его выдаёт @BotFather.", "telegram 404", "Telegram не узнал бота. Проверьте токен: его выдаёт @BotFather.", "telegram 400", "Такого чата нет. Напишите боту любое слово и нажмите «Найти чат».", "telegram 403", "Бот не может писать в этот чат. Откройте его и нажмите «Старт».", "max 401", "MAX не узнал бота. Проверьте токен.", "wp_mail failed", "Почта сайта не настроена. Напишите в студию."))) {
$k = e142[0]; $t = S(e142[1]);
if (F.str_contains(S($e), S($k))) {
return Z(S($t));
}
}
return Z(S((B(F.preg_match("/cURL|timed out|resolve/i", S($e))) ? "Служба не ответила. Попробуем ещё раз." : $e)));
}
function shpil_notify_now($channel, $event, $to, $subject, $body) { $channel = Z($channel); $event = Z($event); $to = Z($to); $subject = Z($subject); $body = Z($body); let $id = null, $r = null, _1;
if (("" === $to)) {
return shpil_error("no_recipient", (("email" === $channel) ? "Сначала впишите почту для уведомлений." : "Сначала выберите чат."), 400);
}
shpil_notify_queue(S($channel), S($event), S($to), S($subject), S($body));
($id = I(P($wpdb, "insert_id")));
shpil_notify_process(50);
($r = shpil_a_notify_out(shpil_notify_row(S($id))));
if (("sent" !== G($r, "status"))) {
return shpil_error("not_sent", S((B(_1 = G($r, "error")) ? _1 : "Не отправилось: канал выключен.")), 502);
}
return M("ok", true, "message", (("email" === $channel) ? ("Отправили на " + Z($to) + ". Не пришло за пару минут — посмотрите в «Спаме».") : "Отправили. Проверьте чат."));
}
function shpil_a_notify_test($req) { let $ch = null, $n = null, $msg = null;
($ch = Z((G(shpil_body(S($req)), "channel") ?? "email")));
($n = shpil_settings("notify"));
($msg = "Проверка уведомлений «Шпиля»: если вы это видите, всё работает.");
return S((("email" === $ch) ? shpil_notify_now("email", "test", Z(G($n, "owner_email")), "Проверка уведомлений", shpil_email_html("Всё работает", (("<p>" + F.esc_html(S($msg))) + "</p>"), "ru")) : shpil_notify_now((("max" === $ch) ? "max" : "telegram"), "test", Z((G(G($n, $ch), "chat_id") ?? "")), "", S($msg))));
}
function shpil_a_notify_chats($req) { let $token = null, $msg = null, $resp = null, $code = null, $chats = null, $u = null, $c = null, _1;
($token = (B(_1 = F.trim(Z((G(shpil_body(S($req)), "token") ?? "")))) ? _1 : Z(shpil_settings("notify.telegram.token"))));
if (!B(F.preg_match("/^\\d{5,}:[\\w-]{20,}$/", S($token)))) {
($msg = "Токен выглядит так: 123456789:AAE… Его присылает @BotFather.");
return shpil_error("invalid", S($msg), 400, M("notify.telegram.token", S($msg)));
}
($resp = F.wp_remote_get(("https://api.telegram.org/bot" + Z($token) + "/getUpdates?limit=100"), M("timeout", 12)));
($code = S((F.is_wp_error(S($resp)) ? 0 : F.wp_remote_retrieve_response_code(S($resp)))));
if ((200 !== $code)) {
return shpil_error("telegram", S((B($code) ? shpil_notify_error_text(("telegram " + Z($code))) : "Telegram не ответил. Попробуйте ещё раз.")), 502, S((((401 === $code) || (404 === $code)) ? M("notify.telegram.token", "Токен не подошёл.") : L())));
}
($chats = L());
for (const e143 of VALS((G(F.json_decode(F.wp_remote_retrieve_body(S($resp)), true), "result") ?? L()))) {
$u = S(e143);
($c = S((G(G($u, "message"), "chat") ?? (G(G($u, "channel_post"), "chat") ?? (G(G($u, "my_chat_member"), "chat") ?? null)))));
if (B($c)) {
($chats = W($chats)).set(G($c, "id"), M("id", Z(G($c, "id")), "title", S((G($c, "title") ?? F.trim(((Z((G($c, "first_name") ?? "")) + " ") + Z((G($c, "last_name") ?? "")))))), "type", (("private" === G($c, "type")) ? "личный чат" : "группа")));
}
}
return M("chats", F.array_values(S($chats)), "hint", (B($chats) ? "" : "Боту ещё никто не писал. Откройте его в Telegram, отправьте любое слово и нажмите «Найти чат» снова."));
}
function shpil_checklist() { let $c = null, $n = null, $d = null, $ms = null, $nosch = null, $nopic = null, $noin = null, $list = null, $tests = null;
($c = shpil_settings("contacts"));
($n = shpil_settings("notify"));
($d = shpil_default_settings());
($ms = shpil_masters());
($nosch = F.array_column(F.array_filter(S($ms), (($m) => ("" === shpil_schedule_text(shpil_schedule_get(S(G($m, "id"))))))), "name"));
($nopic = F.array_column(F.array_filter(S($ms), (($m) => ("" === G($m, "photo")))), "name"));
($noin = F.array_column(F.array_filter(S($ms), (($m) => !B(shpil_master_user(S(G($m, "id")))))), "name"));
($list = (($x) => F.implode(", ", S($x))));
($tests = I($wpdb.get_var((("SELECT COUNT(*) FROM " + Z(shpil_table("notify"))) + " WHERE event = 'test' AND channel = 'email' AND status = 'sent'"))));
return L(M("key", "phone", "done", !ID(G($c, "phone"), G(G($d, "contacts"), "phone")), "title", "Телефон барбершопа", "hint", "Сейчас стоит ненастоящий номер.", "link", "#/contacts"), M("key", "email", "done", (!ID(G($c, "email"), G(G($d, "contacts"), "email")) && !ID(G($n, "owner_email"), G(G($d, "notify"), "owner_email"))), "title", "Почта на сайте и для уведомлений", "hint", "На неё приходят новые записи.", "link", "#/contacts"), M("key", "legal", "done", (!B(F.preg_match("/Фамилия|0{8}/u", S(G($c, "legal")))) && ("" !== G($c, "legal"))), "title", "Реквизиты: ИП или ООО, ИНН, ОГРН", "hint", "Без них нельзя принимать заявки и продавать сертификаты.", "link", "#/contacts/legal"), M("key", "photo", "done", !B($nopic), "title", "Портреты мастеров", "hint", (B($nopic) ? (("Без фото: " + Z(CB($list)(S($nopic)))) + ".") : ""), "link", "#/masters"), M("key", "schedule", "done", (B($ms) && !B($nosch)), "title", "График каждого мастера", "hint", (B($nosch) ? (("Нет графика: " + Z(CB($list)(S($nosch)))) + ".") : ""), "link", "#/masters"), M("key", "access", "done", (B($ms) && !B($noin)), "title", "Вход для мастеров", "hint", (B($noin) ? (("Ещё не приглашены: " + Z(CB($list)(S($noin)))) + ".") : ""), "link", "#/masters"), M("key", "mail", "done", (CMP($tests, 0) > 0), "title", "Проверочное письмо", "hint", "Отправьте себе одно: так видно, что письма доходят.", "link", "#/notify"));
}
function shpil_me_boot() { let $u = null, $m = null;
($u = F.wp_get_current_user());
($m = shpil_master(shpil_current_master_id()));
F.update_user_meta(S(P($u, "ID")), "shpil_seen", shpil_mysql_now());
return M("user", M("id", S(P($u, "ID")), "name", S(P($u, "display_name")), "owner", shpil_can_manage(), "master_id", S((G($m, "id") ?? 0))), "me", S($m), "now", shpil_now_iso(), "today", shpil_today(), "shop", M("phone", E.fmt_phone(shpil_settings("contacts.phone")), "phone_raw", shpil_settings("contacts.phone")), "asked", shpil_me_asked(S((G($m, "id") ?? 0))));
}
function shpil_me_asked($master) { $master = I($master); let $rows = null;
($rows = $wpdb.get_results((("SELECT * FROM " + Z(shpil_table("requests"))) + " WHERE kind = 'dayoff' AND status = 'new' ORDER BY id DESC LIMIT 50"), S(C.ARRAY_A)));
return F.array_values(F.array_map((($r) => M("id", I(G($r, "id")), "text", S(G($r, "message")))), F.array_filter(S((B($rows) ? $rows : L())), (($r) => ($master === I((G(shpil_unjson(S(G($r, "data"))), "master_id") ?? 0)))))));
}
function shpil_me_view($b, $full = false) { $full = B($full); let $r = null, $keep = null;
($r = S((B($full) ? shpil_a_booking_full(S($b)) : shpil_a_booking_row(S($b)))));
($keep = L("id", "number", "status", "status_text", "date", "date_text", "start", "end", "start_min", "end_min", "duration", "duration_text", "master_id", "what", "drink_text", "wish", "comment", "acts", "updated", "lang"));
return ADD(F.array_intersect_key(S($r), F.array_flip(S($keep))), M("client", S((B(G($r, "client")) ? F.array_intersect_key(S(G($r, "client")), F.array_flip(L("name", "phone", "phone_raw", "visits", "note", "gone"))) : null)), "services", F.array_map((($s) => M("id", S(G($s, "id")), "title", S(G($s, "title")), "duration", S(G($s, "duration")))), S(G($r, "services"))), "goods", F.array_map((($g) => M("title", S(G($g, "title")), "qty", S(G($g, "qty")))), S(G($r, "goods")))));
}
function shpil_me_day($req) { let $date = null, $d = null, _1;
($date = S((B(shpil_is_date(S(G($req, "date")))) ? G($req, "date") : shpil_today())));
($d = shpil_a_day_data(S($date), shpil_current_master_id()));
(_1 = F.array_map((($b) => shpil_me_view(shpil_booking(S(G($b, "id"))))), S(G($d, "bookings"))), ($d = W($d)).set("bookings", _1));
return S($d);
}
function shpil_me_days($req) { 
return shpil_a_days_data(S($req), shpil_current_master_id());
}
function shpil_me_own($id) { $id = I($id); let $b = null;
($b = shpil_booking(S($id)));
return S(((B($b) && ID(G($b, "master_id"), shpil_current_master_id())) ? $b : shpil_error("not_found", "Запись не найдена.", 404)));
}
function shpil_me_booking($req) { let $b = null;
($b = shpil_me_own(I(G($req, "id"))));
return S((F.is_wp_error(S($b)) ? $b : M("booking", shpil_me_view(S($b), true))));
}
function shpil_me_booking_patch($req) { let $b = null, $res = null;
($b = shpil_me_own(I(G($req, "id"))));
if (F.is_wp_error(S($b))) {
return S($b);
}
($res = shpil_booking_edit(S($b), F.array_intersect_key(shpil_body(S($req)), F.array_flip(L("date", "start", "status", "comment")))));
return S((F.is_wp_error(S($res)) ? $res : M("booking", shpil_me_view(S($res), true))));
}
function shpil_me_slots($req) { let $b = null, $q = null, $r = null;
($b = shpil_me_own(I(G($req, "exclude"))));
if (F.is_wp_error(S($b))) {
return S($b);
}
($q = M("services", F.array_column(S(G($b, "items")), "service_id"), "master", S(G($b, "master_id")), "admin", true, "exclude_booking", S(G($b, "id"))));
if (!B(shpil_is_date(S(G($req, "date"))))) {
return E.days(shpil_world_for(S($b)), S($q));
}
($r = E.slots(shpil_world_for(S($b), S(G($req, "date")), S(G($req, "date"))), ADD(S($q), M("date", S(G($req, "date"))))));
return M("slots", F.array_map((($s) => M("start", S(G($s, "start")), "min", S(G($s, "min")))), S(G($r, "slots"))));
}
function shpil_me_block($req) { 
return shpil_block_save(shpil_current_master_id(), shpil_body(S($req)));
}
function shpil_me_block_delete($req) { 
$wpdb.delete(shpil_table("blocks"), M("id", I(G($req, "id")), "master_id", shpil_current_master_id()));
return M("deleted", true);
}
function shpil_me_dayoff($req) { let $p = null, $from = null, $to = null, $fields = null, $ok = null, $m = null, $note = null, $when = null, $row = null, _1;
($p = shpil_body(S($req)));
($from = S((G($p, "from") ?? null)));
($to = S((B(_1 = (G($p, "to") ?? "")) ? _1 : $from)));
($fields = L());
if ((!B(shpil_is_date(S($from))) || !B(shpil_is_date(S($to))))) {
($fields = W($fields)).set("from", "Выберите день.");
} else if ((F.strcmp(S($from), shpil_today()) < 0)) {
($fields = W($fields)).set("from", "Этот день уже прошёл.");
} else if ((F.strcmp(S($from), S($to)) > 0)) {
($fields = W($fields)).set("to", "Конец раньше начала.");
}
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
($m = shpil_master(shpil_current_master_id()));
($note = shpil_str(S((G($p, "note") ?? "")), 200));
($when = (Z(E.fmt_date(S($from))) + (!ID($from, $to) ? (" – " + Z(E.fmt_date(S($to)))) : "")));
($row = M("kind", "dayoff", "name", S(G($m, "name")), "phone", "", "email", "", "message", (Z($when) + (("" !== $note) ? (": " + Z($note)) : "")), "data", shpil_json(M("master_id", S(G($m, "id")), "from", S($from), "to", S($to), "note", S($note))), "status", "new", "created", shpil_mysql_now()));
$wpdb.insert(shpil_table("requests"), S($row));
shpil_notify_request(ADD(M("id", I(P($wpdb, "insert_id"))), S($row)));
return new X.WP_REST_Response(M("asked", shpil_me_asked(S(G($m, "id")))), 201);
}
function shpil_cron_schedule() { 
if (!B(F.wp_next_scheduled("shpil_cron_minute"))) {
F.wp_schedule_event((F.time() + 60), "shpil_minute", "shpil_cron_minute");
}
if (!B(F.wp_next_scheduled("shpil_cron_daily"))) {
F.wp_schedule_event((F.time() + 3600), "daily", "shpil_cron_daily");
}
return null;
}
function shpil_cron_unschedule() { 
F.wp_clear_scheduled_hook("shpil_cron_minute");
F.wp_clear_scheduled_hook("shpil_cron_daily");
return null;
}
function shpil_cron_minute_run() { 
return M("expired", shpil_expire_holds(), "reminders", shpil_send_reminders(), "mornings", shpil_notify_mornings(), "sent", shpil_notify_process(50));
}
function shpil_expire_holds() { let $ids = null, $id = null, $b = null;
($ids = $wpdb.get_col($wpdb.prepare((("SELECT id FROM " + Z(shpil_table("bookings"))) + " WHERE status = 'pending_payment' AND hold_until IS NOT NULL AND hold_until < %s"), shpil_mysql_now())));
for (const e144 of VALS($ids)) {
$id = S(e144);
($b = shpil_booking(I($id)));
if (B(shpil_booking_update(S(G($b, "id")), M("status", "cancelled_client", "hold_until", null), shpil_history_push(S($b), "system", "hold_expired", "pending_payment", "cancelled_client"), "pending_payment"))) {
shpil_booking_release(S($b), "system");
F.do_action("shpil_booking_expired", shpil_booking(S(G($b, "id"))));
}
}
return I(F.count(S($ids)));
}
function shpil_send_reminders() { let $now = null, $n = null, $rows = null, $r = null, $left = null, $bits = null, $b = null;
($now = shpil_now());
($n = 0);
($rows = $wpdb.get_results($wpdb.prepare((("SELECT id, date, start_min, reminded FROM " + Z(shpil_table("bookings"))) + " WHERE status = 'confirmed' AND date BETWEEN %s AND %s"), $now.format("Y-m-d"), $now.modify("+2 days").format("Y-m-d")), S(C.ARRAY_A)));
for (const e145 of VALS((B($rows) ? $rows : L()))) {
$r = S(e145);
($left = (N(shpil_at(S(G($r, "date")), I(G($r, "start_min"))).getTimestamp()) - N($now.getTimestamp())));
($bits = I(G($r, "reminded")));
($b = null);
if ((((CMP($left, 0) > 0) && (CMP($left, (2 * N(C.HOUR_IN_SECONDS))) <= 0)) && !B((N($bits) & 2)))) {
($b = shpil_booking(I(G($r, "id"))));
shpil_notify_booking_client(S($b), "remind_soon");
($bits = N($bits) | 3);
} else if ((((CMP($left, (2 * N(C.HOUR_IN_SECONDS))) > 0) && (CMP($left, C.DAY_IN_SECONDS) <= 0)) && !B((N($bits) & 1)))) {
($b = shpil_booking(I(G($r, "id"))));
shpil_notify_booking_client(S($b), "remind_day");
($bits = N($bits) | 1);
}
if (B($b)) {
$wpdb.update(shpil_table("bookings"), M("reminded", S($bits)), M("id", S(G($b, "id"))));
$n++;
}
}
return I(S($n));
}
function shpil_cron_daily_run() { let $years = null, $edge = null, $ids = null, $id = null;
($years = F.max(1, I(shpil_settings("privacy.anonymize_years"))));
($edge = shpil_now().modify(("-" + Z($years) + " years")).format("Y-m-d"));
($ids = $wpdb.get_col($wpdb.prepare((((("SELECT c.id FROM " + Z(shpil_table("clients"))) + " c WHERE c.anonymized = 0 AND c.updated < %s AND NOT EXISTS (SELECT 1 FROM ") + Z(shpil_table("bookings"))) + " b WHERE b.client_id = c.id AND b.date >= %s)"), (Z($edge) + " 00:00:00"), S($edge))));
for (const e146 of VALS($ids)) {
$id = S(e146);
shpil_client_forget(I($id));
}
$wpdb.query($wpdb.prepare((("DELETE FROM " + Z(shpil_table("requests"))) + " WHERE created < %s"), (Z($edge) + " 00:00:00")));
$wpdb.query($wpdb.prepare((("UPDATE " + Z(shpil_table("bookings"))) + " SET wish = '', comment = '' WHERE date < %s"), S($edge)));
$wpdb.query($wpdb.prepare((("UPDATE " + Z(shpil_table("orders"))) + " SET comment = '' WHERE created < %s"), (Z($edge) + " 00:00:00")));
$wpdb.query($wpdb.prepare((("UPDATE " + Z(shpil_table("certs"))) + " SET buyer = '{}', recipient = '{}' WHERE valid_till < %s"), S($edge)));
$wpdb.query($wpdb.prepare((("UPDATE " + Z(shpil_table("promo_uses"))) + " SET phone = '' WHERE created < %s"), (Z($edge) + " 00:00:00")));
$wpdb.query($wpdb.prepare((("DELETE FROM " + Z(shpil_table("notify"))) + " WHERE status <> 'queued' AND created < %s"), shpil_now().modify("-90 days").format("Y-m-d H:i:s")));
return I(F.count(S($ids)));
}
function shpil_texts_def() { 
return S((st_texts_def_d_2 ??= M("hero_over", L("home", "Первый экран: строка над словом «Шпиль»", "Барбершоп в центре Петербурга", "Barbershop in central St Petersburg", "line"), "hero_tag", L("home", "Первый экран: главная строка", "Точность до *острия*", "Precise to the *point*", "line"), "hero_sub", L("home", "Первый экран: пояснение", "Стрижки, борода и королевское бритьё. С 2017 года.", "Haircuts, beards and royal shaves. Since 2017.", "line"), "hero2_title", L("home", "Первый экран, второй кадр: заголовок", "Борода — *наша* специальность", "Beards are *our* speciality", "line"), "hero2_text", L("home", "Первый экран, второй кадр: текст", "Форма, контур и горячее полотенце. Мастер подбирает линию под лицо, а не под моду.", "Shape, contour and a hot towel. Your barber draws the line to suit your face, not the fashion.", "line"), "hero3_title", L("home", "Первый экран, третий кадр: заголовок", "Час — *только* ваш", "The hour is *all* yours", "line"), "hero3_text", L("home", "Первый экран, третий кадр: текст", "60 минут на стрижку, кофе к приходу и мастер, который не торопится.", "Sixty minutes for a haircut, coffee on arrival and a barber who takes his time.", "line"), "facts_label", L("home", "Подход: надпись", "Подход", "Our approach", "line"), "facts_title", L("home", "Подход: заголовок", "Здесь *не спешат*", "Nobody *rushes* here", "line"), "facts", L("home", "Подход: три факта", "60 минут | Столько длится стрижка: консультация, мытьё, стрижка и укладка. Следующий гость не ждёт у вас за спиной.\nОпасная бритва | Контур бороды и шею бреем опасной бритвой, с горячим полотенцем. Лезвие новое для каждого гостя.\nКофе к приходу | Выберите напиток, когда записываетесь. Он будет готов, когда вы откроете дверь.", "60 minutes | That is how long a haircut takes: consultation, wash, cut and styling. Nobody is queuing behind your chair.\nStraight razor | We shave the beard line and the neck with a straight razor and a hot towel. A new blade for every guest.\nCoffee on arrival | Choose a drink when you book, and it will be ready when you walk in.", "list"), "srv_label", L("home", "Услуги: надпись", "Услуги и цены", "Services & prices", "line"), "srv_title", L("home", "Услуги: заголовок", "Сколько *стоит*", "What it *costs*", "line"), "srv_text", L("home", "Услуги: пояснение", "Цена «от» у барбера. У топ-барбера и арт-директора дороже, точную сумму увидите при записи.", "“From” is the price with a barber. A senior barber or the art director costs more: you will see the exact price when you book.", "line"), "beard_label", L("home", "Борода: надпись", "Борода", "Beard", "line"), "beard_title", L("home", "Борода: заголовок", "Сначала форма, *потом длина*", "Shape first, *length second*", "line"), "beard_text", L("home", "Борода: текст", "Смотрим на овал лица и на то, как растёт борода. Длину снимаем ножницами и машинкой, контур ведём опасной бритвой. В конце горячее полотенце и масло.", "We look at the shape of your face and the way your beard grows. Scissors and clippers take care of the length, a straight razor draws the line. A hot towel and oil to finish.", "text"), "masters_label", L("home", "Мастера: надпись", "Мастера", "Barbers", "line"), "masters_title", L("home", "Мастера: заголовок", "Выберите *своего*", "Choose *yours*", "line"), "masters_text", L("home", "Мастера: пояснение", "Время на карточках живое: это ближайшее свободное окно.", "The times on the cards are live: each one is the next free slot.", "line"), "shop_label", L("home", "Магазин: надпись", "Магазин", "Shop", "line"), "shop_title", L("home", "Магазин: заголовок", "Наша линия *для дома*", "Our own line, *for home*", "line"), "shop_text", L("home", "Магазин: пояснение", "Средства, которыми мы работаем сами. Заказываете на сайте, забираете в барбершопе или на визите.", "The same products we use ourselves. Order online and pick them up at the barbershop or at your next visit.", "line"), "works_label", L("home", "Работы: надпись", "Работы", "Our work", "line"), "works_title", L("home", "Работы: заголовок", "Стрижки, борода, *бритьё*", "Haircuts, beards, *shaves*", "line"), "gift_label", L("home", "Сертификат: надпись", "Подарочный сертификат", "Gift card", "line"), "gift_title", L("home", "Сертификат: заголовок", "Подарите час *покоя*", "Give an hour of *quiet*", "line"), "gift_text", L("home", "Сертификат: текст", "На сумму или на услугу. Пришлём письмом или положим в конверт. Действует 12 месяцев, а остаток не сгорает: вернём деньги по заявлению.", "For an amount or a service. By email or in an envelope. Valid for 12 months, and the unused balance is never lost: we refund it on request.", "text"), "offers_label", L("home", "Акции: надпись", "Акции", "Offers", "line"), "offers_title", L("home", "Акции: заголовок", "Когда *дешевле*", "When it *costs less*", "line"), "offers_text", L("home", "Акции: пояснение", "Нажмите кнопку у нужной строки, и промокод подставится сам: в записи или в корзине.", "Press the button next to an offer and the code is filled in for you, in the booking or in the cart.", "line"), "faq_label", L("home", "Вопросы: надпись", "Вопросы", "Questions", "line"), "faq_title", L("home", "Вопросы: заголовок", "Спрашивают *чаще всего*", "What people *ask most*", "line"), "faq", L("home", "Вопросы и ответы", "Сколько длится стрижка? | 60 минут: консультация, мытьё, стрижка и укладка. Вместе с бородой полтора часа.\nМожно прийти без записи? | Да, если кресло свободно. Лучше записаться: тогда время точно ваше.\nКак отменить или перенести? | По ссылке из письма, не позже чем за 2 часа до визита. Если времени осталось меньше, позвоните.\nКак оплатить? | В барбершопе: картой, по СБП, наличными или подарочным сертификатом.\nЧто будет, если я опоздаю? | Ждём 15 минут. Потом сократим услугу или предложим другое время, если следующий гость уже пришёл.\nГде оставить машину? | На городской платной парковке, ближайшая на Большой Конюшенной.\nСтрижёте юношей? | Да, с 12 лет.", "How long does a haircut take? | 60 minutes: consultation, wash, cut and styling. With a beard trim, an hour and a half.\nCan I come without a booking? | Yes, if a chair is free. Booking is safer: the time is definitely yours.\nHow do I cancel or move my booking? | Use the link in your email, no later than 2 hours before the visit. If there is less time left, please call.\nHow can I pay? | At the barbershop: by card, in cash, with a gift card or by SBP, the Russian instant bank transfer.\nWhat if I am late? | We wait for 15 minutes. After that we may shorten the service or offer another time if the next guest is already here.\nWhere can I park? | There is paid street parking; the nearest is on Bolshaya Konyushennaya.\nDo you cut teenagers’ hair? | Yes, from the age of 12.", "list"), "contacts_label", L("contacts", "Контакты: надпись", "Контакты", "Contacts", "line"), "contacts_title", L("contacts", "Контакты: заголовок", "Тёмная дверь с *латунной табличкой*", "A dark door with a *brass plate*", "line"), "contacts_way", L("contacts", "Как добраться", "6 минут пешком от метро «Невский проспект», выход к каналу Грибоедова. По Невскому до Малой Конюшенной, по ней до Шведского переулка, налево.", "Six minutes on foot from Nevsky Prospekt metro station: take the exit to the Griboyedov Canal. Walk along Nevsky to Malaya Konyushennaya, follow it to Shvedsky Lane and turn left.", "text"), "contacts_park", L("contacts", "Парковка", "Городская платная, ближайшая на Большой Конюшенной.", "Paid street parking, the nearest is on Bolshaya Konyushennaya.", "line"), "ask_title", L("contacts", "Форма вопроса: заголовок", "Спросите *у нас*", "Ask *us*", "line"), "ask_text", L("contacts", "Форма вопроса: пояснение", "Перезвоним или напишем в часы работы.", "We will call or write back during opening hours.", "line"), "services_lead", L("pages", "Страница «Услуги и цены»: вступление", "Три уровня мастеров, три цены. В длительность уже входят консультация и укладка.", "Three levels of barber, three prices. The time already includes a consultation and styling.", "line"), "levels_title", L("pages", "Уровни мастеров: заголовок", "Чем отличаются *уровни*", "What the *levels* mean", "line"), "levels", L("pages", "Уровни мастеров", "Барбер | От трёх лет в профессии. Уверенно делает все стрижки и укладки из прайса.\nТоп-барбер | От семи лет. Сложные переходы, форма бороды, камуфляж седины.\nАрт-директор | Учит остальных. Классика, бритьё опасной бритвой и случаи, за которые не берутся другие.", "Barber | Three years or more in the trade. Confident with every cut and style on the list.\nSenior barber | Seven years or more. Difficult fades, beard shaping, grey blending.\nArt director | Teaches the others. Classic cuts, straight-razor shaves and the jobs nobody else will take on.", "list"), "masters_lead", L("pages", "Страница «Мастера»: вступление", "У каждого мастера своя рука. Если всё равно, к кому, выберите при записи «Любой мастер»: найдём ближайшее время.", "Every barber has a style of his own. If you do not mind who cuts your hair, choose “Any barber” when you book and we will find the earliest time.", "line"), "shop_lead", L("pages", "Страница «Магазин»: вступление", "Собственная линия «Шпиль» и аксессуары. Заказываете здесь, платите и забираете в барбершопе.", "Our own Shpil line and accessories. Order here, pay and pick up at the barbershop.", "line"), "shop_rules", L("pages", "Магазин: как получить заказ", "Заберёте сами | Соберём за час и будем хранить 7 дней.\nИли на визите | Добавьте товары прямо в запись. Мастер отдаст их, когда вы придёте.\nОплата на месте | Картой, по СБП или наличными. Сначала посмотрите товар, потом решите.", "Pick it up yourself | Ready in an hour, kept for 7 days.\nOr at your visit | Add products to your booking, and your barber will hand them over.\nPay on the spot | By card, SBP or cash. Look at the product first, then decide.", "list"), "gifts_lead", L("pages", "Страница «Сертификаты»: вступление", "Сумма или услуга, имя и пара слов от себя. Карточка рядом сразу покажет, что получится.", "An amount or a service, a name and a few words from you. The card next to the form shows the result as you type.", "line"), "gift_rules", L("pages", "Сертификаты: правила", "12 месяцев | Срок со дня покупки. Не успели: вернём остаток по заявлению.\nНа несколько визитов | Назовите код при записи или на месте. Спишем стоимость, остаток сохранится.\nОплата в барбершопе | Картой, по СБП или наличными. После неё сертификат сразу работает.", "12 months | From the day of purchase. If you run out of time, we refund the balance on request.\nFor several visits | Give the code when you book or at the barbershop. We deduct the price and keep the balance.\nPay at the barbershop | By card, SBP or cash. The gift card is active right after that.", "list"), "gift_rules_title", L("pages", "Сертификаты: правила, заголовок", "Как он *работает*", "How it *works*", "line"), "gift_check", L("pages", "Сертификаты: проверка остатка", "Сколько *осталось*", "What is *left* on the card", "line"), "works_lead", L("pages", "Страница «Работы»: вступление", "Понравилось что-то одно? Покажите мастеру, этого достаточно.", "See something you like? Just show it to your barber.", "line"), "offers_lead", L("pages", "Страница «Акции»: вступление", "Скидки без мелкого шрифта: все условия в самой строке.", "Discounts with no small print: all the conditions are in the line itself.", "line"), "booking_lead", L("pages", "Страница «Онлайн-запись»: вступление", "Четыре шага и одна минута. Подтверждение придёт на почту.", "Four steps, one minute. The confirmation comes by email.", "line"), "about_lead", L("pages", "Страница «О нас»: вступление", "Три кресла в Шведском переулке. С 2017 года.", "Three chairs in Shvedsky Lane. Since 2017.", "line"), "about_text", L("pages", "О нас: рассказ", "Глеб открыл «Шпиль» в 2017 году, в пяти минутах от Невского. Задача была простая: место, где можно молчать, если устал, и подробно объяснить, если важно.\n\nНазвание пришло от шпиля Адмиралтейства. Он тонкий, прямой и виден издалека. Того же мы хотим от своей работы: чистый контур, ровный переход и ни одного лишнего движения.\n\nКресел у нас три, мастеров тоже три. На стрижку отводим час, поэтому в зале тихо и никто не сидит в очереди.", "Gleb opened Shpil in 2017, five minutes from Nevsky Prospekt. The idea was simple: a place where you can keep quiet if you are tired and go into every detail if it matters.\n\nShpil is Russian for “spire”. The name comes from the spire of the Admiralty: thin, straight and visible from afar. We want the same from our work: a clean line, an even fade and not a single wasted movement.\n\nWe have three chairs and three barbers. A haircut gets a full hour, so the room is quiet and nobody sits in a queue.", "text"), "foot_line", L("contacts", "Подвал: строка под логотипом", "Барбершоп в Шведском переулке. С 2017 года.", "A barbershop in Shvedsky Lane. Since 2017.", "line"))));
}
function shpil_text($key, $lang) { $key = Z($key); $lang = Z($lang);
return Z(Z((G(G(AR(F.get_option("shpil_texts", L())), $key), $lang) ?? (G(G(shpil_texts_def(), $key), (("en" === $lang) ? 3 : 2)) ?? ""))));
}
function shpil_nbsp($s) { $s = Z($s); let $nb = null;
($nb = " ");
($s = F.preg_replace("/(?<=^|[\\s«„“(\\x{00A0}])(в|к|с|у|о|а|и|я|на|по|от|до|из|за|не|ни|со|об|во|ко|но|для|при|без|a|an|the|St|Saint)[ ]+/iu", ("$1" + Z($nb)), S($s)));
($s = F.preg_replace("/(?<=\\p{L})[ ]+(?=(?:19|20)\\d\\d\\b)/u", S($nb), S($s)));
($s = F.preg_replace("/[ ]+(—|–)[ ]+/u", (Z($nb) + "$1 "), S($s)));
return Z(F.preg_replace("/(\\d)[ ]+(?=[\\p{L}₽%]|\\d{3}\\b)/u", ("$1" + Z($nb)), S($s)));
}
function shpil_rich($s, $blocks = false) { $s = Z($s); $blocks = B($blocks); let $f = null;
($f = (($x) => F.nl2br(F.preg_replace("/\\*([^*\\n]+)\\*/u", "<em>$1</em>", shpil_nbsp(F.esc_html(F.trim(S($x))))), false)));
return Z(S((B($blocks) ? F.implode("", F.array_map((($p) => (("<p>" + Z(CB($f)(S($p)))) + "</p>")), F.preg_split("/\\R{2,}/u", F.trim(S($s))))) : CB($f)(S($s)))));
}
function shpil_list($s) { $s = Z($s); let $out = null, $line = null, $p = null;
($out = L());
for (const e147 of VALS(F.preg_split("/\\R/u", F.trim(S($s))))) {
$line = S(e147);
($p = F.array_map("trim", F.explode("|", S($line), 2)));
if (("" !== G($p, 0))) {
($out = W($out)).push(M("t", shpil_rich(S(G($p, 0))), "d", shpil_rich(S((G($p, 1) ?? "")))));
}
}
return S($out);
}
function shpil_texts($lang) { $lang = Z($lang); let $k = null, $d = null, $s = null, _1;
if (!(G(st_texts_c_3, $lang) != null)) {
for (const e148 of IT(shpil_texts_def())) {
$k = e148[0]; $d = S(e148[1]);
($s = shpil_text(S($k), S($lang)));
(st_texts_c_3 = W(st_texts_c_3)).sub($lang).set($k, S((("list" === G($d, 4)) ? shpil_list(S($s)) : shpil_rich(S($s), ("text" === G($d, 4))))));
}
if (B(shpil_editing())) {
(_1 = shpil_edit_marks(S(G(st_texts_c_3, $lang))), (st_texts_c_3 = W(st_texts_c_3)).set($lang, _1));
}
}
return S(G(st_texts_c_3, $lang));
}
function shpil_ui($lang) { $lang = Z($lang); let $t = null;
($t = M("book", L("Записаться", "Book"), "book_visit", L("Записаться", "Book a visit"), "call", L("Позвонить", "Call"), "menu", L("Меню", "Menu"), "close", L("Закрыть", "Close"), "cart", L("Корзина", "Cart"), "add", L("В корзину", "Add to cart"), "out", L("Нет в наличии", "Out of stock"), "skip", L("Перейти к содержанию", "Skip to content"), "home", L("Главная", "Home"), "to_home", L("На главную", "Go to the home page"), "from", L("от", "from"), "nearest", L("ближайшее: ", "next free: "), "nearest_any", L("Ближайшее время: ", "Next free time: "), "today", L("Сегодня есть время: ", "Free today: "), "all_services", L("Все услуги и цены", "All services and prices"), "all_shop", L("Весь магазин", "Visit the shop"), "all_works", L("Все работы", "See all our work"), "all_offers", L("Все акции", "All offers"), "services", L("Услуги и цены", "Services & prices"), "pick_master", L("Выбрать мастера", "Choose a barber"), "service", L("Услуга", "Service"), "time", L("Время", "Time"), "price", L("Цена", "Price"), "gift", L("Подарить", "Give a gift card"), "any_service", L("не делает", "not offered"), "years", L("В профессии с %s года", "In the trade since %s"), "since", L("с", "since"), "more_about", L("О мастере", "About the barber"), "price_at", L("Цены *мастера*", "This barber’s *prices*"), "other_masters", L("Другие *мастера*", "Other *barbers*"), "all", L("Все", "All"), "how", L("Как использовать", "How to use"), "ingredients", L("Из чего сделано", "What it is made of"), "maker", L("Кто и где сделал", "Who made it and where"), "maker_l", L("Производитель", "Made by"), "country_l", L("Страна", "Country"), "shelf_l", L("Срок годности", "Shelf life"), "related", L("С этим *берут*", "Goes well *with it*"), "add_visit", L("Добавить к визиту", "Add to my visit"), "pickup", L("Как *получить*", "How to *get it*"), "pay_note", L("Оплата при получении в барбершопе. Соберём", "Pay on pickup at the barbershop. Ready"), "address", L("Адрес", "Address"), "hours", L("Часы", "Hours"), "way", L("Как добраться", "Getting here"), "park", L("Парковка", "Parking"), "phone", L("Телефон", "Phone"), "email", L("Почта", "Email"), "write", L("Связаться", "Get in touch"), "route", L("Маршрут", "Directions"), "yandex", L("Яндекс Карты", "Yandex Maps"), "gis", L("2ГИС", "2GIS"), "map_open", L("Показать подробную карту", "Show a detailed map"), "osm", L("© участники OpenStreetMap", "© OpenStreetMap contributors"), "map_alt", L("Карта: Шведский переулок между Малой и Большой Конюшенной", "Map: Shvedsky Lane between Malaya and Bolshaya Konyushennaya streets"), "code", L("Промокод", "Promo code"), "to_shop", L("В магазин", "Go to the shop"), "loading", L("Загружаем…", "Loading…"), "late", L("Если ничего не появилось, позвоните нам:", "If nothing appears, please call us:"), "nojs", L("Чтобы сделать это на сайте, включите JavaScript. Или позвоните нам:", "Please switch on JavaScript to do this online. Or call us:"), "docs", L("Документы", "Documents"), "cookies", L("Настройки cookies", "Cookie settings"), "studio", L("Сделано в студии «Вывеска»", "Made by the Vyveska studio"), "other_lang", L("English", "Русский"), "nf_title", L("Здесь *пусто*", "Nothing *here*"), "nf_text", L("Такой страницы нет. Может быть, адрес изменился.", "This page does not exist. The address may have changed."), "cuts", L("Стрижки", "Haircuts"), "beards", L("Борода", "Beards"), "shaves", L("Бритьё", "Shaves"), "free", L("свободно", "free"), "inside", L("Что внутри", "What is inside")));
return F.array_map((($p) => S(G($p, (("en" === $lang) ? 1 : 0)))), S($t));
}
function shpil_dative($name) { $name = Z($name);
if (B(F.preg_match("/[аяАЯ]$/u", S($name)))) {
return Z((F.mb_substr(S($name), 0, (-1)) + "е"));
}
if (B(F.preg_match("/[йьЙЬ]$/u", S($name)))) {
return Z((F.mb_substr(S($name), 0, (-1)) + "ю"));
}
return Z(S((B(F.preg_match("/[бвгджзклмнпрстфхцчшщ]$/iu", S($name))) ? (Z($name) + "у") : $name)));
}
function shpil_editing() { 
return B(((((G($_GET, "shpil_edit") != null) && !F.is_admin()) && !B(F.wp_is_serving_rest_request())) && B(shpil_can_manage())));
}
function shpil_edit_marks($x) { let $m = null, $k = null, $v = null;
($m = (($k, $html) => { $k = Z($k); $html = Z($html);  return ("<!--x:" + Z($k) + "-->" + Z($html) + "<!--/x-->"); }));
for (const e149 of IT($x)) {
$k = e149[0]; $v = S(e149[1]);
($x = W($x)).set($k, S((F.is_array(S($v)) ? F.array_map((($i, $it) => M("t", CB($m)(("" + Z($k) + "." + Z($i) + ".t"), S(G($it, "t"))), "d", CB($m)(("" + Z($k) + "." + Z($i) + ".d"), S(G($it, "d"))))), F.array_keys(S($v)), S($v)) : CB($m)(S($k), S($v)))));
}
return S($x);
}
function shpil_edit_head() { 
OUT((("<link rel=\"stylesheet\" href=\"" + F.esc_url(shpil_asset("css/frame-edit.css"))) + "\">"));
F.wp_print_script_tag(M("type", "module", "src", shpil_asset("js/admin/frame.js")));
return null;
}
function shpil_info_vars($lang) { $lang = Z($lang); let $c = null, $s = null;
($c = shpil_contacts(S($lang)));
($s = shpil_settings());
return M("legal", S(G($c, "legal")), "phone", S(G($c, "phone")), "email", S(G($c, "email")), "address", S(G($c, "address")), "hours", S(G($c, "hours")), "site", Z(F.wp_parse_url(F.home_url(), S(C.PHP_URL_HOST))), "late", E.fmt_count(I(G(G($s, "booking"), "late_min")), "min", S($lang)), "cancel", E.fmt_span(I(G(G($s, "booking"), "cancel_window_min")), S($lang)), "prepay", E.fmt_rub(I(G(G($s, "booking"), "prepay_value"))), "ready", E.fmt_count(I(G(G($s, "shop"), "ready_hours")), "hour", S($lang)), "keep", E.fmt_count(I(G(G($s, "shop"), "keep_days")), "day", S($lang)), "months", E.fmt_count(I(G(G($s, "certs"), "valid_months")), "month", S($lang)), "cert_min", E.fmt_rub(I(G(G($s, "certs"), "min"))), "cert_max", E.fmt_rub(I(G(G($s, "certs"), "max"))), "years", E.fmt_count(I(G(G($s, "privacy"), "anonymize_years")), "year", S($lang)));
}
function shpil_doc_posts($key) { $key = Z($key); let $p = null, $r = null;
($p = S((G(shpil_pages(), $key) ?? null)));
if ((!B($p) || !(G($p, "law") != null))) {
return null;
}
($r = F.array_filter(M("ru", F.get_page_by_path(S(G(G($p, "slug"), "ru"))), "en", F.get_page_by_path(S(G(G($p, "slug"), "en"))))));
return S(((G($r, "ru") != null) ? $r : null));
}
function shpil_doc_html($content, $lang) { $content = Z($content); $lang = Z($lang); let $v = null, $h = null;
($v = shpil_info_vars(S($lang)));
($h = Z(F.preg_replace(L("/<!--.*?-->/s", "/\\sclass=\"[^\"]*\"/", "/>\\s+</"), L("", "", "><"), S($content))));
return Z(F.trim(Z(F.preg_replace_callback("/\\[shpil_info key=\"([a-z_]+)\"\\]/", (($m) => ((G($v, G($m, 1)) != null) ? (((("<span data-k=\"" + Z(G($m, 1))) + "\" contenteditable=\"false\">") + F.esc_html(S(G($v, G($m, 1))))) + "</span>") : "")), S($h)))));
}
function shpil_doc_out($key, $posts) { $key = Z($key); let $r = null, $lang = null, $p = null, $base = null, _1;
($r = M("key", S($key), "title", S(G(G(G(shpil_pages(), $key), "title"), "ru")), "changed", false));
for (const e150 of IT($posts)) {
$lang = e150[0]; $p = S(e150[1]);
($base = Z(F.get_post_meta(S(P($p, "ID")), "_shpil_doc_base", true)));
(_1 = (B(G($r, "changed")) || (("" !== $base) && !ID($base, P($p, "post_content")))), ($r = W($r)).set("changed", _1));
($r = W($r)).set($lang, shpil_doc_html(S(P($p, "post_content")), S($lang)));
($r = W($r)).sub("url").set($lang, shpil_page_url(S($key), S($lang)));
($r = W($r)).sub("vars").set($lang, F.array_map("strval", shpil_info_vars(S($lang))));
}
return S($r);
}
function shpil_a_doc($req) { let $posts = null;
($posts = shpil_doc_posts(Z(G($req, "key"))));
return S((B($posts) ? M("doc", shpil_doc_out(Z(G($req, "key")), S($posts))) : shpil_error("not_found", "Такого документа нет.", 404)));
}
function shpil_a_doc_put($req) { let $key = null, $posts = null, $in = null, $new = null, $fields = null, $lang = null, $p = null, $ok = null, $html = null;
($key = Z(G($req, "key")));
($posts = shpil_doc_posts(S($key)));
if (!B($posts)) {
return shpil_error("not_found", "Такого документа нет.", 404);
}
($in = shpil_body(S($req)));
($new = L());
($fields = L());
for (const e151 of IT($posts)) {
$lang = e151[0]; $p = S(e151[1]);
if ((!(G($in, $lang) != null) || !F.is_string(S(G($in, $lang))))) {
continue;
}
if ((F.strlen(S(G($in, $lang))) > 400000)) {
($fields = W($fields)).set($lang, "Слишком длинный текст. Уберите лишнее оформление или картинки.");
continue;
}
($new = W($new)).set($lang, F.shpil_doc_blocks(S(G($in, $lang))));
if ((F.mb_strlen(F.trim(F.wp_strip_all_tags(S(G($new, $lang))))) < 20)) {
($fields = W($fields)).set($lang, "Документ не может быть пустым: на него ссылаются формы сайта.");
}
}
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
for (const e152 of IT($new)) {
$lang = e152[0]; $html = S(e152[1]);
($p = S(G($posts, $lang)));
if ((F.trim(S($html)) === F.trim(S(P($p, "post_content"))))) {
continue;
}
if (("" === Z(F.get_post_meta(S(P($p, "ID")), "_shpil_doc_base", true)))) {
F.update_post_meta(S(P($p, "ID")), "_shpil_doc_base", F.wp_slash(S(P($p, "post_content"))));
}
F.wp_update_post(M("ID", S(P($p, "ID")), "post_content", F.wp_slash(S($html))));
}
return M("doc", shpil_doc_out(S($key), shpil_doc_posts(S($key))));
}
function shpil_a_doc_reset($req) { let $key = null, $posts = null, $p = null, $base = null;
($key = Z(G($req, "key")));
($posts = shpil_doc_posts(S($key)));
if (!B($posts)) {
return shpil_error("not_found", "Такого документа нет.", 404);
}
for (const e153 of VALS($posts)) {
$p = S(e153);
($base = Z(F.get_post_meta(S(P($p, "ID")), "_shpil_doc_base", true)));
if (("" !== $base)) {
F.wp_update_post(M("ID", S(P($p, "ID")), "post_content", F.wp_slash(S($base))));
}
}
return M("doc", shpil_doc_out(S($key), shpil_doc_posts(S($key))));
}
function shpil_view($name, $ctx, $lang) { $name = Z($name); $lang = Z($lang); let $f = null;
if ((null === st_view_parts_4)) {
(st_view_parts_4 = L());
for (const e154 of VALS(F.glob((Z(C.SHPIL_DIR) + "templates/site/_*.mustache")))) {
$f = S(e154);
(st_view_parts_4 = W(st_view_parts_4)).set(F.substr(F.basename(S($f), ".mustache"), 1), F.trim(Z(F.file_get_contents(S($f)))));
}
}
return Z(X.Mustache.render(shpil_tpl(("site/" + Z($name))), ADD(S($ctx), shpil_common(S($lang))), S(st_view_parts_4)));
}
function shpil_common($lang) { $lang = Z($lang); let $url = null, $k = null, $p = null;
if ((G(st_common_c_5, $lang) != null)) {
return S(G(st_common_c_5, $lang));
}
($url = L());
for (const e155 of IT(shpil_pages())) {
$k = e155[0]; $p = S(e155[1]);
($url = W($url)).set($k, shpil_page_url(S($k), S($lang)));
}
return S((st_common_c_5 = W(st_common_c_5)).set($lang, M("lang", S($lang), "en", ("en" === $lang), "ru", ("ru" === $lang), "t", shpil_ui(S($lang)), "x", shpil_texts(S($lang)), "url", S($url), "c", shpil_contacts(S($lang)), "r", shpil_rules(S($lang)), "assets", (Z(C.SHPIL_URL) + "assets/"), "year", shpil_now().format("Y"))));
}
function shpil_img($id, $sizes, $alt = "", $size = "large") { $id = I($id); $sizes = Z($sizes); $alt = Z($alt); $size = Z($size); let $s = null;
($s = S((B($id) ? F.wp_get_attachment_image_src(S($id), S($size)) : false)));
if (!B($s)) {
return null;
}
return M("src", S(G($s, 0)), "w", S(G($s, 1)), "h", S(G($s, 2)), "srcset", Z(F.wp_get_attachment_image_srcset(S($id), S($size))), "sizes", S($sizes), "alt", S($alt), "now", false);
}
function shpil_img_now($img) { 
return S((B($img) ? ADD(M("now", true), S($img)) : null));
}
function shpil_img_now_first($items, $n) { $n = I($n); let $i = null, _1;
for (const e156 of VALS(F.array_keys(F.array_slice(S($items), 0, S($n))))) {
$i = S(e156);
(_1 = shpil_img_now(S(G(G($items, $i), "img"))), ($items = W($items)).sub($i).set("img", _1));
}
return S($items);
}
function shpil_contacts($lang) { $lang = Z($lang); let $c = null, $a = null, $b = null, $h = null, $soc = null, $k = null, $title = null, _1;
($c = shpil_settings("contacts"));
(_1 = S(G($c, "geo")), $a = S(G(_1, 0)), $b = S(G(_1, 1)), _1);
($h = shpil_hours(S($lang)));
($soc = L());
for (const e157 of IT(M("vk", "VK", "telegram", "Telegram"))) {
$k = e157[0]; $title = S(e157[1]);
if (!!B(G($c, $k))) {
($soc = W($soc)).push(M("title", S($title), "url", S(G($c, $k))));
}
}
return M("phone", E.fmt_phone(S(G($c, "phone"))), "phone_raw", S(G($c, "phone")), "email", S(G($c, "email")), "legal", shpil_legal(S(G($c, "legal")), S($lang)), "social", S($soc), "address", shpil_nbsp(shpil_t(S(G($c, "address")), S($lang))), "address_short", shpil_nbsp(shpil_t(S(G($c, "address_short")), S($lang))), "metro", shpil_nbsp(shpil_t(S(G($c, "metro")), S($lang))), "hours", S(G($h, "short")), "hours_rows", S(G($h, "rows")), "hours_note", S(G($h, "note")), "yandex", ("https://yandex.ru/maps/?rtext=~" + Z($a) + "," + Z($b) + "&rtt=pd&z=17"), "gis", ("https://2gis.ru/spb/geo/" + Z($b) + "," + Z($a)), "osm", F.sprintf("https://www.openstreetmap.org/export/embed.html?bbox=%F%%2C%F%%2C%F%%2C%F&layer=mapnik&marker=%F%%2C%F", (N($b) - 0.005), (N($a) - 0.0022), ADD(S($b), 0.005), ADD(S($a), 0.0022), S($a), S($b)));
}
function shpil_hours($lang) { $lang = Z($lang); let $en = null, $days = null, $text = null, $rows = null, $w = null, $d = null, $h = null, $n = null, $note = null, $e = null, $iv = null, $when = null;
($en = ("en" === $lang));
($days = S((B($en) ? M(1, "Mon", NX, "Tue", NX, "Wed", NX, "Thu", NX, "Fri", NX, "Sat", NX, "Sun") : M(1, "пн", NX, "вт", NX, "ср", NX, "чт", NX, "пт", NX, "сб", NX, "вс"))));
($text = (($iv) => (B($iv) ? F.implode(", ", F.array_map((($i) => ((Z(E.hhmm(S(G($i, 0)))) + "–") + Z(E.hhmm(S(G($i, 1)))))), S($iv))) : (B($en) ? "closed" : "выходной"))));
($rows = L());
($w = shpil_settings("shop_hours.weekly"));
for (($d = 1); (CMP($d, 7) <= 0); $d++) {
($h = CB($text)(S((G($w, Z($d)) ?? L()))));
($n = (F.count(S($rows)) - 1));
if (((CMP($n, 0) >= 0) && ID(G(G($rows, $n), "h"), $h))) {
($rows = W($rows)).sub($n).set("to", S($d));
} else {
($rows = W($rows)).push(M("from", S($d), "to", S($d), "h", S($h)));
}
}
($rows = F.array_map((($r) => M("d", S(((7 === ((N(G($r, "to")) - N(G($r, "from"))) + 1)) ? (B($en) ? "Every day" : "Ежедневно") : (ID(G($r, "from"), G($r, "to")) ? G($days, G($r, "from")) : ((Z(G($days, G($r, "from"))) + "–") + Z(G($days, G($r, "to"))))))), "h", S(G($r, "h")))), S($rows)));
($note = L());
for (const e159 of VALS(shpil_exceptions(shpil_today(), E.add_days(shpil_today(), 14)))) {
$e = S(e159);
if (("shop" !== G($e, "scope"))) {
continue;
}
($iv = S((("hours" === G($e, "kind")) ? shpil_unjson(S(G($e, "intervals")), L()) : L())));
($when = (Z(E.fmt_date(S(G($e, "date_from")), S($lang), false)) + (!ID(G($e, "date_to"), G($e, "date_from")) ? ("–" + Z(E.fmt_date(S(G($e, "date_to")), S($lang), false))) : "")));
($note = W($note)).push(((Z(shpil_nbsp(S($when))) + " ") + Z((((B($iv) && (1 === F.count(S($iv)))) && ID((G(G(G($w, Z(E.iso_dow(S(G($e, "date_from"))))), 0), 0) ?? null), G(G($iv, 0), 0))) ? ((B($en) ? "until " : "до ") + Z(E.hhmm(S(G(G($iv, 0), 1))))) : CB($text)(S($iv))))));
}
return M("rows", S($rows), "short", F.implode(", ", F.array_map((($r) => ((Z(G($r, "d")) + " ") + Z(G($r, "h")))), S($rows))), "note", F.implode(", ", S($note)));
}
function shpil_book_url($lang, $args = L()) { $lang = Z($lang);
return Z(shpil_page_url("booking", S($lang), S($args)));
}
function shpil_view_service($s, $lang) { $lang = Z($lang); let $p = null, $l = null, $k = null, $t = null;
($p = F.array_filter(S(G($s, "prices")), "is_int"));
($l = L());
for (const e160 of IT(shpil_settings("levels"))) {
$k = e160[0]; $t = S(e160[1]);
($l = W($l)).push(M("level", shpil_t(S($t), S($lang)), "price", S(((G($p, $k) != null) ? E.fmt_rub(S(G($p, $k))) : ""))));
}
return M("id", S(G($s, "id")), "title", shpil_nbsp(S(G($s, "title"))), "desc", shpil_nbsp(S(G($s, "desc"))), "dur", E.fmt_dur(S(G($s, "duration")), S($lang)), "from", S((B($p) ? E.fmt_rub(F.min(S($p))) : "")), "one", (1 === F.count(F.array_unique(S($p)))), "levels", S($l), "online", S(G($s, "online")), "book", shpil_book_url(S($lang), M("service", S(G($s, "id")))), "popular", S(G($s, "popular")));
}
function shpil_view_master($m, $lang, $sizes) { $lang = Z($lang); $sizes = Z($sizes); let $en = null, _1, _2;
($en = ("en" === $lang));
return M("id", S(G($m, "id")), "name", S(G($m, "name")), "level", S(G($m, "level_title")), "since", S((B(_1 = G($m, "since")) ? _1 : "")), "since_text", F.sprintf(S(G(shpil_ui(S($lang)), "years")), S(G($m, "since"))), "bio", shpil_rich(S(G($m, "bio")), true), "url", S(G($m, "url")), "online", S(G($m, "online")), "book", shpil_book_url(S($lang), M("master", S(G($m, "id")))), "book_to", (B($en) ? ("Book with " + Z(G($m, "name"))) : ("Записаться к " + Z((B(_2 = Z(shpil_meta(S(G($m, "id")), "name_dat"))) ? _2 : shpil_dative(S(G($m, "name"))))))), "img", shpil_img(I(F.get_post_thumbnail_id(S(G($m, "id")))), S($sizes), ((Z(G($m, "name")) + ", ") + F.mb_strtolower(S(G($m, "level_title"))))));
}
function shpil_view_product($p, $lang, $sizes = "(max-width:760px) 46vw, 300px") { $lang = Z($lang); $sizes = Z($sizes);
return M("id", S(G($p, "id")), "title", shpil_nbsp(S(G($p, "title"))), "plain", S(G($p, "title")), "short", shpil_nbsp(S(G($p, "short"))), "volume", S(G($p, "volume")), "price", E.fmt_rub(S(G($p, "price"))), "stock", S(G($p, "stock")), "in", (CMP(G($p, "stock"), 0) > 0), "url", S(G($p, "url")), "cat", S((G(G($p, "cat"), "slug") ?? "")), "cat_title", S((G(G($p, "cat"), "title") ?? "")), "img", shpil_img(I(F.get_post_thumbnail_id(S(G($p, "id")))), S($sizes), S(G($p, "title"))));
}
function shpil_view_promos($lang) { $lang = Z($lang); let $out = null, $p = null, $text = null, $goods = null, $code = null, _1;
($out = L());
for (const e161 of VALS(shpil_promos_all())) {
$p = S(e161);
($text = S((("en" === $lang) ? (B(_1 = G($p, "text_en")) ? _1 : G($p, "text_ru")) : G($p, "text_ru"))));
if (((!B(G($p, "active")) || ("" === $text)) || (!!B(G($p, "valid_to")) && (F.strcmp(S(G($p, "valid_to")), shpil_today()) < 0)))) {
continue;
}
($goods = ("products" === (G($p, "applies_to") ?? "all")));
($code = shpil_promo_shown(S(G($p, "code")), S($lang)));
($out = W($out)).push(M("code", S($code), "value", (("percent" === (G($p, "type") ?? "percent")) ? (("−" + Z(I(G($p, "value")))) + "%") : ("−" + Z(E.fmt_rub(I(G($p, "value")))))), "text", shpil_rich(S($text)), "goods", S($goods), "book", shpil_book_url(S($lang), M("promo", F.rawurlencode(S($code))))));
}
return S($out);
}
function shpil_view_gallery($name, $lang, $limit = 0) { $name = Z($name); $lang = Z($lang); $limit = I($limit); let $out = null, $g = null, $m = null, $wide = null, $img = null;
($out = L());
for (const e162 of VALS(AR(S((G(AR(F.get_option("shpil_gallery", L())), $name) ?? L()))))) {
$g = S(e162);
($m = F.wp_get_attachment_metadata(I(G($g, "id"))));
($wide = (B($m) && (CMP(G($m, "width"), (1.4 * N(G($m, "height")))) > 0)));
($img = shpil_img(I(G($g, "id")), (B($wide) ? "(max-width:760px) 92vw, 600px" : "(max-width:760px) 46vw, 300px"), Z((G($g, $lang) ?? (G($g, "ru") ?? ""))), (B($wide) ? "full" : "large")));
if (B($img)) {
($out = W($out)).push(M("img", S($img), "wide", S($wide), "cat", Z((G($g, "cat") ?? "")), "full", F.wp_get_attachment_image_url(I(G($g, "id")), "full")));
}
if ((B($limit) && (F.count(S($out)) === $limit))) {
break;
}
}
return S($out);
}
function shpil_photo($key, $sizes, $alt = "", $size = "full") { $key = Z($key); $sizes = Z($sizes); $alt = Z($alt); $size = Z($size);
return shpil_img(I((G(AR(F.get_option("shpil_photos", L())), $key) ?? 0)), S($sizes), S($alt), S($size));
}
function shpil_block_head($lang, $a) { $lang = Z($lang); let $k = null;
($k = S((G($a, "page") ?? shpil_key())));
return M("title", shpil_nbsp(shpil_t(S((G(G(shpil_pages(), $k), "title") ?? M("ru", F.get_the_title()))), S($lang))), "lead", S((G(shpil_texts(S($lang)), (Z($k) + "_lead")) ?? "")));
}
function shpil_block_hero($lang) { $lang = Z($lang); let $beard = null, $s = null;
($beard = null);
for (const e163 of VALS(shpil_services(S($lang)))) {
$s = S(e163);
($beard ??= S((("oformlenie-borody" === F.get_post_field("post_name", S(G($s, "id")))) ? shpil_view_service(S($s), S($lang)) : null)));
}
return M("beard", S($beard), "seq", (Z(C.SHPIL_URL) + "assets/seq/"));
}
function shpil_block_trio($lang, $a) { $lang = Z($lang); let $x = null;
($x = shpil_texts(S($lang)));
return M("label", S((G($x, (G($a, "label") ?? "")) ?? "")), "title", S((G($x, (G($a, "title") ?? "")) ?? shpil_rich(S((G(shpil_ui(S($lang)), (G($a, "title") ?? "")) ?? ""))))), "items", S((G($x, (G($a, "list") ?? "")) ?? L())), "alt", !!B(G($a, "alt")));
}
function shpil_block_services_top($lang) { $lang = Z($lang);
return M("items", F.array_slice(F.array_map((($s) => shpil_view_service(S($s), S($lang))), F.array_values(F.array_filter(shpil_services(S($lang)), (($s) => (B(G($s, "popular")) && B(G($s, "online"))))))), 0, 6));
}
function shpil_block_price($lang) { $lang = Z($lang); let $cats = null, $s = null;
($cats = L());
for (const e164 of VALS(shpil_services(S($lang)))) {
$s = S(e164);
if (B(G($s, "cat"))) {
($cats = W($cats)).upd(G(G($s, "cat"), "id"), (o_) => o_ ?? M("title", S(G(G($s, "cat"), "title")), "order", S(G(G($s, "cat"), "order")), "slug", S(G(G($s, "cat"), "slug")), "items", L()));
($cats = W($cats)).sub(G(G($s, "cat"), "id")).sub("items").push(shpil_view_service(S($s), S($lang)));
}
}
($cats = F.usort($cats, (($a, $b) => CMP(G($a, "order"), G($b, "order")))), true);
return M("cats", S($cats), "levels", F.array_map((($l) => shpil_t(S($l), S($lang))), F.array_values(shpil_settings("levels"))));
}
function shpil_block_beard($lang) { $lang = Z($lang);
return ADD(M("img", shpil_photo("beard", "(max-width:1100px) 100vw, 50vw", (("en" === $lang) ? "A barber draws the beard line with a straight razor" : "Мастер ведёт контур бороды опасной бритвой"))), shpil_block_hero(S($lang)));
}
function shpil_block_masters($lang, $a) { $lang = Z($lang); let $skip = null, $ms = null, $list = null;
($skip = I((G($a, "skip") ?? 0)));
($ms = F.array_values(F.array_filter(shpil_masters(S($lang)), (($m) => !ID(G($m, "id"), $skip)))));
($list = F.array_map((($m) => shpil_view_master(S($m), S($lang), "(max-width:760px) 92vw, 300px")), S($ms)));
return M("items", S((!!B(G($a, "plain")) ? shpil_img_now_first(S($list), 1) : $list)), "title", S((B($skip) ? shpil_rich(S(G(shpil_ui(S($lang)), "other_masters"))) : "")), "plain", !!B(G($a, "plain")));
}
function shpil_block_shop_top($lang) { $lang = Z($lang); let $p = null;
($p = shpil_products(S($lang)));
($p = F.usort($p, (($a, $b) => {  let _1; return (B(_1 = CMP(G($b, "popular"), G($a, "popular"))) ? _1 : CMP(G($a, "order"), G($b, "order"))); })), true);
return M("items", F.array_map((($x) => shpil_view_product(S($x), S($lang), "(max-width:760px) 50vw, 330px")), F.array_slice(S($p), 0, 4)));
}
function shpil_block_catalog($lang) { $lang = Z($lang); let $cats = null, $all = null, $p = null;
($cats = L());
($all = shpil_products(S($lang)));
for (const e165 of VALS($all)) {
$p = S(e165);
if (B(G($p, "cat"))) {
($cats = W($cats)).upd(G(G($p, "cat"), "slug"), (o_) => o_ ?? M("slug", S(G(G($p, "cat"), "slug")), "title", S(G(G($p, "cat"), "title")), "order", I(F.get_term_meta(S(G(G($p, "cat"), "id")), "order", true))));
}
}
($cats = F.usort($cats, (($a, $b) => CMP(G($a, "order"), G($b, "order")))), true);
return M("cats", S($cats), "items", shpil_img_now_first(F.array_map((($p) => shpil_view_product(S($p), S($lang))), S($all)), 2));
}
function shpil_block_works($lang, $a) { $lang = Z($lang); let $items = null;
($items = shpil_view_gallery("works", S($lang), I((G($a, "limit") ?? 0))));
return M("items", S((!B(G($a, "limit")) ? shpil_img_now_first(S($items), 2) : $items)), "top", !!B(G($a, "limit")));
}
function shpil_block_gift($lang) { $lang = Z($lang);
return M("sum", E.fmt_rub(I((G(shpil_settings("certs.nominals"), 1) ?? 5000))), "logo", shpil_logo());
}
function shpil_block_promos($lang, $a) { $lang = Z($lang); let $items = null;
($items = shpil_view_promos(S($lang)));
return S((B($items) ? M("items", S($items), "plain", !!B(G($a, "plain"))) : null));
}
function shpil_block_story($lang) { $lang = Z($lang); let $en = null;
($en = ("en" === $lang));
return M("img", shpil_img_now(shpil_photo("about", "(max-width:1100px) 100vw, 1320px", (B($en) ? "Two vintage barber chairs in the hall" : "Зал барбершопа, два старинных кресла"))), "img2", shpil_photo("about2", "(max-width:760px) 92vw, 600px", (B($en) ? "A vintage barber chair with a towel" : "Старинное кресло и полотенце")), "img3", shpil_photo("about3", "(max-width:760px) 92vw, 600px", (B($en) ? "A barber at work with clippers" : "Мастер за работой, машинка")));
}
function shpil_block_screen($lang, $a) { $lang = Z($lang);
return M("name", F.sanitize_key(S((G($a, "name") ?? ""))), "title", S((G(shpil_texts(S($lang)), (G($a, "title") ?? "")) ?? "")), "text", S((G(shpil_texts(S($lang)), (G($a, "text") ?? "")) ?? "")), "label", S((G(shpil_texts(S($lang)), (G($a, "label") ?? "")) ?? "")), "side", !!B(G($a, "title")), "alt", !!B(G($a, "alt")));
}
function shpil_block_master($lang) { $lang = Z($lang); let $m = null, $list = null, $s = null;
($m = shpil_master(F.get_queried_object_id(), S($lang)));
if (!B($m)) {
return null;
}
($list = L());
for (const e166 of VALS(shpil_services(S($lang)))) {
$s = S(e166);
if ((F.in_array(S(G($s, "id")), S(G($m, "services")), true) && (null !== G(G($s, "prices"), G($m, "level"))))) {
($list = W($list)).push(ADD(M("price", E.fmt_rub(S(G(G($s, "prices"), G($m, "level")))), "book", shpil_book_url(S($lang), M("master", S(G($m, "id")), "service", S(G($s, "id"))))), shpil_view_service(S($s), S($lang))));
}
}
return M("m", S(G(shpil_img_now_first(L(shpil_view_master(S($m), S($lang), "(max-width:1100px) 92vw, 600px")), 1), 0)), "services", S($list), "services_title", shpil_rich(S(G(shpil_ui(S($lang)), "price_at"))));
}
function shpil_block_product($lang) { $lang = Z($lang); let $post = null, $p = null, $t = null, $info = null, $rel = null, $x = null;
($post = F.get_post(F.get_queried_object_id()));
if ((!B($post) || ("shpil_product" !== P($post, "post_type")))) {
return null;
}
($p = shpil_product_data(S($post), S($lang), true));
($t = shpil_ui(S($lang)));
($info = F.array_values(F.array_filter(L(M("l", S(G($t, "maker_l")), "v", S(G($p, "maker"))), M("l", S(G($t, "country_l")), "v", S(G($p, "country"))), M("l", S(G($t, "shelf_l")), "v", S(G($p, "shelf_life")))), (($r) => ("" !== G($r, "v"))))));
($rel = L());
for (const e167 of VALS(shpil_products(S($lang)))) {
$x = S(e167);
if (F.in_array(S(G($x, "id")), S(G($p, "related")), true)) {
($rel = W($rel)).push(shpil_view_product(S($x), S($lang)));
}
}
return M("p", S(G(shpil_img_now_first(L(shpil_view_product(S($p), S($lang), "(max-width:1100px) 92vw, 600px")), 1), 0)), "how", shpil_rich(S(G($p, "how")), true), "ingredients", S(G($p, "ingredients")), "info", S($info), "has_info", B($info), "related", S($rel), "has_related", B($rel), "related_title", shpil_rich(S(G($t, "related"))));
}
function shpil_logo($file = "shpil-lockup-current") { $file = Z($file); let $svg = null;
st_logo_n_6++;
($svg = Z(F.file_get_contents((((Z(C.SHPIL_DIR) + "assets/img/") + Z($file)) + ".svg"))));
return Z(F.preg_replace(L("/id=\"(ml?)\"/", "/url\\(#(ml?)\\)/", "/ role=\"img\" aria-label=\"[^\"]*\"/"), L((("id=\"$1" + Z(st_logo_n_6)) + "\""), (("url(#$1" + Z(st_logo_n_6)) + ")"), " aria-hidden=\"true\" focusable=\"false\""), S($svg)));
}
function shpil_ver($rel) { $rel = Z($rel);
return Z(Z(F.filemtime(((Z(C.SHPIL_DIR) + "assets/") + Z($rel)))));
}
function shpil_asset($rel) { $rel = Z($rel);
return Z(((((Z(C.SHPIL_URL) + "assets/") + Z($rel)) + "?ver=") + Z(shpil_ver(S($rel)))));
}
function shpil_header() { let $lang = null, $other = null, $key = null, $cur = null, $nav = null, $k = null, $p = null;
($lang = shpil_front_lang());
($other = (("en" === $lang) ? "ru" : "en"));
($key = shpil_key());
($cur = S((G(M("master", "masters", "product", "shop"), $key) ?? $key)));
($nav = L());
for (const e178 of IT(shpil_pages())) {
$k = e178[0]; $p = S(e178[1]);
if ((G($p, "menu") != null)) {
($nav = W($nav)).push(M("title", S(G(G($p, "title"), $lang)), "url", shpil_page_url(S($k), S($lang)), "cur", ID($k, $cur)));
}
}
return Z(shpil_view("header", M("nav", S($nav), "logo", shpil_logo(), "logo2", shpil_logo(), "hero", ("home" === $key), "no_bar", ("booking" === $key), "other", M("url", shpil_alternate(S($other)), "lang", S($other), "short", F.strtoupper(S($other)))), S($lang)));
}
function shpil_footer() { let $lang = null, $other = null, $law = null, $k = null, $p = null;
($lang = shpil_front_lang());
($other = (("en" === $lang) ? "ru" : "en"));
($menu = L());
($law = L());
for (const e179 of IT(shpil_pages())) {
$k = e179[0]; $p = S(e179[1]);
if (((G($p, "menu") != null) || (G($p, "foot") != null))) {
($menu = W($menu)).push(M("title", S(G(G($p, "title"), $lang)), "url", shpil_page_url(S($k), S($lang))));
} else if ((G($p, "law") != null)) {
($law = W($law)).push(M("title", S(G(G($p, "law"), $lang)), "url", shpil_page_url(S($k), S($lang))));
}
}
return Z(shpil_view("footer", M("menu", S($menu), "law", S($law), "logo", shpil_logo(), "metrika", B(F.get_option("vyv_metrika_id")), "other", M("url", shpil_alternate(S($other)), "lang", S($other))), S($lang)));
}
function shpil_main() { let $lang = null, $key = null, $ctx = null, $out = null, $html = null, $law = null;
($lang = shpil_front_lang());
($key = shpil_key());
if (("404" === $key)) {
return Z(shpil_view("404", M("logo", shpil_logo("shpil-emblem-current"), "nf_title", shpil_rich(S(G(shpil_ui(S($lang)), "nf_title")))), S($lang)));
}
if ((("master" === $key) || ("product" === $key))) {
($ctx = S((("master" === $key) ? shpil_block_master(S($lang)) : shpil_block_product(S($lang)))));
return Z((Z(shpil_view(S($key), S(($ctx ?? L())), S($lang))) + Z((("master" === $key) ? F.do_shortcode((("[shpil block=\"masters\" skip=\"" + Z(I(F.get_queried_object_id()))) + "\"]")) : ""))));
}
($out = "");
while (B(F.have_posts())) {
F.the_post();
($html = S((B(F.is_singular()) ? F.apply_filters("the_content", F.get_the_content()) : F.apply_filters("the_excerpt", F.get_the_excerpt()))));
($law = ((G(G(shpil_pages(), $key), "law") != null) || ("" === $key)));
($out = Z($out) + Z((B($law) ? shpil_view("prose", M("title", F.esc_html(F.get_the_title()), "link", S((B(F.is_singular()) ? "" : F.get_permalink())), "html", S($html)), S($lang)) : $html)));
}
return Z(S($out));
}
function shpil_simple() { 
return B((!F.current_user_can("manage_options") || ("1" !== F.get_user_meta(F.get_current_user_id(), "shpil_studio", true))));
}
function shpil_is_app() { 
return B((F.is_admin() && ("shpil" === (G($_GET, "page") ?? ""))));
}
function shpil_app_url($hash = "") { $hash = Z($hash);
return Z((F.admin_url("admin.php?page=shpil") + Z($hash)));
}
function shpil_admin_sections() { 
if (!B(shpil_can_manage())) {
return L(L("", "Мои записи", "cal"), L("#/schedule", "Мой график", "clock"));
}
return F.array_merge(M(NX, L("", "Главная", "home"), "day", "Каждый день", NX, L("#/bookings", "Записи", "cal", "confirm open")), S((B(shpil_current_master_id()) ? L(L("#/me", "Мои записи", "user")) : L())), M(NX, L("#/orders", "Заказы", "bag", "orders"), NX, L("#/requests", "Вопросы с сайта", "msg", "requests"), NX, L("#/clients", "Клиенты", "users"), NX, L("#/certs", "Сертификаты", "gift", "certs"), "site", "Сайт", NX, L("#/services", "Услуги и цены", "scissors"), NX, L("#/masters", "Мастера и график", "chair"), NX, L("#/products", "Товары", "jar"), NX, L("#/promos", "Промокоды", "percent"), NX, L("#/texts", "Тексты", "text"), NX, L("#/gallery", "Фото", "image"), "set", "Настройки", NX, L("#/contacts", "Контакты и часы", "pin"), NX, L("#/settings", "Правила записи", "sliders"), NX, L("#/letters", "Письма клиентам", "mail"), NX, L("#/notify", "Уведомления", "bell", "failed")));
}
function shpil_icons() { 
return M("home", "M4 11.5 12 5l8 6.5M6.5 10v9h11v-9M10 19v-5h4v5", "cal", "M5 6.5h14v13H5zM5 10.5h14M9 4v4M15 4v4", "plus", "M12 5v14M5 12h14", "minus", "M5 12h14", "bag", "M6 8.5h12l1 11.5H5zM9 8.5V7a3 3 0 0 1 6 0v1.5", "msg", "M4.5 5.5h15v11h-8l-4 3.5v-3.5h-3z", "users", "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c.4-3.7 3-6 6.5-6s6.1 2.3 6.5 6M16 4.4a3.4 3.4 0 0 1 0 6.4M17.5 14.3c2.3.7 3.7 2.7 4 5.7", "user", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.5-4.2 3.4-6.5 7.5-6.5s7 2.3 7.5 6.5", "gift", "M4.5 10h15v10h-15zM3.5 6.5h17V10h-17zM12 6.5V20M12 6.5C10.5 3 6.5 3.5 7.5 6.5M12 6.5C13.5 3 17.5 3.5 16.5 6.5", "scissors", "M6.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM6.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8.7 7.8 20 17M8.7 16.2 20 7", "chair", "M7 4h7v9H7zM5 10v5.5h12V11M11 15.5V20M6.5 20h9M14 13h4.5", "jar", "M6.5 9.5h11V20h-11zM8 5h8v4.5H8zM6.5 13.5h11M6.5 17h11", "percent", "M6.5 17.5l11-11M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM16 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z", "text", "M5 7V5h14v2M12 5v14M9.5 19h5", "image", "M4 5.5h16v13H4zM4 15.5l4.5-4 4 3.5 3-2.5 4.5 3.5M15.5 9.3h.01", "pin", "M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z", "sliders", "M4 7h8.5M17.5 7H20M4 17h2.5M11.5 17H20M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z", "mail", "M4 6h16v12H4zM4 7l8 6 8-6", "bell", "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5a2.2 2.2 0 0 0 4 0", "clock", "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3.5 2", "check", "M5 12.5l4.5 4.5L19 7.5", "x", "M6 6l12 12M18 6 6 18", "left", "M14.5 5.5 8 12l6.5 6.5", "right", "M9.5 5.5 16 12l-6.5 6.5", "up", "M5.5 14.5 12 8l6.5 6.5", "down", "M5.5 9.5 12 16l6.5-6.5", "grip", "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01", "trash", "M5 7h14M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5", "out", "M13.5 5H19v5.5M19 5l-8.5 8.5M16 13.5V19H5V8h5.5", "phone", "M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3c0 1-.8 1.8-1.8 1.7C11 18.7 5.3 13 4.8 5.8 4.7 4.8 5.5 4 6.5 4Z", "copy", "M9 9h11v11H9zM15 9V4H4v11h5", "search", "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4", "star", "M12 4l2.5 5.2 5.5.8-4 4 1 5.7-5-2.7-5 2.7 1-5.7-4-4 5.5-.8z", "cup", "M5 8h11v6a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 14zM16 9.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5v2M12 3.5v2", "eye", "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", "pen", "M5 19l1-4L16.5 4.5l3 3L9 18zM14.5 6.5l3 3", "undo", "M8.5 5l-4 4 4 4M5 9h9a5 5 0 0 1 0 10H9", "exit", "M10 4.5H5v15h5M14.5 8l4 4-4 4M18 12H9.5", "key", "M8.5 15.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12.5 11.5H21M17.5 11.5V15M20.5 11.5V14", "list", "M8.5 7H20M8.5 12H20M8.5 17H20M4.5 7h.01M4.5 12h.01M4.5 17h.01", "print", "M7 9V4h10v5M7 17H4.5V9h15v8H17M7 14h10v6H7z", "refresh", "M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9M19.5 4.5V9H15", "menu", "M4 7h16M4 12h16M4 17h16", "info", "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 11v5.5M12 7.8h.01", "warn", "M12 4.5 21 19.5H3zM12 10v4.5M12 17h.01", "send", "M20 4 3.5 11l6.5 2.5L12.5 20zM10 13.5 20 4", "link", "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1", "lock", "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3");
}
function shpil_fonts_css() { 
return Z(F.trim(Z(F.preg_replace(L("~/\\*.*?\\*/~s", "~url\\(~", "~\\s+~"), L("", ("url(" + F.esc_url((Z(C.SHPIL_URL) + "assets/fonts/"))), " "), Z(F.file_get_contents((Z(C.SHPIL_DIR) + "assets/fonts/fonts.css")))))));
}
function shpil_import_map($folders) { let $map = null, $d = null, $f = null, $rel = null;
($map = L());
for (const e184 of VALS($folders)) {
$d = S(e184);
for (const e185 of VALS(F.glob((Z(C.SHPIL_DIR) + ("assets/js/" + Z($d) + "/*.js"))))) {
$f = S(e185);
($rel = (("js/" + Z($d) + "/") + Z(F.basename(S($f)))));
($map = W($map)).set(((Z(C.SHPIL_URL) + "assets/") + Z($rel)), shpil_asset(S($rel)));
}
}
return Z(F.wp_get_inline_script_tag(F.wp_json_encode(M("imports", S($map)), S(C.JSON_UNESCAPED_SLASHES)), M("type", "importmap")));
}
function shpil_app_light() { 
if ((B(shpil_is_app()) && B(shpil_simple()))) {
PS(F.wp_scripts(), "queue", F.array_values(F.array_intersect(S(P(F.wp_scripts(), "queue")), S(SHPIL_APP_SCRIPTS))));
PS(F.wp_styles(), "queue", F.array_values(F.array_intersect(S(P(F.wp_styles(), "queue")), S(SHPIL_APP_STYLES))));
}
return null;
}
function shpil_app_config() { let $owner = null, $tpl = null, $f = null;
($owner = shpil_can_manage());
($tpl = L());
if (B($owner)) {
for (const e188 of VALS(F.array_merge(F.glob((Z(C.SHPIL_DIR) + "templates/site/_*.mustache")), F.array_map((($n) => (Z(C.SHPIL_DIR) + ("templates/site/" + Z($n) + ".mustache"))), L("price", "promos", "product"))))) {
$f = S(e188);
($tpl = W($tpl)).set(F.basename(S($f), ".mustache"), F.trim(Z(F.file_get_contents(S($f)))));
}
}
return M("api", F.untrailingslashit(F.rest_url("shpil/v1")), "nonce", F.wp_create_nonce("wp_rest"), "ajax", F.admin_url("admin-ajax.php"), "role", (B($owner) ? "owner" : "master"), "boot", S((B($owner) ? shpil_a_boot() : (B(shpil_current_master_id()) ? shpil_me_boot() : M("user", M("name", S(P(F.wp_get_current_user(), "display_name")), "owner", false, "master_id", 0), "now", shpil_now_iso(), "today", shpil_today())))), "icons", shpil_icons(), "urls", M("site", F.home_url("/"), "login", F.wp_login_url(shpil_app_url()), "logout", F.html_entity_decode(F.wp_logout_url())), "site", S((B($owner) ? M("tpl", S($tpl), "t", shpil_ui("ru"), "css", L((Z(C.SHPIL_URL) + "assets/fonts/fonts.css"), shpil_asset("css/site.css"), shpil_asset("css/blocks.css")), "palette", F.shpil_palette_css()) : null)));
}
function shpil_app_page() { 
OUT("<div id=\"shpil-app\" class=\"a-app\"><p class=\"a-boot\">Загружаем…</p><noscript><p class=\"a-boot\">Чтобы работать с админкой, включите в браузере JavaScript.</p></noscript></div>");
return null;
}
function shpil_account() { let $u = null;
($u = F.get_userdata(F.get_current_user_id()));
return M("account", M("name", S(P($u, "display_name")), "email", S(P($u, "user_email")), "login", S(P($u, "user_login")), "others", F.max(0, (F.count(F.wp_get_all_sessions()) - 1))));
}
function shpil_weak_pass($p, $u) { $p = Z($p); let $easy = null, $bare = null;
($easy = F.array_filter(L(S(P($u, "user_login")), Z(F.strtok(S(P($u, "user_email")), "@")), "qwerty", "йцукен", "password", "пароль", "shpil", "шпиль", "123456789", "987654321", "12345", "54321", "1234"), (($w) => (F.mb_strlen(S($w)) > 2))));
($bare = F.str_replace(F.array_map("mb_strtolower", S($easy)), "", F.mb_strtolower(S($p))));
return Z(S(((F.mb_strlen(S($p)) < 10) ? "Слишком короткий: нужно от 10 знаков." : (F.mb_strlen(S($p)) > 200) ? "Слишком длинный: хватит и 200 знаков." : F.str_contains(S($p), "\\") ? "Уберите из пароля знак «\\»." : F.ctype_digit(S($p)) ? "Одних цифр мало, добавьте буквы." : ((F.mb_strlen(S($bare)) < 5) || (F.count(F.array_unique(F.mb_str_split(S($bare)))) < 4)) ? "Такой пароль легко угадать. Нажмите «Придумать надёжный»." : "")));
}
function shpil_account_put($req) { let $in = null, $u = null, $set = null, $fields = null, $name = null, $mail = null, $other = null, $pass = null, $bad = null, $ok = null, $token = null, $r = null;
($in = shpil_body(S($req)));
($u = F.get_userdata(F.get_current_user_id()));
($set = L());
($fields = L());
if ((G($in, "name") != null)) {
($name = shpil_str(S(G($in, "name")), 60));
if ((F.mb_strlen(S($name)) < 2)) {
($fields = W($fields)).set("name", "Напишите имя.");
}
($set = ADD($set, M("display_name", S($name), "nickname", S($name))));
}
if ((G($in, "email") != null)) {
($mail = F.sanitize_email(F.trim(Z(G($in, "email")))));
($other = (B(F.is_email(S($mail))) ? I(F.email_exists(S($mail))) : 0));
if ((!B(F.is_email(S($mail))) || ($mail !== F.trim(Z(G($in, "email")))))) {
($fields = W($fields)).set("email", (("" === F.trim(Z(G($in, "email")))) ? "Напишите почту." : "Проверьте почту: похоже на опечатку."));
} else if ((B($other) && !ID($other, P($u, "ID")))) {
($fields = W($fields)).set("email", "С этой почтой уже входит другой человек.");
}
($set = W($set)).set("user_email", S($mail));
}
($pass = F.trim(Z((G($in, "pass") ?? ""))));
if (("" !== $pass)) {
($bad = shpil_weak_pass(S($pass), S($u)));
if (("" !== $bad)) {
($fields = W($fields)).set("pass", S($bad));
}
($set = W($set)).set("user_pass", F.wp_slash(S($pass)));
}
($ok = shpil_need_fields(S($fields)));
if (F.is_wp_error(S($ok))) {
return S($ok);
}
($token = "");
F.add_action("set_logged_in_cookie", (($c, $e, $x, $id, $s, $t) => { 
($token = Z($t));
return null;
}), 10, 6);
($r = S((B($set) ? F.wp_update_user(ADD(M("ID", S(P($u, "ID"))), S($set))) : P($u, "ID"))));
if (F.is_wp_error(S($r))) {
return shpil_error("invalid", "Не получилось сохранить. Попробуйте ещё раз.", 400);
}
if (B($token)) {
X.WP_Session_Tokens.get_instance(S(P($u, "ID"))).destroy_others(S($token));
}
return ADD(M("relogin", ("" !== $token)), shpil_account());
}
function shpil_snippet($text, $max = 160) { $text = Z($text); $max = I($max); let $m = null;
($text = F.trim(Z(F.preg_replace("/\\s+/u", " ", F.wp_strip_all_tags(S($text))))));
if ((CMP(F.mb_strlen(S($text)), $max) <= 0)) {
return Z(S($text));
}
if (B(F.preg_match("/^.{30,}[.!?](?=\\s)/us", F.mb_substr(S($text), 0, ADD(S($max), 1)), (v_) => { $m = v_; }))) {
return Z(S(G($m, 0)));
}
return Z((F.rtrim(Z(F.preg_replace("/\\s+\\S*$/u", "", F.mb_substr(S($text), 0, (N($max) - 1)))), " ,;:—-") + "…"));
}
function shpil_single_seo() { let $key = null, $lang = null, $en = null, $m = null, $tail = null, $text = null, $p = null, $v = null;
($key = shpil_key());
($lang = shpil_front_lang());
($en = ("en" === $lang));
if (("master" === $key)) {
($m = shpil_master(F.get_queried_object_id(), S($lang)));
($tail = (B($en) ? " Prices and online booking." : " Цены и онлайн-запись."));
($text = S((("" !== F.trim(S(G($m, "bio")))) ? G($m, "bio") : (B($en) ? ("" + Z(G($m, "name")) + " at Shpil barbershop, St Petersburg: services and the next free time.") : ("" + Z(G($m, "name")) + ", барбершоп «Шпиль» в Петербурге: услуги и ближайшее свободное время.")))));
return L(((("" + Z(G($m, "name")) + ", ") + F.mb_strtolower(S(G($m, "level_title")))) + (B($en) ? " at Shpil, St Petersburg" : " — барбершоп «Шпиль»")), (Z(shpil_snippet(S($text), (160 - F.mb_strlen(S($tail))))) + Z($tail)));
}
if (("product" === $key)) {
($p = shpil_product_data(F.get_post(), S($lang)));
($v = (B(G($p, "volume")) ? (", " + Z(G($p, "volume"))) : ""));
($tail = (B($en) ? " Order online, pick up at the barbershop in St Petersburg." : " Заказ на сайте, самовывоз из барбершопа в центре Петербурга."));
return L((("" + Z(G($p, "title")) + Z($v)) + (B($en) ? " — Shpil shop" : " — магазин «Шпиль»")), F.trim((Z(shpil_snippet(S(G($p, "short")), (160 - F.mb_strlen(S($tail))))) + Z($tail))));
}
return null;
}
export function resetRequest() {
st_key_key_0 = null;
st_letters_def_d_1 = null;
st_texts_def_d_2 = null;
st_texts_c_3 = L();
st_view_parts_4 = null;
st_common_c_5 = L();
st_logo_n_6 = 0;
}
Object.assign(F, { shpil_default_settings, shpil_settings, shpil_settings_save, shpil_merge, shpil_settings_flush, shpil_rules, shpil_latin, shpil_legal, shpil_now, shpil_now_iso, shpil_today, shpil_at, shpil_day_short, shpil_date_full, shpil_date_num, shpil_mysql_now, shpil_table, shpil_token, shpil_token_from, shpil_token_hash, shpil_error, shpil_lang, shpil_ip, shpil_guard, shpil_str, shpil_t, shpil_json, shpil_unjson, shpil_pages, shpil_front_lang, shpil_page_url, shpil_key, shpil_alternate, shpil_schema_sql, shpil_schema_install, shpil_roles_install, shpil_master_user, shpil_current_master_id, shpil_register_types, shpil_meta, shpil_meta_json, shpil_meta_set, shpil_posts, shpil_term_of, shpil_service_data, shpil_services, shpil_titles, shpil_master_data, shpil_masters, shpil_master, shpil_product_spec, shpil_product_data, shpil_products, shpil_schedule_get, shpil_schedule_set, shpil_exceptions, shpil_world, shpil_world_for, shpil_world_public, shpil_client_by_phone, shpil_client, shpil_client_upsert, shpil_client_needs_prepay, shpil_client_bump, shpil_client_forget, shpil_phone_masked, shpil_promo_by_code, shpil_promo_shown, shpil_promo_row, shpil_promos_all, shpil_promo_save, shpil_promo_ctx, shpil_promo_error_text, shpil_promo_release, shpil_promo_use, shpil_luhn_digit, shpil_cert_norm, shpil_cert_shown, shpil_cert_new_code, shpil_cert_row, shpil_cert_by_code, shpil_cert, shpil_cert_by_token, shpil_cert_service_price, shpil_cert_create, shpil_cert_op, shpil_cert_activate, shpil_cert_redeem, shpil_cert_unredeem, shpil_cert_return, shpil_cert_error_text, shpil_cert_public, shpil_status_text, shpil_lock, shpil_unlock, shpil_lock_name, shpil_booking, shpil_booking_by_token, shpil_booking_can_change, shpil_booking_too_late, shpil_booking_goods, shpil_booking_public, shpil_history_push, shpil_actor, shpil_booking_input, shpil_booking_alternative, shpil_booking_items, shpil_booking_qitems, shpil_booking_reprice, shpil_booking_price, shpil_booking_create, shpil_booking_reminded, shpil_booking_update, shpil_booking_items_save, shpil_booking_release, shpil_booking_conflict, shpil_booking_cancel, shpil_booking_reschedule, shpil_booking_fits, shpil_booking_price_set, shpil_booking_set_services, shpil_booking_clash, shpil_booking_set_status, shpil_booking_count, shpil_booking_reopen, shpil_booking_ics, shpil_order_status_text, shpil_cart_quote, shpil_order, shpil_order_by_token, shpil_booking_orders, shpil_stock_take, shpil_stock_return, shpil_order_public, shpil_order_create, shpil_order_set_status, shpil_order_move, shpil_order_reopen, shpil_letters_def, shpil_letter, shpil_letter_vars, shpil_letter_fill, shpil_letter_build, shpil_booking_letter, shpil_order_letter, shpil_cert_letter, shpil_letter_sample, shpil_tpl, shpil_email_html, shpil_notify_queue, shpil_notify_process, shpil_notify_send, shpil_send_email, shpil_admin_link, shpil_notify_booking_client, shpil_booking_rows, shpil_booking_what, shpil_booking_paid, shpil_notify_booking_owner, shpil_master_email, shpil_notify_booking_master, shpil_notify_mornings, shpil_notify_order_client, shpil_notify_order_owner, shpil_notify_cert, shpil_notify_cert_owner, shpil_notify_dayoff, shpil_notify_request, shpil_rest_public, shpil_q_services, shpil_q_master, shpil_r_catalog, shpil_r_days, shpil_r_slots, shpil_r_nearest, shpil_r_booking_create, shpil_r_booking_by, shpil_r_booking_get, shpil_r_booking_ics, shpil_r_booking_slots, shpil_r_booking_cancel, shpil_r_booking_reschedule, shpil_r_products, shpil_r_product, shpil_items_param, shpil_r_cart_quote, shpil_r_order_create, shpil_r_order_get, shpil_r_cert_create, shpil_r_cert_check, shpil_guard_soft, shpil_r_cert_get, shpil_r_promo_check, shpil_r_promos, shpil_r_request, shpil_r_pay_redirect, shpil_can_manage, shpil_a_route, shpil_body, shpil_is_date, shpil_hm, shpil_need_fields, shpil_booking_acts, shpil_a_client_brief, shpil_a_booking_row, shpil_a_booking_full, shpil_history_text, shpil_a_bookings, shpil_a_find_booking, shpil_a_booking_out, shpil_a_booking_get, shpil_a_booking_create, shpil_a_booking_patch, shpil_booking_edit, shpil_a_booking_close, shpil_a_slots, shpil_a_free, shpil_off_reason, shpil_a_day_data, shpil_a_day, shpil_a_days, shpil_a_days_data, shpil_a_counts, shpil_a_pulse, shpil_a_home, shpil_a_boot, shpil_block_save, shpil_a_block_save, shpil_a_block_delete, shpil_a_order_out, shpil_a_orders, shpil_a_order_get, shpil_a_order_patch, shpil_cert_state, shpil_cert_used, shpil_a_cert_out, shpil_a_certs, shpil_a_cert_full, shpil_a_cert_get, shpil_a_cert_create, shpil_a_cert_op, shpil_a_promos, shpil_promo_rules_text, shpil_a_promo_save, shpil_a_promo_toggle, shpil_a_promo_delete, shpil_a_client_out, shpil_a_clients, shpil_a_client_get, shpil_a_client_patch, shpil_a_client_forget, shpil_a_request_out, shpil_a_requests, shpil_a_request_patch, shpil_post_fields, shpil_a_post_out, shpil_a_posts_list, shpil_a_post_find, shpil_a_post_get, shpil_a_post_meta, shpil_a_post_save, shpil_slug, shpil_a_post_delete, shpil_a_post_restore, shpil_a_terms, shpil_a_term_save, shpil_a_term_delete, shpil_a_sort, shpil_a_media_out, shpil_valid_intervals, shpil_schedule_text, shpil_a_schedule_out, shpil_schedule_clean, shpil_a_schedule_put, shpil_bookings_outside, shpil_outside_text, shpil_exceptions_carve, shpil_exception_set, shpil_a_exception_save, shpil_a_exception_delete, shpil_a_access, shpil_a_access_open, shpil_access_revoke, shpil_a_access_close, shpil_settings_rules, shpil_path_get, shpil_settings_clean, shpil_a_settings_get, shpil_a_settings_put, shpil_rule_mentions, shpil_text_page, shpil_a_text_out, shpil_a_texts, shpil_a_texts_put, shpil_photos_def, shpil_a_gallery, shpil_a_gallery_put, shpil_a_letter_out, shpil_a_letters, shpil_letter_hints, shpil_letter_clean, shpil_a_letter_put, shpil_a_letter_reset, shpil_a_letter_try, shpil_event_text, shpil_a_notify_out, shpil_a_notify, shpil_notify_row, shpil_a_notify_get, shpil_a_notify_retry, shpil_notify_error_text, shpil_notify_now, shpil_a_notify_test, shpil_a_notify_chats, shpil_checklist, shpil_me_boot, shpil_me_asked, shpil_me_view, shpil_me_day, shpil_me_days, shpil_me_own, shpil_me_booking, shpil_me_booking_patch, shpil_me_slots, shpil_me_block, shpil_me_block_delete, shpil_me_dayoff, shpil_cron_schedule, shpil_cron_unschedule, shpil_cron_minute_run, shpil_expire_holds, shpil_send_reminders, shpil_cron_daily_run, shpil_texts_def, shpil_text, shpil_nbsp, shpil_rich, shpil_list, shpil_texts, shpil_ui, shpil_dative, shpil_editing, shpil_edit_marks, shpil_edit_head, shpil_info_vars, shpil_doc_posts, shpil_doc_html, shpil_doc_out, shpil_a_doc, shpil_a_doc_put, shpil_a_doc_reset, shpil_view, shpil_common, shpil_img, shpil_img_now, shpil_img_now_first, shpil_contacts, shpil_hours, shpil_book_url, shpil_view_service, shpil_view_master, shpil_view_product, shpil_view_promos, shpil_view_gallery, shpil_photo, shpil_block_head, shpil_block_hero, shpil_block_trio, shpil_block_services_top, shpil_block_price, shpil_block_beard, shpil_block_masters, shpil_block_shop_top, shpil_block_catalog, shpil_block_works, shpil_block_gift, shpil_block_promos, shpil_block_story, shpil_block_screen, shpil_block_master, shpil_block_product, shpil_logo, shpil_ver, shpil_asset, shpil_header, shpil_footer, shpil_main, shpil_simple, shpil_is_app, shpil_app_url, shpil_admin_sections, shpil_icons, shpil_fonts_css, shpil_import_map, shpil_app_light, shpil_app_config, shpil_app_page, shpil_account, shpil_weak_pass, shpil_account_put, shpil_snippet, shpil_single_seo });
Object.assign(X, { E });
export function boot() {
resetRequest();
// routes.php
{ 
F.add_filter("post_type_link", (($url, $p) => { 
return S((((G(SHPIL_SINGLES, P($p, "post_type")) != null) && ("publish" === P($p, "post_status"))) ? F.shpil_post_url(S($p), S((F.is_admin() ? "ru" : shpil_front_lang()))) : $url));
}), 20, 2);
F.add_action("init", (() => { let $type = null, $key = null;
for (const e29 of IT(SHPIL_SINGLES)) {
$type = e29[0]; $key = S(e29[1]);
F.add_rewrite_rule((("^en/" + Z(G(G(G(shpil_pages(), $key), "slug"), "en"))) + "/([^/]+)/?$"), (("index.php?" + Z($type)) + "=$matches[1]"), "top");
}
return null;
}));
}
// cpt.php
{ 
F.add_action("init", "shpil_register_types");
}
// notify.php
{ 
F.add_action("shutdown", (() => { 
if (!B(G($GLOBALS, "shpil_notify_pending"))) {
return null;
}
if (F.function_exists("fastcgi_finish_request")) {
F.fastcgi_finish_request();
}
shpil_notify_process();
return null;
}));
F.add_action("shpil_booking_created", (($b) => { 
shpil_notify_booking_client(S($b), S((G(M("pending_confirm", "pending", "pending_payment", "pay"), G($b, "status")) ?? "booked")));
shpil_notify_booking_owner(S($b), "created");
shpil_notify_booking_master(S($b), "created");
return null;
}));
F.add_action("shpil_booking_rescheduled", (($b, $from) => { let $moved = null;
shpil_notify_booking_client(S($b), "moved");
shpil_notify_booking_owner(S($b), "rescheduled");
($moved = (I(G($from, "master_id")) !== G($b, "master_id")));
shpil_notify_booking_master(S($b), (B($moved) ? "created" : "rescheduled"));
if (B($moved)) {
shpil_notify_booking_master(ADD(M("master_id", I(G($from, "master_id"))), S($b)), "gone");
}
return null;
}), 10, 2);
F.add_action("shpil_booking_cancelled", (($b) => { 
shpil_notify_booking_client(S($b), (("cancelled_shop" === G($b, "status")) ? "cancelled_shop" : "cancelled"));
shpil_notify_booking_owner(S($b), "cancelled");
shpil_notify_booking_master(S($b), "cancelled");
return null;
}));
F.add_action("shpil_booking_expired", (($b) => { 
shpil_notify_booking_client(S($b), "expired");
shpil_notify_booking_owner(S($b), "expired");
return null;
}));
F.add_action("shpil_booking_status", (($b, $old) => { 
if (((("confirmed" === G($b, "status")) && ((0 === F.strpos(S($old), "pending")) || (0 === F.strpos(S($old), "cancelled")))) && (F.strcmp(S(G($b, "date")), shpil_today()) >= 0))) {
shpil_notify_booking_client(S($b), "confirmed");
if ((0 === F.strpos(S($old), "cancelled"))) {
shpil_notify_booking_master(S($b), "created");
}
}
return null;
}), 10, 2);
F.add_action("shpil_order_created", (($o, $with_booking) => { 
if (B($with_booking)) {
return null;
}
shpil_notify_order_client(S($o), (B(G($o, "booking_id")) ? "order_visit" : "order"));
shpil_notify_order_owner(S($o));
return null;
}), 10, 2);
F.add_action("shpil_order_status", (($o, $old, $why) => { 
if ((("ready" === G($o, "status")) && ("shop" === G($o, "pickup")))) {
shpil_notify_order_client(S($o), "ready");
}
if ((("cancelled" === G($o, "status")) && ("visit" !== $why))) {
shpil_notify_order_client(S($o), "order_cancelled");
}
return null;
}), 10, 3);
F.add_action("shpil_cert_created", "shpil_notify_cert_owner");
}
// rest-public.php
{ 
F.add_action("rest_api_init", "shpil_rest_public");
F.add_filter("rest_pre_serve_request", (($served, $result, $request) => { 
if ((("/shpil/v1/pay/robokassa/result" === $request.get_route()) && F.is_string($result.get_data()))) {
F.header("Content-Type: text/plain; charset=utf-8");
F.status_header($result.get_status());
OUT(Z($result.get_data()));
return true;
}
return S($served);
}), 10, 3);
}
// rest-admin.php
{ 
F.add_action("rest_api_init", (() => { let $r = null;
($r = "shpil_a_route");
CB($r)("/boot", "GET", "shpil_a_boot");
CB($r)("/home", "GET", "shpil_a_home");
CB($r)("/pulse", "GET", "shpil_a_pulse");
CB($r)("/day", "GET", "shpil_a_day");
CB($r)("/days", "GET", "shpil_a_days");
CB($r)("/bookings", "GET", "shpil_a_bookings");
CB($r)("/bookings", "POST", "shpil_a_booking_create");
CB($r)("/bookings/(?P<id>\\d+)", "GET", "shpil_a_booking_get");
CB($r)("/bookings/(?P<id>\\d+)", "PATCH", "shpil_a_booking_patch");
CB($r)("/bookings/(?P<id>\\d+)/close", "POST", "shpil_a_booking_close");
CB($r)("/slots", "GET", "shpil_a_slots");
CB($r)("/free", "GET", "shpil_a_free");
CB($r)("/blocks", "POST", "shpil_a_block_save");
CB($r)("/blocks/(?P<id>\\d+)", "DELETE", "shpil_a_block_delete");
CB($r)("/orders", "GET", "shpil_a_orders");
CB($r)("/orders/(?P<id>\\d+)", "GET", "shpil_a_order_get");
CB($r)("/orders/(?P<id>\\d+)", "PATCH", "shpil_a_order_patch");
CB($r)("/certificates", "GET", "shpil_a_certs");
CB($r)("/certificates", "POST", "shpil_a_cert_create");
CB($r)("/certificates/(?P<id>\\d+)", "GET", "shpil_a_cert_get");
CB($r)("/certificates/(?P<id>\\d+)/(?P<op>activate|redeem|return|block|unblock|refund)", "POST", "shpil_a_cert_op");
CB($r)("/promos", "GET", "shpil_a_promos");
CB($r)("/promos", "POST", "shpil_a_promo_save");
CB($r)("/promos/(?P<id>\\d+)", "PUT", "shpil_a_promo_save");
CB($r)("/promos/(?P<id>\\d+)", "PATCH", "shpil_a_promo_toggle");
CB($r)("/promos/(?P<id>\\d+)", "DELETE", "shpil_a_promo_delete");
CB($r)("/clients", "GET", "shpil_a_clients");
CB($r)("/clients/(?P<id>\\d+)", "GET", "shpil_a_client_get");
CB($r)("/clients/(?P<id>\\d+)", "PATCH", "shpil_a_client_patch");
CB($r)("/clients/(?P<id>\\d+)", "DELETE", "shpil_a_client_forget");
CB($r)("/requests", "GET", "shpil_a_requests");
CB($r)("/requests/(?P<id>\\d+)", "PATCH", "shpil_a_request_patch");
return null;
}));
}
// rest-admin-catalog.php
{ 
F.add_action("rest_api_init", (() => { let $r = null, $path = null, $type = null, $one = null, $tax = null;
($r = "shpil_a_route");
for (const e107 of IT(SHPIL_CATALOG)) {
$path = e107[0]; $type = S(e107[1]);
($one = ("/" + Z($path) + "/(?P<id>\\d+)"));
CB($r)(("/" + Z($path)), "GET", (($type) => (() => shpil_a_posts_list(S($type))))(S($type)));
CB($r)(("/" + Z($path)), "POST", (($type) => (($req) => shpil_a_post_save(S($type), S($req))))(S($type)));
CB($r)(S($one), "GET", (($type) => (($req) => shpil_a_post_get(S($type), I(G($req, "id")))))(S($type)));
CB($r)(S($one), "PUT, PATCH", (($type) => (($req) => shpil_a_post_save(S($type), S($req), I(G($req, "id")))))(S($type)));
CB($r)(S($one), "DELETE", (($type) => (($req) => shpil_a_post_delete(S($type), I(G($req, "id")))))(S($type)));
CB($r)((Z($one) + "/restore"), "POST", (($type) => (($req) => shpil_a_post_restore(S($type), I(G($req, "id")))))(S($type)));
}
for (const e108 of IT(SHPIL_CATS)) {
$path = e108[0]; $tax = S(e108[1]);
CB($r)(("/" + Z($path)), "GET", (($tax) => (() => shpil_a_terms(S($tax))))(S($tax)));
CB($r)(("/" + Z($path)), "POST", (($tax) => (($req) => shpil_a_term_save(S($tax), S($req))))(S($tax)));
CB($r)(("/" + Z($path) + "/(?P<id>\\d+)"), "PUT", (($tax) => (($req) => shpil_a_term_save(S($tax), S($req), I(G($req, "id")))))(S($tax)));
CB($r)(("/" + Z($path) + "/(?P<id>\\d+)"), "DELETE", (($tax) => (($req) => shpil_a_term_delete(S($tax), I(G($req, "id")))))(S($tax)));
}
CB($r)("/sort/(?P<what>services|masters|products|service-cats|product-cats)", "PUT", "shpil_a_sort");
CB($r)("/media", "POST", "shpil_a_media");
CB($r)("/schedule/(?P<id>\\d+)", "GET", (($req) => shpil_a_schedule_out(I(G($req, "id")))));
CB($r)("/schedule/(?P<id>\\d+)", "PUT", "shpil_a_schedule_put");
CB($r)("/exceptions", "POST", "shpil_a_exception_save");
CB($r)("/exceptions/(?P<id>\\d+)", "DELETE", "shpil_a_exception_delete");
CB($r)("/masters/(?P<id>\\d+)/access", "POST", "shpil_a_access_open");
CB($r)("/masters/(?P<id>\\d+)/access", "DELETE", "shpil_a_access_close");
return null;
}));
}
// rest-admin-site.php
{ 
F.add_action("rest_api_init", (() => { let $r = null;
($r = "shpil_a_route");
CB($r)("/settings", "GET", "shpil_a_settings_get");
CB($r)("/settings", "PUT", "shpil_a_settings_put");
CB($r)("/texts", "GET", "shpil_a_texts");
CB($r)("/texts", "PUT", "shpil_a_texts_put");
CB($r)("/gallery", "GET", "shpil_a_gallery");
CB($r)("/gallery", "PUT", "shpil_a_gallery_put");
CB($r)("/letters", "GET", "shpil_a_letters");
CB($r)("/letters/(?P<key>[a-z_]+)", "PUT", "shpil_a_letter_put");
CB($r)("/letters/(?P<key>[a-z_]+)", "DELETE", "shpil_a_letter_reset");
CB($r)("/letters/(?P<key>[a-z_]+)/(?P<op>preview|test)", "POST", "shpil_a_letter_try");
CB($r)("/notify", "GET", "shpil_a_notify");
CB($r)("/notify/(?P<id>\\d+)", "GET", "shpil_a_notify_get");
CB($r)("/notify/(?P<id>\\d+)/retry", "POST", "shpil_a_notify_retry");
CB($r)("/notify/test", "POST", "shpil_a_notify_test");
CB($r)("/notify/chats", "POST", "shpil_a_notify_chats");
return null;
}));
}
// rest-me.php
{ 
F.add_action("rest_api_init", (() => { let $perm = null, $r = null;
($perm = (() => (F.current_user_can("shpil_me") && (CMP(shpil_current_master_id(), 0) > 0))));
($r = (($p, $m, $cb) => { $p = Z($p); $m = Z($m);  return F.register_rest_route("shpil/v1", ("/me" + Z($p)), M("methods", S($m), "callback", S($cb), "permission_callback", S($perm))); }));
CB($r)("/boot", "GET", "shpil_me_boot");
CB($r)("/day", "GET", "shpil_me_day");
CB($r)("/days", "GET", "shpil_me_days");
CB($r)("/bookings/(?P<id>\\d+)", "GET", "shpil_me_booking");
CB($r)("/bookings/(?P<id>\\d+)", "PATCH", "shpil_me_booking_patch");
CB($r)("/slots", "GET", "shpil_me_slots");
CB($r)("/schedule", "GET", (() => shpil_a_schedule_out(shpil_current_master_id())));
CB($r)("/blocks", "POST", "shpil_me_block");
CB($r)("/blocks/(?P<id>\\d+)", "DELETE", "shpil_me_block_delete");
CB($r)("/dayoff", "POST", "shpil_me_dayoff");
return null;
}));
}
// cron.php
{ 
F.add_filter("cron_schedules", (($s) => { 
($s = W($s)).set("shpil_minute", M("interval", 60, "display", "Раз в минуту"));
return S($s);
}));
F.add_action("shpil_cron_minute", "shpil_cron_minute_run");
F.add_action("shpil_cron_daily", "shpil_cron_daily_run");
}
// edit.php
{ 
F.add_action("template_redirect", (() => { 
if (!B(shpil_editing())) {
return null;
}
F.nocache_headers();
F.header("X-Frame-Options: SAMEORIGIN");
F.add_filter("option_vyv_metrika_id", "__return_empty_string");
F.add_filter("wp_robots", (($r) => M("noindex", true, "nofollow", true)), 100);
return null;
}), 4);
}
// docs.php
{ 
F.add_action("rest_api_init", (() => { 
shpil_a_route("/docs/(?P<key>[a-z]+)", "GET", "shpil_a_doc");
shpil_a_route("/docs/(?P<key>[a-z]+)", "PUT", "shpil_a_doc_put");
shpil_a_route("/docs/(?P<key>[a-z]+)", "DELETE", "shpil_a_doc_reset");
return null;
}));
}
// blocks.php
{ 
F.add_shortcode("shpil", (($a) => { let $name = null, $lang = null, $fn = null, $ctx = null;
($a = F.array_map("strval", AR(S($a))));
($name = F.sanitize_key(S((G($a, "block") ?? ""))));
($lang = shpil_front_lang());
($fn = ("shpil_block_" + Z($name)));
($ctx = S((F.function_exists(S($fn)) ? CB($fn)(S($lang), S($a)) : M("plain", !!B(G($a, "plain"))))));
return S((((null === $ctx) || !F.is_readable((Z(C.SHPIL_DIR) + ("templates/site/" + Z($name) + ".mustache")))) ? "" : shpil_view(S($name), S($ctx), S($lang))));
}));
F.add_shortcode("shpil_info", (($a) => F.esc_html(Z((G(shpil_info_vars(shpil_front_lang()), (G($a, "key") ?? "")) ?? "")))));
}
// frontend.php
{ 
F.add_action("wp_enqueue_scripts", (() => { let $content = null, $blocks = null, $h = null, $f = null;
($content = (B(F.is_singular()) ? Z(F.get_post_field("post_content", F.get_queried_object_id())) : ""));
($blocks = B(F.preg_match("/<!-- wp:(?!paragraph|heading|list|list-item|shortcode|html|separator|\\/)/", S($content))));
for (const e168 of VALS(P(F.wp_styles(), "queue"))) {
$h = S(e168);
if (((F.str_starts_with(S($h), "kadence") && !F.str_starts_with(S($h), "kadence-blocks")) || (!B($blocks) && ((((("global-styles" === $h) || F.str_starts_with(S($h), "wp-block-")) || ("classic-theme-styles" === $h)) || F.str_starts_with(S($h), "kadence-blocks")) || F.str_starts_with(S($h), "kad-"))))) {
F.wp_dequeue_style(S($h));
}
}
for (const e169 of VALS(P(F.wp_scripts(), "queue"))) {
$h = S(e169);
if ((F.str_starts_with(S($h), "kadence-") && !F.str_starts_with(S($h), "kadence-blocks"))) {
F.wp_dequeue_script(S($h));
}
}
for (const e170 of VALS(L("site", "blocks", "booking"))) {
$f = S(e170);
F.wp_enqueue_style(("shpil-" + Z($f)), (Z(C.SHPIL_URL) + ("assets/css/" + Z($f) + ".css")), L(), shpil_ver(("css/" + Z($f) + ".css")));
}
if (("home" === shpil_key())) {
F.wp_enqueue_style("shpil-hero", (Z(C.SHPIL_URL) + "assets/css/hero.css"), L(), shpil_ver("css/hero.css"));
for (const e171 of IT((B(shpil_editing()) ? L() : M("shpil-seq", "js/site/seq-player.js", "shpil-seq-data", "seq/seq-data.js", "shpil-hero", "js/site/hero.js")))) {
$h = e171[0]; $f = S(e171[1]);
F.wp_enqueue_script(S($h), ((Z(C.SHPIL_URL) + "assets/") + Z($f)), L(), shpil_ver(S($f)), M("in_footer", true, "strategy", "defer"));
}
}
F.wp_add_inline_style("shpil-site", F.shpil_palette_css());
return null;
}), 100);
F.add_action("wp_footer", (() => { let $cb = null;
for (const e172 of VALS((G(P(G(G($GLOBALS, "wp_filter"), "wp_footer"), "callbacks"), 2) ?? L()))) {
$cb = S(e172);
if ((F.is_array(S(G($cb, "function"))) && ("action_add_scrollbar_offset_script" === G(G($cb, "function"), 1)))) {
F.remove_action("wp_footer", S(G($cb, "function")), 2);
}
}
return null;
}), 0);
F.add_action("wp_head", (() => { let $lang = null, $key = null, $site = null, $fonts = null, $f = null, $c = null, $cfg = null, $k = null, $page = null, $map = null, $rel = null, $need = null, $l = null;
($lang = shpil_front_lang());
($key = shpil_key());
($site = (Z(C.SHPIL_URL) + "assets/"));
($fonts = Z(F.file_get_contents((Z(C.SHPIL_DIR) + "assets/fonts/fonts.css"))));
OUT(((((("<meta name=\"theme-color\" content=\"#0F0E0D\"><link rel=\"icon\" href=\"" + F.esc_url(shpil_asset("img/icon-512.svg"))) + "\" type=\"image/svg+xml\"><link rel=\"apple-touch-icon\" href=\"") + F.esc_url(shpil_asset("img/icon-180.png"))) + "\">") + "\n"));
for (const e173 of VALS(L("NotoSerifDisplay", "Onest"))) {
$f = S(e173);
OUT((("<link rel=\"preload\" href=\"" + F.esc_url((Z($site) + ("fonts/" + Z($f) + ".woff2")))) + "\" as=\"font\" type=\"font/woff2\" crossorigin>"));
}
OUT(((("<style>" + Z(F.preg_replace(L("~/\\*.*?\\*/~s", "~url\\(~", "~\\s+~"), L("", ("url(" + F.esc_url((Z($site) + "fonts/"))), " "), S($fonts)))) + "</style>") + "\n"));
if (B(shpil_editing())) {
shpil_edit_head();
return null;
}
($c = shpil_contacts(S($lang)));
($cfg = M("api", F.untrailingslashit(F.rest_url("shpil/v1")), "lang", S($lang), "assets", S($site), "phone", S(G($c, "phone")), "phoneRaw", S(G($c, "phone_raw")), "address", S(G($c, "address")), "hours", S(G($c, "hours")), "payOnline", B(shpil_settings("payments.online")), "rules", shpil_rules(S($lang)), "certs", F.array_intersect_key(AR(shpil_settings("certs")), F.array_flip(L("min", "max", "nominals")))));
for (const e174 of IT(M("consentUrl", "consent", "offerUrl", "offer", "bookUrl", "booking", "cartUrl", "cart", "shopUrl", "shop"))) {
$k = e174[0]; $page = S(e174[1]);
($cfg = W($cfg)).set($k, shpil_page_url(S($page), S($lang)));
}
F.wp_print_inline_script_tag(("(function(c){c.add(\"js\");/[?&]t=./.test(location.search)&&c.add(\"has-key\");try{(localStorage.getItem(\"shpil-cart-v1\")||\"[]\").length>2&&c.add(\"has-cart\")}catch(e){}})(document.documentElement.classList);window.SHPIL=" + Z(F.wp_json_encode(S($cfg), (N((N(C.JSON_UNESCAPED_UNICODE) | N(C.JSON_UNESCAPED_SLASHES))) | N(C.JSON_HEX_TAG))))));
($map = L());
for (const e175 of VALS(F.array_merge(F.glob((Z(C.SHPIL_DIR) + "assets/js/site/*.js")), F.glob((Z(C.SHPIL_DIR) + "assets/js/lib/*.js"))))) {
$f = S(e175);
($rel = F.substr(F.str_replace("\\", "/", S($f)), (F.strlen(F.str_replace("\\", "/", S(C.SHPIL_DIR))) + 7)));
($map = W($map)).set((Z($site) + Z($rel)), shpil_asset(S($rel)));
}
F.wp_print_inline_script_tag(F.wp_json_encode(M("imports", S($map)), S(C.JSON_UNESCAPED_SLASHES)), M("type", "importmap"));
($need = L("js/site/store.js", "js/site/api.js"));
if ((G(SHPIL_SCREENS, $key) != null)) {
($need = W($need)).pushAll("js/site/ui.js", "js/lib/preact.module.js", "js/lib/hooks.module.js", "js/lib/htm.module.js", (("js/site/" + Z(G(SHPIL_SCREENS, $key))) + ".js"));
}
for (const e176 of VALS($need)) {
$f = S(e176);
OUT((("<link rel=\"modulepreload\" href=\"" + F.esc_url(shpil_asset(S($f)))) + "\">"));
}
F.wp_print_script_tag(M("type", "module", "src", shpil_asset("js/site/app.js")));
if (["master", "product"].includes($key)) {
for (const e177 of VALS(L("ru", "en"))) {
$l = S(e177);
OUT((((("<link rel=\"alternate\" hreflang=\"" + Z($l)) + "\" href=\"") + F.esc_url(shpil_alternate(S($l)))) + "\">"));
}
}
return null;
}), 2);
F.add_filter("template_include", (($t) => S((B(F.is_embed()) ? $t : (Z(C.SHPIL_DIR) + "templates/page.php")))), 100);
F.add_filter("body_class", (($c) => {  let _1; return F.array_merge(F.array_diff(S($c), L("wp-theme-kadence")), L("sh-site", ("sh-lang-" + Z(shpil_front_lang())), ("sh-p-" + Z((B(_1 = shpil_key()) ? _1 : "other"))))); }));
F.add_filter("show_admin_bar", "__return_false");
F.add_action("template_redirect", (() => { 
if (!B(G(G(shpil_pages(), shpil_key()), "private"))) {
return null;
}
F.nocache_headers();
F.header("Referrer-Policy: no-referrer");
F.add_filter("option_vyv_metrika_id", "__return_empty_string");
return null;
}), 5);
F.add_filter("wp_robots", (($r) => { 
if (!!B(G(G(shpil_pages(), shpil_key()), "hide"))) {
($r = M("noindex", true, "nofollow", true));
}
return S($r);
}), 99);
F.add_filter("rank_math/frontend/robots", (($r) => S((!B(G(G(shpil_pages(), shpil_key()), "hide")) ? $r : M("index", "noindex", "follow", "nofollow")))));
}
// admin.php
{ 
F.add_action("admin_post_shpil_mode", (() => { 
F.check_admin_referer("shpil_mode");
if (F.current_user_can("manage_options")) {
F.update_user_meta(F.get_current_user_id(), "shpil_studio", (("studio" === (G($_GET, "to") ?? "")) ? "1" : "0"));
}
F.wp_safe_redirect(shpil_app_url());
EXIT();
return null;
}));
F.add_filter("login_redirect", (($to, $asked, $user) => { let $plain = null;
($plain = (("" === Z($asked)) || (F.untrailingslashit(Z($asked)) === F.untrailingslashit(F.admin_url()))));
return S((((B($plain) && ($user instanceof X.WP_User)) && F.user_can(S($user), "shpil_me")) ? shpil_app_url() : $to));
}), 20, 3);
F.add_action("load-index.php", (() => { 
if ((F.current_user_can("shpil_me") && B(shpil_simple()))) {
F.wp_safe_redirect(shpil_app_url());
EXIT();
}
return null;
}));
F.add_action("admin_menu", (() => { 
F.add_menu_page("Шпиль", S((B(shpil_simple()) ? G(G(shpil_admin_sections(), 0), 1) : "Шпиль")), "shpil_me", "shpil", "shpil_app_page", "", 1);
return null;
}));
F.add_action("admin_menu", (() => { let $key = null, $s = null, $hash = null, $title = null, $icon = null, $n = null, _1, _2;
if ((!F.current_user_can("shpil_me") || !B(shpil_simple()))) {
return null;
}
($menu = L());
($submenu = L());
for (const e181 of IT(shpil_admin_sections())) {
$key = e181[0]; $s = S(e181[1]);
if (F.is_string(S($s))) {
($menu = W($menu)).push(L("", "read", ("shpil-" + Z($key)), "", "wp-menu-separator", ("sh-h-" + Z($key))));
continue;
}
(_1 = S($s), $hash = S(G(_1, 0)), $title = S(G(_1, 1)), $icon = S(G(_1, 2)), _1);
($n = ((G($s, 3) != null) ? (("<b class=\"sh-n\" data-n=\"" + F.esc_attr(S(G($s, 3)))) + "\" hidden></b>") : ""));
($menu = W($menu)).push(L((F.esc_html(S($title)) + Z($n)), "shpil_me", (("" === $hash) ? "shpil" : ("admin.php?page=shpil" + Z($hash))), S($title), ("menu-top sh-i-" + Z($icon)), ("sh-m-" + (B(_2 = F.trim(S($hash), "#/")) ? _2 : "home")), "none"));
}
return null;
}), 99999);
F.add_action("admin_bar_menu", (($bar) => { let $studio = null, $n = null;
if ((!F.is_admin() || !F.current_user_can("shpil_me"))) {
return null;
}
($studio = F.current_user_can("manage_options"));
if (B(shpil_simple())) {
for (const e182 of VALS(AR($bar.get_nodes()))) {
$n = S(e182);
if ((("menu-toggle" !== P($n, "id")) && ("top-secondary" !== P($n, "id")))) {
$bar.remove_node(S(P($n, "id")));
}
}
$bar.add_node(M("id", "sh-home", "title", (Z(shpil_logo("shpil-emblem-current")) + "<span>Шпиль</span>"), "href", shpil_app_url()));
$bar.add_node(M("id", "sh-site", "title", "Открыть сайт", "href", F.home_url("/"), "meta", M("target", "_blank")));
if (B(shpil_can_manage())) {
$bar.add_node(M("id", "sh-new", "parent", "top-secondary", "title", "+ Записать клиента", "href", shpil_app_url("#/new")));
}
$bar.add_node(M("id", "sh-user", "parent", "top-secondary", "title", F.esc_html(S(P(F.wp_get_current_user(), "display_name"))), "href", shpil_app_url("#/account")));
$bar.add_node(M("id", "sh-pass", "parent", "sh-user", "title", "Мой вход и пароль", "href", shpil_app_url("#/account")));
if (B($studio)) {
$bar.add_node(M("id", "sh-mode", "parent", "sh-user", "title", "Режим студии", "href", F.wp_nonce_url(F.admin_url("admin-post.php?action=shpil_mode&to=studio"), "shpil_mode"), "meta", M("title", "Полное меню WordPress: тема, плагины, обновления")));
}
$bar.add_node(M("id", "sh-exit", "parent", "sh-user", "title", "Выйти", "href", F.wp_logout_url()));
} else if (B($studio)) {
$bar.add_node(M("id", "sh-mode", "parent", "top-secondary", "title", "← Простой режим", "href", F.wp_nonce_url(F.admin_url("admin-post.php?action=shpil_mode&to=simple"), "shpil_mode"), "meta", M("title", "Админка, которую видит владелец барбершопа")));
}
return null;
}), 99999);
F.add_action("in_admin_header", (() => { let $h = null;
if ((B(shpil_simple()) || B(shpil_is_app()))) {
for (const e183 of VALS(L("admin_notices", "all_admin_notices", "network_admin_notices", "user_admin_notices"))) {
$h = S(e183);
F.remove_all_actions(S($h));
}
}
return null;
}), 99999);
F.add_filter("admin_body_class", (($c) => ((Z($c) + (B(shpil_simple()) ? " sh-simple" : " sh-studio")) + (B(shpil_is_app()) ? " sh-app" : ""))));
F.add_filter("admin_footer_text", (($t) => S((B(shpil_simple()) ? "Сайт сделала студия «Вывеска». Что-то не получается — напишите нам." : $t))), 99999);
F.add_filter("update_footer", (($t) => S((B(shpil_simple()) ? "" : $t))), 99999);
F.add_filter("screen_options_show_screen", (($show) => S(((B(shpil_simple()) || B(shpil_is_app())) ? false : $show))));
F.add_action("current_screen", (($s) => { 
if (B(shpil_simple())) {
$s.remove_help_tabs();
}
return null;
}), 99999);
F.add_action("admin_enqueue_scripts", (() => { let $css = null, $s = null, $svg = null, $key = null;
if (!F.current_user_can("shpil_me")) {
return null;
}
if (B(shpil_simple())) {
F.wp_dequeue_style("wp-view-transitions-admin");
F.wp_enqueue_style("shpil-frame", (Z(C.SHPIL_URL) + "assets/css/frame.css"), L(), shpil_ver("css/frame.css"));
($css = shpil_fonts_css());
for (const e186 of VALS(shpil_admin_sections())) {
$s = S(e186);
if (F.is_array(S($s))) {
($svg = (("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='" + Z(G(shpil_icons(), G($s, 2)))) + "'/></svg>"));
($css = Z($css) + (((".sh-i-" + Z(G($s, 2)) + "{--i:url(\"data:image/svg+xml,") + F.rawurlencode(S($svg))) + "\")}"));
} else {
continue;
}
}
for (const e187 of IT(shpil_admin_sections())) {
$key = e187[0]; $s = S(e187[1]);
($css = Z($css) + (F.is_string(S($s)) ? ("#sh-h-" + Z($key) + " .separator::before{content:\"" + Z($s) + "\"}") : ""));
}
F.wp_add_inline_style("shpil-frame", S($css));
}
if (B(shpil_is_app())) {
F.wp_enqueue_style("shpil-admin", (Z(C.SHPIL_URL) + "assets/css/admin.css"), L(), shpil_ver("css/admin.css"));
if (!B(shpil_simple())) {
F.wp_add_inline_style("shpil-admin", shpil_fonts_css());
}
}
return null;
}));
F.add_action("admin_enqueue_scripts", (() => { 
if ((B(shpil_is_app()) && B(shpil_simple()))) {
F.remove_action("admin_enqueue_scripts", "wp_enqueue_command_palette_assets");
F.remove_action("admin_enqueue_scripts", "wp_auth_check_load");
F.remove_action("admin_print_scripts", "print_emoji_detection_script");
F.remove_action("admin_print_styles", "print_emoji_styles");
}
return null;
}), 0);
F.add_action("admin_enqueue_scripts", "shpil_app_light", S(C.PHP_INT_MAX));
F.add_action("admin_print_footer_scripts", "shpil_app_light", 0);
F.add_action("admin_head", (() => { let $f = null;
if ((!B(shpil_is_app()) || !F.current_user_can("shpil_me"))) {
return null;
}
OUT(((("<link rel=\"icon\" href=\"" + F.esc_url(shpil_asset("img/icon-512.svg"))) + "\" type=\"image/svg+xml\">") + "\n"));
OUT(Z(shpil_import_map(L("admin", "lib", "engine"))));
F.wp_print_inline_script_tag(("window.SHPIL_ADMIN=" + Z(F.wp_json_encode(shpil_app_config(), (N((N(C.JSON_UNESCAPED_UNICODE) | N(C.JSON_UNESCAPED_SLASHES))) | N(C.JSON_HEX_TAG))))));
for (const e189 of VALS(L("lib/preact.module.js", "lib/hooks.module.js", "lib/htm.module.js", "engine/engine.js", "admin/lib.js"))) {
$f = S(e189);
OUT((("<link rel=\"modulepreload\" href=\"" + F.esc_url(shpil_asset(("js/" + Z($f))))) + "\">"));
}
F.wp_print_script_tag(M("type", "module", "src", shpil_asset("js/admin/app.js")));
return null;
}), 1);
}
// account.php
{ 
F.add_action("rest_api_init", (() => { let $r = null;
($r = (($p, $m, $cb) => { $p = Z($p); $m = Z($m);  return F.register_rest_route("shpil/v1", ("/me/account" + Z($p)), M("methods", S($m), "callback", S($cb), "permission_callback", (() => F.current_user_can("shpil_me")))); }));
CB($r)("", "GET", "shpil_account");
CB($r)("", "PUT", "shpil_account_put");
CB($r)("/others", "DELETE", (() => { 
F.wp_destroy_other_sessions();
return shpil_account();
}));
return null;
}));
F.add_action("load-profile.php", (() => { 
if ((((F.current_user_can("shpil_me") && B(shpil_simple())) && !B(G($_GET, "newuseremail"))) && ("GET" === (G($_SERVER, "REQUEST_METHOD") ?? "GET")))) {
F.wp_safe_redirect(shpil_app_url("#/account"));
EXIT();
}
return null;
}));
F.add_action("login_enqueue_scripts", (() => { 
F.wp_enqueue_style("shpil-login", (Z(C.SHPIL_URL) + "assets/css/login.css"), L(), shpil_ver("css/login.css"));
F.wp_add_inline_style("shpil-login", (((Z(shpil_fonts_css()) + ".login h1 a{background-image:url(") + F.esc_url(shpil_asset("img/icon-512.svg"))) + ")!important}"));
return null;
}));
F.add_filter("login_headerurl", (() => F.home_url("/")));
F.add_filter("login_headertext", (() => "Барбершоп «Шпиль»"));
F.add_filter("login_title", (($full, $title) => (Z($title) + " — Шпиль")), 10, 2);
F.add_filter("login_site_html_link", (() => (("<a href=\"" + F.esc_url(F.home_url("/"))) + "\">← На сайт</a>")));
F.add_filter("login_remember_me_help_text", "__return_empty_string");
F.add_filter("password_hint", (() => "Лучше несколько слов подряд, чем имя с годом рождения."));
F.add_action("login_init", (() => { let $say = null;
($say = M("Username or Email Address", "Почта или логин", "Lost your password?", "Забыли пароль?", "Lost Password", "Забыли пароль?", "Please enter your username or email address. You will receive an email message with instructions on how to reset your password.", "Напишите почту, с которой входите. Пришлём ссылку, по ней вы придумаете новый пароль.", "Get New Password", "Прислать ссылку", "Check your email for the confirmation link, then visit the <a href=\"%s\">login page</a>.", "Письмо отправили. Откройте ссылку из него и придумайте новый пароль. <a href=\"%s\">Вернуться ко входу</a>", "Reset Password", "Новый пароль", "Password Reset", "Новый пароль", "Enter your new password below or generate one.", "Придумайте пароль от 10 знаков или возьмите готовый. Сохраните его в браузере или запишите.", "Generate Password", "Другой готовый", "Save Password", "Сохранить пароль", "Confirm use of weak password", "Всё равно оставить слабый пароль", "Your password has been reset.", "Пароль сохранили.", "Your session has expired. Please log in to continue where you left off.", "Вы давно не заходили. Войдите, и продолжим с того же места.", "You are now logged out.", "Вы вышли.", "<strong>Error:</strong> Your password reset link appears to be invalid. Please request a new link below.", "Ссылка из письма уже не работает. Попросите новую.", "<strong>Error:</strong> Your password reset link has expired. Please request a new link below.", "Ссылка из письма устарела. Попросите новую.", "<strong>Error:</strong> There is no account with that username or email address.", "С такой почтой никто не входит. Проверьте, нет ли опечатки.", "<strong>Error:</strong> Please enter a username or email address.", "Напишите почту или логин.", "<strong>Error:</strong> The username field is empty.", "Напишите почту или логин.", "<strong>Error:</strong> The password field is empty.", "Напишите пароль."));
F.add_filter("gettext", (($t, $src, $domain) => S(((("default" === $domain) && (G($say, $src) != null)) ? G($say, $src) : $t))), 10, 3);
F.add_filter("wp_login_errors", (($e) => { 
if (B(F.array_intersect($e.get_error_codes(), L("invalid_username", "invalid_email", "incorrect_password", "authentication_failed")))) {
return new X.WP_Error("wrong", "Не подходит почта или пароль. Проверьте раскладку и большие буквы.");
}
return S($e);
}));
return null;
}));
}
}