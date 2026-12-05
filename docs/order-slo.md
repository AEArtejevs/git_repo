# Orders: SLO, alert and runbook

This file answers the lecture 4 task (slide 24) for our shop.

## 1. The user action we watch

A customer creates an order (`POST /orders`).
This is the most important action in the shop. If it breaks, the shop sells nothing.

## 2. SLI (what we measure)

SLI = orders saved ÷ orders attempted

In Prometheus, over the last 30 days:

    increase(orders_created_total[30d]) / increase(orders_attempted_total[30d])

Right now wrong input (for example a user that does not exist) also counts as a failed attempt.
The lecture counts only valid attempts. When the shop gets input checks, wrong input will be
stopped before it is counted.

## 3. SLO (our goal)

99.9% of order attempts must be saved, counted over the last 30 days.

Error budget = the 0.1% that may fail = 1 failed order in every 1000.

## 4. Metric, log and trace

| Type   | Name | What it tells us |
|--------|------|------------------|
| Metric | `orders_attempted_total`, `orders_created_total` | how many orders were attempted and how many were saved |
| Log    | `order_create_failed` with `userId` and `reason` | which order failed and why |
| Trace  | span `POST /orders` | where the time went: in the API or in the database |

The metric and the log are built: see `online-shop/src/observability/` and `OrdersService.create`.
The counters are shown at `GET /metrics`.

The counters have no labels. Never add a label like `userId`: every user would make a new counter,
and Prometheus would get too many of them.

The trace is not built yet. It needs OpenTelemetry and a program that shows traces (for example Jaeger).
It would show one order request as a timeline: how long the API took and how long the database took.

## 5. Alert (when to wake someone up)

Send a page (an urgent alert to the person on duty) when the error budget burns more than
14.4 times too fast, both in the last 5 minutes AND in the last 1 hour,
and there were at least 10 order attempts in the last 5 minutes.

What 14.4 means: at this speed the whole 30-day budget is gone in about 2 days.
One hour at this speed already uses 2% of the monthly budget.

In Prometheus:

    (
      (1 - increase(orders_created_total[5m]) / increase(orders_attempted_total[5m])) / 0.001 > 14.4
    )
    and
    (
      (1 - increase(orders_created_total[1h]) / increase(orders_attempted_total[1h])) / 0.001 > 14.4
    )
    and
    increase(orders_attempted_total[5m]) >= 10

Why 2 windows: the 5-minute window notices a problem fast, the 1-hour window makes sure it is not
just a short blip. The 10-attempt rule stops alerts when there are almost no orders.

## 6. Runbook (first 3 steps when the alert fires)

1. **Find the impact.** Open `/metrics`: how many orders were attempted and saved, and since when?
   Is every order failing, or only some?
2. **Find the main cause.** Search the logs for `order_create_failed` and look at `reason`.
   Is it one reason most of the time (for example the database is down)?
3. **Reduce the harm.** If it started after a new release, go back to the previous version (tag).
   If the database is down, bring it back up first. Then fix the real cause.