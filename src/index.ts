import {
  Parser,
  ParserPath,
  ValidationError,
  ValidationFail
} from './parsers/common';

export * from './parsers';
export * from './util';

/**
 * Validates input using the provided parser and returns the validated value.
 * Throws an Error if validation fails.
 *
 * @template TValue - The expected type after validation
 * @param parser - The parser to use for validation
 * @param inp - The input value to validate
 * @returns The validated value with type TValue
 * @throws {Error} When validation fails, with detailed error messages
 *
 * @example
 * ```typescript
 * const UserParser = ObjectParser({
 *   name: StringParser(),
 *   age: NumberParser()
 * });
 *
 * const user = assertValid(UserParser, { name: "Alice", age: 30 });
 * // user has type { name: string; age: number }
 * ```
 */
export function assertValid<TValue>(
  parser: Parser<TValue>,
  inp: unknown
): TValue {
  const result = parser({ path: [], value: inp });

  if (result.value === ValidationFail) {
    const errorLines = result.errors
      .map(err => `${getPathName(err.path)}: ${err.message}`)
      .join('\n');

    throw new Error(`Validation Failed\n${errorLines}`);
  }

  return result.value;
}

/**
 * Validates input using the provided parser and returns a tuple with the result and errors.
 * Does not throw on validation failure - use this for functional error handling.
 *
 * @template TValue - The expected type after validation
 * @param parser - The parser to use for validation
 * @param inp - The input value to validate
 * @returns A tuple [value, errors] where:
 *   - value is the validated value (or ValidationFail symbol if validation failed)
 *   - errors is an array of validation errors (empty if validation succeeded)
 *
 * @example
 * ```typescript
 * const [value, errors] = getValid(NumberParser(), "123");
 *
 * if (value === ValidationFail) {
 *   console.error("Validation failed:", errors);
 * } else {
 *   console.log("Valid number:", value);
 * }
 * ```
 */
export function getValid<TValue>(
  parser: Parser<TValue>,
  inp: unknown
): readonly [TValue | ValidationFail, readonly ValidationError[]] {
  const result = parser({ path: [], value: inp });

  return [result.value, result.errors] as const;
}

function getPathName(path: ParserPath): string {
  if (path.length === 0) {
    return 'ROOT';
  }

  return path.join(' > ');
}

/**
 * Utility type to extract the return type from a parser.
 * Use this to infer TypeScript types from your parser schemas.
 *
 * @template TParser - The parser type to extract the return type from
 *
 * @example
 * ```typescript
 * const PersonParser = ObjectParser({
 *   firstName: StringParser(),
 *   lastName: StringParser(),
 *   age: NumberParser({ nullable: true })
 * });
 *
 * type Person = ParserReturn<typeof PersonParser>;
 * // Equivalent to: { firstName: string; lastName: string; age: number | null }
 * ```
 */
export type ParserReturn<TParser extends Parser<any>> = TParser extends Parser<
  infer T
>
  ? T
  : never;
