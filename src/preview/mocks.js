// Preview mock screens, ported from the Mokio prototype bundle (minified names kept).
// Each screen "kind" (board, table, detail, inbox, dashboard, settings, auth) is drawn
// from the prototype's sample items. Elements that can take a comment carry data-el.
import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { useLayoutEffect, useRef, useState } from "react";
import { $r } from "./theme.js";

const A = (...e) => e.filter(Boolean).join(` `);
const Wi = [`An`, `Bao`, `Chi`, `Dung`, `Giang`, `Hanh`];
var Ys = { desktop: { w: 1080, h: 675 }, phone: { w: 390, h: 780 } },
  Xs = (e) => Array.from({ length: e }, (e, t) => t),
  Zs = [`12 Nov`, `14 Nov`, `18 Nov`, `21 Nov`, `2 Dec`, `9 Dec`],
  Qs = [`Open`, `In review`, `Done`, `Blocked`];
function Y(e) {
  return jsx(`div`, {
    "data-el": e.id,
    "data-label": e.label,
    className: e.className,
    children: e.children,
  });
}
var $s = ({ n: e }) =>
    jsx(`span`, {
      className: `pv-av t${e % 5}`,
      children: Wi[e % Wi.length][0],
    }),
  ec = ({ n: e, children: t }) =>
    jsx(`span`, { className: `pv-tag t${e % 5}`, children: t }),
  tc = ({ n: e }) =>
    jsx(`div`, {
      className: `pv-lines`,
      children: Xs(e).map((t) =>
        jsx(
          `i`,
          { style: { width: t === e - 1 ? `58%` : t % 2 ? `94%` : `100%` } },
          t,
        ),
      ),
    }),
  nc = (e, t) => e.items[t % e.items.length];
function rc({ p: e, n: t }) {
  return jsxs(Y, {
    id: `board.card.${t}`,
    label: `Card`,
    className: `pv-card`,
    children: [
      jsx(`div`, { className: `pv-card-t`, children: nc(e, t) }),
      jsxs(`div`, {
        className: `pv-row`,
        children: [
          jsx(ec, { n: t, children: Qs[t % 4] }),
          jsx(`span`, {
            className: `pv-mono pv-push`,
            children: Zs[t % Zs.length],
          }),
          jsx($s, { n: t }),
        ],
      }),
    ],
  });
}
function ic({ p: e, v: t }) {
  if (t === 1)
    return jsx(`div`, {
      className: `pv-lanes`,
      children: Xs(3).map((t) =>
        jsxs(
          Y,
          {
            id: `board.col.${t}`,
            label: `${Wi[t]}'s lane`,
            className: `pv-lane`,
            children: [
              jsxs(Y, {
                id: `board.col.${t}.head`,
                label: `${Wi[t]}'s lane header`,
                className: `pv-lane-head`,
                children: [
                  jsx($s, { n: t }),
                  jsx(`b`, { children: Wi[t] }),
                  jsx(`span`, {
                    className: `pv-count`,
                    children: 4 - t,
                  }),
                ],
              }),
              jsx(`div`, {
                className: `pv-lane-cards`,
                children: Xs(4 - t).map((n) =>
                  jsx(rc, { p: e, n: t * 3 + n }, n),
                ),
              }),
            ],
          },
          t,
        ),
      ),
    });
  if (t === 2)
    return jsx(`div`, {
      className: `pv-panel pv-scroll`,
      children: [`Doing`, `Review`, `Backlog`].map((t, n) =>
        jsxs(
          Y,
          {
            id: `board.col.${n}`,
            label: `${t} group`,
            className: `pv-group`,
            children: [
              jsxs(Y, {
                id: `board.col.${n}.head`,
                label: `${t} group header`,
                className: `pv-group-head`,
                children: [
                  jsx(`b`, { children: t }),
                  jsx(`span`, {
                    className: `pv-count`,
                    children: 4 - n,
                  }),
                ],
              }),
              Xs(4 - n).map((t) =>
                jsxs(
                  Y,
                  {
                    id: `board.card.${n * 4 + t}`,
                    label: `Card row`,
                    className: `pv-tr`,
                    children: [
                      jsx(`span`, {
                        className: `pv-dot t${(n + t) % 5}`,
                      }),
                      jsx(`span`, {
                        className: `pv-grow`,
                        children: nc(e, n * 4 + t),
                      }),
                      jsx(ec, { n: n + t, children: Qs[(n + t) % 4] }),
                      jsx(`span`, {
                        className: `pv-mono pv-hide-phone`,
                        children: Zs[(n + t) % Zs.length],
                      }),
                      jsx($s, { n: n + t }),
                    ],
                  },
                  t,
                ),
              ),
            ],
          },
          t,
        ),
      ),
    });
  let n = [`Backlog`, `Doing`, `Review`, `Done`],
    r = [4, 3, 2, 3];
  return jsx(`div`, {
    className: `pv-board`,
    children: n.map((t, n) =>
      jsxs(
        Y,
        {
          id: `board.col.${n}`,
          label: `${t} column`,
          className: `pv-col`,
          children: [
            jsxs(Y, {
              id: `board.col.${n}.head`,
              label: `${t} column header`,
              className: `pv-col-head`,
              children: [
                jsx(`b`, { children: t }),
                jsx(`span`, { className: `pv-count`, children: r[n] }),
              ],
            }),
            Xs(r[n]).map((t) => jsx(rc, { p: e, n: n * 3 + t }, t)),
            jsx(Y, {
              id: `board.col.${n}.add`,
              label: `Add card row`,
              className: `pv-add`,
              children: `+ Add card`,
            }),
          ],
        },
        t,
      ),
    ),
  });
}
function ac({ p: e, rows: t }) {
  return jsxs(Y, {
    id: `table.grid`,
    label: `Table`,
    className: `pv-panel pv-grow`,
    children: [
      jsxs(`div`, {
        className: `pv-tr pv-th`,
        children: [
          jsx(`span`, { className: `pv-grow`, children: `Name` }),
          jsx(`span`, { className: `pv-c2`, children: `Status` }),
          jsx(`span`, {
            className: `pv-c3 pv-hide-phone`,
            children: `Owner`,
          }),
          jsx(`span`, {
            className: `pv-c3 pv-hide-phone`,
            children: `Updated`,
          }),
        ],
      }),
      Xs(t).map((t) =>
        jsxs(
          Y,
          {
            id: `table.row.${t}`,
            label: `Row`,
            className: A(`pv-tr`, t === 2 && `sel`),
            children: [
              jsx(`span`, {
                className: `pv-grow pv-strong`,
                children: nc(e, t),
              }),
              jsx(`span`, {
                className: `pv-c2`,
                children: jsx(ec, { n: t, children: Qs[t % 4] }),
              }),
              jsxs(`span`, {
                className: `pv-c3 pv-hide-phone pv-row`,
                children: [jsx($s, { n: t }), Wi[t % Wi.length]],
              }),
              jsx(`span`, {
                className: `pv-c3 pv-mono pv-hide-phone`,
                children: Zs[t % Zs.length],
              }),
            ],
          },
          t,
        ),
      ),
    ],
  });
}
function oc({ p: e, v: t }) {
  let n = jsxs(Y, {
    id: `table.filters`,
    label: `Filters`,
    className: `pv-row`,
    children: [
      jsx(`span`, { className: `pv-chip on`, children: `All` }),
      jsx(`span`, { className: `pv-chip`, children: `Mine` }),
      jsx(`span`, { className: `pv-chip`, children: `Open` }),
      jsxs(`span`, {
        className: `pv-mono pv-push pv-muted`,
        children: [e.items.length * 6, ` rows`],
      }),
    ],
  });
  return t === 2
    ? jsxs(Fragment, {
        children: [
          n,
          jsx(`div`, {
            className: `pv-gallery`,
            children: Xs(8).map((t) =>
              jsxs(
                Y,
                {
                  id: `table.row.${t}`,
                  label: `Gallery card`,
                  className: `pv-card`,
                  children: [
                    jsx(`div`, { className: `pv-cover t${t % 5}` }),
                    jsx(`div`, {
                      className: `pv-card-t`,
                      children: nc(e, t),
                    }),
                    jsxs(`div`, {
                      className: `pv-row`,
                      children: [
                        jsx(ec, { n: t, children: Qs[t % 4] }),
                        jsx(`span`, {
                          className: `pv-mono pv-push`,
                          children: Zs[t % Zs.length],
                        }),
                      ],
                    }),
                  ],
                },
                t,
              ),
            ),
          }),
        ],
      })
    : jsxs(Fragment, {
        children: [
          n,
          jsxs(`div`, {
            className: `pv-split`,
            children: [
              jsx(ac, { p: e, rows: 11 }),
              t === 1 &&
                jsxs(Y, {
                  id: `table.panel`,
                  label: `Record panel`,
                  className: `pv-panel pv-side pv-hide-phone`,
                  children: [
                    jsx(`div`, {
                      className: `pv-h2`,
                      children: nc(e, 2),
                    }),
                    jsx(sc, {}),
                    jsx(tc, { n: 4 }),
                  ],
                }),
            ],
          }),
        ],
      });
}
function sc({ inline: e }) {
  let t = [
    [`Status`, jsx(ec, { n: 0, children: `In review` })],
    [
      `Labels`,
      jsxs(Fragment, {
        children: [
          jsx(ec, { n: 1, children: `Design` }),
          ` `,
          jsx(ec, { n: 3, children: `Urgent` }),
        ],
      }),
    ],
    [
      `Assignee`,
      jsxs(`span`, {
        className: `pv-row`,
        children: [jsx($s, { n: 1 }), `Bao`],
      }),
    ],
    [`Due`, jsx(`span`, { className: `pv-mono`, children: `18 Nov` })],
  ];
  return jsx(`div`, {
    className: A(`pv-fields`, e && `inline`),
    children: t.map(([e, t]) =>
      jsxs(
        `div`,
        {
          className: `pv-field`,
          children: [
            jsx(`span`, { className: `pv-muted`, children: e }),
            jsx(`span`, { children: t }),
          ],
        },
        e,
      ),
    ),
  });
}
function cc({ n: e }) {
  let t = [
    `moved this to In review`,
    `left a comment`,
    `changed the due date`,
    `attached a file`,
  ];
  return jsx(`div`, {
    className: `pv-stack`,
    children: Xs(e).map((e) =>
      jsxs(
        `div`,
        {
          className: `pv-row pv-top`,
          children: [
            jsx($s, { n: e + 1 }),
            jsxs(`div`, {
              className: `pv-grow`,
              children: [
                jsxs(`div`, {
                  children: [
                    jsx(`b`, { children: Wi[(e + 1) % Wi.length] }),
                    ` `,
                    t[e % t.length],
                    ` `,
                    jsxs(`span`, {
                      className: `pv-mono pv-muted`,
                      children: [e + 1, `h`],
                    }),
                  ],
                }),
                e % 2 == 1 && jsx(tc, { n: 2 }),
              ],
            }),
          ],
        },
        e,
      ),
    ),
  });
}
function lc({ p: e, v: t }) {
  let n = jsx(Y, {
      id: `detail.title`,
      label: `Title`,
      className: `pv-h1`,
      children: nc(e, 0),
    }),
    r = jsxs(Y, {
      id: `detail.body`,
      label: `Description`,
      className: `pv-stack`,
      children: [
        jsx(`div`, { className: `pv-h3`, children: `Description` }),
        jsx(tc, { n: 4 }),
      ],
    }),
    i = jsxs(Y, {
      id: `detail.checklist`,
      label: `Checklist`,
      className: `pv-stack`,
      children: [
        jsx(`div`, { className: `pv-h3`, children: `Checklist` }),
        [`Confirm the scope`, `Draft the change`, `Review with the team`].map(
          (e, t) =>
            jsxs(
              `div`,
              {
                className: `pv-row`,
                children: [
                  jsx(`span`, {
                    className: A(`pv-check`, t === 0 && `on`),
                  }),
                  e,
                ],
              },
              e,
            ),
        ),
      ],
    });
  return t === 1
    ? jsxs(`div`, {
        className: `pv-panel pv-pad pv-narrow pv-stack`,
        children: [
          n,
          jsxs(Y, {
            id: `detail.tabs`,
            label: `Tabs`,
            className: `pv-tabsrow`,
            children: [
              jsx(`span`, { className: `on`, children: `Overview` }),
              jsx(`span`, { children: `Activity` }),
              jsx(`span`, { children: `Files` }),
            ],
          }),
          jsx(Y, {
            id: `detail.fields`,
            label: `Details panel`,
            children: jsx(sc, { inline: !0 }),
          }),
          r,
          jsxs(Y, {
            id: `detail.activity`,
            label: `Activity`,
            className: `pv-stack`,
            children: [
              jsx(`div`, { className: `pv-h3`, children: `Activity` }),
              jsx(cc, { n: 2 }),
            ],
          }),
        ],
      })
    : t === 2
      ? jsxs(`div`, {
          className: `pv-split`,
          children: [
            jsxs(`div`, {
              className: `pv-panel pv-pad pv-grow pv-stack`,
              children: [
                n,
                jsx(Y, {
                  id: `detail.fields`,
                  label: `Details panel`,
                  children: jsx(sc, { inline: !0 }),
                }),
                r,
                i,
              ],
            }),
            jsxs(Y, {
              id: `detail.activity`,
              label: `Activity`,
              className: `pv-panel pv-side pv-stack`,
              children: [
                jsx(`div`, { className: `pv-h3`, children: `Activity` }),
                jsx(cc, { n: 5 }),
              ],
            }),
          ],
        })
      : jsxs(`div`, {
          className: `pv-split`,
          children: [
            jsxs(`div`, {
              className: `pv-panel pv-pad pv-grow pv-stack`,
              children: [
                n,
                r,
                i,
                jsxs(Y, {
                  id: `detail.activity`,
                  label: `Activity`,
                  className: `pv-stack`,
                  children: [
                    jsx(`div`, {
                      className: `pv-h3`,
                      children: `Activity`,
                    }),
                    jsx(cc, { n: 3 }),
                  ],
                }),
              ],
            }),
            jsxs(Y, {
              id: `detail.fields`,
              label: `Details panel`,
              className: `pv-panel pv-side`,
              children: [
                jsx(`div`, { className: `pv-h3`, children: `Details` }),
                jsx(sc, {}),
              ],
            }),
          ],
        });
}
function uc({ p: e, i: t, wide: n }) {
  return jsxs(Y, {
    id: `inbox.row.${t}`,
    label: `List row`,
    className: A(`pv-tr`, `pv-tall`, t === 1 && `sel`),
    children: [
      jsx($s, { n: t }),
      jsxs(`div`, {
        className: `pv-grow`,
        children: [
          jsxs(`div`, {
            className: `pv-row`,
            children: [
              jsx(`b`, {
                className: A(t > 2 && `pv-read`),
                children: Wi[t % Wi.length],
              }),
              jsx(`span`, {
                className: `pv-mono pv-muted pv-push`,
                children: Zs[t % Zs.length],
              }),
            ],
          }),
          jsx(`div`, { className: `pv-clip`, children: nc(e, t) }),
        ],
      }),
      n && jsx(ec, { n: t, children: Qs[t % 4] }),
    ],
  });
}
function dc({ p: e, v: t }) {
  return t === 1
    ? jsx(Y, {
        id: `inbox.list`,
        label: `List`,
        className: `pv-panel pv-grow`,
        children: Xs(8).map((t) => jsx(uc, { p: e, i: t, wide: !0 }, t)),
      })
    : t === 2
      ? jsx(Y, {
          id: `inbox.list`,
          label: `List`,
          className: `pv-stack`,
          children: [`Today`, `Yesterday`, `Earlier this week`].map((t, n) =>
            jsxs(
              `div`,
              {
                className: `pv-stack`,
                children: [
                  jsx(`div`, { className: `pv-h3`, children: t }),
                  jsx(`div`, {
                    className: `pv-panel`,
                    children: Xs(3 - (n % 2)).map((t) =>
                      jsx(uc, { p: e, i: n * 3 + t, wide: !0 }, t),
                    ),
                  }),
                ],
              },
              t,
            ),
          ),
        })
      : jsxs(`div`, {
          className: `pv-split`,
          children: [
            jsx(Y, {
              id: `inbox.list`,
              label: `List`,
              className: `pv-panel pv-list`,
              children: Xs(8).map((t) => jsx(uc, { p: e, i: t }, t)),
            }),
            jsxs(Y, {
              id: `inbox.reader`,
              label: `Reading pane`,
              className: `pv-panel pv-pad pv-grow pv-stack pv-hide-phone`,
              children: [
                jsx(`div`, { className: `pv-h1`, children: nc(e, 1) }),
                jsxs(`div`, {
                  className: `pv-row`,
                  children: [
                    jsx($s, { n: 1 }),
                    jsx(`b`, { children: `Bao` }),
                    jsx(`span`, {
                      className: `pv-mono pv-muted pv-push`,
                      children: `14 Nov, 09:12`,
                    }),
                  ],
                }),
                jsx(tc, { n: 5 }),
                jsx(tc, { n: 3 }),
                jsx(Y, {
                  id: `inbox.reply`,
                  label: `Reply box`,
                  className: `pv-input pv-tallinput`,
                  children: `Write a reply`,
                }),
              ],
            }),
          ],
        });
}
function fc({ p: e, id: t, label: n, title: r, from: i }) {
  return jsxs(Y, {
    id: t,
    label: n,
    className: `pv-panel pv-grow`,
    children: [
      jsx(`div`, {
        className: `pv-tr pv-th`,
        children: jsx(`span`, { className: `pv-grow`, children: r }),
      }),
      Xs(5).map((t) =>
        jsxs(
          `div`,
          {
            className: `pv-tr`,
            children: [
              jsx(`span`, { className: `pv-dot t${(t + i) % 5}` }),
              jsx(`span`, {
                className: `pv-grow pv-clip`,
                children: nc(e, t + i),
              }),
              jsx(`span`, {
                className: `pv-mono pv-muted`,
                children: Zs[(t + i) % Zs.length],
              }),
            ],
          },
          t,
        ),
      ),
    ],
  });
}
function pc({ p: e, v: t }) {
  let n = jsxs(`div`, {
    className: `pv-split`,
    children: [
      jsx(fc, {
        p: e,
        id: `dash.assigned`,
        label: `Assigned to you`,
        title: `Assigned to you`,
        from: 0,
      }),
      jsx(fc, {
        p: e,
        id: `dash.activity`,
        label: `Recent activity`,
        title: `Recent activity`,
        from: 3,
      }),
    ],
  });
  return t === 1
    ? jsxs(Fragment, {
        children: [
          jsx(Y, {
            id: `dash.recent`,
            label: `Recent items`,
            className: `pv-row pv-flow`,
            children: Xs(5).map((t) =>
              jsxs(
                `span`,
                {
                  className: `pv-chip`,
                  children: [
                    jsx(`span`, { className: `pv-dot t${t % 5}` }),
                    nc(e, t),
                  ],
                },
                t,
              ),
            ),
          }),
          n,
        ],
      })
    : t === 2
      ? jsxs(Fragment, {
          children: [
            jsxs(Y, {
              id: `dash.chart`,
              label: `Chart`,
              className: `pv-panel pv-pad`,
              children: [
                jsxs(`div`, {
                  className: `pv-row`,
                  children: [
                    jsx(`div`, {
                      className: `pv-h3`,
                      children: `Activity, last 12 weeks`,
                    }),
                    jsx(`span`, {
                      className: `pv-mono pv-muted pv-push`,
                      children: `+18% on the quarter`,
                    }),
                  ],
                }),
                jsx(`div`, {
                  className: `pv-bars`,
                  children: [
                    38, 52, 44, 61, 58, 70, 66, 82, 74, 90, 86, 96,
                  ].map((e, t) =>
                    jsx(`i`, { style: { height: `${e}%` } }, t),
                  ),
                }),
              ],
            }),
            jsx(fc, {
              p: e,
              id: `dash.recent`,
              label: `Recent items`,
              title: `Recent`,
              from: 0,
            }),
          ],
        })
      : jsxs(Fragment, {
          children: [
            jsx(Y, {
              id: `dash.recent`,
              label: `Recent items`,
              className: `pv-tiles`,
              children: Xs(4).map((t) =>
                jsxs(
                  `div`,
                  {
                    className: `pv-card`,
                    children: [
                      jsx(`div`, { className: `pv-cover t${t % 5}` }),
                      jsx(`div`, {
                        className: `pv-card-t`,
                        children: nc(e, t),
                      }),
                      jsxs(`span`, {
                        className: `pv-mono pv-muted`,
                        children: [`Opened `, Zs[t]],
                      }),
                    ],
                  },
                  t,
                ),
              ),
            }),
            n,
          ],
        });
}
function mc({ cols: e }) {
  return jsxs(`div`, {
    className: A(`pv-form`, e && `cols`),
    children: [
      jsxs(`label`, {
        children: [
          `Name`,
          jsx(`span`, {
            className: `pv-input`,
            children: `Spring release`,
          }),
        ],
      }),
      jsxs(`label`, {
        children: [
          `Visibility`,
          jsx(`span`, {
            className: `pv-input pv-select`,
            children: `Everyone in the company`,
          }),
        ],
      }),
      jsxs(`label`, {
        className: `wide`,
        children: [
          `Description`,
          jsx(`span`, {
            className: `pv-input pv-tallinput`,
            children: `What this is for and who should use it`,
          }),
        ],
      }),
      jsxs(`div`, {
        className: `pv-row wide`,
        children: [
          jsx(`span`, { className: `pv-switch on` }),
          `Email me when something is assigned to me`,
        ],
      }),
      jsxs(`div`, {
        className: `pv-row wide`,
        children: [
          jsx(`span`, { className: `pv-switch` }),
          `Show finished items`,
        ],
      }),
    ],
  });
}
function hc({ v: e }) {
  let t = jsxs(Y, {
      id: `settings.danger`,
      label: `Danger zone`,
      className: `pv-danger`,
      children: [
        jsxs(`div`, {
          className: `pv-grow`,
          children: [
            jsx(`b`, { children: `Archive this project` }),
            jsx(`div`, {
              className: `pv-muted`,
              children: `Hides it from everyone. You can restore it for 30 days.`,
            }),
          ],
        }),
        jsx(`span`, { className: `pv-btn bad`, children: `Archive` }),
      ],
    }),
    n = [`General`, `Members`, `Labels`, `Integrations`, `Danger zone`];
  return e === 1
    ? jsxs(`div`, {
        className: `pv-panel pv-pad pv-narrow pv-stack`,
        children: [
          jsx(`div`, { className: `pv-h3`, children: `General` }),
          jsx(Y, {
            id: `settings.form`,
            label: `Form`,
            children: jsx(mc, {}),
          }),
          t,
        ],
      })
    : e === 2
      ? jsxs(`div`, {
          className: `pv-panel pv-pad pv-stack pv-grow`,
          children: [
            jsx(Y, {
              id: `settings.sections`,
              label: `Section tabs`,
              className: `pv-tabsrow`,
              children: n.map((e, t) =>
                jsx(
                  `span`,
                  { className: A(t === 0 && `on`), children: e },
                  e,
                ),
              ),
            }),
            jsx(Y, {
              id: `settings.form`,
              label: `Form`,
              children: jsx(mc, { cols: !0 }),
            }),
            t,
          ],
        })
      : jsxs(`div`, {
          className: `pv-split`,
          children: [
            jsx(Y, {
              id: `settings.sections`,
              label: `Section list`,
              className: `pv-sections pv-hide-phone`,
              children: n.map((e, t) =>
                jsx(
                  `span`,
                  { className: A(`pv-navitem`, t === 0 && `on`), children: e },
                  e,
                ),
              ),
            }),
            jsxs(`div`, {
              className: `pv-panel pv-pad pv-grow pv-stack`,
              children: [
                jsx(`div`, { className: `pv-h3`, children: `General` }),
                jsx(Y, {
                  id: `settings.form`,
                  label: `Form`,
                  children: jsx(mc, {}),
                }),
                t,
              ],
            }),
          ],
        });
}
function gc({ p: e, v: t }) {
  let n = jsxs(`div`, {
    className: `pv-authform pv-stack`,
    children: [
      jsxs(`div`, {
        className: `pv-brand`,
        children: [jsx(`span`, { className: `pv-logo` }), e.name],
      }),
      jsxs(Y, {
        id: `auth.title`,
        label: `Heading`,
        className: `pv-h1`,
        children: [`Sign in to `, e.name],
      }),
      jsx(`div`, {
        className: `pv-muted`,
        children: `Use your company account. New here? Ask an admin for an invite.`,
      }),
      jsx(Y, {
        id: `auth.submit`,
        label: `Sign-in button`,
        className: `pv-btn pri pv-block`,
        children: `Continue with Google`,
      }),
      jsx(`div`, { className: `pv-or`, children: `or` }),
      jsx(Y, {
        id: `auth.email`,
        label: `Email field`,
        className: `pv-input`,
        children: `you@company.com`,
      }),
      jsx(`span`, {
        className: `pv-btn pv-block`,
        children: `Email me a link`,
      }),
    ],
  });
  return t === 1
    ? jsxs(`div`, {
        className: `pv-auth split`,
        children: [
          jsxs(Y, {
            id: `auth.brand`,
            label: `Brand panel`,
            className: `pv-authbrand pv-hide-phone`,
            children: [
              jsx(`div`, {
                className: `pv-authbig`,
                children:
                  e.tagline ||
                  `Everything your team is working on, in one place.`,
              }),
              jsx(`div`, {
                children: `Self-hosted. Your data stays on your servers.`,
              }),
            ],
          }),
          jsx(`div`, { className: `pv-authside`, children: n }),
        ],
      })
    : t === 2
      ? jsx(`div`, { className: `pv-auth plain`, children: n })
      : jsx(`div`, {
          className: `pv-auth`,
          children: jsx(`div`, {
            className: `pv-panel pv-pad pv-authcard`,
            children: n,
          }),
        });
}
var _c = {
    auth: ``,
    board: `Add card`,
    table: `New`,
    detail: `Edit`,
    inbox: `New`,
    dashboard: `New`,
    settings: `Save changes`,
  },
  vc = {
    board: ic,
    table: oc,
    detail: lc,
    inbox: dc,
    dashboard: pc,
    settings: hc,
  };
function yc(e) {
  let t =
      e.kind === `dashboard`
        ? 0
        : e.kind === `settings`
          ? e.p.navItems.length - 1
          : 1,
    n = jsxs(Y, {
      id: `brand`,
      label: `Product name`,
      className: `pv-brand`,
      children: [
        jsx(`span`, { className: `pv-logo` }),
        e.nav !== `rail` && e.p.name,
      ],
    }),
    r = (n) =>
      e.p.navItems
        .slice(0, n)
        .map((e, n) =>
          jsxs(
            Y,
            {
              id: `nav.item.${n}`,
              label: `${e} in navigation`,
              className: A(`pv-navitem`, n === t && `on`),
              children: [
                jsx(`span`, { className: `pv-ico` }),
                jsx(`span`, { className: `pv-navlabel`, children: e }),
              ],
            },
            e,
          ),
        ),
    i = jsxs(Fragment, {
      children: [
        jsx(Y, {
          id: `secondary`,
          label: `Secondary action`,
          className: `pv-btn`,
          children: `Filter`,
        }),
        jsx(Y, {
          id: `primary`,
          label: `Primary action`,
          className: `pv-btn pri`,
          children: _c[e.kind],
        }),
      ],
    });
  if (e.device === `phone`)
    return jsxs(`div`, {
      className: `pv-app phone`,
      children: [
        jsxs(Y, {
          id: `header`,
          label: `App bar`,
          className: `pv-appbar`,
          children: [
            jsx(Y, {
              id: `title`,
              label: `Screen title`,
              className: `pv-title`,
              children: e.name,
            }),
            jsx(Y, {
              id: `primary`,
              label: `Primary action`,
              className: `pv-btn pri`,
              children: _c[e.kind],
            }),
          ],
        }),
        jsx(`div`, { className: `pv-body`, children: e.children }),
        jsx(Y, {
          id: `nav`,
          label: `Navigation`,
          className: `pv-tabbar`,
          children: r(4),
        }),
      ],
    });
  let a = jsx(Y, {
    id: `search`,
    label: `Search`,
    className: `pv-search`,
    children: `Search`,
  });
  return jsxs(`div`, {
    className: `pv-app`,
    children: [
      e.nav === `top`
        ? jsxs(Y, {
            id: `nav`,
            label: `Navigation`,
            className: `pv-topbar`,
            children: [
              n,
              r(5),
              jsx(`span`, { className: `pv-push` }),
              a,
              jsx($s, { n: 0 }),
            ],
          })
        : jsxs(Y, {
            id: `nav`,
            label: `Navigation`,
            className: e.nav === `rail` ? `pv-rail` : `pv-sidebar`,
            children: [
              n,
              r(5),
              jsx(`span`, { className: `pv-push` }),
              jsxs(`div`, {
                className: `pv-row pv-me`,
                children: [
                  jsx($s, { n: 0 }),
                  e.nav === `side` &&
                    jsx(`span`, { children: `An Nguyen` }),
                ],
              }),
            ],
          }),
      jsxs(`div`, {
        className: `pv-main`,
        children: [
          jsxs(Y, {
            id: `header`,
            label: `Screen header`,
            className: `pv-head`,
            children: [
              jsx(Y, {
                id: `title`,
                label: `Screen title`,
                className: `pv-title`,
                children: e.name,
              }),
              e.nav !== `top` && a,
              i,
            ],
          }),
          jsx(`div`, { className: `pv-body`, children: e.children }),
        ],
      }),
    ],
  });
}
function bc(e) {
  let { project: t, screen: n, ds: r, mode: i, device: a = `desktop` } = e,
    o = e.nav ?? t.nav,
    s = e.variant ?? n.variant,
    { w: c, h: l } = e.size ?? Ys[a],
    u = useRef(null),
    [d, f] = useState(0),
    p = useRef(e.onScale);
  ((p.current = e.onScale),
    useLayoutEffect(() => {
      let e = u.current;
      if (!e) return;
      let t = () => {
        let t = e.clientWidth / c;
        (f(t), p.current?.(t));
      };
      t();
      let n = new ResizeObserver(t);
      return (n.observe(e), () => n.disconnect());
    }, [c]));
  let m = (t) => {
      let n = t.target.closest(`[data-el]`);
      n?.dataset.el &&
        e.onPick?.(n.dataset.el, n.dataset.label ?? n.dataset.el);
    },
    h = n.kind === `auth` ? null : vc[n.kind];
  return jsxs(`div`, {
    ref: u,
    className: A(`pv-wrap`, e.picking && `picking`, e.className),
    style: { aspectRatio: `${c} / ${l}` },
    onClick: e.picking ? m : void 0,
    children: [
      jsx(`div`, {
        className: `pv`,
        "data-device": a,
        "data-nav": o,
        "data-el": `screen`,
        "data-label": `Whole screen`,
        role: `img`,
        "aria-label": `${n.name} screen of ${t.name}, ${i} theme, ${a}`,
        style: {
          width: c,
          height: l,
          transform: `scale(${d})`,
          ...$r(r, i, e.hue),
        },
        children:
          h === null || n.kind === `auth`
            ? jsx(gc, { p: t, v: s })
            : jsx(yc, {
                p: t,
                kind: n.kind,
                name: n.name,
                nav: o,
                device: a,
                children: jsx(h, { p: t, v: s }),
              }),
      }),
      e.children,
    ],
  });
}

export { bc as Preview };
