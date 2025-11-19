/**
 * A parser function that validates and transforms input values.
 * @template TValue - The expected output type after successful validation
 */
export type Parser<TValue> = (inp: ParserInput) => ParserResult<TValue>;

/**
 * Input passed to a parser function containing the value to validate and its path.
 * @template T - The type of the input value
 */
export interface ParserInput<T = any> {
  /** The value to be validated */
  readonly value: T;
  /** The path to this value in the data structure (for error reporting) */
  readonly path: ParserPath;
}

/**
 * Represents the path to a value in a nested data structure.
 * Each element describes a step in the path (e.g., "Property 'name'", "Element 0")
 */
export type ParserPath = readonly string[];

/**
 * The result of running a parser, containing either the validated value or errors.
 * @template TValue - The expected output type after successful validation
 */
export interface ParserResult<TValue> {
  /** The validated value (if successful) or ValidationFail symbol (if failed) */
  readonly value: TValue | ValidationFail;
  /** Array of validation errors (empty if validation succeeded) */
  readonly errors: readonly ValidationError[];
}

/**
 * Represents a validation error with its location in the data structure.
 */
export interface ValidationError {
  /** The path to the value that failed validation */
  readonly path: ParserPath;
  /** Human-readable error message */
  readonly message: string;
}

/**
 * Unique symbol used to indicate validation failure.
 * Use this instead of exceptions for functional error handling.
 */
export const ValidationFail = Symbol('ValidationFail');

/**
 * Type alias for the ValidationFail symbol.
 */
export type ValidationFail = typeof ValidationFail;

/**
 * Standard options available for all parsers to handle null and undefined values.
 */
export interface StandardOptions {
  /** If true, allows null values to pass validation */
  readonly nullable?: boolean;
  /** If true, allows undefined values to pass validation */
  readonly optional?: boolean;
}

/**
 * Conditional type that adds null and/or undefined to the return type based on options.
 * @template TOptions - The options object that may include nullable and optional flags
 */
export type StandardOptionsReturn<TOptions extends StandardOptions> =
  | (TOptions['nullable'] extends true ? null : never)
  | (TOptions['optional'] extends true ? undefined : never);

/**
 * Checks if the input value is null or undefined and handles it according to options.
 * This is used internally by all parsers to implement nullable/optional behavior.
 *
 * @param inp - The parser input to check
 * @param options - Standard options that may allow null or undefined
 * @returns A ParserResult if the value is null/undefined, or null to continue validation
 */
export function checkEmpty(
  inp: ParserInput,
  options?: StandardOptions
): ParserResult<any> | null {
  if (inp.value === null) {
    if (options && options.nullable) {
      return {
        value: null,
        errors: []
      };
    } else {
      return {
        value: ValidationFail,
        errors: [
          {
            path: inp.path,
            message: 'Value is not nullable'
          }
        ]
      };
    }
  }

  if (inp.value === undefined) {
    if (options && options.optional) {
      return {
        value: undefined,
        errors: []
      };
    } else {
      return {
        value: ValidationFail,
        errors: [
          {
            path: inp.path,
            message: 'Value is not optional'
          }
        ]
      };
    }
  }

  return null;
}
