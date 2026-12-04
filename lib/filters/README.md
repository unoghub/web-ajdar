# Functional filters

Framework-independent filter definitions, Valibot input schemas, frontend metadata,
and query adapter contracts. No React, URL state, database connection, or oRPC imports
are included in the core.

## Define and compose

```ts
import { defineFilters, textFilter, multiSelectFilter, singleSelectFilter } from "@/lib/filters";

type FilterContext = {
  categories: { id: string; name: string }[];
};

const shared = defineFilters({
  search: textFilter({ label: "Ara", placeholder: "Bültende ara…" }),
});

const publicFilters = defineFilters(shared, {
  categories: multiSelectFilter<FilterContext>({
    label: "Kategoriler",
    options: async ({ categories }) =>
      categories.map(({ id, name }) => ({ value: id, label: name })),
    validate: async (ids, { categories }) =>
      ids.every((id) => categories.some((category) => category.id === id)),
  }),
});

const dashboardFilters = defineFilters(publicFilters, {
  status: singleSelectFilter({
    label: "Durum",
    options: [
      { value: "draft", label: "Taslak" },
      { value: "published", label: "Yayında" },
    ],
    validate: (value) => ["draft", "published"].includes(value),
  }),
});
```

Pass registries as separate arguments. Duplicate keys throw; spreading two objects
before passing them would hide a duplicate before the engine can inspect it.
Registry order determines metadata and compilation order.

## oRPC transport

Use structural schemas at router creation time and contextual validation inside
the request handler. This avoids capturing one user's context in a shared schema.
The following continues the definitions above; it illustrates integration and does
not register endpoints in this repository.

```ts
import { os, ORPCError } from "@orpc/server";
import * as v from "valibot";
import {
  createFilterInputSchema,
  resolveFilterDefinitions,
  validateFilterValues,
  compileFilters,
  type FilterAdapter,
} from "@/lib/filters";

// Populated per request by the consumer's context/middleware.
const procedure = os.$context<FilterContext>();

type Row = { title: string; categoryId: string };
type Predicate = (row: Row) => boolean;

const adapter: FilterAdapter<typeof publicFilters, Predicate> = {
  handlers: {
    search: (text) => (row) => row.title.includes(text),
    // One handler receives the whole selection and implements OR / IN.
    categories: (ids) => (row) => ids.includes(row.categoryId),
  },
  and: (conditions) => (row) => conditions.every((condition) => condition(row)),
};

const exampleRouter = {
  filters: procedure.handler(({ context }) => resolveFilterDefinitions(publicFilters, context)),

  list: procedure
    .input(v.strictObjectAsync({ filters: createFilterInputSchema(publicFilters) }))
    .handler(async ({ input, context }) => {
      try {
        await validateFilterValues(publicFilters, input.filters, context);
      } catch (error) {
        if (error instanceof v.ValiError) {
          throw new ORPCError("BAD_REQUEST", { cause: error });
        }
        throw error; // Infrastructure errors remain server errors.
      }
      const predicate = await compileFilters(publicFilters, input.filters, adapter);
      const rows: Row[] = []; // Load data with the consumer's own mandatory constraints.
      return predicate ? rows.filter(predicate) : rows;
    }),
};
```

The client calls `filters()` to obtain descriptors and `list({ filters: { ... } })`
to submit selections. `InferFilterInput<R>` describes incoming values;
`InferFilterValues<R>` describes parsed values. Transforms run only during input
parsing; `validateFilterValues` and `compileFilters` accept parsed output.

Options describe controls; they do **not** automatically restrict accepted values.
Use a Valibot schema for fixed domains and `validate` for request-dependent domains.
Always run `validateFilterValues` before compilation when definitions use validators.
Callback errors propagate; validation failures produce Valibot issues with filter paths.

## Custom filters and adapters

`defineFilter({ schema, metadata, options?, isEmpty?, validate? })` supports custom
value schemas and renderer type names without changing a central switch. For example,
use `v.boolean()` with `{ type: "toggle", label: "Aktif" }`; `false` remains active.
ISO date ranges can use a custom strict object schema with calendar validation and
an ordered `min`/`max` check. Only `undefined` is inactive unless `isEmpty` says otherwise.

Built-in helpers provide these conventions:

| Helper               | Values                                        | Empty behavior          |
| -------------------- | --------------------------------------------- | ----------------------- |
| `textFilter`         | Trimmed string                                | Blank is inactive       |
| `singleSelectFilter` | Trimmed string                                | Blank is inactive       |
| `multiSelectFilter`  | Nonempty string IDs, deduplicated             | Empty array is inactive |
| `rangeFilter`        | Finite numeric `{ min?, max? }`, `min <= max` | No bounds is inactive   |

All filter fields are optional. Unknown keys, `null`, malformed values and invalid
ranges fail parsing. Empty parsed values become `undefined`. No automatic defaults
are applied to omitted fields. `0` and `false` are active values.

Adapters implement a handler for every registry key and an `and` function. Handlers
can return conditions asynchronously and receive a separate adapter context as the
fourth `compileFilters` argument. Use a typed `FilterAdapter<R, Condition, Context>`
when the adapter needs context. A Drizzle consumer can return parameterized `SQL`
conditions, use `inArray` for multi-select and combine them with `and`.

No active filters returns `undefined`; missing handlers throw even for inactive filters.
Handlers and the AND combiner must return a condition; returning `null` or `undefined`
throws instead of silently dropping a restriction.
Authorization, published-only constraints, ordering and pagination stay in the consumer.
Descriptors whitelist only presentation fields and option value/label pairs.

Run `pnpm test:filters` for behavioral and oRPC integration tests; `tsc --noEmit`
also checks the type assertions in the test file.
