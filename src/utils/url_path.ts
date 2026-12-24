import util from 'util';

import Constants from '../constants';
import InvalidParameterError from '../errors/general/invalid_parameter_error';

/**
 * Encode a caller-supplied value so it stays a single URL path segment.
 * `encodeURIComponent` escapes `/`, `\`, `?`, `#` and `%`, but leaves `.` alone, so the
 * dot segments `.` and `..` (and the empty string) are rejected outright. `undefined` and
 * `null` are rejected too, since they would otherwise be sent as literal text, as are strings
 * with lone surrogates, which `encodeURIComponent` cannot encode.
 * @internal
 * @param {unknown} value - The path parameter, usually an object ID.
 * @returns {string} The encoded segment.
 */
export function encodePathSegment(value: unknown): string {
  const segment = String(value);
  const invalidParameterError = () =>
    new InvalidParameterError({
      message: util.format(Constants.INVALID_PARAMETER, `path parameter "${segment}"`),
    });

  if (value === undefined || value === null || segment === '' || segment === '.' || segment === '..') {
    throw invalidParameterError();
  }

  try {
    return encodeURIComponent(segment);
  } catch {
    throw invalidParameterError();
  }
}

/**
 * Tagged template for API paths: every interpolated value is encoded as a single path segment.
 * Usage: buildPath`shipments/${id}/buy`
 * @internal
 * @param {TemplateStringsArray} strings - The literal parts of the path.
 * @param {...unknown} values - The interpolated path parameters.
 * @returns {string} The path with every parameter encoded.
 */
export function buildPath(strings: TemplateStringsArray, ...values: unknown[]): string {
  return strings.reduce(
    (path, literal, i) => path + literal + (i < values.length ? encodePathSegment(values[i]) : ''),
    '',
  );
}
