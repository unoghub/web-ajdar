import * as v from "valibot";

type MaybePromise<T> = T | Promise<T>;

export type FilterOption = Readonly<{ value: string; label: string; count?: number }>;

export type FilterMetadata = Readonly<{
  type: string;
  label: string;
  description?: string;
  placeholder?: string;
}>;

export type FilterDescriptor = FilterMetadata & {
  key: string;
  options?: FilterOption[];
};

export type FilterDefinition<S extends v.GenericSchema, Context = void> = Readonly<{
  schema: S;
  metadata: FilterMetadata;
  options?: readonly FilterOption[] | ((context: Context) => MaybePromise<readonly FilterOption[]>);
  isEmpty?: (value: v.InferOutput<S>) => boolean;
  validate?: (value: v.InferOutput<S>, context: Context) => MaybePromise<boolean>;
}>;

type AnyFilter = Readonly<{
  schema: v.GenericSchema;
  metadata: FilterMetadata;
  options?: readonly FilterOption[] | ((context: never) => MaybePromise<readonly FilterOption[]>);
  isEmpty?: (value: never) => boolean;
  validate?: (value: never, context: never) => MaybePromise<boolean>;
}>;

export type FilterRegistry = Readonly<Record<string, AnyFilter>>;

export type InferFilterValues<R extends FilterRegistry> = {
  [K in keyof R]?: v.InferOutput<R[K]["schema"]>;
};

export type InferFilterInput<R extends FilterRegistry> = {
  [K in keyof R]?: v.InferInput<R[K]["schema"]>;
};

type UnionToIntersection<U> = (U extends unknown ? (value: U) => void : never) extends (
  value: infer I,
) => void
  ? I
  : never;

type DefinitionContext<F> =
  F extends FilterDefinition<infer _S, infer C>
    ? [C] extends [void]
      ? never
      : unknown extends C
        ? never
        : C
    : never;

export type InferFilterContext<R extends FilterRegistry> = UnionToIntersection<
  { [K in keyof R]: DefinitionContext<R[K]> }[keyof R]
>;

export function defineFilter<const S extends v.GenericSchema, Context = void>(
  definition: FilterDefinition<S, Context>,
): FilterDefinition<S, Context> {
  return Object.freeze({ ...definition, metadata: Object.freeze({ ...definition.metadata }) });
}

export function defineFilters<const Parts extends readonly FilterRegistry[]>(
  ...parts: Parts
): Readonly<UnionToIntersection<Parts[number]>> {
  const registry: Record<string, AnyFilter> = Object.create(null);
  for (const part of parts) {
    for (const [key, definition] of Object.entries(part)) {
      if (!key || ["__proto__", "constructor", "prototype"].includes(key)) {
        throw new Error(`Invalid filter key: ${key}`);
      }
      if (Object.hasOwn(registry, key)) throw new Error(`Duplicate filter key: ${key}`);
      registry[key] = definition;
    }
  }
  return Object.freeze(registry) as Readonly<UnionToIntersection<Parts[number]>>;
}

function isEmpty(definition: AnyFilter, value: unknown): boolean {
  if (value === undefined) return true;
  return definition.isEmpty ? definition.isEmpty(value as never) : false;
}

export function createFilterInputSchema<R extends FilterRegistry>(
  filters: R,
): v.GenericSchemaAsync<InferFilterInput<R>, InferFilterValues<R>> {
  const entries = Object.fromEntries(
    Object.entries(filters).map(([key, definition]) => [
      key,
      v.pipeAsync(
        v.optional(definition.schema),
        v.transform((value) => (isEmpty(definition, value) ? undefined : value)),
      ),
    ]),
  );

  return v.strictObjectAsync(entries) as v.GenericSchemaAsync<
    InferFilterInput<R>,
    InferFilterValues<R>
  >;
}

export async function validateFilterValues<R extends FilterRegistry>(
  filters: R,
  values: InferFilterValues<R>,
  ...[context]: unknown extends InferFilterContext<R>
    ? [context?: InferFilterContext<R>]
    : [context: InferFilterContext<R>]
): Promise<void> {
  const entries = Object.fromEntries(
    Object.entries(filters).map(([key, definition]) => [
      key,
      v.pipeAsync(
        v.optional(v.unknown()),
        v.checkAsync(async (value) => {
          if (isEmpty(definition, value) || !definition.validate) return true;
          return definition.validate(value as never, context as never);
        }, `Invalid value for filter: ${key}`),
      ),
    ]),
  );
  await v.parseAsync(v.strictObjectAsync(entries), values);
}

export async function resolveFilterDefinitions<R extends FilterRegistry>(
  filters: R,
  ...[context]: unknown extends InferFilterContext<R>
    ? [context?: InferFilterContext<R>]
    : [context: InferFilterContext<R>]
): Promise<FilterDescriptor[]> {
  return Promise.all(
    Object.entries(filters).map(async ([key, definition]) => {
      const { type, label, description, placeholder } = definition.metadata;
      const options =
        typeof definition.options === "function"
          ? await definition.options(context as never)
          : definition.options;
      return {
        key,
        type,
        label,
        ...(description === undefined ? {} : { description }),
        ...(placeholder === undefined ? {} : { placeholder }),
        ...(options === undefined
          ? {}
          : {
              options: options.map(({ value, label, count }) => ({
                value,
                label,
                ...(count === undefined ? {} : { count }),
              })),
            }),
      };
    }),
  );
}

export type FilterAdapter<R extends FilterRegistry, Condition, Context = void> = {
  handlers: {
    [K in keyof R]: (
      value: v.InferOutput<R[K]["schema"]>,
      context: Context,
    ) => MaybePromise<Condition>;
  };
  and: (conditions: readonly Condition[], context: Context) => MaybePromise<Condition>;
};

export async function compileFilters<R extends FilterRegistry, Condition, Context = void>(
  filters: R,
  values: InferFilterValues<R>,
  adapter: FilterAdapter<R, Condition, Context>,
  ...[context]: [Context] extends [void] ? [context?: Context] : [context: Context]
): Promise<Condition | undefined> {
  for (const key of Object.keys(values)) {
    if (!Object.hasOwn(filters, key)) throw new Error(`Unknown filter key: ${key}`);
  }

  for (const key of Object.keys(filters)) {
    if (!Object.hasOwn(adapter.handlers, key) || typeof adapter.handlers[key] !== "function") {
      throw new Error(`Missing filter handler: ${key}`);
    }
  }

  const conditions: Condition[] = [];
  for (const [key, definition] of Object.entries(filters)) {
    const value = values[key];
    if (isEmpty(definition, value)) continue;
    const condition = await adapter.handlers[key](value, context as Context);
    if (condition === undefined || condition === null) {
      throw new Error(`Filter handler returned no condition: ${key}`);
    }
    conditions.push(condition);
  }
  if (!conditions.length) return undefined;
  const combined = await adapter.and(conditions, context as Context);
  if (combined === undefined || combined === null) {
    throw new Error("Filter adapter returned no combined condition");
  }
  return combined;
}

type HelperConfig<S extends v.GenericSchema, Context> = Omit<
  FilterDefinition<S, Context>,
  "schema" | "metadata" | "isEmpty"
> &
  Omit<FilterMetadata, "type">;

function metadata(type: string, config: Omit<FilterMetadata, "type">): FilterMetadata {
  const { label, description, placeholder } = config;
  return { type, label, description, placeholder };
}

const textSchema = v.pipe(v.string(), v.trim());
const multiSelectSchema = v.pipe(
  v.array(v.pipe(v.string(), v.minLength(1))),
  v.transform((values) => [...new Set(values)]),
);
const rangeSchema = v.pipe(
  v.strictObject({
    min: v.optional(v.pipe(v.number(), v.finite())),
    max: v.optional(v.pipe(v.number(), v.finite())),
  }),
  v.check(({ min, max }) => min === undefined || max === undefined || min <= max, "Invalid range"),
);

export function textFilter<Context = void>(config: HelperConfig<typeof textSchema, Context>) {
  return defineFilter({
    schema: textSchema,
    metadata: metadata("text", config),
    validate: config.validate,
    isEmpty: (value) => value.length === 0,
  });
}

export function singleSelectFilter<Context = void>(
  config: HelperConfig<typeof textSchema, Context>,
) {
  return defineFilter({
    schema: textSchema,
    metadata: metadata("single-select", config),
    options: config.options,
    validate: config.validate,
    isEmpty: (value) => value.length === 0,
  });
}

export function multiSelectFilter<Context = void>(
  config: HelperConfig<typeof multiSelectSchema, Context>,
) {
  return defineFilter({
    schema: multiSelectSchema,
    metadata: metadata("multi-select", config),
    options: config.options,
    validate: config.validate,
    isEmpty: (value) => value.length === 0,
  });
}

export function rangeFilter<Context = void>(config: HelperConfig<typeof rangeSchema, Context>) {
  return defineFilter({
    schema: rangeSchema,
    metadata: metadata("range", config),
    validate: config.validate,
    isEmpty: ({ min, max }) => min === undefined && max === undefined,
  });
}
