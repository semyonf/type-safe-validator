# type-safe-validator

> Originally forked from https://github.com/cjdell/type-safe-validator

A validation library designed to take full advantage of the TypeScript type system. All return types are inferred directly from the schema with **zero runtime dependencies**.

## Installation

```bash
npm install type-safe-validator
```

```bash
yarn add type-safe-validator
```

## Quick Start

```typescript
import { ObjectParser, StringParser, NumberParser, assertValid } from 'type-safe-validator';

const UserParser = ObjectParser({
  name: StringParser(),
  age: NumberParser()
});

const user = assertValid(UserParser, { name: 'Alice', age: 30 });
// user has type: { name: string; age: number }
```

## Motivation

This library guarantees that your validation schema will always fully comply with your TypeScript interfaces. It aims to completely stop runtime errors by ensuring that a compiled TypeScript program can never mistakenly receive an invalid object from sources such as REST APIs.

## Features

- **Zero runtime dependencies** - Minimal bundle size
- **Type inference** - Types are automatically inferred from your schema
- **Type safety** - Compile-time errors if your schema doesn't match your interface
- **Null and undefined handling** - Explicit `nullable` and `optional` options
- **Composable parsers** - Infinitely nestable schemas for Objects, Tuples, Arrays, Records, and Union types
- **Literal types** - Support for literal type validation
- **Custom validators** - Easy integration of custom validation logic
- **Immutable** - Returns deep copies; original objects are untouched
- **Functional** - No exceptions in validation flow (unless using `assertValid`)

## Usage Modes

### `assertValid` - Throws on error

Use `assertValid` when you want to throw an error on validation failure:

```typescript
import { assertValid, NumberParser } from 'type-safe-validator';

const value = assertValid(NumberParser(), 123);
// value: number

// Throws Error if validation fails
assertValid(NumberParser(), "not a number"); // throws
```

### `getValid` - Functional error handling

Use `getValid` for functional error handling without exceptions:

```typescript
import { getValid, ValidationFail, NumberParser } from 'type-safe-validator';

const [value, errors] = getValid(NumberParser(), 123);

if (value === ValidationFail) {
  console.error('Validation failed:', errors);
  // errors: Array<{ path: string[], message: string }>
} else {
  console.log('Valid value:', value);
}
```

## Parser Types

### Primitive Parsers

#### StringParser

```typescript
import { StringParser } from 'type-safe-validator';

// Basic string validation
const BasicString = StringParser();

// With constraints
const ConstrainedString = StringParser({
  minLength: 3,
  maxLength: 50,
  regExp: /^[a-z]+$/,
  allowNumeric: true  // Converts numbers to strings
});

// With null/undefined handling
const NullableString = StringParser({ nullable: true });  // string | null
const OptionalString = StringParser({ optional: true });  // string | undefined
```

#### NumberParser

```typescript
import { NumberParser } from 'type-safe-validator';

const BasicNumber = NumberParser();

// With options
const FlexibleNumber = NumberParser({
  allowNumeric: true,      // Parses numeric strings like "123"
  allowTypeCoercion: true  // Default: true
});

const NullableNumber = NumberParser({ nullable: true });
```

#### BooleanParser

```typescript
import { BooleanParser } from 'type-safe-validator';

const BasicBoolean = BooleanParser();

// Accepts: true, false, "true", "false"
const value = assertValid(BooleanParser(), "true"); // true
```

#### LiteralParser

```typescript
import { LiteralParser } from 'type-safe-validator';

// Validates exact values
const StatusParser = LiteralParser(['active', 'inactive', 'pending'] as const);
// Type: "active" | "inactive" | "pending"

const MixedLiterals = LiteralParser([1, 2, 'three'] as const);
// Type: 1 | 2 | "three"
```

### Composite Parsers

#### ObjectParser

```typescript
import { ObjectParser, StringParser, NumberParser } from 'type-safe-validator';

const UserParser = ObjectParser({
  name: StringParser(),
  age: NumberParser(),
  email: StringParser({ nullable: true })
});

// Type: { name: string; age: number; email: string | null }
```

#### ArrayParser

```typescript
import { ArrayParser, NumberParser } from 'type-safe-validator';

const NumberArrayParser = ArrayParser(NumberParser());
// Type: readonly number[]

const result = assertValid(NumberArrayParser, [1, 2, 3]);
```

#### TupleParser

```typescript
import { TupleParser, StringParser, NumberParser } from 'type-safe-validator';

const CoordinateParser = TupleParser([NumberParser(), NumberParser()]);
// Type: readonly [number, number]

const NamedPairParser = TupleParser([
  StringParser(),
  NumberParser({ optional: true })
]);
// Type: readonly [string, number | undefined]
```

#### RecordParser

```typescript
import { RecordParser, StringParser, NumberParser } from 'type-safe-validator';

// Dictionary with string keys and number values
const ScoresParser = RecordParser(StringParser(), NumberParser());
// Type: { readonly [key: string]: number }
```

#### UnionParser

```typescript
import { UnionParser, ObjectParser, LiteralParser, StringParser } from 'type-safe-validator';

// Simple union
const StringOrNumberParser = UnionParser([
  StringParser(),
  NumberParser()
]);

// Discriminated union (more efficient)
const ShapeParser = UnionParser(
  [
    ObjectParser({
      type: LiteralParser(['circle'] as const),
      radius: NumberParser()
    }),
    ObjectParser({
      type: LiteralParser(['square'] as const),
      size: NumberParser()
    })
  ],
  { key: 'type' } // Discriminator key for optimization
);
```

#### IntersectionParser

```typescript
import { IntersectionParser, ObjectParser, StringParser } from 'type-safe-validator';

const BaseParser = ObjectParser({ id: StringParser() });
const NameParser = ObjectParser({ name: StringParser() });

const CombinedParser = IntersectionParser([BaseParser, NameParser]);
// Type: { id: string } & { name: string }
```

### Custom Parsers

#### CustomParser

```typescript
import { CustomParser, ParserInput } from 'type-safe-validator';

const EmailParser = CustomParser((inp: ParserInput) => {
  const email = inp.value as string;

  if (typeof email !== 'string' || !email.includes('@')) {
    throw new Error('Invalid email address');
  }

  return email.toLowerCase();
});

// Or with StandardOptions
const NullableEmailParser = CustomParser(
  (inp: ParserInput) => {
    // validation logic
    return inp.value;
  },
  { nullable: true }
);
```

## Type Inference

Extract TypeScript types from your parsers using `ParserReturn`:

```typescript
import { ParserReturn, ObjectParser, StringParser, NumberParser } from 'type-safe-validator';

const PersonParser = ObjectParser({
  firstName: StringParser(),
  lastName: StringParser(),
  age: NumberParser({ nullable: true })
});

// Automatically infer the type
type Person = ParserReturn<typeof PersonParser>;
// Equivalent to: { firstName: string; lastName: string; age: number | null }

// Use the inferred type
const person: Person = {
  firstName: 'Alice',
  lastName: 'Smith',
  age: null
};
```

## Complete Example

```typescript
import {
  ObjectParser,
  ArrayParser,
  StringParser,
  NumberParser,
  LiteralParser,
  UnionParser,
  assertValid,
  ParserReturn
} from 'type-safe-validator';

const AddressParser = ObjectParser({
  street: StringParser(),
  city: StringParser(),
  zipCode: StringParser({ regExp: /^\d{5}$/ })
});

const UserParser = ObjectParser({
  id: StringParser(),
  name: StringParser({ minLength: 2, maxLength: 100 }),
  age: NumberParser(),
  role: LiteralParser(['admin', 'user', 'guest'] as const),
  addresses: ArrayParser(AddressParser),
  metadata: RecordParser(StringParser(), StringParser()),
  status: UnionParser([
    LiteralParser(['active'] as const),
    LiteralParser(['inactive'] as const)
  ])
});

type User = ParserReturn<typeof UserParser>;

const userData = {
  id: '123',
  name: 'Alice',
  age: 30,
  role: 'admin',
  addresses: [
    { street: '123 Main St', city: 'Springfield', zipCode: '12345' }
  ],
  metadata: { source: 'api', version: '1.0' },
  status: 'active'
};

const user = assertValid(UserParser, userData);
// user is fully typed!
```

## Error Handling

```typescript
import { getValid, ValidationFail } from 'type-safe-validator';

const [value, errors] = getValid(UserParser, invalidData);

if (value === ValidationFail) {
  errors.forEach(error => {
    console.error(`${error.path.join(' > ')}: ${error.message}`);
  });
  // Example output:
  // Property "age": Value "not a number" is not a number
  // Property "addresses" > Element 0 > Property "zipCode": Value "123" does not match the required pattern
}
```

## Advanced Features

### Nullable and Optional

All parsers support `nullable` and `optional` options:

```typescript
const parser = StringParser({
  nullable: true,   // Allows null
  optional: true    // Allows undefined
});
// Type: string | null | undefined
```

### Excess Property Trimming

All validated objects have excess properties removed and return deep copies:

```typescript
const input = { name: 'Alice', age: 30, extra: 'removed' };
const result = assertValid(
  ObjectParser({ name: StringParser() }),
  input
);
// result: { name: 'Alice' }
// input is unchanged
```

## API Reference

See the [TypeDoc documentation](https://semyonf.github.io/type-safe-validator/) for complete API reference.

## License

MIT

## Contributing

Contributions are welcome! Please check the [issues](https://github.com/semyonf/type-safe-validator/issues) or open a new one.
